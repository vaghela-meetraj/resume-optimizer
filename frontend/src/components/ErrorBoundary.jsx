import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-[#fafafa] dark:bg-black text-gray-900 dark:text-white">
          <h1 className="text-3xl font-extrabold mb-3">Something went wrong</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 max-w-md">
            An unexpected display error occurred. Reload the page to continue.
          </p>
          <button
            type="button"
            onClick={() => window.location.assign('/')}
            className="px-6 py-3 rounded-lg bg-primary text-white text-xs font-bold uppercase tracking-wider hover:bg-blue-700 transition-colors"
          >
            Reload App
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
