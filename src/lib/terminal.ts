import type { TerminalLine } from "../types/terminal";

let lineId = 0;

export function nextLine(kind: TerminalLine["kind"], text: string): TerminalLine {
  lineId += 1;
  return { id: lineId, kind, text };
}

export function outputLines(lines: string[]): TerminalLine[] {
  return lines.map((line) => nextLine("output", line));
}

export function maskValue(value: string) {
  return value.replace(/./g, "*");
}
