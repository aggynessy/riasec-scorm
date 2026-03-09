export function createModule() {
  /**
   * PHASE 3 — RIASEC Assessment (Yes/No)
   * Rules:
   *  - 6 sections: R I A S E C
   *  - 10 questions per section (YES=+1, NO=+0)
   *  - One question at a time
   *  - Cannot advance without answering
   *  - Auto-advance on answer (no extra Next button)
   *  - Back allowed (so learner can change answers)
   *  - Progress visible (section + overall)
   *  - Resume-safe via localStorage
   *  - Emits module:complete with { scores, percents, top3, totals }
   */

  const STORAGE_KEY = "riasec_assessment_v1";

  // Keep it simple: one file contains the bank. Replace the text later with your real items.
  const BANK = [
    {
      code: "R",
      name: "Realistic",
      questions: [
        "I enjoy working with tools or machines.",
        "I like fixing or repairing things.",
        "I enjoy practical tasks more than theory.",
        "I like building or making things with my hands.",
        "I prefer outdoor activities to desk work.",
        "I enjoy using equipment to get a job done.",
        "I like working with real objects (wood, metal, engines).",
        "I enjoy learning by doing rather than reading.",
        "I feel satisfied when I produce something tangible.",
        "I prefer hands-on problem solving."
      ]
    },
    {
      code: "I",
      name: "Investigative",
      questions: [
        "I enjoy asking questions to understand how things work.",
        "I like solving puzzles or complex problems.",
        "I enjoy science experiments or investigations.",
        "I like researching to find answers.",
        "I enjoy analysing information before deciding.",
        "I like learning about new discoveries or ideas.",
        "I enjoy maths or logical thinking tasks.",
        "I like exploring “why” something happens.",
        "I enjoy working with data to find patterns.",
        "I like thinking deeply about problems."
      ]
    },
    {
      code: "A",
      name: "Artistic",
      questions: [
        "I enjoy drawing, designing, or creating visuals.",
        "I like expressing myself through music, dance, or drama.",
        "I enjoy writing stories, poems, or creative content.",
        "I like coming up with new ideas and imagining possibilities.",
        "I enjoy creating things in my own style.",
        "I prefer flexible tasks rather than strict rules.",
        "I enjoy creative projects (art, media, content).",
        "I like exploring new ways to express ideas.",
        "I enjoy making something beautiful or meaningful.",
        "I like environments that allow creativity."
      ]
    },
    {
      code: "S",
      name: "Social",
      questions: [
        "I enjoy helping people with their problems.",
        "I like teaching, guiding, or mentoring others.",
        "I enjoy working with people more than working alone.",
        "I care about making a positive difference in my community.",
        "I enjoy listening and supporting others.",
        "I like teamwork and cooperation.",
        "I enjoy encouraging others to grow or improve.",
        "I feel fulfilled when I help someone succeed.",
        "I enjoy roles where I support wellbeing or learning.",
        "I like communicating and building relationships."
      ]
    },
    {
      code: "E",
      name: "Enterprising",
      questions: [
        "I enjoy leading groups or taking charge.",
        "I like persuading others or selling an idea.",
        "I enjoy planning goals and making things happen.",
        "I like taking risks to achieve success.",
        "I enjoy business or money-making ideas.",
        "I like competing and winning.",
        "I enjoy organising people toward a goal.",
        "I like speaking confidently in front of others.",
        "I enjoy starting projects and pushing them forward.",
        "I like influencing decisions and outcomes."
      ]
    },
    {
      code: "C",
      name: "Conventional",
      questions: [
        "I enjoy organising information neatly.",
        "I like following clear procedures or instructions.",
        "I enjoy working with numbers, records, or data.",
        "I like planning and keeping things in order.",
        "I prefer tasks with clear steps and structure.",
        "I enjoy checking details to avoid mistakes.",
        "I like keeping schedules and meeting deadlines.",
        "I enjoy maintaining files or tracking progress.",
        "I like work that requires accuracy.",
        "I prefer organised environments."
      ]
    }
  ];

  const TOTAL_SECTIONS = BANK.length;
  const QUESTIONS_PER_SECTION = 10;
  const TOTAL_QUESTIONS = TOTAL_SECTIONS * QUESTIONS_PER_SECTION;

  // State (kept inside module; persisted to localStorage)
  let sectionIdx = 0;     // 0..5
  let questionIdx = 0;    // 0..9
  let answers = {};       // key: "R-0" => 1/0
  let completed = false;

  function keyFor(code, qIndex) {
    return `${code}-${qIndex}`;
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function save() {
    const payload = {
      sectionIdx,
      questionIdx,
      answers
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {}
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object") return false;

      sectionIdx = clamp(Number(data.sectionIdx ?? 0), 0, TOTAL_SECTIONS - 1);
      questionIdx = clamp(Number(data.questionIdx ?? 0), 0, QUESTIONS_PER_SECTION - 1);
      answers = (data.answers && typeof data.answers === "object") ? data.answers : {};
      return true;
    } catch {
      return false;
    }
  }

  function clearSaved() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }

  function answeredCount() {
    return Object.keys(answers).length;
  }

  function isAnswered(code, qIndex) {
    return answers[keyFor(code, qIndex)] === 0 || answers[keyFor(code, qIndex)] === 1;
  }

  function current() {
    const sec = BANK[sectionIdx];
    return {
      code: sec.code,
      name: sec.name,
      qText: sec.questions[questionIdx],
      qNumberInSection: questionIdx + 1,
      sectionNumber: sectionIdx + 1
    };
  }

  function computeScores() {
    const scores = {};
    const totals = {};

    for (const sec of BANK) {
      scores[sec.code] = 0;
      totals[sec.code] = sec.questions.length;
    }

    for (const sec of BANK) {
      for (let i = 0; i < sec.questions.length; i++) {
        const v = answers[keyFor(sec.code, i)];
        if (v === 1) scores[sec.code] += 1;
      }
    }

    const percents = {};
    for (const code of Object.keys(scores)) {
      const total = totals[code] || 1;
      percents[code] = Math.round((scores[code] / total) * 100);
    }

    // Top 3 by percent, tie-safe (stable by code order R I A S E C)
    const order = ["R", "I", "A", "S", "E", "C"];
    const ranked = order
      .map(code => ({ code, pct: percents[code], raw: scores[code] }))
      .sort((a, b) => (b.pct - a.pct) || (b.raw - a.raw) || (order.indexOf(a.code) - order.indexOf(b.code)));

    const top3 = ranked.slice(0, 3).map(x => x.code);

    return { scores, percents, totals, top3, ranked };
  }

  function allAnswered() {
    return answeredCount() === TOTAL_QUESTIONS;
  }

  function goNextAfterAnswer() {
    // Move to next question/section automatically
    if (questionIdx < QUESTIONS_PER_SECTION - 1) {
      questionIdx += 1;
      save();
      return;
    }

    // end of section -> next section
    if (sectionIdx < TOTAL_SECTIONS - 1) {
      sectionIdx += 1;
      questionIdx = 0;
      save();
      return;
    }

    // end of all sections
    save();
  }

  function goBack() {
    // If within section
    if (questionIdx > 0) {
      questionIdx -= 1;
      save();
      return;
    }
    // Go to previous section's last question
    if (sectionIdx > 0) {
      sectionIdx -= 1;
      questionIdx = QUESTIONS_PER_SECTION - 1;
      save();
    }
  }

  function render(el) {
    const c = current();
    const sec = BANK[sectionIdx];

    const overallDone = answeredCount();
    const overallPct = Math.round((overallDone / TOTAL_QUESTIONS) * 100);

    const secAnswered = sec.questions.reduce((acc, _q, i) => acc + (isAnswered(sec.code, i) ? 1 : 0), 0);
    const secPct = Math.round((secAnswered / QUESTIONS_PER_SECTION) * 100);

    const existing = answers[keyFor(c.code, questionIdx)];

    // Simple section chips
    const chips = BANK.map((s, i) => {
      const active = i === sectionIdx;
      const done = s.questions.every((_q, qi) => isAnswered(s.code, qi));
      const cls = active ? "pill pill--active" : (done ? "pill pill--done" : "pill");
      return `<span class="${cls}" style="font-weight:900;">${s.code}</span>`;
    }).join(" ");

    el.innerHTML = `
      <h1 class="h1">RIASEC Assessment</h1>
      <p class="muted" style="line-height:1.6;">
        Answer <strong>Yes</strong> or <strong>No</strong>. Your progress is saved automatically.
      </p>

     <div class="panel" style="margin-top:12px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;"> 
        <div class="assessmentSection" style="color:#139402;">
          ${c.code} — ${c.name}
        </div>
        <div>${chips}</div>
      </div> 

      <div class="assessmentCard riasec-${c.code}">

      

      <div class="assessmentQuestion">
        ${c.qText}
      </div>

      <div class="assessmentButtons">

        <button class="btn assessBtn assessYes ${existing === 1 ? "assessYes--selected" : ""}"
          id="yesBtn"
          aria-pressed="${existing === 1}">
          ✔ Yes
        </button>

        <button class="btn assessBtn assessNo ${existing === 0 ? "assessNo--selected" : ""}"
          id="noBtn"
          aria-pressed="${existing === 0}">
          ✖ No
        </button>

      </div>

      <div class="assessmentFooter">

        <div class="assessmentCounter">
          Question ${c.qNumberInSection} / ${QUESTIONS_PER_SECTION}
        </div>

        <button class="btn btn--secondary"
          id="backBtn"
          ${sectionIdx === 0 && questionIdx === 0 ? "disabled" : ""}>
          ← Back
        </button>

        </div>

      </div>

      <div class="assessmentProgress">

        <div class="assessmentBar">
          <div class="assessmentBarFill"
            style="width:${overallPct}%"></div>
        </div>

        <div class="assessmentProgressRow">

          <div class="assessmentProgressText">
            ${overallDone} / ${TOTAL_QUESTIONS} answered
          </div>

          <button class="btn btn--ghost"
            id="resetAssessmentBtn">
            Restart Assessment
          </button>

        </div>

      </div>
    `;
  }

  function emitComplete(el) {
    if (completed) return;
    completed = true;

    const payload = computeScores();

    // Important: keep the standard completion event for your router
    // We also attach a useful payload for Phase 4 results.
    el.dispatchEvent(new CustomEvent("module:complete", { bubbles: true, detail: payload }));
  }

  function bind(el) {
    el.addEventListener("click", (e) => {
      const id = e.target?.id;

      if (id === "backBtn") {
        goBack();
        render(el);
        return;
      }

      if (id === "resetAssessmentBtn") {
        // resets assessment only (does not affect other slides)
        clearSaved();
        sectionIdx = 0;
        questionIdx = 0;
        answers = {};
        completed = false;
        render(el);
        return;
      }

      if (id === "yesBtn" || id === "noBtn") {
        const c = current();
        const val = (id === "yesBtn") ? 1 : 0;

        answers[keyFor(c.code, questionIdx)] = val;
        save();

        // Move forward immediately (no redundant Next button)
        goNextAfterAnswer();

        // If we just finished the entire assessment, complete
        if (allAnswered()) {
          render(el);
          emitComplete(el);
          return;
        }

        render(el);
      }
    });
  }

  return {
    init(el) {
      // Attempt resume; if none, start fresh
      const hasResume = load();
      completed = false;

      render(el);
      bind(el);

      // If resumed and already complete, emit complete (keeps navigation consistent)
      if (hasResume && allAnswered()) {
        emitComplete(el);
      }
    },

    destroy() {}
  };
}