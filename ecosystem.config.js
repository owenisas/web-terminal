module.exports = {
  apps: [
    {
      name: 'web-terminal-next',
      script: 'node_modules/.bin/next',
      args: 'start',
      cwd: './',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
      },
      error_file: './logs/next-error.log',
      out_file: './logs/next-out.log',
      log_file: './logs/next-combined.log',
      time: true
    },
    {
      name: 'web-terminal-ws',
      script: './server/websocket-server.js',
      cwd: './',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
      },
      error_file: './logs/ws-error.log',
      out_file: './logs/ws-out.log',
      log_file: './logs/ws-combined.log',
      time: true
    }
  ]
};
