const fs = require("fs"), vm = require("vm"); const c = {window: {}}; vm.createContext(c); vm.runInContext(fs.readFileSync(require("path").join(__dirname, "..", "src", "data.js"), "utf8"), c);
const D = id => c.window.CP_DOCS.find(x => x.id === id);
const clean = t => t.replace(/\[\d+\]/g, "").trim();
const SKIP = /^(개요|특징|설명|입수 및 제작 방법|기본 퀵핵)$/;
function leaves(id, kindOf) {
  const d = D(id), secs = d.s.map(s => ({n: s.n, t: clean(s.t)}));
  const out = [];
  secs.forEach((s, i) => {
    const dep = s.n.split(".").length, hasKids = secs.some(x => x.n.startsWith(s.n + "."));
    if (SKIP.test(s.t)) return;
    if (dep >= 3 || (dep === 2 && !hasKids)) {
      // 종류: 가장 가까운 2단계 제목
      const p2 = secs.find(x => x.n === s.n.split(".").slice(0, 2).join(".")), p1 = secs.find(x => x.n === s.n.split(".")[0]);
      const kind = kindOf ? kindOf(p1, p2) : (p2 && p2 !== s ? p2.t : p1.t);
      s.t.split(/,\s*/).forEach(n => { if (n && !out.some(o => o.n === n)) out.push({n, t: kind}); });
    }
  });
  return out;
}
const W = [...leaves("핸드건"), ...leaves("서브 머신 건"), ...leaves("라이플"), ...leaves("샷건"), ...leaves("머신건"),
  ...leaves("근접 무기", (p1, p2) => p2 ? p2.t : p1.t)];
const Q = leaves("퀵핵", (p1) => p1.t);
const GEN = [["마체테","마체테"],["카타나","카타나"],["톱날검","톱날검"]].map(([n,t]) => ({n, t}));
const ARM = ["켄다치 모노와이어", "아라사카 고릴라 암즈", "아라사카 맨티스 블레이드", "아라사카 투사체 발사 시스템"].map(n => ({n, t: "팔 사이버웨어"}));
fs.writeFileSync(require("path").join(__dirname, "..", "src", "build_items.js"), "/* 무기·퀵핵 이름: 나무위키 장비 문서 목차(CC BY-NC-SA 2.0 KR) */\nwindow.CP_ITEMS = " + JSON.stringify({w: [...W, ...GEN, ...ARM], q: Q}) + ";\n");
console.log("무기", W.length + ARM.length, "퀵핵", Q.length);
console.log(W.slice(0, 12).map(x => x.n + "/" + x.t).join(", "));
console.log(W.filter(x => /근접|카타나|투척|나이프|도끼|둔기|해머|검|마체테/.test(x.t)).slice(0,20).map(x => x.n + "/" + x.t).join(", "));
console.log(Q.map(x => x.n + "/" + x.t).join(", "));
