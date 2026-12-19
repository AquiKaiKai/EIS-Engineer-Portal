import {
  DISCIPLINES,
  getCurrentAccount,
  saveAccount,
  setVerification,
  signOut,
} from "../data/mock-data.js";
import { badge, createButton, readStoredFile, screenShell, selectField, setFieldError, showToast, textAreaField } from "./components.js";
import { icon } from "./icons.js";
import { back, navigate } from "./navigation.js";

const UPLOADS = [
  { key: "governmentId", label: "Government-issued ID", hint: "Passport, PhilID, or driver’s license", accept: "image/*,.pdf", required: true },
  { key: "prcLicense", label: "PRC license", hint: "Front of your professional license", accept: "image/*,.pdf", required: true },
  { key: "certifications", label: "Professional certifications", hint: "Optional training or specialist certificates", accept: "image/*,.pdf", required: false },
  { key: "supporting", label: "Additional supporting documents", hint: "Optional clearances or appointment papers", accept: "image/*,.pdf,.doc,.docx", required: false },
];

function leave(fallback) {
  if (!back()) navigate(fallback, {}, { replace: true });
}

function requireAccount(body, foot) {
  const account = getCurrentAccount();
  if (account) return account;
  body.innerHTML = `<p class="sheet-copy">Sign in to continue this step.</p>`;
  const button = createButton({ label: "Back to sign in", variant: "primary" });
  button.addEventListener("click", () => navigate("login", {}, { replace: true }));
  foot.appendChild(button);
  return null;
}

export function renderProfessional() {
  const { section, body, foot } = screenShell({
    kicker: "Step 1 of 4",
    title: "Professional information",
    onBack: () => leave("otp"),
  });
  const account = requireAccount(body, foot);
  if (!account) return section;

  const intro = document.createElement("p");
  intro.className = "sheet-copy";
  intro.textContent = "Tell EIS how you are licensed. This is reviewed with your documents.";
  const grid = document.createElement("div");
  grid.className = "choice-grid";
  grid.dataset.field = "discipline";
  DISCIPLINES.forEach((name) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `choice${account.discipline === name ? " is-on" : ""}`;
    button.textContent = name.replace(" Engineering", "").replace("Architecture", "Architecture");
    button.dataset.value = name;
      button.addEventListener("click", () => {
        grid.querySelectorAll(".choice").forEach((item) => item.classList.remove("is-on"));
        button.classList.add("is-on");
        disciplineError.textContent = "";
      });
    grid.appendChild(button);
  });
  const disciplineError = document.createElement("p");
  disciplineError.className = "field-error";
  disciplineError.id = "discipline-error";

  const years = selectField({
    id: "prof-years",
    label: "Years of experience",
    value: String(account.experienceYears ?? ""),
    options: [
      { value: "", label: "Select years" },
      ...Array.from({ length: 41 }, (_, year) => ({ value: String(year), label: year === 1 ? "1 year" : `${year} years` })),
    ],
  });
  const title = textInput("prof-title", "Professional title", "Licensed Civil Engineer", account.title);
  const license = textInput("prof-prc", "PRC license number", "PRC-0012345", account.prcLicense);
  const specialty = textInput("prof-specialty", "Specialization", "Structural and infrastructure works", account.specialization);
  const summary = textAreaField({
    id: "prof-summary",
    label: "Professional summary",
    placeholder: "Summarize the project types you lead.",
    value: account.summary || "",
  });

  body.append(intro, label("Engineering discipline"), grid, disciplineError, years, title, license, specialty, summary);

  const next = createButton({ label: "Continue", variant: "primary" });
  next.addEventListener("click", () => {
    const discipline = grid.querySelector(".choice.is-on")?.dataset.value || "";
    const experienceYears = body.querySelector("#prof-years").value;
    const professionalTitle = body.querySelector("#prof-title").value.trim();
    const prcLicense = body.querySelector("#prof-prc").value.trim();
    const specialization = body.querySelector("#prof-specialty").value.trim();
    const summaryText = body.querySelector("#prof-summary").value.trim();
    let valid = true;
    if (!discipline) {
      disciplineError.textContent = "Select your engineering discipline.";
      valid = false;
    }
    if (experienceYears === "") {
      setFieldError(body, "prof-years", "Select your years of experience.");
      valid = false;
    } else setFieldError(body, "prof-years", "");
    if (professionalTitle.length < 3) {
      setFieldError(body, "prof-title", "Enter your professional title.");
      valid = false;
    } else setFieldError(body, "prof-title", "");
    if (prcLicense.length < 5) {
      setFieldError(body, "prof-prc", "Enter your PRC license number.");
      valid = false;
    } else setFieldError(body, "prof-prc", "");
    if (specialization.length < 3) {
      setFieldError(body, "prof-specialty", "Enter a specialization.");
      valid = false;
    } else setFieldError(body, "prof-specialty", "");
    if (summaryText.length < 20) {
      setFieldError(body, "prof-summary", "Write at least a short summary (20 characters).");
      valid = false;
    } else setFieldError(body, "prof-summary", "");
    if (!valid) return;

    saveAccount({
      ...getCurrentAccount(),
      discipline,
      title: professionalTitle,
      experienceYears: Number(experienceYears),
      prcLicense,
      specialization,
      summary: summaryText,
      setupStep: "credentials",
    });
    showToast("Professional details saved.", "success");
    navigate("credentials");
  });
  foot.appendChild(next);
  return section;
}

