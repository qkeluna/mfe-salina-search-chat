import { GoogleOAuthProvider } from '@react-oauth/google';
import React from 'react';
import { CONFIG } from './config/config';
import {
  QueryClientProvider,
  ThemeProvider,
  WebsocketProvider,
} from './providers';

/**
 * Provider component that wraps the application with all necessary context providers.
 *
 * This component sets up:
 * - Theme management with system default and persistent storage
 * - React Query client for data fetching
 * - Google OAuth authentication
 * - WebSocket connection management
 *
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to be wrapped with providers
 * @returns {JSX.Element} The provider-wrapped application
 */
const Provider = ({ children }: { children: React.ReactNode }) => {
  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <QueryClientProvider>
        <GoogleOAuthProvider clientId={CONFIG.GOOGLE_CLIENT_ID}>
          <WebsocketProvider>{children}</WebsocketProvider>
        </GoogleOAuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};

export default Provider;
