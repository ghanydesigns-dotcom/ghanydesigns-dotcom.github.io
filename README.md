# Mohamed Abdelghany — portfolio

Static portfolio site: https://ghanydesigns-dotcom.github.io
Admin: https://ghanydesigns-dotcom.github.io/admin.html (sign in with a fine-grained GitHub token that has Contents read/write on this repo)

The main page is plain files in the repository root. The project pages at `/work/...` are built from `site/`.

- `index.html`, `style.css`, `script.js`: opening (one scroll, swipe or tap per slide), highlights, grid of all projects, filters, project viewer
- `projects/index.html`: sends old `/projects/` links to the main page and keeps the project they point at
- `data/covers.json`: width / height of cover images, used by the flight in the opening. Optional
- `common.js`: helpers shared by the site and the admin page
- `data/posts.json`: every post, one per line. `{id, title, client, date, tags[], status: published|draft, text?, cover?, featured?, items[]}`; each item is `{s, k, c?, cs?}` where `s` is `d:<Drive id>`, `b:<Behance CDN path>` or `u:<path in repo>`, `k` is `i` image / `v` video / `p` PDF, `c` caption, `cs` case text `[message, concept, decision, challenge]`. `cover` is the project's Behance cover (`c:<path under behance.net projects/>`); without it the first item is the cover. `featured` puts a post in Highlights, in the order of its number (1, 2, 3...). Posts that are only videos show in Reels, not in Projects. Drafts are hidden on the site but visible in this public repo.
- `data/profile.json`: name, bio, about, links, avatar
- `admin.html`, `admin.js`, `admin.css`: live-preview editor. It loads `index.html` and `script.js` (via `window.PF_EDIT` hooks) so the preview is the real site, then commits all changes in one go through the GitHub API
- `uploads/`: images uploaded from the admin page
- `logos.js`, `logos/`: client and brand logo walls

Drive images are hotlinked, so Drive files must stay link-shared.

## Project pages

- `site/`: the project pages at `/work/...`, built with Astro. It reads the same `data/posts.json` and `data/profile.json`, so admin edits show up in both
- `site/src/cases.ts`: which projects have a full page, their one-line idea and the order of images. Images live in `site/src/assets/cases/`
- Run it: `cd site && npm ci && npm run dev`
- `.github/workflows/pages.yml` builds and publishes everything on each push to main. If the build fails, the last good version stays online
- Old links keep working: `/projects/#p=...` opens the project on the main page, and `/next/...` goes to the main address
