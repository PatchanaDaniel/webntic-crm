const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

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

    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port || 587,
      secure: smtp.secure || false,
      auth: {
        user: smtp.username,
        pass: smtp.password,
      },
    });

    await transporter.verify();

    const mailOptions = {
      from: `"${from.name}" <${from.email}>`,
      to: to,
      subject: subject,
      html: html,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log('✅ Email envoyé:', info.messageId);

    res.json({
      success: true,
      messageId: info.messageId,
      message: 'Email envoyé avec succès'
    });

  } catch (error) {
    console.error('❌ Erreur envoi email:', error);

    let errorMessage = 'Erreur lors de l\'envoi de l\'email';
    
    if (error.code === 'EAUTH') {
      errorMessage = 'Authentification SMTP échouée. Vérifiez vos identifiants.';
    } else if (error.code === 'ECONNECTION') {
      errorMessage = 'Impossible de se connecter au serveur SMTP.';
    } else if (error.code === 'ETIMEDOUT') {
      errorMessage = 'Timeout de connexion au serveur SMTP.';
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
  res.json({ status: 'OK', message: 'API d\'envoi d\'emails opérationnelle' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Serveur backend démarré sur le port ${PORT}`);
  console.log(`📧 Endpoint disponible: http://localhost:${PORT}/api/send-email`);
  console.log(`💚 Health check: http://localhost:${PORT}/api/health`);
});
