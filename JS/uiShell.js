import { SCREENS } from "./config.js";

export function renderShell(rootEl) {
  rootEl.innerHTML = `
    <div class="shell min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-slate-50 to-slate-100">
      <header class="shell__header bg-white/80 backdrop-blur border-b border-slate-200">
        <div class="shell__header-inner flex items-center gap-4 max-w-6xl mx-auto px-4 py-3">
          <div class="shell__brand flex items-center gap-3">
            <div class="shell__logo shrink-0" aria-hidden="true"></div>
            <div>
              <div class="shell__title text-slate-900 tracking-tight">Careerpedia • RIASEC Assessment</div>
              <div class="shell__subtitle text-slate-600">Discover your career DNA</div>
            </div>
          </div>

          <div class="ml-auto flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              id="btnSidebar"
              class="btn btn--ghost inline-flex items-center justify-center rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-sm sm:text-base font-semibold text-slate-700 hover:bg-slate-100 hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50"
              type="button"
              aria-controls="sidebar"
            >
              ☰ Menu
            </button>

            <button
              id="btnResetApp"
              class="btn btn--ghost inline-flex items-center justify-center rounded-full border border-slate-200 bg-white/70 px-3 sm:px-4 py-2 text-sm sm:text-base font-semibold text-slate-700 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50"
              type="button"
              title="Restart from the beginning"
            >
              ↻ Restart
            </button>

            <button
              id="btnEnableAudio"
              class="btn btn--secondary inline-flex items-center justify-center rounded-full bg-sky-600 px-4 sm:px-5 py-2 text-sm sm:text-base font-semibold text-white shadow-sm hover:bg-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50"
              type="button"
            >
              Enable Audio
            </button>
          </div>
        </div>
      </header>

      <main class="shell__main max-w-6xl mx-auto w-full px-4 py-4 flex-1 grid gap-4 md:grid-cols-[320px,1fr] items-stretch">
        <aside
          id="sidebar"
          class="card sidebar bg-white/90 backdrop-blur shadow-sm border border-slate-200"
          aria-label="Module navigation"
        >
          <div class="card__pad space-y-3">
            <div class="progressHeader flex items-center justify-between rounded-xl bg-gradient-to-r from-orange-400 to-amber-400 px-4 py-3 text-white shadow-sm">
              <div class="h2 text-base sm:text-lg font-semibold tracking-tight">Your Progress</div>
              <span
                id="progressBadge"
                class="badge progressPct inline-flex items-center justify-center rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-orange-600 border border-orange-200"
              >
                0%
              </span>
            </div>

            <ul
              id="sideNavList"
              class="sideNav__list mt-3 flex flex-col gap-2 text-sm sm:text-[0.95rem]"
            ></ul>

            <p class="muted mt-3 text-xs sm:text-[0.8rem] text-slate-600">
              Locked steps unlock as you progress.
            </p>
          </div>
        </aside>

        <section class="content card relative overflow-hidden bg-white/95 backdrop-blur shadow-sm border border-slate-200 rounded-2xl">
          <div class="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.10),_transparent_60%)]"></div>
          <div class="stage fadeUp relative z-[1] px-4 sm:px-6 py-4 sm:py-5">
            <div id="screen" class="flex-1"></div>
            <div class="mt-4 flex items-center justify-between gap-3 text-xs sm:text-sm">
              <div id="footerStatus" class="muted text-[11px] sm:text-xs text-slate-600">
                Ready.
              </div>
              <div class="flex items-center gap-2">
                <button
                  id="btnBack"
                  class="btn btn--ghost inline-flex items-center justify-center rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50"
                  type="button"
                >
                  Back
                </button>
                <button
                  id="btnNext"
                  class="btn btn--primary inline-flex items-center justify-center rounded-full bg-orange-500 px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50"
                  type="button"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
            <!-- App Modal (custom confirm/alert) -->
      <div id="appModal" class="modal" role="dialog" aria-modal="true" aria-hidden="true">
        <div class="modal__backdrop" data-modal-close></div>

        <div class="modal__panel" role="document" aria-labelledby="modalTitle" aria-describedby="modalDesc">
          <div class="modal__header">
            <div id="modalTitle" class="modal__title">Title</div>
            <button id="modalCloseBtn" class="btn btn--ghost modal__close" type="button" aria-label="Close">
              ✕
            </button>
          </div>

          <div id="modalDesc" class="modal__body">Message</div>

          <div class="modal__actions">
            <button id="modalCancelBtn" class="btn btn--ghost" type="button">Cancel</button>
            <button id="modalOkBtn" class="btn btn--primary" type="button">OK</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderSidebar({ listEl, store }) {
  const s = store.getState();
  const current = s.nav.currentScreenId;
  const unlocked = new Set(s.progress.unlockedScreenIds);
  const completed = new Set(s.progress.completedScreenIds);

  listEl.innerHTML = SCREENS.map((scr) => {
    const isUnlocked = unlocked.has(scr.id);
    const isDone = completed.has(scr.id);
    const isActive = scr.id === current;

    const dotClass =
      isDone ? "stateDot stateDot--done" :
      isActive ? "stateDot stateDot--active" :
      !isUnlocked ? "stateDot stateDot--locked" :
      "stateDot";

    const pill =
      isDone ? `<span class="pill pill--done">Done</span>` :
      isActive ? `<span class="pill pill--active">Active</span>` :
      !isUnlocked ? `<span class="pill pill--locked">Locked</span>` :
      `<span class="pill">Open</span>`;

    return `
      <li class="sideNav__item flex items-center justify-between gap-3 rounded-xl border bg-white/90 px-3 py-2 shadow-sm hover:border-sky-200 hover:bg-sky-50 transition-colors text-slate-800"
          data-nav-target="${scr.id}"
          ${isUnlocked ? "" : 'aria-disabled="true"'}
          style="${isUnlocked ? "cursor:pointer;" : "opacity:0.6; cursor:not-allowed;"}">
        <div class="sideNav__left flex items-center gap-3">
          <span class="${dotClass}" aria-hidden="true"></span>
          <div>
            <div class="font-semibold text-sm leading-tight text-slate-900">${scr.label}</div>
            <div class="muted text-[11px] text-slate-500 mt-0.5">${scr.id}</div>
          </div>
        </div>
        ${pill}
      </li>
    `;
  }).join("");
}

export function setFooterStatus(el, text) {
  el.textContent = text;
}

export function setProgressBadge(el, pct) {
  el.textContent = `${pct}%`;
}