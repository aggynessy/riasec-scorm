// Central configuration for screens, audio placeholders, and future content.
// Phase 1: Keep it simple. We'll enrich content in Phase 2+.

export const AUDIO_CONFIG = {
  // Background music placeholder (you will provide file later)
  background: "assets/audio/bg-main.mp3",
  // Voiceover placeholders per module/screen
  voiceover: {
    attention: "assets/audio/voiceover/vo-01-attention.mp3",
    outcomes: "assets/audio/voiceover/vo-02-outcomes.mp3",
    recall: "assets/audio/voiceover/vo-03-recall.mp3",
    content: "assets/audio/voiceover/vo-04-content.mp3",
    guidance: "assets/audio/voiceover/vo-05-guidance.mp3",
    assessment: "assets/audio/voiceover/vo-06-assessment-intro.mp3",
    results: "assets/audio/voiceover/vo-07-results.mp3",
  },
  sfx: {
    click: "assets/audio/sfx-click.mp3",
    success: "assets/audio/sfx-success.mp3",
    transition: "assets/audio/sfx-transition.mp3",
  }
};

export const SCREENS = [
  { id: "attention", label: "Introduction", module: "attention", gated: true },
  { id: "outcomes", label: "Learning Outcomes", module: "outcomes", gated: true },
  { id: "recall", label: "Reflection Activity", module: "recall", gated: true },
  { id: "content", label: "RIASEC Types", module: "contentCarousel", gated: true },
  { id: "guidance", label: "Assessment Tips", module: "guidance", gated: true },
  { id: "assessment", label: "RIASEC Assessment", module: "assessment", gated: true },
  { id: "results", label: "Your Results", module: "results", gated: true },
];

// Phase 1 rule: strictly forward-only.
// Learner cannot open a screen unless unlocked by progression.
export const FLOW_CONFIG = {
  startScreenId: "attention",
  forwardOnly: true,
};