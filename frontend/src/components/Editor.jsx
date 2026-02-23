import { useCallback, useRef } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { json } from '@codemirror/lang-json';
import { xml } from '@codemirror/lang-xml';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { markdown } from '@codemirror/lang-markdown';
import { oneDark } from '@codemirror/theme-one-dark';
import { useStore } from '../store/useStore';

const languageExtensions = {
  javascript: () => javascript(),
  typescript: () => javascript({ typescript: true }),
  jsx: () => javascript({ jsx: true }),
  tsx: () => javascript({ jsx: true, typescript: true }),
  python: () => python(),
  json: () => json(),
  xml: () => xml(),
  html: () => html(),
  css: () => css(),
  markdown: () => markdown(),
  plaintext: () => [],
};

export default function Editor({ onChange, readOnly = false }) {
  const { 
    content, 
    language, 
    theme, 
    fontSize, 
    fontFamily, 
    wordWrap, 
    lineNumbers,
    setContent 
  } = useStore();
  
  const editorRef = useRef(null);

  const handleChange = useCallback((value) => {
    setContent(value);
    if (onChange) {
      onChange(value);
    }
  }, [onChange, setContent]);

  const getExtensions = useCallback(() => {
    const langExt = languageExtensions[language]?.() || [];
    return Array.isArray(langExt) ? langExt : [langExt];
  }, [language]);

  const getTheme = useCallback(() => {
    if (theme === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      return isDark ? oneDark : 'light';
    }
    return theme === 'dark' ? oneDark : 'light';
  }, [theme]);

  return (
    <div className="h-full w-full overflow-hidden">
      <CodeMirror
        ref={editorRef}
        value={content}
        height="100%"
        theme={getTheme()}
        extensions={getExtensions()}
        onChange={handleChange}
        readOnly={readOnly}
        basicSetup={{
          lineNumbers,
          highlightActiveLineGutter: true,
          highlightSpecialChars: true,
          history: true,
          foldGutter: true,
          drawSelection: true,
          dropCursor: true,
          allowMultipleSelections: true,
          indentOnInput: true,
          syntaxHighlighting: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: true,
          rectangularSelection: true,
          crosshairCursor: true,
          highlightActiveLine: true,
          highlightSelectionMatches: true,
          closeBracketsKeymap: true,
          defaultKeymap: true,
          searchKeymap: true,
          historyKeymap: true,
          foldKeymap: true,
          completionKeymap: true,
          lintKeymap: true,
        }}
        style={{
          fontSize: `${fontSize}px`,
          fontFamily: fontFamily === 'monospace' ? 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, monospace' :
                      fontFamily === 'serif' ? 'Georgia, "Times New Roman", serif' :
                      'system-ui, -apple-system, sans-serif',
        }}
        className="h-full"
      />
    </div>
  );
}
