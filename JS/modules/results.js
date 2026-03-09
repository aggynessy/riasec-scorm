export function createModule() {

  const STORAGE_KEY = "riasec_assessment_v1";

  const ORDER = ["R","I","A","S","E","C"];

  const TYPE_INFO = {
    R:{name:"Realistic"},
    I:{name:"Investigative"},
    A:{name:"Artistic"},
    S:{name:"Social"},
    E:{name:"Enterprising"},
    C:{name:"Conventional"}
  };

  function safeParse(str){
    try{return JSON.parse(str);}catch{return null;}
  }

  function computeResults(){

    const raw = safeParse(localStorage.getItem(STORAGE_KEY) || "");

    if(!raw || !raw.answers) return null;

    const answers = raw.answers;

    const scores = {R:0,I:0,A:0,S:0,E:0,C:0};

    ORDER.forEach(code=>{

      for(let i=0;i<10;i++){

        const v = Number(answers[`${code}-${i}`] || 0);

        if(v === 1){
          scores[code]+=1;
        }

      }

    });

    const percents={};

    ORDER.forEach(code=>{
      percents[code] = Math.round((scores[code]/10)*100);
    });

    const ranked = ORDER
      .map(code=>({
        code,
        pct:percents[code]
      }))
      .sort((a,b)=>b.pct-a.pct);

    const top3 = ranked.slice(0,3).map(x=>x.code);

    return {percents,top3};
  }

  function render(el){

    const data = computeResults();

    if(!data){
      el.innerHTML=`
        <div class="panel">
          <div style="font-weight:900">No results found</div>
          <div class="muted">Complete the assessment first.</div>
        </div>
      `;
      return;
    }

    const {percents,top3} = data;

    const bars = ORDER.map(code=>{

      const pct = percents[code];

      return `
        <div class="resultCol riasecBar-${code}">

          <div class="resultBarVertical">

            <div class="resultFillVertical"
              data-fill="${pct}"
              style="height:0%">
            </div>

          </div>

          <div class="resultPercent">${pct}%</div>

          <div class="resultLabelVertical">

            <div class="resultCode">${code}</div>

            <div class="resultName">
              ${TYPE_INFO[code].name}
            </div>

          </div>

        </div>
      `;

    }).join("");

    el.innerHTML=`

      <div class="resultsHeader">

        <h1 class="h1">Your RIASEC Results</h1>

        <div class="resultsActions">

          <button class="btn btn--ghost" id="printBtn">
            Print
          </button>

          <button class="btn btn--ghost" id="restartBtn">
            Restart Assessment
          </button>

        </div>

      </div>


      <div class="panel card card--soft-grey" style="margin-top:12px;">

        <div class="top3Row">

          <div>

            <div class="muted" style="font-weight:900;">
              Your Top 3 Holland Codes
            </div>

            <div class="top3Value">
              ${top3.join(" - ")}
            </div>

          </div>

        </div>

      </div>


      <div class="panel" style="margin-top:12px;">

        <div style="font-weight:900;margin-bottom:10px;">
          Personality Type Scores
        </div>

        <div class="resultsChart">
          ${bars}
        </div>

      </div>

    `;

    requestAnimationFrame(()=>{

      el.querySelectorAll(".resultFillVertical").forEach(fill=>{

        const target = Number(fill.getAttribute("data-fill")||0);

        fill.style.height = `${target}%`;

      });

    });

  }

  function bind(el){

    el.addEventListener("click",e=>{

      if(e.target.id==="printBtn"){
        window.print();
      }

      if(e.target.id==="restartBtn"){
        localStorage.removeItem(STORAGE_KEY);
        window.location.reload();
      }

    });

  }

  return{

    init(el){
      render(el);
      bind(el);

      el.dispatchEvent(
        new CustomEvent("module:complete",{bubbles:true})
      );
    },

    destroy(){}

  };

}