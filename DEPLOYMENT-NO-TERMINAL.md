# Production Deployment Without Initial Terminal Access

## 🎯 Overview

This guide is for deploying the web terminal when you **don't have initial SSH/terminal access** to your server. Common scenarios:
- New VPS/cloud instance
- Shared hosting with cPanel/Plesk
- Server with only web-based control panels
- Remote server setup through hosting provider interfaces

## 🚀 Deployment Methods

### Method 1: Web-Based Control Panel (cPanel/Plesk/etc.)

#### Step 1: Upload Files
1. **Create a deployment package locally:**
   ```bash
   # On your local machine
   git clone <your-repo>
   cd web-terminal
   
   # Install and build
   npm ci
   npm run build
   
   # Create deployment archive
   tar -czf web-terminal-deploy.tar.gz \
     --exclude=node_modules \
     --exclude=.git \
     --exclude=logs \
     .
   ```

2. **Upload via File Manager:**
   - Access your hosting control panel
   - Navigate to File Manager
   - Upload `web-terminal-deploy.tar.gz`
   - Extract in your web directory (e.g., `/public_html/terminal/`)

#### Step 2: Configure Environment
1. **Create `.env` file via File Manager:**
   ```env
   NODE_ENV=production
   PORT=3000
   WEBSOCKET_PORT=3001
   TERMINAL_PASSWORD=your_secure_password_here
   MAX_CONNECTIONS=3
   CONNECTION_TIMEOUT=1800000
   RATE_LIMIT=50
   ```

