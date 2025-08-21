#!/usr/bin/env node

import os from 'os';
import fs from 'fs';
import path from 'path';

console.log('🔍 Chrome Installation Checker for Windows\n');

const platform = os.platform();
console.log(`Platform: ${platform}`);

if (platform !== 'win32') {
  console.log('This script is designed for Windows. Your platform is:', platform);
  process.exit(0);
}

console.log('\n📁 Checking common Chrome installation paths...\n');

const possibleChromePaths = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
  path.join(process.env.PROGRAMFILES || '', 'Google\\Chrome\\Application\\chrome.exe'),
  path.join(process.env['PROGRAMFILES(X86)'] || '', 'Google\\Chrome\\Application\\chrome.exe')
];

let chromeFound = false;

for (const chromePath of possibleChromePaths) {
  try {
    if (fs.existsSync(chromePath)) {
      console.log(`✅ Chrome found at: ${chromePath}`);
      chromeFound = true;
      
      // Get file stats
      const stats = fs.statSync(chromePath);
      console.log(`   Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
      console.log(`   Modified: ${stats.mtime.toLocaleString()}`);
      
      // Check if it's executable
      try {
        fs.accessSync(chromePath, fs.constants.X_OK);
        console.log('   Status: Executable ✅');
      } catch (error) {
        console.log('   Status: Not executable ❌');
      }
    } else {
      console.log(`❌ Not found: ${chromePath}`);
    }
  } catch (error) {
    console.log(`⚠️  Error checking: ${chromePath} - ${error.message}`);
  }
}

console.log('\n🔧 Environment Variables:');
console.log(`   PUPPETEER_EXECUTABLE_PATH: ${process.env.PUPPETEER_EXECUTABLE_PATH || 'Not set'}`);
console.log(`   LOCALAPPDATA: ${process.env.LOCALAPPDATA || 'Not set'}`);
console.log(`   PROGRAMFILES: ${process.env.PROGRAMFILES || 'Not set'}`);

if (!chromeFound) {
  console.log('\n❌ Chrome not found in common locations!');
  console.log('\n💡 Solutions:');
  console.log('1. Install Google Chrome from: https://www.google.com/chrome/');
  console.log('2. Or specify the exact path in your .env.local file:');
  console.log('   PUPPETEER_EXECUTABLE_PATH=C:\\Path\\To\\Chrome\\chrome.exe');
} else {
  console.log('\n✅ Chrome is properly installed!');
  console.log('\n💡 If you still have issues, try:');
  console.log('1. Restart your terminal/command prompt');
  console.log('2. Make sure Chrome is not running (close all Chrome windows)');
  console.log('3. Check if your antivirus is blocking Puppeteer');
}

console.log('\n📋 Next steps:');
console.log('1. Make sure Chrome is installed and accessible');
console.log('2. Restart your development server: npm run dev');
console.log('3. Try adding a WhatsApp device again');

