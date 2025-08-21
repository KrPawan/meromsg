# 🚀 Quick Setup Guide - WhatsApp Bulk Messenger

## 📋 Prerequisites
- Node.js 18+ installed
- MySQL 8.0+ running
- Git installed

## ⚡ Quick Start (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Environment File
Create `.env.local` in the root directory:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=whatsapp_messenger
DB_PORT=3306

# NextAuth Configuration
NEXTAUTH_SECRET=your_super_secret_key_here_make_it_long_and_random
NEXTAUTH_URL=http://localhost:3000

# WhatsApp Web.js Configuration
PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome

# Optional Settings
NODE_ENV=development
PORT=3000
```

### 3. Setup Database
```bash
npm run setup
```

This will:
- Create the database
- Run all migrations
- Set up the initial structure

### 4. Start the Application
```bash
npm run dev
```

### 5. Access the App
Open [http://localhost:3000](http://localhost:3000)

**Login with:**
- Email: `admin@whatsapp.com`
- Password: `admin123`

## 🔧 Available Commands

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server

# Database Management
npm run setup            # Initial database setup
npm run migrate          # Run migrations
npm run migrate:status   # Show migration status
npm run migrate:reset    # Reset database
npm run migrate:fresh    # Fresh start

# Other
npm run lint             # Run linting
npm run artisan          # Run artisan commands
```

## 🐛 Common Issues & Solutions

### Database Connection Failed
- ✅ MySQL server running?
- ✅ Correct credentials in `.env.local`?
- ✅ Database user has permissions?

### Migration Errors
- ✅ Database exists?
- ✅ User has CREATE/DROP permissions?
- ✅ Migration files in `server/migrations/`?

### WhatsApp Device Issues
- ✅ Internet connection stable?
- ✅ Phone number format correct?
- ✅ WhatsApp mobile app active?

## 📱 First Steps After Setup

1. **Link WhatsApp Device**
   - Go to Devices tab
   - Click "Add Device"
   - Scan QR code with WhatsApp mobile app

2. **Add Contacts**
   - Go to Contacts tab
   - Click "Add Contact"
   - Fill in contact details

3. **Create Groups**
   - Go to Groups tab
   - Click "Add Group"
   - Add contacts to groups

4. **Send Campaign**
   - Go to Campaigns tab
   - Click "New Campaign"
   - Select recipients and send!

## 🆘 Need Help?

- Check the console for error messages
- Verify all environment variables are set
- Ensure MySQL server is running
- Check the main README.md for detailed documentation

---

**Happy Messaging! 📱✨**

