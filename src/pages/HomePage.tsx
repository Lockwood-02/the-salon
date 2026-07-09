import type { FormEvent, RefObject } from "react";
import { TerminalScreen } from "../components/TerminalScreen";
import { bootLines, titleArt } from "../data/terminalContent";
import type { TerminalLine } from "../types/terminal";

type HomePageProps = {
  activeUser: string;
  command: string;
  inputRef: RefObject<HTMLInputElement | null>;
  history: TerminalLine[];
  visibleLines: number;
  onCommandChange: (command: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function HomePage({
  activeUser,
  command,
  inputRef,
  history,
  visibleLines,
  onCommandChange,
  onSubmit,
}: HomePageProps) {
  const bootComplete = visibleLines >= bootLines.length;
  const prompt = `~\\${activeUser}\\home>`;

  return (
    <>
      <section aria-label="Boot sequence" className="whitespace-pre-wrap">
        {bootLines.slice(0, visibleLines).map((line) => (
          <p key={line}>{line}</p>
        ))}
      </section>

      {bootComplete ? (
        <TerminalScreen
          title={titleArt.home}
          titleLabel="The Salon"
          prompt={prompt}
          command={command}
          inputRef={inputRef}
          history={history}
          view="home"
          onCommandChange={onCommandChange}
          onSubmit={onSubmit}
        >
          <section className="mb-7 space-y-1 whitespace-pre-wrap text-green-400">
            <p>Welcome to The Salon</p>
            <p>A retro interface for a keyboard-first community.</p>
            <p className="pt-3">Type "help" for available commands.</p>
          </section>
        </TerminalScreen>
      ) : null}
    </>
  );
}
