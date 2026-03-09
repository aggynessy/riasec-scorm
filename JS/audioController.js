// Central audio controller.
// Modules request playback by ID; controller manages overlap.
// Phase 1: skeleton only. We won't require audio files to exist yet.

export function createAudioController({ audioConfig, store }) {
  const bg = new Audio();
  const vo = new Audio();

  bg.loop = true;

  function applyVolumes() {
    const s = store.getState();
    const muted = s.audio.muted || !s.audio.enabled;
    bg.volume = muted ? 0 : s.audio.bgVolume;
    vo.volume = muted ? 0 : s.audio.voVolume;
  }

  function setBackground(src) {
    bg.src = src;
    applyVolumes();
  }

  async function playBackground() {
    applyVolumes();
    try { await bg.play(); } catch { /* Autoplay may be blocked until user enables */ }
  }

  function stopBackground() {
    bg.pause();
    bg.currentTime = 0;
  }

  function stopVoiceover() {
    vo.pause();
    vo.currentTime = 0;
  }

  async function playVoiceover(src) {
    stopVoiceover();
    vo.src = src;
    applyVolumes();
    try { await vo.play(); } catch { /* blocked until user gesture */ }
  }

  // Re-apply volumes on state changes
  store.subscribe(() => applyVolumes());

  return {
    setBackground,
    playBackground,
    stopBackground,
    playVoiceover,
    stopVoiceover,
  };
}