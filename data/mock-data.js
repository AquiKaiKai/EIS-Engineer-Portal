export const demoEngineer = {
  id: "eng-001",
  fullName: "Juan Dela Cruz",
  email: "juan.delacruz@eisindustries.ph",
  password: "Engineer#2026",
  mobile: "+63 917 555 0148",
  discipline: "Civil Engineering",
  title: "Licensed Civil Engineer",
  experienceYears: 8,
  prcLicense: "PRC-0012345",
  specialization: "Structural and infrastructure works",
  summary:
    "Licensed civil engineer with eight years on commercial buildings and infrastructure projects.",
  verification: "verified",
  serviceAreas: ["Metro Manila", "Central Luzon"],
};

export const DISCIPLINES = [
  "Civil Engineering",
  "Structural Engineering",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Geodetic Engineering",
  "Architecture",
];

export const PROJECT_CATEGORIES = [
  "Commercial",
  "Infrastructure",
  "Industrial",
  "Structural assessment",
  "Transportation",
];

export const ASSIGNED_PROJECTS = [
  {
    id: "proj-harbor-point",
    title: "Harbor Point Tower",
    client: "Harbor Point Developments",
    location: "Pasay City",
    discipline: "Civil Engineering",
    status: "In progress",
    progress: 62,
    due: "2027-03-28",
    description:
      "Structural coordination and site supervision for a 24-storey commercial tower.",
    milestones: [
      { id: "hp-foundation", name: "Foundation inspection", due: "2026-11-20", status: "Complete", progress: 100 },
      { id: "hp-frame", name: "Core and frame review", due: "2027-01-15", status: "In progress", progress: 65 },
      { id: "hp-facade", name: "Facade coordination", due: "2027-02-26", status: "Upcoming", progress: 0 },
      { id: "hp-handover", name: "Final turnover", due: "2027-03-28", status: "Upcoming", progress: 0 },
    ],
  },
  {
    id: "proj-nlex",
    title: "NLEX Segment 8 Improvement",
    client: "North Luzon Expressway Corporation",
    location: "Bulacan",
    discipline: "Civil Engineering",
    status: "In progress",
    progress: 38,
    due: "2027-06-18",
    description:
      "Civil works review and progress monitoring for an expressway widening segment.",
    milestones: [
      { id: "nlex-survey", name: "Route survey validation", due: "2026-12-10", status: "Complete", progress: 100 },
      { id: "nlex-earthworks", name: "Earthworks review", due: "2027-02-12", status: "In progress", progress: 45 },
      { id: "nlex-drainage", name: "Drainage inspection", due: "2027-04-30", status: "Upcoming", progress: 0 },
      { id: "nlex-turnover", name: "Final acceptance", due: "2027-06-18", status: "Upcoming", progress: 0 },
    ],
  },
];

const STORAGE_KEY = "eis-engineer-portal";

const DEMO_META = {
  submittedAt: "2026-10-02T02:00:00.000Z",
  reviewedAt: "2026-10-08T02:00:00.000Z",
  remarks: "PRC license and government ID matched our records.",
  rejectionReason: "",
};

function emptyState() {
  return {
    session: null,
    rememberEmail: "",
    onboardingSeen: false,
    accounts: [],
    pendingOtp: null,
    applications: [],
    milestoneUpdates: {},
    progressReports: [],
  };
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

export function isMobile(value) {
  const compact = String(value || "").replace(/[\s-]/g, "");
  return /^(09\d{9}|\+639\d{9})$/.test(compact);
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    return { ...emptyState(), ...JSON.parse(raw) };
  } catch {
    return emptyState();
  }
}

export function updateState(patch) {
  const next = { ...loadState(), ...patch };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    const slim = JSON.parse(JSON.stringify(next));
    for (const account of slim.accounts || []) stripMedia(account);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
    } catch {
      /* Prototype storage is full. Keep the in-memory result for this step. */
    }
    return slim;
  }
}

