export type View = "home" | "login" | "signup" | "profile";
export type AuthMode = "login" | "signup";
export type AuthField = "email" | "password" | "username" | "displayName";

export type TerminalLine = {
  id: number;
  kind: "command" | "output";
  text: string;
};

export type AuthStep = {
  field: AuthField;
  label: string;
  secret?: boolean;
};

export type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Post = {
  id: string;
  author_id: string;
  title: string;
  body: string;
  parent_post_id: string | null;
  visibility: "public" | "followers" | "private";
  created_at: string;
  updated_at: string;
  profiles?: {
    username: string;
    display_name: string | null;
  } | null;
};
