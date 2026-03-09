export function createModule() {

  const slides = [
    {
      id: "R",
      title: "Realistic (R)",
      desc: "Practical, hands-on learners who enjoy working with tools, machines, and building things.",
      ex: "Mechanic, Engineer, Laboratory Technician",
      day: "Loves solving problems by fixing, building, or creating something tangible."
    },
    {
      id: "I",
      title: "Investigative (I)",
      desc: "Curious, analytical thinkers who love research, experiments, and discovering how things work.",
      ex: "Scientist, Software Developer, Architect",
      day: "Enjoys asking 'why' and 'how' to understand the world."
    },
    {
      id: "A",
      title: "Artistic (A)",
      desc: "Creative, imaginative individuals who express themselves through art, music, or writing.",
      ex: "Photographer, Musician, Writer",
      day: "Finds joy in creating something beautiful or meaningful."
    },
    {
      id: "S",
      title: "Social (S)",
      desc: "Caring, empathetic people who love helping others and making a positive difference.",
      ex: "Teacher, Counsellor, Nurse",
      day: "Feels fulfilled when supporting others to grow, learn, or overcome challenges."
    },
    {
      id: "E",
      title: "Enterprising (E)",
      desc: "Confident, persuasive leaders who enjoy taking charge and achieving ambitious goals.",
      ex: "Sales Manager, Lawyer, Entrepreneur",
      day: "Thrives on leading projects, convincing others, and making things happen."
    },
    {
      id: "C",
      title: "Conventional (C)",
      desc: "Organised, detail-oriented individuals who excel at managing data and following procedures.",
      ex: "Project Manager, Quality Control Inspector, Financial Analyst",
      day: "Enjoys creating order, maintaining records, and ensuring smooth processes."
    }
  ];

  let idx = 0;
  let seen = new Set();
  let completed = false;

  function maybeComplete(el) {
    if (completed) return;

    if (seen.size === slides.length) {
      completed = true;

      el.dispatchEvent(
        new CustomEvent("module:complete", { bubbles: true })
      );
    }
  }

  function render(el) {

    const s = slides[idx];

    const dots = slides.map((sl, i) => {
      const active = i === idx;
      const viewed = seen.has(sl.id);

      const cls = active
        ? "dot dot--active"
        : viewed
        ? "dot dot--seen"
        : "dot";

      return `<span class="${cls}" aria-label="${sl.id}"></span>`;
    }).join("");

    el.innerHTML = `
      <h1 class="h1">Discover Your RIASEC Personality Types</h1>

      <p class="muted">
        Use the arrows to explore all six personality types.
        Next unlocks once you’ve viewed them all.
      </p>

      <div class="carousel" style="margin-top:14px;">

        <button class="carouselBtn" id="prevBtn" type="button" aria-label="Previous">
          ‹
        </button>

        <div class="carouselCard">

          <div class="carouselMedia">

            <div class="carouselPlaceholder">
              ${s.id}
            </div>

            <!-- later replace with images -->
            <!--
            <img src="assets/images/riasec/${s.id}.jpg">
            -->

          </div>

          <div class="carouselText">

            <div class="carouselType">
              ${s.title}
            </div>

            <div class="carouselDesc">
              ${s.desc}
            </div>

            <div class="carouselCareers">
              <strong>Example careers:</strong>
              ${s.ex}
            </div>

            <div class="muted">
              ${s.day}
            </div>

          </div>

        </div>

        <button class="carouselBtn" id="nextBtn" type="button" aria-label="Next">
          ›
        </button>

      </div>

      <div class="dots" style="margin-top:12px;">
        ${dots}
      </div>

      <div class="panel" style="margin-top:12px;">
        <div style="font-weight:900;">
          Viewed: ${seen.size} / ${slides.length}
        </div>
      </div>
    `;
  }

  function bind(el) {

    el.addEventListener("click", (e) => {

      if (e.target?.id === "prevBtn") {

        idx = (idx - 1 + slides.length) % slides.length;

        seen.add(slides[idx].id);

        render(el);
        maybeComplete(el);
      }

      if (e.target?.id === "nextBtn") {

        idx = (idx + 1) % slides.length;

        seen.add(slides[idx].id);

        render(el);
        maybeComplete(el);
      }

    });

  }

  return {

    init(el) {

      idx = 0;

      seen = new Set([slides[0].id]);

      completed = false;

      render(el);
      bind(el);

      maybeComplete(el);
    },

    destroy(){}

  };

}