const navigationToggle = document.querySelector(".nav-toggle");
const navigationLinks = document.querySelector(".nav-links");
const siteHeader = document.querySelector(".site-header");

if (siteHeader) {
  const progressBar = document.createElement("div");
  progressBar.className = "scroll-progress";
  progressBar.setAttribute("aria-hidden", "true");
  siteHeader.append(progressBar);

  let scrollFrame = 0;
  const updateScrollState = () => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
    scrollFrame = 0;
  };

  window.addEventListener("scroll", () => {
    if (!scrollFrame) {
      scrollFrame = window.requestAnimationFrame(updateScrollState);
    }
  }, { passive: true });

  window.addEventListener("resize", updateScrollState);
  updateScrollState();
}

if (navigationToggle && navigationLinks) {
  navigationToggle.addEventListener("click", () => {
    const isExpanded = navigationToggle.getAttribute("aria-expanded") === "true";
    navigationToggle.setAttribute("aria-expanded", String(!isExpanded));
    navigationLinks.classList.toggle("is-open", !isExpanded);
  });

  navigationLinks.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      navigationToggle.setAttribute("aria-expanded", "false");
      navigationLinks.classList.remove("is-open");
    }
  });
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (!reduceMotion && "IntersectionObserver" in window) {
  const revealTargets = document.querySelectorAll(
    ".hero > *, .page-hero > *, .section-heading, .intro-layout, .section-topline, .project-card, .about-aside, .about-copy, .interest-list button"
  );
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -36px 0px" });

  revealTargets.forEach((target, index) => {
    target.classList.add("reveal");
    if (target.matches(".home-portrait, .about-aside")) {
      target.classList.add("reveal-from-left");
    }
    if (target.matches(".project-card, .interest-list button")) {
      target.style.setProperty("--reveal-delay", `${(index % 4) * 90}ms`);
    }
    revealObserver.observe(target);
  });

  document.documentElement.classList.add("motion-ready");
}

if (!reduceMotion && finePointer) {
  let pointerFrame = 0;
  window.addEventListener("pointermove", (event) => {
    if (pointerFrame) {
      window.cancelAnimationFrame(pointerFrame);
    }
    pointerFrame = window.requestAnimationFrame(() => {
      document.documentElement.style.setProperty("--pointer-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--pointer-y", `${event.clientY}px`);
      pointerFrame = 0;
    });
  }, { passive: true });
}

const gameStorageKey = "aslan-portfolio-journey-v1";
const pageIds = ["home", "about", "projects"];
const questDefinitions = [
  { id: "tour", title: "The Grand Tour", description: "Visit Home, About and Projects.", goal: 3, reward: 50, field: "visitedPages" },
  { id: "slow-explorer", title: "The Slow Explorer", description: "Discover all five sections as you scroll.", goal: 5, reward: 50, field: "discoveredSections" },
  { id: "curator", title: "The Collector's Cabinet", description: "Collect all three project cards.", goal: 3, reward: 75, field: "collectibles" },
  { id: "curious-touch", title: "A Curious Touch", description: "Try all four interests on the About page.", goal: 4, reward: 40, field: "exploredInterests" }
];
const questBadges = [
  { id: "tour", icon: "⌖", name: "Wayfinder" },
  { id: "slow-explorer", icon: "◉", name: "Slow Eye" },
  { id: "curator", icon: "✦", name: "Curator" },
  { id: "curious-touch", icon: "✧", name: "Curious" },
  { id: "secret-spark", icon: "✳", name: "Secret" }
];
const pageName = (() => {
  const fileName = window.location.pathname.split("/").pop();
  if (fileName === "about.html") return "about";
  if (fileName === "projects.html") return "projects";
  return "home";
})();
const defaultGameState = () => ({
  xp: 0,
  visitedPages: [],
  discoveredSections: [],
  collectibles: [],
  exploredInterests: [],
  secrets: [],
  claimedQuests: []
});

let storageAvailable = true;
let storageWarning = "";
let gameState = defaultGameState();

try {
  const savedProgress = window.localStorage.getItem(gameStorageKey);
  if (savedProgress) {
    try {
      const savedState = JSON.parse(savedProgress);
      if (savedState && typeof savedState === "object") {
        const validList = (value) => Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
        gameState = {
          xp: Number.isFinite(savedState.xp) && savedState.xp >= 0 ? Math.floor(savedState.xp) : 0,
          visitedPages: validList(savedState.visitedPages).filter((page) => pageIds.includes(page)),
          discoveredSections: validList(savedState.discoveredSections),
          collectibles: validList(savedState.collectibles),
          exploredInterests: validList(savedState.exploredInterests),
          secrets: validList(savedState.secrets),
          claimedQuests: validList(savedState.claimedQuests).filter((quest) => questDefinitions.some((definition) => definition.id === quest))
        };
      }
    } catch (error) {
      storageWarning = "A damaged journey save was found. New progress will be saved from here.";
    }
  }
} catch (error) {
  storageAvailable = false;
  storageWarning = "Journey progress is temporary because browser storage is unavailable.";
}

