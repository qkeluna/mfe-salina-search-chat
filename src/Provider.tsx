import React from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import {
  QueryClientProvider,
  ThemeProvider,
  WebsocketProvider,
} from './providers';
import { CONFIG } from './config/config';

const Provider = ({ children }: { children: React.ReactNode }) => {
  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <QueryClientProvider>
        {/* google client id */}
        <GoogleOAuthProvider clientId={CONFIG.GOOGLE_CLIENT_ID}>
          <WebsocketProvider>{children}</WebsocketProvider>
        </GoogleOAuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};

export default Provider;
