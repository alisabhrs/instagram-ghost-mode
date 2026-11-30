# Ghost Mode — Instructions for Coding Agents

Ghost Mode is a Chrome extension (Manifest V3) that blocks accidental likes, comments, reposts, follows, unfollows, and story replies and reactions on instagram.com. `PROPOSAL.md` is the plan; read it before changing anything.

## Rules

- **Plain HTML, CSS and JavaScript only.** No frameworks, no build step, no npm. The folder must load as-is with Chrome's **Load unpacked**.
- **`manifest.json` stays in the root folder** and stays `"manifest_version": 3`.
- **Only runs on `https://www.instagram.com/*`.** Don't add other sites, `host_permissions`, or permissions beyond `storage` without asking me first.
- **Find Instagram's buttons by labels and text** (`aria-label="Like"`, the text "Follow", `placeholder="Add a comment…"`), never by Instagram's class names. Those change all the time.
- **Block, don't delete.** Mark elements with `data-ghost="…"` and let `content.css` fade or hide them. Don't remove Instagram's elements from the page.
- **Never send data anywhere.** No fetch calls, no analytics. Settings live in `chrome.storage.sync` only.
- **Every state in `PROPOSAL.md` must keep working:** empty, in use, trusted account, page where it can't run, and invalid input. If you change one, update its test in `PROPOSAL.md` and `README.md`.
- Keep messages to the user short and plain, and keep the exact wording from `PROPOSAL.md` (e.g. "Blocked by Ghost Mode", "Type a username first").
- Comment the code so I can explain every part in class.

## Project Map

| File | What it does |
|---|---|
| `manifest.json` | Names the extension, the popup, the content script, and the `storage` permission. |
| `content.js` | Runs on instagram.com. Finds and marks like, comment, repost, follow, unfollow, story reply and "Suggested for you" elements; blocks clicks, double-clicks and Enter on them; shows the banner and the "Blocked" message; pauses on trusted profiles. |
| `content.css` | Fades blocked buttons, hides comment and reply boxes and suggestions, and styles the banner and message. Only applies while `<html>` has the `ghost-on` class. |
| `popup.html` / `popup.js` | The on/off switch, the "only works on instagram.com" notice, and the trusted accounts list with its checks. |
| `index.html` | The project page on GitHub Pages: what it does and how to install it. |
| `PROPOSAL.md` | The plan, every state, and its test. |
| `README.md` | What it does, install steps, test results, and the user test. |
