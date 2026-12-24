const learningTopics = [
  {
    terms: ['mov'],
    title: 'MOV copies data',
    explanation: 'MOV copies a source value into a destination. It does not remove the source, and the two operands must have compatible sizes.',
    code: 'MOV AX, 0005H\nMOV BX, AX',
  },
  {
    terms: ['register', 'ax', 'bx', 'cx', 'dx'],
    title: '8086 general-purpose registers',
    explanation: 'AX, BX, CX, and DX are 16-bit general-purpose registers. AX is commonly used for arithmetic, CX for loop counts, and DX for some multiply/divide and I/O operations. Their high and low bytes can also be accessed separately (for example, AH and AL).',
    code: 'MOV AX, 0005H\nMOV CX, 0002H',
  },
  {
    terms: ['memory', 'addressing'],
    title: 'Memory addressing',
    explanation: '8086 instructions can access data through registers, direct offsets, or effective addresses formed from base/index registers and an optional displacement. A memory operand must have a size that matches the other operand.',
    code: 'MOV BX, OFFSET value\nMOV AX, [BX]',
  },
  {
    terms: ['add'],
    title: 'ADD performs integer addition',
    explanation: 'ADD writes the sum of its operands to the destination and updates arithmetic flags such as Carry, Zero, and Sign.',
    code: 'MOV AX, 0005H\nADD AX, 0003H',
  },
  {
    terms: ['sub'],
    title: 'SUB performs subtraction',
    explanation: 'SUB subtracts the source operand from the destination, stores the result in the destination, and updates status flags.',
    code: 'MOV AX, 0009H\nSUB AX, 0004H',
  },
  {
    terms: ['mul', 'div'],
    title: 'MUL and DIV use implicit registers',
    explanation: 'Unsigned MUL and DIV use an implicit accumulator. For a 16-bit operand, MUL uses AX and produces a result in DX:AX; DIV divides DX:AX and places the quotient in AX and remainder in DX. Operand size matters.',
    code: 'MOV AX, 0006H\nMOV BX, 0002H\nMUL BX',
  },
  {
    terms: ['cmp', 'conditional', 'jump', 'je', 'jne', 'jg', 'jl'],
    title: 'CMP and conditional jumps',
    explanation: 'CMP updates flags as if it subtracted the operands, but does not store the subtraction result. A following conditional jump checks those flags.',
    code: 'CMP AX, BX\nJE  values_equal',
  },
  {
    terms: ['loop'],
    title: 'Counted loops',
    explanation: 'The LOOP instruction decrements CX and jumps while CX is not zero. Initialize CX before entering the loop and make sure the body does not unintentionally change it.',
    code: 'MOV CX, 0003H\nagain:\n    ; loop body\n    LOOP again',
  },
  {
    terms: ['stack', 'push', 'pop'],
    title: 'The stack',
    explanation: 'The stack is a last-in, first-out memory area addressed by SS:SP. PUSH stores a word and adjusts SP; POP retrieves a word. Keep pushes and pops balanced.',
    code: 'PUSH AX\n; preserve or use registers\nPOP AX',
  },
  {
    terms: ['interrupt', 'int 21'],
    title: 'Software interrupts',
    explanation: 'INT raises a software interrupt. DOS programs commonly use INT 21H services, selected by placing a function number in AH and any required values in other registers.',
    code: 'MOV AH, 4CH\nINT 21H',
  },
]

function getScope(context) {
  if (!context?.fileName) return 'the current editor'
  return `${context.selectedCode ? 'the selected code in' : 'the open file'} ${context.fileName}`
}

