export function createModule() {

  let visited = new Set();
  let activeId = null;
  let completed = false;

  const objectives = [
    {
      id: "obj1",
      title: "Discover your RIASEC type",
      icon: "🔎",
      detail:
        "Discover your RIASEC personality type through an interactive assessment that explores your interests, preferences, and natural inclinations."
    },
    {
      id: "obj2",
      title: "Connect personality to careers",
      icon: "🔗",
      detail:
        "Understand how your unique personality type connects to specific career paths available in Kenya, from traditional roles to emerging opportunities."
    },
    {
      id: "obj3",
      title: "Identify your top 3 codes",
      icon: "🧭",
      detail:
        "Identify your top 3 Holland codes to make informed decisions about senior school pathway selection."
    },
  ];

  function maybeComplete(el) {
    if (completed) return;

    if (visited.size === objectives.length) {
      completed = true;

      el.dispatchEvent(
        new CustomEvent("module:complete", { bubbles: true })
      );
    }
  }

  function render(el) {

    const cards = objectives.map(o => `
      <button
        class="outcomeCard ${visited.has(o.id) ? "outcomeCard--done" : ""}"
        type="button"
        data-id="${o.id}"
        aria-expanded="${visited.has(o.id)}"
      >

        <div class="outcomeHeader">

          <div class="outcomeIcon">
            ${o.icon}
          </div>

          <div class="outcomeTitle">
            ${o.title}
          </div>

          <div class="outcomeTick">
            ${visited.has(o.id) ? "✔" : ""}
          </div>

        </div>

        <div class="outcomeHint">
          Tap here
        </div>

      </button>
    `).join("");

    const active = objectives.find(o => o.id === activeId);

    el.innerHTML = `
      <h1 class="h1">Your Learning Journey</h1>

      <p class="muted">
        Click all three milestones to reveal what you will achieve today.
      </p>

      <div class="panel card card--soft-blue" style="margin-top:12px;">

        <div class="outcomesGrid" style="margin-top:12px;">
          ${cards}
        </div>

      </div>

      <div class="revealBox" aria-live="polite">

        ${
          active
            ? `
              <div style="font-weight:800; font-size:1.1rem;">
                ${active.icon} ${active.title}
              </div>

              <div style="margin-top:8px;">
                ${active.detail}
              </div>
            `
            : `
              <div class="muted">
                Select a milestone to view details.
              </div>
            `
        }

      </div>

      <div class="panel" style="margin-top:12px;">

        <div style="font-weight:800;">
          Progress: ${visited.size} / ${objectives.length}
        </div>

        <div class="muted" style="margin-top:6px;">
          Next unlocks automatically after you have explored all outcomes.
        </div>

      </div>
    `;
  }

  function bind(el) {

    el.addEventListener("click", (e) => {

      const btn = e.target.closest("[data-id]");
      if (!btn) return;

      const id = btn.getAttribute("data-id");
      if (!id) return;

      visited.add(id);
      activeId = id;

      render(el);

      maybeComplete(el);

    });

  }

  return {
    init(el) {
      render(el);
      bind(el);
    },

    destroy() {}
  };

}