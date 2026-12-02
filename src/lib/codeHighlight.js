/**
 * Shared dark-arcade syntax highlighter for Mission theories, Shrine dialogs, Hints, and Editor overlay.
 */
export function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function highlightCode(trackId, code) {
  const escaped = escapeHtml(code);
  const kwPattern =
    trackId === 'python'
      ? /\b(def|return|if|elif|else|for|in|range|while|class|pass|try|except|yield|import|from|True|False|None|and|or|not|print|int|float|str|list|map|lambda|sum)\b/g
      : trackId === 'cpp'
        ? /\b(int|double|float|char|string|bool|void|return|if|else|for|while|class|public|private|virtual|override|using|namespace|std|cout|cin|endl|new|delete|template|typename|vector|include)\b/g
        : /\b(const|let|var|function|return|if|else|for|while|class|async|await|new|true|false|null|undefined|console|Promise|JSON|Set|Map)\b/g;

  const commentRe = trackId === 'python' ? /(#.*)$/gm : /(\/\/.*$|\/\*[\s\S]*?\*\/)/gm;
  const tokens = [];
  let text = escaped.replace(commentRe, (m) => {
    const id = `@@TK${tokens.length}@@`;
    tokens.push(`<span class="tok-cmt">${m}</span>`);
    return id;
  });

  text = text.replace(/(&quot;|"|'|`)((?:\\.|(?!\1).)*)\1/g, (m) => {
    const id = `@@TK${tokens.length}@@`;
    tokens.push(`<span class="tok-str">${m}</span>`);
    return id;
  });

  text = text.replace(kwPattern, '<span class="tok-kw">$1</span>');
  text = text.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="tok-num">$1</span>');
  text = text.replace(/@@TK(\d+)@@/g, (_, idx) => tokens[Number(idx)] || '');
  return text + '\n';
}
