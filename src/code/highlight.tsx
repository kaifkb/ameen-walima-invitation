import { useMemo, type ReactNode } from 'react';

export type CodeLanguage = 'html' | 'css' | 'js';

type Token = { kind: string | null; text: string };

const HTML_PATTERN =
  /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/?[a-zA-Z][\w:-]*|\/?>|[a-zA-Z_:][\w:.-]*(?==)|"[^"]*"|'[^']*'/gi;
const CSS_PATTERN =
  /\/\*[\s\S]*?\*\/|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|@[\w-]+|--[\w-]+|#[0-9a-fA-F]{3,8}\b|-?\d*\.?\d+(?:[a-z%]+)?\b|[a-zA-Z-]+(?=\s*:)|[{}]/g;

const JS_KEYWORDS = [
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'of', 'in', 'while', 'do', 'switch', 'case',
  'break', 'continue', 'try', 'catch', 'finally', 'throw', 'new', 'typeof', 'instanceof', 'async', 'await',
  'class', 'extends', 'export', 'import', 'from', 'default', 'this', 'null', 'undefined', 'true', 'false', 'void',
  'delete', 'yield', 'static',
];
const JS_KEYWORD_SET = new Set(JS_KEYWORDS);
const JS_PATTERN = new RegExp(
  [
    String.raw`\/\/[^\n]*`,
    String.raw`\/\*[\s\S]*?\*\/`,
    String.raw`"(?:[^"\\]|\\.)*"`,
    String.raw`'(?:[^'\\]|\\.)*'`,
    '`(?:[^`\\\\]|\\\\.)*`',
    String.raw`\b(?:${JS_KEYWORDS.join('|')})\b`,
    String.raw`\b\d+(?:\.\d+)?\b`,
    String.raw`[A-Za-z_$][\w$]*(?=\()`,
  ].join('|'),
  'g',
);

/** Walks a pattern's matches, keeping the text between them as plain tokens. */
function tokenize(
  source: string,
  pattern: RegExp,
  classify: (text: string, index: number) => string | null,
): Token[] {
  const tokens: Token[] = [];
  let cursor = 0;
  for (const match of source.matchAll(pattern)) {
    const text = match[0];
    if (match.index > cursor) tokens.push({ kind: null, text: source.slice(cursor, match.index) });
    tokens.push({ kind: classify(text, match.index), text });
    cursor = match.index + text.length;
  }
  if (cursor < source.length) tokens.push({ kind: null, text: source.slice(cursor) });
  return tokens;
}

function tokenizeHtml(source: string): Token[] {
  let inTag = false;
  return tokenize(source, HTML_PATTERN, (text) => {
    if (text.startsWith('<!--')) return 'tok-comment';
    if (text.startsWith('<')) {
      inTag = !text.endsWith('>');
      return 'tok-tag';
    }
    if (!inTag) return null; // quotes and words that are ordinary page text
    if (text === '>' || text === '/>') {
      inTag = false;
      return null;
    }
    return text.startsWith('"') || text.startsWith("'") ? 'tok-string' : 'tok-attr';
  });
}

function tokenizeCss(source: string): Token[] {
  let depth = 0;
  let scanned = 0;
  const countBraces = (text: string) => {
    for (const char of text) {
      if (char === '{') depth += 1;
      else if (char === '}') depth = Math.max(0, depth - 1);
    }
  };
  return tokenize(source, CSS_PATTERN, (text, index) => {
    countBraces(source.slice(scanned, index));
    scanned = index + text.length;
    const previous = index > 0 ? source[index - 1] : '';
    if (text.startsWith('/*')) return 'tok-comment';
    if (text.startsWith('"') || text.startsWith("'")) return 'tok-string';
    if (text.startsWith('@')) return 'tok-at';
    if (text.startsWith('--')) return 'tok-var';
    if (text.startsWith('#')) return 'tok-color';
    if (/^-?[\d.]/.test(text)) return /[\w-]/.test(previous) ? null : 'tok-number';
    if (text === '{' || text === '}') return null;
    return depth > 0 ? 'tok-prop' : null; // a name before ":" is a property only inside a block
  });
}

function tokenizeJs(source: string): Token[] {
  return tokenize(source, JS_PATTERN, (text, index) => {
    const previous = index > 0 ? source[index - 1] : '';
    if (text.startsWith('//') || text.startsWith('/*')) return 'tok-comment';
    if (text.startsWith('"') || text.startsWith("'") || text.startsWith('`')) return 'tok-string';
    if (/^\d/.test(text)) return /[\w$]/.test(previous) ? null : 'tok-number';
    return JS_KEYWORD_SET.has(text) ? 'tok-keyword' : 'tok-func';
  });
}

function tokenizeSource(source: string, language: CodeLanguage): Token[] {
  if (language === 'html') return tokenizeHtml(source);
  if (language === 'css') return tokenizeCss(source);
  return tokenizeJs(source);
}

/** Source code with line numbers and light syntax colouring. */
export function CodeLines({ code, language }: { code: string; language: CodeLanguage }): ReactNode {
  const lines = useMemo(() => {
    const rows: Token[][] = [[]];
    for (const token of tokenizeSource(code, language)) {
      token.text.split('\n').forEach((part, index) => {
        if (index > 0) rows.push([]);
        if (part) rows[rows.length - 1].push({ kind: token.kind, text: part });
      });
    }
    return rows;
  }, [code, language]);

  return (
    <>
      {lines.map((tokens, lineNumber) => (
        <div className="code-line" key={lineNumber}>
          <span className="code-gutter">{lineNumber + 1}</span>
          <span className="code-text">
            {tokens.map((token, index) =>
              token.kind ? (
                <span className={token.kind} key={index}>
                  {token.text}
                </span>
              ) : (
                token.text
              ),
            )}
          </span>
        </div>
      ))}
    </>
  );
}
