import type { FormEvent, KeyboardEvent, RefObject } from "react";
import type { Post } from "../types/terminal";

type SidePanelMode = "closed" | "compose" | "feed" | "post";

type SidePanelProps = {
  mode: SidePanelMode;
  title: string;
  body: string;
  posts: Post[];
  selectedPost: Post | null;
  loading: boolean;
  error: string | null;
  titleInputRef: RefObject<HTMLInputElement | null>;
  onTitleChange: (title: string) => void;
  onBodyChange: (body: string) => void;
  onSubmitPost: (event?: FormEvent<HTMLFormElement>) => void;
  onSelectPost: (post: Post) => void;
  onClose: () => void;
  onReturnToTerminal: () => void;
};

function formatPostDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function SidePanel({
  mode,
  title,
  body,
  posts,
  selectedPost,
  loading,
  error,
  titleInputRef,
  onTitleChange,
  onBodyChange,
  onSubmitPost,
  onSelectPost,
  onClose,
  onReturnToTerminal,
}: SidePanelProps) {
  if (mode === "closed") {
    return null;
  }

  const panelTitle = mode === "compose" ? "new post" : mode === "feed" ? "feed" : "post";

  function handleComposeKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      onSubmitPost();
      return;
    }

    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      onSubmitPost();
      return;
    }

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
      event.preventDefault();
      onReturnToTerminal();
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
  }

  if (mode === "compose") {
    return (
      <aside className="flex min-h-screen border-l-2 border-green-500 bg-[#061006] p-4 text-green-300 shadow-[-12px_0_24px_rgba(34,197,94,0.12)] lg:w-1/3">
        <form
          aria-label="Create post"
          className="flex min-h-full w-full flex-col border-2 border-green-500 bg-black/80 p-4 shadow-[0_0_26px_rgba(34,197,94,0.18)]"
          onKeyDown={handleComposeKeyDown}
          onSubmit={onSubmitPost}
        >
          <header className="mb-5 border-b border-green-700 pb-3">
            <p className="text-center uppercase tracking-[0.24em] text-green-200">new post</p>
            <div className="mt-3 grid gap-1 text-xs text-green-500 sm:grid-cols-2">
              <span>Ctrl+S / Ctrl+Enter: save</span>
              <span>Esc: close</span>
              <span>Ctrl+L: return left</span>
              <span>Tab: title/body</span>
            </div>
          </header>

          {error ? (
            <p className="mb-4 border border-green-700 px-3 py-2 text-green-300">Error: {error}</p>
          ) : null}

          <label className="block">
            <span className="mb-2 block uppercase tracking-[0.16em] text-green-500">title</span>
            <input
              ref={titleInputRef}
              value={title}
              onChange={(event) => onTitleChange(event.target.value)}
              className="w-full border border-green-700 bg-[#020402] px-3 py-2 text-green-300 outline-none focus:border-green-300"
              maxLength={120}
              required
            />
          </label>

          <label className="mt-4 flex min-h-0 flex-1 flex-col">
            <span className="mb-2 block uppercase tracking-[0.16em] text-green-500">description</span>
            <textarea
              value={body}
              onChange={(event) => onBodyChange(event.target.value)}
              className="min-h-72 w-full flex-1 resize-none border border-green-700 bg-[#020402] px-3 py-2 text-green-300 outline-none focus:border-green-300"
              required
            />
          </label>
        </form>
      </aside>
    );
  }

  return (
    <aside
      className="min-h-screen border-l-2 border-green-500 bg-[#061006] p-4 text-green-300 shadow-[-12px_0_24px_rgba(34,197,94,0.12)] lg:w-1/3"
    >
      <div className="mb-4 border border-green-500 px-3 py-2">
        <p className="uppercase tracking-[0.2em]">{panelTitle}</p>
        <p className="mt-1 text-xs text-green-500">Esc closes from the compose panel. Type "back/close" on the left terminal to close this view.</p>
      </div>

      {mode === "feed" ? (
        <section className="space-y-3">
          {loading ? <p className="border border-green-700 p-4">Loading feed...</p> : null}
          {error ? <p className="border border-green-700 p-4">Error: {error}</p> : null}
          {!loading && posts.length === 0 ? (
            <p className="border border-green-700 p-4">No posts found.</p>
          ) : null}
          {posts.map((post, index) => (
            <button
              key={post.id}
              className="block w-full border border-green-700 p-3 text-left hover:border-green-300 focus:border-green-300 focus:outline-none"
              type="button"
              onClick={() => onSelectPost(post)}
            >
              <p className="text-green-200">
                [{index + 1}] {post.title}
              </p>
              <p className="text-green-500">
                @{post.profiles?.username ?? "unknown"} :: {formatPostDate(post.created_at)}
              </p>
            </button>
          ))}
        </section>
      ) : null}

      {mode === "post" && selectedPost ? (
        <article className="space-y-4 border border-green-500 p-4">
          <header className="border-b border-green-700 pb-3">
            <h2 className="text-xl text-green-200">{selectedPost.title}</h2>
            <p className="text-green-500">
              @{selectedPost.profiles?.username ?? "unknown"} ::{" "}
              {formatPostDate(selectedPost.created_at)}
            </p>
          </header>
          <p className="whitespace-pre-wrap leading-relaxed">{selectedPost.body}</p>
        </article>
      ) : null}
    </aside>
  );
}
