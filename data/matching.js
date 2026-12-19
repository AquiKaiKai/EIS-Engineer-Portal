/** Job match weights. They always add up to 100. */
export const MATCH_WEIGHTS = {
  discipline: 40,
  experience: 25,
  specialty: 20,
  location: 15,
};

const RELATED = {
  "Civil Engineering": { "Structural Engineering": 22, Architecture: 12 },
  "Structural Engineering": { "Civil Engineering": 22, Architecture: 16 },
  Architecture: { "Structural Engineering": 16, "Civil Engineering": 12 },
  "Electrical Engineering": { "Mechanical Engineering": 14 },
  "Mechanical Engineering": { "Electrical Engineering": 14 },
};

const REGION_BY_PLACE = {
  taguig: "Metro Manila",
  makati: "Metro Manila",
  manila: "Metro Manila",
  "quezon city": "Metro Manila",
  pasay: "Metro Manila",
  "pasay city": "Metro Manila",
  bgc: "Metro Manila",
  bulacan: "Central Luzon",
  balagtas: "Central Luzon",
  clark: "Central Luzon",
  "cebu city": "Visayas",
  cebu: "Visayas",
  "batangas city": "Calabarzon",
  batangas: "Calabarzon",
  "davao city": "Mindanao",
  davao: "Mindanao",
};

