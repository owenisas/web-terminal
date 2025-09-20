#!/usr/bin/env node

/**
 * Production server startup script for Web Terminal
 * This script starts both Next.js and WebSocket servers
 * Use this when PM2 is not available
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// Hardcoded configuration for simplicity
const PORT = 3000;
const WEBSOCKET_PORT = 3001;

console.log('🚀 Starting Web Terminal Production Server...');
console.log(`📡 Next.js server will start on port ${PORT}`);
console.log(`🔌 WebSocket server will start on port ${WEBSOCKET_PORT}`);

// Ensure logs directory exists
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

// Function to write logs
const writeLog = (service, data) => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${service}] ${data}`;
    console.log(logMessage);
    
    // Also write to log files
    const logFile = path.join(logsDir, `${service.toLowerCase()}.log`);
    fs.appendFileSync(logFile, logMessage + '\n');
};

// Start Next.js server
console.log('🎯 Starting Next.js server...');
const nextProcess = spawn('node', ['node_modules/.bin/next', 'start'], {
    cwd: __dirname,
    env: { 
        ...process.env, 
        PORT: PORT,
        NODE_ENV: 'production'
    },
    stdio: 'pipe'
});

// Start WebSocket server
console.log('🔌 Starting WebSocket server...');
const wsProcess = spawn('node', ['server/websocket-server.js'], {
    cwd: __dirname,
    env: {
        ...process.env,
        WEBSOCKET_PORT: WEBSOCKET_PORT,
        NODE_ENV: 'production'
    },
    stdio: 'pipe'
});

// Handle Next.js process
nextProcess.stdout.on('data', (data) => {
    writeLog('NEXT', data.toString().trim());
});

nextProcess.stderr.on('data', (data) => {
    writeLog('NEXT-ERROR', data.toString().trim());
});

nextProcess.on('close', (code) => {
    writeLog('NEXT', `Process exited with code ${code}`);
    if (code !== 0) {
        console.error('❌ Next.js server crashed! Exiting...');
        process.exit(1);
    }
});

// Handle WebSocket process
wsProcess.stdout.on('data', (data) => {
    writeLog('WS', data.toString().trim());
});

wsProcess.stderr.on('data', (data) => {
    writeLog('WS-ERROR', data.toString().trim());
});

wsProcess.on('close', (code) => {
    writeLog('WS', `Process exited with code ${code}`);
    if (code !== 0) {
        console.error('❌ WebSocket server crashed! Exiting...');
        process.exit(1);
    }
});

// Handle process termination
process.on('SIGINT', () => {
    console.log('\n🛑 Received SIGINT, shutting down gracefully...');
    nextProcess.kill('SIGINT');
    wsProcess.kill('SIGINT');
    setTimeout(() => {
        process.exit(0);
    }, 5000);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
    nextProcess.kill('SIGTERM');
    wsProcess.kill('SIGTERM');
    setTimeout(() => {
        process.exit(0);
    }, 5000);
});

// Keep the main process alive
setInterval(() => {
    // Health check - ensure both processes are running
    if (nextProcess.killed || wsProcess.killed) {
        console.error('❌ One of the processes died unexpectedly');
        process.exit(1);
    }
}, 30000);

console.log('✅ Web Terminal servers starting...');
console.log('📖 Check logs/ directory for detailed logs');
console.log('🌐 Application will be available at http://localhost:' + PORT);
console.log('🔌 WebSocket server running on port ' + WEBSOCKET_PORT);
console.log('');
console.log('Press Ctrl+C to stop the servers');
