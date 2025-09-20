const { WebSocketServer } = require('ws');
const pty = require('node-pty');
const os = require('os');

// Security configuration (hardcoded for simplicity)
const MAX_CONNECTIONS = 5; // Limit concurrent connections
const CONNECTION_TIMEOUT = 30 * 60 * 1000; // 30 minutes
const RATE_LIMIT = 100; // Max messages per minute
const WEBSOCKET_PORT = 3001;

// Track connections
const connections = new Map();

// Create WebSocket server with basic security
const wss = new WebSocketServer({ 
  port: WEBSOCKET_PORT,
  verifyClient: (info) => {
    // Basic origin check (in production, be more specific)
    const origin = info.origin;
    const allowedOrigins = ['http://localhost:3000', 'http://127.0.0.1:3000'];
    
    if (process.env.NODE_ENV === 'production') {
      // In production, you should verify the origin more strictly
      return allowedOrigins.includes(origin);
    }
    
    return true; // Allow all origins in development
  }
});

console.log(`WebSocket server started on port ${WEBSOCKET_PORT}`);
console.log(`Max connections: ${MAX_CONNECTIONS}`);
console.log(`Connection timeout: ${CONNECTION_TIMEOUT / 1000}s`);

wss.on('connection', (ws, req) => {
  // Check connection limit
  if (wss.clients.size > MAX_CONNECTIONS) {
    console.log('Connection limit reached, rejecting new connection');
    ws.close(1008, 'Connection limit reached');
    return;
  }

  const clientIP = req.socket.remoteAddress;
  console.log(`New WebSocket connection from ${clientIP}`);
  
  // Initialize connection tracking
  const connectionId = Date.now() + Math.random();
  connections.set(connectionId, {
    ws,
    messageCount: 0,
    lastMessageTime: Date.now(),
    startTime: Date.now()
  });

  // Set connection timeout
  const timeoutId = setTimeout(() => {
    console.log('Connection timeout, closing connection');
    ws.close(1000, 'Connection timeout');
  }, CONNECTION_TIMEOUT);

  // Determine shell based on OS
  const shell = os.platform() === 'win32' ? 'powershell.exe' : process.env.SHELL || '/bin/bash';
  
  let terminal;
  try {
    // Create pseudo-terminal with restricted environment
    terminal = pty.spawn(shell, [], {
      name: 'xterm-color',
      cols: 80,
      rows: 24,
      cwd: process.env.HOME || process.cwd(),
      env: {
        ...process.env,
        // Remove potentially sensitive environment variables
        AWS_SECRET_ACCESS_KEY: undefined,
        AWS_ACCESS_KEY_ID: undefined,
        DATABASE_URL: undefined,
        // Set basic terminal environment
        TERM: 'xterm-256color',
      },
    });
  } catch (error) {
    console.error('Failed to create terminal:', error);
    ws.close(1011, 'Failed to create terminal');
    return;
  }

  ws.terminal = terminal;
  ws.isAlive = true;
  ws.connectionId = connectionId;
  ws.timeoutId = timeoutId;

  // Send terminal output to WebSocket
  terminal.onData((data) => {
    if (ws.readyState === ws.OPEN) {
      try {
        ws.send(JSON.stringify({ type: 'output', data }));
      } catch (error) {
        console.error('Error sending terminal data:', error);
      }
    }
  });

  // Handle terminal exit
  terminal.onExit((exitCode) => {
    console.log('Terminal exited with code:', exitCode);
    if (ws.readyState === ws.OPEN) {
      try {
        ws.send(JSON.stringify({ type: 'exit', code: exitCode }));
        ws.close();
      } catch (error) {
        console.error('Error sending exit message:', error);
      }
    }
  });

  // Handle WebSocket messages with rate limiting
  ws.on('message', (message) => {
    const connection = connections.get(connectionId);
    if (!connection) return;

    // Rate limiting
    const now = Date.now();
    const timeDiff = now - connection.lastMessageTime;
    
    if (timeDiff < 60000) { // Within 1 minute
      connection.messageCount++;
      if (connection.messageCount > RATE_LIMIT) {
        console.log('Rate limit exceeded, closing connection');
        ws.close(1008, 'Rate limit exceeded');
        return;
      }
    } else {
      // Reset counter after 1 minute
      connection.messageCount = 1;
    }
    
    connection.lastMessageTime = now;

    try {
      const data = JSON.parse(message.toString());
      
      // Validate message structure
      if (!data.type) {
        console.log('Invalid message format');
        return;
      }
      
      switch (data.type) {
        case 'input':
          if (terminal && data.data && typeof data.data === 'string') {
            // Basic input sanitization (prevent certain dangerous commands)
            const dangerous = ['rm -rf /', 'sudo rm -rf', 'format', 'del /s'];
            const input = data.data.toLowerCase();
            
            const isDangerous = dangerous.some(cmd => input.includes(cmd));
            if (isDangerous) {
              terminal.write('\r\n⚠️  Potentially dangerous command blocked\r\n');
              return;
            }
            
            terminal.write(data.data);
          }
          break;
        case 'resize':
          if (terminal && data.cols && data.rows && 
              typeof data.cols === 'number' && typeof data.rows === 'number' &&
              data.cols > 0 && data.cols < 1000 && data.rows > 0 && data.rows < 1000) {
            terminal.resize(data.cols, data.rows);
          }
          break;
        case 'ping':
          ws.isAlive = true;
          ws.send(JSON.stringify({ type: 'pong' }));
          break;
        default:
          console.log('Unknown message type:', data.type);
      }
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  });

  // Handle WebSocket close
  ws.on('close', () => {
    console.log('WebSocket connection closed');
    if (terminal) {
      terminal.kill();
    }
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    connections.delete(connectionId);
  });

  // Handle WebSocket error
  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    if (terminal) {
      terminal.kill();
    }
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    connections.delete(connectionId);
  });

  // Send initial message
  try {
    ws.send(JSON.stringify({ type: 'connected', message: 'Terminal connected' }));
  } catch (error) {
    console.error('Error sending initial message:', error);
  }
});

// Heartbeat to detect broken connections
const interval = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (!ws.isAlive) {
      if (ws.terminal) {
        ws.terminal.kill();
      }
      return ws.terminate();
    }
    
    ws.isAlive = false;
    ws.send(JSON.stringify({ type: 'ping' }));
  });
}, 30000);

// Handle cleanup on process exit
process.on('SIGINT', () => {
  console.log('Shutting down WebSocket server...');
  clearInterval(interval);
  wss.close();
  process.exit();
});

process.on('SIGTERM', () => {
  console.log('Shutting down WebSocket server...');
  clearInterval(interval);
  wss.close();
  process.exit();
});
