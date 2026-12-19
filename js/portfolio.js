import { PROJECT_CATEGORIES, getCurrentAccount, saveAccount } from "../data/mock-data.js";
import {
  closeModal,
  createButton,
  emptyState,
  fieldGroup,
  openConfirm,
  openModal,
  readStoredFile,
  screenShell,
  selectField,
  setButtonLoading,
  setFieldError,
  showToast,
  textAreaField,
} from "./components.js";
import { icon } from "./icons.js";
import { back, navigate } from "./navigation.js";

function leave(fallback) {
  if (!back()) navigate(fallback, {}, { replace: true });
}

export function renderPortfolio() {
  const { section, body, foot } = screenShell({
    kicker: "Step 3 of 4",
    title: "Portfolio setup",
    onBack: () => leave("credentials"),
  });
  const account = getCurrentAccount();
  if (!account) {
    const button = createButton({ label: "Back to sign in", variant: "primary" });
    button.addEventListener("click", () => navigate("login", {}, { replace: true }));
    foot.appendChild(button);
    return section;
  }

  const intro = document.createElement("p");
  intro.className = "sheet-copy";
  intro.textContent = "Add completed work EIS reviewers can open with your license.";
  body.appendChild(intro);

  const list = document.createElement("div");
  list.className = "stack";
  const projects = account.portfolio || [];
  if (!projects.length) {
    list.appendChild(
      emptyState({
        title: "No projects yet",
        text: "Add a commercial, infrastructure, or assessment project you have completed.",
        actionLabel: "Add project",
        onAction: () => editProject(null),
      }),
    );
  } else {
    projects.forEach((project) => list.appendChild(projectCard(project)));
  }
  body.appendChild(list);

  if (projects.length) {
    const add = createButton({ label: "Add project", variant: "secondary" });
    add.addEventListener("click", () => editProject(null));
    foot.appendChild(add);
  }

  const submit = createButton({
    label: projects.length ? "Submit for verification" : "Submit without projects",
    variant: "primary",
  });
  submit.addEventListener("click", () => {
    const latest = getCurrentAccount();
    const send = () => {
      saveAccount({
        ...latest,
        setupStep: "verification",
        verification: "pending",
        verificationMeta: {
          submittedAt: new Date().toISOString(),
          reviewedAt: "",
          remarks: "Documents have been submitted and are waiting for review.",
          rejectionReason: "",
        },
      });
      showToast("Submitted for verification.", "success");
      navigate("verification");
    };
    if ((latest.portfolio || []).length) {
      send();
      return;
    }
    openConfirm({
      title: "Submit without projects?",
      text: "Reviewers can still assess your license, but a portfolio strengthens the application.",
      confirmLabel: "Submit anyway",
      cancelLabel: "Keep editing",
      onConfirm: () => {
        closeModal();
        send();
      },
    });
  });
  foot.appendChild(submit);
  return section;
}

function projectCard(project) {
  const card = document.createElement("article");
  card.className = "card card-solid";
  card.innerHTML = `<h2></h2><p data-meta></p><p data-copy></p><div class="thumbs"></div>`;
  card.querySelector("h2").textContent = project.title;
  card.querySelector("[data-meta]").textContent = `${project.location} · ${project.year} · ${project.category}`;
  card.querySelector("[data-copy]").textContent = project.description;
  const thumbs = card.querySelector(".thumbs");
  (project.photos || []).forEach((photo) => {
    if (!photo.preview) return;
    const image = document.createElement("img");
    image.alt = photo.name || "";
    image.src = photo.preview;
    thumbs.appendChild(image);
  });
  if ((project.documents || []).length) {
    const docs = document.createElement("p");
    docs.className = "upload-meta";
    docs.textContent = `${project.documents.length} supporting file${project.documents.length === 1 ? "" : "s"}`;
    card.appendChild(docs);
  }
  const row = document.createElement("div");
  row.className = "row-between";
  const edit = document.createElement("button");
  edit.type = "button";
  edit.className = "text-btn";
  edit.textContent = "Edit";
  edit.addEventListener("click", () => editProject(project));
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "text-btn text-danger";
  remove.textContent = "Remove";
  remove.addEventListener("click", () => {
    openConfirm({
      title: "Remove project?",
      text: `${project.title} will leave your portfolio.`,
      confirmLabel: "Remove",
      onConfirm: () => {
        const latest = getCurrentAccount();
        saveAccount({
          ...latest,
          portfolio: (latest.portfolio || []).filter((item) => item.id !== project.id),
        });
        closeModal();
        showToast("Project removed.", "info");
        navigate("portfolio", {}, { replace: true });
      },
    });
  });
  row.append(edit, remove);
  card.appendChild(row);
  return card;
}

