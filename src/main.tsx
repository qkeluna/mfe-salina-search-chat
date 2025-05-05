/* eslint-disable import/extensions */
import ReactDOM from 'react-dom/client';
import { scan } from 'react-scan';
import App from './App.tsx';
import './index.css';
import './styles/scrollbar.css';
import ErrorBoundary from './ErrorBoundary.tsx';
import ErrorPage from './components/customs/Errors/ErrorPage.tsx';
import { CONFIG } from './config/config.ts';

scan({
  enabled: CONFIG.isDevelopment,
  trackUnnecessaryRenders: CONFIG.isDevelopment,
  showToolbar: CONFIG.isDevelopment,
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <ErrorBoundary fallback={<ErrorPage />}>
    <App />
  </ErrorBoundary>,
);
