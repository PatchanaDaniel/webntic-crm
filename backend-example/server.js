const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const emailQueue = [];
const emailHistory = [];
const MAX_HISTORY = 1000;
const MAX_RETRIES = 3;
const RATE_LIMIT_WINDOW = 60000;
const MAX_EMAILS_PER_WINDOW = 50;

const rateLimitMap = new Map();

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function checkRateLimit(identifier) {
  const now = Date.now();
  const record = rateLimitMap.get(identifier) || { count: 0, resetTime: now + RATE_LIMIT_WINDOW };
  
  if (now > record.resetTime) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }
  
  if (record.count >= MAX_EMAILS_PER_WINDOW) {
    return false;
  }
  
  record.count++;
  rateLimitMap.set(identifier, record);
  return true;
}

function cleanupRateLimit() {
  const now = Date.now();
  for (const [key, record] of rateLimitMap.entries()) {
    if (now > record.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}

setInterval(cleanupRateLimit, 60000);

function addToHistory(emailData, status, error = null) {
  emailHistory.unshift({
    timestamp: new Date().toISOString(),
    to: emailData.to,
    subject: emailData.subject,
    status,
    error,
    messageId: emailData.messageId,
  });
  
  if (emailHistory.length > MAX_HISTORY) {
    emailHistory.pop();
  }
}

async function sendEmailWithRetry(emailData, maxRetries = MAX_RETRIES) {
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`📧 Tentative ${attempt}/${maxRetries}: Envoi email vers ${emailData.to}`);
      
      const transporter = nodemailer.createTransport({
        host: emailData.smtp.host,
        port: emailData.smtp.port || 587,
        secure: emailData.smtp.secure || false,
        auth: {
          user: emailData.smtp.username,
          pass: emailData.smtp.password,
        },
        connectionTimeout: 10000,
        greetingTimeout: 5000,
        socketTimeout: 20000,
      });

      await transporter.verify();

      const mailOptions = {
        from: `"${emailData.from.name}" <${emailData.from.email}>`,
        to: emailData.to,
        subject: emailData.subject,
        html: emailData.html,
      };

      const info = await transporter.sendMail(mailOptions);
      
      console.log(`✅ Email envoyé avec succès (tentative ${attempt}):`, info.messageId);
      
      emailData.messageId = info.messageId;
      addToHistory(emailData, 'success');
      
      return {
        success: true,
        messageId: info.messageId,
        message: 'Email envoyé avec succès',
        attempt,
      };
      
    } catch (error) {
      lastError = error;
      console.error(`❌ Tentative ${attempt}/${maxRetries} échouée:`, error.message);
      
      if (attempt < maxRetries) {
        const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
        console.log(`⏳ Nouvelle tentative dans ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  addToHistory(emailData, 'failed', lastError?.message);
  throw lastError;
}

app.post('/api/send-email', async (req, res) => {
  try {
    const { from, to, subject, html, smtp } = req.body;

    if (!smtp || !smtp.host || !smtp.username || !smtp.password) {
      return res.status(400).json({
        success: false,
        error: 'Configuration SMTP manquante ou incomplète'
      });
    }

    if (!to || !subject || !html) {
      return res.status(400).json({
        success: false,
        error: 'Paramètres email manquants (to, subject, html requis)'
      });
    }

    if (!validateEmail(to)) {
      return res.status(400).json({
        success: false,
        error: 'Adresse email destinataire invalide'
      });
    }

    if (!validateEmail(from.email)) {
      return res.status(400).json({
        success: false,
        error: 'Adresse email expéditeur invalide'
      });
    }

    if (!checkRateLimit(smtp.username)) {
      return res.status(429).json({
        success: false,
        error: `Limite d'envoi dépassée. Maximum ${MAX_EMAILS_PER_WINDOW} emails par minute.`
      });
    }

    const emailData = { from, to, subject, html, smtp };
    const result = await sendEmailWithRetry(emailData);

    res.json(result);

  } catch (error) {
    console.error('❌ Erreur envoi email:', error);

    let errorMessage = 'Erreur lors de l\'envoi de l\'email';
    
    if (error.code === 'EAUTH') {
      errorMessage = 'Authentification SMTP échouée. Vérifiez vos identifiants.';
    } else if (error.code === 'ECONNECTION' || error.code === 'ECONNREFUSED') {
      errorMessage = 'Impossible de se connecter au serveur SMTP. Vérifiez l\'hôte et le port.';
    } else if (error.code === 'ETIMEDOUT' || error.code === 'ESOCKET') {
      errorMessage = 'Timeout de connexion au serveur SMTP. Le serveur ne répond pas.';
    } else if (error.code === 'EENVELOPE') {
      errorMessage = 'Adresse email invalide.';
    } else if (error.responseCode === 550) {
      errorMessage = 'Adresse email refusée par le serveur.';
    } else if (error.message) {
      errorMessage = error.message;
    }

    res.status(500).json({
      success: false,
      error: errorMessage,
      code: error.code
    });
  }
});

