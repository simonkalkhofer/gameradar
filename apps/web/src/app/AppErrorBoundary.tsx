import { Component, type ErrorInfo, type ReactNode } from 'react';
import { useRouteError } from 'react-router';
import { ErrorFallback } from './ErrorFallback';

/** Catches render errors outside the router (providers, router setup). */
export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled render error', error, info.componentStack);
  }

  override render() {
    return this.state.failed ? <ErrorFallback /> : this.props.children;
  }
}

/** `errorElement` for the router: also covers failed lazy route chunks (e.g. after a deploy). */
export function RouteErrorPage() {
  const error = useRouteError();
  console.error('Route error', error);
  return <ErrorFallback />;
}