function stripMedia(account) {
  for (const file of Object.values(account.credentials || {})) {
    if (file) file.preview = "";
  }
  for (const project of account.portfolio || []) {
    for (const file of [...(project.photos || []), ...(project.documents || [])]) file.preview = "";
  }
}

export function publicSession(account) {
  return {
    engineerId: account.id,
    fullName: account.fullName,
    email: account.email,
    mobile: account.mobile || "",
    title: account.title || "",
    discipline: account.discipline || "",
    verification: account.verification || "pending",
    setupStep: account.setupStep || "done",
    verificationMeta: account.verificationMeta || null,
    signedInAt: account.signedInAt || null,
  };
}

function demoProfile() {
  return publicSession({
    ...demoEngineer,
    setupStep: "done",
    verificationMeta: DEMO_META,
  });
}

export function findAccountByEmail(email) {
  const normalized = String(email || "").trim().toLowerCase();
  if (normalized === demoEngineer.email) return { ...demoEngineer };
  return loadState().accounts.find((account) => account.email === normalized) || null;
}

export function authenticate(email, password) {
  const normalized = String(email || "").trim().toLowerCase();
  if (normalized === demoEngineer.email && password === demoEngineer.password) {
    return demoProfile();
  }
  const account = loadState().accounts.find(
    (item) => item.email === normalized && item.password === password,
  );
  return account ? publicSession(account) : null;
}

export function signIn(profile, rememberEmail) {
  return updateState({
    rememberEmail: rememberEmail || "",
    session: { ...profile, signedInAt: new Date().toISOString() },
  });
}

export function signOut() {
  return updateState({ session: null });
}

export function markOnboardingSeen() {
  return updateState({ onboardingSeen: true });
}

export function getCurrentAccount() {
  const state = loadState();
  if (!state.session) return null;
  if (state.session.engineerId === demoEngineer.id) {
    return {
      ...demoEngineer,
      setupStep: "done",
      verification: state.session.verification || demoEngineer.verification,
      verificationMeta: state.session.verificationMeta || DEMO_META,
      credentials: {},
      portfolio: [],
    };
  }
  return state.accounts.find((account) => account.id === state.session.engineerId) || null;
}

export function saveAccount(account) {
  if (account.id === demoEngineer.id) return loadState();
  const state = loadState();
  const accounts = state.accounts.some((item) => item.id === account.id)
    ? state.accounts.map((item) => (item.id === account.id ? account : item))
    : [...state.accounts, account];
  const session =
    state.session?.engineerId === account.id
      ? { ...publicSession(account), signedInAt: state.session.signedInAt }
      : state.session;
  return updateState({ accounts, session });
}

export function registerAccount(details) {
  const account = {
    id: `eng-${Date.now()}`,
    fullName: details.fullName,
    email: details.email.trim().toLowerCase(),
    password: details.password,
    mobile: details.mobile.replace(/[\s-]/g, ""),
    discipline: "",
    title: "",
    experienceYears: "",
    prcLicense: "",
    specialization: "",
    summary: "",
    verification: "pending",
    setupStep: "otp",
    emailVerified: false,
    credentials: {},
    portfolio: [],
    verificationMeta: {},
  };
  const code = String(Math.floor(100000 + Math.random() * 900000));
  updateState({
    accounts: [...loadState().accounts, account],
    pendingOtp: { email: account.email, accountId: account.id, code, sentAt: Date.now() },
  });
  return { account, code };
}

export function resendOtp() {
  const pending = loadState().pendingOtp;
  if (!pending) return null;
  const code = String(Math.floor(100000 + Math.random() * 900000));
  updateState({ pendingOtp: { ...pending, code, sentAt: Date.now() } });
  return code;
}

