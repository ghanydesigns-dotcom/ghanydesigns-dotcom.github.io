# Mohamed Abdelghany — portfolio

Static portfolio site: https://ghanydesigns-dotcom.github.io
Admin: https://ghanydesigns-dotcom.github.io/admin.html (sign in with a fine-grained GitHub token that has Contents read/write on this repo)

The main page is the Astro site in `site/`. The files below make the all-projects page at `/projects/`.

- `projects/index.html`, `style.css`, `script.js`: scroll flight, wall of all projects, filters, project viewer
- `data/covers.json`: width / height of the cover images, so the wall is laid out before they load. Optional: covers that are missing are measured in the browser
- `common.js`: helpers shared by the site and the admin page
- `data/posts.json`: every post, one per line. `{id, title, client, date, tags[], status: published|draft, text?, items[]}`; each item is `{s, k, c?, cs?}` where `s` is `d:<Drive id>`, `b:<Behance CDN path>` or `u:<path in repo>`, `k` is `i` image / `v` video / `p` PDF, `c` caption, `cs` case text `[message, concept, decision, challenge]`. The first item is the cover. Drafts are hidden on the site but visible in this public repo.
- `data/profile.json`: name, bio, about, links, avatar
- `admin.html`, `admin.js`, `admin.css`: live-preview editor. It loads `projects/index.html` and `script.js` (via `window.PF_EDIT` hooks) so the preview is the real site, then commits all changes in one go through the GitHub API
- `uploads/`: images uploaded from the admin page
- `logos.js`, `logos/`: client and brand logo walls

Drive images are hotlinked, so Drive files must stay link-shared.

## Main site

- `site/`: the main page and the project pages at `/work/...`, built with Astro. It reads the same `data/posts.json` and `data/profile.json`, so admin edits show up in both
- `site/src/cases.ts`: which projects have a full page, their one-line idea and the order of images. Images live in `site/src/assets/cases/`
- Run it: `cd site && npm ci && npm run dev`
- `.github/workflows/pages.yml` builds and publishes everything on each push to main. If the build fails, the last good version stays online
- Old links keep working: `/#p=...` opens the project on `/projects/`, and `/next/...` goes to the main address
