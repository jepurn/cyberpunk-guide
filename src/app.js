/* 사이버펑크 2077 가이드 — 화면 동작
   자료(data.js): window.CP_DOCS(나무위키 문서), window.CP_ROUTE(루트·체크 항목), window.CP_SAVED(저장일)
   루트 항목 칸: area(지역), sum(한 줄 내용), open(이 퀘스트들이 끝나면 열림), flags(표시)
   서버 없이 동작합니다. 내려받은 HTML 파일 하나를 PC 브라우저로 여는 방식입니다. */
(function () {
"use strict";
const DOCS = window.CP_DOCS, ROUTE = window.CP_ROUTE, SAVED = window.CP_SAVED;
const LAB = {item: "한정 아이템", branch: "중요 분기", deadline: "마감", tip: "참고"};
const ICON = {deadline: "⚠", branch: "◆", item: "★"};
const AREAS = ["왓슨", "웨스트브룩", "도심", "헤이우드", "산토 도밍고", "퍼시피카", "도그타운", "배드랜드", "여러 지역"];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[c]));
const $ = id => document.getElementById(id);

/* ---------- 저장소: 세이브 칸 여러 개, 바뀔 때마다 자동 저장 ---------- */
const Store = {
  KEY: "cp2077-guide-v4", PREV: ["cp2077-guide-public-v1", "cp2077-guide-v3"], OLD: "cp2077-guide-v2", ok: true,
  load() { try { const r = localStorage.getItem(this.KEY); if (r) return JSON.parse(r);
    for (const k of this.PREV) { const x = localStorage.getItem(k); if (x) return JSON.parse(x); }   // 예전 판(개발판·공개판 0.9) 기록을 그대로 옮겨 옴
    const o = localStorage.getItem(this.OLD); return o ? {old: JSON.parse(o)} : null; } catch (e) { this.ok = false; return null; } },
  save(s) { try { localStorage.setItem(this.KEY, JSON.stringify(s)); } catch (e) { this.ok = false; } }
};
const newSlot = (name, blank) => { const d = {}; if (!blank) ROUTE.default.forEach(id => d[id] = true); return {name, done: d, memo: {}, open: {}, doneAt: {}, updated: Date.now()}; };
let S = Store.load();
if (!S || S.old) {   // 처음이거나 예전 형식(세이브 하나) → 세이브1로 옮김
  const o = S && S.old;
  S = {cur: "save1", order: ["save1"], slots: {save1: o ? {name: "세이브1", done: o.done || {}, memo: o.memo || {}, open: o.open || {}, doneAt: o.doneAt || {}, updated: o.updated || Date.now()} : newSlot("세이브1")}, spoil: o ? o.spoil !== false : true};
}
if (!S.slots[S.cur]) S.cur = S.order[0];
let state = S.slots[S.cur];
["done", "memo", "open", "doneAt"].forEach(k => { if (!state[k]) state[k] = {}; });
const listeners = [];
const saveAll = () => Store.save(S);
saveAll();
const save = () => { state.updated = Date.now(); saveAll(); showSaved(); listeners.forEach(f => f()); };
function showSaved(msg) { const el = $("slotstat"); if (el) el.textContent = msg || "자동 저장됨 " + new Date(state.updated).toLocaleTimeString("ko-KR", {hour: "2-digit", minute: "2-digit"}); }
function useSlot(id) { S.cur = id; state = S.slots[id]; ["done", "memo", "open", "doneAt"].forEach(k => { if (!state[k]) state[k] = {}; }); saveAll(); buildRoute(); selPi = null; renderAll(); slotEvents.forEach(f => f("switch", id)); }
const slotEvents = [];

/* ---------- 자료 준비 ---------- */
const LISTS = {main: ROUTE.main, side: ROUTE.side, gig: ROUTE.gig};   // main은 세이브의 루트에 따라 다시 만듦
const LNAME = {main: "메인 루트", side: "보조 임무", gig: "의뢰"};
const ALL = {}; const MAIN = []; const KILLS = {};   // KILLS[메인 id] = 그 메인을 진행하면 못 하게 되는 보조 임무
Object.keys(LISTS).forEach(k => LISTS[k].forEach((p, pi) => p.quests.forEach(q => { q.pi = pi; q.list = k; ALL[q.id] = q; if (k === "main") MAIN.push(q); })));
Object.values(ALL).forEach(q => q.flags.forEach(f => { if (f.k === "deadline" && f.u) (KILLS[f.u] = KILLS[f.u] || []).push({q, f}); }));
let selPi = null;   // 진행 막대에서 고른 구간(없으면 지금 구간)
const JN = ROUTE.johnny || {events: [], memories: [], stages: []};
let PH = [];

/* ---------- 루트: 세이브마다 순서를 따로 저장 ---------- */
const LANE = {}; ROUTE.main.forEach((p, i) => p.quests.forEach(q => LANE[q.id] = i));
const LANES = ROUTE.main.map((p, i) => i).filter(i => !ROUTE.main[i].info && ROUTE.main[i].quests.length);
const DEF_ORDER = ROUTE.main.flatMap(p => p.quests.map(q => q.id));
const REQ = ROUTE.req || {};
const PRED = {}; ROUTE.main.forEach(p => p.quests.forEach((q, i) => { if (i) PRED[q.id] = p.quests[i - 1].id; }));
PRED.g12 = "g10"; delete PRED.g13;   // 불씨 뒤 두 갈래 중 하나, 영생을 원하는 자는 고른 편 뒤
const excludedBy = br => br === "g11" ? ["g12"] : br === "g12" ? ["g11"] : [];
/* 목표 엔딩: 조건 퀘스트(보조 임무 id) */
const ENDINGS = [
  {k: "devil", name: "아라사카", card: "악마", need: [], how: "조건 없음"},
  {k: "nomad", name: "팬앰", card: "별 · 절제", need: ["S2.3.3"], how: "팬앰 동료 퀘스트(「도로의 여왕」까지)"},
  {k: "rogue", name: "로그", card: "태양 · 절제", need: ["S2.5.2"], how: "「지독한 사랑」"},
  {k: "solo", name: "단독 돌입", card: "태양 · 절제", need: ["S2.5.1"], how: "「조니는 어디에?」 무덤 대화 + 옥상에서 약 5분 기다리기"},
  {k: "tower", name: "리드에게 연락", card: "탑", need: [], how: "팬텀 리버티 「불씨」 이후 송버드를 리드에게 넘기고 수술 제안 승낙"},
  {k: "quiet", name: "조용히 가기", card: "자살", need: [], how: "옥상에서 「조용히 가기」"}
];
const goalEnding = () => state.route && ENDINGS.find(x => x.k === state.route.ending) || null;
function buildRoute() {
  const r = state.route;
  let phases;
  if (!r || !r.order) { phases = ROUTE.main.map(p => Object.assign({}, p, {quests: p.quests.filter(q => q.id !== "g11")})); ALL.g11.pi = -1; }   // 기본 루트는 송버드 편
  else {
    const ex = new Set(excludedBy(r.branch));
    const ids = r.order.filter(id => ALL[id] && ALL[id].list === "main" && !ex.has(id));
    DEF_ORDER.forEach(id => { if (!ids.includes(id) && !ex.has(id)) ids.push(id); });
    phases = []; const k = {};
    ids.forEach(id => { const L = LANE[id], last = phases[phases.length - 1];
      if (last && last.lane === L) last.quests.push(ALL[id]); else { k[L] = (k[L] || 0) + 1; phases.push({lane: L, k: k[L], title: ROUTE.main[L].title, quests: [ALL[id]]}); } });
    const n = {}; phases.forEach(p => n[p.lane] = (n[p.lane] || 0) + 1);
    phases.forEach(p => { if (n[p.lane] > 1) p.title += " " + "①②③④⑤⑥"[p.k - 1]; });
    ex.forEach(id => { ALL[id].pi = -1; });
  }
  LISTS.main = phases; MAIN.length = 0;
  phases.forEach((p, pi) => p.quests.forEach(q => { q.pi = pi; MAIN.push(q); }));
  PH = phases.map((p, pi) => ({p, pi})).filter(x => !x.p.info && x.p.quests.length);
}

const isDone = id => !!state.done[id];
const openOf = q => { const o = state.open[q.id] || q.open; return o ? [].concat(o) : null; };
const avail = q => { const o = openOf(q); return o ? o.every(isDone) : null; };   // true 열림 · false 아직 · null 시점 모름
const nextMain = () => MAIN.find(q => !q.opt && !isDone(q.id));
const lastDoneMain = () => MAIN.reduce((a, q) => isDone(q.id) ? q : a, null);
const hasArea = (q, a) => (q.area || "-").split(/\s*(?:→|,)\s*/).includes(a);
const expired = q => q.flags.some(f => f.k === "deadline" && f.u && isDone(f.u));   // 마감 지점을 이미 지남
const pri = q => q.flags.some(f => f.k === "deadline") ? 3 : q.flags.some(f => f.k === "branch") ? 2 : q.flags.some(f => f.k === "item") ? 1 : 0;

