export function createModule() {

  const careers = [
    { id:"doctor", label:"Doctor", icon:"🩺" },
    { id:"teacher", label:"Teacher", icon:"📚" },
    { id:"engineer", label:"Engineer", icon:"🛠️" },
    { id:"artist", label:"Artist", icon:"🎨" },
    { id:"police", label:"Police Officer", icon:"🛡️" },
    { id:"accountant", label:"Accountant", icon:"🧾" }
  ];

  let placement = {};
  let completed = false;

  function placedCount(){
    return Object.values(placement).filter(Boolean).length;
  }

  function countIn(zone){
    return Object.values(placement).filter(v => v === zone).length;
  }

  function maybeComplete(el){
    if(completed) return;

    if(placedCount() === careers.length){
      completed = true;
      el.dispatchEvent(new CustomEvent("module:complete",{bubbles:true}));
    }
  }

  function render(el){

    const bank = careers.filter(c => !placement[c.id]);
    const interest = careers.filter(c => placement[c.id]==="interest");
    const nointerest = careers.filter(c => placement[c.id]==="nointerest");

    el.innerHTML = `
    <div class="recallWrap">

      <div class="panel">
        <strong>Drag each career into the basket that matches your interest.</strong>
        <div class="muted">Next unlocks when all careers are sorted.</div>
      </div>

      <div class="tileBank">
        ${bank.map(c => `
          <div class="profTile" draggable="true" data-id="${c.id}">
            <div class="profTile__top">
              <div class="profIcon">${c.icon}</div>
              <div class="profTitle">${c.label}</div>
            </div>
          </div>
        `).join("")}
      </div>

      <div class="basketRow">

        <div class="basket basket--interest" data-zone="interest">
          <div class="basket__header">
            <div class="basket__title">💚 Careers that interest me</div>
            <div class="basket__count">${countIn("interest")}</div>
          </div>

          <div class="basketDrop" data-drop="interest">
            ${interest.map(c => `
              <div class="profMini" draggable="true" data-id="${c.id}">
                <div class="profMini__icon">${c.icon}</div>
                <div class="profMini__label">${c.label}</div>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="basket basket--nointerest" data-zone="nointerest">
          <div class="basket__header">
            <div class="basket__title">❤️ Careers that don’t interest me</div>
            <div class="basket__count">${countIn("nointerest")}</div>
          </div>

          <div class="basketDrop" data-drop="nointerest">
            ${nointerest.map(c => `
              <div class="profMini" draggable="true" data-id="${c.id}">
                <div class="profMini__icon">${c.icon}</div>
                <div class="profMini__label">${c.label}</div>
              </div>
            `).join("")}
          </div>
        </div>

      </div>

    </div>
    `;
  }

  function bind(el){

    let dragging = null;

    el.addEventListener("dragstart", e=>{
      const card = e.target.closest("[data-id]");
      if(!card) return;
      dragging = card.dataset.id;
    });

    el.addEventListener("dragover", e=>{
      const zone = e.target.closest("[data-drop]");
      if(!zone) return;
      e.preventDefault();
      zone.classList.add("basketDrop--over");
    });

    el.addEventListener("dragleave", e=>{
      const zone = e.target.closest("[data-drop]");
      if(!zone) return;
      zone.classList.remove("basketDrop--over");
    });

    el.addEventListener("drop", e=>{
      const zone = e.target.closest("[data-drop]");
      if(!zone) return;

      e.preventDefault();
      zone.classList.remove("basketDrop--over");

      placement[dragging] = zone.dataset.drop;
      dragging = null;

      render(el);
      bind(el);
      maybeComplete(el);
    });
  }

  return {
    init(el){
      placement={};
      careers.forEach(c=>placement[c.id]=null);

      render(el);
      bind(el);
    },
    destroy(){}
  };
}