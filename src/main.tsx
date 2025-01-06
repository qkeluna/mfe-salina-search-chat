/* eslint-disable import/extensions */
import Bugsnag from '@bugsnag/js';
import BugsnagPluginReact from '@bugsnag/plugin-react';
// import BugsnagPerformance from '@bugsnag/browser-performance';
import ReactDOM from 'react-dom/client';
import React from 'react';
import App from './App.tsx';
import './index.css';
import './styles/scrollbar.css';
// import ErrorBoundary from './ErrorBoundary.tsx';
import ErrorPage from './components/customs/Errors/ErrorPage.tsx';
import { CONFIG } from './config/config.ts';

Bugsnag.start({
  apiKey: CONFIG.BUGSNAG_API_KEY,
  plugins: [new BugsnagPluginReact(React)],
  enabledReleaseStages: ['staging', 'production'],
});

// BugsnagPerformance.start({ apiKey: CONFIG.BUGSNAG_API_KEY });

const BugsnagErrorBoundary = Bugsnag.getPlugin('react')!.createErrorBoundary();

const ErrorScreen = ({ clearError }: { clearError: () => void }) => {
  return <ErrorPage callback={clearError} />;
};

const onError = (event: any) => {
  console.log('Bugsnag Error: ', event);
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <BugsnagErrorBoundary FallbackComponent={ErrorScreen} onError={onError}>
    <App />
  </BugsnagErrorBoundary>,
);
