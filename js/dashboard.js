import { getCurrentAccount, listApplications, loadState, signOut } from "../data/mock-data.js";
import { bandLabel, peso, rankJobs } from "../data/matching.js";
import { badge, createButton, initials, openConfirm, showToast } from "./components.js";
import { icon } from "./icons.js";
import { navigate } from "./navigation.js";

const STATUS_COPY = {
  pending: "Documents have been submitted and are waiting for review.",
  review: "Submitted credentials are being evaluated.",
  verified: "Professional credentials are approved.",
  rejected: "The submitted credentials were not approved.",
  suspended: "Access has been temporarily restricted.",
};

export function renderDashboard() {
  const session = loadState().session;
  const section = document.createElement("section");
  section.className = "home";

  if (!session) {
    section.innerHTML = `<div class="home-lead"><h1>Session ended</h1><p>Sign in again to continue.</p></div>`;
    const back = createButton({ label: "Back to sign in", variant: "primary" });
    back.addEventListener("click", () => navigate("login", {}, { replace: true }));
    section.appendChild(back);
    return section;
  }

  const account = getCurrentAccount() || session;
  const ranked = rankJobs(account);
  const strong = ranked.filter((item) => item.match.band === "strong");
  const applications = listApplications(account.id || session.engineerId);

  const header = document.createElement("header");
  header.className = "app-header";
  header.innerHTML = `
    <div class="avatar" aria-hidden="true"></div>
    <div class="app-header-copy">
      <p class="kicker">Welcome back</p>
      <h1></h1>
    </div>
    <button type="button" class="icon-btn icon-btn-solid" id="bell" aria-label="Notifications">${icon("bell")}</button>
  `;
  header.querySelector(".avatar").textContent = initials(session.fullName);
  header.querySelector("h1").textContent = session.fullName;
  section.appendChild(header);

  const status = account.verification || session.verification || "pending";
  const banner = document.createElement("button");
  banner.type = "button";
  banner.className = `verify-banner status-${status}`;
  banner.innerHTML = `<div><h2>Verification</h2><p></p></div>${badge(status)}`;
  banner.querySelector("p").textContent = STATUS_COPY[status] || STATUS_COPY.pending;
  banner.addEventListener("click", () => {
    if (session.setupStep && session.setupStep !== "done") navigate(session.setupStep);
    else navigate("verification");
  });
  section.appendChild(banner);

  const stats = document.createElement("div");
  stats.className = "stat-row";
  stats.append(
    statButton(String(strong.length), "Strong matches", () => navigate("jobs", { filter: "strong" })),
    statButton(String(applications.length), "Interests", () => navigate("applications")),
    statButton(String(ranked.length), "Open briefs", () => navigate("jobs", { reset: true })),
  );
  section.appendChild(stats);

  const lead = document.createElement("div");
  lead.className = "row-between";
  lead.innerHTML = `<h2 class="section-title">Best matches</h2>`;
  const seeAll = document.createElement("button");
  seeAll.type = "button";
  seeAll.className = "text-btn";
  seeAll.textContent = "See all";
  seeAll.addEventListener("click", () => navigate("jobs", { reset: true }));
  lead.appendChild(seeAll);
  section.appendChild(lead);

  const list = document.createElement("div");
  list.className = "stack";
  ranked.slice(0, 3).forEach((item) => list.appendChild(jobCard(item, () => navigate("job", { id: item.job.id }))));
  section.appendChild(list);

  if (status !== "verified") {
    const note = document.createElement("p");
    note.className = "sheet-copy";
    note.textContent = "You can review matches now. EIS accepts interest only from verified engineers.";
    section.appendChild(note);
  }

  const signOutBtn = document.createElement("button");
  signOutBtn.type = "button";
  signOutBtn.className = "text-btn";
  signOutBtn.textContent = "Sign out";
  signOutBtn.addEventListener("click", () => {
    openConfirm({
      title: "Sign out?",
      text: "You will need to sign in again to open the engineer workspace on this device.",
      confirmLabel: "Sign out",
      cancelLabel: "Stay signed in",
      onConfirm: () => {
        signOut();
        showToast("Signed out.", "info");
        navigate("login", {}, { replace: true });
      },
    });
  });
  section.appendChild(signOutBtn);
  header.querySelector("#bell").addEventListener("click", () => {
    showToast("Notifications open in a later phase.", "info");
  });
  return section;
}

function statButton(value, label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "stat";
  button.innerHTML = `<strong></strong><span></span>`;
  button.querySelector("strong").textContent = value;
  button.querySelector("span").textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

export function jobCard(item, onClick) {
  const { job, match } = item;
  const card = document.createElement("button");
  card.type = "button";
  card.className = "card card-solid job-card";
  card.innerHTML = `
    <div class="row-between">
      <p class="kicker"></p>
      <span class="score score-${match.band}"></span>
    </div>
    <h2></h2>
    <p data-meta></p>
    <p data-why></p>
  `;
  card.querySelector(".kicker").textContent = `${job.discipline.replace(" Engineering", "")} · ${job.city}`;
  card.querySelector(".score").textContent = String(match.score);
  card.querySelector("h2").textContent = job.title;
  card.querySelector("[data-meta]").textContent = `${peso(job.fee)} · ${job.duration}`;
  card.querySelector("[data-why]").textContent = `${bandLabel(match.band)}. ${match.headline}`;
  card.addEventListener("click", onClick);
  return card;
}
