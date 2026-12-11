import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected terminal error.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('S.S. Horizon Terminal ErrorBoundary caught:', error, info);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#090F1D] px-4 py-10 text-slate-100">
          <div className="w-full max-w-md rounded-2xl border border-cyan-400/50 bg-[#0b1526] p-6 text-center shadow-[0_0_40px_rgba(0,240,255,0.16)]">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
              S.S. Horizon · Safe Recovery
            </p>
            <h1 className="mt-2 font-display text-xl font-bold text-white">
              Bridge Console Stabilizing
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-xl border border-cyan-300/70 bg-cyan-500/20 px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
            >
              Reload S.S. Horizon Terminal
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
