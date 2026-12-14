"use strict";

// EDIT HERE: Add only real, public HTTPS destinations. Leave arrays empty until ready.
const LINKS = [
  // { label: "[YOUR LINK NAME]", url: "https://your-real-url.example/" },
];

const FRIENDS = [
  // { label: "[FRIEND NAME]", url: "https://their-real-site.example/" },
];

// EDIT HERE: This is a local directory, NOT a hosted webring service.
// Only call it a real webring after the other site owners agree to participate.
// Your published site URL must appear once in members, along with at least one other real member.
const WEBRING = {
  name: "[WEBRING NAME]",
  siteUrl: "", // Example format: "https://username.github.io/repository-name/"
  members: [
    // { name: "[YOUR NAME]", url: "https://your-real-site.example/" },
    // { name: "[OTHER MEMBER]", url: "https://their-real-site.example/" },
  ],
};

function publicUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.includes(".") && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

// Normalize a site's homepage only; don't use article paths as member URLs.
function siteKey(value) {
  const url = publicUrl(value);
  if (!url) return null;
  return `${url.origin}${url.pathname.replace(/\/+$/, "")}/`;
}

function addLinks(container, entries) {
  const usable = entries.filter(entry => entry.label?.trim() && publicUrl(entry.url));
  if (!usable.length) return;
  container.replaceChildren();
  for (const entry of usable) {
    const link = document.createElement("a");
    link.textContent = entry.label;
    link.href = publicUrl(entry.url).href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    if (container.tagName === "UL") {
      const item = document.createElement("li");
      item.append(link);
      container.append(item);
    } else {
      container.append(link);
    }
  }
}

addLinks(document.getElementById("link-list"), LINKS);
addLinks(document.getElementById("friend-list"), FRIENDS);

const ringName = document.getElementById("ring-name");
const ringStatus = document.getElementById("ring-status");
ringName.textContent = WEBRING.name;

const members = WEBRING.members.filter(member => member.name?.trim() && siteKey(member.url));
const ownKey = siteKey(WEBRING.siteUrl);
const index = members.findIndex(member => siteKey(member.url) === ownKey);
const unique = new Set(members.map(member => siteKey(member.url)));
const ringReady = ownKey && members.length >= 2 && unique.size === members.length && index >= 0;

if (ringReady) {
  ringStatus.textContent = `Browse ${WEBRING.name}. These links use the member list you entered here; they do not sync with another site.`;
  const controls = [
    ["ring-prev", members[(index - 1 + members.length) % members.length]],
    ["ring-next", members[(index + 1) % members.length]],
  ];
  for (const [id, member] of controls) {
    const button = document.getElementById(id);
    button.disabled = false;
    button.setAttribute("aria-label", `${button.textContent.trim()}: ${member.name}`);
    button.addEventListener("click", () => { window.location.assign(publicUrl(member.url).href); });
  }
  const randomButton = document.getElementById("ring-random");
  randomButton.disabled = false;
  randomButton.addEventListener("click", () => {
    const others = members.filter((_, position) => position !== index);
    const choice = others[Math.floor(Math.random() * others.length)];
    window.location.assign(publicUrl(choice.url).href);
  });
}

const accentToggle = document.getElementById("accent-toggle");
accentToggle.hidden = false;
accentToggle.addEventListener("click", () => {
  const leaf = document.documentElement.dataset.accent !== "leaf";
  document.documentElement.dataset.accent = leaf ? "leaf" : "sky";
  accentToggle.setAttribute("aria-pressed", String(leaf));
  accentToggle.textContent = leaf ? "Switch to sky accent" : "Switch to leaf accent";
});
