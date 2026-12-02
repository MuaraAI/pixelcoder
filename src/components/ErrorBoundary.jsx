import React from 'react';

// Keeps a component crash from blanking the whole page.
export default class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center font-mono">
        <p className="font-pixel text-[10px] text-[#F43F5E]">RUNTIME ERROR</p>
        <p className="text-xs text-[#94A3B8] max-w-md break-words">
          {String(this.state.error?.message || this.state.error)}
        </p>
        <button
          type="button"
          onClick={() => this.setState({ error: null })}
          className="arcade-btn arcade-btn-dark text-xs px-4 py-2"
        >
          Coba lagi
        </button>
      </div>
    );
  }
}
