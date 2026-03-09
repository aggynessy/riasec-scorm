export function createModule() {

  const tips = [
    { id: "t1", title: "Be Honest", icon: "❤️", reveal: "Choose based on what truly interests you, not what sounds impressive or what others expect." },
    { id: "t2", title: "Think Naturally", icon: "🧠", reveal: "Focus on activities that energise you and make time fly by." },
    { id: "t3", title: "Consider Free Time", icon: "🕒", reveal: "Your hobbies and leisure activities often reveal your natural interests." },
    { id: "t4", title: "Multiple Types", icon: "⭕", reveal: "Most people are a combination of 2–3 personality types." },
    { id: "t5", title: "Focus on Interests", icon: "🎯", reveal: "Think beyond school subjects and consider what you enjoy in the wider world." },
    { id: "t6", title: "Take Your Time", icon: "⏳", reveal: "Reflect on each question and trust your first instinct." },
  ];

  const PAGE_SIZE = 3;

  let opened = new Set();
  let page = 0;
  let completed = false;

  function totalPages() {
    return Math.ceil(tips.length / PAGE_SIZE);
  }

  function visibleTips() {
    const start = page * PAGE_SIZE;
    return tips.slice(start, start + PAGE_SIZE);
  }

  function maybeComplete(el) {
    if (completed) return;

    if (opened.size === tips.length) {
      completed = true;
      el.dispatchEvent(new CustomEvent("module:complete", { bubbles: true }));
    }
  }

  function render(el) {

    const cards = visibleTips().map(t => `
      <div class="guidanceCard ${opened.has(t.id) ? "guidanceCard--open" : ""}"
           data-tip="${t.id}"
           aria-expanded="${opened.has(t.id)}">

        <div class="guidanceHeader">

          <div class="guidanceIcon">${t.icon}</div>

          <div class="guidanceTitle">${t.title}</div>

          <div class="guidanceState">
            ${opened.has(t.id) ? "✔" : "+"}
          </div>

        </div>

        <div class="guidanceBody">
          ${t.reveal}
        </div>

      </div>
    `).join("");

    el.innerHTML = `
      <h1 class="h1">Assessment Success Strategies</h1>

      <p class="muted">
        Click each card to reveal the advice. Open cards stay visible.
      </p>

      <div class="guidanceGrid">
        ${cards}
      </div>

      <div class="guidancePager panel" style="margin-top:12px; display:flex; justify-content:space-between;">

        <button class="btn btn--ghost" id="prevTips" ${page === 0 ? "disabled" : ""}>
          ← Previous
        </button>

        <div style="font-weight:800;">
          Page ${page + 1} of ${totalPages()}
        </div>

        <button class="btn btn--ghost" id="nextTips" ${page === totalPages() - 1 ? "disabled" : ""}>
          Next →
        </button>

      </div>

      <div class="panel" style="margin-top:12px;">
        <div style="font-weight:900;">Viewed: ${opened.size} / ${tips.length}</div>
      </div>
    `;
  }

  function bind(el) {

    el.addEventListener("click", (e) => {

      const card = e.target.closest("[data-tip]");

      if (card) {
        const id = card.getAttribute("data-tip");

        if (!opened.has(id)) {
          opened.add(id);
        }

        render(el);
        maybeComplete(el);
        return;
      }

      if (e.target.id === "nextTips") {
        page++;
        render(el);
      }

      if (e.target.id === "prevTips") {
        page--;
        render(el);
      }

    });

  }

  return {

    init(el) {

      opened = new Set();
      page = 0;
      completed = false;

      render(el);
      bind(el);

    },

    destroy(){}

  };

}