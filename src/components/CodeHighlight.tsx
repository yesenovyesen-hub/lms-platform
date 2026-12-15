import React from 'react';

interface CodeHighlightProps {
  code: string;
}

const TOKEN_REGEX =
  /(\/\/[^\n]*|#[^\n]*|--[^\n]*|\/\*[\s\S]*?\*\/|'[^'\n]*'|"[^"\n]*"|`[^`\n]*`|\b(?:const|let|var|function|return|interface|type|export|import|from|async|await|if|else|for|of|in|new|class|extends|def|class|SELECT|FROM|WHERE|CREATE|INDEX|CONCURRENTLY|ORDER|BY|LIMIT|JOIN|ON|AND|OR|AS|EXPLAIN|ANALYZE|name|runs-on|steps|uses|with|run|true|false|null|undefined|None|True|False)\b|\b(?:React|ReactNode|Promise|Record|Array|Partial|number|string|boolean|void|BaseModel|FastAPI|Depends|UUID|JSONB|TIMESTAMPTZ|AsyncState|ButtonProps|CourseCard|Query)\b|\b\d+(?:\.\d+)?\b)/g;

const KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'interface', 'type', 'export', 'import', 'from',
  'async', 'await', 'if', 'else', 'for', 'of', 'in', 'new', 'class', 'extends', 'def',
  'SELECT', 'FROM', 'WHERE', 'CREATE', 'INDEX', 'CONCURRENTLY', 'ORDER', 'BY', 'LIMIT',
  'JOIN', 'ON', 'AND', 'OR', 'AS', 'EXPLAIN', 'ANALYZE', 'name', 'runs-on', 'steps',
  'uses', 'with', 'run', 'true', 'false', 'null', 'undefined', 'None', 'True', 'False',
]);

const TYPES = new Set([
  'React', 'ReactNode', 'Promise', 'Record', 'Array', 'Partial', 'number', 'string', 'boolean',
  'void', 'BaseModel', 'FastAPI', 'Depends', 'UUID', 'JSONB', 'TIMESTAMPTZ', 'AsyncState',
  'ButtonProps', 'CourseCard', 'Query',
]);

function classifyToken(token: string): string | null {
  if (token.startsWith('//') || token.startsWith('#') || token.startsWith('--') || token.startsWith('/*')) {
    return 'tok-com';
  }
  if (token.startsWith("'") || token.startsWith('"') || token.startsWith('`')) {
    return 'tok-str';
  }
  if (/^\d/.test(token)) {
    return 'tok-num';
  }
  if (KEYWORDS.has(token)) {
    return 'tok-kw';
  }
  if (TYPES.has(token)) {
    return 'tok-type';
  }
  return null;
}

export function CodeHighlight({ code }: CodeHighlightProps) {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const regex = new RegExp(TOKEN_REGEX.source, 'g');

  while ((match = regex.exec(code)) !== null) {
    if (match.index > lastIndex) {
      parts.push(code.slice(lastIndex, match.index));
    }
    const token = match[0];
    const cls = classifyToken(token);
    if (cls) {
      parts.push(
        <span key={match.index} className={cls}>
          {token}
        </span>,
      );
    } else {
      parts.push(token);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < code.length) {
    parts.push(code.slice(lastIndex));
  }

  return <code>{parts}</code>;
}
