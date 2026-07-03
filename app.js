const GOOGLE_CLIENT_ID = "649718595802-jurf2f233e2tic49b3c6k8ev6thid4gj.apps.googleusercontent.com";

const templates = {
  learning: {
    role: "Act as a patient teacher",
    task: "explain the topic clearly",
    success: "The learner should understand the idea, remember the key points, and know how to apply it.",
    method: "Use simple language, build from basics to advanced ideas, and include a quick recap.",
  },
  writing: {
    role: "Act as a thoughtful writing assistant",
    task: "help draft or improve the content",
    success: "The final writing should sound natural, match the audience, and be ready to use with little editing.",
    method: "Improve structure, clarity, flow, and word choice while preserving the intended message.",
  },
  coding: {
    role: "Act as a senior software engineer",
    task: "help solve the coding problem",
    success: "The solution should be correct, maintainable, and easy to understand.",
    method: "Explain the approach, call out edge cases, and provide clean implementation guidance.",
  },
  business: {
    role: "Act as a practical workplace advisor",
    task: "turn the goal into an actionable work plan",
    success: "The answer should help someone make progress immediately and choose the next best action.",
    method: "Prioritize next steps, risks, decision points, timelines, and ownership.",
  },
  creative: {
    role: "Act as a creative collaborator",
    task: "generate original ideas and polished options",
    success: "The ideas should feel fresh, useful, and matched to the requested style.",
    method: "Offer distinct directions, explain why each works, and include a polished favorite option.",
  },
};

const sparkIdeas = [
  "Plan a 30-day learning path for public speaking",
  "Create a friendly email asking for project feedback",
  "Explain arrays and loops to a complete beginner",
  "Design a launch checklist for a small online shop",
  "Brainstorm cozy names for a study planning app",
  "Summarize a long article into notes for revision",
];

let selectedTemplate = "learning";
let signedInUser = null;

const screens = {
  home: document.querySelector("#homePage"),
  login: document.querySelector("#loginPage"),
  welcome: document.querySelector("#welcomePage"),
  app: document.querySelector("#appPage"),
};

const skipLink = document.querySelector("#skipLink");
const homeStartBtn = document.querySelector("#homeStartBtn");
const backHomeBtn = document.querySelector("#backHomeBtn");
const openAppBtn = document.querySelector("#openAppBtn");
const signOutBtn = document.querySelector("#signOutBtn");
const welcomeSignOutBtn = document.querySelector("#welcomeSignOutBtn");
const googleButton = document.querySelector("#googleButton");
const demoGoogleBtn = document.querySelector("#demoGoogleBtn");
const loginStatus = document.querySelector("#loginStatus");
const userName = document.querySelector("#userName");
const welcomeName = document.querySelector("#welcomeName");
const form = document.querySelector("#promptForm");
const chips = document.querySelectorAll(".chip");
const topic = document.querySelector("#topic");
const audience = document.querySelector("#audience");
const tone = document.querySelector("#tone");
const format = document.querySelector("#format");
const output = document.querySelector("#output");
const status = document.querySelector("#status");
const copyBtn = document.querySelector("#copyBtn");
const surpriseBtn = document.querySelector("#surpriseBtn");

function showScreen(name) {
  Object.entries(screens).forEach(([screenName, element]) => {
    element.classList.toggle("is-hidden", screenName !== name);
  });

  skipLink.classList.toggle("is-hidden", name !== "app");
}

function decodeJwt(token) {
  const payload = token.split(".")[1];
  const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
  const json = decodeURIComponent(
    decoded
      .split("")
      .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
      .join(""),
  );

  return JSON.parse(json);
}

function saveUser(profile) {
  signedInUser = {
    name: profile.name || profile.given_name || "Google user",
    email: profile.email || "",
    picture: profile.picture || "",
  };

  localStorage.setItem("promptSproutGoogleUser", JSON.stringify(signedInUser));
}

function applyUser() {
  const displayName = signedInUser?.name || "Google user";
  userName.textContent = signedInUser?.email || displayName;
  welcomeName.textContent = displayName;
}

function handleCredentialResponse(response) {
  const profile = decodeJwt(response.credential);
  saveUser(profile);
  applyUser();
  showScreen("welcome");
}

function initializeGoogleSignIn() {
  if (GOOGLE_CLIENT_ID.startsWith("YOUR_GOOGLE_CLIENT_ID")) {
    googleButton.classList.add("is-hidden");
    demoGoogleBtn.classList.remove("is-hidden");
    loginStatus.textContent = "Demo mode is ready. Tap Continue with Google.";
    return;
  }

  if (!window.google?.accounts?.id) {
    loginStatus.textContent = "Google sign-in is still loading. Try again in a moment.";
    return;
  }

  window.google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: handleCredentialResponse,
  });

  googleButton.classList.remove("is-hidden");
  demoGoogleBtn.classList.add("is-hidden");
  window.google.accounts.id.renderButton(googleButton, {
    theme: "outline",
    size: "large",
    shape: "pill",
    text: "continue_with",
    width: 280,
  });
}