window.CP = {
  builds: () => {   // 세이브마다 빌드 목록: {cur, list:[{id, name, fixed, perk, sub, cy, init}]}
    if (!state.builds) { state.builds = {cur: "b0", list: [{id: "b0", name: "내 빌드"}]}; delete state.build; }
    if (!state.builds) { state.builds = {cur: "p719058", list: []}; delete state.build; }
    {   // 예전 「원글: 쌍수」(id orig)는 다른 갤산 빌드와 같은 p719058로 옮김(찍은 내용은 그대로)
      const L = state.builds, o = L.list.find(b => b.id === "orig");
      if (o) { if (L.list.some(b => b.id === "p719058")) L.list = L.list.filter(b => b !== o); else o.id = "p719058"; if (L.cur === "orig") L.cur = "p719058"; } }
    (window.CP_PRESETS || []).forEach(p => { const x = state.builds.list.find(b => b.id === p.id); if (!x) state.builds.list.push({id: p.id, name: p.name, fixed: true}); else { x.name = p.name; x.fixed = true; } });
    state.builds.list.forEach(b => ["perk", "sub", "cy"].forEach(k => { if (!b[k]) b[k] = {}; }));
    if (!state.builds.list.some(b => b.id === state.builds.cur)) state.builds.cur = (state.builds.list[0] || {}).id;
    return state.builds;
  },
  build: () => { const B = window.CP.builds(); return B.list.find(b => b.id === B.cur); },
  saveBuild: () => save(),
  get: () => ({name: state.name, route: state.route || null, builds: state.builds || null, done: state.done, memo: state.memo, open: state.open, doneAt: state.doneAt, updated: state.updated || 0}),
  onChange: f => listeners.push(f),
  onSlot: f => slotEvents.push(f),          // f("switch"|"delete"|"rename"|"new", 칸 번호)
  slotId: () => S.cur, slots: () => S.order.map(id => ({id, name: S.slots[id].name, updated: S.slots[id].updated})),
  status: t => showSaved(t),
  summary() {
    const names = k => LISTS[k].flatMap(p => p.quests).filter(q => isDone(q.id)).map(q => q.name);
    const main = MAIN.filter(q => !q.opt), dn = main.filter(q => isDone(q.id)).length, nx = nextMain();
    const memos = Object.keys(state.memo).filter(id => ALL[id]).map(id => `- ${ALL[id].name}: ${state.memo[id]}`);
    const opens = Object.keys(state.open).filter(id => ALL[id]).map(id => `- ${ALL[id].name} (${ALL[id].id}): ${[].concat(state.open[id]).map(o => ALL[o] ? ALL[o].name + " (" + o + ")" : o).join(", ")} 이후`);
    return [`세이브 이름: ${state.name}`, `루트: ${state.route ? "직접 편집 — " + MAIN.filter(q => !isDone(q.id)).slice(0, 8).map(q => q.name).join(" → ") : "기본"}`, `메인 루트 진행: ${dn}/${main.length}`, `다음 메인 퀘스트: ${nx ? nx.name + " (" + LISTS.main[nx.pi].title + ")" : "모두 완료"}`,
      `완료한 메인 퀘스트: ${names("main").join(", ") || "없음"}`, `완료한 보조 임무(${names("side").length}): ${names("side").join(", ") || "없음"}`,
      `완료한 의뢰(${names("gig").length}): ${names("gig").join(", ") || "없음"}`, `사이버 사이코 목격(${CPS.filter(c => isDone(c.id)).length}/17): ${CPS.filter(c => isDone(c.id)).map(c => c.name).join(", ") || "없음"}`, `메모:\n${memos.join("\n") || "없음"}`, `열림 기록:\n${opens.join("\n") || "없음"}`].join("\n");
  },
  /* 서버에 있는 세이브를 받아 합침: 더 최근 것이 이김 */
  mergeRemote(list) {
    let changed = false;
    list.forEach(d => { const id = d.id, l = S.slots[id];
      if (!l || (d.updated || 0) > (l.updated || 0)) { S.slots[id] = {name: d.name || d.slot || id, done: d.done || {}, memo: d.memo || {}, open: d.open || {}, doneAt: d.doneAt || {}, route: d.route || null, builds: d.builds || null, build: d.build || null, updated: d.updated || 0}; if (!S.order.includes(id)) S.order.push(id); changed = true; } });
    if (changed) { state = S.slots[S.cur]; saveAll(); buildRoute(); if (!document.activeElement || !document.activeElement.matches(".memo")) renderAll(); }
    return changed;
  }
};
buildRoute();
const revealed = new Set();
const hidden = (sp, key) => S.spoil && sp && !revealed.has(key);

/* ---------- 탭 ---------- */
let view = "plan";
document.querySelectorAll("header .tab").forEach(b => b.onclick = () => showView(b.dataset.v));
function showView(v) {
  view = v;
  document.querySelectorAll("header .tab").forEach(x => x.classList.toggle("on", x.dataset.v === v));
  document.querySelectorAll(".view").forEach(x => x.classList.toggle("on", x.id === "v-" + v));
  if (v === "wiki" && !curDoc && !$("content").innerHTML) openDoc(DOCS[0].id);
  if (v === "build" && window.renderBuild) renderBuild();
  else if (v !== "wiki") renderAll();
  window.scrollTo(0, 0);
}
function setSpoilBtn() { $("spoil").textContent = "스포일러 가리기: " + (S.spoil ? "켬" : "끔"); }
$("spoil").onclick = () => { S.spoil = !S.spoil; revealed.clear(); saveAll(); setSpoilBtn(); renderAll(); if (curDoc) openDoc(curDoc.id); };
setSpoilBtn();

/* ---------- 퀘스트 한 줄 ---------- */
const openIds = new Set();   // 펼친 줄(화면을 다시 그려도 유지)
function icons(q) {
  return ["deadline", "branch", "item"].filter(k => q.flags.some(f => f.k === k)).map(k => `<span class="ic ${k}" title="${LAB[k]}">${ICON[k]}</span>`).join("")
    + (q.list === "main" && KILLS[q.id] && KILLS[q.id].some(x => !isDone(x.q.id) && avail(x.q) !== false) ? `<span class="ic deadline" title="끝내면 못 하게 되는 보조 임무가 있음">⏳</span>` : "")
    + (JN.events.includes(q.id) ? `<span class="ic jn" title="끝나면 조니와의 관계 장면(렐릭 오작동)">♫</span>` : JN.memories.includes(q.id) ? `<span class="ic jn" title="조니의 기억">♪</span>` : "")
    + (q.opt ? `<span class="bd opt">선택 루트</span>` : "");
}
function row(q, o = {}) {
  const hq = hidden(q.sp, "q:" + q.id), done = isDone(q.id);
  const area = !o.noArea && q.area && q.area !== "-" ? `<span class="area">${esc(q.area)}</span>` : "";
  const sum = hq ? `<span class="qs">스포일러</span>` : q.sum ? `<span class="qs">${esc(q.sum)}</span>` : "";
  const isOpen = openIds.has(q.id) || (o.autoOpen && !openIds.has("x:" + q.id));
  const fl = q.flags.map((f, fi) => {
    const hf = hq || hidden(f.sp, "f:" + q.id + ":" + fi);
    return `<li class="${f.k}"><span class="lab">${ICON[f.k] || "·"} ${LAB[f.k]}</span>${hf ? `<button class="sp" data-r="f:${q.id}:${fi}">스포일러 — 눌러서 보기</button>` : esc(f.t) + (f.r ? `<span class="rec">만회: ${esc(f.r)}</span>` : "")}</li>`;
  }).join("");
  const tips = !hq && q.tips ? q.tips.map(t => `<li class="tip"><span class="lab">· 참고</span>${esc(t)}</li>`).join("") : "";
  const kills = q.list === "main" && KILLS[q.id] ? KILLS[q.id].filter(x => !isDone(x.q.id) && avail(x.q) !== false && !(x.f.sp && S.spoil)) : [];
  const kl = kills.length ? `<li class="deadline"><span class="lab">⏳ 끝내면 못 하게 됨</span>${kills.map(x => `<a data-go="${esc(x.q.id)}">${esc(x.q.name)}</a>${x.q.area && x.q.area !== "-" ? ` (${esc(x.q.area)})` : ""}`).join(", ")}</li>` : "";
  const a = q.list !== "main" ? avail(q) : true;
  const opened = q.list !== "main" ? (state.open[q.id] ? `<span class="qe">열림 기록: ${[].concat(state.open[q.id]).map(id => ALL[id] ? esc(ALL[id].name) : id).join(", ")} 이후</span> <button class="btn sm" data-act="unopen">기록 지우기</button>`
    : a === true ? "" : `<button class="btn sm" data-act="open">지금 열림</button><span class="qe">게임 일지에 이 퀘스트가 들어왔으면 누르세요.</span>`) : "";
  const cond = q.list !== "main" && q.open && !state.open[q.id] ? `<span class="qe">열리는 시점: ${[].concat(q.open).map(id => ALL[id] ? "「" + esc(ALL[id].name) + "」" : id).join(", ")} 이후</span>` : "";
  return `<div class="q ${o.compact ? "compact" : ""} ${o.st ? "st-" + o.st : ""} ${done ? "done" : ""} ${o.next ? "next" : ""} ${isOpen ? "open" : ""}" data-id="${esc(q.id)}">
    <div class="qh"><input type="checkbox" ${done ? "checked" : ""} aria-label="완료"><div class="qt"><div><span class="qn">${esc(o.compact ? q.name.replace(/^의뢰: /, "") : q.name)}</span>${o.compact && q.list === "gig" ? `<span class="tag">의뢰</span>` : ""}${o.st === "lock" ? `<span class="tag lock">아직 안 열림${(() => { const m = (openOf(q) || []).find(x => !isDone(x)); return m && ALL[m] ? " · 「" + esc(ALL[m].name) + "」 후" : ""; })()}</span>` : o.st === "unk" ? `<span class="tag">시점 모름</span>` : o.st === "gone" ? `<span class="tag gone">마감 지남</span>` : ""}${area}</div>${sum}</div><span class="ics">${icons(q)}</span></div>
    <div class="qb">${hq ? `<p><button class="sp" data-r="q:${q.id}">스포일러 — 눌러서 보기</button></p>` : (q.desc ? `<p class="desc">${esc(q.desc)}</p>` : "") + (fl || kl || tips ? `<ul class="fl">${fl}${kl}${tips}</ul>` : "")}
      <div class="qa">${cond}${opened}${q.ref ? `<button class="btn sm ref">원문 보기</button>` : ""}</div></div></div>`;
}

