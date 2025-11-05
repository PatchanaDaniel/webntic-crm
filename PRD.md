# Planning Guide

A complete CRM system for managing client companies, contacts, quotes, invoices, and offers with integrated payment options and a dedicated client portal for service visibility, featuring secure admin authentication.

**Experience Qualities**: 
1. **Professional** - Enterprise-grade interface that instills confidence and trust in business operations
2. **Efficient** - Streamlined workflows that minimize clicks and maximize productivity for daily tasks
3. **Transparent** - Clear visibility into all client interactions, financial transactions, and service status

**Complexity Level**: Complex Application (advanced functionality, accounts)
  - This is a full-featured CRM with multiple user roles, financial management, authentication, and comprehensive data relationships requiring sophisticated state management and access control.

## Essential Features

### Admin Authentication
- **Functionality**: Secure login system for admin access with username/password validation
- **Purpose**: Protect sensitive business and client data from unauthorized access
- **Trigger**: User navigates to admin section or application root
- **Progression**: Login screen → credential validation → admin dashboard (or error message on failure)
- **Success criteria**: Only authenticated admins can access CRM features; sessions persist across page refreshes

### Client Company Management
- **Functionality**: Create, view, edit, and delete client companies with full details (name, address, contact info, status)
- **Purpose**: Maintain organized records of all business clients
- **Trigger**: Admin clicks "Add Company" or selects existing company
- **Progression**: Company list → company form/details → save → updated list with toast confirmation
- **Success criteria**: All company data persists; searchable and filterable list; relationship to contacts visible

### Contact Management
- **Functionality**: Manage individual contacts within client companies (name, role, email, phone)
- **Purpose**: Track key people at each client organization for effective communication
- **Trigger**: Admin navigates to contacts section or views company details
- **Progression**: Contact list → add/edit form → associate with company → save → confirmation
- **Success criteria**: Contacts correctly linked to companies; can have multiple contacts per company

### Quote Management
- **Functionality**: Create and manage quotes with line items, totals, and status tracking
- **Purpose**: Generate professional quotes for potential services and track conversion
- **Trigger**: Admin clicks "New Quote" from client profile or quotes section
- **Progression**: Select client → add line items (description, quantity, price) → calculate total → save → send/mark status
- **Success criteria**: Quotes display correctly; can convert to invoice; PDF-ready format; status workflow (draft/sent/accepted/rejected)

### Invoice Management
- **Functionality**: Create invoices with line items, payment tracking, and status management
- **Purpose**: Bill clients and track payment status for services rendered
- **Trigger**: Admin creates new invoice or converts quote
- **Progression**: Select client → add items → set payment terms → save → track payment status
- **Success criteria**: Invoices link to clients; payment status updates; overdue tracking; can mark as paid

### Offer/Service Management
- **Functionality**: Define service offerings that clients can subscribe to
- **Purpose**: Standardize service catalog and track client subscriptions
- **Trigger**: Admin manages services catalog or assigns services to clients
- **Progression**: Services list → create/edit service → set pricing/details → assign to clients → active subscriptions
- **Success criteria**: Services catalog maintained; client subscriptions tracked; visible in client portal

### Payment Integration Options
- **Functionality**: Payment method selection and status tracking (simulated integration)
- **Purpose**: Enable clients to pay invoices through multiple payment methods
- **Trigger**: Client views invoice or admin marks payment received
- **Progression**: Select invoice → choose payment method → process → update status → confirmation
- **Success criteria**: Payment methods selectable; payment history recorded; invoice status updates automatically

### User Management (Admin)
- **Functionality**: Create and manage user accounts for both administrators and clients with role-based access
- **Purpose**: Control system access and assign appropriate permissions to users
- **Trigger**: Admin navigates to "Utilisateurs" section
- **Progression**: Users list → create/edit user → assign role (admin/client) → associate client with company → save → credentials ready
- **Success criteria**: Users can be created with unique usernames; clients are linked to their companies; admins have full access; list displays all users with roles

### Email Sending & Logging
- **Functionality**: Real email sending via SMTP with address verification and comprehensive logging of all sent emails
- **Purpose**: Send professional quotes/invoices to clients and maintain complete audit trail of all email communications
- **Trigger**: Admin clicks send button on quote or invoice; admin navigates to "Emails Envoyés" section
- **Progression**: Click send → verify/edit email address → confirm → email sent via SMTP → logged with status → view in email logs with timestamp and delivery status
- **Success criteria**: Emails are sent in real-time via configured SMTP server; all sent emails are logged with recipient, date, type, and status (success/failed); email logs are searchable and sortable; error messages are clear and actionable
- **Implementation**: Backend API server (Node.js/Express) with Nodemailer handles SMTP connections. Frontend configures SMTP settings in Settings panel. See ENVOI-EMAILS.md for quick start or EMAIL-IMPLEMENTATION-GUIDE.md for complete documentation.

### Client Portal Access
- **Functionality**: Separate client view showing their subscribed services, invoices, and quotes
- **Purpose**: Provide transparency and self-service access for clients
- **Trigger**: Client logs in with their credentials or accesses via shared link
- **Progression**: Client login → dashboard with services → view invoices/quotes → payment options
- **Success criteria**: Clients see only their data; services clearly displayed; invoice payment available; read-only access to quotes

## Edge Case Handling

