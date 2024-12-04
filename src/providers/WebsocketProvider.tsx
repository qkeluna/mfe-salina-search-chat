/* eslint-disable no-underscore-dangle */
import { CONFIG } from '@/config/config';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useMemo,
  useRef,
} from 'react';
import { io, Socket } from 'socket.io-client';

// Define the type for our context value
interface SocketContextType {
  socket: Socket;
  websocketIsConnected: boolean;
}

// Create the context
const SocketContext = createContext<SocketContextType | undefined>(undefined);

interface SocketProviderProps {
  children: ReactNode;
}

const WebsocketProvider = ({ children }: SocketProviderProps) => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);

  if (!socketRef.current) {
    socketRef.current = io(CONFIG.API_URL, {
      withCredentials: true,
      path: '/ws',
      reconnection: true,
      reconnectionAttempts: 100,
      reconnectionDelay: 1000,
    });

    (window as any).__SOCKET_CONNECTION__ = socketRef.current;
  }

  const socket = socketRef.current;

  useEffect(() => {
    // Handle connection and disconnection
    socket.on('connect', () => {
      console.log('Connected to Websocket');
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from Websocket');
      setIsConnected(false);
    });

    // Handle reconnection attempts
    socket.on('reconnect_attempt', (attempt) => {
      console.log(`Reconnect attempt ${attempt}`);
    });

    socket.on('reconnect', () => {
      console.log('Reconnected to Websocket');
      setIsConnected(true);
    });

    socket.on('reconnect_error', (error) => {
      console.log('Reconnection error:', error);
    });

    socket.on('reconnect_failed', () => {
      console.log('Failed to reconnect after maximum attempts');
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const value = useMemo(
    () => ({ socket, websocketIsConnected: isConnected }),
    [socket, isConnected],
  );

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};

export default WebsocketProvider;

// Hook to use the Socket context
export const useWebSocket = (): SocketContextType => {
  const context = useContext(SocketContext);

  if (context !== undefined) {
    return context;
  }

  // Check for existing global socket connection
  const globalSocket = (window as any).__SOCKET_CONNECTION__;
  if (globalSocket) {
    return {
      socket: globalSocket,
      websocketIsConnected: globalSocket.connected,
    };
  }
  throw new Error('useSocket must be used within a SocketProvider');
};