function label(text) {
  const node = document.createElement("p");
  node.className = "field-label";
  node.textContent = text;
  return node;
}

function textInput(id, fieldLabel, placeholder, value) {
  const wrap = document.createElement("div");
  wrap.className = "field";
  wrap.dataset.field = id;
  wrap.innerHTML = `
    <label class="field-label" for="${id}">${fieldLabel}</label>
    <div class="field-control">
      <input class="field-input" id="${id}" placeholder="${placeholder}" />
    </div>
    <p class="field-error" id="${id}-error"></p>
  `;
  wrap.querySelector("input").value = value || "";
  return wrap;
}

export function renderCredentials() {
  const { section, body, foot } = screenShell({
    kicker: "Step 2 of 4",
    title: "Credential upload",
    onBack: () => leave("professional"),
  });
  const account = requireAccount(body, foot);
  if (!account) return section;

  const intro = document.createElement("p");
  intro.className = "sheet-copy";
  intro.textContent = "Government ID and PRC license are required. Other files are optional.";
  body.appendChild(intro);
  const slots = {};
  UPLOADS.forEach((spec) => {
    const slot = uploadSlot(spec, account.credentials?.[spec.key] || null, (file) => {
      const latest = getCurrentAccount();
      saveAccount({
        ...latest,
        credentials: { ...(latest.credentials || {}), [spec.key]: file },
      });
    });
    slots[spec.key] = slot;
    body.appendChild(slot.element);
  });

  const next = createButton({ label: "Continue", variant: "primary" });
  next.addEventListener("click", () => {
    const latest = getCurrentAccount();
    const missing = UPLOADS.filter((spec) => spec.required && !latest.credentials?.[spec.key]);
    UPLOADS.forEach((spec) => slots[spec.key].setError(""));
    if (missing.length) {
      missing.forEach((spec) => slots[spec.key].setError("This file is required."));
      return;
    }
    saveAccount({ ...latest, setupStep: "portfolio" });
    showToast("Credentials attached.", "success");
    navigate("portfolio");
  });
  foot.appendChild(next);
  return section;
}