/* ---------- 사이버 사이코 목격(레지나, 17건) ---------- */
// [이름, 지역, 세부 지역, 선행 메인 퀘스트 id, 참고]. 완료는 state.done["CPS<번호>"]에 저장(백업 파일에 같이 들어감)
const CPS = [
  ["관짝", "왓슨", "노스사이드", "p3"], ["피의 의식", "왓슨", "노스사이드", "a7", "밤에만 나타남"], ["시체가 쌓이는 곳", "왓슨", "노스사이드", "p3"],
  ["전쟁의 악마", "왓슨", "가부키", "p3"], ["모워 중위", "왓슨", "가부키", "p3"], ["큰물로 가는 티켓", "왓슨", "리틀 차이나", "p3"],
  ["귀를 막고", "도심", "다운타운", "p3"], ["나이트 시티의 유령", "도심", "기업 플라자", "p3"],
  ["법률 조문", "헤이우드", "웰스프링스", "p3"], ["해변 카페", "헤이우드", "웰스프링스", "p3"],
  ["호수 위의 연기", "퍼시피카", "코스트뷰", "p3"], ["눈에는 눈", "퍼시피카", "코스트뷰", "e5"],
  ["굴다리", "산토 도밍고", "아로요", "p3"], ["할인 중인 리퍼닥", "산토 도밍고", "란초 코로나도", "p3"],
  ["웨이스트랜드", "배드랜드", "", "c3"], ["언덕 위의 집", "배드랜드", "", "c3"], ["두 번째 기회", "배드랜드", "", "c3"]
].map((r, i) => ({id: "CPS" + (i + 1), name: r[0], area: r[1], sub: r[2], need: r[3], note: r[4] || ""}));
let sgQ = "", sgUpdate = null;   // 보조 임무·의뢰 검색어, 결과만 다시 그리는 함수
const normQ = t => String(t || "").toLowerCase().replace(/\s+/g, "");
const hitQ = (q, k) => [q.name, q.area, q.sub, q.sum, q.note, q.desc, q.en].some(v => normQ(v).includes(k));