- **Missing Data**: Form validation prevents saving incomplete records; helpful error messages guide completion
- **Delete Protection**: Confirmation dialogs before deleting; soft delete for companies with associated records
- **Invalid Calculations**: Automatic validation for numeric fields; prevent negative quantities/prices
- **Session Expiry**: Auto-logout after inactivity; seamless re-authentication without data loss
- **Duplicate Prevention**: Check for existing company names/contact emails before creating
- **Orphaned Records**: Cascade handling when deleting companies; warn about dependent records

## Design Direction

The design should feel professional, trustworthy, and efficient - evoking enterprise software quality while maintaining modern aesthetics. A clean, data-dense interface serves the power-user admin role, with clear visual hierarchy distinguishing different data types (companies, contacts, financials). The client portal should feel inviting and simplified compared to the admin interface.

## Color Selection

Complementary color scheme with blue (trust, professionalism) and warm accent (action, warmth)

- **Primary Color**: Deep Blue (oklch(0.45 0.15 250)) - Communicates trust, stability, and corporate professionalism; used for navigation and primary actions
- **Secondary Colors**: Light Blue-Gray (oklch(0.92 0.01 240)) for backgrounds; Mid-Gray (oklch(0.65 0.01 240)) for supporting elements
- **Accent Color**: Warm Orange (oklch(0.65 0.18 40)) - Draws attention to CTAs, payment actions, and important status indicators
- **Foreground/Background Pairings**:
  - Background (White oklch(0.98 0 0)): Dark text (oklch(0.25 0.01 240)) - Ratio 12.5:1 ✓
  - Primary (Deep Blue oklch(0.45 0.15 250)): White text (oklch(0.98 0 0)) - Ratio 7.2:1 ✓
  - Secondary (Light Blue-Gray oklch(0.92 0.01 240)): Dark text (oklch(0.25 0.01 240)) - Ratio 10.8:1 ✓
  - Accent (Warm Orange oklch(0.65 0.18 40)): White text (oklch(0.98 0 0)) - Ratio 4.9:1 ✓
  - Card (oklch(1 0 0)): Dark text (oklch(0.25 0.01 240)) - Ratio 13.2:1 ✓
  - Muted (oklch(0.95 0.01 240)): Mid-gray text (oklch(0.55 0.01 240)) - Ratio 5.1:1 ✓

## Font Selection

Typography should convey clarity, professionalism, and readability appropriate for data-heavy interfaces; Inter for its excellent legibility at small sizes and clean modern appearance.

- **Typographic Hierarchy**: 
  - H1 (Page Title): Inter Bold/32px/tight letter-spacing/-0.02em
  - H2 (Section Headers): Inter Semibold/24px/normal letter-spacing
  - H3 (Card Titles): Inter Semibold/18px/normal letter-spacing
  - Body (Tables/Forms): Inter Regular/14px/line-height 1.5
  - Small (Meta Info): Inter Regular/12px/line-height 1.4/color muted-foreground
  - Labels: Inter Medium/13px/line-height 1.3

## Animations

Animations should be subtle and purposeful, reinforcing state changes and guiding attention without slowing down power users - fast, crisp transitions that communicate efficiency.

- **Purposeful Meaning**: Quick fade-ins for modals and dropdowns (150ms); smooth slide transitions for sidebars and panels; subtle scale feedback on interactive elements
- **Hierarchy of Movement**: 
  - Critical: Payment confirmations, save success (scale + fade)
  - Important: Navigation changes, modal appearances (slide/fade 200ms)
  - Subtle: Hover states, row highlights, dropdown menus (100ms fade)

## Component Selection

- **Components**: 
  - Dialog for creating/editing companies, contacts, quotes, invoices
  - Table for displaying lists with sortable columns
  - Card for dashboard metrics and summary views
  - Tabs for switching between related views (quotes/invoices/services per client)
  - Form with validation using react-hook-form and zod
  - Select and Combobox for choosing companies/contacts
  - Badge for status indicators (paid/pending/overdue)
  - Button variants: default (primary actions), outline (secondary), ghost (tertiary)
  - Input, Textarea for form fields
  - Separator for visual section breaks
  - Sheet/Drawer for client portal side panel

- **Customizations**: 
  - Custom DataTable component wrapping Table with sorting, filtering, and pagination
  - StatusBadge component with color coding for invoice/quote states
  - Logo integration in header (Webntic branding)
  - Client portal uses simplified card-based layout vs admin's table-dense layout

- **States**: 
  - Buttons: Default with shadow, hover with lift, active with press, loading with spinner, disabled with opacity
  - Inputs: Default border-input, focus with ring-primary, error with border-destructive
  - Table rows: Hover with background-muted, selected with border-primary
  - Status badges: Color-coded (green=paid, yellow=pending, red=overdue, blue=draft)

- **Icon Selection**: 
  - Buildings (companies), Users (contacts), FileText (quotes/invoices), Package (services)
  - CurrencyDollar (payments), Eye (view), Pencil (edit), Trash (delete)
  - Plus (create), X (close), Check (confirm), SignOut (logout)

- **Spacing**: 
  - Page padding: p-6 to p-8 on desktop
  - Card padding: p-6
  - Form field gaps: gap-4 vertical stacking
  - List item gaps: gap-2
  - Section spacing: mb-8 for major sections
  - Button padding: px-4 py-2 (default size)

- **Mobile**: 
  - Stack navigation horizontally → hamburger menu
  - Tables → scrollable cards with key info prioritized
  - Multi-column forms → single column
  - Side-by-side dialogs → full-screen sheets
  - Dashboard grid 3-col → 1-col
  - Reduce padding from p-8 → p-4
