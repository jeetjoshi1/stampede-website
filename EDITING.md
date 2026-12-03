# Editing the STAMPEDE site

## The easy way: the admin page (/admin)

Most content can be edited in a form-based editor at **/admin**, no code needed:
update posts, team members, timeline, talks & events, the photo gallery, and site settings
(tagline, mission line, team email, social links, contact-form endpoint).

**On your computer (works now):**
1. Run `npm run dev` and open http://localhost:4321/admin/ in Chrome or Edge.
2. Click **Work with Local Repository** and choose this project folder (`stampede_website`). Allow it to view and edit files.
3. Edit and click **Save**. The change is written straight into the files below, and the dev site updates instantly.
4. Commit and push to publish (see the bottom of this file).

**On the live site:** open https://teamstampede.ca/admin/ and sign in with GitHub (or a GitHub access token).
Each Save commits to the GitHub repository, and GitHub republishes the site automatically a couple of minutes later.

Uploaded photos go in `public/uploads/`.

## The files behind it

All the facts on the site live in a handful of plain files. /admin edits them for you, or you can change them by hand:
save, and the site updates (instantly with `npm run dev`; on the live site once pushed to GitHub).

Anything left empty is hidden on the site, so nothing is ever invented.

| What you want to change | File |
|---|---|
| Team members: names, roles, discipline/year, one-line bios, LinkedIn, photos, order | [`src/content/team.yaml`](src/content/team.yaml) |
| Timeline milestones: titles, dates, done / now / next | [`src/content/timeline.yaml`](src/content/timeline.yaml) |
| Talks & events on the Outreach page (e.g. IEEE CCECE 2027) | [`src/content/events.yaml`](src/content/events.yaml) |
| Team email, tagline, mission line, site description, social links, contact-form endpoint | [`src/content/settings.json`](src/content/settings.json) |
| Experiment specs table and test-plan cards (lists at the top of the file); all other experiment text | [`src/pages/experiment.astro`](src/pages/experiment.astro) |
| The technical answers (from the proposal) that the Experiment page is based on | [`docs/experiment-facts.md`](docs/experiment-facts.md) |
| Update posts (dev log) | [`src/content/log/`](src/content/log/), one Markdown file per post; format in [`docs/log-post-template.md`](docs/log-post-template.md) |
| Photo gallery on the Outreach page | [`src/content/gallery.json`](src/content/gallery.json) |

## Current facts at a glance

- **Team email:** teamstampede.canrgx@gmail.com
- **Contact form:** messages are emailed to the team inbox through Web3Forms (web3forms.com, free up to 250 messages a month). The form endpoint in Site settings ends with the inbox's access key, which is safe to be public. If the team email changes, get a new key for it there and replace the old one.
- **Visitor stats:** GoatCounter, at https://teamstampede.goatcounter.com (sign in with the team email). No cookies, so no cookie banner. The code is in Site settings.
- **Tagline:** Built in Calgary. Measured in free fall.
- **Team:** Jeet Joshi (Team Lead, Software & Integration), Sadeeb Dewan (Mechanical Design & Outreach Lead), plus 2 member slots and the faculty advisor still to fill.
- **Timeline:** team formed early Oct 2026 · proposal submitted Oct 23, 2026 · selected for CAN-RGX X Nov 19, 2026 · now in kickoff (late Nov – Dec 2026) · PDR Feb 2027 · CDR Apr 2027 · IEEE CCECE 2027 May 23–26, 2027 (Toronto) · ground test & flight readiness Jun 2027 · flight campaign Jul 2027 (tentative) · post-flight analysis Aug 2027.

Date sources: CAN-RGX 10 milestones from https://seds.ca/can-rgx/ (SEDS says they're approximate);
CCECE 2027 from https://attend.ieee.org/ccece-2027/.

## Tips for editing the YAML files by hand

- Each item starts with `- id: ...`. Keep the indentation (two spaces) and give each item a unique `id`.
- The home page's "Current phase" follows whichever timeline milestone has `status: now`.
- If the dev server shows an error after saving, it's almost always a missing quote or a wrong indent on the line you just edited.

## Publishing

GitHub Pages hosts the site at https://teamstampede.ca. Every push to `main` (including each Save in /admin) builds and
publishes it, usually within a couple of minutes. Progress and errors: https://github.com/jeetjoshi1/stampede-website/actions

Netlify no longer hosts the site, but its sign-in service is what lets /admin log in with GitHub. Keep the
`stampede-ucalgary` project, and `teamstampede.ca` listed as its domain, or admin sign-in will stop working.
