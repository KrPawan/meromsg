# 🗄️ Database Setup Guide

## Quick Setup (Windows)

### 1. Install MySQL
- Download MySQL Community Server from: https://dev.mysql.com/downloads/mysql/
- Install with default settings
- Remember your root password

### 2. Create Environment File
Create `.env.local` in the root directory:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=whatsapp_messenger
DB_PORT=3306

# NextAuth Configuration
NEXTAUTH_SECRET=your_super_secret_key_here_make_it_long_and_random_at_least_32_characters
NEXTAUTH_URL=http://localhost:3000

# WhatsApp Web.js Configuration (Optional for Windows)
# PUPPETEER_EXECUTABLE_PATH=C:\Program Files\Google\Chrome\Application\chrome.exe

# Optional Settings
NODE_ENV=development
PORT=3000
```

### 3. Run Database Setup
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

## Troubleshooting

### Database Connection Issues
- ✅ MySQL service running? (Check Services app)
- ✅ Correct password in `.env.local`?
- ✅ MySQL running on port 3306?

### WhatsApp Device Issues
- ✅ Internet connection stable?
- ✅ Chrome browser installed?
- ✅ WhatsApp mobile app active?

## Test the Setup

1. **Access**: http://localhost:3000
2. **Login**: admin@example.com / admin123
3. **Add Device**: Go to Devices tab → Add Device
4. **Scan QR**: Use WhatsApp mobile app to scan QR code
5. **Verify**: Device should show "connected" status

## Common Issues

### "PUPPETEER_EXECUTABLE_PATH not found"
- **Solution**: Leave this empty in `.env.local` for Windows
- **Alternative**: Install Chrome and specify path

### "Database connection failed"
- **Solution**: Check MySQL service and credentials
- **Verify**: Run `mysql -u root -p` in command prompt

### "Device not connecting"
- **Solution**: Ensure stable internet and WhatsApp mobile app active
- **Check**: Browser console for detailed error messages

---

**NidhiMsg** - Professional WhatsApp Bulk Messaging Platform

