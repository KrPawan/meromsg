# 📱 NidhiMsg - Professional WhatsApp Bulk Messaging Platform

A comprehensive WhatsApp bulk messaging application built with Next.js, MySQL, and WhatsApp Web.js. Send personalized messages to multiple contacts and groups efficiently.

## ✨ Features

- **📱 WhatsApp Device Management**: Link up to 5 WhatsApp devices per user
- **👥 Contact Management**: Full CRUD operations for contacts with organization support
- **🏷️ Group Management**: Create and manage contact groups with color coding
- **📢 Campaign Management**: Create and schedule bulk messaging campaigns
- **🔐 User Authentication**: Secure login system with NextAuth.js
- **📊 Dashboard**: Real-time statistics and monitoring
- **🔄 Persistent Sessions**: WhatsApp sessions persist across restarts
- **📱 QR Code Generation**: Easy device linking with QR codes

## 🛠️ Technology Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS
- **Backend**: Node.js, Next.js API Routes
- **Database**: MySQL with Sequelize ORM
- **WhatsApp Integration**: whatsapp-web.js with LocalAuth
- **Authentication**: NextAuth.js
- **Real-time**: Socket.io (planned)
- **File Handling**: Multer for media uploads

## 📋 Prerequisites

- Node.js 18+ 
- MySQL 8.0+
- Git

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd nidhimsg
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env.local` file in the root directory:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=whatsapp_messenger
DB_PORT=3306

# NextAuth Configuration
NEXTAUTH_SECRET=your_nextauth_secret_key_here_make_it_long_and_random
NEXTAUTH_URL=http://localhost:3000

# WhatsApp Web.js Configuration
PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome

# Optional: Customize these settings
NODE_ENV=development
PORT=3000
```

### 4. Database Setup
```bash
# Run the database setup script (creates database and runs migrations)
npm run setup

# Or manually run migrations
npm run migrate
```

### 5. Start Development Server
```bash
npm run dev
```

### 6. Access the Application
Open [http://localhost:3000](http://localhost:3000) in your browser.

**Default Login Credentials:**
- Email: `admin@example.com`
- Password: `admin123`

## 🗄️ Database Management

### Available Commands
```bash
# Show migration status
npm run migrate:status

# Run all pending migrations
npm run migrate

# Reset database (drop all tables)
npm run migrate:reset

# Fresh start (reset + migrate)
npm run migrate:fresh

# Run artisan commands directly
npm run artisan
```

### Migration Files
- `000003 - whatsapp-messaging.sql` - Core WhatsApp tables and structure

## 📁 Project Structure

```
nidhimsg/
├── server/
│   ├── db-config/          # Database configuration
│   ├── models/             # Sequelize models
│   ├── services/           # Business logic services
│   ├── migrations/         # Database migrations
│   └── sql-scripts/        # SQL scripts
├── src/
│   ├── pages/              # Next.js pages and API routes
│   ├── shared/             # Shared components and layouts
│   ├── lib/                # Core libraries and utilities
│   └── styles/             # Global styles
├── public/                 # Static assets
└── package.json            # Dependencies and scripts
```

## 🔧 Development

### Adding New Features
1. Create models in `server/models/`
2. Add migrations in `server/migrations/`
3. Create API routes in `src/pages/api/`
4. Build UI components in `src/shared/components/`

### Database Models
- **User**: Application users with authentication
- **Contact**: Individual contacts with phone/email
- **Group**: Contact groups for organization
- **ContactGroup**: Many-to-many relationship table
- **WhatsAppDevice**: Linked WhatsApp devices
- **MessageCampaign**: Bulk messaging campaigns
- **CampaignRecipient**: Individual message status tracking

## 📱 WhatsApp Integration

### Device Linking Process
1. User adds a new device with a name
2. System generates QR code
3. User scans QR code with WhatsApp mobile app
4. Device connects and becomes available for messaging

### Message Sending
- **Single Messages**: Send to individual contacts
- **Bulk Campaigns**: Send to multiple contacts/groups
- **Rate Limiting**: Built-in delays to avoid WhatsApp restrictions
- **Status Tracking**: Monitor delivery and read receipts

## 🔒 Security Features

- User authentication with NextAuth.js
- Session management
- Input validation and sanitization
- SQL injection protection with Sequelize
- Environment variable protection

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Environment Variables
Ensure all production environment variables are properly set:
- Database credentials
- NextAuth secret
- WhatsApp configuration
- SSL certificates (if using HTTPS)

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Verify MySQL server is running
   - Check database credentials in `.env.local`
   - Ensure database exists

2. **WhatsApp Device Not Connecting**
   - Check internet connection
   - Verify phone number format
   - Ensure WhatsApp mobile app is active

3. **Migration Errors**
   - Check MySQL user permissions
   - Verify database exists
   - Check migration file syntax

### Getting Help
- Check the console for error messages
- Verify environment variables
- Ensure all dependencies are installed
- Check MySQL server status

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the documentation

---

**Built with ❤️ using Next.js and WhatsApp Web.js**

**NidhiMsg** - Professional WhatsApp Bulk Messaging Platform
