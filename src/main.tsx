import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import ErrorBoundary from './ErrorBoundary';
import ErrorPage from './components/customs/Errors/ErrorPage';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary fallback={<ErrorPage />}>
    <App />
  </ErrorBoundary>,
);