/* ---------- 진행 상태 ---------- */
const ckOpen = new Set();   // 진행 막대에서 고른 구간(없으면 지금 구간)
function renderPlan() {
  const nx = nextMain(), cpi = nx ? nx.pi : PH[PH.length - 1].pi;
  if (selPi === cpi) selPi = null;
  const spi = selPi === null ? cpi : selPi;
  const strip = PH.map(({p, pi}) => {
    const qs = p.quests.filter(q => !q.opt), dn = qs.filter(q => isDone(q.id)).length;
    const cls = pi === cpi ? "cur" : dn === qs.length ? "done" : "";
    return `<span class="st ${cls} ${pi === spi && pi !== cpi ? "sel" : ""}" data-pi="${pi}" title="${esc(p.title)} ${dn}/${qs.length}">${cls === "done" ? "✓ " : cls === "cur" ? "▶ " : ""}${esc(p.title.replace(/^\d막 · |^2막 · /, ""))}</span>`;
  }).join(`<span class="arr">─</span>`);
  const cp = LISTS.main[spi], isCur = spi === cpi;
  const doneQ = cp.quests.filter(q => isDone(q.id)), leftQ = cp.quests.filter(q => !isDone(q.id));
  const mainRows = (doneQ.length ? `<details class="grp2 dn"><summary>끝낸 퀘스트 <span class="qe">${doneQ.length}</span></summary>${doneQ.map(q => row(q)).join("")}</details>` : "")
    + leftQ.map(q => row(q, {next: q === nx, autoOpen: q === nx})).join("");
  const later = PH.find(x => x.pi > cpi && x.p.quests.some(q => !q.opt && !isDone(q.id)));
  const lq = later && later.p.quests.find(q => !q.opt && !isDone(q.id));

  /* 놓치는 퀘스트: 어느 퀘스트 전에 해야 하는지, 루트 순서대로 */
  const whereQ = q => { const p = LISTS[q.list][q.pi]; return `${esc(p.title.split(" › ").pop())} ${p.quests.indexOf(q) + 1}번째`; };
  const dl = {}, rush = [];
  Object.values(ALL).forEach(q => {
    if (q.list === "main" || isDone(q.id)) return;
    q.flags.forEach(f => {
      if (f.k !== "deadline" || (f.sp && S.spoil)) return;
      if (avail(q) === false) return;   // 앞 퀘스트를 안 끝낸 후속은 숨김
      if (f.u && ALL[f.u] && !isDone(f.u)) { if (!(dl[f.u] = dl[f.u] || []).includes(q)) dl[f.u].push(q); }
      else if (!f.u && avail(q) === true && !expired(q) && !rush.includes(q)) rush.push(q);
    });
  });
  const ord = (id, n = 0) => { const q = ALL[id], i = MAIN.indexOf(q); if (i >= 0) return i; const o = openOf(q); return o && n < 9 ? ord(o[0], n + 1) + 0.5 : 999; };
  const phPos = pi => PH.findIndex(x => x.pi === pi), horizon = phPos(cpi) + 1;   // 지금 구간과 다음 구간까지만
  const dlKeys = Object.keys(dl).filter(u => { const o = ord(u); return o < 999 && phPos(MAIN[Math.floor(o)].pi) <= horizon; }).sort((x, y) => ord(x) - ord(y));
  const ge = goalEnding(), gneed = ge ? ge.need.filter(id => !isDone(id)) : [];
  const goalHtml = ge && (gneed.length || ge.k === "tower") ? `<div class="wl"><b class="when">목표 엔딩 「${esc(ge.name)}」 — 「녹턴 OP55N1」 전에 <span class="wh">${esc(ge.how)}</span></b>${gneed.map(id => row(ALL[id])).join("")}</div>` : "";
  const warnHtml = dlKeys.length || rush.length || goalHtml ? `<div class="card warn"><h3>⚠ 놓치는 퀘스트</h3>`
    + dlKeys.map(u => `<div class="wl"><b class="when">「${esc(ALL[u].name)}」 전에 <span class="wh">${whereQ(ALL[u])}</span></b>${dl[u].map(q => row(q)).join("")}</div>`).join("")
    + goalHtml + (rush.length ? `<div class="wl"><b class="when">받으면 바로 <span class="wh">받은 뒤 오래 두면 실패</span></b>${rush.map(q => row(q)).join("")}</div>` : "") + `</div>` : "";

  /* 보조 임무 · 의뢰 전체(201개): 지역별, 상태 표시 */
  const SG = Object.values(ALL).filter(q => q.list !== "main");
  const stOf = q => isDone(q.id) ? "done" : expired(q) ? "gone" : avail(q) === true ? "open" : avail(q) === null ? "unk" : "lock";
  const ST_ORD = {open: 0, unk: 1, lock: 2, gone: 3, done: 4};
  const cnt = k => SG.filter(q => stOf(q) === k).length;
  const byArea = {}; SG.forEach(q => { const a = (q.area || "-").split(/\s*(?:→|,)\s*/)[0]; (byArea[a] = byArea[a] || []).push(q); });
  const ckGrp = (key, title, qs) => { const op = qs.filter(q => stOf(q) === "open").length;
    return `<details class="ckg" data-k="${esc(key)}" ${ckOpen.has(key) ? "open" : ""}><summary>${esc(title)} <span class="gc"><span class="op">열림 ${op}</span> · <span class="tt">전체 ${qs.length}</span></span></summary>${qs.sort((x, y) => ST_ORD[stOf(x)] - ST_ORD[stOf(y)] || pri(y) - pri(x) || (x.list === "side" ? -1 : 1)).map(q => row(q, {noArea: true, compact: true, st: stOf(q)})).join("")}</details>`; };
  const fit = [...AREAS, "-"].filter(a => byArea[a]).map(a => ckGrp(a, a === "-" ? "지역 없음" : a, byArea[a])).join("");
  const sgOut = () => { const sk = normQ(sgQ);
    if (!sk) return fit;
    const shits = SG.filter(q => hitQ(q, sk)).sort((x, y) => ST_ORD[stOf(x)] - ST_ORD[stOf(y)]);
    return `<div class="sres"><p class="qe">「${esc(sgQ)}」 검색 결과 ${shits.length}건${CPS.some(c => hitQ(c, sk)) ? " · 사이버 사이코 목격은 아래 칸에 표시" : ""}</p>${shits.map(q => row(q, {compact: true, st: stOf(q)})).join("") || `<p class="qe">맞는 보조 임무·의뢰가 없습니다.</p>`}</div>`; };
  const sbox = `<div class="sgs"><input id="sgq" type="search" placeholder="이름·지역·내용으로 찾기" value="${esc(sgQ)}" autocomplete="off"><button class="btn sm" data-sgq="clear" ${sgQ ? "" : "hidden"}>지우기</button></div>`;
  const cpDone = CPS.filter(c => isDone(c.id)).length;
  const cpRow = c => { const lock = c.need && !isDone(c.need) && ALL[c.need];
    return `<label class="cpr ${isDone(c.id) ? "done" : ""}"><input type="checkbox" data-cp="${c.id}" ${isDone(c.id) ? "checked" : ""}><span class="qn">${esc(c.name)}</span><span class="area">${esc(c.area)}${c.sub ? " · " + esc(c.sub) : ""}</span>${lock ? `<span class="tag lock">「${esc(ALL[c.need].name)}」 후</span>` : ""}${c.note ? `<span class="tag">${esc(c.note)}</span>` : ""}</label>`; };
  const cpOut = () => { const sk = normQ(sgQ), l = sk ? CPS.filter(c => hitQ(c, sk)) : CPS; return l.map(cpRow).join("") || `<p class="qe">맞는 사이버 사이코 목격이 없습니다.</p>`; };
  // 검색어를 칠 때는 결과 부분만 바꿈(입력창을 다시 만들면 한글 조합이 깨짐)
  sgUpdate = () => { const a = $("sgout"), b = $("cpout"), c = document.querySelector("[data-sgq=clear]"); if (a) a.innerHTML = sgOut(); if (b) b.innerHTML = cpOut(); if (c) c.hidden = !sgQ; };
  const pk = Object.values(ALL).find(q => q.name === "사이코 킬러");
  const cpCard = `<div class="card cpcard"><h3>사이버 사이코 목격 <span class="cnt">${cpDone}/${CPS.length}</span></h3>
    <div class="cpbar"><span style="width:${Math.round(cpDone / CPS.length * 100)}%"></span></div>
    ${cpDone === CPS.length && pk && !isDone(pk.id) ? `<p class="qe">17건을 다 끝냈습니다. 레지나의 연락을 받아 「사이코 킬러」를 마무리하세요.</p>` : ""}
    <div id="cpout">${cpOut()}</div>
    <p class="qe">17명을 모두 죽이지 않고 제압하면 마지막에 레지나의 추가 퀘스트가 나옵니다. 쓰러진 뒤 다시 공격하면 죽습니다.</p></div>`;

  /* 조니와의 관계 */
  const evs = JN.events.slice().sort((a, b) => MAIN.indexOf(ALL[a]) - MAIN.indexOf(ALL[b]));   // 루트 순서
  const seen = evs.filter(isDone).length, nxe = evs.find(id => !isDone(id));
  const where = id => { const q = ALL[id], p = LISTS.main[q.pi]; return `<b class="nq">「${esc(q.name)}」</b> <span class="wh2">${esc(p.title)} ${p.quests.indexOf(q) + 1}번째</span>`; };
  const trig = i => evs[i] ? `<span class="qe">「${esc(ALL[evs[i]].name)}」 끝나고</span> ` : "";
  const jbar = JN.stages.map((t, i) => `<span class="js ${i < seen ? "on" : ""}">${i + 1}</span>`).join("");
  const jlines = JN.stages.map((t, i) => i < seen ? `<li class="on"><b>${i + 1}.</b> ${esc(t)}</li>`
    : `<li><b>${i + 1}.</b> ${S.spoil && !revealed.has("j:" + i) ? `<button class="sp" data-r="j:${i}">내용 가림 — 눌러서 보기</button>` : esc(t)}</li>`).join("");
  const jcard = JN.stages.length ? `<div class="card jcard"><h3>조니와의 관계 <span class="jbar">${jbar}</span> <span class="cnt jc">${seen}/${JN.stages.length}</span></h3>
    <p class="jnext">${nxe ? `<span class="lb">다음</span> ${where(nxe)} 종료 후` : "네 장면을 모두 봤습니다."}</p>
    <ul class="jl">${jlines}</ul></div>` : "";
  $("plan").innerHTML = `<div class="toprow"><div class="strip">${strip}</div>${slotBar()}</div>
    <div class="grid"><div>
      <div class="card now ${isCur ? "" : "peek"}"><h3>${isCur ? "지금 구간" : "구간 보기"}: ${esc(cp.title)} <span class="cnt">${cp.quests.filter(q => isDone(q.id)).length}/${cp.quests.length}</span>${isCur ? "" : ` <button class="btn sm" data-pi="${cpi}">지금 구간으로</button>`}</h3>
        ${cp.desc ? `<p class="pd">${esc(cp.desc)}</p>` : ""}${mainRows}
        ${isCur && later ? `<p class="nextb">구간을 끝내면 → <b class="nph">${esc(later.p.title)}</b>${lq ? ` · <b class="nq">「${esc(lq.name)}」</b>${lq.area && lq.area !== "-" ? ` <span class="area">${esc(lq.area)}</span>` : ""}` : ""}</p>` : ""}</div>
      ${jcard}</div>
      <div>${warnHtml}
        <div class="card"><h3>보조 임무 · 의뢰</h3>
          <div class="stats"><div class="sb"><b>${SG.length}</b><span>전체</span></div><div class="sb ok"><b>${cnt("done")}</b><span>완료</span></div><div class="sb op"><b>${cnt("open")}</b><span>열림</span></div>
          <div class="sb lk"><b>${cnt("lock")}</b><span>아직 안 열림</span></div><div class="sb uk"><b>${cnt("unk")}</b><span>시점 모름</span></div><div class="sb gn"><b>${cnt("gone")}</b><span>마감 지남</span></div></div>${sbox}<div id="sgout">${sgOut()}</div></div>
        ${cpCard}
      </div>
    </div>`;
}

/* ---------- 세이브 칸 ---------- */
let slotMode = "";   // "" | "rename" | "delete"
function slotBar() {
  const opts = S.order.map(id => `<option value="${esc(id)}" ${id === S.cur ? "selected" : ""}>${esc(S.slots[id].name)}</option>`).join("");
  if (slotMode === "rename") return `<div class="slotbar"><input id="slotname" value="${esc(state.name)}" maxlength="20"><button class="btn sm" data-slot="rename-ok">확인</button><button class="btn sm" data-slot="cancel">취소</button></div>`;
  return `<div class="slotbar"><select id="slotsel" title="세이브 칸">${opts}</select>
    <button class="btn sm" data-slot="new" title="새 세이브 만들기">새로</button><button class="btn sm" data-slot="rename">이름 바꾸기</button>
    <button class="btn sm route-btn" data-edit="1">루트 편집</button>
    <button class="btn sm ${slotMode === "delete" ? "danger" : ""}" data-slot="delete">${slotMode === "delete" ? "한 번 더 누르면 삭제" : "삭제"}</button>
    <span class="qe" id="slotstat">${state.updated ? "자동 저장됨 " + new Date(state.updated).toLocaleTimeString("ko-KR", {hour: "2-digit", minute: "2-digit"}) : ""}</span></div>`;
}
document.addEventListener("input", e => { if (e.target.id !== "sgq") return;
  sgQ = e.target.value; if (sgUpdate) sgUpdate(); else renderPlan(); });
document.addEventListener("click", e => {
  if (e.target.closest("[data-sgq=clear]")) { sgQ = ""; const i = $("sgq"); if (i) { i.value = ""; i.focus(); } if (sgUpdate) sgUpdate(); return; }
  const cb = e.target.closest("input[data-cp]"); if (!cb) return;
  const id = cb.dataset.cp;
  if (cb.checked) { state.done[id] = true; (state.doneAt = state.doneAt || {})[id] = Date.now(); } else { delete state.done[id]; if (state.doneAt) delete state.doneAt[id]; }
  save(); renderPlan(); });
