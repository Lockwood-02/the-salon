import type { FormEvent, RefObject } from "react";
import { TerminalScreen } from "../components/TerminalScreen";
import { titleArt } from "../data/terminalContent";
import { createNameArt } from "../lib/nameArt";
import type { Profile, TerminalLine } from "../types/terminal";

type ProfilePageProps = {
  activeUser: string;
  command: string;
  inputRef: RefObject<HTMLInputElement | null>;
  history: TerminalLine[];
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  onCommandChange: (command: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function ProfilePage({
  activeUser,
  command,
  inputRef,
  history,
  profile,
  loading,
  error,
  onCommandChange,
  onSubmit,
}: ProfilePageProps) {
  const displayName = profile?.display_name || profile?.username || activeUser;

  return (
    <TerminalScreen
      title={titleArt.profile}
      titleLabel="Profile"
      prompt={`~\\${activeUser}\\profile>`}
      command={command}
      inputRef={inputRef}
      history={history}
      view="profile"
      onCommandChange={onCommandChange}
      onSubmit={onSubmit}
    >
      <section className="mb-7 whitespace-pre-wrap text-green-400">
        {loading ? (
          <p>Loading profile...</p>
        ) : error ? (
          <>
            <p>Profile error:</p>
            <p className="pl-8">{error}</p>
          </>
        ) : profile ? (
          <>
            <pre className="mb-6 overflow-x-auto leading-none">{createNameArt(displayName)}</pre>
            <p>Profile loaded.</p>
            <p className="pl-8">username      : @{profile.username}</p>
            <p className="pl-8">display name  : {profile.display_name || "not set"}</p>
            <p className="pl-8">bio           : {profile.bio || "not set"}</p>
            <p className="pl-8">
              joined        : {new Date(profile.created_at).toLocaleDateString()}
            </p>
            <p className="pt-3">
              Type "posts" to view this account's posts, "back/close" to return home,
              "refresh" to reload, or "logout" to sign out.
            </p>
          </>
        ) : (
          <>
            <p>No active profile found.</p>
            <p className="pl-8">Type "login" from home to sign in.</p>
          </>
        )}
      </section>
    </TerminalScreen>
  );
}