export const JOBS = [
  {
    id: "job-bgc-tower",
    title: "Harbor Point tower podium",
    client: "EIS Industries",
    discipline: "Civil Engineering",
    category: "Commercial",
    city: "Taguig",
    region: "Metro Manila",
    minYears: 5,
    fee: 185000,
    duration: "8 months",
    posted: "2026-11-18",
    keywords: ["structural", "commercial", "high-rise"],
    summary: "Site coordination and structural interface for a 32-storey commercial podium beside Manila Bay.",
    scope: [
      "Review contractor shop drawings against the issued structural set.",
      "Attend weekly coordination with architecture and MEP.",
      "File a monthly progress note for the EIS project engineer.",
    ],
  },
  {
    id: "job-nlex",
    title: "NLEX Segment 8 widening",
    client: "EIS Construction",
    discipline: "Civil Engineering",
    category: "Transportation",
    city: "Balagtas, Bulacan",
    region: "Central Luzon",
    minYears: 6,
    fee: 240000,
    duration: "11 months",
    posted: "2026-11-02",
    keywords: ["infrastructure", "transport", "highway"],
    summary: "Quantity and site support for an elevated expressway package north of Metro Manila.",
    scope: [
      "Check quantities on the elevated viaduct bents.",
      "Walk the site twice a month with the package engineer.",
      "Flag clashes between drainage and the existing ROW.",
    ],
  },
  {
    id: "job-peer",
    title: "Peer review panel",
    client: "EIS Technical",
    discipline: "Civil Engineering",
    category: "Structural assessment",
    city: "Nationwide",
    region: "Nationwide",
    minYears: 8,
    fee: 96000,
    duration: "6 weeks",
    posted: "2026-11-20",
    keywords: ["structural", "infrastructure", "peer"],
    summary: "Independent review of a structural calculation set before EIS issues it for construction.",
    scope: [
      "Read the calculation set and mark non-conformances.",
      "Join one review conference with the designer of record.",
      "Submit a signed comment sheet.",
    ],
  },
  {
    id: "job-bridge",
    title: "Jones Bridge retrofit",
    client: "EIS Infrastructure",
    discipline: "Structural Engineering",
    category: "Infrastructure",
    city: "Manila",
    region: "Metro Manila",
    minYears: 10,
    fee: 310000,
    duration: "14 months",
    posted: "2026-10-28",
    keywords: ["structural", "infrastructure", "bridge"],
    summary: "Assessment support and retrofit detailing for a steel bridge in the city of Manila.",
    scope: [
      "Confirm as-built member sizes against the archive drawings.",
      "Prepare retrofit sketches for the EIS structural lead.",
      "Witness load testing.",
    ],
  },
  {
    id: "job-cebu",
    title: "Cebu mid-rise assessment",
    client: "EIS Visayas",
    discipline: "Structural Engineering",
    category: "Structural assessment",
    city: "Cebu City",
    region: "Visayas",
    minYears: 8,
    fee: 128000,
    duration: "10 weeks",
    posted: "2026-11-09",
    keywords: ["structural", "assessment", "seismic"],
    summary: "Visual and desktop seismic assessment of a 12-storey office building in Cebu IT Park.",
    scope: [
      "Walk each floor and log cracks, corrosion, and alterations.",
      "Compare the building with the NSCP checklist used by EIS.",
      "Deliver a ranked repair list.",
    ],
  },
  {
    id: "job-makati",
    title: "Makati office power fit-out",
    client: "EIS MEP",
    discipline: "Electrical Engineering",
    category: "Commercial",
    city: "Makati",
    region: "Metro Manila",
    minYears: 4,
    fee: 150000,
    duration: "5 months",
    posted: "2026-11-14",
    keywords: ["electrical", "fit-out", "power"],
    summary: "Lighting and power fit-out for three office floors in Makati CBD.",
    scope: [
      "Review load schedules and panel directories.",
      "Coordinate ceiling services with the interior package.",
      "Witness insulation and functional tests.",
    ],
  },
  {
    id: "job-batangas",
    title: "Batangas cooling plant",
    client: "EIS Industrial",
    discipline: "Mechanical Engineering",
    category: "Industrial",
    city: "Batangas City",
    region: "Calabarzon",
    minYears: 7,
    fee: 210000,
    duration: "9 months",
    posted: "2026-10-30",
    keywords: ["mechanical", "plant", "hvac"],
    summary: "Mechanical installation support for a process cooling plant inside an industrial estate.",
    scope: [
      "Check equipment submittals against the duty specified.",
      "Track piping installation against the isometrics.",
      "Support commissioning with the vendor.",
    ],
  },
  {
    id: "job-clark",
    title: "Clark control survey",
    client: "EIS Geomatics",
    discipline: "Geodetic Engineering",
    category: "Infrastructure",
    city: "Clark",
    region: "Central Luzon",
    minYears: 3,
    fee: 88000,
    duration: "7 weeks",
    posted: "2026-11-11",
    keywords: ["geodetic", "survey", "control"],
    summary: "Establish construction control for a logistics site at Clark.",
    scope: [
      "Recover the published control and run a closed traverse.",
      "Set offset hubs for the contractor.",
      "Submit a control report with coordinates.",
    ],
  },
  {
    id: "job-facade",
    title: "Quezon City facade package",
    client: "EIS Design",
    discipline: "Architecture",
    category: "Commercial",
    city: "Quezon City",
    region: "Metro Manila",
    minYears: 5,
    fee: 140000,
    duration: "6 months",
    posted: "2026-11-06",
    keywords: ["facade", "architecture", "envelope"],
    summary: "Facade documentation and site review for a mixed-use building along Quezon Avenue.",
    scope: [
      "Develop typical facade details from the concept set.",
      "Review sample panels on site.",
      "Close comments with the EIS design lead.",
    ],
  },
];

export function regionFor(place) {
  const key = String(place || "").trim().toLowerCase();
  if (!key) return "";
  if (REGION_BY_PLACE[key]) return REGION_BY_PLACE[key];
  const hit = Object.keys(REGION_BY_PLACE).find((name) => key.includes(name));
  return hit ? REGION_BY_PLACE[hit] : "";
}

export function withServiceAreas(engineer) {
  const areas = new Set(engineer?.serviceAreas || []);
  for (const project of engineer?.portfolio || []) {
    const region = regionFor(project.location);
    if (region) areas.add(region);
  }
  return { ...(engineer || {}), serviceAreas: [...areas] };
}

function words(value) {
  return String(value || "")
    .toLowerCase()
    .match(/[a-z]{4,}/g) || [];
}

function specialtyHaystack(engineer) {
  const portfolio = (engineer.portfolio || [])
    .map((project) => `${project.title || ""} ${project.category || ""} ${project.description || ""}`)
    .join(" ");
  return new Set(words(`${engineer.specialization || ""} ${engineer.summary || ""} ${portfolio}`));
}

