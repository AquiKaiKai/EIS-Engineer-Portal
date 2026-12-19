import { startApp } from "./app.js";

function mount() {
  const host = document.getElementById("eis-app");
  if (!host) return false;
  if (host.querySelector("#screen-root")) return true;
  startApp(host);
  return true;
}

function watch() {
  if (mount()) return;
  const observer = new MutationObserver(() => {
    if (mount()) observer.disconnect();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
}

window.__eisMount = () => {
  mount();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", watch, { once: true });
} else {
  watch();
}
