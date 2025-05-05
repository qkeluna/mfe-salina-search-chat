/* eslint-disable import/extensions */
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './styles/scrollbar.css';
import ErrorBoundary from './ErrorBoundary.tsx';
import ErrorPage from './components/customs/Errors/ErrorPage.tsx';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <ErrorBoundary fallback={<ErrorPage />}>
    <App />
  </ErrorBoundary>,
);
