import { useEffect, useRef } from 'react'
import Editor from '@monaco-editor/react'

function createEditorDecorations(monaco, breakpoints, selectedDiagnostic, fileId) {
  const markers = breakpoints.map((breakpoint) => ({
    range: new monaco.Range(breakpoint.line, 1, breakpoint.line, 1),
    options: {
      glyphMarginClassName: breakpoint.enabled ? 'pegasus-breakpoint-enabled' : 'pegasus-breakpoint-disabled',
      glyphMarginHoverMessage: { value: `${breakpoint.enabled ? 'Enabled' : 'Disabled'} local breakpoint · line ${breakpoint.line}` },
    },
  }))
  if (selectedDiagnostic?.fileId === fileId) {
    markers.push({
      range: new monaco.Range(selectedDiagnostic.line, 1, selectedDiagnostic.line, 1),
      options: {
        isWholeLine: true,
        className: `pegasus-diagnostic-${selectedDiagnostic.severity}`,
        glyphMarginClassName: `pegasus-diagnostic-glyph-${selectedDiagnostic.severity}`,
        overviewRuler: {
          color: selectedDiagnostic.severity === 'error' ? '#f36b75' : selectedDiagnostic.severity === 'warning' ? '#f4c46a' : '#55b8e8',
          position: monaco.editor.OverviewRulerLane.Right,
        },
      },
    })
  }
  return markers
}

export default function CodeEditor({
  value,
  onChange,
  language,
  onCursor,
  onEditorReady,
  onToggleBreakpoint,
  breakpoints,
  selectedDiagnostic,
  fileId,
  settings,
}) {
  const editorRef = useRef(null)
  const monacoRef = useRef(null)
  const decorationsRef = useRef(null)
  const gutterListenerRef = useRef(null)

  const handleMount = (editor, monaco) => {
    editorRef.current = editor
    monacoRef.current = monaco
    decorationsRef.current = editor.createDecorationsCollection()
    decorationsRef.current.set(createEditorDecorations(monaco, breakpoints, selectedDiagnostic, fileId))
    monaco.editor.defineTheme('pegasus-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: 'C792EA' },
        { token: 'string', foreground: 'F6A36B' },
        { token: 'number', foreground: 'F6C177' },
        { token: 'comment', foreground: '72869D', fontStyle: 'italic' },
        { token: 'type', foreground: '82D9D2' },
      ],
      colors: {
        'editor.background': '#071321',
        'editor.foreground': '#DCE7F5',
        'editorLineNumber.foreground': '#53677F',
        'editorLineNumber.activeForeground': '#DCE7F5',
        'editorCursor.foreground': '#36C8FF',
        'editor.selectionBackground': '#164A6B88',
        'editor.lineHighlightBackground': '#102238',
        'editorIndentGuide.background1': '#18314A',
        'editorIndentGuide.activeBackground1': '#2D6388',
        'minimap.background': '#071321',
      },
    })
    monaco.editor.setTheme('pegasus-dark')
    editor.onDidChangeCursorPosition((event) => {
      onCursor?.({ line: event.position.lineNumber, column: event.position.column })
    })
    gutterListenerRef.current = editor.onMouseDown((event) => {
      const targetType = event.target.type
      const { GUTTER_GLYPH_MARGIN, GUTTER_LINE_NUMBERS } = monaco.editor.MouseTargetType
      if (
        event.event.leftButton
        && (targetType === GUTTER_GLYPH_MARGIN || targetType === GUTTER_LINE_NUMBERS)
        && event.target.position?.lineNumber
      ) {
        onToggleBreakpoint?.(event.target.position.lineNumber)
      }
    })
    onEditorReady?.(editor)
  }

  useEffect(() => () => {
    gutterListenerRef.current?.dispose()
    decorationsRef.current?.clear()
    editorRef.current = null
    monacoRef.current = null
    onEditorReady?.(null)
  }, [])

  useEffect(() => {
    const editor = editorRef.current
    const monaco = monacoRef.current
    const collection = decorationsRef.current
    if (!editor || !monaco || !collection) return
    collection.set(createEditorDecorations(monaco, breakpoints, selectedDiagnostic, fileId))
  }, [breakpoints, fileId, selectedDiagnostic])

  return (
    <div className="monaco-wrap">
      <Editor
        height="100%"
        language={language}
        value={value}
        onChange={(nextValue) => onChange(nextValue ?? '')}
        theme="pegasus-dark"
        onMount={handleMount}
        options={{
          automaticLayout: true,
          autoClosingBrackets: 'always',
          autoClosingQuotes: 'always',
          bracketPairColorization: { enabled: true },
          fontFamily: 'JetBrains Mono, Consolas, monospace',
          fontSize: settings.fontSize,
          folding: true,
          glyphMargin: true,
          guides: { bracketPairs: true, indentation: true },
          lineHeight: 22,
          lineNumbers: settings.lineNumbers ? 'on' : 'off',
          matchBrackets: 'always',
          minimap: { enabled: settings.minimapEnabled, renderCharacters: false },
          multiCursorModifier: 'ctrlCmd',
          overviewRulerBorder: false,
          padding: { top: 12, bottom: 12 },
          renderLineHighlight: 'all',
          scrollBeyondLastLine: false,
          smoothScrolling: true,
          tabSize: settings.tabSize,
          insertSpaces: true,
          wordWrap: settings.wordWrap,
        }}
      />
    </div>
  )
}
