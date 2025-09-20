# 🚀 Simple Deployment Guide (Hardcoded Configuration)

## 📋 What's Hardcoded
- **Next.js Port:** 3000
- **WebSocket Port:** 3001  
- **Password:** `terminal123`
- **Max Connections:** 5
- **Connection Timeout:** 30 minutes
- **Rate Limit:** 100 messages/minute

## 🎯 Quick Deployment Steps

### Step 1: Upload Files
```bash
# On your local machine
git clone <your-repo>
cd web-terminal
npm install && npm run build

# Create deployment package
tar -czf web-terminal.tar.gz --exclude=node_modules .

# Upload to your server via FTP/File Manager
# Extract in your web directory
```

### Step 2: Install & Start
```bash
# On your server
cd /path/to/web-terminal
npm ci --production
npm run build

# Start the application
node server.js

# OR with PM2 (recommended)
pm2 start ecosystem.config.js
pm2 save
```

### Step 3: Configure nginx
Copy `nginx/simple-config.conf` and edit:
```bash
sudo cp nginx/simple-config.conf /etc/nginx/sites-available/web-terminal
sudo nano /etc/nginx/sites-available/web-terminal
```

**Replace in the config:**
- `YOUR_DOMAIN` → your actual domain
- SSL certificate paths (if using HTTPS)

**Enable the site:**
```bash
sudo ln -s /etc/nginx/sites-available/web-terminal /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 🔧 nginx Configuration Template
```nginx
server {
    listen 80;
    server_name YOUR_DOMAIN;
    
    # WebSocket proxy (CRITICAL!)
    location /ws {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 86400;
        proxy_send_timeout 86400;
    }
    
    # Next.js app
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 🐳 Docker Deployment
```bash
# Build and run
docker build -t web-terminal .
docker run -d --name web-terminal -p 3000:3000 -p 3001:3001 web-terminal

# OR with docker-compose
docker-compose up -d
```

## 🔒 Security Notes

### Change Password
Edit `src/components/AuthGuard.tsx`:
```javascript
const DEFAULT_PASSWORD = 'your_secure_password_here'; // Change this!
```

### Change Connection Limits
Edit `server/websocket-server.js`:
```javascript
const MAX_CONNECTIONS = 3; // Reduce for production
const RATE_LIMIT = 50;     // Reduce for production
```

### Firewall Configuration
```bash
# Allow only necessary ports
sudo ufw allow 22    # SSH
sudo ufw allow 80    # HTTP
sudo ufw allow 443   # HTTPS (if using SSL)
sudo ufw enable
```

## ✅ Testing
1. **Health Check:** `http://yourdomain.com/health`
2. **Application:** `http://yourdomain.com`
3. **Login:** Password is `terminal123` (or your changed password)
4. **Terminal:** Should connect and respond to commands

## 🛠️ Troubleshooting

**Application not loading:**
- Check if processes are running: `ps aux | grep node`
- Check logs: `tail -f logs/*.log`
- Verify ports: `netstat -tlnp | grep :300`

**WebSocket connection failed:**
- Verify nginx WebSocket proxy configuration
- Check if port 3001 is accessible
- Look for nginx errors: `tail -f /var/log/nginx/error.log`

**Permission errors:**
- Set file permissions: `chmod -R 755 /path/to/web-terminal`
- Ensure nginx can access the directory

## 📝 Configuration Summary

| Setting | Value | Location |
|---------|-------|----------|
| Next.js Port | 3000 | `server.js` |
| WebSocket Port | 3001 | `server/websocket-server.js` |
| Password | terminal123 | `src/components/AuthGuard.tsx` |
| Max Connections | 5 | `server/websocket-server.js` |
| Rate Limit | 100/min | `server/websocket-server.js` |

**No environment files needed!** Everything is hardcoded for simplicity.

## 🎉 Success!
Once deployed, access your terminal at `http://yourdomain.com` with password `terminal123`.
