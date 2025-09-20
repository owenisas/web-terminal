'use client';

import { useEffect, useRef, useState } from 'react';
import { Terminal as XTerm, ITheme } from 'xterm';
import { FitAddon } from '@xterm/addon-fit';
import 'xterm/css/xterm.css';

interface TerminalProps {
  className?: string;
}

export default function Terminal({ className = '' }: TerminalProps) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!terminalRef.current) return;

    let terminal: XTerm | null = null;
    let fitAddon: FitAddon | null = null;
    let mounted = true;

    const initializeTerminal = async () => {
      try {
        // Initialize xterm.js
        terminal = new XTerm({
          theme: {
            background: '#1e1e1e',
            foreground: '#d4d4d4',
            cursor: '#d4d4d4',
            selectionBackground: '#264f78',
            black: '#000000',
            red: '#cd3131',
            green: '#0dbc79',
            yellow: '#e5e510',
            blue: '#2472c8',
            magenta: '#bc3fbc',
            cyan: '#11a8cd',
            white: '#e5e5e5',
            brightBlack: '#666666',
            brightRed: '#f14c4c',
            brightGreen: '#23d18b',
            brightYellow: '#f5f543',
            brightBlue: '#3b8eea',
            brightMagenta: '#d670d6',
            brightCyan: '#29b8db',
            brightWhite: '#e5e5e5'
          } as ITheme,
          fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
          fontSize: 14,
          lineHeight: 1.2,
          cursorBlink: true,
          cursorStyle: 'block',
          scrollback: 1000,
          tabStopWidth: 4,
          cols: 80,
          rows: 24,
        });

        if (!mounted || !terminalRef.current) return;

        fitAddon = new FitAddon();
        terminal.loadAddon(fitAddon);
        terminal.open(terminalRef.current);
        
        // Store references
        xtermRef.current = terminal;
        fitAddonRef.current = fitAddon;

        // Wait for DOM to be ready and then fit
        await new Promise(resolve => setTimeout(resolve, 150));
        
        if (!mounted || !fitAddon || !terminal || !terminalRef.current) return;

        try {
          // Check if terminal has proper dimensions before fitting
          const element = terminalRef.current;
          if (element.offsetWidth > 0 && element.offsetHeight > 0) {
            fitAddon.fit();
          } else {
            // If dimensions are not ready, wait a bit more
            setTimeout(() => {
              if (mounted && fitAddon && element.offsetWidth > 0 && element.offsetHeight > 0) {
                try {
                  fitAddon.fit();
                } catch (error) {
                  console.warn('Delayed fit failed:', error);
                }
              }
            }, 300);
          }
        } catch (error) {
          console.warn('Error fitting terminal:', error);
        }

        // Initialize WebSocket connection after terminal is ready
        if (mounted) {
          initializeWebSocket();
        }

      } catch (error) {
        console.error('Error initializing terminal:', error);
        setError('Failed to initialize terminal');
      }
    };

    initializeTerminal();

    // Initialize WebSocket connection with delay
    const initializeWebSocket = async () => {
      if (!mounted || !terminal) return;
      
      // Wait for terminal to be fully initialized
      await new Promise(resolve => setTimeout(resolve, 300));
      
      if (!mounted || !terminal) return;
      
      try {
        terminal.writeln('🔄 Connecting to terminal server...');
        
        // Connect to WebSocket (hardcoded for simplicity)
        const wsUrl = window.location.protocol === 'https:' 
          ? `wss://${window.location.host}/ws`
          : 'ws://localhost:3001';
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!mounted) return;
          setIsConnected(true);
          setError(null);
          if (terminal) {
            terminal.writeln('🔗 Connected to terminal server');
          }
        };

        ws.onmessage = (event) => {
          if (!mounted || !terminal) return;
          try {
            const message = JSON.parse(event.data);
            
            switch (message.type) {
              case 'output':
                terminal.write(message.data);
                break;
              case 'connected':
                terminal.writeln(`\r\n✅ ${message.message}`);
                break;
              case 'exit':
                terminal.writeln(`\r\n💀 Terminal exited with code: ${message.code}`);
                setIsConnected(false);
                break;
              case 'pong':
                // Heartbeat response
                break;
            }
          } catch (error) {
            console.error('Error parsing message:', error);
          }
        };

        ws.onclose = (event) => {
          if (!mounted) return;
          setIsConnected(false);
          if (terminal) {
            if (event.code !== 1000) { // Not a normal closure
              terminal.writeln(`\r\n❌ Connection closed unexpectedly (code: ${event.code})`);
            } else {
              terminal.writeln('\r\n❌ Connection closed');
            }
          }
        };

        ws.onerror = (event) => {
          if (!mounted) return;
          setError('WebSocket connection error');
          setIsConnected(false);
          if (terminal) {
            terminal.writeln('\r\n❌ Connection error - Check if WebSocket server is running');
          }
          console.error('WebSocket error:', event);
        };

        // Handle terminal input
        terminal.onData((data: string) => {
          if (mounted && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'input', data }));
          }
        });

        // Handle terminal resize
        terminal.onResize(({ cols, rows }: { cols: number; rows: number }) => {
          if (mounted && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'resize', cols, rows }));
          }
        });

      } catch (error) {
        setError('Failed to initialize terminal connection');
        terminal.writeln('❌ Failed to connect to terminal server');
        console.error('Connection error:', error);
      }
    };

    initializeWebSocket();

    // Handle window resize
    const handleResize = () => {
      if (mounted && fitAddonRef.current && xtermRef.current && terminalRef.current) {
        try {
          // Small delay to ensure DOM has updated
          setTimeout(() => {
            if (mounted && fitAddonRef.current && terminalRef.current) {
              const element = terminalRef.current;
              if (element.offsetWidth > 0 && element.offsetHeight > 0) {
                fitAddonRef.current.fit();
              }
            }
          }, 10);
        } catch (error) {
          console.warn('Error during resize:', error);
        }
      }
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      mounted = false;
      window.removeEventListener('resize', handleResize);
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (xtermRef.current) {
        xtermRef.current.dispose();
      }
    };
  }, []);

  const reconnect = async () => {
    if (wsRef.current) {
      wsRef.current.close();
    }
    
    // Wait a bit before reconnecting
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  return (
    <div className={`flex flex-col h-full ${className}`}>
      <div className="bg-gray-800 text-white p-2 flex justify-between items-center border-b border-gray-600">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className="text-sm font-mono">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {error && (
            <span className="text-red-400 text-xs">{error}</span>
          )}
          <button
            onClick={reconnect}
            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs transition-colors"
            disabled={isConnected}
          >
            Reconnect
          </button>
        </div>
      </div>
      <div 
        ref={terminalRef} 
        className="flex-1 bg-[#1e1e1e] p-2"
        style={{ 
          minHeight: '400px',
          width: '100%',
          height: '100%',
          position: 'relative'
        }}
      />
    </div>
  );
}
