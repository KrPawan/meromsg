#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class ProcessManager {
  constructor() {
    this.processes = new Map();
    this.restartAttempts = new Map();
    this.maxRestartAttempts = 5;
    this.restartDelay = 5000; // 5 seconds
  }

  // Start a managed process
  startProcess(name, command, args = [], options = {}) {
    try {

      
      const process = spawn(command, args, {
        stdio: 'inherit',
        cwd: join(__dirname, '..'),
        ...options
      });

      this.processes.set(name, process);

      process.on('exit', (code, signal) => {

        this.handleProcessExit(name, code, signal);
      });

      process.on('error', (error) => {
        console.error(`❌ Process ${name} error:`, error);
        this.handleProcessExit(name, 1, 'ERROR');
      });

      
      return process;
      
    } catch (error) {
      console.error(`❌ Failed to start process ${name}:`, error);
      return null;
    }
  }

  // Handle process exit and restart if needed
  handleProcessExit(name, code, signal) {
    const attempts = this.restartAttempts.get(name) || 0;
    
    if (attempts < this.maxRestartAttempts) {
      
      
      this.restartAttempts.set(name, attempts + 1);
      
      setTimeout(() => {
        this.restartProcess(name);
      }, this.restartDelay);
      
    } else {
      console.error(`❌ Max restart attempts reached for process ${name}. Manual intervention required.`);
      this.processes.delete(name);
      this.restartAttempts.delete(name);
    }
  }

  // Restart a specific process
  restartProcess(name) {
    const process = this.processes.get(name);
    if (process) {
      process.kill('SIGTERM');
      this.processes.delete(name);
    }
    
    // Restart based on process name
    switch (name) {
      case 'whatsapp-service':
        this.startProcess(name, 'node', ['server/services/index.js']);
        break;
      case 'next-app':
        this.startProcess(name, 'npm', ['run', 'dev']);
        break;
      default:

    }
  }

  // Stop all processes
  stopAll() {
    
    
    for (const [name, process] of this.processes.entries()) {
      try {

        process.kill('SIGTERM');
      } catch (error) {
        console.error(`❌ Error stopping process ${name}:`, error);
      }
    }
    
    this.processes.clear();
    this.restartAttempts.clear();
    
  }

  // Get process status
  getStatus() {
    const status = {};
    
    for (const [name, process] of this.processes.entries()) {
      status[name] = {
        pid: process.pid,
        alive: !process.killed,
        restartAttempts: this.restartAttempts.get(name) || 0
      };
    }
    
    return status;
  }

  // Monitor processes and restart if needed
  startMonitoring() {
    
    
    // Check process health every 30 seconds
    setInterval(() => {
      for (const [name, process] of this.processes.entries()) {
        if (process.killed) {

          this.handleProcessExit(name, 1, 'DEAD');
        }
      }
    }, 30000);
  }
}

// Main execution
async function main() {
  const manager = new ProcessManager();
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    
    manager.stopAll();
    process.exit(0);
  });
  
  process.on('SIGTERM', () => {
    
    manager.stopAll();
    process.exit(0);
  });
  
  try {
    // Start WhatsApp service
    manager.startProcess('whatsapp-service', 'node', ['server/services/index.js']);
    
    // Start Next.js app
    manager.startProcess('next-app', 'npm', ['run', 'dev']);
    
    // Start monitoring
    manager.startMonitoring();
    
    
    console.log('📊 Process status:', manager.getStatus());
    
    // Keep the process manager running
    setInterval(() => {

    }, 60000); // Log status every minute
    
  } catch (error) {
    console.error('❌ Failed to start process manager:', error);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('❌ Process manager failed:', error);
    process.exit(1);
  });
}

export default ProcessManager;
