# PEGASUS — 8086 Assembly IDE

PEGASUS is a desktop-first React IDE prototype for a COAL university project. Phase 3 adds an ID-based virtual project, persistent file operations, multi-file editing, Monaco find/replace, and editor preferences. Phase 4 adds a simulated output terminal, assembly preview, diagnostics, and debugging workspace. All functionality is frontend-only.

## Requirements

- Node.js 18.18+ (Node.js 20 LTS recommended)
- npm 9+

## Install and run

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## Build and preview

```bash
cd frontend
npm run build
npm run preview
```

## Phase 3 functionality

- Nested virtual project tree with stable unique IDs, paths, file types, and text content.
- Create files/folders in the selected directory; rename and delete items from the explorer right-click menu.
- Duplicate sibling names are rejected. Folder renames update descendant paths. Deleting a folder removes its open child tabs after confirmation.
- Monaco editor with automatic C, C++, Python, and plain-text language selection; editor language can also be changed manually.
- Multiple file tabs, active-file synchronization, unsaved indicators, save/discard confirmation on tab close, and quick file opening.
- Monaco find/replace UI, syntax highlighting, line numbers, folding, bracket matching/auto-closing, minimap, word wrap, indentation, smooth scrolling, and multiple cursors.
- Font size, tab size, line numbers, word wrap, and minimap settings.
- Project content/tree and editor preferences persist in browser `localStorage`. Changes are written to the virtual project as you edit and survive refresh; Ctrl+S clears the unsaved indicator.
- Reset the saved project from Explorer actions or Editor Settings.
- Existing PEGASUS branding, dark navy/cyan layout, AI mock assistant, and bottom workspace are preserved.

## Phase 4 output and debugging workspace

- Run Preview appends timestamped sample output to a session-only terminal history. Terminal output can be copied, cleared, and scrolled to the latest entry.
- Assembly Output shows a line-numbered, syntax-colored simulated 8086 preview, with copy and `.asm` download actions. It is not generated from the active source.
- Errors contains explicitly labeled mock diagnostics with severity filters, counts, clearing, file navigation, and Monaco line/column highlighting. No compiler analysis is run.
- The Debug Console provides simulated Idle, Starting, Running, Paused, Stopped, and Completed states, plus start, pause, resume, stop, restart, and clear actions.
- Variables are illustrative local/global samples shown only during an active simulated debug session; their values advance as the simulated session progresses.
- Breakpoints can be toggled in the Monaco gutter, added at the current cursor, enabled/disabled, removed, cleared, and navigated to. Their state is shared with the panel across open files for the current page session.
- Output history, diagnostics, breakpoints, and debug state are temporary UI state and are not persisted after refresh. The existing virtual project and editor preferences remain persisted.

## Phase 5 AI assistant

- The assistant uses local mock logic for code explanation, heuristic review suggestions, illustrative optimization ideas, and educational 8086 topics. It does not contact an AI provider, compile code, or claim compiler diagnostics.
- Send with Enter or insert a newline with Shift+Enter. The empty-chat welcome screen includes suggested prompts; Explain, Find errors, and Optimize actions use the current Monaco selection, or the open file when there is no selection.
- Messages show timestamps and captured file/selection context. Assistant responses support headings, lists, inline formatting, and code blocks with copy, insert-at-cursor, and explicit replace-selection actions. Replace is rejected if the captured selection has changed.
- Start chats, switch between recent conversations, clear the current chat, or delete a conversation. Clear and delete actions ask for confirmation. Conversation history is stored in browser `localStorage`; it may include the code context you asked the local assistant to analyze. A browser-storage warning is shown if persistence fails.
- A response can be regenerated from its original prompt/context. Interrupted mock responses are marked after a refresh and can be regenerated. Clipboard errors and assistant/storage failures are surfaced in the panel.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| Ctrl+S | Save the active file |
| Ctrl+N | Create a file |
| Ctrl+Shift+N | Create a folder |
| Ctrl+O | Open the file picker |
| Ctrl+W | Close the active tab (asks before discarding unsaved changes) |
| Ctrl+Enter | Run the simulated preview |
| Ctrl+F | Monaco find |
| Ctrl+H | Monaco find and replace |
| Ctrl+Z | Undo in Monaco |
| Ctrl+Shift+Z | Redo in Monaco |
| Ctrl+P | Quick open by file name or path |
| Escape | Close the active modal or open menu |

