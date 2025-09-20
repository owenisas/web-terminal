# Web Terminal

A Next.js-based web application that provides terminal access to the host machine through a web browser. This project combines a React frontend with xterm.js for terminal emulation and a WebSocket server using node-pty for pseudo-terminal functionality.

## ⚠️ Security Warning

**This application provides full terminal access to your host system. Use with extreme caution and only in trusted environments.**

## Features

- 🖥️ Full terminal emulation in the browser using xterm.js
- 🔒 Basic authentication system
- 🌐 WebSocket-based real-time communication
- 🎨 Modern, responsive UI with Tailwind CSS
- 🛡️ Basic security measures including:
  - Connection limits
  - Rate limiting
  - Input sanitization
  - Session timeouts
  - Origin verification

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Unix-like operating system (macOS, Linux) or Windows with PowerShell

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd web-terminal
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

### Development Mode

To run both the Next.js frontend and WebSocket server simultaneously:

```bash
npm run dev:full
```

This will start:
- Next.js development server on `http://localhost:3000`
- WebSocket server on `ws://localhost:3001`

### Manual Start

You can also start the servers separately:

1. Start the WebSocket server:
```bash
npm run ws-server
```

2. In another terminal, start the Next.js app:
```bash
npm run dev
```

## Usage

1. Open your browser and navigate to `http://localhost:3000`
2. Enter the password when prompted (default: `terminal123`)
3. Once authenticated, you'll have access to the web terminal
4. Use the terminal just like any regular terminal interface

## Default Credentials

- **Password**: `terminal123`

**Important**: Change the default password in production by modifying the `DEFAULT_PASSWORD` constant in `src/components/AuthGuard.tsx`.

## Security Features

### Authentication
- Simple password-based authentication
- Session-based access control
- Logout functionality

### WebSocket Security
- Connection limit (max 5 concurrent connections)
- Rate limiting (100 messages per minute)
- Origin verification
- Connection timeouts (30 minutes)
- Input sanitization for dangerous commands

### Environment Protection
- Sensitive environment variables are filtered out
- Basic command blocking for destructive operations

## Configuration

### Security Settings

Edit `server/websocket-server.js` to modify:
- `MAX_CONNECTIONS`: Maximum concurrent connections
- `CONNECTION_TIMEOUT`: Session timeout duration
- `RATE_LIMIT`: Messages per minute limit
- `allowedOrigins`: Allowed origins for connections

### Authentication

Edit `src/components/AuthGuard.tsx` to change:
- `DEFAULT_PASSWORD`: Default login password
- Authentication logic

## Project Structure

```
web-terminal/
├── src/
│   ├── app/
│   │   ├── api/terminal/route.ts    # API route
│   │   ├── layout.tsx               # App layout
│   │   └── page.tsx                 # Main page
│   └── components/
│       ├── AuthGuard.tsx            # Authentication component
│       └── Terminal.tsx             # Terminal component
├── server/
│   └── websocket-server.js          # WebSocket server
└── package.json
```

## Technologies Used

- **Frontend**: Next.js, React, TypeScript, Tailwind CSS
- **Terminal**: xterm.js, @xterm/addon-fit
- **Backend**: Node.js, WebSocket (ws), node-pty
- **Build Tools**: Turbopack, ESLint

## Production Deployment

### Security Considerations for Production

1. **Change default password** and implement proper authentication
2. **Use HTTPS/WSS** for encrypted connections
3. **Implement proper origin verification**
4. **Set up firewall rules** to restrict access
5. **Use environment variables** for configuration
6. **Implement logging and monitoring**
7. **Consider using a reverse proxy** (nginx, Apache)
8. **Regularly update dependencies**

### Environment Variables

Create a `.env.local` file for production settings:

```env
NODE_ENV=production
WEBSOCKET_PORT=3001
NEXT_PUBLIC_WS_URL=wss://yourdomain.com/ws
```

## Troubleshooting

### Common Issues

1. **WebSocket connection failed**
   - Ensure the WebSocket server is running on port 3001
   - Check firewall settings
   - Verify origin configuration

2. **Terminal not loading**
   - Check browser console for errors
   - Ensure all dependencies are installed
   - Try refreshing the page

3. **Permission denied errors**
   - Check if node-pty has proper permissions
   - On some systems, you may need to run with elevated privileges

### Logs

- WebSocket server logs are displayed in the terminal running `npm run ws-server`
- Next.js logs are displayed in the terminal running `npm run dev`
- Browser console contains frontend logs

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational and development purposes. Use at your own risk.

## Disclaimer

This tool provides direct access to your system's terminal. The authors are not responsible for any damage or security breaches that may occur from using this software. Always implement proper security measures and use in controlled environments only.