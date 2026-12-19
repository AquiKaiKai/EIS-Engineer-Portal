import {
  confirmOtp,
  findAccountByEmail,
  isEmail,
  isMobile,
  loadState,
  registerAccount,
  resendOtp,
} from "../data/mock-data.js";
import {
  bindPasswordToggles,
  closeModal,
  createButton,
  fieldGroup,
  openModal,
  screenShell,
  setButtonLoading,
  setFieldError,
  showToast,
} from "./components.js";
import { back, navigate } from "./navigation.js";

let otpTicker = null;

function stopOtpTicker() {
  if (otpTicker) clearInterval(otpTicker);
  otpTicker = null;
}

function leaveAuth(fallback) {
  if (!back()) navigate(fallback, {}, { replace: true });
}

export function renderRegister() {
  const { section, body, foot } = screenShell({
    kicker: "Engineer account",
    title: "Create an account",
    onBack: () => leaveAuth("login"),
  });

  const form = document.createElement("form");
  form.className = "stack";
  form.noValidate = true;
  form.append(
    fieldGroup({
      id: "reg-name",
      label: "Full name",
      iconName: "user",
      autocomplete: "name",
      placeholder: "Juan Dela Cruz",
    }),
    fieldGroup({
      id: "reg-email",
      label: "Email address",
      type: "email",
      iconName: "mail",
      autocomplete: "email",
      placeholder: "name@eisindustries.ph",
    }),
    fieldGroup({
      id: "reg-mobile",
      label: "Mobile number",
      type: "tel",
      iconName: "user",
      autocomplete: "tel",
      placeholder: "09XX XXX XXXX",
    }),
    fieldGroup({
      id: "reg-password",
      label: "Password",
      type: "password",
      iconName: "lock",
      autocomplete: "new-password",
      placeholder: "At least 8 characters",
    }),
    fieldGroup({
      id: "reg-confirm",
      label: "Confirm password",
      type: "password",
      iconName: "lock",
      autocomplete: "new-password",
      placeholder: "Re-enter your password",
    }),
  );

  const terms = document.createElement("div");
  terms.className = "terms-row";
  terms.innerHTML = `
    <label class="check">
      <input type="checkbox" id="reg-terms" />
      <span class="check-box" aria-hidden="true"></span>
      <span>I agree to the terms and conditions</span>
    </label>
    <button type="button" class="text-btn" id="read-terms">Read terms</button>
    <p class="field-error" id="reg-terms-error"></p>
  `;
  form.id = "register-form";
  form.appendChild(terms);
  body.appendChild(form);
  bindPasswordToggles(form);

  const submit = createButton({ label: "Create account", variant: "primary", type: "submit" });
  submit.setAttribute("form", "register-form");
  foot.appendChild(submit);
  const login = document.createElement("button");
  login.type = "button";
  login.className = "text-btn";
  login.textContent = "Already registered? Sign in";
  login.addEventListener("click", () => navigate("login", {}, { replace: true }));
  foot.appendChild(login);

  form.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", () => {
      if (input.id === "reg-terms") return;
      setFieldError(form, input.id, "");
    });
  });
  form.querySelector("#reg-terms").addEventListener("change", () => {
    form.querySelector("#reg-terms-error").textContent = "";
  });

  form.querySelector("#read-terms").addEventListener("click", () => {
    openModal({
      title: "Terms and conditions",
      text: "This prototype stores engineer details only on this device. By creating an account you confirm the information is yours and may be reviewed by EIS Industries & Construction before project access is granted.",
      actions: [{ label: "Close", variant: "primary", onClick: () => closeModal() }],
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.querySelector("#reg-name").value.trim();
    const email = form.querySelector("#reg-email").value.trim();
    const mobile = form.querySelector("#reg-mobile").value.trim();
    const password = form.querySelector("#reg-password").value;
    const confirm = form.querySelector("#reg-confirm").value;
    const agreed = form.querySelector("#reg-terms").checked;
    let valid = true;

    if (name.length < 3) {
      setFieldError(form, "reg-name", "Enter your full name.");
      valid = false;
    } else setFieldError(form, "reg-name", "");

    if (!isEmail(email)) {
      setFieldError(form, "reg-email", "Enter a valid email address.");
      valid = false;
    } else if (findAccountByEmail(email)) {
      setFieldError(form, "reg-email", "An engineer account already uses that email.");
      valid = false;
    } else setFieldError(form, "reg-email", "");

    if (!isMobile(mobile)) {
      setFieldError(form, "reg-mobile", "Use 09XXXXXXXXX or +639XXXXXXXXX.");
      valid = false;
    } else setFieldError(form, "reg-mobile", "");

    if (password.length < 8) {
      setFieldError(form, "reg-password", "Password must be at least 8 characters.");
      valid = false;
    } else setFieldError(form, "reg-password", "");

    if (confirm !== password) {
      setFieldError(form, "reg-confirm", "Passwords do not match.");
      valid = false;
    } else setFieldError(form, "reg-confirm", "");

    const termsError = form.querySelector("#reg-terms-error");
    termsError.textContent = agreed ? "" : "Accept the terms to create an account.";
    if (!agreed) valid = false;
    if (!valid) return;

    setButtonLoading(submit, true, "Creating account");
    window.setTimeout(() => {
      registerAccount({ fullName: name, email, mobile, password });
      showToast("Account created. Enter the verification code.", "success");
      navigate("otp");
    }, 700);
  });

  return section;
}

export function renderOtp() {
  stopOtpTicker();
  const pending = loadState().pendingOtp;
  const { section, body, foot } = screenShell({
    kicker: "Email verification",
    title: "Enter the 6-digit code",
    onBack: () => leaveAuth("register"),
  });

  if (!pending) {
    body.innerHTML = `<p class="sheet-copy">No verification code is waiting. Create an account to receive one.</p>`;
    const again = createButton({ label: "Create an account", variant: "primary" });
    again.addEventListener("click", () => navigate("register", {}, { replace: true }));
    foot.appendChild(again);
    return section;
  }

  const copy = document.createElement("p");
  copy.className = "sheet-copy";
  copy.textContent = `We sent a code to ${pending.email}. This prototype shows the code so you can continue without an inbox.`;
  const note = document.createElement("p");
  note.className = "code-note";
  note.textContent = `Prototype code ${pending.code}`;

  const boxes = document.createElement("div");
  boxes.className = "otp";
  boxes.setAttribute("role", "group");
  boxes.setAttribute("aria-label", "One-time code");
  for (let index = 0; index < 6; index += 1) {
    const input = document.createElement("input");
    input.className = "otp-box";
    input.id = `otp-${index}`;
    input.inputMode = "numeric";
    input.maxLength = 1;
    input.autocomplete = index === 0 ? "one-time-code" : "off";
    input.setAttribute("aria-label", `Digit ${index + 1}`);
    boxes.appendChild(input);
  }

  const error = document.createElement("p");
  error.className = "field-error";
  error.id = "otp-error";
  const timer = document.createElement("p");
  timer.className = "sheet-copy";
  timer.id = "otp-timer";
  const resend = document.createElement("button");
  resend.type = "button";
  resend.className = "text-btn";
  resend.textContent = "Resend code";
  resend.disabled = true;

  body.append(copy, note, boxes, error, timer, resend);

  const inputs = [...boxes.querySelectorAll("input")];
  inputs.forEach((input, index) => {
    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "").slice(-1);
      if (input.value && inputs[index + 1]) inputs[index + 1].focus();
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "Backspace" && !input.value && inputs[index - 1]) inputs[index - 1].focus();
    });
    input.addEventListener("paste", (event) => {
      const text = (event.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, 6);
      if (!text) return;
      event.preventDefault();
      text.split("").forEach((digit, digitIndex) => {
        if (inputs[digitIndex]) inputs[digitIndex].value = digit;
      });
      inputs[Math.min(text.length, 5)].focus();
    });
  });

  let remaining = 30;
  const tick = () => {
    if (!document.getElementById("otp-timer")) {
      stopOtpTicker();
      return;
    }
    timer.textContent = remaining > 0 ? `Resend available in ${remaining}s` : "You can request a new code.";
    resend.disabled = remaining > 0;
    if (remaining > 0) remaining -= 1;
  };
  tick();
  otpTicker = setInterval(tick, 1000);

  resend.addEventListener("click", () => {
    const code = resendOtp();
    if (!code) return;
    note.textContent = `Prototype code ${code}`;
    inputs.forEach((input) => {
      input.value = "";
    });
    error.textContent = "";
    remaining = 30;
    resend.disabled = true;
    tick();
    showToast("A new code is ready.", "success");
    inputs[0].focus();
  });

  const verify = createButton({ label: "Verify", variant: "primary" });
  verify.addEventListener("click", () => {
    const code = inputs.map((input) => input.value).join("");
    if (code.length < 6) {
      error.textContent = "Enter all six digits.";
      return;
    }
    setButtonLoading(verify, true, "Verifying");
    window.setTimeout(() => {
      if (!confirmOtp(code)) {
        setButtonLoading(verify, false, "Verify");
        error.textContent = "That code does not match. Check the prototype code and try again.";
        return;
      }
      stopOtpTicker();
      showToast("Email verified.", "success");
      navigate("professional", {}, { replace: true });
    }, 700);
  });
  foot.appendChild(verify);
  return section;
}
