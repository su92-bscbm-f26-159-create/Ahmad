import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ESTORA boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center px-6">
          <div className="max-w-md w-full border border-[#E4E4E0] bg-white p-10 text-center">
            <AlertTriangle className="w-6 h-6 text-[#8C7355] mx-auto mb-5" strokeWidth={1.5} />
            <h1 className="font-serif text-3xl text-[#111315] tracking-tight mb-3">
              Something went quiet
            </h1>
            <p className="text-sm text-[#5A5E63] leading-relaxed mb-8">
              We encountered an unexpected interruption while loading this view. Please reload the
              application to continue.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-wider uppercase hover:bg-[#26292E] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
