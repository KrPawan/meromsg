# 🚨 Troubleshooting Guide - WhatsApp Bulk Messenger

## 🔍 Quick Diagnosis

### 1. Check Chrome Installation
```bash
npm run check-chrome
```

This will tell you if Chrome is properly installed and accessible.

### 2. Check Environment Variables
Make sure your `.env.local` file exists and has the correct values.

## 🐛 Common Issues & Solutions

### **Issue: "Failed to create device" / Puppeteer errors**

#### **Symptoms:**
- Error: `Failed to launch the browser process!`
- Error: `spawn /usr/bin/google-chrome ENOENT`
- Device creation fails with 500 error

#### **Solutions:**

**Option 1: Install Google Chrome**
1. Download Chrome from: https://www.google.com/chrome/
2. Install with default settings
3. Restart your terminal/command prompt
4. Try creating a device again

**Option 2: Use Mock Service (Development Only)**
- The application now automatically falls back to a mock service
- This allows you to test the UI without Chrome
- Mock service simulates WhatsApp behavior for development

**Option 3: Specify Chrome Path**
Add to your `.env.local`:
```env
PUPPETEER_EXECUTABLE_PATH=C:\Program Files\Google\Chrome\Application\chrome.exe
```

**Option 4: Use System Chrome**
- Close all Chrome windows
- Make sure Chrome is not running in background
- Try again

### **Issue: Database Connection Failed**

#### **Symptoms:**
- Error: `Unknown database 'whatsapp_messenger'`
- Migration errors
- API endpoints return 500 errors

#### **Solutions:**
1. **Check MySQL Service:**
   - Open Services (Win+R → services.msc)
   - Find "MySQL" service
   - Make sure it's running

2. **Verify Credentials:**
   - Check `.env.local` file exists
   - Verify database password is correct
   - Test connection: `mysql -u root -p`

3. **Run Database Setup:**
   ```bash
   npm run setup
   ```

### **Issue: QR Code Not Displaying**

#### **Symptoms:**
- Device shows "connecting" status
- No QR code appears
- Device stays in connecting state

#### **Solutions:**
1. **Check Console Logs:**
   - Look for "QR Code generated" messages
   - Check for any error messages

2. **Verify Mock Service:**
   - If using mock service, QR should appear after 2 seconds
   - Device should auto-connect after 10 seconds

3. **Check Network:**
   - Ensure stable internet connection
   - Check firewall/antivirus settings

### **Issue: Device Not Connecting After QR Scan**

#### **Symptoms:**
- QR code scanned but device stays in "qr_ready" status
- No connection confirmation

#### **Solutions:**
1. **WhatsApp Mobile App:**
   - Make sure WhatsApp is up to date
   - Check if phone has stable internet
   - Try logging out and back into WhatsApp

2. **Browser Issues:**
   - Close and reopen browser
   - Clear browser cache
   - Try incognito/private mode

## 🛠️ Development Mode Solutions

### **Using Mock Service for Testing**

The application now includes a **mock WhatsApp service** that:
- ✅ Generates QR codes instantly
- ✅ Simulates device connection
- ✅ Allows testing without real WhatsApp
- ✅ Perfect for development and demos

**How it works:**
1. Try to create device normally
2. If real service fails, automatically falls back to mock
3. Mock service generates QR code in 2 seconds
4. Device auto-connects in 10 seconds
5. You can test all features without real WhatsApp

### **Testing the Mock Service**

1. **Create Device:**
   - Go to Devices tab
   - Click "Add Device"
   - Enter device name
   - Wait 2 seconds for QR code

2. **Simulate Connection:**
   - QR code appears automatically
   - Wait 10 seconds
   - Device shows "connected" status

3. **Test Features:**
   - Add contacts
   - Create groups
   - Send campaigns
   - All features work with mock data

## 🔧 Advanced Troubleshooting

### **Check System Requirements**

**Windows:**
- ✅ Windows 10/11
- ✅ Node.js 18+
- ✅ MySQL 8.0+
- ✅ Google Chrome (optional with mock service)

**Linux/Mac:**
- ✅ Node.js 18+
- ✅ MySQL 8.0+
- ✅ Chrome/Chromium browser

### **Environment Variables Checklist**

```env
# Required
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=whatsapp_messenger
DB_PORT=3306
NEXTAUTH_SECRET=your_secret_key
NEXTAUTH_URL=http://localhost:3000

# Optional
PUPPETEER_EXECUTABLE_PATH=/path/to/chrome
NODE_ENV=development
PORT=3000
```

### **Network & Firewall**

1. **Check Ports:**
   - MySQL: 3306
   - Next.js: 3000

2. **Firewall Settings:**
   - Allow Node.js through firewall
   - Allow MySQL connections
   - Check antivirus settings

3. **Proxy/VPN:**
   - Disable if causing issues
   - Check corporate network restrictions

## 📱 WhatsApp-Specific Issues

### **Rate Limiting**
- WhatsApp has strict rate limits
- Don't send too many messages too quickly
- Use delays between batches

### **Phone Number Format**
- Use international format: +1234567890
- Remove spaces, dashes, parentheses
- Include country code

### **Session Management**
- WhatsApp sessions can expire
- Re-scan QR code if needed
- Check device status regularly

## 🆘 Getting Help

### **Debug Information to Collect:**
1. **Console Output:**
   - Copy all error messages
   - Include timestamps

2. **Environment:**
   - Operating system version
   - Node.js version: `node --version`
   - MySQL version: `mysql --version`

3. **Steps to Reproduce:**
   - What you were doing
   - Exact error messages
   - Screenshots if helpful

### **Common Commands:**
```bash
# Check Chrome installation
npm run check-chrome

# Setup database
npm run setup

# Check migration status
npm run migrate:status

# Reset database
npm run migrate:reset

# Start development
npm run dev
```

## 🎯 Quick Fix Checklist

- [ ] MySQL service running?
- [ ] `.env.local` file exists?
- [ ] Database credentials correct?
- [ ] Chrome installed (or using mock service)?
- [ ] Internet connection stable?
- [ ] No firewall blocking?
- [ ] Terminal restarted after changes?
- [ ] All dependencies installed (`npm install`)?

---

**💡 Pro Tip:** Start with the mock service to test the application, then troubleshoot Chrome issues separately. This way you can verify everything else works while fixing the WhatsApp integration.