function editProject(existing) {
  const form = document.createElement("form");
  form.className = "stack";
  form.noValidate = true;
  const title = fieldGroup({
    id: "port-title",
    label: "Project title",
    iconName: "building",
    placeholder: "Commercial building development",
  });
  const location = fieldGroup({
    id: "port-location",
    label: "Project location",
    iconName: "building",
    placeholder: "Quezon City",
  });
  const year = selectField({
    id: "port-year",
    label: "Completion year",
    value: existing?.year || "",
    options: [
      { value: "", label: "Select year" },
      ...Array.from({ length: 30 }, (_, index) => {
        const value = String(new Date().getFullYear() - index);
        return { value, label: value };
      }),
    ],
  });
  const category = selectField({
    id: "port-category",
    label: "Project category",
    value: existing?.category || "",
    options: [{ value: "", label: "Select category" }, ...PROJECT_CATEGORIES.map((value) => ({ value, label: value }))],
  });
  const description = textAreaField({
    id: "port-description",
    label: "Project description",
    placeholder: "Scope, your role, and the outcome.",
    value: existing?.description || "",
  });
  const photos = filePicker("Project photographs", "image/*", existing?.photos || []);
  const documents = filePicker("Supporting documents", ".pdf,image/*", existing?.documents || []);
  form.append(title, location, year, category, description, photos.element, documents.element);
  if (existing) {
    title.querySelector("input").value = existing.title;
    location.querySelector("input").value = existing.location;
  }

  openModal({
    title: existing ? "Edit project" : "Add project",
    body: form,
    actions: [
      {
        label: existing ? "Save project" : "Add project",
        variant: "primary",
        onClick: (button) => save(button),
      },
      { label: "Cancel", variant: "secondary", onClick: () => closeModal() },
    ],
  });

  function save(button) {
    const projectTitle = form.querySelector("#port-title").value.trim();
    const projectLocation = form.querySelector("#port-location").value.trim();
    const projectYear = form.querySelector("#port-year").value;
    const projectCategory = form.querySelector("#port-category").value;
    const projectDescription = form.querySelector("#port-description").value.trim();
    let valid = true;
    if (projectTitle.length < 3) {
      setFieldError(form, "port-title", "Enter a project title.");
      valid = false;
    } else setFieldError(form, "port-title", "");
    if (projectLocation.length < 2) {
      setFieldError(form, "port-location", "Enter the location.");
      valid = false;
    } else setFieldError(form, "port-location", "");
    if (!projectYear) {
      setFieldError(form, "port-year", "Select the completion year.");
      valid = false;
    } else setFieldError(form, "port-year", "");
    if (!projectCategory) {
      setFieldError(form, "port-category", "Select a category.");
      valid = false;
    } else setFieldError(form, "port-category", "");
    if (projectDescription.length < 12) {
      setFieldError(form, "port-description", "Describe the project briefly.");
      valid = false;
    } else setFieldError(form, "port-description", "");
    if (!valid) return;
    setButtonLoading(button, true, "Saving");
    const project = {
      id: existing?.id || `prj-${Date.now()}`,
      title: projectTitle,
      location: projectLocation,
      year: projectYear,
      category: projectCategory,
      description: projectDescription,
      photos: photos.files,
      documents: documents.files,
    };
    const latest = getCurrentAccount();
    const portfolio = existing
      ? (latest.portfolio || []).map((item) => (item.id === existing.id ? project : item))
      : [...(latest.portfolio || []), project];
    saveAccount({ ...latest, portfolio });
    closeModal();
    showToast(existing ? "Project updated." : "Project added.", "success");
    navigate("portfolio", {}, { replace: true });
  }
}

function filePicker(label, accept, initial) {
  const element = document.createElement("div");
  element.className = "field";
  element.innerHTML = `<p class="field-label"></p><div class="thumbs" data-thumbs></div><div data-names></div>`;
  element.querySelector(".field-label").textContent = label;
  const files = initial.map((file) => ({ ...file }));
  const input = document.createElement("input");
  input.type = "file";
  input.accept = accept;
  input.multiple = true;
  input.hidden = true;
  const pick = document.createElement("button");
  pick.type = "button";
  pick.className = "text-btn";
  pick.innerHTML = `${icon("plus")} Add files`;
  pick.addEventListener("click", () => input.click());
  input.addEventListener("change", () => {
    const selectedAll = [...(input.files || [])];
    input.value = "";
    const room = 3 - files.length;
    if (room <= 0) {
      showToast("Three files is the limit for this field.", "info");
      return;
    }
    const selected = selectedAll.slice(0, room);
    if (!selected.length) return;
    if (selectedAll.length > room) showToast("Only the first files that fit the limit of three were added.", "info");
    Promise.all(selected.map((file) => readStoredFile(file))).then((records) => {
      files.push(...records);
      paint();
    });
  });
  element.append(pick, input);

  function paint() {
    const thumbs = element.querySelector("[data-thumbs]");
    thumbs.replaceChildren();
    const names = element.querySelector("[data-names]");
    names.replaceChildren();
    files.forEach((file, index) => {
      if (file.preview) {
        const image = document.createElement("img");
        image.alt = file.name;
        image.src = file.preview;
        thumbs.appendChild(image);
      }
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "text-btn";
      chip.textContent = `Remove ${file.name}`;
      chip.addEventListener("click", () => {
        files.splice(index, 1);
        paint();
      });
      names.appendChild(chip);
    });
    pick.disabled = files.length >= 3;
  }
  paint();
  return { element, files };
}
