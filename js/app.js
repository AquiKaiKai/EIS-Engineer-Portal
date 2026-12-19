import { loadState } from "../data/mock-data.js";
import { renderLogin } from "./authentication.js";
import { renderDashboard } from "./dashboard.js";
import { renderApplications, renderApply, renderJob, renderJobs } from "./jobs.js";
import { defineScreen, navigate, resetNavigation, setScreenTimer } from "./navigation.js";
import { renderOnboarding } from "./onboarding.js";
import { renderPortfolio } from "./portfolio.js";
import { renderProject, renderProjectReport, renderProjects } from "./projects.js";
import { renderOtp, renderRegister } from "./registration.js";
import { renderCredentials, renderProfessional, renderVerification } from "./verification.js";

export function startApp(host) {
  if (host.querySelector("#screen-root")) return;
  resetNavigation();
  host.replaceChildren();

  const stage = document.createElement("div");
  stage.className = "stage";
  const device = document.createElement("div");
  device.className = "device";
  device.innerHTML = `
    <div id="screen-root"></div>
    <div id="toast-root" aria-live="polite"></div>
    <nav id="bottom-nav" hidden aria-label="Primary"></nav>
    <div id="modal-root"></div>
  `;
  stage.appendChild(device);
  host.appendChild(stage);

  defineScreen("splash", { render: renderSplash });
  defineScreen("onboarding", { render: renderOnboarding });
  defineScreen("login", { render: renderLogin });
  defineScreen("register", { render: renderRegister });
  defineScreen("otp", { render: renderOtp });
  defineScreen("professional", { render: renderProfessional });
  defineScreen("credentials", { render: renderCredentials });
  defineScreen("portfolio", { render: renderPortfolio });
  defineScreen("verification", { render: renderVerification });
  defineScreen("home", { nav: "dashboard", render: renderDashboard });
  defineScreen("jobs", { nav: "jobs", render: renderJobs });
  defineScreen("job", { nav: "jobs", render: renderJob });
  defineScreen("apply", { nav: "jobs", render: renderApply });
  defineScreen("applications", { nav: "dashboard", render: renderApplications });
  defineScreen("projects", { nav: "projects", render: renderProjects });
  defineScreen("project", { nav: "projects", render: renderProject });
  defineScreen("project-report", { nav: "projects", render: renderProjectReport });

  const session = loadState().session;
  if (session?.setupStep && session.setupStep !== "done" && session.setupStep !== "otp") {
    navigate(session.setupStep);
    return;
  }
  navigate(session ? "home" : "splash");
}

function destinationAfterSplash() {
  const state = loadState();
  if (state.pendingOtp) return "otp";
  if (!state.onboardingSeen) return "onboarding";
  return "login";
}

function renderSplash() {
  const section = document.createElement("section");
  section.className = "splash";
  section.innerHTML = `
    <div class="splash-media" aria-hidden="true"></div>
    <div class="splash-shade" aria-hidden="true"></div>
    <button class="skip-btn" type="button" data-skip>Skip</button>
    <div class="splash-center">
      <img class="logo-mark" src="./assets/images/logo.svg" alt="EIS" />
      <h1>EIS</h1>
      <p class="brand-sub">Industries & Construction</p>
      <span class="accent-rule" aria-hidden="true"></span>
      <p class="portal-label">Engineer Portal</p>
    </div>
    <div class="splash-foot">
      <p class="tagline">Building More Than Structures, Creating Lasting Solutions.</p>
      <div class="loader" role="progressbar" aria-label="Loading engineer portal" aria-valuemin="0" aria-valuemax="100">
        <span class="loader-bar"></span>
      </div>
      <p class="sr-only">EIS Industries & Construction Corporation</p>
    </div>
  `;
  const go = () => navigate(destinationAfterSplash(), {}, { replace: true });
  section.querySelector("[data-skip]").addEventListener("click", go);
  setScreenTimer(go, 2600);
  return section;
}

