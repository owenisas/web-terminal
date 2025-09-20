#!/bin/bash

# Web Terminal Production Deployment Script
# Use this when you don't have initial terminal access

echo "🚀 Starting Web Terminal deployment..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Make sure you're in the web-terminal directory."
    exit 1
fi

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p logs
mkdir -p nginx/logs

# No environment configuration needed - everything is hardcoded
echo "⚙️ Using hardcoded configuration:"
echo "   - Port: 3000 (Next.js)"
echo "   - WebSocket Port: 3001"
echo "   - Password: terminal123"
echo "   - Max Connections: 5"
echo "   ⚠️  Change password in src/components/AuthGuard.tsx for production"

# Install dependencies
echo "📦 Installing dependencies..."
if command -v npm >/dev/null 2>&1; then
    npm ci --production
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install dependencies"
        exit 1
    fi
else
    echo "❌ Error: npm not found. Please install Node.js first."
    exit 1
fi

# Build the application
echo "🔨 Building application..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi

# Check if PM2 is available
if command -v pm2 >/dev/null 2>&1; then
    echo "🎯 Starting with PM2..."
    pm2 start ecosystem.config.js
    pm2 save
    echo "✅ Application started with PM2"
    echo "   Use 'pm2 list' to check status"
    echo "   Use 'pm2 logs' to view logs"
else
    echo "⚠️  PM2 not found. Starting with npm..."
    echo "   Note: This will run in foreground. Consider installing PM2 for production."
    echo "   Install PM2: npm install -g pm2"
    read -p "Press Enter to continue with npm start..."
    npm run prod:start
fi

echo ""
echo "🎉 Deployment completed!"
echo ""
echo "📋 Next steps:"
echo "1. Configure nginx/Apache reverse proxy"
echo "2. Set up SSL certificate"
echo "3. Configure firewall (ports 80, 443)"
echo "4. Test the application at your domain"
echo ""
echo "🔗 Useful URLs:"
echo "   Health check: http://your-domain.com/health"
echo "   Application: http://your-domain.com"
echo ""
echo "📖 See DEPLOYMENT-NO-TERMINAL.md for detailed nginx configuration"