let delTimer = null;
document.addEventListener("change", e => { if (e.target.id === "slotsel") { slotMode = ""; useSlot(e.target.value); } });
document.addEventListener("keydown", e => { if (e.target.id === "slotname" && e.key === "Enter") document.querySelector("[data-slot=rename-ok]").click(); });
document.addEventListener("click", e => {
  const b = e.target.closest("[data-slot]"); if (!b) return;
  const act = b.dataset.slot;
  if (act === "new") {
    let n = 1; while (S.slots["save" + n]) n++;
    const id = "save" + n; S.slots[id] = newSlot("세이브" + n, true); S.order.push(id); slotEvents.forEach(f => f("new", id)); useSlot(id);
  } else if (act === "rename") { slotMode = "rename"; renderPlan(); const i = $("slotname"); i.focus(); i.select(); }
  else if (act === "rename-ok") { const v = $("slotname").value.trim(); if (v) { state.name = v; save(); slotEvents.forEach(f => f("rename", S.cur)); } slotMode = ""; renderPlan(); }
  else if (act === "cancel") { slotMode = ""; renderPlan(); }
  else if (act === "delete") {
    if (S.order.length < 2) { showSaved("세이브가 하나뿐이라 지울 수 없습니다."); return; }
    if (slotMode !== "delete") { slotMode = "delete"; renderPlan(); clearTimeout(delTimer); delTimer = setTimeout(() => { if (slotMode === "delete") { slotMode = ""; renderPlan(); } }, 5000); return; }
    const id = S.cur; slotMode = ""; delete S.slots[id]; S.order = S.order.filter(x => x !== id); slotEvents.forEach(f => f("delete", id)); useSlot(S.order[0]);
  }
});

