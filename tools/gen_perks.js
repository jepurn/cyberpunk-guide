const fs = require("fs"), vm = require("vm"), perkInfo = require("./perkparse.js");
const c = {window: {}}; vm.createContext(c); vm.runInContext(fs.readFileSync(require("path").join(__dirname, "..", "src", "data.js"), "utf8"), c);
const d = c.window.CP_DOCS.find(x => x.id === "특전과 렐릭");
const T = {
  "반사 신경": {img: "p_reflex.png", w: 850, h: 527, n: [["스턴트조크",135,460,0],["미끌미끌",433,452,1],["준비, 휴식, 재장전",140,345,0],["대시",433,345,1],["납과 강철",730,345,0],["샤프슈터",140,222,0],["공중 대시",433,222,1],["마무리 공격: 블레이드러너",730,222,0],["상처에 소금 뿌리기",132,103,0],["서브 머신 펀",290,103,0],["순풍",433,100,1],["도살장",735,103,0]]},
  "냉정": {img: "p_cool.png", w: 850, h: 481, n: [["텅스텐강 신경",130,100,1],["런 앤 건",275,100,1],["본질보다는 스타일",560,100,0],["데드아이",130,215,1],["은신술",415,212,0],["저글러",700,215,0],["집중",130,330,1],["쌍수 무기",415,330,1],["전갈 독침",700,330,0],["도로의 전사",130,430,0],["고양이 발놀림",415,430,0],["살인 본능",700,430,1]]},
  "테크 능력": {img: "p_tech.png", w: 850, h: 469, n: [["똑딱대는 시한폭탄",298,95,1],["엣지러너",433,95,1],["체인 라이트닝",707,95,0],["방화광",163,205,1],["크롬 라이선스",433,205,1],["볼트",707,205,0],["체력광",163,320,1],["사이버의 모든 것",433,320,1],["전쟁광",163,425,1],["기계광",707,415,0]]},
  "신체": {img: "p_body.png", w: 850, h: 489, n: [["립 앤 티어",108,100,0],["맹공",245,100,0],["고진감래",400,100,0],["마무리 공격: 새비지 슬링",690,100,0],["자발적 처단",108,215,0],["아드레날린 러시",400,215,1],["퀘이크",690,215,0],["죽어! 죽어! 죽어!",108,330,0],["레킹 볼",690,330,0],["진통제",400,445,1],["분노의 도로",690,430,0]]},
  "지능": {img: "p_int.png", w: 799, h: 445, n: [["대기열 숙달",145,95,1],["여파",408,95,0],["스마트 시너지",540,95,0],["대기열 가속",145,200,1],["오버클록",408,200,1],["표적 록온 전이",668,200,1],["해킹 대기열",145,310,1],["내부 착취",408,310,1],["포착 전문가",668,310,1],["공중 감시 장치",145,400,1],["최적화",408,400,1],["카해커",668,400,0]]}
};
const EN = require("./en_subs.js"), NOT_SUB = /(시|중)$/;
function finalize(n, I) {   // 효과 줄에서 하위 특전 줄을 떼어 내고, 없으면 영문 목록
  const fx = [], subs = I.subs.map(e => ({n: e.name, e: e.fx.join(" ")}));
  I.fx.forEach(l => { const m = l.match(/^\d+\.\s*([^:：]{2,20})[:：]\s*(.+)$/) || l.match(/^([가-힣A-Za-z ]{2,12})[:：]\s+(.+)$/);
    if (m && !NOT_SUB.test(m[1].trim()) && !/^(레벨|지속|쿨다운|활성화|종료)/.test(m[1].trim()) && !subs.some(x => x.n === m[1].trim())) subs.push({n: m[1].trim(), e: m[2]}); else fx.push(l); });
  subs.forEach(x => { if (x.n === "마무리 공격" && /자비로운 행위/.test(x.e)) { x.n = "마무리 공격: 자비로운 행위"; x.e = x.e.replace(/^자비로운 행위:\s*/, ""); } });
  if (n === "자발적 처단") { const x = perkInfo(d, "하위 교차 특전"); if (x && x.fx.length) subs.push({n: "피의 굶주림", e: x.fx.join(" ")}); }
  if (n === "최적화") [["근접전파", "표적과 가까울 수록 램 소모량이 감소합니다.(최대 -35%)"], ["암호화", "모든 퀵핵의 추적 확률 -30%"], ["종속", "최대체력인 적에게 사용하는 제어 퀵핵의 지속시간 +100%"]].forEach(([x, e]) => subs.push({n: x, e}));
  const INT = ["대기열 숙달", "여파", "스마트 시너지", "대기열 가속", "오버클록", "표적 록온 전이", "내부 착취", "포착 전문가", "공중 감시 장치", "카해커"];
  if (!subs.length && INT.includes(n)) return {fx, pre: I.pre, subs, en: false, none: false, nodata: true};
  let en = false; if (!subs.length && EN[n] && EN[n].length) { EN[n].forEach(x => subs.push({n: x, e: ""})); en = true; }
  return {fx, pre: I.pre, subs, en, none: !subs.length};
}
const info = {}, miss = [];
Object.values(T).forEach(t => t.n.forEach(([n]) => { const i = perkInfo(d, n); if (!i) miss.push(n); else info[n] = finalize(n, i); }));
require("./apply_ingame.js")(T, info);
fs.writeFileSync(require("path").join(__dirname, "..", "src", "build_perks.js"), "/* 특전 효과: 나무위키 「사이버펑크 2077/특전과 렐릭」에서 효과 문구만 추림(CC BY-NC-SA 2.0 KR) */\nwindow.CP_PERKTREES = " + JSON.stringify(T) + ";\nwindow.CP_PERKS = " + JSON.stringify(info) + ";\n");
console.log("missing:", miss, "count", Object.keys(info).length);
Object.entries(info).forEach(([k, v]) => { if (!v.fx.length) console.log("EMPTY", k); });
