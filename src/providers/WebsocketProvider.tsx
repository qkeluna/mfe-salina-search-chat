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
      transports: ['websocket', 'polling'],
    });
  }

  const socket = socketRef.current;

  useEffect(() => {
    // Handle connection and disconnection
    socket.on('connect', () => {
      console.warn('Connected to Websocket');
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.warn('Disconnected from Websocket');
      setIsConnected(false);
    });

    // Handle reconnection attempts
    socket.on('reconnect_attempt', (attempt) => {
      console.warn(`Reconnect attempt ${attempt}`);
    });

    socket.on('reconnect', () => {
      console.warn('Reconnected to Websocket');
      setIsConnected(true);
    });

    socket.on('reconnect_error', (error) => {
      console.warn('Reconnection error:', error);
    });

    socket.on('reconnect_failed', () => {
      console.warn('Failed to reconnect after maximum attempts');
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
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
