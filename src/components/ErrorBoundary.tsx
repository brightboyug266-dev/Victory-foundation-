import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Victory Foundation UI error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let readable = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage) as { error?: string; path?: string };
        if (parsed.error) {
          readable = `${parsed.error}${parsed.path ? ` (${parsed.path})` : ''}`;
        }
      } catch {
        // Not JSON, display message as-is.
      }

      return (
        <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center px-6 py-16">
          <div className="max-w-lg w-full bg-white border border-[#E4E1DA] p-8 md:p-10">
            <p className="text-xs font-medium tracking-wider uppercase text-zinc-500 mb-3">
              Victory Foundation
            </p>
            <h1 className="font-serif text-2xl font-semibold text-zinc-900 mb-3">
              Something interrupted this view
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed mb-6 break-words">
              {readable}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] transition-colors cursor-pointer"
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
