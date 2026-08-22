const modeData = {
  subtask: {
    label: "AND branches",
    title: "Subtask parallelism",
    description: "Split a known plan into independent required parts. Every branch contributes information that must be collected before the final answer can be assembled.",
    bullets: ["Known decomposition", "Independent required goals", "Every result is merged"],
    root: "Compute the sum of 1-800",
    result: "AND: collect every result",
    branches: [
      { title: "Task A", body: "1-200", status: "done", outcome: "complete" },
      { title: "Task B", body: "201-400", status: "done", outcome: "complete" },
      { title: "Task C", body: "401-600", status: "done", outcome: "complete" },
      { title: "Task D", body: "601-800", status: "done", outcome: "complete" }
    ]
  },
  trial: {
    label: "OR branches",
    title: "Trial parallelism",
    description: "Launch competing attempts when the right route is unknown. One useful path can unlock the answer, while failed attempts still inform the final synthesis.",
    bullets: ["Unknown solution path", "Alternative hypotheses", "Exploration is merged into context"],
    root: "Find the correct key",
    result: "OR: one successful route",
    branches: [
      { title: "Idea 1", body: "Key 21415", status: "failed", outcome: "failed" },
      { title: "Idea 2", body: "Key 27182", status: "failed", outcome: "failed" },
      { title: "Idea 3", body: "Key 16180", status: "failed", outcome: "failed" },
      { title: "Idea 4", body: "Key 42424", status: "failed", outcome: "failed" },
      { title: "Idea 5", body: "Key 12345", status: "works", outcome: "complete" }
    ]
  }
};

const panel = document.querySelector("[data-mode-panel]");
const modeButtons = document.querySelectorAll("[data-mode-button]");
const replayButton = document.querySelector("[data-replay]");
const branchRow = document.querySelector("[data-branch-row]");
const branchNodes = [...document.querySelectorAll(".branch-node")];
const resultNode = document.querySelector("[data-demo-result]");
let timers = [];

function clearTimers() {
  timers.forEach((timer) => window.clearTimeout(timer));
  timers = [];
}

function replayBranches() {
  clearTimers();
  const mode = panel.dataset.mode;
  const branches = modeData[mode].branches;

  branchNodes.forEach((node, index) => {
    node.classList.remove("is-running", "is-complete", "is-failed");
    if (index < branches.length) {
      node.querySelector("[data-branch-status]").textContent = "queued";
    }
  });
  resultNode.classList.remove("is-active");

  branches.forEach((branch, index) => {
    timers.push(window.setTimeout(() => {
      const node = branchNodes[index];
      node.classList.add("is-running");
      node.querySelector("[data-branch-status]").textContent = "running";
    }, 160 + index * 100));

    timers.push(window.setTimeout(() => {
      const node = branchNodes[index];
      node.classList.remove("is-running");
      node.classList.add(branch.outcome === "failed" ? "is-failed" : "is-complete");
      node.querySelector("[data-branch-status]").textContent = branch.status;
    }, 760 + index * 120));
  });

  timers.push(window.setTimeout(() => {
    resultNode.classList.add("is-active");
  }, 1100 + branches.length * 120));
}

function setMode(mode) {
  const data = modeData[mode];
  panel.dataset.mode = mode;
  panel.querySelector("[data-mode-label]").textContent = data.label;
  panel.querySelector("[data-mode-title]").textContent = data.title;
  panel.querySelector("[data-mode-description]").textContent = data.description;
  panel.querySelector("[data-demo-root]").textContent = data.root;
  resultNode.textContent = data.result;
  branchRow.dataset.count = String(data.branches.length);

  const list = panel.querySelector("[data-mode-list]");
  list.replaceChildren(...data.bullets.map((bullet) => {
    const item = document.createElement("li");
    item.textContent = bullet;
    return item;
  }));

  branchNodes.forEach((node, index) => {
    const branch = data.branches[index];
    node.hidden = !branch;
    if (!branch) return;
    node.querySelector("[data-branch-title]").textContent = branch.title;
    node.querySelector("[data-branch-body]").textContent = branch.body;
    node.querySelector("[data-branch-status]").textContent = branch.status;
  });

  modeButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.modeButton === mode));
  });

  replayBranches();
}

modeButtons.forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.modeButton));
});

replayButton.addEventListener("click", replayBranches);

const difficultyChart = document.querySelector(".difficulty-chart");
const chartObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      chartObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

chartObserver.observe(difficultyChart);

const demoVideo = document.querySelector(".demo-video");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (demoVideo && !prefersReducedMotion.matches) {
  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.play().catch(() => {});
      } else {
        entry.target.pause();
      }
    });
  }, { threshold: 0.45 });

  videoObserver.observe(demoVideo);
}

const navLinks = [...document.querySelectorAll(".site-nav a")];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
    });
  });
}, { rootMargin: "-35% 0px -55% 0px" });

sections.forEach((section) => sectionObserver.observe(section));
setMode("trial");