Monaco provides match navigation, current/all replacement, and search highlights in its built-in find widget. The browser's native Ctrl+Z / Ctrl+Shift+Z behavior is preserved while the editor has focus.
Ctrl+O and Ctrl+P both open the existing file picker. A command palette is not part of this frontend, so Ctrl+Shift+P is not assigned.

## Architecture

The Vite application, package manifests, assets, and source code are under `frontend/`. The repository-level README and `.gitignore` remain at the root. Paths in the source tree below are relative to `frontend/`.

```text
src/
  components/
    Explorer.jsx             Recursive project tree and context menus
    IDEOverlays.jsx          File dialogs, confirmations, settings, quick open
    CodeEditor.jsx           Monaco theme, editor features, diagnostics, and breakpoint markers
    EditorTabs.jsx           Multi-file tabs and dirty indicators
    EditorToolbar.jsx        Save, search, wrap, and settings actions
    Navbar.jsx               Menus and Phase 2 shell controls
    ActivityBar.jsx
    AIAssistant.jsx          Chat state, actions, and local response orchestration
    ChatHistory.jsx          Switch and delete persisted conversations
    ChatMessage.jsx          Timestamped user/assistant messages and context
    MarkdownContent.jsx      Safe lightweight Markdown and assistant code blocks
    ChatCodeBlock.jsx        Copy/insert/replace actions for generated snippets
    StatusBar.jsx
  hooks/
    useFileSystem.js         Project operations and localStorage persistence
    useEditorTabs.js         Active and open editor tabs
    useEditorSettings.js     Persisted Monaco preferences
    useKeyboardShortcuts.js  Application shortcuts and cleanup
    useAIConversations.js    Persistent local conversation history
  utils/
    fileHelpers.js           Tree traversal, validation, and file operations
    languageDetector.js      File extension to Monaco language
    mockAIResponses.js       Deterministic educational/review mock responses
    terminalHelpers.js       Timestamped terminal entries and clipboard formatting
  data/
    initialProject.js        Starter virtual project
    mockData.js              Sample editor files, diagnostics, and simulated execution/assembly data
  layouts/
    IDELayout.jsx            State orchestration and existing IDE layout
  panels/
    BottomPanel.jsx          Output, diagnostics, and assembly tabs
    OutputPanel.jsx          Simulated terminal
    ErrorPanel.jsx           Filterable mock diagnostics
    AssemblyPanel.jsx        Simulated 8086 preview
    DebugConsole.jsx         Simulated debugger controls and messages
    VariablesPanel.jsx       Sample variable inspector
    BreakpointsPanel.jsx     Synchronized local breakpoint list
```

The virtual file tree is the source of truth for edited text. `useFileSystem` persists that tree under `pegasus-ide-phase-3-project`; `useEditorSettings` stores preferences under `pegasus-ide-phase-3-editor-preferences`. Missing or invalid saved projects fall back to the starter project. If browser storage is unavailable or full, the status bar reports that changes may not persist.

## Scope and limitations

- No backend, compiler, lexer/parser, assembly generator, real execution, or debugger is included.
- Diagnostics, assembly output, variable values, breakpoints, and terminal results are illustrative mock data and never come from actual source analysis or program memory.
- AI responses are local mock content and have no provider integration; code review is heuristic mock feedback, not real diagnostics.
- Project files and edits are virtual browser data; they do not read or write files on the host computer.
- `logo.png` is represented as a sample virtual file, not a generated binary image.

## Technology

React 18, Vite, Tailwind CSS v4 (Vite plugin), `@monaco-editor/react`, Monaco Editor, and Lucide React. No Phase 4 dependencies were added.
