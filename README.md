# Mohamed Abdelghany — portfolio

Static portfolio site: https://ghanydesigns-dotcom.github.io
Admin: https://ghanydesigns-dotcom.github.io/admin.html (sign in with a fine-grained GitHub token that has Contents read/write on this repo)

- `index.html`, `style.css`, `script.js`: Instagram-style profile, filters, post viewer
- `common.js`: helpers shared by the site and the admin page
- `data/posts.json`: every post, one per line. `{id, title, client, date, tags[], status: published|draft, text?, items[]}`; each item is `{s, k, c?, cs?}` where `s` is `d:<Drive id>`, `b:<Behance CDN path>` or `u:<path in repo>`, `k` is `i` image / `v` video / `p` PDF, `c` caption, `cs` case text `[message, concept, decision, challenge]`. The first item is the cover. Drafts are hidden on the site but visible in this public repo.
- `data/profile.json`: name, bio, about, links, avatar
- `admin.html`, `admin.js`, `admin.css`: live-preview editor. It loads `index.html` and `script.js` (via `window.PF_EDIT` hooks) so the preview is the real site, then commits all changes in one go through the GitHub API
- `uploads/`: images uploaded from the admin page
- `logos.js`, `logos/`: client and brand logo walls

Drive images are hotlinked, so Drive files must stay link-shared.

## New site (preview at /next/)

- `site/`: the redesign, built with Astro. It reads the same `data/posts.json` and `data/profile.json`, so admin edits show up in both sites
- `site/src/cases.ts`: which projects have a full page, their one-line idea and the order of images. Images live in `site/src/assets/cases/`
- Run it: `cd site && npm ci && npm run dev`
- `.github/workflows/pages.yml` publishes the current site at `/` and the new one at `/next/`. It only deploys once Settings > Pages > Source is "GitHub Actions"; until then GitHub keeps publishing the current site as before