function uploadSlot(spec, existing, onChange) {
  const element = document.createElement("div");
  element.className = "upload";
  const input = document.createElement("input");
  input.type = "file";
  input.accept = spec.accept;
  input.hidden = true;
  let generation = 0;

  element.innerHTML = `
    <div class="upload-preview" data-preview>${icon("file")}</div>
    <div class="upload-copy">
      <strong></strong>
      <p data-hint></p>
      <p class="upload-meta" data-meta></p>
      <div class="progress" data-progress hidden><span class="progress-bar"></span></div>
      <p class="field-error" data-error></p>
    </div>
  `;
  element.querySelector("strong").textContent = spec.label;
  const hint = element.querySelector("[data-hint]");
  const meta = element.querySelector("[data-meta]");
  const preview = element.querySelector("[data-preview]");
  const progress = element.querySelector("[data-progress]");
  const bar = progress.querySelector(".progress-bar");
  hint.textContent = spec.hint;

  const actions = document.createElement("div");
  actions.className = "upload-actions";
  const pick = document.createElement("button");
  pick.type = "button";
  pick.className = "text-btn";
  pick.textContent = existing ? "Replace" : "Choose file";
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "text-btn text-danger";
  remove.textContent = "Remove";
  remove.hidden = !existing;
  actions.append(pick, remove);
  element.append(actions, input);

  function paint(file) {
    hint.textContent = file ? fileStatus(file) : spec.hint;
    meta.textContent = file ? `${extension(file.name)} · ${formatSize(file.size)}` : "";
    remove.hidden = !file;
    pick.textContent = file ? "Replace" : "Choose file";
    if (file?.preview) {
      preview.innerHTML = "";
      const image = document.createElement("img");
      image.alt = "";
      image.src = file.preview;
      preview.appendChild(image);
    } else {
      preview.innerHTML = icon(file ? "file" : "file");
    }
  }

  function begin(file) {
    const token = ++generation;
    progress.hidden = false;
    bar.style.width = "35%";
    readStoredFile(file).then((stored) => {
      if (token !== generation) return;
      bar.style.width = "100%";
      progress.hidden = true;
      paint(stored);
      onChange(stored);
      showToast(`${spec.label} uploaded.`, "success");
    });
  }

  pick.addEventListener("click", () => input.click());
  remove.addEventListener("click", () => {
    generation += 1;
    progress.hidden = true;
    paint(null);
    onChange(null);
  });
  input.addEventListener("change", () => {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      showToast("Choose a file under 8 MB.", "error");
      return;
    }
    paint({ name: file.name, type: file.type, size: file.size, preview: "" });
    begin(file);
  });

  paint(existing);
  return {
    element,
    setError(message) {
      element.querySelector("[data-error]").textContent = message || "";
    },
  };
}

function fileStatus(file) {
  return file.status === "uploaded" ? file.name : file.name;
}

function extension(name) {
  const part = String(name || "").split(".").pop();
  return (part || "FILE").toUpperCase();
}

