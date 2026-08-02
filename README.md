# Web Terminal

Access your host machine's terminal through a browser. Next.js frontend with xterm.js, WebSocket server with node-pty.

> **⚠️ This provides full terminal access to your host system. Use only in trusted environments.**

## Features

- **Terminal emulation** — full xterm.js in the browser
- **WebSocket transport** — real-time bidirectional communication
- **Authentication** — password-based session control
- **Security layers** — connection limits, rate limiting, input sanitization, session timeouts, origin verification
- **Responsive UI** — Tailwind CSS, modern design

## Quick Start

```bash
git clone https://github.com/owenisas/web-terminal.git
cd web-terminal
npm install

# Start both servers (Next.js + WebSocket)
npm run dev:full
```

Open `http://localhost:3000`, enter the password (default: `terminal123`), and you have a terminal.

## Architecture

```
┌─────────────┐     WebSocket (ws://localhost:3001)     ┌──────────────┐
│  Browser     │◀───────────────────────────────────────▶│  Node.js     │
│  xterm.js    │                                          │  ws + node-pty│
│  Next.js     │                                          │  (shell)     │
└─────────────┘                                          └──────────────┘
```

| Component | Tech |
|-----------|------|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Terminal | xterm.js, @xterm/addon-fit |
| Backend | Node.js, WebSocket (ws), node-pty |

## Security

| Layer | Default |
|-------|---------|
| Max connections | 5 concurrent |
| Rate limit | 100 messages/min |
| Session timeout | 30 minutes |
| Origin verification | Enabled |
| Dangerous commands | Sanitized/blocked |
| Env variables | Filtered out |

## Configuration

**WebSocket server** (`server/websocket-server.js`):
- `MAX_CONNECTIONS`, `CONNECTION_TIMEOUT`, `RATE_LIMIT`, `allowedOrigins`

**Auth** (`src/components/AuthGuard.tsx`):
- `DEFAULT_PASSWORD` — change this in production

## Running Separately

```bash
npm run ws-server   # WebSocket on :3001
npm run dev         # Next.js on :3000
```

## Project Structure

```
web-terminal/
├── src/
│   ├── app/
│   │   ├── api/terminal/route.ts    # API route
│   │   ├── layout.tsx               # App layout
│   │   └── page.tsx                 # Main page
│   └── components/
│       ├── AuthGuard.tsx            # Authentication
│       └── Terminal.tsx             # Terminal component
├── server/
│   └── websocket-server.js          # WebSocket + node-pty
└── package.json
```

## Production

1. Change the default password
2. Use HTTPS/WSS
3. Set up firewall rules
4. Use environment variables for secrets

```env
NODE_ENV=production
WEBSOCKET_PORT=3001
NEXT_PUBLIC_WS_URL=wss://yourdomain.com/ws
```

## License

MIT
