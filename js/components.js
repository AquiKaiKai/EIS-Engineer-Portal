import { icon } from "./icons.js";

const BADGES = {
  pending: "Pending",
  review: "Under Review",
  verified: "Verified",
  rejected: "Rejected",
  suspended: "Suspended",
};

let lastFocus = null;

export function badge(status) {
  const key = BADGES[status] ? status : "pending";
  return `<span class="badge badge-${key}">${BADGES[key]}</span>`;
}

export function createButton({ label, variant = "primary", type = "button", block = true }) {
  const btn = document.createElement("button");
  btn.type = type;
  btn.className = `btn btn-${variant}${block ? " btn-block" : ""}`;
  const span = document.createElement("span");
  span.className = "btn-label";
  span.textContent = label;
  btn.appendChild(span);
  return btn;
}

export function setButtonLoading(btn, loading, label) {
  btn.disabled = loading;
  btn.classList.toggle("is-loading", loading);
  btn.setAttribute("aria-busy", loading ? "true" : "false");
  if (label) btn.querySelector(".btn-label").textContent = label;
}

export function fieldGroup({ id, label, type = "text", iconName, autocomplete, placeholder }) {
  const wrap = document.createElement("div");
  wrap.className = "field";
  wrap.dataset.field = id;
  const isPassword = type === "password";
  wrap.innerHTML = `
    <label class="field-label" for="${id}">${label}</label>
    <div class="field-control">
      <span class="field-icon">${icon(iconName)}</span>
      <input class="field-input" id="${id}" name="${id}" type="${type}" autocomplete="${autocomplete || "off"}" placeholder="${placeholder || ""}" />
      ${
        isPassword
          ? `<button type="button" class="icon-btn" data-toggle-password="${id}" aria-label="Show password">${icon("eye")}</button>`
          : ""
      }
    </div>
    <p class="field-error" id="${id}-error"></p>
  `;
  return wrap;
}

export function bindPasswordToggles(scope) {
  scope.querySelectorAll("[data-toggle-password]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = scope.querySelector(`#${btn.getAttribute("data-toggle-password")}`);
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      btn.innerHTML = icon(show ? "eye-off" : "eye");
    });
  });
}

export function setFieldError(scope, id, message) {
  const field = scope.querySelector(`[data-field="${id}"]`);
  if (!field) return;
  field.classList.toggle("is-invalid", Boolean(message));
  const error = field.querySelector(".field-error");
  if (error) error.textContent = message || "";
}

export function showToast(message, tone = "info") {
  const root = document.getElementById("toast-root");
  if (!root) return;
  root.replaceChildren();
  const el = document.createElement("div");
  el.className = `toast toast-${tone}`;
  el.setAttribute("role", tone === "error" ? "alert" : "status");
  el.textContent = message;
  const dismiss = () => {
    el.classList.add("is-out");
    setTimeout(() => el.remove(), 180);
  };
  el.addEventListener("click", dismiss);
  root.appendChild(el);
  setTimeout(dismiss, 2600);
}

export function openModal({ title, text, body, actions = [], dismissible = true }) {
  const root = document.getElementById("modal-root");
  if (!root) return;
  closeModal();
  lastFocus = document.activeElement;
  root.classList.add("is-open");

  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  const dialog = document.createElement("div");
  dialog.className = "modal";
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-labelledby", "eis-modal-title");

  const heading = document.createElement("h2");
  heading.id = "eis-modal-title";
  heading.textContent = title;
  dialog.appendChild(heading);

  if (text) {
    const copy = document.createElement("p");
    copy.className = "modal-text";
    copy.textContent = text;
    dialog.appendChild(copy);
  }

  if (body) {
    const holder = document.createElement("div");
    holder.className = "modal-body";
    holder.appendChild(body);
    dialog.appendChild(holder);
  }

  const actionRow = document.createElement("div");
  actionRow.className = "modal-actions";
  actions.forEach((action) => {
    const btn = createButton({
      label: action.label,
      variant: action.variant || "primary",
      block: true,
    });
    btn.addEventListener("click", () => action.onClick(btn));
    actionRow.appendChild(btn);
  });
  dialog.appendChild(actionRow);
  backdrop.appendChild(dialog);

  if (dismissible) {
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) closeModal();
    });
  }

  const onKey = (event) => {
    if (event.key === "Escape" && dismissible) closeModal();
  };
  root._onKey = onKey;
  document.addEventListener("keydown", onKey);
  root.appendChild(backdrop);
  const focusable = dialog.querySelector("input, button");
  focusable?.focus();
}

