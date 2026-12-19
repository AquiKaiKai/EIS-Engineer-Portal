import { closeModal, mountBottomNav, showToast } from "./components.js";

const screens = new Map();
const stack = [];
let timer = null;

export function clearScreenTimer() {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
}

export function setScreenTimer(fn, ms) {
  clearScreenTimer();
  timer = setTimeout(fn, ms);
}

export function defineScreen(id, config) {
  screens.set(id, config);
}

export function resetNavigation() {
  clearScreenTimer();
  stack.length = 0;
  closeModal();
}

export function currentScreen() {
  return stack.at(-1)?.id ?? null;
}

export function navigate(id, params = {}, options = {}) {
  if (!screens.has(id)) return;
  clearScreenTimer();
  closeModal();
  if (options.reset) stack.length = 0;
  else if (options.replace) stack.pop();
  stack.push({ id, params });
  paint();
}

export function back() {
  if (stack.length < 2) return false;
  clearScreenTimer();
  closeModal();
  stack.pop();
  paint();
  return true;
}

function paint() {
  const entry = stack.at(-1);
  if (!entry) return;
  const screen = screens.get(entry.id);
  const root = document.getElementById("screen-root");
  const nav = document.getElementById("bottom-nav");
  if (!root || !nav || !screen) return;

  const node = screen.render(entry.params || {});
  node.classList.add("screen");
  if (screen.nav) node.classList.add("screen-pad");
  root.replaceChildren(node);
  root.scrollTop = 0;

  if (screen.nav) {
    nav.hidden = false;
    mountBottomNav(nav, screen.nav, onNav);
  } else {
    nav.hidden = true;
    nav.replaceChildren();
  }
}

function onNav(id, label) {
  if (id === "dashboard") {
    if (currentScreen() !== "home") navigate("home", {}, { reset: true });
    return;
  }
  if (id === "jobs") {
    if (currentScreen() !== "jobs") navigate("jobs", { reset: true }, { reset: true });
    return;
  }
  if (id === "projects") {
    if (currentScreen() !== "projects") {
      navigate("projects", {}, { reset: true });
    }
    return;
  }
  showToast(`${label} opens in a later phase.`, "info");
}
