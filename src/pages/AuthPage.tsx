import type { FormEvent, RefObject } from "react";
import { TerminalScreen } from "../components/TerminalScreen";
import { authSteps, titleArt } from "../data/terminalContent";
import type { AuthMode, TerminalLine } from "../types/terminal";

type AuthPageProps = {
  activeUser: string;
  command: string;
  inputRef: RefObject<HTMLInputElement | null>;
  history: TerminalLine[];
  mode: AuthMode;
  stepIndex: number;
  disabled: boolean;
  onCommandChange: (command: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function AuthPage({
  activeUser,
  command,
  inputRef,
  history,
  mode,
  stepIndex,
  disabled,
  onCommandChange,
  onSubmit,
}: AuthPageProps) {
  const currentStep = authSteps[mode][stepIndex];
  const prompt = `~\\${activeUser}\\${mode}\\${currentStep.label}>`;

  return (
    <TerminalScreen
      title={titleArt[mode]}
      titleLabel={mode === "login" ? "Login" : "Sign Up"}
      prompt={prompt}
      command={command}
      inputRef={inputRef}
      history={history}
      view={mode}
      disabled={disabled}
      inputType={currentStep.secret ? "password" : "text"}
      onCommandChange={onCommandChange}
      onSubmit={onSubmit}
    />
  );
}
