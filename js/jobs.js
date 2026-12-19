import { findApplication, getCurrentAccount, listApplications, submitInterest, withdrawInterest } from "../data/mock-data.js";
import { JOBS, bandLabel, matchJob, peso, rankJobs } from "../data/matching.js";
import {
  closeModal,
  createButton,
  openConfirm,
  openModal,
  screenShell,
  setFieldError,
  showToast,
  textAreaField,
} from "./components.js";
import { icon } from "./icons.js";
import { back, navigate } from "./navigation.js";
import { jobCard } from "./dashboard.js";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "strong", label: "Strong" },
  { id: "possible", label: "Possible" },
  { id: "discipline", label: "My discipline" },
];

let filters = { query: "", band: "all" };

function leave(fallback, params) {
  if (!back()) navigate(fallback, params || {}, { replace: true });
}

function accountOrLogin(section) {
  const account = getCurrentAccount();
  if (account) return account;
  const button = createButton({ label: "Back to sign in", variant: "primary" });
  button.addEventListener("click", () => navigate("login", {}, { replace: true }));
  section.appendChild(button);
  return null;
}

export function renderJobs(params = {}) {
  if (params.reset) filters = { query: "", band: "all" };
  if (params.filter) filters.band = params.filter;

  const section = document.createElement("section");
  section.className = "home";
  const account = accountOrLogin(section);
  if (!account) return section;

  const header = document.createElement("div");
  header.className = "row-between";
  header.innerHTML = `<div><p class="kicker">Open briefs</p><h1 class="section-title">Jobs</h1></div>`;
  const how = document.createElement("button");
  how.type = "button";
  how.className = "text-btn";
  how.textContent = "How matching works";
  how.addEventListener("click", () => {
    openModal({
      title: "How matching works",
      text: "Each brief is scored out of 100. Discipline is 40 points, or less when the license is only related. Experience is 25 and scales down if you are short of the minimum. Specialty is 20 from words on your summary, specialization, and portfolio. Location is 15 when the region is in your service area, or when the brief is nationwide. 75 and above is a strong match. 50 to 74 is possible. Below 50 is low.",
      actions: [{ label: "Close", variant: "primary", onClick: () => closeModal() }],
    });
  });
  header.appendChild(how);
  section.appendChild(header);

  const search = document.createElement("label");
  search.className = "search";
  search.innerHTML = `${icon("search")}<input type="search" placeholder="Search title, city, or discipline" aria-label="Search jobs" />`;
  const input = search.querySelector("input");
  input.value = filters.query;
  input.addEventListener("input", () => {
    filters.query = input.value;
    paint();
  });
  section.appendChild(search);

  const chips = document.createElement("div");
  chips.className = "filter-row";
  FILTERS.forEach((filter) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `choice${filters.band === filter.id ? " is-on" : ""}`;
    button.textContent = filter.label;
    button.addEventListener("click", () => {
      filters.band = filter.id;
      paint();
    });
    chips.appendChild(button);
  });
  section.appendChild(chips);

  const list = document.createElement("div");
  list.className = "stack";
  section.appendChild(list);

  function paint() {
    chips.querySelectorAll(".choice").forEach((button, index) => {
      button.classList.toggle("is-on", FILTERS[index].id === filters.band);
    });
    const query = filters.query.trim().toLowerCase();
    const ranked = rankJobs(account).filter((item) => {
      if (filters.band === "strong" || filters.band === "possible") return item.match.band === filters.band;
      if (filters.band === "discipline") return item.job.discipline === account.discipline;
      return true;
    }).filter((item) => {
      if (!query) return true;
      const blob = `${item.job.title} ${item.job.city} ${item.job.discipline} ${item.job.category}`.toLowerCase();
      return blob.includes(query);
    });
    list.replaceChildren();
    if (!ranked.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.innerHTML = `<h2>No briefs in this view</h2><p>Clear the search or switch the filter.</p>`;
      list.appendChild(empty);
      return;
    }
    ranked.forEach((item) => {
      list.appendChild(jobCard(item, () => navigate("job", { id: item.job.id })));
    });
  }
  paint();
  return section;
}

export function renderJob(params = {}) {
  const { section, body, foot } = screenShell({
    kicker: "Job brief",
    title: "Opportunity",
    onBack: () => leave("jobs"),
  });
  const account = getCurrentAccount();
  if (!account) {
    accountOrLogin(section);
    return section;
  }
  const job = JOBS.find((item) => item.id === params.id);
  if (!job) {
    body.textContent = "That brief is no longer listed.";
    return section;
  }
  const match = matchJob(account, job);
  section.querySelector("h1").textContent = job.title;

  const hero = document.createElement("article");
  hero.className = "card card-solid";
  hero.innerHTML = `
    <div class="row-between">
      <p class="kicker"></p>
      <span class="score score-${match.band}"></span>
    </div>
    <p data-band></p>
    <p data-meta></p>
  `;
  hero.querySelector(".kicker").textContent = job.client;
  hero.querySelector(".score").textContent = String(match.score);
  hero.querySelector("[data-band]").textContent = bandLabel(match.band);
  hero.querySelector("[data-meta]").textContent = `${job.city} · ${job.region} · ${peso(job.fee)} · ${job.duration}`;
  body.appendChild(hero);

  const about = document.createElement("article");
  about.className = "card card-solid";
  about.innerHTML = `<h2>Scope</h2><p></p><ul class="scope"></ul>`;
  about.querySelector("p").textContent = job.summary;
  const scope = about.querySelector(".scope");
  job.scope.forEach((line) => {
    const item = document.createElement("li");
    item.textContent = line;
    scope.appendChild(item);
  });
  body.appendChild(about);

  const breakdown = document.createElement("article");
  breakdown.className = "card card-solid";
  breakdown.innerHTML = `<h2>Why this score</h2>`;
  match.factors.forEach((factor) => {
    const row = document.createElement("div");
    row.className = "factor";
    row.innerHTML = `<div class="row-between"><strong></strong><span></span></div><p></p><div class="meter"><span></span></div>`;
    row.querySelector("strong").textContent = factor.label;
    row.querySelector("span").textContent = `${factor.points} / ${factor.max}`;
    row.querySelector("p").textContent = factor.note;
    row.querySelector(".meter span").style.width = `${Math.round((factor.points / factor.max) * 100)}%`;
    breakdown.appendChild(row);
  });
  body.appendChild(breakdown);

  const existing = findApplication(account.id, job.id);
  if (existing) {
    const sent = createButton({ label: "View your interest", variant: "primary" });
    sent.addEventListener("click", () => navigate("applications"));
    foot.appendChild(sent);
  } else if (account.verification !== "verified") {
    const blocked = createButton({ label: "Verification required", variant: "primary" });
    blocked.addEventListener("click", () => navigate("verification"));
    foot.appendChild(blocked);
    const note = document.createElement("p");
    note.className = "sheet-copy";
    note.textContent = blockReason(account.verification);
    foot.appendChild(note);
  } else {
    const apply = createButton({ label: "Express interest", variant: "primary" });
    apply.addEventListener("click", () => navigate("apply", { id: job.id }));
    foot.appendChild(apply);
  }
  return section;
}