export function confirmOtp(code) {
  const state = loadState();
  const pending = state.pendingOtp;
  if (!pending || String(code) !== String(pending.code)) return false;
  const accounts = state.accounts.map((account) =>
    account.id === pending.accountId
      ? { ...account, emailVerified: true, setupStep: "professional" }
      : account,
  );
  const account = accounts.find((item) => item.id === pending.accountId);
  if (!account) return false;
  updateState({
    accounts,
    pendingOtp: null,
    session: { ...publicSession(account), signedInAt: new Date().toISOString() },
  });
  return true;
}

export function verificationCopy(status) {
  const now = new Date().toISOString();
  if (status === "review") {
    return {
      submittedAt: now,
      reviewedAt: now,
      remarks: "A reviewer is evaluating the PRC license, identification, and portfolio.",
      rejectionReason: "",
    };
  }
  if (status === "verified") {
    return {
      submittedAt: now,
      reviewedAt: now,
      remarks: "Credentials approved. This engineer can receive project assignments.",
      rejectionReason: "",
    };
  }
  if (status === "rejected") {
    return {
      submittedAt: now,
      reviewedAt: now,
      remarks: "The submission was not approved.",
      rejectionReason: "The PRC license image was unreadable. Upload a clearer copy and resubmit.",
    };
  }
  if (status === "suspended") {
    return {
      submittedAt: now,
      reviewedAt: now,
      remarks: "Portal access is paused pending an internal compliance check.",
      rejectionReason: "",
    };
  }
  return {
    submittedAt: now,
    reviewedAt: "",
    remarks: "Documents have been submitted and are waiting for review.",
    rejectionReason: "",
  };
}

export function listApplications(engineerId) {
  return (loadState().applications || []).filter((item) => item.engineerId === engineerId);
}

export function findApplication(engineerId, jobId) {
  return listApplications(engineerId).find((item) => item.jobId === jobId) || null;
}

export function submitInterest({ engineerId, jobId, note }) {
  const existing = findApplication(engineerId, jobId);
  if (existing) return existing;
  const record = {
    id: `app-${Date.now()}`,
    engineerId,
    jobId,
    note: String(note || "").trim(),
    status: "submitted",
    submittedAt: new Date().toISOString(),
  };
  updateState({ applications: [...(loadState().applications || []), record] });
  return record;
}

export function withdrawInterest(id) {
  updateState({
    applications: (loadState().applications || []).filter((item) => item.id !== id),
  });
}

export function setVerification(status) {
  const state = loadState();
  const current = getCurrentAccount();
  if (!current || !state.session) return;
  const prior = current.verificationMeta || {};
  const nextMeta = {
    ...verificationCopy(status),
    submittedAt: prior.submittedAt || verificationCopy(status).submittedAt,
  };
  if (current.id === demoEngineer.id) {
    updateState({
      session: { ...state.session, verification: status, verificationMeta: nextMeta },
    });
    return;
  }
  saveAccount({
    ...current,
    verification: status,
    verificationMeta: nextMeta,
    setupStep: status === "verified" ? "done" : "verification",
  });
}

export function getMilestoneUpdates(projectId) {
  return loadState().milestoneUpdates?.[projectId] || {};
}

export function saveMilestoneUpdate(projectId, milestoneId, update) {
  const state = loadState();
  const projectUpdates = state.milestoneUpdates || {};
  updateState({
    milestoneUpdates: {
      ...projectUpdates,
      [projectId]: {
        ...(projectUpdates[projectId] || {}),
        [milestoneId]: update,
      },
    },
  });
}

export function listProgressReports(engineerId, projectId) {
  return (loadState().progressReports || []).filter(
    (report) =>
      report.engineerId === engineerId && (!projectId || report.projectId === projectId),
  );
}

export function submitProgressReport(report) {
  const record = {
    id: `report-${Date.now()}`,
    submittedAt: new Date().toISOString(),
    status: "Submitted",
    ...report,
  };
  updateState({ progressReports: [...(loadState().progressReports || []), record] });
  return record;
}
