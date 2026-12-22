// Reads the same data files the admin page edits, so titles, clients, dates and case text stay in one place.
import posts from '../../data/posts.json';
import profile from '../../data/profile.json';

export type Story = { message?: string; concept?: string; decision?: string; challenge?: string };
type Item = { s: string; k: string; c?: string; cs?: string[] };
export type Post = {
  id: string; title: string; client: string; date: string; tags: string[];
  status: string; items: Item[]; text?: string; aka?: string[];
};

const all = posts as Post[];
export { profile };

/** A published post by id. Merged posts keep their old ids in "aka". */
export const findPost = (id: string) =>
  all.find((p) => (p.id === id || p.aka?.includes(id)) && p.status !== 'draft');

/** Case text of the image whose path contains `key`, or undefined if it was removed in the admin. */
export function storyOf(post: Post, key: string): Story | undefined {
  const cs = post.items.find((i) => i.s.includes(key))?.cs;
  if (!cs?.some(Boolean)) return undefined;
  const [message, concept, decision, challenge] = cs;
  return { message, concept, decision, challenge };
}
