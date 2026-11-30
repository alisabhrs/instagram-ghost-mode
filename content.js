// Ghost Mode: runs on instagram.com.
// When the mode is on, it marks like, comment, repost, follow, unfollow and story reply buttons
// and blocks clicks on them. Buttons are found by their labels and text
// ("Like", "Follow", "Add a comment…"), not by Instagram's class names,
// because Instagram changes its class names often.

let enabled = false;
let trusted = [];

// ---------- Settings ----------

chrome.storage.sync.get({ enabled: false, trusted: [] }, (data) => {
  enabled = data.enabled;
  trusted = data.trusted;
  update();
});

chrome.storage.sync.onChanged.addListener((changes) => {
  if (changes.enabled) enabled = changes.enabled.newValue;
  if (changes.trusted) trusted = changes.trusted.newValue || [];
  update();
});

// The username in the address, e.g. instagram.com/zea/ → "zea".
function profileOnPage() {
  const first = location.pathname.split("/").filter(Boolean)[0];
  return first ? first.toLowerCase() : null;
}

function pausedFor() {
  const name = profileOnPage();
  return name && trusted.includes(name) ? name : null;
}

function isActive() {
  return enabled && !pausedFor();
}

// ---------- Finding the buttons ----------

const LIKE_LABELS = ["Like", "Unlike"];
const REPOST_LABELS = ["Repost", "Reposted", "Remove repost"];
// "Following" and "Requested" open the menu where you unfollow or cancel a request,
// and "Unfollow" is the button inside that menu.
const FOLLOW_TEXTS = ["follow", "follow back", "following", "requested", "unfollow"];
const REPOST_TEXTS = ["repost", "remove repost"];

function buttonFor(el) {
  return el.closest('button, [role="button"], a') || el.parentElement;
}

function mark(el, kind) {
  if (el && el.dataset.ghost !== kind) el.dataset.ghost = kind;
}

function scan(root = document.body) {
  if (!root || !root.querySelectorAll) return;

  // Hearts on posts, reels, comments and stories.
  root.querySelectorAll("svg[aria-label]").forEach((svg) => {
    const label = svg.getAttribute("aria-label");
    if (LIKE_LABELS.includes(label)) mark(buttonFor(svg), "like");
    if (label === "Comment") mark(buttonFor(svg), "comment");
    if (REPOST_LABELS.includes(label)) mark(buttonFor(svg), "repost");
  });

  // Comment boxes, and the form around them.
  root
    .querySelectorAll('textarea[aria-label^="Add a comment"], textarea[placeholder^="Add a comment"]')
    .forEach((box) => mark(box.closest("form") || box, "comment-box"));

  // Story reply boxes ("Reply to username…"). Quick reactions only open from this box.
  root
    .querySelectorAll(
      'textarea[placeholder^="Reply to"], textarea[aria-label^="Reply to"], [contenteditable="true"][aria-label^="Reply"]'
    )
    .forEach((box) => mark(box.closest("form") || box, "story-reply"));

  // Follow, Following, Unfollow and Repost buttons and menu items, found by their whole text.
  root.querySelectorAll('button, [role="button"], [role="menuitem"]').forEach((btn) => {
    const text = btn.textContent.trim().toLowerCase();
    if (FOLLOW_TEXTS.includes(text)) mark(btn, "follow");
    if (REPOST_TEXTS.includes(text)) mark(btn, "repost");
  });

  // "Suggested for you" sections. Climb a few levels from the heading to the
  // box that holds the suggestions, but never far enough to hide a whole post or page.
  root.querySelectorAll("span, h2, h3, h4, div").forEach((el) => {
    if (el.children.length > 0) return;
    const text = el.textContent.trim().toLowerCase();
    if (text !== "suggested for you" && text !== "suggested for you see all") return;
    let box = el;
    for (let i = 0; i < 6 && box.parentElement; i++) {
      const parent = box.parentElement;
      if (parent.matches("main, article, body, [role='main']") || parent.querySelector("article")) break;
      box = parent;
      if (box.querySelectorAll('[data-ghost="follow"]').length >= 2) break;
    }
    mark(box, "suggested");
  });
}

// ---------- Blocking clicks ----------

function blockedTarget(target) {
  if (!(target instanceof Element)) return null;
  // Check marked elements, and also check on the spot in case the page just changed.
  const marked = target.closest("[data-ghost]");
  if (marked) return marked;
  const svgBtn = target.closest('button, [role="button"], [role="menuitem"]');
  if (svgBtn) {
    const svg = svgBtn.querySelector("svg[aria-label]");
    const label = svg && svg.getAttribute("aria-label");
    if (LIKE_LABELS.includes(label)) return svgBtn;
    if (label === "Comment") return svgBtn;
    if (REPOST_LABELS.includes(label)) return svgBtn;
    const text = svgBtn.textContent.trim().toLowerCase();
    if (FOLLOW_TEXTS.includes(text) || REPOST_TEXTS.includes(text)) return svgBtn;
  }
  return null;
}

function stop(event) {
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
}

// Capture phase on window runs before Instagram's own handlers.
["pointerdown", "mousedown", "pointerup", "mouseup", "click"].forEach((type) => {
  window.addEventListener(
    type,
    (event) => {
      if (!isActive()) return;
      if (blockedTarget(event.target)) {
        stop(event);
        if (type === "click") showToast();
      }
    },
    true
  );
});

// Double-tap (double-click) on a photo or video likes it, so block double-clicks
// inside posts, reels and stories. Typing boxes are left alone.
window.addEventListener(
  "dblclick",
  (event) => {
    if (!isActive()) return;
    const t = event.target;
    if (!(t instanceof Element)) return;
    if (t.closest("input, textarea, [contenteditable='true']")) return;
    if (t.closest("article, main, [role='dialog'], section")) {
      stop(event);
      showToast();
    }
  },
  true
);

// Enter in a comment or story reply box would send it, in case one slips through.
window.addEventListener(
  "keydown",
  (event) => {
    if (!isActive() || event.key !== "Enter") return;
    const t = event.target;
    if (t instanceof Element && t.closest('[data-ghost="comment-box"], [data-ghost="story-reply"]')) {
      stop(event);
      showToast();
    }
  },
  true
);

// ---------- Banner and message ----------

function showBanner() {
  let banner = document.getElementById("ghost-banner");
  const paused = pausedFor();
  if (!enabled) {
    if (banner) banner.remove();
    return;
  }
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "ghost-banner";
    document.body.appendChild(banner);
  }
  banner.textContent = paused ? `⏸ Paused on @${paused}` : "👻 Ghost Mode is on";
  banner.classList.toggle("ghost-paused", Boolean(paused));
}

let toastTimer;
function showToast() {
  let toast = document.getElementById("ghost-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "ghost-toast";
    toast.textContent = "Blocked by Ghost Mode";
    document.body.appendChild(toast);
  }
  toast.classList.add("ghost-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("ghost-show"), 1500);
}

// ---------- Keeping up with the page ----------

function update() {
  document.documentElement.classList.toggle("ghost-on", isActive());
  showBanner();
  if (enabled) scan();
}

// Instagram loads new posts as you scroll, so scan again when the page changes.
let scanQueued = false;
new MutationObserver(() => {
  if (!enabled || scanQueued) return;
  scanQueued = true;
  requestAnimationFrame(() => {
    scanQueued = false;
    scan();
  });
}).observe(document.body, { childList: true, subtree: true });

// Instagram changes pages without reloading, so check the address for trusted profiles.
let lastPath = location.pathname;
setInterval(() => {
  if (location.pathname !== lastPath) {
    lastPath = location.pathname;
    update();
  }
}, 400);
