// Persistence rules:
// - If SCORM is available -> use suspend_data as primary storage
// - Else -> use localStorage as fallback (useful in dev / preview)
//
// We store a minimal but sufficient state snapshot.

const LS_KEY = "riasec_progress_v1";

export function createPersistence({ scorm }) {
  function serialize(state) {
    // Keep only what we need to resume safely.
    // (We can recompute derived values later.)
    const snapshot = {
      nav: state.nav,
      ui: { sidebarOpen: state.ui.sidebarOpen },
      audio: { enabled: state.audio.enabled, muted: state.audio.muted },
      progress: state.progress,
      data: state.data,
    };
    return JSON.stringify(snapshot);
  }

  function deserialize(str) {
    try { return JSON.parse(str); } catch { return null; }
  }

  function save(state) {
    const payload = serialize(state);

    if (scorm.enabled) {
      scorm.setSuspendData(payload);
      scorm.setLessonLocation(state.nav.currentScreenId);
      scorm.commit();
      return;
    }

    localStorage.setItem(LS_KEY, payload);
  }

  function load() {
    if (scorm.enabled) {
      const str = scorm.getSuspendData();
      const parsed = str ? deserialize(str) : null;
      return parsed;
    }

    const str = localStorage.getItem(LS_KEY);
    return str ? deserialize(str) : null;
  }

  function clear() {
    // Always clear localStorage fallback too (even in SCORM mode)
    localStorage.removeItem(LS_KEY);

    if (scorm.enabled) {
      scorm.setSuspendData("");                 // wipe saved state
      scorm.setLessonLocation("attention");     // optional: reset bookmark
      scorm.setCompletion("incomplete");        // optional: reset completion state
      scorm.commit();
    }
  }

  return { save, load, clear };
}