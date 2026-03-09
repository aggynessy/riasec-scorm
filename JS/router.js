import { SCREENS } from "./config.js";

// Lazy import map for modules
const moduleLoaders = {
  attention: () => import("./modules/attention.js"),
  outcomes: () => import("./modules/outcomes.js"),
  recall: () => import("./modules/recall.js"),
  contentCarousel: () => import("./modules/contentCarousel.js"),
  guidance: () => import("./modules/guidance.js"),
  assessment: () => import("./modules/assessment.js"),
  results: () => import("./modules/results.js"),
  transition: () => import("./modules/transition.js"),
};

export function createRouter({ store, screenEl, audio, persistence, scorm }) {
  let currentModuleInstance = null;

  function getScreenIndex(screenId) {
    return SCREENS.findIndex(s => s.id === screenId);
  }

  function canNavigateTo(screenId) {
    const s = store.getState();
    return s.progress.unlockedScreenIds.includes(screenId);
  }

  async function mount(screenId, opts = {}) {
    const { force = true } = opts;

    // guard (allow forced mounts for reset/recovery)
    if (!force && !canNavigateTo(screenId)) return;

    // destroy previous
    if (currentModuleInstance?.destroy) {
      currentModuleInstance.destroy();
    }
    screenEl.innerHTML = "";

    const scr = SCREENS.find(s => s.id === screenId);
    const loader = moduleLoaders[scr.module];
    if (!loader) throw new Error(`Missing module loader: ${scr.module}`);

    const mod = await loader();
    currentModuleInstance = mod.createModule({ store, audio });

    currentModuleInstance.init(screenEl);

    // Voiceover hook (Phase 1 only: optional, safe)
    // We'll wire actual voiceover IDs in Phase 2 content polishing.
    // (Audio controller will simply fail quietly if user hasn't enabled audio.)
    // audio.playVoiceover(...) is triggered by modules in Phase 2.

    store.dispatch({ type: "NAVIGATE", screenId });

    // Persist after navigation (resume-safe)
    persistence.save(store.getState());

    // Set lesson location for resume in LMS
    if (scorm.enabled) scorm.setLessonLocation(screenId);
  }

  function next() {
    const s = store.getState();
    const idx = getScreenIndex(s.nav.currentScreenId);
    const next = SCREENS[idx + 1];
    if (!next) return;

    // Enforce forward-only gating: next must already be unlocked.
    // In Phase 1, modules expose a "Complete Step" button to unlock next.
    if (!canNavigateTo(next.id)) return;

    mount(next.id);
  }

  function back() {
    const s = store.getState();
    const idx = getScreenIndex(s.nav.currentScreenId);
    const prev = SCREENS[idx - 1];
    if (!prev) return;

    // Forward-only learning doesn’t mean no back button.
    // We allow going back to already-unlocked screens.
    if (!canNavigateTo(prev.id)) return;

    mount(prev.id);
  }

  function completeCurrentAndUnlockNext() {
    const s = store.getState();
    const idx = getScreenIndex(s.nav.currentScreenId);
    const next = SCREENS[idx + 1]?.id ?? null;

    store.dispatch({
      type: "SCREEN_COMPLETE",
      screenId: s.nav.currentScreenId,
      nextScreenId: next
    });

    persistence.save(store.getState());
  }

  return { mount, next, back, completeCurrentAndUnlockNext, canNavigateTo };
}