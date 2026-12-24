# 🪽 PEGASUS IDE — 8086 Assembly Integrated Development Environment

**PEGASUS** is a modern, desktop-first Integrated Development Environment (IDE) designed to provide students and developers with a professional workspace for writing, editing, understanding and debugging code, with a focus on 8086 Assembly Language.

The project features a futuristic dark interface, Monaco code editor, file explorer, terminal, debugging workspace and an integrated AI Assistant interface.

> **Current Status:** Frontend Development Completed (Phases 1–6). Backend, real compiler integration, code execution and real AI integration are planned for upcoming development phases.

---

## 🚀 Project Highlights

- Modern and futuristic IDE interface.
- Monaco-based code editor.
- File Explorer and file management.
- Syntax highlighting and code editing.
- Integrated output terminal.
- Assembly code preview interface.
- Diagnostics and error reporting interface.
- Debugging workspace with breakpoint management.
- Variables Inspector.
- AI Assistant interface.
- AI-powered code explanation, error assistance and optimization UI.
- Responsive desktop-oriented layout.

## 🖥️ Interface Preview

<!-- Add your PEGASUS IDE screenshots here -->

| Main IDE Interface | Code Editor |
|---|---|
| Add Screenshot | Add Screenshot |

| Debugging Workspace | AI Assistant |
|---|---|
| Add Screenshot | Add Screenshot |

---

## 🛠️ Technology Stack

### Frontend

- React.js
- Vite
- JavaScript (ES6+)
- Tailwind CSS
- Monaco Editor
- Lucide React

### Planned Backend & Development Technologies

- Python
- FastAPI
- GCC / G++
- 8086 Assembler / Emulator
- AI API Integration

*These backend technologies are planned and are not yet fully integrated.*

---

## ✨ Implemented Features

### 1. Code Editor
- Monaco Editor integration.
- Code editing experience.
- Syntax highlighting.
- File switching.
- Editor interactions.

### 2. File Explorer
- Create files.
- Open files.
- Rename files.
- Delete files.
- Manage multiple files.

### 3. Output Terminal
- Output display interface.
- Error and system messages.
- Clear terminal functionality.
- Execution status interface.

### 4. Assembly Workspace
- Assembly preview interface.
- Copy assembly code.
- Download `.asm` files.

### 5. Debugging Workspace
- Debugging controls.
- Breakpoint management.
- Variables Inspector.
- Debugging status indicators.

### 6. Diagnostics
- Error and warning display.
- Diagnostic filtering.
- Error navigation to editor locations.

### 7. AI Assistant
- Interactive chat interface.
- Conversation history.
- Explain Code interface.
- Find Errors interface.
- Optimize Code interface.
- 8086 Assembly learning assistance.
- Code context sharing.
- Copy and insert code actions.

**Important:** The terminal execution, assembly preview, debugging, diagnostics and AI responses currently use simulated/mock frontend functionality where applicable. They should not be considered real compiler, emulator, debugger or AI results.

---

## 📌 Development Progress

| Phase | Description | Status |
|---|---|---|
| Phase 1 | UI/UX Design | Completed |
| Phase 2 | Main IDE Layout | Completed |
| Phase 3 | Advanced Code Editor & File Explorer | Completed |
| Phase 4 | Output, Assembly & Debugging Workspace | Completed |
| Phase 5 | Advanced AI Assistant Frontend | Completed |
| Phase 6 | Frontend Integration & Final Polish | Completed |
| Phase 7 | Backend & Real Compiler Integration | Planned |
| Phase 8 | Real AI Integration & Final Testing | Planned |

---

## 🏗️ Upcoming Development

The next development stage will focus on transforming PEGASUS from a frontend prototype into a fully functional IDE.

### Phase 7 — Backend & Compiler Integration

Planned tasks:

- Develop a Python FastAPI backend.
- Design frontend/backend API communication.
- Implement real C/C++ compilation using GCC/G++.
- Implement Python code execution.
- Integrate an 8086 assembler and emulator.
- Connect compiler output to the IDE terminal.
- Return real compilation errors and diagnostics.
- Implement secure, isolated code execution.

### Phase 8 — AI Integration & Final Testing

Planned tasks:

- Integrate a real AI API.
- Implement actual code explanation.
- Implement AI-powered error assistance.
- Implement code optimization suggestions.
- Improve 8086 Assembly learning assistance.
- Perform end-to-end testing.
- Security testing and final improvements.

---

## 💻 Getting Started

### Prerequisites

- Node.js (LTS recommended).
- npm.
- Git.

### Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd YOUR_PROJECT_FOLDER
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### Production Build

```bash
npm run build
```

---

## 📁 Project Architecture

The frontend follows a component-based React architecture.

Major application areas include:

- Main IDE Layout
- Navigation and Activity Bar
- File Explorer
- Monaco Code Editor
- AI Assistant
- Output Terminal
- Assembly Preview
- Diagnostics
- Debugging Workspace
- Variables Inspector
- Breakpoints Manager

Refer to the actual project folders and components for the latest implementation structure.

---

## 🤝 Team Collaboration & Contributions

The frontend development of PEGASUS IDE has been completed. The project is now ready for further development and collaboration.

We welcome team members interested in:

- Backend Development.
- Compiler Design.
- 8086 Assembly Language.
- Operating Systems.
- Code Execution and Emulation.
- AI Integration.
- Testing and Quality Assurance.

### Recommended Contribution Workflow

1. Fork or clone the repository.
2. Create a separate feature branch.
3. Understand the existing frontend architecture.
4. Coordinate before modifying shared components or API contracts.
5. Implement and test your assigned functionality.
6. Submit a Pull Request.
7. Review and merge changes after testing.

**Important for contributors:** Preserve the existing frontend design and functionality. Avoid unnecessary rewrites. Discuss backend API contracts and compiler architecture with the team before implementation.

---

## 🔐 Security Considerations

Real code execution must be implemented using an isolated execution environment.

Do not execute untrusted user code directly on the backend host.

Future implementation should consider:
- Process isolation.
- Execution time limits.
- Memory limits.
- Restricted filesystem access.
- Controlled network access.
- Input validation.

---

## 🎯 Project Objective

The primary objective of PEGASUS IDE is to create an educational and developer-friendly programming environment that combines code editing, compilation, execution, debugging and AI-assisted learning in one platform.

The project aims to make programming and 8086 Assembly learning more interactive, accessible and understandable.

---

## 👨‍💻 Development Team

**Frontend Development:** Muhammad Sohail

**Backend / Compiler Development:** Open for team collaboration

**AI Integration:** Planned

---

## 📄 License

Add your selected project license here before distributing the project publicly.

---

**PEGASUS IDE — Code. Compile. Debug. Learn.** 🪽