document.body.insertAdjacentHTML("beforeend", `
  <aside class="game-widget" aria-label="Portfolio journey">
    <button class="game-toggle" type="button" aria-expanded="false" aria-controls="game-panel">
      <span class="game-emblem" aria-hidden="true">✦</span>
      <span class="game-toggle-copy">
        <span class="game-kicker">PORTFOLIO JOURNEY</span>
        <strong class="game-level-label">Level 1 · Curious</strong>
        <span class="game-mini-progress" aria-hidden="true"><span></span></span>
      </span>
      <span class="game-xp">0 XP</span>
    </button>
    <section class="game-panel" id="game-panel" aria-label="Your journey journal" hidden>
      <div class="game-panel-heading">
        <div><p class="eyebrow">YOUR JOURNEY</p><h2>Field journal</h2></div>
        <button class="game-close" type="button" aria-label="Close journey journal">×</button>
      </div>
      <div class="game-total"><strong class="game-total-xp">0 XP</strong><span class="game-total-level">Level 1 · Curious</span></div>
      <div class="game-meter" role="progressbar" aria-label="Progress to next level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>
      <h3 class="game-subheading">Open quests</h3>
      <ul class="quest-list"></ul>
      <div class="badge-heading"><h3 class="game-subheading">Keepsakes</h3><span class="badge-count">0 / 5</span></div>
      <div class="badge-grid"></div>
    </section>
  </aside>
  <div class="game-toast" role="status" aria-live="polite" aria-atomic="true"></div>
`);

const gameWidget = document.querySelector(".game-widget");
const gameToggle = document.querySelector(".game-toggle");
const gamePanel = document.querySelector(".game-panel");
const gameClose = document.querySelector(".game-close");
const gameToast = document.querySelector(".game-toast");
const questList = document.querySelector(".quest-list");
const badgeGrid = document.querySelector(".badge-grid");
let toastTimeout = 0;

const questsMarkup = questDefinitions.map((quest) => `
  <li class="quest-item" data-quest="${quest.id}">
    <div class="quest-line"><strong>${quest.title}</strong><span class="quest-progress">0 / ${quest.goal}</span></div>
    <p>${quest.description} · +${quest.reward} XP</p>
    <div class="game-meter" aria-hidden="true"><span></span></div>
  </li>
`).join("");

const badgesMarkup = questBadges.map((badge) => `
  <div class="game-badge" data-badge="${badge.id}" aria-label="${badge.name} badge locked">
    <span aria-hidden="true">${badge.icon}</span><strong>${badge.name}</strong>
  </div>
`).join("");

questList.innerHTML = questsMarkup;
badgeGrid.innerHTML = badgesMarkup;

function showGameToast(message) {
  gameToast.textContent = message;
  gameToast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => gameToast.classList.remove("is-visible"), 3600);
}

function saveGameState() {
  if (!storageAvailable) return;
  try {
    window.localStorage.setItem(gameStorageKey, JSON.stringify(gameState));
  } catch (error) {
    storageAvailable = false;
    showGameToast("Journey progress could not be saved in this browser.");
  }
}

function getLevel() {
  const level = Math.floor(gameState.xp / 100) + 1;
  const ranks = ["Curious", "Explorer", "Maker", "Visionary", "Luminary"];
  return { level, rank: ranks[Math.min(level - 1, ranks.length - 1)], progress: gameState.xp % 100 };
}

