export const codeSamples = {
  'main.c': `#include <stdio.h>

int main() {
    int a, b, sum, i;

    printf("Enter first number: ");
    scanf("%d", &a);

    printf("Enter second number: ");
    scanf("%d", &b);

    sum = a + b;
    printf("Sum = %d\\n", sum);

    if (sum > 50) {
        printf("Sum is greater than 50\\n");
    } else {
        printf("Sum is less or equal to 50\\n");
    }

    for (i = 1; i <= 5; i++) {
        printf("Count: %d\\n", i);
    }

    return 0;
}`,
  'utils.c': `#include <stdio.h>
#include "utils.h"

int add_numbers(int a, int b) {
    return a + b;
}
`,
  'utils.h': `#ifndef UTILS_H
#define UTILS_H

int add_numbers(int a, int b);

#endif`,
  'logo.png': '// Binary image asset preview is not editable as source code.',
}
export const sampleAssembly = `; PEGASUS 8086 Assembly Preview
; Illustrative mock output — not generated from the active source
.MODEL SMALL
.STACK 100H
.DATA
.CODE
MAIN PROC
    MOV AX, 0005H
    MOV BX, 0003H
    ADD AX, BX
    MOV CX, AX
    INT 21H
MAIN ENDP
END MAIN`

export const sampleDiagnostics = [
  {
    id: 'diagnostic-main-input',
    fileId: 'file-main-c',
    severity: 'error',
    message: 'Mock diagnostic: check the return value from scanf.',
    line: 7,
    column: 5,
    code: 'PG-MOCK-001',
  },
  {
    id: 'diagnostic-main-range',
    fileId: 'file-main-c',
    severity: 'warning',
    message: 'Mock diagnostic: consider validating the input range.',
    line: 12,
    column: 5,
    code: 'PG-MOCK-002',
  },
  {
    id: 'diagnostic-main-entry',
    fileId: 'file-main-c',
    severity: 'information',
    message: 'Sample entry point detected.',
    line: 3,
    column: 1,
    code: 'PG-MOCK-INFO',
  },
]

export const mockExecutionRun = [
  { type: 'system', text: 'PEGASUS simulated execution console' },
  { type: 'system', text: 'Preview only. No source was compiled or executed.' },
  { type: 'stdout', text: 'Enter first number:' },
  { type: 'input', text: '20' },
  { type: 'stdout', text: 'Enter second number:' },
  { type: 'input', text: '30' },
  { type: 'stdout', text: 'Sum = 50' },
  { type: 'stdout', text: 'Sum is less or equal to 50' },
  { type: 'stdout', text: 'Count: 1  Count: 2  Count: 3  Count: 4  Count: 5' },
  { type: 'success', text: 'Sample run completed successfully. Exit Code: 0' },
]
