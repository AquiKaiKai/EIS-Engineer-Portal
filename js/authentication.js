import { demoEngineer, authenticate, findAccountByEmail, isEmail, loadState, signIn } from "../data/mock-data.js";
import {
  bindPasswordToggles,
  closeModal,
  createButton,
  fieldGroup,
  openModal,
  setButtonLoading,
  setFieldError,
  showToast,
} from "./components.js";
import { navigate } from "./navigation.js";

export function renderLogin() {
  const section = document.createElement("section");
  section.className = "login";
  section.innerHTML = `
    <div class="login-hero">
      <div class="brand-lockup">
        <img class="logo-mark" src="./assets/images/logo.svg" alt="" />
        <div>
          <p class="brand-kicker">EIS Industries</p>
          <p class="brand-name">Engineer Portal</p>
        </div>
      </div>
    </div>
  `;

  const sheet = document.createElement("div");
  sheet.className = "login-sheet glass";
  sheet.innerHTML = `
    <h1 class="sheet-title">Sign in</h1>
    <p class="sheet-copy">Access assignments, project reports, and your engineer profile.</p>
    <div class="form-alert" id="login-alert" role="alert"></div>
  `;

  const form = document.createElement("form");
  form.className = "login-form";
  form.noValidate = true;
  form.append(
    fieldGroup({
      id: "email",
      label: "Email address",
      type: "email",
      iconName: "mail",
      autocomplete: "username",
      placeholder: "name@eisindustries.ph",
    }),
    fieldGroup({
      id: "password",
      label: "Password",
      type: "password",
      iconName: "lock",
      autocomplete: "current-password",
      placeholder: "Enter your password",
    }),
  );

  const rememberRow = document.createElement("div");
  rememberRow.className = "row-between";
  rememberRow.innerHTML = `
    <label class="check">
      <input type="checkbox" id="remember" name="remember" />
      <span class="check-box" aria-hidden="true"></span>
      <span>Remember me</span>
    </label>
    <button type="button" class="text-btn" id="forgot">Forgot password</button>
  `;
  form.appendChild(rememberRow);

  const submit = createButton({ label: "Sign in", variant: "primary", type: "submit" });
  form.appendChild(submit);
  sheet.appendChild(form);

  const account = document.createElement("div");
  account.className = "account-line";
  account.innerHTML = `<span>New engineer?</span>`;
  const register = document.createElement("button");
  register.type = "button";
  register.className = "text-btn";
  register.id = "register-link";
  register.textContent = "Create an account";
  account.appendChild(register);
  sheet.appendChild(account);

  const demo = document.createElement("div");
  demo.className = "demo-panel";
  demo.innerHTML = `
    <p>Prototype engineer</p>
    <strong>Juan Dela Cruz</strong>
    <p>${demoEngineer.email}<br />${demoEngineer.password}</p>
  `;
  const fill = createButton({ label: "Use demo access", variant: "secondary" });
  demo.appendChild(fill);
  sheet.appendChild(demo);
  section.appendChild(sheet);

  const state = loadState();
  const emailInput = form.querySelector("#email");
  const passwordInput = form.querySelector("#password");
  const rememberInput = form.querySelector("#remember");
  if (state.rememberEmail) {
    emailInput.value = state.rememberEmail;
    rememberInput.checked = true;
  }

  bindPasswordToggles(form);

  fill.addEventListener("click", () => {
    emailInput.value = demoEngineer.email;
    passwordInput.value = demoEngineer.password;
    rememberInput.checked = true;
    setFieldError(form, "email", "");
    setFieldError(form, "password", "");
    setAlert("");
    showToast("Demo engineer details filled in.", "info");
    passwordInput.focus();
  });

  form.querySelector("#forgot").addEventListener("click", () => openForgot(emailInput.value));
  register.addEventListener("click", () => navigate("register"));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    let valid = true;

    if (!email) {
      setFieldError(form, "email", "Enter your email address.");
      valid = false;
    } else if (!isEmail(email)) {
      setFieldError(form, "email", "Enter a valid email address.");
      valid = false;
    } else {
      setFieldError(form, "email", "");
    }

    if (!password) {
      setFieldError(form, "password", "Enter your password.");
      valid = false;
    } else if (password.length < 8) {
      setFieldError(form, "password", "Password must be at least 8 characters.");
      valid = false;
    } else {
      setFieldError(form, "password", "");
    }

    if (!valid) {
      setAlert("");
      return;
    }

    setAlert("");
    setButtonLoading(submit, true, "Signing in");
    window.setTimeout(() => {
      const profile = authenticate(email, password);
      if (!profile) {
        setButtonLoading(submit, false, "Sign in");
        setAlert("The email or password does not match our records.");
        return;
      }
      signIn(profile, rememberInput.checked ? email : "");
      showToast(`Welcome back, ${profile.fullName.split(" ")[0]}.`, "success");
      navigate("home", {}, { replace: true });
    }, 900);
  });

  return section;

  function setAlert(message) {
    const alert = sheet.querySelector("#login-alert");
    alert.textContent = message;
    alert.classList.toggle("is-on", Boolean(message));
  }
}

function openForgot(prefill) {
  const body = document.createElement("div");
  body.appendChild(
    fieldGroup({
      id: "reset-email",
      label: "Email address",
      type: "email",
      iconName: "mail",
      autocomplete: "email",
      placeholder: "name@eisindustries.ph",
    }),
  );
  openModal({
    title: "Reset password",
    text: "Enter the email on your engineer account. This prototype simulates the reset message.",
    body,
    actions: [
      { label: "Send reset link", variant: "primary", onClick: submitReset },
      { label: "Cancel", variant: "secondary", onClick: () => closeModal() },
    ],
  });
  const input = document.getElementById("reset-email");
  if (input) input.value = prefill || loadState().rememberEmail || "";
}

function submitReset(btn) {
  const scope = document.getElementById("modal-root");
  const input = document.getElementById("reset-email");
  const email = input?.value.trim() || "";
  if (!email) {
    setFieldError(scope, "reset-email", "Enter your email address.");
    return;
  }
  if (!isEmail(email)) {
    setFieldError(scope, "reset-email", "Enter a valid email address.");
    return;
  }
  setFieldError(scope, "reset-email", "");
  setButtonLoading(btn, true, "Sending");
  window.setTimeout(() => {
    setButtonLoading(btn, false, "Send reset link");
    if (!findAccountByEmail(email)) {
      setFieldError(scope, "reset-email", "No engineer account uses that email.");
      return;
    }
    closeModal();
    showToast("Reset instructions sent.", "success");
  }, 700);
}
