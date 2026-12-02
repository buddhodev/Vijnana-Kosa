import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let friendly = 'An unexpected error occurred while loading the repository.';
    if (error?.message) {
      try {
        const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
        if (parsed && parsed.error) {
          friendly = `Repository sync encountered an error (${parsed.operationType ?? 'operation'}): ${parsed.error}`;
        } else {
          friendly = error.message;
        }
      } catch {
        friendly = error.message;
      }
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Bhāratīya-Vijñāna-Kośa ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FBF6EC] dark:bg-[#16110E] text-[#241914] dark:text-stone-100 px-6">
          <div className="max-w-lg w-full border border-[#E5D7BC] dark:border-[#3A2E24] bg-white dark:bg-[#1E1713] p-8 space-y-4">
            <p className="text-xs uppercase tracking-widest text-[#1D4A2E] dark:text-[#E5A94B]">
              Bhāratīya-Vijñāna-Kośa
            </p>
            <h1 className="text-2xl font-serif font-semibold text-[#6B0F0F] dark:text-[#F4E3C1]">
              Unable to complete this view
            </h1>
            <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[#6B0F0F] text-[#FFFDF8] rounded hover:bg-[#520A0A] transition-colors"
            >
              Return to Homepage
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