function blockReason(status) {
  if (status === "suspended") return "Suspended engineers cannot express interest.";
  if (status === "rejected") return "Resubmit credentials before expressing interest.";
  return "EIS accepts interest only after the license is verified.";
}

export function renderApply(params = {}) {
  const { section, body, foot } = screenShell({
    kicker: "Express interest",
    title: "Tell EIS why you fit",
    onBack: () => leave("job", { id: params.id }),
  });
  const account = getCurrentAccount();
  if (!account) {
    accountOrLogin(section);
    return section;
  }
  const job = JOBS.find((item) => item.id === params.id);
  if (!job) {
    body.textContent = "That brief is no longer listed.";
    return section;
  }
  if (account.verification !== "verified") {
    body.textContent = blockReason(account.verification);
    const button = createButton({ label: "View verification", variant: "primary" });
    button.addEventListener("click", () => navigate("verification"));
    foot.appendChild(button);
    return section;
  }
  const match = matchJob(account, job);
  const intro = document.createElement("p");
  intro.className = "sheet-copy";
  intro.textContent = `${job.title} · ${bandLabel(match.band)} ${match.score}. This note is stored on this device only.`;
  const note = textAreaField({
    id: "interest-note",
    label: "Note to the project lead",
    placeholder: "Name the similar work you have delivered.",
  });
  body.append(intro, note);
  const send = createButton({ label: "Submit interest", variant: "primary" });
  send.addEventListener("click", () => {
    const text = body.querySelector("#interest-note").value.trim();
    if (text.length < 12) {
      setFieldError(body, "interest-note", "Write at least a short note (12 characters).");
      return;
    }
    setFieldError(body, "interest-note", "");
    submitInterest({ engineerId: account.id, jobId: job.id, note: text });
    showToast("Interest submitted.", "success");
    navigate("applications", {}, { replace: true });
  });
  foot.appendChild(send);
  return section;
}

const APP_LABEL = {
  submitted: "Submitted",
  review: "Under review",
  shortlisted: "Shortlisted",
  declined: "Not selected",
};

export function renderApplications() {
  const { section, body, foot } = screenShell({
    kicker: "Your interests",
    title: "Applications",
    onBack: () => leave("home"),
  });
  const account = getCurrentAccount();
  if (!account) {
    accountOrLogin(section);
    return section;
  }
  const records = listApplications(account.id);
  if (!records.length) {
    body.innerHTML = `<div class="empty-state"><h2>No interests yet</h2><p>Express interest in a strong match and it will be listed here.</p></div>`;
  } else {
    records
      .slice()
      .reverse()
      .forEach((record) => {
        const job = JOBS.find((item) => item.id === record.jobId);
        const card = document.createElement("article");
        card.className = "card card-solid";
        card.innerHTML = `<h2></h2><p data-meta></p><p data-note></p>`;
        card.querySelector("h2").textContent = job?.title || "Brief removed";
        card.querySelector("[data-meta]").textContent = `${APP_LABEL[record.status] || "Submitted"} · ${formatWhen(record.submittedAt)}`;
        card.querySelector("[data-note]").textContent = record.note;
        const row = document.createElement("div");
        row.className = "row-between";
        if (job) {
          const open = document.createElement("button");
          open.type = "button";
          open.className = "text-btn";
          open.textContent = "Open brief";
          open.addEventListener("click", () => navigate("job", { id: job.id }));
          row.appendChild(open);
        }
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "text-btn text-danger";
        remove.textContent = "Withdraw";
        remove.addEventListener("click", () => {
          openConfirm({
            title: "Withdraw interest?",
            text: "The project lead will no longer see this note.",
            confirmLabel: "Withdraw",
            onConfirm: () => {
              withdrawInterest(record.id);
              closeModal();
              showToast("Interest withdrawn.", "info");
              navigate("applications", {}, { replace: true });
            },
          });
        });
        row.appendChild(remove);
        card.appendChild(row);
        body.appendChild(card);
      });
  }
  const browse = createButton({ label: "Browse jobs", variant: "secondary" });
  browse.addEventListener("click", () => navigate("jobs", { reset: true }));
  foot.appendChild(browse);
  return section;
}

function formatWhen(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Just now";
  return date.toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
}
