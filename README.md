# 👻 Ghost Mode

**Scroll Instagram without accidentally liking, commenting, reposting, following or unfollowing, or replying to a story.**

Live page: https://alisabhrs.github.io/instagram-ghost-mode/

## Who it's for

> I wish my browser would let me switch on a mode that blocks likes, comments, follows, and story replies and reactions when I am on Instagram.

**Alisa (me)**, and anyone who scrolls Instagram on a laptop. I've double-tapped old photos by accident and hit Follow on suggested accounts I didn't mean to. Unliking doesn't help, because the person may already have gotten the notification. **Zea** did the user test.

## What it does

Ghost Mode is a Chrome extension with one switch. When it's on and you're on instagram.com, you can still scroll, watch stories and look at profiles, but:

- **No accidental likes:** heart buttons are blocked, and so is double-clicking a photo to like it.
- **No accidental comments:** comment boxes are hidden.
- **No accidental follows or unfollows:** Follow buttons are blocked, "Suggested for you" is hidden, and the "Following" and "Unfollow" buttons are blocked.
- **No accidental reposts:** the Repost button is blocked.
- **No accidental story replies or reactions:** the story reply box is hidden, and story hearts are blocked.

A banner at the top says "👻 Ghost Mode is on", so Instagram doesn't look broken, and blocked clicks show "Blocked by Ghost Mode".

**Trusted accounts:** add a friend's username in the popup, and Ghost Mode pauses on their profile so you can like and comment like normal.

Nothing is sent anywhere. It doesn't call a model, doesn't need a key, and only saves your switch and trusted accounts in Chrome.

## Pages it runs on and why

- **`https://www.instagram.com/*` only.** That's the only place the problem happens, so the content script doesn't run anywhere else and can't read any other site.
- **Permission:** only `storage`, to remember whether Ghost Mode is on and your trusted accounts.
- It works on Instagram's desktop website. It can't change the Instagram phone app.

## Install

Never installed an extension this way before? It takes about two minutes. "Load unpacked" just means installing an extension from a folder on your computer instead of from the Chrome Web Store.

1. **Download it.** Click the green **Code** button at the top of this page, then **Download ZIP**.
2. **Unzip it.** On Windows, right-click the ZIP and choose **Extract All**. On a Mac, double-click the ZIP.
3. **Open your extensions page.** Type `chrome://extensions` in Chrome's address bar (or `edge://extensions` in Edge) and press Enter.
4. **Turn on Developer mode.** It's a switch in the **top right** in Chrome, and at the **bottom left** in Edge. New buttons appear once it's on.
5. **Click Load unpacked** and pick the **`instagram-ghost-mode-main`** folder.
   - **Pick the folder that has `manifest.json` directly inside it.** On Windows, Extract All often makes a folder inside a folder with the same name (`instagram-ghost-mode-main\instagram-ghost-mode-main`). Open the first one and pick the one inside.
   - If you see **"Manifest file is missing or unreadable"**, you picked the outer folder. Click Load unpacked again and go one folder deeper.
6. **Pin it.** Click the **puzzle-piece** icon in the toolbar and click the pin (or the eye in Edge) next to Ghost Mode.
7. **Turn it on.** Open instagram.com, click the Ghost Mode icon, and flip the switch. You should see "👻 Ghost Mode is on" at the top of Instagram.

**Keep the unzipped folder.** Chrome runs the extension from it, so if you delete or move it, Ghost Mode stops working.

## Tests

I removed the copy I built from, downloaded this repo as a ZIP, installed it with **Load unpacked**, and ran each test on that copy in **Microsoft Edge**. Zea ran it in **Chrome** during the user test.

