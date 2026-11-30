# PROPOSAL: Ghost Mode

## What I am building

I wish my browser would let me turn on a mode that stops me from accidentally liking a post, following someone, or reacting to a story when I am on Instagram.

I'm making a Chrome extension with one switch called **Ghost Mode**. When it's on, I can still scroll, watch stories, and look at profiles. It blocks likes, comments, reposts, follows, unfollows, and story replies and reactions. It also hides "Suggested for you" so I don't accidentally follow a random account. A small banner at the top tells me Ghost Mode is on, so I know why some buttons aren't working.

I can also add **trusted accounts**, like my best friend's. When I go to their profile, Ghost Mode pauses so I can like and comment as usual. It turns back on when I leave their profile.

Everything runs in the browser. There's no AI model, API key, server, or loading screen.

## Who it is for

**Me and anyone who scrolls Instagram on a laptop.** It's way too easy to double-tap an old photo while looking through someone's profile or hit Follow on an account you didn't mean to follow. Even if I unlike the photo right away, they might have already gotten the notification. I just want to scroll without worrying about that.

**Zea** will test it.

## Where it runs

- The content script only runs on `https://www.instagram.com/*`. That's the only site where I need it.
- The only permission I need to request is `storage`, which saves my switch setting and trusted accounts. The extension doesn't need the `tabs` permission or access to other sites. On Instagram, it works by hiding or blocking controls on the page.
- It works on Instagram's **desktop website** in Chrome. The phone app is outside the scope of this project.

## What the user does

1. Install the extension and open Instagram.
2. Click the extension icon. The popup starts with **Ghost Mode** set to **Off**.
3. Turn it on. A banner says "👻 Ghost Mode is on". Likes, comments, reposts, follows, unfollows, and story replies and reactions are blocked, and "Suggested for you" disappears.
4. Click a heart or double-tap a photo to try liking it. The post stays unliked and a small message says "Blocked by Ghost Mode".
5. To trust someone, type their username under **Trusted accounts** and click **Add**. When I visit their profile, the banner says "Paused on @username".
6. Turn the switch off whenever I want to use Instagram normally again.

## What it does with that

- I save the switch setting and trusted usernames with `chrome.storage.sync` so they're still there after I close the tab or restart Chrome. Chrome can sync those settings across devices if sync is enabled.
- The extension doesn't collect my messages, posts, or followers, and it doesn't send anything to a separate server.
- Instagram's class names can change, so I'll look for labels like "Like", "Comment", "Follow", and "Reply to…", as well as text like "Suggested for you". Since Instagram loads more posts as I scroll, I'll use a `MutationObserver` to catch new controls as they show up.

## Features

1. **One switch.** Turn Ghost Mode on or off in the popup. The extension remembers what I picked, and a banner shows whether it's on or paused.
2. **Block likes, comments, and reposts.** Block the heart button and double-tap to like, hide the comment boxes, and disable the Repost button.
3. **Block follows and unfollows.** Disable Follow buttons, hide "Suggested for you", and disable the "Following" button and the "Unfollow" option in its menu.
4. **Block story replies and reactions.** Hide the reply box and quick reactions, and disable story likes.
5. **Trusted accounts.** Pause Ghost Mode when I'm on a profile I added to the list.

## States and their tests

| State | What it looks like | How I'll test it |
|---|---|---|
| **Empty** | The switch starts **Off**. The username field shows "e.g. bestfriend.123" in gray, and the list says "No trusted accounts yet." Instagram looks normal with no banner. | Install from the repo using **Load unpacked**, open Instagram, and check the popup. Like a post to make sure it still works, then unlike it. |
| **In use** | The page shows "👻 Ghost Mode is on". Trying to like something shows "Blocked by Ghost Mode". Comment boxes, "Suggested for you", and the story reply box are hidden. Hearts, Repost, Follow, "Following", and "Unfollow" are faded and do nothing when clicked. | Turn it on and check that the banner appears without refreshing. Double-tap a photo and check that the message appears and the post stays unliked. Scroll until new posts load and try their hearts too. Check that the Follow button on a stranger's profile is faded and does nothing and that clicking "Following" on a profile I follow opens nothing. Try reposting a post, then open a story and check that the reply box is gone and the heart is faded. Refresh to make sure Ghost Mode stays on, then turn it off and check that the controls come back. |
| **Trusted account** | The banner says "Paused on @username" on a trusted profile, and liking works again. | Add my friend's username, open their profile, and check that I can like a post there. Go back to the feed and check that Ghost Mode is back on. |
| **Page where it can't run** | The popup says "Ghost Mode only works on instagram.com". I can still change the switch for the next time I open Instagram. | Open the popup on google.com and check the message. Do the same on `chrome://extensions` and check that there are no errors. |
| **Invalid input** | The popup gives a specific message for an empty username, invalid characters, more than 30 characters, or a username that's already on the list. It removes a leading `@`. | Click **Add** with an empty field and check for "Type a username first" and no new entry. Try "best friend!" and check for "Usernames can only have letters, numbers, . and _". Paste 31 letters and check for "Usernames are 30 characters or less". Add "@zea" twice. The first try should add "zea", and the second should say "@zea is already trusted". |

Since there's no model or API key, I don't need to test model loading, model errors, long answers, or a missing key.

## What I do not know yet

- **Will the labels work everywhere?** I think Instagram labels buttons like "Like" and "Follow" for screen readers. I'll check the feed, reels, profiles, and stories in DevTools before I build it.
- **How do I block double-tap to like?** I'll need to catch the double-click on the photo itself. I still need to check whether that interferes with pausing a video.
- **Did it actually stop the like?** I'll try liking a post with Ghost Mode on, then check from my phone to make sure the like didn't go through.
- **What if Instagram is in another language?** The labels change in languages like Chinese or Spanish, so I'll start with English.
- **When do story reactions show up?** They might load only after I open a story. I'll check that the page watcher catches them in time.