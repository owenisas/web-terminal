# 🚀 Quick Setup Guide (No Initial Terminal Access)

## 📋 Prerequisites Checklist
- [ ] Server with Node.js 18+ installed
- [ ] Domain name pointing to your server
- [ ] FTP/SFTP access OR web-based file manager
- [ ] nginx or Apache web server access

## 🎯 Step-by-Step Deployment

### Step 1: Upload Files
1. **Download/clone your repository** to your local machine
2. **Create deployment package:**
   ```bash
   # On your local machine
   npm install
   npm run build
   
   # Create archive (exclude node_modules to save space)
   tar -czf web-terminal.tar.gz --exclude=node_modules .
   ```
3. **Upload to server** via FTP/file manager to your web directory
4. **Extract files** on the server

### Step 2: Configure Environment
1. **Create `.env` file** on the server:
   ```env
   NODE_ENV=production
   PORT=3000
   WEBSOCKET_PORT=3001
   TERMINAL_PASSWORD=your_very_secure_password_here
   MAX_CONNECTIONS=3
   CONNECTION_TIMEOUT=1800000
   RATE_LIMIT=50
   ```
   ⚠️ **Important:** Change the password from default!

### Step 3: Install Dependencies
**Option A: If you have web-based terminal access:**
```bash
cd /path/to/web-terminal
npm ci --production
```

**Option B: If using hosting control panel:**
- Use Node.js app manager in your hosting control panel
- Set startup file to `server.js`
- Install dependencies through the interface

### Step 4: Start the Application
**Option A: Using the deployment script:**
```bash
chmod +x deploy.sh
./deploy.sh
```

**Option B: Manual start:**
```bash
node server.js
```

**Option C: If PM2 is available:**
```bash
pm2 start ecosystem.config.js
pm2 save
```

### Step 5: Configure Web Server

#### For nginx:
1. **Copy configuration:**
   ```bash
   sudo cp nginx/simple-config.conf /etc/nginx/sites-available/web-terminal
   ```
2. **Edit the configuration:**
   - Replace `YOUR_DOMAIN` with your actual domain
   - Update SSL certificate paths (if using HTTPS)
3. **Enable site:**
   ```bash
   sudo ln -s /etc/nginx/sites-available/web-terminal /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

#### For Apache (.htaccess):
Create `.htaccess` in your web root:
```apache
RewriteEngine On
RewriteCond %{HTTP:Upgrade} websocket [NC]
RewriteCond %{HTTP:Connection} upgrade [NC]
RewriteRule ^ws/(.*)$ ws://localhost:3001/$1 [P,L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^(.*)$ http://localhost:3000/$1 [P,L]
```

### Step 6: Test the Deployment
1. **Health check:** Visit `http://yourdomain.com/health`
2. **Application:** Visit `http://yourdomain.com`
3. **Login** with your configured password
4. **Test terminal** functionality

## 🔧 Alternative Upload Methods

### Method 1: GitHub + Webhook
1. **Push code to GitHub**
2. **Create webhook script** on server (`webhook.php`):
   ```php
   <?php
   if ($_POST['secret'] === 'your_secret') {
       exec('cd /path/to/web-terminal && git pull');
       exec('cd /path/to/web-terminal && npm ci --production');
       exec('cd /path/to/web-terminal && npm run build');
       exec('cd /path/to/web-terminal && pm2 restart all');
   }
   ?>
   ```
3. **Configure GitHub webhook** to call your script

### Method 2: Cloud Platform Deployment
- **Railway:** Connect GitHub repo, set environment variables
- **Render:** Deploy from GitHub, configure build commands
- **DigitalOcean Apps:** Use app spec file

## 🛠️ Troubleshooting

### Common Issues:

**❌ "Cannot find module" error:**
- Solution: Run `npm ci --production` in project directory

**❌ "Port already in use" error:**
- Solution: Change PORT in `.env` file or kill existing process

**❌ "WebSocket connection failed":**
- Solution: Check nginx WebSocket proxy configuration
- Ensure `/ws` location is properly configured

**❌ "Permission denied" error:**
- Solution: Set proper file permissions (755 for directories, 644 for files)

**❌ Application not accessible:**
- Solution: Check firewall settings, ensure ports 80/443 are open

### Debug Steps:
1. **Check application logs:** `tail -f logs/*.log`
2. **Check nginx logs:** `tail -f /var/log/nginx/error.log`
3. **Test health endpoint:** `curl http://localhost:3000/health`
4. **Verify processes:** `ps aux | grep node`

## 📞 Getting Help

**Check these first:**
1. Application logs in `logs/` directory
2. nginx/Apache error logs
3. Browser developer console (F12)
4. Health check endpoint response

**Common log locations:**
- Application: `./logs/next.log`, `./logs/ws.log`
- nginx: `/var/log/nginx/error.log`
- Apache: `/var/log/apache2/error.log`

## ✅ Success Checklist
- [ ] Files uploaded and extracted
- [ ] `.env` file created with secure password
- [ ] Dependencies installed
- [ ] Application started (check with `ps aux | grep node`)
- [ ] nginx/Apache configured and reloaded
- [ ] Health check returns 200 OK
- [ ] Web terminal accessible at your domain
- [ ] WebSocket connection working (terminal responds to commands)
- [ ] SSL certificate configured (if using HTTPS)

## 🔒 Security Reminders
- [ ] Changed default password in `.env`
- [ ] Configured firewall (only ports 80, 443, 22 open)
- [ ] Set up SSL certificate for HTTPS
- [ ] Regular security updates planned
- [ ] Access logs monitoring configured

**🎉 Once deployed, you'll have full terminal access through the web interface for future management!**
