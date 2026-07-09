import type { FormEvent, RefObject } from "react";
import type { TerminalLine, View } from "../types/terminal";

type TerminalScreenProps = {
  title: string;
  titleLabel: string;
  prompt: string;
  command: string;
  inputRef: RefObject<HTMLInputElement | null>;
  history: TerminalLine[];
  view: View;
  disabled?: boolean;
  inputType?: "text" | "password";
  children?: React.ReactNode;
  onCommandChange: (command: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function TerminalScreen({
  title,
  titleLabel,
  prompt,
  command,
  inputRef,
  history,
  view,
  disabled = false,
  inputType = "text",
  children,
  onCommandChange,
  onSubmit,
}: TerminalScreenProps) {
  return (
    <>
      <pre
        aria-label={titleLabel}
        className="mb-8 mt-5 overflow-x-auto text-left text-[clamp(0.62rem,2.1vw,1.1rem)] leading-none text-green-400"
      >
        {title}
      </pre>

      {children}

      <section aria-live="polite" className="whitespace-pre-wrap">
        {history.map((line, index) =>
          line.kind === "command" ? (
            <p className={index > 0 ? "mt-7" : ""} key={line.id}>
              {line.text}
            </p>
          ) : (
            <p className="pl-8" key={line.id}>
              {line.text}
            </p>
          ),
        )}
      </section>

      <form onSubmit={onSubmit} className="mt-7 flex min-w-0 items-center">
        <label htmlFor={`${view}-command`} className="shrink-0">
          {prompt}
        </label>
        <input
          ref={inputRef}
          id={`${view}-command`}
          value={command}
          onChange={(event) => onCommandChange(event.target.value)}
          className="ml-2 min-w-0 flex-1 border-0 bg-transparent p-0 text-green-400 caret-green-400 outline-none"
          autoComplete="off"
          spellCheck="false"
          aria-label="Terminal command"
          disabled={disabled}
          type={inputType}
        />
      </form>
    </>
  );
}