/* ---------- 루트 편집: 기본은 구간 단위, 세부 편집은 퀘스트 단위 ---------- */
let E = null;   // {seq, fixed, mode: "simple" | "detail"}
const FORCED = ROUTE.main.slice(0, 2).flatMap(p => p.quests.map(q => q.id));
const PLX = ["g11", "g12", "g13"];
const branchOf = seq => seq.includes("g11") ? "g11" : seq.includes("g12") ? "g12" : null;
const exOf = seq => new Set(excludedBy(branchOf(seq)));
const canPick = (id, seq = E.seq) => !((id === "h0" || id === "g13") && !branchOf(seq)) && !seq.includes(id) && !exOf(seq).has(id) && (!PRED[id] || seq.includes(PRED[id])) && (REQ[id] || []).every(r => seq.includes(r));
function ePick(id) { if (!canPick(id)) return false; E.seq.push(id); return true; }
function eFill(order) { let go = true; while (go) { go = false; for (const id of order) if (ePick(id)) { go = true; break; } } }
function eRevalidate() { const keep = E.seq.slice(0, E.fixed); E.seq.slice(E.fixed).forEach(id => { if (canPick(id, keep)) keep.push(id); }); E.seq = keep; }
function eRemove(ids) {
  E.seq = E.seq.filter((id, i) => i < E.fixed || !ids.includes(id)); eRevalidate();
  if (E.mode === "simple") {   // 간단 편집에서는 반쯤 남은 구간도 통째로 뺌
    const fx = new Set(E.seq.slice(0, E.fixed));
    BLOCKS.forEach(B => { const mine = B.ids.filter(id => E.seq.includes(id) && !fx.has(id)); if (mine.length && B.ids.some(id => !E.seq.includes(id))) E.seq = E.seq.filter(id => !mine.includes(id)); });
    eRevalidate();
  }
}
const HIDS = ROUTE.main[ROUTE.main.length - 1].quests.map(q => q.id);
const needLeft = () => DEF_ORDER.filter(id => !E.seq.includes(id) && !ALL[id].opt && !HIDS.includes(id)).length + (branchOf(E.seq) ? 0 : 1);
const BLOCKS = LANES.filter(L => L >= 2 && L !== LANE.h0).flatMap(L => {
  const ids = ROUTE.main[L].quests.map(q => q.id), name = ROUTE.main[L].title.replace(/^\d막 · /, "");
  if (ids.includes("g11")) return [{key: "g", name: name + " (「불씨」까지)", ids: ids.filter(id => !PLX.includes(id))}, {key: "pl", name: "「불씨」 이후 — 하나만", choice: true, ids: []}];
  return [{key: "L" + L, name, ids}];
});
const blockOf = id => BLOCKS.find(B => B.ids.includes(id));
function blockAvail(B) {
  const tmp = E.seq.slice(), rem = B.ids.filter(id => !tmp.includes(id));
  if (!rem.length) return "done";
  for (const id of rem) { if (canPick(id, tmp)) tmp.push(id); else return "lock"; }
  return "av";
}
function editStart() {
  const done = MAIN.filter(q => isDone(q.id)).map(q => q.id);
  E = {seq: done, fixed: 0, mode: "simple", ending: state.route && state.route.ending || null};
  eFill(FORCED); E.fixed = E.seq.length;
  showView("edit");
}
function segsOf(seq) { const out = []; seq.forEach(id => { const L = LANE[id], last = out[out.length - 1]; if (last && last.L === L) last.ids.push(id); else out.push({L, ids: [id]}); }); return out; }
function renderEdit() {
  const left = needLeft(), detail = E.mode === "detail";
  const segs = segsOf(E.seq);
  const segNo = id => segs.findIndex(s => s.ids.includes(id)) + 1;
  let body;
  if (!detail) {
    // 흐름도: 칸 위치(열, 행)와 화살표
    const POS = {pro: [0, 1], a1: [1, 1], L2: [2, 0], L3: [2, 1], L4: [2, 2], L5: [3, 0], g: [4, 0], g11: [5, 0], g12: [5, 1], L6: [4, 2], end: [6, 1]};
    const ARROWS = [["pro", "a1"], ["a1", "L2"], ["a1", "L3"], ["a1", "L4"], ["L2", "L5"], ["L5", "g"], ["g", "g11"], ["g", "g12"], ["L3", "L6"], ["L4", "L6"], ["L5", "L6"], ["g11", "end"], ["g12", "end"], ["L6", "end"]];
    const BW = 154, BH = 66, CW = 188, RH = 92, PAD = 8;
    const xy = k => ({x: PAD + POS[k][0] * CW, y: PAD + POS[k][1] * RH});
    const W = PAD * 2 + 6 * CW + BW, H = PAD * 2 + 2 * RH + BH;
    const box = (k, cls, inner, attr = "") => { const {x, y} = xy(k); return `<button class="blk dgb ${cls}" style="left:${x}px;top:${y}px;width:${BW}px;height:${BH}px" ${attr}>${inner}</button>`; };
    const fixedBox = (k, L) => box(k, "fo", `<b>${segNo(ROUTE.main[L].quests[0].id)}</b><span class="bn">${esc(ROUTE.main[L].title)}</span><span class="bq">${ROUTE.main[L].quests.length}개</span>`, "disabled");
    let boxes = fixedBox("pro", 0) + fixedBox("a1", 1);
    const ge = E.ending && ENDINGS.find(x => x.k === E.ending);
    boxes += box("end", "fo", `<span class="bn">엔딩</span>${ge ? `<span class="bq">목표: ${esc(ge.name)}</span>` : ""}`, "disabled");
    BLOCKS.forEach(B => {
      if (B.choice) {
        const br = branchOf(E.seq), ok = E.seq.includes("g10"), lockedBr = isDone("g11") || isDone("g12");
        [["g11", "리드 편"], ["g12", "송버드 편"]].forEach(([id, nm]) => {
          const on = br === id, cls = on ? "pk" : !ok || lockedBr ? "lk" : br ? "ex" : "av";
          boxes += box(id, cls, `${on ? `<b>${segNo(id)}</b>` : ""}<span class="bn">${nm}</span>${E.ending === "tower" ? `<span class="bq">탑: 리드에게 넘기기</span>` : ""}`, `data-br="${id}" ${cls === "lk" ? "disabled" : ""}`);
        });
        return;
      }
      const st = blockAvail(B), fixed = B.ids.every(id => E.seq.indexOf(id) > -1 && E.seq.indexOf(id) < E.fixed);
      const part = st === "av" && B.ids.some(id => E.seq.includes(id));
      const need = [...new Set(B.ids.flatMap(id => (REQ[id] || [])).filter(r => !B.ids.includes(r) && !FORCED.includes(r) && !E.seq.includes(r)).map(r => blockOf(r)).filter(Boolean).map(x => x.name.replace(/\(.*\)/, "").trim()))];
      const cls = fixed ? "fx" : st === "done" ? "pk" : st === "av" ? "av" : "lk";
      boxes += box(B.key, cls, `${st === "done" ? `<b>${segNo(B.ids[B.ids.length - 1])}</b>` : ""}<span class="bn">${esc(B.name.replace(/\s*\(.*\)/, ""))}</span><span class="bq">${B.ids.length}개${fixed ? " · 끝냄" : part ? " · 일부 끝냄" : ""}</span>`, `data-blk="${B.key}" ${cls === "fx" || cls === "lk" ? "disabled" : ""}`);
    });
    const lines = ARROWS.map(([a, b]) => { const A = xy(a), B2 = xy(b), x1 = A.x + BW, y1 = A.y + BH / 2, x2 = B2.x, y2 = B2.y + BH / 2, m = x2 - (CW - BW) / 2;
      if (y1 === y2) return `<path d="M${x1},${y1} H${x2 - 2}" marker-end="url(#ah)"/>`;
      const r = 8, d = y2 > y1 ? 1 : -1;
      return `<path d="M${x1},${y1} H${m - r} Q${m},${y1} ${m},${y1 + d * r} V${y2 - d * r} Q${m},${y2} ${m + r},${y2} H${x2 - 2}" marker-end="url(#ah)"/>`; }).join("");
    body = `<p class="qe">하고 싶은 순서대로 누르세요. 다시 누르면 취소됩니다.</p>
      <div class="dgwrap"><div class="dg" style="width:${W}px;height:${H}px">
        <svg width="${W}" height="${H}"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z"/></marker></defs>${lines}</svg>
        ${boxes}<span class="dgor" style="left:${xy("g11").x + BW / 2 - 14}px;top:${xy("g11").y + BH + 6}px">또는</span></div></div>`;
  } else {
    const lanes = LANES.map(L => {
      const p = ROUTE.main[L], auto = L < 2;
      const nodes = p.quests.map(q => {
        const n = E.seq.indexOf(q.id) + 1, ex = exOf(E.seq);
        const st = n && n <= E.fixed ? (isDone(q.id) ? "fx" : "fo") : n ? "pk" : ex.has(q.id) ? "ex" : canPick(q.id) ? "av" : "lk";
        const cross = (REQ[q.id] || []).filter(r => LANE[r] !== L && !FORCED.includes(r));
        return `<button class="nd ${st}" data-pick="${q.id}" ${st === "av" || st === "pk" ? "" : "disabled"} title="${st === "pk" ? "다시 누르면 취소" : esc(q.name)}">${n ? `<b>${n}</b>` : ""}<span>${esc(q.name)}</span>${cross.length && !n ? `<i>${cross.map(r => "「" + esc(ALL[r].name) + "」").join("·")} 뒤</i>` : ""}</button>`;
      }).join(`<span class="ar">→</span>`);
      return `<div class="lane ${auto ? "auto" : ""}"><div class="ln">${esc(p.title.replace(/^\d막 · /, ""))}${auto ? " (자동)" : ""}</div><div class="nodes">${nodes}</div></div>`;
    }).join("");
    body = `<p class="qe">퀘스트를 하나씩 누르는 순서대로 정합니다. 고른 퀘스트를 다시 누르면 취소되고, 그 퀘스트가 있어야 하는 뒤쪽 퀘스트도 함께 빠집니다. 「불씨」 뒤 두 편은 하나만 고를 수 있습니다.</p>
      <div class="ebar">${(ROUTE.presets || []).map((p, i) => `<button class="btn sm" data-e="pre" data-i="${i}" title="${esc(p.note)}">미리 만든 루트: ${esc(p.name)}</button>`).join("")}</div>
      <div class="lanes">${lanes}</div>`;
  }
  const ends = `<div class="goal"><h4>목표 엔딩</h4><div class="gl">${ENDINGS.map(x => {
    const miss = x.need.filter(id => !isDone(id)), ok = !miss.length;
    return `<button class="gc2 ${E.ending === x.k ? "on" : ""}" data-end="${x.k}"><span class="bn">${esc(x.name)} <span class="tc">${esc(x.card)}</span></span><span class="bq">${esc(x.how)}</span><span class="gs ${ok ? "ok" : ""}">${x.need.length ? (ok ? "조건 갖춤" : "아직: " + miss.map(id => "「" + esc(ALL[id].name) + "」").join("·")) : x.k === "tower" ? "팬텀 리버티에서 선택" : "언제든"}</span></button>`; }).join("")}</div></div>`;
  const pv = segs.map(s => { const fx = s.ids.every(id => E.seq.indexOf(id) < E.fixed);
    const full = ROUTE.main[s.L].quests.filter(q => !PLX.includes(q.id)), core = s.ids.filter(id => !PLX.includes(id));
    const br = s.ids.includes("g11") ? " (리드 편)" : s.ids.includes("g12") ? " (송버드 편)" : "";
    const sub = core.length === full.length || !core.length ? "" : core.map(id => ALL[id].name).map(esc).join(" → ");
    return `<li class="${fx ? "fo" : ""}">${esc(ROUTE.main[s.L].title.replace(/^\d막 · /, ""))}${br} <span class="qe">${sub}</span></li>`; }).join("");
  const pvEnd = HIDS.every(id => E.seq.includes(id)) ? "" : `<li class="fo">엔딩 <span class="qe">${E.ending ? "목표: " + esc(ENDINGS.find(x => x.k === E.ending).name) : ""}</span></li>`;
  $("edit").innerHTML = `<div class="card"><h3>루트 편집 <span class="qe">${esc(state.name)}${detail ? " · 세부 편집" : ""}</span></h3>
    <div class="ebar"><button class="btn sm" data-e="reset">초기화</button><button class="btn sm" data-e="def">기본 루트</button>
    <button class="btn sm route-btn" data-e="mode">${detail ? "간단 편집으로" : "세부 편집"}</button>
    <span class="spacer"></span><span class="qe">${left ? `아직 안 정한 것 ${left}개` : "모두 정했습니다"}</span>
    <button class="btn sm" data-e="cancel">취소</button><button class="btn sm save" data-e="save" ${left ? "disabled" : ""}>이 루트로 저장</button></div>
    ${body}${ends}</div>
    <div class="card"><h3>정한 순서</h3><ol class="pv">${pv}${pvEnd}</ol></div>`;
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-edit]")) { editStart(); return; }
  if (!E || view !== "edit") return;
  const pk = e.target.closest("[data-pick]");
  if (pk) { const id = pk.dataset.pick; if (E.seq.includes(id)) eRemove([id]); else ePick(id); renderEdit(); return; }
  const bk = e.target.closest("[data-blk]");
  if (bk) { const B = BLOCKS.find(x => x.key === bk.dataset.blk);
    if (blockAvail(B) === "done") eRemove(B.ids); else B.ids.forEach(id => ePick(id));
    renderEdit(); return; }
  const en = e.target.closest("[data-end]"); if (en) { E.ending = E.ending === en.dataset.end ? null : en.dataset.end; renderEdit(); return; }
  const br = e.target.closest("[data-br]");
  if (br) { const id = br.dataset.br, cur = branchOf(E.seq);
    if (cur === id) eRemove(PLX);
    else if (cur) { E.seq = E.seq.map(x => x === cur ? id : x).filter(x => !(id === "g12" && x === "g13")); eRevalidate(); }
    else ePick(id);
    renderEdit(); return; }
  const b = e.target.closest("[data-e]"); if (!b) return;
  const a = b.dataset.e;
  if (a === "reset") E.seq = E.seq.slice(0, E.fixed);
  else if (a === "def") { const br = branchOf(E.seq); E.seq = E.seq.slice(0, E.fixed); eFill(DEF_ORDER.filter(id => !ALL[id].opt)); ePick(br || "g12"); }
  else if (a === "mode") E.mode = E.mode === "detail" ? "simple" : "detail";
  else if (a === "pre") { const pr = ROUTE.presets[+b.dataset.i], br = branchOf(E.seq); E.seq = E.seq.slice(0, E.fixed);
    const o = DEF_ORDER.filter(id => !ALL[id].opt && !pr.move.includes(id)); o.splice(o.indexOf(pr.after) + 1, 0, ...pr.move); eFill(o); if (br) ePick(br); }
  else if (a === "cancel") { E = null; showView("plan"); return; }
  else if (a === "save") { const br = branchOf(E.seq); eFill(DEF_ORDER); state.route = {order: E.seq.slice(), branch: br, ending: E.ending}; E = null; buildRoute(); save(); showView("plan"); return; }
  renderEdit();
});

/* ---------- 지역별 ---------- */
function renderAll() { if (view === "edit") { if (E) renderEdit(); return; } if (view === "plan") renderPlan(); if (qpopId) showQuestPop(qpopId); }

/* 퀘스트 이름 링크: 진행 상태 화면에 있으면 그 줄을 펼치고, 없으면 작은 창으로 설명을 보여 줌 */
let qpopId = null;
function showQuestPop(id) {
  const q = ALL[id]; if (!q) return; qpopId = id; openIds.add(id);
  let box = $("qpop"); if (!box) { box = document.createElement("div"); box.id = "qpop"; box.className = "qpop"; document.querySelector("main").appendChild(box); }
  box.innerHTML = `<div class="qpopin"><div class="qpoph"><b>${esc(LNAME[q.list] || "")}</b><button class="btn sm" data-qpop="close">닫기</button></div>${row(q, {autoOpen: true})}</div>`;
  box.hidden = false;
}
function focusQuest(id) {
  if (view !== "plan") showView("plan");
  const el = document.querySelector(`#v-plan .q[data-id="${CSS.escape(id)}"]`);
  if (el) { openIds.add(id); const d = el.closest("details"); if (d) d.open = true; el.classList.add("open"); el.scrollIntoView({block: "center"}); return; }
  showQuestPop(id);
}

