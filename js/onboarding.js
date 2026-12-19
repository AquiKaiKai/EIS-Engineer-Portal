import { markOnboardingSeen } from "../data/mock-data.js";
import { createButton } from "./components.js";
import { navigate } from "./navigation.js";

const SLIDES = [
  {
    kicker: "Welcome",
    title: "Welcome to EIS Engineer Portal",
    text: "Register your practice, submit credentials, and work with EIS Industries & Construction from one engineer account.",
    photo: "hero",
  },
  {
    kicker: "Opportunities",
    title: "Discover engineering opportunities",
    text: "Find open projects across the Philippines, filter by discipline and location, and express interest in work that fits your license.",
    photo: "skyline",
  },
  {
    kicker: "Delivery",
    title: "Manage your projects",
    text: "Accept assignments, update milestones, file progress reports, and submit completed work for review.",
    photo: "hero",
  },
];

export function renderOnboarding() {
  const section = document.createElement("section");
  section.className = "intro";
  let index = 0;

  section.innerHTML = `
    <div class="intro-media" aria-hidden="true"></div>
    <div class="intro-shade" aria-hidden="true"></div>
    <button class="skip-btn" type="button" data-skip>Skip</button>
    <div class="intro-panel glass">
      <p class="kicker" data-kicker></p>
      <h1 data-title></h1>
      <p class="intro-copy" data-copy></p>
      <div class="dots" role="tablist" aria-label="Onboarding slides"></div>
      <div data-next></div>
    </div>
  `;

  const dots = section.querySelector(".dots");
  SLIDES.forEach((slide, slideIndex) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "dot";
    dot.setAttribute("aria-label", slide.title);
    dot.addEventListener("click", () => show(slideIndex));
    dots.appendChild(dot);
  });

  const next = createButton({ label: "Next", variant: "primary" });
  section.querySelector("[data-next]").appendChild(next);

  function finish() {
    markOnboardingSeen();
    navigate("login", {}, { replace: true });
  }

  function show(nextIndex) {
    index = nextIndex;
    const slide = SLIDES[index];
    section.querySelector("[data-kicker]").textContent = slide.kicker;
    section.querySelector("[data-title]").textContent = slide.title;
    section.querySelector("[data-copy]").textContent = slide.text;
    section.dataset.photo = slide.photo;
    dots.querySelectorAll(".dot").forEach((dot, dotIndex) => {
      dot.classList.toggle("is-on", dotIndex === index);
      dot.setAttribute("aria-selected", dotIndex === index ? "true" : "false");
    });
    next.querySelector(".btn-label").textContent = index === SLIDES.length - 1 ? "Get started" : "Next";
  }

  next.addEventListener("click", () => {
    if (index === SLIDES.length - 1) finish();
    else show(index + 1);
  });
  section.querySelector("[data-skip]").addEventListener("click", finish);
  show(0);
  return section;
}
