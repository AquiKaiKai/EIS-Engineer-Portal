import { ASSIGNED_PROJECTS, getMilestoneUpdates, listProgressReports, loadState, saveMilestoneUpdate, submitProgressReport } from "../data/mock-data.js";
import { createButton, openModal, showToast, textAreaField } from "./components.js";
import { icon } from "./icons.js";
import { back, navigate } from "./navigation.js";

function projectById(id) {
  return ASSIGNED_PROJECTS.find((project) => project.id === id);
}

function pageHeader(title, kicker = "Projects") {
  const header = document.createElement("header");
  header.className = "app-header project-header";
  header.innerHTML = `
    <button type="button" class="icon-btn icon-btn-solid" data-back aria-label="Back">${icon("chevron")}</button>
    <div class="app-header-copy"><p class="kicker">${kicker}</p><h1></h1></div>
  `;
  header.querySelector("h1").textContent = title;
  header.querySelector("[data-back]").addEventListener("click", () => back());
  return header;
}

export function renderProjects() {
  const section = document.createElement("section");
  section.className = "home projects-page";
  section.appendChild(pageHeader("Assigned projects"));

  const summary = document.createElement("div");
  summary.className = "project-summary";
  summary.innerHTML = `<strong>${ASSIGNED_PROJECTS.length}</strong><span>active assignments</span>`;
  section.appendChild(summary);

  const list = document.createElement("div");
  list.className = "stack";
  ASSIGNED_PROJECTS.forEach((project) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "card card-solid project-card";
    card.innerHTML = `
      <div class="row-between"><p class="kicker"></p><span class="project-status"></span></div>
      <h2></h2>
      <p data-location></p>
      <div class="project-progress"><span></span></div>
      <p class="project-progress-copy"></p>
    `;
    card.querySelector(".kicker").textContent = project.discipline;
    card.querySelector(".project-status").textContent = project.status;
    card.querySelector("h2").textContent = project.title;
    card.querySelector("[data-location]").textContent = `${project.location} · Due ${formatDate(project.due)}`;
    card.querySelector(".project-progress span").style.width = `${project.progress}%`;
    card.querySelector(".project-progress-copy").textContent = `${project.progress}% overall progress`;
    card.addEventListener("click", () => navigate("project", { id: project.id }));
    list.appendChild(card);
  });
  section.appendChild(list);
  return section;
}

export function renderProject({ id }) {
  const project = projectById(id);
  const section = document.createElement("section");
  section.className = "home project-detail";
  if (!project) {
    section.appendChild(pageHeader("Project unavailable"));
    section.innerHTML += "<p>The selected project could not be found.</p>";
    return section;
  }
  section.appendChild(pageHeader(project.title));

  const overview = document.createElement("div");
  overview.className = "card card-solid project-overview";
  overview.innerHTML = `
    <p class="kicker">${project.client}</p>
    <p>${project.description}</p>
    <div class="project-meta"><span>${project.location}</span><span>Due ${formatDate(project.due)}</span></div>
  `;
  section.appendChild(overview);

  const lead = document.createElement("div");
  lead.className = "row-between";
  lead.innerHTML = '<h2 class="section-title">Milestones</h2>';
  const reportBtn = document.createElement("button");
  reportBtn.type = "button";
  reportBtn.className = "text-btn";
  reportBtn.textContent = "Progress reports";
  reportBtn.addEventListener("click", () => navigate("project-report", { id: project.id }));
  lead.appendChild(reportBtn);
  section.appendChild(lead);

  const updates = getMilestoneUpdates(project.id);
  const milestones = document.createElement("div");
  milestones.className = "stack";
  project.milestones.forEach((milestone) => {
    const update = updates[milestone.id];
    const progress = update?.progress ?? milestone.progress;
    const status = update?.status || milestone.status;
    const card = document.createElement("article");
    card.className = "card card-solid milestone-card";
    card.innerHTML = `
      <div class="row-between"><h3></h3><span class="milestone-status"></span></div>
      <p>Due ${formatDate(milestone.due)}</p>
      <div class="project-progress"><span></span></div>
      <p class="project-progress-copy"></p>
    `;
    card.querySelector("h3").textContent = milestone.name;
    card.querySelector(".milestone-status").textContent = status;
    card.querySelector(".project-progress span").style.width = `${progress}%`;
    card.querySelector(".project-progress-copy").textContent = `${progress}% complete`;
    if (status !== "Complete") {
      const updateButton = createButton({ label: "Update", variant: "secondary" });
      updateButton.addEventListener("click", () => openMilestoneUpdate(project, milestone, progress));
      card.appendChild(updateButton);
    }
    milestones.appendChild(card);
  });
  section.appendChild(milestones);
  return section;
}