/* ---------- 완료 체크와 되돌리기 ---------- */
let undoTimer = null;
function setDone(id, on) {
  if (on) { state.done[id] = true; (state.doneAt = state.doneAt || {})[id] = Date.now(); } else { delete state.done[id]; if (state.doneAt) delete state.doneAt[id]; }
  save(); renderAll();
  const t = $("undo");
  if (on) {
    t.innerHTML = `「${esc(ALL[id].name)}」 완료로 표시함 <button class="btn sm" data-undo="${esc(id)}">되돌리기</button>`; t.hidden = false;
    clearTimeout(undoTimer); undoTimer = setTimeout(() => t.hidden = true, 8000);
  } else t.hidden = true;
}
document.addEventListener("click", e => { const b = e.target.closest("[data-undo]"); if (b) setDone(b.dataset.undo, false); });

/* ---------- 공통 클릭 ---------- */
main_events();
function main_events() {
  const root = document.querySelector("main");
  root.addEventListener("click", e => {
    if (e.target.closest("#v-wiki")) return;
    const ph = e.target.closest("[data-pi]:not(details)"); if (ph && e.target.closest("#plan")) { selPi = +ph.dataset.pi; renderPlan(); return; }
    const qc = e.target.closest("[data-qpop=close]"); if (qc) { qpopId = null; $("qpop").hidden = true; return; }
    const qbg = e.target.id === "qpop"; if (qbg) { qpopId = null; e.target.hidden = true; return; }
    const go = e.target.closest("a[data-go]"); if (go) { focusQuest(go.dataset.go); return; }
    const sp = e.target.closest(".sp[data-r]"); if (sp) { revealed.add(sp.dataset.r); renderAll(); return; }
    const qd = e.target.closest(".q"); if (!qd) return;
    const q = ALL[qd.dataset.id];
    if (e.target.matches("input[type=checkbox]")) { setDone(q.id, e.target.checked); return; }
    const act = e.target.closest("[data-act]");
    if (act) {
      if (act.dataset.act === "open") { const l = lastDoneMain(); state.open[q.id] = l ? l.id : "p1"; }
      else delete state.open[q.id];
      openIds.add(q.id); save(); renderAll(); return;
    }
    if (e.target.closest(".ref")) { gotoRef(q.ref[0], q.ref[1]); return; }
    if (e.target.closest(".qh")) {
      const on = !qd.classList.contains("open"); qd.classList.toggle("open", on);
      if (on) { openIds.add(q.id); openIds.delete("x:" + q.id); } else { openIds.delete(q.id); openIds.add("x:" + q.id); }
    }
  });
  root.addEventListener("toggle", e => { const d = e.target; if (d.matches && d.matches("details.ckg")) { if (d.open) ckOpen.add(d.dataset.k); else ckOpen.delete(d.dataset.k); } }, true);
  root.addEventListener("input", e => {
    if (!e.target.matches(".memo")) return;
    const id = e.target.closest(".q").dataset.id;
    if (e.target.value) state.memo[id] = e.target.value; else delete state.memo[id]; save();
  });
}
/* 백업 파일: 모든 세이브 칸(완료·메모·루트·빌드 등)과 설정을 한 파일로 */
$("exp").onclick = () => {
  const blob = new Blob([JSON.stringify({app: "cp2077-guide", ver: 4, saved: new Date().toISOString(), data: S}, null, 1)], {type: "application/json"});
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = "사이버펑크가이드_백업_" + new Date().toISOString().slice(0, 10) + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("imp").onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  const fail = () => { $("todo").hidden = false; $("todo").innerHTML = "<h4>불러오기 실패 — 이 가이드의 백업 파일이 아닙니다.</h4>"; };
  f.text().then(t => {
    const d = JSON.parse(t);
    if (d && d.app === "cp2077-guide" && d.data && d.data.slots && d.data.order) {   // 전체 백업: 지금 기록을 통째로 바꿈(바꾸기 전 기록은 따로 남김)
      try { localStorage.setItem(Store.KEY + "-before-import", JSON.stringify(S)); } catch (x) {}
      S = d.data; if (!S.slots[S.cur]) S.cur = S.order[0]; useSlot(S.cur);
      $("todo").hidden = false; $("todo").innerHTML = `<h4>불러왔습니다 — 세이브 ${S.order.length}개 (${esc(d.saved ? d.saved.slice(0, 10) : "")} 백업)</h4>`;
      if (window.renderBuild && view === "build") window.renderBuild(); return;
    }
    if (d && typeof d.done === "object") { state.done = d.done || {}; state.memo = d.memo || {}; state.open = d.open || {}; save(); renderAll(); $("todo").hidden = true; return; }   // 예전 형식(세이브 하나)
    fail();
  }).catch(fail);
  e.target.value = "";
};
/* 사용 안내 */
$("help").onclick = () => {
  $("todo").hidden = false;
  $("todo").innerHTML = `<h4>사용 안내</h4><ul>
    <li>PC 브라우저(크롬·엣지 등)에서 이 파일을 열어 씁니다. 휴대폰은 지원하지 않습니다.</li>
    <li>체크한 내용은 자동으로 이 브라우저 안에 저장됩니다. 브라우저를 바꾸거나 방문 기록·사이트 데이터를 지우면 사라지니, 설정 › 백업 파일로 저장으로 가끔 백업해 두세요.</li>
    <li>세이브 칸을 여러 개 만들어 회차별로 따로 기록할 수 있습니다.</li>
    <li>새 판을 받으면 파일만 바꿔 열면 됩니다. 같은 브라우저라면 기록은 그대로 이어집니다.</li>
    <li>퀘스트·특전 설명은 나무위키에서 가져와 요약·재배열했습니다. 이름을 누르면 원문 위치로 갑니다.</li></ul>
    <p><button class="btn sm" id="helpclose">닫기</button></p>`;
  $("helpclose").onclick = () => { $("todo").hidden = true; };
  document.querySelector("details.menu").open = false;
};

/* ---------- 나무위키 정보 ---------- */
let curDoc = null, term = "";
const GROUPS = [["이야기", ["스토리", "보조 임무", "의뢰", "도전 과제"]], ["장비", ["장비", "총기", "핸드건", "서브 머신 건", "라이플", "샷건", "머신건", "총기 업그레이드", "근접 무기", "사이버웨어", "퀵핵", "특전과 렐릭"]]];
$("docs").innerHTML = GROUPS.map(([g, ids]) => `<div class="grp">${g}</div>` + ids.filter(id => DOCS.some(d => d.id === id)).map(id => `<button data-d="${esc(id)}">${esc(id)}</button>`).join("")).join("");
$("docs").onclick = e => { const b = e.target.closest("button[data-d]"); if (b) { openDoc(b.dataset.d); window.scrollTo(0, 0); } };
const lvl = n => n.split(".").length;
const isSp = (doc, i) => doc.sp && i >= doc.sp;
const fmt = (line, doc) => esc(line).replace(/\[(\d+|[A-Z])\]/g, (m, k) => doc.fn[k] !== undefined ? `<sup class="fn" data-k="${k}">[${k}]</sup>` : m);

/* 가독성 정리: 내용은 그대로 두고 형태만 바꿉니다.
   ① "항목: 값" 줄 → 정보 상자  ② 이름표 다음 줄 값(탄창·효과 등) → 정보 상자
   ③ 표가 한 줄에 한 칸씩 풀린 부분 → 칸 묶음  ④ 의뢰 첫 줄(해결사 대사) → 인용
   ⑤ 대화("V: …") → 화자 강조  ⑥ 너무 긴 문단 → 문장 단위로 나눔 */