export function matchJob(engineerInput, job) {
  const engineer = withServiceAreas(engineerInput || {});
  const factors = [];

  const discipline = engineer.discipline || "";
  let disciplinePoints = 0;
  let disciplineNote = "No discipline is saved on this profile.";
  if (discipline && discipline === job.discipline) {
    disciplinePoints = MATCH_WEIGHTS.discipline;
    disciplineNote = `${discipline} is the discipline this brief asks for.`;
  } else if (discipline && RELATED[discipline]?.[job.discipline]) {
    disciplinePoints = RELATED[discipline][job.discipline];
    disciplineNote = `${discipline} is related to ${job.discipline}, not an exact license match.`;
  } else if (discipline) {
    disciplineNote = `${discipline} does not match ${job.discipline}.`;
  }
  factors.push({ key: "discipline", label: "Discipline", points: disciplinePoints, max: MATCH_WEIGHTS.discipline, note: disciplineNote });

  const years = Number(engineer.experienceYears);
  const safeYears = Number.isFinite(years) && years > 0 ? years : 0;
  const needed = job.minYears || 0;
  const experiencePoints = needed === 0 || safeYears >= needed
    ? MATCH_WEIGHTS.experience
    : Math.round((MATCH_WEIGHTS.experience * safeYears) / needed);
  const experienceNote = needed === 0
    ? "This brief does not set a minimum."
    : safeYears >= needed
      ? `${safeYears} years meets the ${needed}-year minimum.`
      : `${safeYears} of ${needed} years required.`;
  factors.push({ key: "experience", label: "Experience", points: experiencePoints, max: MATCH_WEIGHTS.experience, note: experienceNote });

  const haystack = specialtyHaystack(engineer);
  const keys = (job.keywords || []).map((word) => word.toLowerCase());
  const hits = keys.filter((word) => haystack.has(word) || [...haystack].some((token) => token.includes(word) || word.includes(token)));
  const specialtyPoints = keys.length ? Math.round((MATCH_WEIGHTS.specialty * hits.length) / keys.length) : 10;
  const specialtyNote = !keys.length
    ? "This brief has no specialty keywords."
    : hits.length
      ? `Matched ${hits.join(", ")}.`
      : "None of the brief's specialty words appear on the profile.";
  factors.push({ key: "specialty", label: "Specialty", points: specialtyPoints, max: MATCH_WEIGHTS.specialty, note: specialtyNote });

  const areas = engineer.serviceAreas || [];
  let locationPoints = 0;
  let locationNote = "Outside the saved service areas.";
  if (job.region === "Nationwide") {
    locationPoints = MATCH_WEIGHTS.location;
    locationNote = "Nationwide briefs are open to every service area.";
  } else if (!areas.length) {
    locationPoints = 8;
    locationNote = "No service area is saved, so location is only a partial credit.";
  } else if (areas.includes(job.region)) {
    locationPoints = MATCH_WEIGHTS.location;
    locationNote = `${job.region} is inside the saved service area.`;
  } else {
    locationNote = `${job.city} is outside ${areas.join(", ")}.`;
  }
  factors.push({ key: "location", label: "Location", points: locationPoints, max: MATCH_WEIGHTS.location, note: locationNote });

  const score = factors.reduce((sum, factor) => sum + factor.points, 0);
  return {
    score,
    band: score >= 75 ? "strong" : score >= 50 ? "possible" : "low",
    factors,
    headline: factors.slice().sort((a, b) => b.points - a.points)[0]?.note || "",
  };
}

export function rankJobs(engineer, jobs = JOBS) {
  return jobs
    .map((job) => ({ job, match: matchJob(engineer, job) }))
    .sort((a, b) => b.match.score - a.match.score || a.job.title.localeCompare(b.job.title));
}

export function peso(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function bandLabel(band) {
  if (band === "strong") return "Strong match";
  if (band === "possible") return "Possible match";
  return "Low match";
}