function getExplanation(code, context) {
  if (!code.trim()) {
    return 'There is no open code context to explain yet. Open a file or select a snippet, then ask again.'
  }
  const details = []
  if (/#include|import\s/.test(code)) details.push('It starts by bringing in declarations or libraries needed by the program.')
  if (/\bmain\s*\(/.test(code)) details.push('The main function is the program entry point in this sample.')
  if (/\b(scanf|cin|input)\b/.test(code)) details.push('It reads values before using them; validate input results in a real program.')
  if (/\b(if|switch|cmp|j[a-z]{1,2})\b/i.test(code)) details.push('It contains a decision path that chooses behavior based on a condition.')
  if (/\b(for|while|loop)\b/i.test(code)) details.push('It repeats a block of work using a loop.')
  if (/\b(return|ret)\b/i.test(code)) details.push('A return instruction or statement marks a function exit.')
  if (!details.length) details.push('This snippet contains the code currently in the selected editor context.')
  return `### Mock explanation of ${getScope(context)}\n\n${details.map((detail) => `- ${detail}`).join('\n')}\n\nThis is a lightweight educational explanation, not a full parser or execution trace.`
}

function getErrorReview(code, context) {
  if (!code.trim()) {
    return '### Mock code review\n\nNo code was available to review. Open a source file or select code first.\n\nThis is not compiler output.'
  }
  const checks = []
  if (/\bscanf\s*\(/.test(code) && !/scanf\s*\([^;]*\)\s*(!=|==|<|>|&&|\|\|)/s.test(code)) {
    checks.push('Check whether each `scanf` call read the expected number of values before using them.')
  }
  if (/\b(?:int|char|float|double)\s+\w+/.test(code) && !/\b(?:return|printf|cout|puts)\b/.test(code)) {
    checks.push('Review declared variables for initialization and whether they are used.')
  }
  if (/\b(?:div|idiv)\b/i.test(code)) checks.push('Ensure the divisor is non-zero before a DIV/IDIV instruction.')
  if (/\b(?:cmp|j[a-z]{1,2})\b/i.test(code)) checks.push('Verify that each conditional jump follows the intended CMP and signed/unsigned comparison.')
  if (!checks.length) checks.push('Review boundary conditions, input validation, and whether every control-flow path produces the intended result.')
  return `### Mock review for ${getScope(context)}\n\n${checks.map((check) => `- ${check}`).join('\n')}\n\nThese are heuristic suggestions only. No compiler, parser, or real diagnostic analysis was run.`
}

function getOptimization(code, context) {
  if (!code.trim()) {
    return { text: '### Mock optimization suggestion\n\nOpen a source file or select code before requesting an optimization.' }
  }
  const snippet = /\bscanf\s*\(/.test(code)
    ? `if (scanf("%d %d", &first, &second) != 2) {\n    return 1;\n}`
    : '/* Keep the hot path small and validate inputs before using them. */'
  return {
    text: `### Mock optimization ideas for ${getScope(context)}\n\n- Validate input once, near the point where it enters the program.\n- Keep repeated work inside loops to only the operations that must repeat.\n- Prefer clear names and small functions before attempting low-level micro-optimizations.\n\nExample pattern (adapt it to your declarations and control flow):\n\n\`\`\`c\n${snippet}\n\`\`\`\n\nThis is an illustrative suggestion, not a verified rewrite of your file.`,
  }
}

function getLearningResponse(prompt) {
  const normalized = prompt.toLowerCase()
  const topic = learningTopics.find((item) => item.terms.some((term) => normalized.includes(term)))
  if (topic) {
    return `### ${topic.title}\n\n${topic.explanation}\n\n\`\`\`asm\n${topic.code}\n\`\`\`\n\nExample only; instruction behavior depends on operand size and program setup.`
  }
  return `### Learning 8086 Assembly\n\nStart by learning the general-purpose registers, then how MOV transfers values, arithmetic instructions update flags, and conditional jumps use those flags. A small program usually initializes data, performs work, and exits through the appropriate environment service.\n\nAsk about a register, memory addressing, MOV, arithmetic, CMP/jumps, loops, the stack, or interrupts for a focused example.`
}

export function generateMockAIResponse({ prompt, intent, context }) {
  const code = context?.code || ''
  const normalized = prompt.toLowerCase()
  const action = intent || (
    /\b(explain|what does|walk me through)\b.*\b(code|program|this)\b/.test(normalized) ? 'explain'
      : /\b(error|bug|debug|issue)\b/.test(normalized) ? 'errors'
        : /\b(optimi[sz]e|improve|refactor)\b/.test(normalized) ? 'optimize'
          : /\b(8086|assembly|register|mov|cmp|stack|interrupt|instruction)\b/.test(normalized) ? 'learn'
            : 'general'
  )

  if (action === 'explain') return { text: getExplanation(code, context), intent: action }
  if (action === 'errors') return { text: getErrorReview(code, context), intent: action }
  if (action === 'optimize') return { ...getOptimization(code, context), intent: action }
  if (action === 'learn') return { text: getLearningResponse(prompt), intent: action }
  return {
    text: code.trim()
      ? `I can help with ${getScope(context)}. Try **Explain Code**, **Find Errors**, or **Optimize Code** for a focused mock review, or ask an 8086 question such as “What does MOV do?”`
      : 'I can explain code, suggest review checks, offer optimization ideas, or teach 8086 Assembly concepts. Open a file for code-aware suggestions.',
    intent: action,
  }
}