const KV = /^(퀘스트 요청자|퀘스트 시작장소|시작장소|시작 장소|장소|위치|의뢰유형|의뢰 유형|목표|보상|조건|선행 조건|선행 퀘스트|요청자|의뢰인)\s*:\s*(.+)$/;
const PAIR = /^(탄창|스코프 슬롯|총구 슬롯|이름|선행 퍽|레벨 \d+)$/;
const DLG = /^([가-힣A-Za-z][가-힣A-Za-z ]{0,8}): (.+)$/;
function splitLong(l) {
  if (l.length < 380) return [l];
  const parts = l.split(/(?<=[.!?…])\s+(?=\S)/), out = []; let buf = "";
  parts.forEach(p => { if (buf && (buf + " " + p).length > 300) { out.push(buf); buf = p; } else buf = buf ? buf + " " + p : p; });
  if (buf) out.push(buf); return out;
}
function renderBody(lines, doc, sec) {
  const out = []; let info = [], run = [];
  const P = (l, cls) => splitLong(l).forEach(x => out.push(`<p${cls ? ` class="${cls}"` : ""}>${fmt(x, doc)}</p>`));
  const fInfo = () => { if (info.length) out.push(`<dl class="info">${info.map(([k, v]) => `<dt>${fmt(k, doc)}</dt><dd>${fmt(v, doc)}</dd>`).join("")}</dl>`); info = []; };
  const fRun = () => {
    if (run.length >= 4) {
      const hi = run.indexOf("티어"); let k = hi; while (k >= 0 && k < run.length && !/^\d/.test(run[k])) k++;
      if (hi >= 0 && k > hi) {
        if (hi > 0) out.push(`<div class="cells">${run.slice(0, hi).map(l => `<span>${fmt(l, doc)}</span>`).join("")}</div>`);
        out.push(`<div class="stat"><div class="cap">수치표 — 열: ${run.slice(hi, k).map(esc).join(" · ")}</div><div class="cells">${run.slice(k).map(l => `<span>${fmt(l, doc)}</span>`).join("")}</div></div>`);
      } else out.push(`<div class="cells">${run.map(l => `<span>${fmt(l, doc)}</span>`).join("")}</div>`);
    } else run.forEach(l => out.push(`<p class="lab">${fmt(l, doc)}</p>`));
    run = [];
  };
  const flush = () => { fRun(); fInfo(); };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i], nx = lines[i + 1]; let m;
    if (i === 0 && doc.id === "의뢰" && /^의뢰:/.test(sec.t) && l.length > 40) { out.push(`<blockquote>${fmt(l, doc)}</blockquote>`); continue; }
    if ((m = KV.exec(l))) { fRun(); info.push([m[1], m[2]]); continue; }
    if (PAIR.test(l) && nx !== undefined) { fRun(); info.push([l, nx]); i++; continue; }
    if (l === "효과" && nx !== undefined && nx.length > 24) { fRun(); info.push([l, nx]); i++; continue; }
    if (/^상세 내용 아이콘/.test(l)) { flush(); out.push(`<p class="see">${fmt(l.replace(/^상세 내용 아이콘\s*/, "→ "), doc)}</p>`); continue; }
    if (l.length <= 24) { fInfo(); run.push(l); continue; }
    flush();
    if ((m = DLG.exec(l)) && !/[.!?]$/.test(m[1])) { out.push(`<p class="dlg"><b>${esc(m[1])}</b>${fmt(m[2], doc)}</p>`); continue; }
    P(l);
  }
  flush(); return out.join("");
}
function achTable(sec) {
  const b = sec.b.filter(l => !/^(아이콘|도전과제명|내용)$/.test(l)), rows = []; let c = null;
  b.forEach(l => { if (/도전과제\d*$/.test(l)) { c = {n: "", d: ""}; rows.push(c); } else if (c && !c.n) c.n = l; else if (c) c.d += (c.d ? " " : "") + l; });
  return `<table class="ach"><tr><th>도전 과제</th><th>내용</th></tr>` + rows.map(r => `<tr><td>${esc(r.n)}</td><td>${esc(r.d)}</td></tr>`).join("") + `</table>`;
}
function secHtml(doc, i) {
  const s = doc.s[i], L = Math.min(lvl(s.n) + 1, 5);
  if (S.spoil && isSp(doc, i) && !revealed.has("w:" + doc.id + ":" + i))
    return `<div class="sec spoil" id="s-${i}"><h${L}><span class="num">${esc(s.n)}.</span><button class="sp" data-w="${i}">스포일러 — 눌러서 보기</button></h${L}></div>`;
  const body = (doc.id === "도전 과제" && s.t === "목록") ? achTable(s) : renderBody(s.b, doc, s);
  return `<div class="sec" id="s-${i}"><h${L}><span class="num">${esc(s.n)}.</span>${fmt(s.t, doc)}</h${L}>${body}</div>`;
}
function openDoc(id, secIdx, hl) {
  const doc = DOCS.find(d => d.id === id); curDoc = doc;
  document.querySelectorAll("#docs button").forEach(b => b.classList.toggle("on", b.dataset.d === id));
  const url = "https://namu.wiki/w/" + encodeURIComponent(doc.title);
  if (secIdx !== undefined && isSp(doc, secIdx)) revealed.add("w:" + id + ":" + secIdx);
  $("content").innerHTML = `<h1>${esc(doc.title)}</h1><div class="meta">출처: 나무위키${doc.upd ? " · 원문 최근 수정 " + esc(doc.upd) : ""} · <a href="${url}" target="_blank" rel="noopener">원문 열기</a> · CC BY-NC-SA 2.0 KR · 형태만 정리함</div>` + doc.s.map((s, i) => secHtml(doc, i)).join("");
  $("toc").innerHTML = doc.s.map((s, i) => { const h = S.spoil && isSp(doc, i) && !revealed.has("w:" + id + ":" + i); const t = s.n + ". " + (h ? "(스포일러)" : s.t.replace(/\[\d+\]/g, ""));
    return `<a href="#s-${i}" data-i="${i}" style="padding-left:${(lvl(s.n) - 1) * 12 + 6}px" title="${esc(t)}">${esc(t)}</a>`; }).join("");
  if (secIdx !== undefined) {
    const el = $("s-" + secIdx);
    if (hl) el.innerHTML = el.innerHTML.replace(new RegExp("(" + esc(hl).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?![^<]*>)", "g"), "<mark>$1</mark>");
    setTimeout(() => { el.scrollIntoView({block: "start"}); el.classList.add("flash"); }, 30);
  }
}
$("toc").onclick = e => { const a = e.target.closest("a[data-i]"); if (!a) return; e.preventDefault(); const el = $("s-" + a.dataset.i); el.scrollIntoView({block: "start"}); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); };
function gotoRef(docId, ref) {
  const doc = DOCS.find(d => d.id === docId);
  const i = typeof ref === "number" ? ref : doc.s.findIndex(s => s.t.includes(ref));
  showView("wiki"); openDoc(docId, i < 0 ? undefined : i);
}
function search() {
  term = $("q").value.trim(); if (!term) return;
  const res = [];
  DOCS.forEach(d => d.s.forEach((s, i) => {
    const all = s.t + " " + s.b.join(" "), k = all.indexOf(term);
    if (k >= 0) res.push({d: d.id, i, sp: S.spoil && isSp(d, i), t: s.n + ". " + s.t, sn: all.slice(Math.max(0, k - 40), k + term.length + 60), top: s.t.includes(term)});
  }));
  res.sort((a, b) => b.top - a.top);
  curDoc = null; document.querySelectorAll("#docs button").forEach(b => b.classList.remove("on")); $("toc").innerHTML = "";
  const em = s => esc(s).split(esc(term)).join(`<mark>${esc(term)}</mark>`);
  $("content").innerHTML = `<h1>검색: ${esc(term)}</h1><div class="meta">${res.length}건 (절 단위)</div><ul class="results">` +
    res.slice(0, 300).map(r => `<li data-d="${esc(r.d)}" data-i="${r.i}"><div class="rt">${esc(r.d)} › ${r.sp ? "(스포일러 절)" : em(r.t)}</div><div class="rs">${r.sp ? "스포일러 구간입니다. 누르면 펼쳐서 보여 줍니다." : "…" + em(r.sn) + "…"}</div></li>`).join("") + `</ul>` + (res.length > 300 ? `<p class="meta">앞 300건만 보여 줍니다. 검색어를 더 구체적으로 써 주세요.</p>` : "");
}
$("qgo").onclick = search;
$("q").onkeydown = e => { if (e.key === "Enter") search(); };
$("content").addEventListener("click", e => {
  const li = e.target.closest(".results li"); if (li) { openDoc(li.dataset.d, +li.dataset.i, term); return; }
  const sp = e.target.closest(".sp[data-w]"); if (sp) { const i = +sp.dataset.w; revealed.add("w:" + curDoc.id + ":" + i); openDoc(curDoc.id, i); return; }
  const fn = e.target.closest("sup.fn"), pop = $("pop");
  if (fn) { pop.textContent = "[" + fn.dataset.k + "] " + curDoc.fn[fn.dataset.k]; const r = fn.getBoundingClientRect(); pop.style.display = "block"; pop.style.left = Math.max(8, Math.min(r.left, innerWidth - 460)) + "px"; pop.style.top = (r.bottom + 6) + "px"; }
});
document.addEventListener("click", e => { if (!e.target.closest("sup.fn") && !e.target.closest("#pop")) $("pop").style.display = "none"; });
window.addEventListener("scroll", () => $("pop").style.display = "none", {passive: true});

/* ---------- 출처 ---------- */
$("foot").innerHTML = `퀘스트·장비·특전 설명 출처: <a href="https://namu.wiki/w/%EC%82%AC%EC%9D%B4%EB%B2%84%ED%8E%91%ED%81%AC%202077" target="_blank" rel="noopener">나무위키 「사이버펑크 2077」 및 하위 문서</a>(${esc(SAVED || "")} 기준) · 이용허락 <a href="https://creativecommons.org/licenses/by-nc-sa/2.0/kr/" target="_blank" rel="noopener">CC BY-NC-SA 2.0 KR</a> · 원문을 요약·재배열하고 일부를 고쳐 실음 · 이 가이드도 같은 조건(비영리·동일조건)으로 나눕니다 · PC 브라우저 전용`
  + (Store.ok ? "" : " · <b>주의:</b> 이 브라우저에서는 저장소를 쓸 수 없어 창을 닫으면 체크가 사라집니다. 내보내기를 이용하세요.");

renderAll();
})();
