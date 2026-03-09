export function createModule() {
  return {
    init(el) {
      el.innerHTML = `
        <h1 class="h1">Transition</h1>
        <p class="muted">Future: transition to next psychometric test module.</p>
      `;
    },
    destroy() {}
  };
}