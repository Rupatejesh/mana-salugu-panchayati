import { Component } from 'react';

/**
 * Top-level React error boundary preventing blank-screen crashes.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    // Keep production logging safe — avoid leaking internal state.
    if (import.meta.env.DEV) {
      console.error('UI ErrorBoundary caught:', error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-ivory-50 px-6 text-center text-ink-900">
          <div className="max-w-md rounded-2xl border border-sand-200 bg-surface p-8 shadow-soft">
            <h1 className="text-xl font-bold text-forest-900">Something went wrong</h1>
            <p className="mt-2 text-sm text-ink-600">
              Please reload the page. If this persists, check your browser console during local
              development.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-forest-700"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
