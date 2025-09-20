# Production Deployment Guide

## 🚀 Quick Start

This web terminal application can be deployed in production using nginx as a reverse proxy. Here are the deployment options:

## 📋 Prerequisites

- Node.js 18+ 
- nginx
- SSL certificate (for HTTPS/WSS)
- PM2 (recommended for process management)
- Docker (optional)

## 🔧 Deployment Options

### Option 1: Traditional Server Deployment

#### 1. Server Setup
```bash
# Clone the repository
git clone <your-repo-url>
cd web-terminal

# Install dependencies
npm ci --only=production

# Create environment file
cp env.example .env
```

#### 2. Configure Environment Variables
Edit `.env` file:
```env
NODE_ENV=production
PORT=3000
WEBSOCKET_PORT=3001
TERMINAL_PASSWORD=your_secure_password
MAX_CONNECTIONS=3
CONNECTION_TIMEOUT=1800000
RATE_LIMIT=50
```

#### 3. Build and Start
```bash
# Build the application
npm run prod:build

# Option A: Start with npm
npm run prod:start

# Option B: Start with PM2 (recommended)
npm install -g pm2
npm run prod:pm2
```

#### 4. Configure nginx
```bash
# Copy nginx configuration
sudo cp nginx/web-terminal.conf /etc/nginx/sites-available/
sudo ln -s /etc/nginx/sites-available/web-terminal.conf /etc/nginx/sites-enabled/

# Update the configuration with your domain and SSL paths
sudo nano /etc/nginx/sites-available/web-terminal.conf

# Test and reload nginx
sudo nginx -t
sudo systemctl reload nginx
```

### Option 2: Docker Deployment

#### 1. Using Docker Compose (Recommended)
```bash
# Clone and configure
git clone <your-repo-url>
cd web-terminal
cp env.example .env

# Edit docker-compose.yml with your SSL certificate paths
nano docker-compose.yml

# Deploy
docker-compose up -d
```

#### 2. Manual Docker Build
```bash
# Build image
docker build -t web-terminal .

# Run container
docker run -d \
  --name web-terminal \
  -p 3000:3000 \
  -p 3001:3001 \
  -e NODE_ENV=production \
  -e TERMINAL_PASSWORD=your_secure_password \
  web-terminal
```

## 🔒 Security Configuration

### 1. SSL/TLS Setup
- Obtain SSL certificate (Let's Encrypt recommended)
- Update nginx configuration with certificate paths
- Ensure WebSocket uses WSS in production

### 2. Firewall Configuration
```bash
# Allow only necessary ports
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP (redirects to HTTPS)
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable
```

### 3. Additional Security
- Change default password in environment variables
- Configure IP whitelisting in nginx if needed
- Enable rate limiting (already configured)
- Regular security updates

## 🌐 nginx Configuration Details

The provided nginx configuration includes:
- **HTTPS redirect**: All HTTP traffic redirected to HTTPS
- **WebSocket proxy**: `/ws` endpoint proxies to WebSocket server
- **Security headers**: XSS protection, HSTS, CSP, etc.
- **Rate limiting**: Prevents abuse
- **SSL optimization**: Modern TLS configuration

### Key nginx Locations:
- `/` → Next.js application (port 3000)
- `/ws` → WebSocket server (port 3001)
- `/health` → Health check endpoint

## 📊 Monitoring

### PM2 Monitoring
```bash
# View processes
pm2 list

# View logs
pm2 logs

# Monitor resources
pm2 monit

# Restart services
pm2 restart all
```

### Health Checks
- Application: `https://your-domain.com/health`
- WebSocket: Connection status in browser console

## 🐛 Troubleshooting

### Common Issues:

1. **WebSocket Connection Failed**
   - Check nginx WebSocket proxy configuration
   - Verify SSL certificate for WSS
   - Check firewall rules

2. **Terminal Not Loading**
   - Verify both Next.js and WebSocket servers are running
   - Check browser console for errors
   - Verify environment variables

3. **SSL Issues**
   - Ensure certificate paths are correct
   - Check certificate validity
   - Verify nginx SSL configuration

### Logs Location:
- Application logs: `./logs/`
- nginx logs: `/var/log/nginx/` or `./nginx/logs/` (Docker)
- PM2 logs: `~/.pm2/logs/`

## 🔄 Updates and Maintenance

### Updating the Application:
```bash
# Pull latest changes
git pull origin main

# Install dependencies
npm ci --only=production

# Build application
npm run prod:build

# Restart services
pm2 restart all

# Or with Docker
docker-compose down
docker-compose up -d --build
```

### Backup Considerations:
- Environment configuration files
- SSL certificates
- Application logs (if needed)
- nginx configuration

## 🚨 Production Checklist

- [ ] Environment variables configured
- [ ] SSL certificate installed and configured
- [ ] Default password changed
- [ ] Firewall configured
- [ ] nginx configuration updated with your domain
- [ ] Health checks working
- [ ] Logs rotation configured
- [ ] Monitoring setup (PM2/Docker)
- [ ] Backup strategy implemented
- [ ] Security headers verified

## 🔗 Useful Commands

```bash
# Check nginx configuration
sudo nginx -t

# Reload nginx
sudo systemctl reload nginx

# Check application status
pm2 status

# View real-time logs
pm2 logs --lines 100

# Check Docker containers
docker-compose ps

# View Docker logs
docker-compose logs -f
```

## ⚠️ Security Warning

This application provides direct terminal access to your server. Always:
- Use strong passwords
- Keep the system updated
- Monitor access logs
- Consider IP restrictions
- Use in trusted environments only
- Regularly review security configurations