function openMilestoneUpdate(project, milestone, currentProgress) {
  const form = document.createElement("form");
  form.className = "project-update-form";
  form.innerHTML = `
    <label for="milestone-progress">Progress (%)</label>
    <input id="milestone-progress" name="progress" type="number" min="0" max="100" value="${currentProgress}" required />
  `;
  openModal({
    title: `Update ${milestone.name}`,
    text: "Set the milestone progress reported to EIS.",
    body: form,
    actions: [
      {
        label: "Save update",
        onClick: () => {
          const progress = Number(form.querySelector("#milestone-progress").value);
          if (!Number.isFinite(progress) || progress < 0 || progress > 100) {
            showToast("Enter a progress value from 0 to 100.", "error");
            return;
          }
          saveMilestoneUpdate(project.id, milestone.id, {
            progress,
            status: progress >= 100 ? "Complete" : "In progress",
            updatedAt: new Date().toISOString(),
          });
          showToast("Milestone updated.", "success");
          navigate("project", { id: project.id }, { replace: true });
        },
      },
    ],
  });
}

export function renderProjectReport({ id }) {
  const project = projectById(id);
  const section = document.createElement("section");
  section.className = "home progress-report";
  if (!project) {
    section.appendChild(pageHeader("Report unavailable"));
    return section;
  }
  section.appendChild(pageHeader("Progress report", project.title));

  const form = document.createElement("form");
  form.className = "progress-report-form";
  form.innerHTML = `
    <label for="report-period">Reporting period</label>
    <input id="report-period" name="period" type="text" placeholder="e.g. 1–31 December 2026" required />
  `;
  form.appendChild(textAreaField({ id: "report-summary", label: "Work completed", placeholder: "Summarize completed work for this period." }));
  form.appendChild(textAreaField({ id: "report-next", label: "Work planned", placeholder: "Describe upcoming work and key activities." }));
  form.appendChild(textAreaField({ id: "report-issues", label: "Issues or risks", placeholder: "Optional risks, blockers, or assistance needed.", value: "None." }));
  const submit = createButton({ label: "Submit report", variant: "primary" });
  submit.type = "submit";
  form.appendChild(submit);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const period = form.querySelector("#report-period").value.trim();
    const summary = form.querySelector("#report-summary").value.trim();
    const next = form.querySelector("#report-next").value.trim();
    const issues = form.querySelector("#report-issues").value.trim();
    if (period.length < 3 || summary.length < 10 || next.length < 10) {
      showToast("Complete the period and both work summaries.", "error");
      return;
    }
    const engineerId = loadState().session?.engineerId;
    submitProgressReport({ engineerId, projectId: project.id, period, summary, next, issues });
    showToast("Progress report submitted.", "success");
    navigate("project", { id: project.id }, { replace: true });
  });
  section.appendChild(form);

  const session = loadState().session;
  const reports = listProgressReports(session?.engineerId, project.id);
  if (reports.length) {
    const history = document.createElement("div");
    history.className = "stack";
    history.innerHTML = '<h2 class="section-title">Submitted reports</h2>';
    [...reports].reverse().forEach((report) => {
      const card = document.createElement("article");
      card.className = "card card-solid report-card";
      card.innerHTML = `<div class="row-between"><h3></h3><span class="project-status"></span></div><p></p>`;
      card.querySelector("h3").textContent = report.period;
      card.querySelector(".project-status").textContent = report.status;
      card.querySelector("p").textContent = report.summary;
      history.appendChild(card);
    });
    section.appendChild(history);
  }
  return section;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${value}T00:00:00Z`));
}
