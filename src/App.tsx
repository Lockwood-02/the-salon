import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { SidePanel } from "./components/SidePanel";
import { authSteps, bootLines, homeReplies } from "./data/terminalContent";
import { getCurrentProfile, signOut, submitAuth } from "./lib/auth";
import { createPost, getProfileByUsername, listFeedPosts, listPostsByAuthor } from "./lib/posts";
import { maskValue, nextLine, outputLines } from "./lib/terminal";
import { AuthPage } from "./pages/AuthPage";
import { HomePage } from "./pages/HomePage";
import { ProfilePage } from "./pages/ProfilePage";
import type { AuthField, AuthMode, Post, Profile, TerminalLine, View } from "./types/terminal";

type SidePanelMode = "closed" | "compose" | "feed" | "post";

export default function App() {
  const [view, setView] = useState<View>("home");
  const [visibleLines, setVisibleLines] = useState(0);
  const [command, setCommand] = useState("");
  const [homeHistory, setHomeHistory] = useState<TerminalLine[]>([]);
  const [authHistory, setAuthHistory] = useState<TerminalLine[]>([]);
  const [profileHistory, setProfileHistory] = useState<TerminalLine[]>([]);
  const [authStepIndex, setAuthStepIndex] = useState(0);
  const [authValues, setAuthValues] = useState<Partial<Record<AuthField, string>>>({});
  const [activeUser, setActiveUser] = useState("guest");
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [sidePanelMode, setSidePanelMode] = useState<SidePanelMode>("closed");
  const [composeTitle, setComposeTitle] = useState("");
  const [composeBody, setComposeBody] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const commandInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const authMode: AuthMode = view === "signup" ? "signup" : "login";
  const currentAuthStep = authSteps[authMode][authStepIndex];
  const homePrompt = `~\\${activeUser}\\home>`;
  const authPrompt = `~\\${activeUser}\\${authMode}\\${currentAuthStep.label}>`;

  async function restoreSession() {
    try {
      const { user, profile: currentProfile } = await getCurrentProfile();

      if (!user) {
        return;
      }

      setProfile(currentProfile);
      setActiveUser(currentProfile?.username ?? user.email?.split("@")[0] ?? "user");
    } catch {
      setActiveUser("guest");
    }
  }

  useEffect(() => {
    commandInputRef.current?.focus();

    const timers = bootLines.map((_, index) =>
      window.setTimeout(() => setVisibleLines(index + 1), 360 * (index + 1)),
    );

    const sessionTimer = window.setTimeout(() => {
      void restoreSession();
    }, 0);

    return () => {
      timers.forEach(window.clearTimeout);
      window.clearTimeout(sessionTimer);
    };
  }, []);

  useEffect(() => {
    commandInputRef.current?.focus();
  }, [view, authStepIndex, homeHistory, authHistory, profileHistory]);

  useEffect(() => {
    if (sidePanelMode === "compose") {
      titleInputRef.current?.focus();
    }
  }, [sidePanelMode]);

  function openAuthScreen(mode: AuthMode) {
    setView(mode);
    setCommand("");
    setAuthStepIndex(0);
    setAuthValues({});
    setAuthHistory(
      outputLines([
        `Entering ${mode === "login" ? "login" : "sign up"} terminal.`,
        'Type "back/close" to return home.',
        `Enter ${authSteps[mode][0].label}.`,
      ]),
    );
  }

  async function loadProfile(username?: string) {
    setIsLoadingProfile(true);
    setProfileError(null);

    try {
      if (username) {
        const requestedProfile = await getProfileByUsername(username);

        setProfile(requestedProfile);

        if (!requestedProfile) {
          setProfileError(`No profile found for @${username}.`);
        }

        return;
      }

      const { user, profile: currentProfile } = await getCurrentProfile();

      if (!user) {
        setProfile(null);
        setProfileError("You are not logged in.");
        setActiveUser("guest");
        return;
      }

      setProfile(currentProfile);
      setActiveUser(currentProfile?.username ?? user.email?.split("@")[0] ?? "user");

      if (!currentProfile) {
        setProfileError("No profile row was found for this account.");
      }
    } catch (error) {
      setProfile(null);
      setProfileError(error instanceof Error ? error.message : "Unable to load profile.");
    } finally {
      setIsLoadingProfile(false);
    }
  }

  async function openProfileScreen(username?: string) {
    setView("profile");
    setCommand("");
    setProfileHistory(
      outputLines([
        username ? `Entering @${username} profile terminal.` : "Entering profile terminal.",
        'Type "back/close" to return home.',
      ]),
    );
    await loadProfile(username);
  }

  async function openFeedPanel(source: "feed" | "profile" = "feed", profileId?: string) {
    setSidePanelMode("feed");
    setSelectedPost(null);
    setPostError(null);
    setIsLoadingPosts(true);

    try {
      const nextPosts =
        source === "profile" && profileId
          ? await listPostsByAuthor(profileId)
          : await listFeedPosts();
      setPosts(nextPosts);
    } catch (error) {
      setPosts([]);
      setPostError(error instanceof Error ? error.message : "Unable to load posts.");
    } finally {
      setIsLoadingPosts(false);
    }
  }

  function openComposePanel() {
    setComposeTitle("");
    setComposeBody("");
    setSelectedPost(null);
    setPostError(null);
    setSidePanelMode("compose");
  }

  function closeSidePanel() {
    setSidePanelMode("closed");
    setSelectedPost(null);
    commandInputRef.current?.focus();
  }

  function returnToTerminal() {
    commandInputRef.current?.focus();
  }

  function openPost(post: Post) {
    setSelectedPost(post);
    setSidePanelMode("post");
  }

  async function logout() {
    try {
      await signOut();
      setActiveUser("guest");
      setProfile(null);
      setProfileError(null);
      return ["Logout complete.", "Session closed."];
    } catch (error) {
      return [
        "Logout failed.",
        error instanceof Error ? error.message : "Unknown logout error.",
      ];
    }
  }

  async function runHomeCommand(nextCommand: string) {
    const trimmedCommand = nextCommand.trim().toLowerCase();

    if (!trimmedCommand) {
      return;
    }

    if (trimmedCommand === "back" || trimmedCommand === "close") {
      if (sidePanelMode !== "closed") {
        setHomeHistory((currentHistory) => [
          ...currentHistory,
          nextLine("command", `${homePrompt} ${trimmedCommand}`),
          ...outputLines(["Side panel closed."]),
        ]);
        closeSidePanel();
      }
      setCommand("");
      return;
    }

    const [baseCommand, commandArg] = trimmedCommand.split(/\s+/, 2);

    if (baseCommand === "profile") {
      setHomeHistory((currentHistory) => [
        ...currentHistory,
        nextLine("command", `${homePrompt} ${trimmedCommand}`),
      ]);
      await openProfileScreen(commandArg);
      return;
    }

    if (trimmedCommand === "create") {
      setHomeHistory((currentHistory) => [
        ...currentHistory,
        nextLine("command", `${homePrompt} ${trimmedCommand}`),
      ]);

      try {
        const { user } = await getCurrentProfile();

        if (!user) {
          setHomeHistory((currentHistory) => [
            ...currentHistory,
            ...outputLines(["Post denied.", "You must login before creating a post."]),
          ]);
          setCommand("");
          return;
        }
      } catch (error) {
        setHomeHistory((currentHistory) => [
          ...currentHistory,
          ...outputLines([
            "Post denied.",
            error instanceof Error ? error.message : "Unable to verify login.",
          ]),
        ]);
        setCommand("");
        return;
      }

      setHomeHistory((currentHistory) => [
        ...currentHistory,
        ...outputLines([
          "Compose panel opened.",
          "Ctrl+S or Ctrl+Enter saves and posts.",
          "Esc closes. Ctrl+L returns to the left terminal.",
        ]),
      ]);
      openComposePanel();
      setCommand("");
      return;
    }

    if (trimmedCommand === "feed") {
      setHomeHistory((currentHistory) => [
        ...currentHistory,
        nextLine("command", `${homePrompt} ${trimmedCommand}`),
        ...outputLines(["Opening public feed panel."]),
      ]);
      await openFeedPanel();
      setCommand("");
      return;
    }

    if (baseCommand === "open") {
      const index = Number(commandArg) - 1;
      const post = Number.isInteger(index) ? posts[index] : posts.find((item) => item.id === commandArg);

      setHomeHistory((currentHistory) => [
        ...currentHistory,
        nextLine("command", `${homePrompt} ${trimmedCommand}`),
      ]);

      if (post) {
        openPost(post);
        setHomeHistory((currentHistory) => [...currentHistory, ...outputLines([`Opened "${post.title}".`])]);
      } else {
        setHomeHistory((currentHistory) => [
          ...currentHistory,
          ...outputLines(["Post not found. Open the feed first, then type open 1."]),
        ]);
      }

      setCommand("");
      return;
    }

    if (trimmedCommand === "logout") {
      setHomeHistory((currentHistory) => [
        ...currentHistory,
        nextLine("command", `${homePrompt} ${trimmedCommand}`),
      ]);
      const result = await logout();
      setHomeHistory((currentHistory) => [...currentHistory, ...outputLines(result)]);
      setCommand("");
      return;
    }

    if (trimmedCommand === "clear") {
      setHomeHistory([]);
      setCommand("");
      return;
    }

    if (trimmedCommand === "login" || trimmedCommand === "signup") {
      setHomeHistory((currentHistory) => [
        ...currentHistory,
        nextLine("command", `${homePrompt} ${trimmedCommand}`),
      ]);
      openAuthScreen(trimmedCommand);
      return;
    }

    const reply = homeReplies[trimmedCommand] ?? [
      `${trimmedCommand}: command not found`,
      'Type "help" for available commands.',
    ];

    setHomeHistory((currentHistory) => [
      ...currentHistory,
      nextLine("command", `${homePrompt} ${trimmedCommand}`),
      ...outputLines(reply),
    ]);
    setCommand("");
  }

  async function runAuthCommand(nextCommand: string) {
    const rawCommand = nextCommand.trim();
    const normalizedCommand = rawCommand.toLowerCase();

    if (!rawCommand || isSubmittingAuth) {
      return;
    }

    if (normalizedCommand === "back" || normalizedCommand === "close") {
      setView("home");
      setCommand("");
      return;
    }

    if (normalizedCommand === "clear") {
      setAuthHistory([]);
      setCommand("");
      return;
    }

    const shownValue = currentAuthStep.secret ? maskValue(rawCommand) : rawCommand;
    const nextValues = {
      ...authValues,
      [currentAuthStep.field]: rawCommand,
    };
    const nextIndex = authStepIndex + 1;

    setAuthValues(nextValues);
    setAuthHistory((currentHistory) => [
      ...currentHistory,
      nextLine("command", `${authPrompt} ${shownValue}`),
    ]);
    setCommand("");

    if (nextIndex < authSteps[authMode].length) {
      setAuthStepIndex(nextIndex);
      setAuthHistory((currentHistory) => [
        ...currentHistory,
        ...outputLines([`Enter ${authSteps[authMode][nextIndex].label}.`]),
      ]);
      return;
    }

    setIsSubmittingAuth(true);
    setAuthHistory((currentHistory) => [
      ...currentHistory,
      ...outputLines([
        authMode === "login" ? "Authenticating..." : "Creating account...",
      ]),
    ]);

    const result = await submitAuth(authMode, nextValues);

    setIsSubmittingAuth(false);
    setAuthHistory((currentHistory) => [...currentHistory, ...outputLines(result.lines)]);

    if (result.username) {
      setActiveUser(result.username);
    }

    if (result.returnHome) {
      window.setTimeout(() => {
        setHomeHistory((currentHistory) => [
          ...currentHistory,
          ...outputLines(result.lines),
        ]);
        setView("home");
        setAuthHistory([]);
        setAuthStepIndex(0);
        setAuthValues({});
      }, 900);
    }
  }

  async function runProfileCommand(nextCommand: string) {
    const trimmedCommand = nextCommand.trim().toLowerCase();

    if (!trimmedCommand) {
      return;
    }

    if (trimmedCommand === "back" || trimmedCommand === "close") {
      setView("home");
      setCommand("");
      return;
    }

    if (trimmedCommand === "clear") {
      setProfileHistory([]);
      setCommand("");
      return;
    }

    setProfileHistory((currentHistory) => [
      ...currentHistory,
      nextLine("command", `~\\${activeUser}\\profile> ${trimmedCommand}`),
    ]);
    setCommand("");

    if (trimmedCommand === "refresh") {
      setProfileHistory((currentHistory) => [
        ...currentHistory,
        ...outputLines(["Reloading profile..."]),
      ]);
      await loadProfile();
      setProfileHistory((currentHistory) => [
        ...currentHistory,
        ...outputLines(["Profile refresh complete."]),
      ]);
      return;
    }

    if (trimmedCommand === "posts") {
      setProfileHistory((currentHistory) => [
        ...currentHistory,
        ...outputLines(["Opening this profile's posts."]),
      ]);

      if (!profile) {
        setProfileHistory((currentHistory) => [
          ...currentHistory,
          ...outputLines(["No profile is loaded."]),
        ]);
        return;
      }

      await openFeedPanel("profile", profile.id);
      return;
    }

    if (trimmedCommand === "logout") {
      const result = await logout();
      setProfileHistory((currentHistory) => [...currentHistory, ...outputLines(result)]);
      window.setTimeout(() => {
        setHomeHistory((currentHistory) => [...currentHistory, ...outputLines(result)]);
        setView("home");
        setProfileHistory([]);
      }, 700);
      return;
    }

    setProfileHistory((currentHistory) => [
      ...currentHistory,
      ...outputLines([
        `${trimmedCommand}: command not found`,
        'Available profile commands: posts, back, close, refresh, logout, clear.',
      ]),
    ]);
  }

  async function handlePostSubmit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();

    if (!composeTitle.trim() || !composeBody.trim()) {
      setPostError("Title and body are required before posting.");
      return;
    }

    try {
      setPostError(null);
      const post = await createPost(composeTitle, composeBody);
      setPosts((currentPosts) => [post, ...currentPosts]);
      setSelectedPost(post);
      setSidePanelMode("post");
      setComposeTitle("");
      setComposeBody("");
      setHomeHistory((currentHistory) => [
        ...currentHistory,
        ...outputLines([`Post published: "${post.title}".`]),
      ]);
    } catch (error) {
      setPostError(error instanceof Error ? error.message : "Unable to create post.");
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (view === "home") {
      void runHomeCommand(command);
      return;
    }

    if (view === "profile") {
      void runProfileCommand(command);
      return;
    }

    void runAuthCommand(command);
  }

  return (
    <main className="min-h-screen bg-black font-mono text-[14px] leading-[1.25] text-green-400 sm:text-[15px]">
      <div className="flex min-h-screen">
      <div
        className="min-w-0 flex-1 cursor-text px-2 py-2 text-left"
        onClick={() => commandInputRef.current?.focus()}
      >
        {view === "home" ? (
          <HomePage
            activeUser={activeUser}
            command={command}
            inputRef={commandInputRef}
            history={homeHistory}
            visibleLines={visibleLines}
            onCommandChange={setCommand}
            onSubmit={handleSubmit}
          />
        ) : view === "profile" ? (
          <ProfilePage
            activeUser={activeUser}
            command={command}
            inputRef={commandInputRef}
            history={profileHistory}
            profile={profile}
            loading={isLoadingProfile}
            error={profileError}
            onCommandChange={setCommand}
            onSubmit={handleSubmit}
          />
        ) : (
          <AuthPage
            activeUser={activeUser}
            command={command}
            inputRef={commandInputRef}
            history={authHistory}
            mode={authMode}
            stepIndex={authStepIndex}
            disabled={isSubmittingAuth}
            onCommandChange={setCommand}
            onSubmit={handleSubmit}
          />
        )}
      </div>
      <SidePanel
        mode={sidePanelMode}
        title={composeTitle}
        body={composeBody}
        posts={posts}
        selectedPost={selectedPost}
        loading={isLoadingPosts}
        error={postError}
        titleInputRef={titleInputRef}
        onTitleChange={setComposeTitle}
        onBodyChange={setComposeBody}
        onSubmitPost={handlePostSubmit}
        onSelectPost={openPost}
        onClose={closeSidePanel}
        onReturnToTerminal={returnToTerminal}
      />
      </div>
    </main>
  );
}
