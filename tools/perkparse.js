// 나무위키 「특전과 렐릭」 문서에서 특전 효과만 뽑기(설명·평가 문단은 뺌)
function perkInfo(doc, name) {
  const sec = doc.s.find(s => s.t === name && /^3\./.test(s.n)); if (!sec) return null;
  const b = (sec.b || []).map(String);
  const isTable = b[1] === "이름";
  const parseTable = arr => { const out = []; for (let i = 0; i < arr.length; i++) if (arr[i] === "이름") {
      const e = {name: arr[i + 1], fx: [], pre: ""}; let j = arr.indexOf("효과", i) + 1;
      for (; j < arr.length && arr[j] !== "선행 퍽" && arr[j] !== "이름"; j++) if (!/^레벨 \d$/.test(arr[j])) e.fx.push(arr[j]); else e.fx.push(arr[j] + ":");
      if (arr[j] === "선행 퍽") e.pre = arr[j + 1]; out.push(e); }
    return out; };
  let fx, pre = "", subs = [];
  if (isTable) { const m = parseTable(b)[0]; fx = m.fx; pre = m.pre; }
  else {
    fx = [];
    for (const l of b) {
      if (/^\d+\.\d/.test(l) || /^[*※]/.test(l)) break;
      const t = l.trim().replace(/(\[\d+\])+$/, "");
      if (!/^(\d+\.|레벨)/.test(t) && (t.length > 140 || /(다만 |사실 |물론 |이다\.|한다\.|된다\.|준다\.|좋다|아쉽|편이다|따라가자|아니다\.)/.test(t))) break;
      if (/[^니]다\.?\)?$/.test(t) && !/^\d+\./.test(t) && !/^레벨/.test(t)) break;
      if (/필요$/.test(l)) { pre = l; continue; }
      fx.push(l);
    }
  }
  if (!isTable) { let after = false; for (const l of b) { if (fx.includes(l)) continue; const m = l.match(/^([가-힣A-Za-z ]{2,10})[:：]\s*(.+(니다\.?|%|\d))$/); if (m && !/(시|중)$/.test(m[1].trim())) fx.push(l); } }
  const subSec = doc.s.find(s => s.n === sec.n + ".1" && /하위 특전/.test(s.t));
  if (subSec) subs = parseTable((subSec.b || []).map(String)).map(e => ({name: e.name, fx: e.fx}));
  const merge = a => { const o = []; a.forEach(x => { if (o.length && /^레벨 \d:$/.test(o[o.length - 1])) o[o.length - 1] += " " + x; else o.push(x); }); return o; };
  fx = merge(fx); subs.forEach(e => e.fx = merge(e.fx));
  if (pre === "없음") pre = "";
  return {fx, pre, subs};
}
module.exports = perkInfo;
if (require.main === module) {
  const fs = require("fs"), vm = require("vm"); const c = {window: {}}; vm.createContext(c); vm.runInContext(fs.readFileSync(require("path").join(__dirname, "..", "src", "data.js"), "utf8"), c);
  const d = c.window.CP_DOCS.find(x => x.id === "특전과 렐릭");
  process.argv.slice(2).forEach(n => console.log(n, JSON.stringify(perkInfo(d, n), null, 1)));
}
