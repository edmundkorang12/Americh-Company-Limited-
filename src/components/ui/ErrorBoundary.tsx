import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application render error:', error, info);
  }

  private handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4F6F8] flex items-center justify-center px-6 py-16">
          <div className="max-w-md w-full bg-white border border-[#E2E7EC] rounded-2xl p-8 text-center shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C5A15A] mb-3">
              Americh Estates
            </p>
            <h1 className="font-serif text-2xl font-semibold text-[#102B46] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#5A6B7B] leading-relaxed mb-6">
              The page encountered an unexpected issue while loading. Please refresh to try again.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center px-6 py-2.5 bg-[#102B46] hover:bg-[#193E63] text-white text-sm font-medium rounded-[50px] transition-colors cursor-pointer"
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
