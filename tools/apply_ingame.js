/* 인게임에서 확인한 하위 특전 이름·위치를 트리 자료에 덮어씀.
   ingame/*.json: 게임 화면(1568x661 스크린샷) 좌표 기준. 배경 그림은 [250,120]~[1250,615]를 1.2배로 잘라 냄 */
const fs = require("fs"), path = require("path");
const DIR = path.join(__dirname, "ingame"), X0 = 250, Y0 = 120, K = 1.2;
const FX = JSON.parse(fs.readFileSync(path.join(DIR, "fx.json"), "utf8"));
const norm = s => s.replace(/\s+/g, "");
module.exports = function (T, info) {
  ["int", "body", "ref", "tech", "cool"].forEach(f => {
    const G = JSON.parse(fs.readFileSync(path.join(DIR, f + ".json"), "utf8")), t = T[G.tree];
    t.img = G.tree; t.w = (1250 - X0) * K; t.h = (615 - Y0) * K; t.sp = {};
    const P = (x, y) => [Math.round((x - X0) * K), Math.round((y - Y0) * K)];
    t.n = t.n.map(([n, , , on]) => { const g = G.main[n]; if (!g) throw new Error("main 없음: " + n); return [n, ...P(...g), on]; });
    const by = {}; G.sub.forEach(([m, s, x, y]) => (by[m] = by[m] || []).push([s, x, y]));
    Object.keys(G.main).forEach(m => { const I = info[m]; if (I && !by[m] && !I.subs.length) { delete I.nodata; I.none = true; } });   // 인게임 화면에 하위 칸이 없는 큰 특전: 원래 하위 특전이 없음
    Object.entries(by).forEach(([m, list]) => {
      const I = info[m]; if (!I) throw new Error("특전 자료 없음: " + m);
      const old = I.en ? [] : I.subs;
      I.subs = list.map(([s]) => { const o = old.find(e => norm(e.n) === norm(s)); return {n: s, e: o && o.e ? o.e : (FX[s] || "")}; });
      I.en = false; I.nodata = false; I.none = false;
      t.sp[m] = list.map(([, x, y]) => P(x, y));
    });
  });
};
