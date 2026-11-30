// Popup for Ghost Mode: the on/off switch and the trusted accounts list.
// Both are saved with chrome.storage.sync, and content.js listens for changes.

const toggle = document.getElementById("toggle");
const statusText = document.getElementById("status");
const notice = document.getElementById("notice");
const form = document.getElementById("add-form");
const input = document.getElementById("username");
const errorText = document.getElementById("error");
const list = document.getElementById("list");
const empty = document.getElementById("empty");

let trusted = [];

// ---------- Is this an Instagram page? ----------
// The extension can only read the address of pages it runs on (instagram.com),
// so on any other page, including chrome:// pages, the url is missing.
chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  const url = tab && tab.url ? tab.url : "";
  notice.hidden = url.startsWith("https://www.instagram.com/");
});

// ---------- The switch ----------

function showStatus(on) {
  toggle.checked = on;
  statusText.textContent = `Ghost Mode: ${on ? "On" : "Off"}`;
}

toggle.addEventListener("change", () => {
  chrome.storage.sync.set({ enabled: toggle.checked });
  showStatus(toggle.checked);
});

// ---------- Trusted accounts ----------

function render() {
  list.innerHTML = "";
  empty.hidden = trusted.length > 0;
  trusted.forEach((name) => {
    const li = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = `@${name}`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove @${name}`);
    remove.addEventListener("click", () => {
      trusted = trusted.filter((n) => n !== name);
      chrome.storage.sync.set({ trusted });
      render();
    });
    li.append(label, remove);
    list.appendChild(li);
  });
}

// Returns an error message, or "" if the username is fine.
function check(name) {
  if (name === "") return "Type a username first";
  if (name.length > 30) return "Usernames are 30 characters or less";
  if (!/^[a-z0-9._]+$/.test(name)) return "Usernames can only have letters, numbers, . and _";
  if (trusted.includes(name)) return `@${name} is already trusted`;
  return "";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = input.value.trim().replace(/^@/, "").toLowerCase();
  const problem = check(name);
  errorText.textContent = problem;
  if (problem) return;
  trusted.push(name);
  chrome.storage.sync.set({ trusted });
  input.value = "";
  render();
});

input.addEventListener("input", () => {
  errorText.textContent = "";
});

// ---------- Start ----------

chrome.storage.sync.get({ enabled: false, trusted: [] }, (data) => {
  showStatus(data.enabled);
  trusted = data.trusted;
  render();
});