| State | What I did | What I should see | What happened |
|---|---|---|---|
| **Empty** | Installed from the repo, opened instagram.com, clicked the icon. Liked a post, then unliked it. | Switch Off, "No trusted accounts yet.", no banner, liking works like normal. | ✅ Worked as described. |
| **In use** | Turned the switch on. | The banner "👻 Ghost Mode is on" shows right away without refreshing. | ✅ Worked as described. |
| | Double-clicked a photo in the feed, and clicked a heart. | No like, and "Blocked by Ghost Mode". | ✅ Worked as described. |
| | Scrolled until new posts loaded and clicked a heart. | Blocked too. | ✅ Worked as described. |
| | Opened a stranger's profile. | Follow button faded and blocked. | ✅ Worked as described. |
| | Opened the profile of someone I follow and clicked **Following**. | Nothing opens, so I can't unfollow. | ✅ Worked as described. |
| | Clicked the Repost button on a post. | Nothing is reposted, and "Blocked by Ghost Mode". | ✅ Worked as described. |
| | Opened a story. | No reply box, story heart blocked. | ✅ Worked as described. |
| | Refreshed the page, then turned the switch off. | Still on after refresh; everything comes back when off. | ✅ Worked as described. |
| **Trusted account** | Added my friend's username and opened their profile, then went back to the feed. | "⏸ Paused on @username" and liking works on their profile; on again in the feed. | ✅ Worked as described. |
| **Page where it can't run** | Opened google.com and clicked the icon, then `chrome://extensions`. | "Ghost Mode only works on instagram.com. Your switch is saved for next time." No errors. | ✅ Worked as described. |
| **Invalid input** | Clicked **Add** with an empty box. | "Type a username first", nothing added. | ✅ Worked as described. |
| | Typed "best friend!". | "Usernames can only have letters, numbers, . and _" | ✅ Worked as described. |
| | Pasted 31 letters. | "Usernames are 30 characters or less" | ✅ Worked as described. |
| | Added "@zea" twice. | First adds "@zea"; second says "@zea is already trusted". | ✅ Worked as described. |

There are no loading, error, long-answer or no-key states, because Ghost Mode doesn't call a model and nobody brings a key.

## User test

**Who:** Zea, a friend who scrolls Instagram on her laptop.

**What she tried:** she installed Ghost Mode from this repo herself in **Chrome**, following the README, while I watched without helping. Then she turned it on and used Instagram with it.

**Where she got stuck:** installing it. It was her first time installing an extension with **Load unpacked**, and the steps assumed she already knew how. Once it was installed, everything worked for her.

**What I changed:** I rewrote the install steps in this README and on the live page for someone who has never done it. They now explain what "Load unpacked" means, where the Developer mode switch is in Chrome (top right) and in Edge (bottom left), which folder to pick (the one with `manifest.json` directly inside, since Windows often makes a folder inside a folder), what the "Manifest file is missing" error means, and to keep the unzipped folder.

**Commit:** [7178375 — Make the install steps easier for first-timers](https://github.com/alisabhrs/instagram-ghost-mode/commit/7178375fa6267cd9670a6ab6e187ed9b745b8bc1)

## Required question

**Pick one piece of AI output you did not accept as-is. What did it give you, what did you change, and how did you know it needed changing?**

**What the AI gave me:** the first version of Ghost Mode the agent built ([7406f42](https://github.com/alisabhrs/instagram-ghost-mode/commit/7406f42)) blocked likes, comments, follows and story replies, but you could still repost posts and unfollow people.

**What I changed:** I had it block reposts and unfollows too ([cc619d6](https://github.com/alisabhrs/instagram-ghost-mode/commit/cc619d6)). Now the Repost button, the "Following" button and the "Unfollow" option in its menu don't do anything while Ghost Mode is on.

**How I knew it needed changing:** after trying it out, I realized those are accidents too. If I'm lurking on someone's page and accidentally unfollow someone I actually know, it's weird, and I'd have to follow them again later. Same thing with reposting something by accident. The whole point of Ghost Mode is that you can look without leaving a trace, so it had to block those too. When I reloaded it, the extensions page still described the old version ("likes, comments, follows") because only the code had changed and not `manifest.json`, so I had that fixed as well ([c972860](https://github.com/alisabhrs/instagram-ghost-mode/commit/c972860)).

**Another idea I didn't take:** when I was first planning this, an AI suggested a confirmation pop-up ("Are you sure?") before following or unfollowing someone. I didn't want that, because a pop-up is easy to click through without thinking. Instead, Ghost Mode blocks those actions completely, and I can add trusted accounts (and remove them) for the people I still want to like, comment on and follow.
