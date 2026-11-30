# PROPOSAL: Ghost Mode

## The idea

I wish my browser would let me switch on a mode that blocks likes, comments, follows, and story replies and reactions when I am on Instagram.

## What I am building

A Chrome extension with one switch: **Ghost Mode**. When it's on and I'm on instagram.com, I can scroll, watch stories and look at profiles, but I can't accidentally like, comment, repost, follow or unfollow someone, or reply to or react to a story. "Suggested for you" accounts are hidden too, so I don't follow a stranger by mistake. A small banner at the top of the page shows that the mode is on, so Instagram doesn't look broken.

I can also add **trusted accounts** (for example my best friend). On a trusted account's profile page, the mode pauses so I can like and comment like normal.

It doesn't call a model. Everything happens in the page, so there's no API key, no server and no loading.

## Who it is for

**Me, and anyone who scrolls Instagram on a laptop.** Almost everyone I know has double-tapped a photo by accident while looking through someone's old posts, or hit Follow on a suggested account they didn't mean to. Instagram lets you unlike, but the person may already have gotten the notification. I want to be able to look without worrying about touching anything.

**Zea** will do the user test.

## Pages it runs on and why

- **`https://www.instagram.com/*` only.** That's the only place the problem happens, so the content script only runs there. It doesn't need to read any other site.
- **Permissions:** only `storage`, to remember whether the mode is on and my trusted accounts. No `tabs`, no `host_permissions` for other sites, and no access to my Instagram data. It only hides and blocks buttons on the page.
- It works on Instagram's **desktop website** in Chrome. It can't change the Instagram phone app.

## What the user does

1. Install the extension and open instagram.com.
2. Click the extension icon. The popup shows a switch, **Ghost Mode: Off**.
3. Turn it on. The page shows a banner: "👻 Ghost Mode is on". Like buttons, comment boxes, Follow buttons, story reply boxes and reactions stop working, and "Suggested for you" disappears.
4. Try to like a post (click the heart or double-tap the photo). Nothing happens, and a small message says "Blocked by Ghost Mode".
5. (Optional) Type a username under **Trusted accounts** and click **Add**. On that account's profile page, the mode pauses and the banner says "Paused on @username".
6. Turn the switch off to use Instagram normally again.

## Data

- **Whether the mode is on** and the **trusted accounts list** are saved with `chrome.storage.sync`, so they stay after I close the tab or restart Chrome.
- Nothing is sent anywhere. The extension doesn't read my messages, posts or followers.
- **Finding the buttons:** Instagram changes its class names often, so the extension finds buttons by their labels ("Like", "Comment", "Follow", "Reply to…", "Suggested for you") instead of Instagram's internal class names. Instagram loads new posts as I scroll, so the extension keeps watching the page (with a `MutationObserver`) and blocks new buttons as they appear.

## Features

1. **One switch:** turn Ghost Mode on or off from the popup. It remembers my choice.
2. **No accidental likes:** blocks the heart button and double-tap to like on posts, reels and comments.
3. **No accidental comments:** hides the comment boxes.
4. **No accidental follows or unfollows:** blocks Follow buttons, hides "Suggested for you", and blocks the "Following" button and the "Unfollow" button in its menu.
5. **No accidental reposts:** blocks the Repost button on posts and reels.
6. **No accidental story replies or reactions:** hides the story reply box, story likes and quick reactions.
7. **Trusted accounts:** pauses the mode on profiles I choose.
8. **Banner:** always shows when the mode is on or paused.

## States and their tests

| State | What it looks like | Test |
|---|---|---|
| **Empty** | Right after installing: the popup shows the switch set to **Off**, an empty **Trusted accounts** box with "e.g. bestfriend.123" in grey, and "No trusted accounts yet." Instagram looks completely normal, with no banner. | Install from the repo with Load unpacked and open instagram.com. Click the icon. I should see the switch Off and "No trusted accounts yet." Like a post: it should work like normal (then unlike it). |
| **In use** | Switch **On**: the banner "👻 Ghost Mode is on" shows at the top of Instagram. Clicking a heart or double-tapping a photo does nothing and shows "Blocked by Ghost Mode". Comment boxes, Follow buttons, "Suggested for you", story reply boxes and reactions are gone. Repost, "Following" and "Unfollow" buttons are faded and do nothing. | Turn the switch on. I should see the banner right away without refreshing. Double-tap a photo in the feed: no like, and the "Blocked" message. Scroll down until new posts load: their hearts should be blocked too. Open a stranger's profile: no Follow button. Open the profile of someone I follow and click **Following**: nothing opens, so I can't unfollow. Click the Repost button on a post: nothing is reposted. Open a story: no reply box or reactions. Refresh the page: the mode should still be on. Turn it off: everything comes back. |
| **Trusted account** | On a trusted account's profile page, the banner says "Paused on @username" and liking works there. | Add my friend's username. Open their profile: the banner should say "Paused on @username" and I can like their post. Go back to the feed: the mode should be on again. |
| **Page where it can't run** | On any site that isn't instagram.com (or a Chrome page like `chrome://extensions`), the popup says "Ghost Mode only works on instagram.com", and the switch still works for next time. | Open google.com and click the icon. I should see "Ghost Mode only works on instagram.com". Open `chrome://extensions` and click the icon: same message, no errors. |
| **Invalid input** | The trusted accounts box refuses: an empty name ("Type a username first"), a name with spaces or symbols other than `.` and `_` ("Usernames can only have letters, numbers, . and _"), more than 30 characters ("Usernames are 30 characters or less"), or a name already on the list ("@username is already trusted"). A leading `@` is removed. | Click **Add** with an empty box: I should see "Type a username first" and nothing added. Type "best friend!": I should see the letters-and-numbers message. Paste 31 letters: I should see the 30 characters message. Add "@zea" twice: the first adds "zea", the second says it's already trusted. |

**No model and no key:** the extension doesn't call a model and users don't bring their own key, so there are no loading, error, long-answer or no-key states.

## What I do not know yet

- **Whether finding buttons by their labels works everywhere.** I think Instagram labels its buttons for screen readers ("Like", "Follow"), but I haven't checked the feed, reels, profiles and stories one by one. I'll check each in DevTools before building.
- **Double-tap to like.** It's not a button, so I'll need to stop the double-click on the photo itself. I don't know yet if that also blocks double-clicking to pause a video.
- **Whether blocking a button stops the like completely,** or just hides it. I'll test by blocking, then checking from my phone that nothing was liked.
- **Instagram in another language.** If someone uses Instagram in Chinese or Spanish, the labels change. For now it only works with Instagram in English.
- **Story reactions** may only load after the story opens, so I need the page watcher to catch them in time.
