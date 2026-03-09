export function createModule() {
  function complete(el) {
    el.dispatchEvent(new CustomEvent("module:complete", { bubbles: true }));
  }

  return {
    init(el) {
      el.innerHTML = `
        <div class="stack">
          <div class="heroRow">
            <div class="panel card card--soft-orange">
              <div class="cardTitle">Discover Your Perfect Career Match</div>
              <p class="lede">
                Three students, three different passions, one common secret…
                Today, you’ll uncover your personality type and careers that could fit you.
              </p>

              <div class="panel card card--soft-grey" style="margin-top:28px;">
                <div style="font-weight:900; margin-bottom:4px;">Ready to begin?</div>
                <p class="muted" style="margin-top:4px; line-height:1.6;">
                  Click the button below to start your journey.
                </p>

                <button
                  id="startBtn"
                  class="btn btn--primary"
                  type="button"
                  style="margin-top:24px; padding:10px 16px; font-size:0.95rem;"
                >
                  Start Your Journey
                </button>
              </div>
            </div>

            <div class="mediaStack--vertical">
              <div class="mediaBox js-zoomable" aria-label="Student exploring careers">
                <div class="mediaPlaceholder">IMAGE 1</div>
              </div>
              <div class="mediaBox js-zoomable" aria-label="Career paths illustration">
                <div class="mediaPlaceholder">IMAGE 2</div>
              </div>
              <div class="mediaBox js-zoomable" aria-label="Future goals visual">
                <div class="mediaPlaceholder">IMAGE 3</div>
              </div>
            </div>
          </div>
        </div>
      `;

      const btn = el.querySelector("#startBtn");
      if (btn) {
        btn.addEventListener("click", () => {
          // Mark this screen as complete (unlocks progression)
          complete(el);

          // Immediately move to the next slide without needing to press Next
          const shell = el.closest(".shell");
          const nextBtn = shell ? shell.querySelector("#btnNext") : null;
          if (nextBtn) {
            setTimeout(() => {
              nextBtn.click();
            }, 80);
          }
        });
      }

      // Simple zoom in/out for the three image placeholders
      const zoomables = el.querySelectorAll(".js-zoomable");
      zoomables.forEach((box) => {
        box.addEventListener("click", () => {
          const isZoomed = box.classList.contains("mediaBox--zoomed");
          // Remove zoom from any other box
          el.querySelectorAll(".mediaBox--zoomed").forEach((z) => z.classList.remove("mediaBox--zoomed"));
          // Toggle current box
          if (!isZoomed) {
            box.classList.add("mediaBox--zoomed");
          }
        });
      });
    },

    destroy() {}
  };
}