function updateGameDisplay() {
  const level = getLevel();
  const label = `Level ${level.level} · ${level.rank}`;
  document.querySelector(".game-level-label").textContent = label;
  document.querySelector(".game-total-level").textContent = label;
  document.querySelector(".game-xp").textContent = `${gameState.xp} XP`;
  document.querySelector(".game-total-xp").textContent = `${gameState.xp} XP`;
  document.querySelector(".game-mini-progress > span").style.width = `${level.progress}%`;

  const levelMeter = document.querySelector(".game-total + .game-meter");
  levelMeter.setAttribute("aria-valuenow", String(level.progress));
  levelMeter.querySelector("span").style.width = `${level.progress}%`;

  questDefinitions.forEach((quest) => {
    const progress = Math.min(quest.goal, gameState[quest.field].length);
    const item = questList.querySelector(`[data-quest="${quest.id}"]`);
    item.classList.toggle("is-complete", progress === quest.goal);
    item.querySelector(".quest-progress").textContent = `${progress} / ${quest.goal}`;
    item.querySelector(".game-meter > span").style.width = `${(progress / quest.goal) * 100}%`;
  });

  let unlockedBadges = 0;
  questBadges.forEach((badge) => {
    const unlocked = badge.id === "secret-spark"
      ? gameState.secrets.includes("hidden-spark")
      : gameState.claimedQuests.includes(badge.id);
    const element = badgeGrid.querySelector(`[data-badge="${badge.id}"]`);
    element.classList.toggle("is-unlocked", unlocked);
    element.setAttribute("aria-label", `${badge.name} badge ${unlocked ? "unlocked" : "locked"}`);
    if (unlocked) unlockedBadges += 1;
  });
  document.querySelector(".badge-count").textContent = `${unlockedBadges} / ${questBadges.length}`;

  document.querySelectorAll(".project-stamp").forEach((stamp) => {
    const collected = gameState.collectibles.includes(stamp.dataset.projectId);
    stamp.classList.toggle("is-collected", collected);
    stamp.setAttribute("aria-pressed", String(collected));
    stamp.textContent = collected ? "✦ Collected" : "✧ Collect · 25 XP";
  });

  document.querySelectorAll(".interest-list button").forEach((interest) => {
    const collected = gameState.exploredInterests.includes(interest.dataset.interestId);
    interest.classList.toggle("is-explored", collected);
    interest.setAttribute("aria-pressed", String(collected));
  });

  const secretSpark = document.querySelector(".secret-spark");
  if (secretSpark) {
    const found = gameState.secrets.includes("hidden-spark");
    secretSpark.classList.toggle("is-collected", found);
    secretSpark.setAttribute("aria-pressed", String(found));
  }
}

function recordActivity(field, key, points, message) {
  if (gameState[field].includes(key)) return;

  gameState[field].push(key);
  gameState.xp += points;
  const announcements = [`${message} · +${points} XP`];

  questDefinitions.forEach((quest) => {
    if (gameState[quest.field].length >= quest.goal && !gameState.claimedQuests.includes(quest.id)) {
      gameState.claimedQuests.push(quest.id);
      gameState.xp += quest.reward;
      announcements.push(`${quest.title} complete · +${quest.reward} XP`);
    }
  });

  saveGameState();
  updateGameDisplay();
  showGameToast(announcements.join("  "));
}

document.querySelectorAll(".project-card:not(.project-card-note)").forEach((card) => {
  const title = card.querySelector("h2, h3")?.textContent.trim();
  const copy = card.querySelector(".project-card-copy");
  if (!title || !copy) return;

  const stamp = document.createElement("button");
  stamp.className = "project-stamp";
  stamp.type = "button";
  stamp.dataset.projectId = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  stamp.setAttribute("aria-pressed", "false");
  stamp.addEventListener("click", () => {
    recordActivity("collectibles", stamp.dataset.projectId, 25, `${title} collected`);
  });
  copy.append(stamp);
});

document.querySelectorAll(".interest-list button").forEach((interest, index) => {
  interest.dataset.interestId = `interest-${index + 1}`;
  interest.setAttribute("aria-pressed", "false");
  interest.addEventListener("click", () => {
    const interestName = interest.textContent.trim();
    recordActivity("exploredInterests", interest.dataset.interestId, 10, `${interestName} explored`);
  });
});

const secretSpark = document.querySelector(".secret-spark");
if (secretSpark) {
  secretSpark.setAttribute("aria-pressed", "false");
  secretSpark.addEventListener("click", () => {
    recordActivity("secrets", "hidden-spark", 25, "Secret spark found");
  });
}

gameToggle.addEventListener("click", () => {
  const isOpen = gameToggle.getAttribute("aria-expanded") === "true";
  gameToggle.setAttribute("aria-expanded", String(!isOpen));
  gamePanel.hidden = isOpen;
  gameWidget.classList.toggle("is-open", !isOpen);
});

gameClose.addEventListener("click", () => {
  gamePanel.hidden = true;
  gameToggle.setAttribute("aria-expanded", "false");
  gameWidget.classList.remove("is-open");
  gameToggle.focus();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !gamePanel.hidden) {
    gamePanel.hidden = true;
    gameToggle.setAttribute("aria-expanded", "false");
    gameWidget.classList.remove("is-open");
    gameToggle.focus();
  }
});

const pageLink = document.querySelector('.nav-links a[aria-current="page"]');
const pageLabel = pageLink ? pageLink.textContent.trim() : "Home";
recordActivity("visitedPages", pageName, 20, `${pageLabel} discovered`);

const journeySections = document.querySelectorAll("main .section");
if ("IntersectionObserver" in window) {
  const discoveryObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const sectionIndex = Array.from(journeySections).indexOf(entry.target);
        const sectionTitle = entry.target.querySelector("h2")?.innerText.trim().replace(/\s+/g, " ") || "A new section";
        recordActivity("discoveredSections", `${pageName}-section-${sectionIndex + 1}`, 10, `${sectionTitle} discovered`);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -10% 0px" });

  journeySections.forEach((section) => discoveryObserver.observe(section));
}

updateGameDisplay();
if (storageWarning) showGameToast(storageWarning);
