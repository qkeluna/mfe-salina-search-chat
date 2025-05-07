/* eslint-disable no-console */
/* eslint-disable react/destructuring-assignment */
import React, { ErrorInfo, ReactNode } from 'react';

/**
 * ErrorBoundary Component
 *
 * A React component that catches JavaScript errors anywhere in its child component tree,
 * logs those errors, and displays a fallback UI instead of the component tree that crashed.
 *
 * @component
 * @example
 * <ErrorBoundary fallback={<ErrorPage />}>
 *   <MyComponent />
 * </ErrorBoundary>
 */

interface ErrorBoundaryProps {
  /** The components that this boundary wraps */
  children: ReactNode;
  /** UI to display when an error occurs */
  fallback: ReactNode;
}

interface ErrorBoundaryState {
  /** Indicates whether the component has caught an error */
  hasError: boolean;
}

class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.log('ErrorBoundary caught an error');
    console.log({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