function demoGoogleLogin() {
  saveUser({
    name: "Google user",
    email: "google.user@example.com",
    picture: "",
  });
  applyUser();
  showScreen("welcome");
}

function signOut() {
  if (window.google?.accounts?.id) {
    window.google.accounts.id.disableAutoSelect();
  }

  signedInUser = null;
  localStorage.removeItem("promptSproutGoogleUser");
  loginStatus.textContent = "";
  showScreen("home");
}

function buildPrompt() {
  const template = templates[selectedTemplate];
  const topicValue = topic.value.trim();
  const audienceValue = audience.value.trim() || "a general audience";
  const improvements = [];
  const questionInstruction = document.querySelector("#questions").checked
    ? "If important details are missing, ask up to 3 focused clarifying questions first. If enough information is available, proceed directly."
    : "Do not ask follow-up questions. Make reasonable assumptions, state them briefly, and complete the task in one response.";

  if (document.querySelector("#examples").checked) {
    improvements.push("Include practical examples or sample outputs where helpful.");
  }

  if (document.querySelector("#constraints").checked) {
    improvements.push("State assumptions, constraints, tradeoffs, and possible risks.");
  }

  const optionalRequirements = improvements.length
    ? improvements.map((item) => `- ${item}`).join("\n")
    : "- Keep the answer practical, specific, and easy to act on.";

  return `You are ${template.role}.

Primary objective:
${template.task} for this request: "${topicValue}"

Audience:
${audienceValue}

Desired tone:
${tone.value}

Required output format:
${format.value}

Success criteria:
- ${template.success}
- The response should be specific to the request, not generic.
- The response should be complete enough to use in one go.

How to respond:
- ${template.method}
- ${questionInstruction}
- Start with the most useful answer, then add supporting details.
- Use clear headings, short sections, and concise bullet points when helpful.
- Avoid vague advice. Give concrete steps, examples, wording, code, or options as appropriate.
- If there are multiple good approaches, recommend the best one and briefly explain why.

Extra requirements:
${optionalRequirements}

Final quality check before answering:
- Did you directly solve the user's request?
- Did you match the audience and tone?
- Did you remove unnecessary filler?
- Is the result ready to use?`;
}

function generatePrompt(event) {
  event.preventDefault();

  if (!topic.value.trim()) {
    topic.focus();
    status.textContent = "Add a topic first.";
    return;
  }

  output.value = buildPrompt();
  status.textContent = "Prompt generated. You can edit it or copy it.";
}

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((item) => item.classList.remove("active"));
    chip.classList.add("active");
    selectedTemplate = chip.dataset.template;
    status.textContent = `${chip.textContent.trim()} mode selected.`;
  });
});

surpriseBtn.addEventListener("click", () => {
  const idea = sparkIdeas[Math.floor(Math.random() * sparkIdeas.length)];
  topic.value = idea;
  topic.focus();
  status.textContent = "Idea added. Adjust it or generate the prompt.";
});

copyBtn.addEventListener("click", async () => {
  if (!output.value.trim()) {
    status.textContent = "Generate a prompt before copying.";
    return;
  }

  try {
    await navigator.clipboard.writeText(output.value);
    status.textContent = "Copied to clipboard.";
  } catch {
    output.select();
    status.textContent = "Select the text and copy it from the prompt box.";
  }
});

homeStartBtn.addEventListener("click", () => {
  showScreen("login");
  initializeGoogleSignIn();
});

backHomeBtn.addEventListener("click", () => showScreen("home"));
demoGoogleBtn.addEventListener("click", demoGoogleLogin);

openAppBtn.addEventListener("click", () => {
  showScreen("app");
  topic.focus();
});

signOutBtn.addEventListener("click", signOut);
welcomeSignOutBtn.addEventListener("click", signOut);
form.addEventListener("submit", generatePrompt);

output.value = `Welcome to Prompt Sprout.

Choose a prompt type, describe what you need, and generate a polished prompt you can paste into any AI assistant.`;

const savedUser = localStorage.getItem("promptSproutGoogleUser");

if (savedUser) {
  try {
    signedInUser = JSON.parse(savedUser);
    applyUser();
    showScreen("welcome");
  } catch {
    localStorage.removeItem("promptSproutGoogleUser");
    showScreen("home");
  }
} else {
  showScreen("home");
}