function formatSize(size) {
  const bytes = Number(size) || 0;
  if (bytes < 1024) return "Under 1 KB";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function renderVerification() {
  const { section, body, foot } = screenShell({
    kicker: "Step 4 of 4",
    title: "Verification status",
    onBack: () => leave("home"),
  });
  const account = requireAccount(body, foot);
  if (!account) return section;
  const status = account.verification || "pending";
  const meta = account.verificationMeta || {};

  const hero = document.createElement("article");
  hero.className = `status-hero status-${status}`;
  hero.innerHTML = `
    <div class="row-between">
      <h2>Account review</h2>
      ${badge(status)}
    </div>
    <p data-lead></p>
  `;
  hero.querySelector("[data-lead]").textContent = leadFor(status);
  body.appendChild(hero);

  body.appendChild(tracker(status));

  const facts = document.createElement("article");
  facts.className = "card card-solid";
  facts.innerHTML = `
    <h2>Review record</h2>
    <dl class="facts"></dl>
  `;
  const list = facts.querySelector(".facts");
  addFact(list, "Submitted", formatWhen(meta.submittedAt));
  addFact(list, "Reviewed", formatWhen(meta.reviewedAt));
  addFact(list, "Remarks", meta.remarks || "No remarks yet.");
  if (status === "rejected") addFact(list, "Rejection reason", meta.rejectionReason || "See reviewer notes.");
  body.appendChild(facts);

  if (status === "rejected") {
    const resubmit = createButton({ label: "Resubmit credentials", variant: "primary" });
    resubmit.addEventListener("click", () => {
      const latest = getCurrentAccount();
      if (latest.id === "eng-001") {
        showToast("Create an account to submit credentials. The sample engineer stays licensed.", "info");
        return;
      }
      saveAccount({ ...latest, setupStep: "credentials", verification: "pending" });
      showToast("Update the rejected files, then submit again.", "info");
      navigate("credentials");
    });
    foot.appendChild(resubmit);
  } else if (status === "verified") {
    const enter = createButton({ label: "Enter portal", variant: "primary" });
    enter.addEventListener("click", () => {
      const latest = getCurrentAccount();
      if (latest.id !== "eng-001") saveAccount({ ...latest, setupStep: "done", verification: "verified" });
      navigate("home", {}, { replace: true });
    });
    foot.appendChild(enter);
  } else if (status === "suspended") {
    const note = document.createElement("p");
    note.className = "sheet-copy";
    note.textContent = "Suspended engineers cannot open assignments until EIS restores access.";
    foot.appendChild(note);
  }

  const preview = document.createElement("div");
  preview.className = "preview-states";
  preview.innerHTML = `<p class="kicker">Prototype review outcomes</p>`;
  const row = document.createElement("div");
  row.className = "choice-grid";
  ["pending", "review", "verified", "rejected", "suspended"].forEach((key) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `choice${key === status ? " is-on" : ""}`;
    button.textContent = labelFor(key);
    button.addEventListener("click", () => {
      setVerification(key);
      showToast(`Status set to ${labelFor(key)}.`, "info");
      navigate("verification", {}, { replace: true });
    });
    row.appendChild(button);
  });
  preview.appendChild(row);
  body.appendChild(preview);

  const signOutBtn = document.createElement("button");
  signOutBtn.type = "button";
  signOutBtn.className = "text-btn";
  signOutBtn.textContent = "Sign out";
  signOutBtn.addEventListener("click", () => {
    signOut();
    showToast("Signed out.", "info");
    navigate("login", {}, { replace: true });
  });
  foot.appendChild(signOutBtn);
  return section;
}

function leadFor(status) {
  if (status === "review") return "Submitted credentials are being evaluated.";
  if (status === "verified") return "The engineer has been approved.";
  if (status === "rejected") return "The submitted credentials were not approved.";
  if (status === "suspended") return "Access has been temporarily restricted.";
  return "Documents have been submitted and are waiting for review.";
}

function labelFor(status) {
  if (status === "review") return "Under review";
  if (status === "verified") return "Verified";
  if (status === "rejected") return "Rejected";
  if (status === "suspended") return "Suspended";
  return "Pending";
}

function tracker(status) {
  const wrap = document.createElement("ol");
  wrap.className = "tracker";
  const steps = ["Submitted", "Under review", "Decision"];
  const active = status === "pending" ? 0 : status === "review" ? 1 : 2;
  steps.forEach((step, index) => {
    const item = document.createElement("li");
    item.textContent = step;
    if (index < active) item.className = "is-done";
    if (index === active) item.className = status === "rejected" || status === "suspended" ? "is-stop" : "is-current";
    if (index === 2 && status === "verified") item.className = "is-done";
    wrap.appendChild(item);
  });
  return wrap;
}

function addFact(list, name, value) {
  const row = document.createElement("div");
  row.innerHTML = `<dt></dt><dd></dd>`;
  row.querySelector("dt").textContent = name;
  row.querySelector("dd").textContent = value;
  list.appendChild(row);
}

function formatWhen(value) {
  if (!value) return "Not yet";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not yet";
  return date.toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
}
