import { supabase } from "./supabase";
import type { Post, Profile } from "../types/terminal";

const postSelect =
  "id, author_id, title, body, parent_post_id, visibility, created_at, updated_at, profiles!posts_author_id_fkey(username, display_name)";

export async function createPost(title: string, body: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be logged in to create a post.");
  }

  const { data, error } = await supabase
    .from("posts")
    .insert({
      author_id: user.id,
      title: title.trim(),
      body: body.trim(),
      visibility: "public",
    })
    .select(postSelect)
    .single<Post>();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function listFeedPosts() {
  const { data, error } = await supabase
    .from("posts")
    .select(postSelect)
    .is("parent_post_id", null)
    .eq("visibility", "public")
    .order("created_at", { ascending: false })
    .limit(20)
    .returns<Post[]>();

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function getPost(postId: string) {
  const { data, error } = await supabase
    .from("posts")
    .select(postSelect)
    .eq("id", postId)
    .single<Post>();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function listPostsByAuthor(authorId: string) {
  const { data, error } = await supabase
    .from("posts")
    .select(postSelect)
    .eq("author_id", authorId)
    .is("parent_post_id", null)
    .order("created_at", { ascending: false })
    .returns<Post[]>();

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function getProfileByUsername(username: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, avatar_url, created_at, updated_at")
    .eq("username", username.toLowerCase())
    .maybeSingle<Profile>();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