export function closeModal() {
  const root = document.getElementById("modal-root");
  if (!root) return;
  if (root._onKey) {
    document.removeEventListener("keydown", root._onKey);
    root._onKey = null;
  }
  root.classList.remove("is-open");
  root.replaceChildren();
  if (lastFocus instanceof HTMLElement) lastFocus.focus();
  lastFocus = null;
}

export function openConfirm({ title, text, confirmLabel, cancelLabel = "Cancel", onConfirm }) {
  openModal({
    title,
    text,
    dismissible: true,
    actions: [
      { label: confirmLabel, variant: "primary", onClick: onConfirm },
      { label: cancelLabel, variant: "secondary", onClick: () => closeModal() },
    ],
  });
}

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "jobs", label: "Jobs", icon: "briefcase" },
  { id: "projects", label: "Projects", icon: "kanban" },
  { id: "notifications", label: "Notifications", icon: "bell" },
  { id: "profile", label: "Profile", icon: "user" },
];

export function mountBottomNav(nav, activeId, onSelect) {
  nav.replaceChildren();
  NAV.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `nav-item${item.id === activeId ? " is-active" : ""}`;
    btn.dataset.nav = item.id;
    if (item.id === activeId) btn.setAttribute("aria-current", "page");
    btn.innerHTML = `${icon(item.icon)}<span></span>`;
    btn.querySelector("span").textContent = item.label;
    btn.addEventListener("click", () => onSelect(item.id, item.label));
    nav.appendChild(btn);
  });
}

export function emptyState({ title, text, actionLabel, onAction }) {
  const el = document.createElement("div");
  el.className = "empty-state";
  el.innerHTML = `<div class="empty-mark">${icon("building")}</div><h2></h2><p></p>`;
  el.querySelector("h2").textContent = title;
  el.querySelector("p").textContent = text;
  if (actionLabel && onAction) {
    const btn = createButton({ label: actionLabel, variant: "secondary" });
    btn.addEventListener("click", onAction);
    el.appendChild(btn);
  }
  return el;
}

export function selectField({ id, label, options, value }) {
  const wrap = document.createElement("div");
  wrap.className = "field";
  wrap.dataset.field = id;
  wrap.innerHTML = `
    <label class="field-label" for="${id}">${label}</label>
    <div class="field-control">
      <select class="field-input" id="${id}" name="${id}"></select>
    </div>
    <p class="field-error" id="${id}-error"></p>
  `;
  const select = wrap.querySelector("select");
  options.forEach((option) => {
    const node = document.createElement("option");
    node.value = option.value;
    node.textContent = option.label;
    if (option.value === value) node.selected = true;
    select.appendChild(node);
  });
  return wrap;
}

export function textAreaField({ id, label, placeholder, value = "" }) {
  const wrap = document.createElement("div");
  wrap.className = "field";
  wrap.dataset.field = id;
  wrap.innerHTML = `
    <label class="field-label" for="${id}">${label}</label>
    <div class="field-control is-area">
      <textarea class="field-input field-textarea" id="${id}" name="${id}" placeholder="${placeholder || ""}"></textarea>
    </div>
    <p class="field-error" id="${id}-error"></p>
  `;
  wrap.querySelector("textarea").value = value;
  return wrap;
}

export function screenShell({ kicker, title, onBack }) {
  const section = document.createElement("section");
  section.className = "flow";
  const header = document.createElement("header");
  header.className = "flow-bar";
  const back = document.createElement("button");
  back.type = "button";
  back.className = "icon-btn icon-btn-solid";
  back.setAttribute("aria-label", "Back");
  back.innerHTML = icon("chevron");
  back.addEventListener("click", onBack);
  const copy = document.createElement("div");
  copy.innerHTML = `<p class="kicker"></p><h1></h1>`;
  copy.querySelector(".kicker").textContent = kicker;
  copy.querySelector("h1").textContent = title;
  header.append(back, copy);
  const body = document.createElement("div");
  body.className = "flow-body";
  const foot = document.createElement("div");
  foot.className = "flow-foot";
  section.append(header, body, foot);
  return { section, body, foot };
}

export function initials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "EIS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function readStoredFile(file) {
  const record = {
    name: file.name,
    type: file.type || "application/octet-stream",
    size: file.size,
    preview: "",
    status: "uploaded",
  };
  if (!file.type.startsWith("image/")) return Promise.resolve(record);
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve(record);
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const edge = 480;
        const scale = Math.min(1, edge / Math.max(image.width, image.height || 1));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          resolve(record);
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        record.preview = canvas.toDataURL("image/jpeg", 0.72);
        resolve(record);
      };
      image.onerror = () => resolve(record);
      image.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}