app.post('/api/send-bulk-email', async (req, res) => {
  try {
    const { emails } = req.body;

    if (!Array.isArray(emails) || emails.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Le paramètre "emails" doit être un tableau non vide'
      });
    }

    if (emails.length > 100) {
      return res.status(400).json({
        success: false,
        error: 'Maximum 100 emails par lot'
      });
    }

    const results = [];
    
    for (const emailData of emails) {
      try {
        if (!validateEmail(emailData.to)) {
          results.push({
            to: emailData.to,
            success: false,
            error: 'Adresse email invalide'
          });
          continue;
        }

        const result = await sendEmailWithRetry(emailData, 2);
        results.push({
          to: emailData.to,
          success: true,
          messageId: result.messageId
        });
        
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        results.push({
          to: emailData.to,
          success: false,
          error: error.message
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    
    res.json({
      success: true,
      total: results.length,
      successful: successCount,
      failed: results.length - successCount,
      results
    });

  } catch (error) {
    console.error('❌ Erreur envoi bulk:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/email-history', (req, res) => {
  const limit = parseInt(req.query.limit) || 100;
  res.json({
    success: true,
    history: emailHistory.slice(0, Math.min(limit, emailHistory.length)),
    total: emailHistory.length
  });
});

app.get('/api/email-stats', (req, res) => {
  const now = Date.now();
  const last24h = emailHistory.filter(e => 
    new Date(e.timestamp).getTime() > now - 24 * 60 * 60 * 1000
  );
  
  const stats = {
    total: emailHistory.length,
    last24h: last24h.length,
    successful: emailHistory.filter(e => e.status === 'success').length,
    failed: emailHistory.filter(e => e.status === 'failed').length,
    queueSize: emailQueue.length,
    rateLimitActive: rateLimitMap.size
  };
  
  res.json({ success: true, stats });
});

app.post('/api/test-smtp', async (req, res) => {
  try {
    const { smtp } = req.body;

    if (!smtp || !smtp.host || !smtp.username || !smtp.password) {
      return res.status(400).json({
        success: false,
        error: 'Configuration SMTP manquante ou incomplète'
      });
    }

    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port || 587,
      secure: smtp.secure || false,
      auth: {
        user: smtp.username,
        pass: smtp.password,
      },
      connectionTimeout: 10000,
    });

    await transporter.verify();

    res.json({
      success: true,
      message: 'Connexion SMTP réussie'
    });

  } catch (error) {
    console.error('❌ Test SMTP échoué:', error);
    
    let errorMessage = 'Erreur de connexion SMTP';
    
    if (error.code === 'EAUTH') {
      errorMessage = 'Authentification échouée. Vérifiez votre nom d\'utilisateur et mot de passe.';
    } else if (error.code === 'ECONNECTION' || error.code === 'ECONNREFUSED') {
      errorMessage = 'Impossible de se connecter. Vérifiez l\'hôte et le port SMTP.';
    } else if (error.code === 'ETIMEDOUT') {
      errorMessage = 'Timeout de connexion. Le serveur SMTP ne répond pas.';
    } else if (error.message) {
      errorMessage = error.message;
    }

    res.status(500).json({
      success: false,
      error: errorMessage,
      code: error.code
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'API d\'envoi d\'emails opérationnelle',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Serveur backend démarré sur le port ${PORT}`);
  console.log(`📧 Endpoints disponibles:`);
  console.log(`   POST http://localhost:${PORT}/api/send-email`);
  console.log(`   POST http://localhost:${PORT}/api/send-bulk-email`);
  console.log(`   POST http://localhost:${PORT}/api/test-smtp`);
  console.log(`   GET  http://localhost:${PORT}/api/email-history`);
  console.log(`   GET  http://localhost:${PORT}/api/email-stats`);
  console.log(`   GET  http://localhost:${PORT}/api/health`);
  console.log(`💚 Serveur prêt à envoyer des emails!`);
});
