import { NextRequest } from 'next/server';

// Simple API route to check if the WebSocket server should be started
export async function GET(request: NextRequest) {
  return new Response(JSON.stringify({ 
    message: 'Terminal API ready',
    websocketUrl: 'ws://localhost:3001'
  }), { 
    status: 200,
    headers: {
      'Content-Type': 'application/json'
    }
  });
}
