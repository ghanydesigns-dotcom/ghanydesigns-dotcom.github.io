// Which projects have a page of their own, by post id. The all-projects page links to them.
import { cases } from '../../cases';
import { findPost } from '../../posts';

export const GET = () =>
  Response.json(Object.fromEntries(cases.flatMap((c) => { const post = findPost(c.post); return post ? [[post.id, c.slug]] : []; })));
