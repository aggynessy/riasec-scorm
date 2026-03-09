import { AUDIO_CONFIG, FLOW_CONFIG, SCREENS } from "./config.js";
import { createStore, DEFAULT_STATE } from "./state.js";
import { renderShell, renderSidebar, setFooterStatus, setProgressBadge } from "./uiShell.js";
import { createScormAdapter } from "./scorm/scormAdapter.js";
import { createPersistence } from "./persistence.js";
import { createAudioController } from "./audioController.js";
import { createRouter } from "./router.js";
import { createModalController } from "./modal.js";

let interactionArmed = false;
(function main() {
  const root = document.getElementById("app");

  // 1) SCORM adapter
  const scorm = createScormAdapter();
  if (scorm.enabled) scorm.initialize();

  // 2) Store
  const store = createStore({
    ...DEFAULT_STATE,
    nav: { currentScreenId: FLOW_CONFIG.startScreenId }
  });

  // 3) Persistence
  const persistence = createPersistence({ scorm });

  // 4) Attempt resume (SCORM first, else localStorage)
    const saved = persistence.load();
    if (saved) {
      // 1) Merge safely with defaults (deep-ish merge for nested objects)
      const hydrated = {
        ...DEFAULT_STATE,
        ...saved,
        nav: { ...DEFAULT_STATE.nav, ...(saved.nav || {}) },
        ui: { ...DEFAULT_STATE.ui, ...(saved.ui || {}) },
        audio: { ...DEFAULT_STATE.audio, ...(saved.audio || {}) },
        progress: { ...DEFAULT_STATE.progress, ...(saved.progress || {}) },
        data: { ...DEFAULT_STATE.data, ...(saved.data || {}) },
      };

      // 2) Validate current screen
      const validIds = SCREENS.map(s => s.id);
      if (!validIds.includes(hydrated.nav.currentScreenId)) {
        hydrated.nav.currentScreenId = FLOW_CONFIG.startScreenId;
      }

      // 3) Ensure current screen is unlocked (prevents blank mounts)
      const unlocked = new Set(hydrated.progress.unlockedScreenIds || []);
      unlocked.add(FLOW_CONFIG.startScreenId);
      unlocked.add(hydrated.nav.currentScreenId);

      hydrated.progress.unlockedScreenIds = [...unlocked];

      store.dispatch({ type: "HYDRATE_STATE", state: hydrated });
    }

  // 5) Render shell
  renderShell(root);

  //  Form confirmation dialogue box
  const modal = createModalController();

  // 6) Element refs
  const screenEl = root.querySelector("#screen");
  const sideNavList = root.querySelector("#sideNavList");
  const progressBadge = root.querySelector("#progressBadge");
  const footerStatus = root.querySelector("#footerStatus");

  const btnBack = root.querySelector("#btnBack");
  const btnNext = root.querySelector("#btnNext");
  const btnSidebar = root.querySelector("#btnSidebar");
  const btnEnableAudio = root.querySelector("#btnEnableAudio");
  const btnResetApp = root.querySelector("#btnResetApp");

  // 7) Audio controller skeleton
  const audio = createAudioController({ audioConfig: AUDIO_CONFIG, store });
  audio.setBackground(AUDIO_CONFIG.background);

  // 8) Router
  const router = createRouter({ store, screenEl, audio, persistence, scorm });

  // 9) UI reactive updates
  function computeProgressPct(state) {
    const total = SCREENS.length;
    const done = state.progress.completedScreenIds.length;
    return Math.round((done / total) * 100);
  }

  function updateUi(state) {
    renderSidebar({ listEl: sideNavList, store });

    const pct = computeProgressPct(state);
    setProgressBadge(progressBadge, pct);

    // Enable Next only if next screen is unlocked
    const currentIdx = SCREENS.findIndex(s => s.id === state.nav.currentScreenId);
    const nextId = SCREENS[currentIdx + 1]?.id;
    btnNext.disabled = !nextId || !router.canNavigateTo(nextId);

    // Back enabled if previous unlocked
    const prevId = SCREENS[currentIdx - 1]?.id;
    btnBack.disabled = !prevId || !router.canNavigateTo(prevId);
  }

  store.subscribe(updateUi);
  updateUi(store.getState());

  // 10) Sidebar click handling (no inline handlers)
  sideNavList.addEventListener("click", (e) => {
    const item = e.target.closest("[data-nav-target]");
    if (!item) return;

    // Ignore locked items
    if (item.getAttribute("aria-disabled") === "true") return;

    const targetId = item.getAttribute("data-nav-target");
    if (!targetId) return;

    router.mount(targetId);
    setFooterStatus(footerStatus, `Opened: ${targetId}`);
  });

  // 11) Footer nav
  btnNext.addEventListener("click", () => router.next());
  btnBack.addEventListener("click", () => router.back());

  // 12) Sidebar toggle (mobile)
  btnSidebar.addEventListener("click", () => {
    store.dispatch({ type: "TOGGLE_SIDEBAR" });
    const s = store.getState();

    // toggle a shell class (better than inline style)
    const shellEl = root.querySelector(".shell");
    if (!shellEl) return;

    shellEl.classList.toggle("shell--sidebar-collapsed", !s.ui.sidebarOpen);
  });

  // 13) Enable audio (user gesture to satisfy autoplay policies)
  btnEnableAudio.addEventListener("click", async () => {
    store.dispatch({ type: "AUDIO_ENABLED" });
    await audio.playBackground();
    setFooterStatus(footerStatus, "Audio enabled.");
  });
// Modal rest handler function
  btnResetApp.addEventListener("click", async () => {
    const ok = await modal.confirm({
      title: "Restart Lesson?",
      message: "This will clear all your progress and start from the beginning.",
      okText: "Restart",
      cancelText: "Cancel",
    });

    if (!ok) return;

    persistence.clear();

    try {
      audio.stopVoiceover();
      audio.stopBackground();
    } catch {}

    setFooterStatus(footerStatus, "Restarting…");

    try {
      // Soft reset (attempt)
      const resetState = structuredClone(DEFAULT_STATE);
      resetState.nav.currentScreenId = FLOW_CONFIG.startScreenId;
      resetState.progress.unlockedScreenIds = [FLOW_CONFIG.startScreenId];
      resetState.progress.completedScreenIds = [];

      store.dispatch({ type: "HYDRATE_STATE", state: resetState });

      // Clear old content
      screenEl.innerHTML = "";

      // Try remount
      await router.mount(FLOW_CONFIG.startScreenId, { force: true });

      setFooterStatus(footerStatus, "Restarted. Progress cleared.");
    } catch (err) {
      // Hard reset (guaranteed)
      // Use replace() so LMS doesn’t keep a back-stack entry.
      window.location.replace(window.location.href);
    }
  });

  // 14) Module completion event (modules bubble this)
  screenEl.addEventListener("module:complete", () => {
    router.completeCurrentAndUnlockNext();
    const s = store.getState();
    setFooterStatus(footerStatus, `Completed: ${s.nav.currentScreenId}. Next unlocked.`);
    updateUi(s);
  });

  
  // Re-arm interaction completion each time a new screen mounts
  store.subscribe((state) => {
    interactionArmed = true;
  });

  // 15) Save on unload (extra safety)
  window.addEventListener("beforeunload", () => {
    persistence.save(store.getState());
    if (scorm.enabled) scorm.commit();
  });

  // 16) Mount initial screen
  const startId = store.getState().nav.currentScreenId;
  router.mount(startId);

  store.dispatch({ type: "APP_READY" });
})();