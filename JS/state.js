// A tiny predictable state store (no libraries).
// - Single source of truth
// - Subscribe to changes
// - Dispatch actions to update state
// Phase 1 includes only what we need for nav + persistence scaffolding.

export function createStore(initialState) {
  let state = structuredClone(initialState);
  const listeners = new Set();

  function getState() {
    return state;
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function setState(next) {
    state = next;
    listeners.forEach((fn) => fn(state));
  }

  function dispatch(action) {
    // Central reducer-like switch
    const prev = state;

    switch (action.type) {
      case "APP_READY": {
        setState({ ...prev, appReady: true });
        break;
      }

      case "NAVIGATE": {
        setState({ ...prev, nav: { ...prev.nav, currentScreenId: action.screenId } });
        break;
      }

      case "SCREEN_COMPLETE": {
        const completed = new Set(prev.progress.completedScreenIds);
        completed.add(action.screenId);

        // Unlock next screen if exists
        const unlocked = new Set(prev.progress.unlockedScreenIds);
        const next = action.nextScreenId;
        if (next) unlocked.add(next);

        setState({
          ...prev,
          progress: {
            ...prev.progress,
            completedScreenIds: [...completed],
            unlockedScreenIds: [...unlocked],
          }
        });
        break;
      }

      case "TOGGLE_SIDEBAR": {
        setState({ ...prev, ui: { ...prev.ui, sidebarOpen: !prev.ui.sidebarOpen } });
        break;
      }

      case "AUDIO_ENABLED": {
        setState({ ...prev, audio: { ...prev.audio, enabled: true } });
        break;
      }

      case "HYDRATE_STATE": {
        // Replace state (used for resume)
        setState({ ...action.state, hydrated: true });
        break;
      }

      default:
        // Unknown actions are ignored (safe default)
        break;
    }
  }

  return { getState, subscribe, dispatch };
}

export const DEFAULT_STATE = {
  appReady: false,
  hydrated: false,

  nav: {
    currentScreenId: "attention",
  },

  ui: {
    sidebarOpen: true, // desktop default; on mobile we toggle
  },

  audio: {
    enabled: false,     // user must enable (autoplay restrictions)
    bgVolume: 0.25,
    voVolume: 1.0,
    muted: false,
  },

  // Progress + gating
  progress: {
    unlockedScreenIds: ["attention"],
    completedScreenIds: [],
  },

  // Placeholders for later phases
  data: {
    recall: null,
    assessmentResponses: { R: [], I: [], A: [], S: [], E: [], C: [] },
    scores: null,
    top3: null,
    track: null,
    recommendations: null,
  }
};