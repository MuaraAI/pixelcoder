import React from 'react';

// Keeps a component crash from blanking the whole page.
export default class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    const { lang = 'id', onBack } = this.props;
    const isEn = lang === 'en';
    if (!this.state.error) return this.props.children;
    return (
      <div
        role="alert"
        className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center font-mono"
      >
        <p className="font-pixel text-[10px] text-[#F43F5E]">
          {isEn ? 'RUNTIME ERROR' : 'ERROR SAAT JALAN'}
        </p>
        <p className="text-xs text-[#94A3B8] max-w-md break-words">
          {String(this.state.error?.message || this.state.error)}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="arcade-btn arcade-btn-dark text-xs px-4 py-2"
          >
            {isEn ? 'Try again' : 'Coba lagi'}
          </button>
          {onBack && (
            <button
              type="button"
              onClick={() => {
                this.setState({ error: null });
                onBack();
              }}
              className="font-mono text-[11px] text-[#94A3B8] hover:text-[#F8FAFC] underline underline-offset-4 px-2 py-2"
            >
              {isEn ? 'Back to home' : 'Kembali ke beranda'}
            </button>
          )}
        </div>
      </div>
    );
  }
}