2. **Install Node.js dependencies:**
   - If your hosting supports Node.js apps:
     - Use the control panel's Node.js manager
     - Set startup file to: `server.js` (we'll create this)
     - Install dependencies through the interface

#### Step 3: Create Startup Script
Create `server.js` in root directory via File Manager:
```javascript
const { spawn } = require('child_process');
const path = require('path');

// Start both Next.js and WebSocket server
const nextProcess = spawn('node', ['node_modules/.bin/next', 'start'], {
  cwd: __dirname,
  env: { ...process.env, PORT: process.env.PORT || 3000 }
});

const wsProcess = spawn('node', ['server/websocket-server.js'], {
  cwd: __dirname,
  env: process.env
});

// Handle process outputs
nextProcess.stdout.on('data', (data) => {
  console.log(`Next.js: ${data}`);
});

wsProcess.stdout.on('data', (data) => {
  console.log(`WebSocket: ${data}`);
});

// Handle process errors
nextProcess.on('error', (err) => {
  console.error('Next.js process error:', err);
});

wsProcess.on('error', (err) => {
  console.error('WebSocket process error:', err);
});

console.log('Web Terminal starting...');
```

### Method 2: Cloud Platform Deployment

#### Option A: Vercel + Separate WebSocket Server

1. **Deploy Next.js to Vercel:**
   ```bash
   # Local setup
   npm install -g vercel
   vercel login
   vercel --prod
   ```

2. **Deploy WebSocket server separately:**
   - Use Railway, Render, or Heroku for the WebSocket server
   - Update environment variables with the WebSocket server URL

#### Option B: Railway (Full Stack)

1. **Create `railway.toml`:**
   ```toml
   [build]
   builder = "nixpacks"
   buildCommand = "npm ci && npm run build"

   [deploy]
   startCommand = "npm run prod:start"
   restartPolicyType = "always"

   [[services]]
   name = "web-terminal"
   
   [services.variables]
   NODE_ENV = "production"
   PORT = "3000"
   WEBSOCKET_PORT = "3001"
   ```

2. **Connect GitHub repo to Railway**
3. **Set environment variables in Railway dashboard**

#### Option C: DigitalOcean App Platform

1. **Create `.do/app.yaml`:**
   ```yaml
   name: web-terminal
   services:
   - name: web
     source_dir: /
     github:
       repo: your-username/web-terminal
       branch: main
     run_command: npm run prod:start
     environment_slug: node-js
     instance_count: 1
     instance_size_slug: basic-xxs
     envs:
     - key: NODE_ENV
       value: production
     - key: TERMINAL_PASSWORD
       value: your_secure_password
     routes:
     - path: /
   ```

2. **Deploy via DigitalOcean dashboard**

### Method 3: Docker-Based Deployment

#### Step 1: Prepare Docker Files
Create these files locally and upload:

**docker-compose.production.yml:**
```yaml
version: '3.8'
services:
  web-terminal:
    build: .
    ports:
      - "80:3000"
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - TERMINAL_PASSWORD=${TERMINAL_PASSWORD}
    restart: unless-stopped
    volumes:
      - ./logs:/app/logs
```

**start.sh:**
```bash
#!/bin/bash
export TERMINAL_PASSWORD="your_secure_password"
docker-compose -f docker-compose.production.yml up -d
```

#### Step 2: Upload and Deploy
1. Upload files via FTP/SFTP
2. Access server via web-based terminal (if available)
3. Run: `chmod +x start.sh && ./start.sh`

## 🔧 nginx Configuration Without Terminal Access

### Method 1: Control Panel nginx Configuration

If your hosting provider offers nginx configuration through a web interface:

1. **Add custom nginx rules:**
   ```nginx
   # WebSocket proxy
   location /ws {
       proxy_pass http://127.0.0.1:3001;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection "upgrade";
       proxy_set_header Host $host;
   }
   
   # Main application
   location / {
       proxy_pass http://127.0.0.1:3000;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
   }
   ```

### Method 2: .htaccess for Apache (Shared Hosting)

Create `.htaccess` in web root:
```apache
RewriteEngine On

# Redirect WebSocket requests
RewriteCond %{HTTP:Upgrade} websocket [NC]
RewriteCond %{HTTP:Connection} upgrade [NC]
RewriteRule ^ws/(.*)$ ws://localhost:3001/$1 [P,L]

# Proxy other requests to Next.js
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ http://localhost:3000/$1 [P,L]
```

## 🛠️ Alternative Setup Methods

### Method 1: GitHub Actions Deployment

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Server

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
        
    - name: Install and Build
      run: |
        npm ci
        npm run build
        
    - name: Deploy via FTP
      uses: SamKirkland/FTP-Deploy-Action@4.0.0
      with:
        server: ${{ secrets.FTP_SERVER }}
        username: ${{ secrets.FTP_USERNAME }}
        password: ${{ secrets.FTP_PASSWORD }}
        local-dir: ./
        exclude: node_modules/**
```

### Method 2: Webhook-Based Deployment

Create `deploy.php` on your server:
```php
<?php
// Simple webhook for deployment
if ($_POST['secret'] === 'your_webhook_secret') {
    exec('cd /path/to/web-terminal && git pull origin main');
    exec('cd /path/to/web-terminal && npm ci --production');
    exec('cd /path/to/web-terminal && npm run build');
    exec('cd /path/to/web-terminal && pm2 restart all');
    echo "Deployed successfully";
} else {
    http_response_code(403);
    echo "Forbidden";
}
?>
```

## 🔐 Security Considerations for Remote Deployment

### 1. Environment Variables
Never commit sensitive data. Use:
- Hosting provider's environment variable interface
- `.env` files created through file managers
- CI/CD secrets management

### 2. File Permissions
If you get file permission errors:
- Use hosting control panel to set permissions
- Common settings: `644` for files, `755` for directories
- Node.js files might need `755` permissions

### 3. Port Configuration
Many shared hosts restrict port access:
- Check if ports 3000/3001 are available
- Consider using port 80/443 with reverse proxy
- Some hosts require specific port ranges

## 📋 Troubleshooting Without Terminal

### Common Issues and Solutions:

1. **"Cannot find module" errors:**
   - Ensure `node_modules` is properly uploaded or installed
   - Use hosting provider's Node.js package manager interface

2. **Port binding errors:**
   - Check hosting provider's allowed ports
   - Modify `PORT` and `WEBSOCKET_PORT` environment variables

3. **Permission denied errors:**
   - Use file manager to set proper permissions
   - Ensure uploaded files maintain executable permissions

4. **WebSocket connection failures:**
   - Verify reverse proxy configuration
   - Check if hosting provider supports WebSocket connections
   - Some shared hosts block WebSocket traffic

### Debugging Methods:

1. **Check logs via File Manager:**
   - Look in `logs/` directory
   - Check hosting provider's error logs

2. **Use browser developer tools:**
   - Check Network tab for failed requests
   - Monitor Console for JavaScript errors

3. **Health check endpoint:**
   - Visit `/health` to verify application status
   - Returns JSON with application information

## 🎯 Recommended Hosting Providers

**Best for Web Terminal deployment:**
- **VPS Providers:** DigitalOcean, Linode, Vultr
- **Platform-as-a-Service:** Railway, Render, Heroku
- **Cloud Platforms:** AWS, Google Cloud, Azure
- **Shared Hosting:** A2 Hosting, SiteGround (with Node.js support)

**Avoid:**
- Basic shared hosting without Node.js support
- Hosting providers that block WebSocket connections
- Free hosting with strict resource limitations

## ✅ Deployment Checklist

- [ ] Application files uploaded and extracted
- [ ] Environment variables configured
- [ ] Dependencies installed (via control panel or package.json)
- [ ] Build process completed
- [ ] nginx/Apache configuration updated
- [ ] SSL certificate installed (if needed)
- [ ] WebSocket proxy configured
- [ ] Health check endpoint responding
- [ ] Security settings applied
- [ ] Monitoring/logging configured

Remember: Once deployed, you'll have terminal access through the web interface, making future updates much easier!
