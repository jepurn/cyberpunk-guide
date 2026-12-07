/* 빌드 탭: 디시 사이버펑크2077 마이너 갤러리 「[2.5] 쌍수빌드 추천 겸 후기」(2026.11.12) 정리
   무기 이름·효과는 원글 스크린샷의 게임 안 표기, 나머지는 원글 내용을 짧게 옮김 */
window.CP_BUILD = {title: "내 빌드", patch: "2.5", src: {name: "", url: ""}, weapons: {}, final: [], stages: [], psycho: "", avoid: {t: "", d: []}, perks: [], perkExtra: [], attrs: "", tips: []};   // 예전 쌍수 원글 전용 자료 자리(지금은 갤산 빌드로 옮김)

(function () {
  const PUB = !!window.CP_PUBLIC;   // 배포판 동작(원글 그림 없이, 이미지 저장은 글자만)
  const B = window.CP_BUILD, esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  let sub = "cyber";
  const pic = (f, cap) => `<a class="bimg" href="build/${f}" target="_blank" title="크게 보기"><img src="build/${f}" loading="lazy" alt="">${cap ? `<span>${esc(cap)}</span>` : ""}</a>`;
  const wname = n => n.split("|").map(x => { const w = B.weapons[x]; return `<span class="wn" ${w ? `title="${esc(w.t + " — " + w.e)}"` : ""}>${esc(x)}</span>`; }).join(`<i class="or">또는</i>`);
  const wcard = n => { const w = B.weapons[n]; return w ? `<div class="wc"><b>${esc(n)}</b><span class="wt">${esc(w.t)}</span><span class="we">${esc(w.e)}</span></div>` : ""; };
  function weapon() {
    const fin = B.final.map(f => `<div class="card bfin"><h3>${esc(f.slot)}</h3><div class="pair">${f.w.map(wname).join(`<span class="plus">+</span>`)}</div>
      <ul>${f.why.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("");
    const rows = B.stages.map(s => `<tr><th>${esc(s.n)}</th><td>${s.m ? wname(s.m) : "-"}</td><td>${s.r ? wname(s.r) : "-"}</td><td>${esc(s.a)}</td></tr>
      ${s.note ? `<tr class="sn"><td></td><td colspan="3">${esc(s.note)}</td></tr>` : ""}`).join("");
    const used = Object.keys(B.weapons).map(wcard).join("");
    const st = BS(), pv = BP(), bd = BB(), author = bd && bd.id === "orig";
    const mine = weaponCard(st, pv);
    if (!author) return mine;   // 원글 링크는 위 빌드 막대에 있음
    return `${mine}<p class="qe">아래는 원글 내용입니다.</p><div class="bgrid">${fin}</div>
      <div class="card"><h3>단계별 무기</h3><table class="stg"><thead><tr><th></th><th>근접 쌍수</th><th>원거리</th><th>암살(잠입)</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="psy"><b>사싸(사이버펑크 싸이코) 조합</b> ${esc(B.psycho)}</p></div>
      <div class="card"><h3>${esc(B.avoid.t)}</h3><ul>${B.avoid.d.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="card"><h3>무기 효과 모음</h3><div class="wgrid">${used}</div></div>`;
  }
  /* ---------- 단계별 무기(자유 목록)와 퀵핵 대기열 ---------- */
  const IT = window.CP_ITEMS || {w: [], q: []};
  const typeOf = n => { const x = IT.w.find(i => i.n === n) || IT.q.find(i => i.n === n); return x ? x.t : ""; };
  const lists = `<datalist id="wlist">${IT.w.map(i => `<option value="${esc(i.n)}" label="${esc(i.t)}">`).join("")}</datalist><datalist id="qlist">${IT.q.map(i => `<option value="${esc(i.n)}" label="${esc(i.t)}">`).join("")}</datalist>`;
  const rowKey = r => (r.r || "") + "|" + (r.n || "");
  function weaponCard(st, pv) {
    const prev = pv ? new Set(pv.wl.map(rowKey)) : null;
    const rows = st.wl.map((r, i) => `<tr><td><input class="win" data-wr="${i}" data-f="r" value="${esc(r.r || "")}" placeholder="역할 (예: 보스전)"></td>
      <td><input class="win wn2" list="wlist" data-wr="${i}" data-f="n" value="${esc(r.n || "")}" placeholder="무기 이름 검색">${typeOf(r.n) || (prev && !prev.has(rowKey(r))) ? `<div class="wmeta">${typeOf(r.n) ? esc(typeOf(r.n)) : ""}${prev && !prev.has(rowKey(r)) ? `<em class="tnew">새로</em>` : ""}</div>` : ""}</td>
      <td><input class="win" data-wr="${i}" data-f="m" value="${esc(r.m || "")}" placeholder="개조부품"></td>
      <td><input class="win" data-wr="${i}" data-f="o" value="${esc(r.o || "")}" placeholder="메모·획득처"></td>
      <td><button class="btn sm" data-bb="wdel" data-i="${i}" title="이 줄 지우기">✕</button></td></tr>`).join("");
    const gone = pv ? pv.wl.filter(r => !st.wl.some(x => rowKey(x) === rowKey(r))).map(r => `${r.r ? r.r + ": " : ""}${r.n}`) : [];
    return `<div class="card"><h3>이 단계 무기 <span class="qe">${esc(st.name || "")}</span></h3>${lists}
      <table class="wtab"><thead><tr><th>역할</th><th>무기</th><th>개조부품</th><th>메모·획득처</th><th></th></tr></thead><tbody>${rows || `<tr><td colspan="5" class="qe">아직 없습니다.</td></tr>`}</tbody></table>
      <div class="xbtns"><button class="btn sm" data-bb="wadd">무기 줄 추가</button>${gone.length ? `<span class="qe"><em class="trem">회수</em> ${esc(gone.join(", "))}</span>` : ""}</div></div>`;
  }
  function qhCard(st, pv) {
    const qs = st.qs || [], pq = pv ? new Set(pv.qs || []) : null;
    const inst = `<div class="qset"><span class="qe qlab">장착 퀵핵</span><div class="qslots">${qs.map((n, j) => `<span class="qslot"><b>${j + 1}</b><input class="win" list="qlist" data-qs="${j}" value="${esc(n)}" placeholder="퀵핵">${typeOf(n) ? `<i>${esc(typeOf(n).replace(" 퀵핵", ""))}</i>` : ""}${pq && n && !pq.has(n) ? `<em class="tnew">새로</em>` : ""}</span>`).join("")}
      <button class="btn sm" data-bb="qsadd" ${qs.length >= 8 ? "disabled" : ""}>＋</button><button class="btn sm" data-bb="qsdel" ${qs.length ? "" : "disabled"}>－</button></div></div>`;
    if (!st.qh.length) return `<div class="card"><h3>퀵핵 <span class="qe">${esc(st.name || "")} · 사이버덱에 넣은 퀵핵과 대기열</span></h3>${inst}<div class="xbtns"><button class="btn sm" data-bb="qadd">대기열 추가</button></div></div>`;
    const sets = st.qh.map((q, i) => `<div class="qset"><input class="win qlabel" data-qh="${i}" data-f="label" value="${esc(q.label || "")}" placeholder="이름 (예: 보스용)">
      <div class="qslots">${q.list.map((n, j) => `<span class="qslot"><b>${j + 1}</b><input class="win" list="qlist" data-qh="${i}" data-j="${j}" value="${esc(n)}" placeholder="퀵핵">${typeOf(n) ? `<i>${esc(typeOf(n).replace(" 퀵핵", ""))}</i>` : ""}</span>`).join(`<span class="ar">→</span>`)}
      <button class="btn sm" data-bb="qslot" data-i="${i}" ${q.list.length >= 6 ? "disabled" : ""}>＋</button><button class="btn sm" data-bb="qslotdel" data-i="${i}" ${q.list.length ? "" : "disabled"}>－</button></div>
      <button class="btn sm" data-bb="qdel" data-i="${i}" title="이 대기열 지우기">✕</button></div>`).join("");
    return `<div class="card"><h3>퀵핵 <span class="qe">${esc(st.name || "")} · 대기열은 왼쪽부터 업로드 순서</span></h3>${inst}${sets}<div class="xbtns"><button class="btn sm" data-bb="qadd">대기열 추가</button></div></div>`;
  }
  function srcNote() {
    const b = BB(), s = b ? srcOf(b) : null;
    const p = b && b.fixed ? PR(b.id) : null, pn = p && p.stages[b.sc] && p.stages[b.sc].note;
    return s && okUrl(s.url) ? `<div class="card"><p class="qe">세부 설명은 원글에서 보세요: <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a></p>${pn ? `<p class="qe">${esc(pn)}</p>` : ""}</div>` : "";
  }
  /* 그림 위 칸을 누르면 오른쪽에 정보 + 내 체크(세이브별 저장) */
  const selT = {};
  const PORD = ["신체", "반사 신경", "테크 능력", "지능", "냉정"];   // 인게임 캐릭터 화면 순서
  let ptab = "";   // 특성 탭에서 보고 있는 트리(빈 값이면 첫 트리), "렐릭"이면 렐릭
  /* 게임 규칙: 하위 특전은 큰 특전이 있어야 함, 큰 특전은 선행 특전이 있어야 함(나무위키 「선행」 기준), 렐릭 하위도 같음 */
  let autoMsg = "";
  const PRE = {};
  function preOf(n) {
    if (PRE[n]) return PRE[n]; const I = (window.CP_PERKS || {})[n], pre = I && I.pre ? I.pre : "", out = [];
    Object.keys(window.CP_PERKS || {}).sort((a, b) => b.length - a.length).forEach(m => { if (m !== n && pre.includes(m) && !out.some(x => x.includes(m))) out.push(m); });
    return PRE[n] = out;
  }
  function setPerk(st, n, on, log) {
    if (on) { if (st.perk[n]) return; st.perk[n] = true; preOf(n).forEach(p => { if (!st.perk[p]) { log.add.push(p); setPerk(st, p, true, log); } }); }
    else { if (!st.perk[n]) return; delete st.perk[n];
      Object.keys(st.sub).forEach(k => { if (k.split("|")[0] === n) { delete st.sub[k]; log.sub.push(k.split("|")[1]); } });
      Object.keys(st.perk).forEach(m => { if (preOf(m).includes(n)) { log.del.push(m); setPerk(st, m, false, log); } }); }
  }
  function setSub(st, key, on, log) {
    const n = key.split("|")[0];
    if (on) { st.sub[key] = true; if (!st.perk[n]) { log.add.push(n); setPerk(st, n, true, log); } } else delete st.sub[key];
  }
  function setRelic(st, key, on, log) {
    const [r, sb] = key.split("|");
    if (on) { st.rl[key] = true; if (sb && !st.rl[r]) { st.rl[r] = true; log.add.push(r); } }
    else { delete st.rl[key]; if (!sb) Object.keys(st.rl).forEach(k => { if (k.startsWith(r + "|")) { delete st.rl[k]; log.sub.push(k.split("|")[1]); } }); }
  }
  function applyPick(kind, key, on) {
    const st = BS(), log = {add: [], del: [], sub: []};
    if (kind === "perk") setPerk(st, key, on, log); else if (kind === "sub") setSub(st, key, on, log); else if (kind === "rl") setRelic(st, key, on, log);
    else { if (on) st[kind][key] = true; else delete st[kind][key]; }
    autoMsg = [log.add.length ? `선행으로 함께 찍음: ${[...new Set(log.add)].join(", ")}` : "", log.del.length ? `선행이 빠져 함께 뺌: ${[...new Set(log.del)].join(", ")}` : "", log.sub.length ? `하위도 함께 뺌: ${[...new Set(log.sub)].join(", ")}` : ""].filter(Boolean).join(" · ");
    if (window.CP && window.CP.saveBuild) window.CP.saveBuild(); window.renderBuild();
  }
  /* 하위 특전 칸 위치: 트리별 T.sp[특전] = [[x, y], …]가 있으면 그것, 없으면 큰 칸 좌우에 2개씩 놓는 기본 배치 */
  function subPos(T, n, x, y, i, cnt) {
    if (T.sp && T.sp[n] && T.sp[n][i]) return T.sp[n][i];
    const dx = 0.074 * T.w, dy = 0.028 * T.w, L = [[-dx, -dy], [-dx, dy], [dx, -dy], [dx, dy], [0, 2.6 * dy], [-1.9 * dx, 0], [1.9 * dx, 0]];
    const o = L[i] || [0, (i - 3) * 2.2 * dy];
    return [Math.max(0.02 * T.w, Math.min(0.98 * T.w, x + o[0])), Math.max(0.03 * T.h, Math.min(0.97 * T.h, y + o[1]))];
  }
  const PT = window.CP_PERKTREES || {}, PK = window.CP_PERKS || {};
  /* 큰 특전 레벨 수: 효과 문구의 「레벨 N:」 중 가장 큰 N(없으면 1). 큰 특전은 레벨마다 1포인트, 하위 특전은 1포인트 */
  const lvOf = n => { const I = PK[n]; let m = 1; if (I) (I.fx || []).forEach(x => { const r = /^레벨\s*(\d+)/.exec(x); if (r) m = Math.max(m, +r[1]); }); return m; };
  const ptsOf = (st, key) => { const T = PT[key]; if (!T) return 0; return T.n.reduce((a, [n]) => a + (st.perk[n] ? lvOf(n) : 0) + (PK[n] ? split(PK[n]).subs.filter(e => st.sub[n + "|" + e.n]).length : 0), 0); };
  /* 원글 빌드를 기본값으로: 큰 특전은 그림의 금색 칸, 하위 특전은 주변 칸이 모두 금색인 것(사이버의 모든 것은 선으로 이어진 2개만 확실) */
  const DEF_SUB = {"쌍수 무기": "all", "진통제": "all", "아드레날린 러시": "all", "대시": "all", "공중 대시": "all", "데드아이": "all", "체력광": "all", "사이버의 모든 것": ["드라이버 업데이트", "칩웨어 전문가"]};
  const DEF_CY = ["다리|강화 힘줄", "신경계|케렌지코프", "팔|투사체 발사 시스템"];
  const CY_REN = {"다리|더블 점프 다리 사이버웨어": "다리|강화 힘줄", "팔|고릴라 암즈": "팔|고릴라 팔", "운영체제|산데비스탄": null, "전두 피질|COX-2": "전두 피질|COX-2 사이버소매틱 옵티마이저", "팔|아라사카 고릴라 암즈": "팔|고릴라 팔", "팔|아라사카 투사체 발사 시스템": "팔|투사체 발사 시스템", "팔|켄다치 모노와이어": "팔|모노와이어", "팔|아라사카 맨티스 블레이드": "팔|맨티스 블레이드",
    "운영체제|밀리테크 패럴라인": "운영체제|밀리테크 패럴라인 MK.4", "운영체제|테트라토닉 리플러": "운영체제|테트라토닉 리플러 MK.5", "운영체제|바이오테크 Σ": "운영체제|바이오테크 Σ MK.4", "운영체제|레이븐 마이크로사이버": "운영체제|레이븐 마이크로사이버 MK.3", "운영체제|넷워치 넷드라이버": "운영체제|넷워치 넷드라이버 MK.1", "운영체제|다이낼러 산데비스탄": "운영체제|다이넬러 산데비스탄", "외피 시스템|셀룰러 어뎁터": "외피 시스템|셀룰러 어댑터", "외피 시스템|프록시 실드": "외피 시스템|프록시실드", "순환계|두번째 심장": "순환계|두 번째 심장", "순환계|블랙 맘바": "순환계|블랙맘바", "손|문신": "손|문신: 타이거 클로 피부 각인"};
  function defaults(st) {
    Object.entries(PT).forEach(([t, T]) => { if (t !== "지능") T.n.forEach(([n, , , on]) => { if (on) st.perk[n] = true; }); });
    st.at = {"신체": 18, "반사 신경": 20, "테크 능력": 20, "지능": 3, "냉정": 20};
    Object.entries(DEF_SUB).forEach(([k, v]) => { const sp = PK[k] ? split(PK[k]).subs.map(e => e.n) : []; (v === "all" ? sp : v.filter(x => sp.includes(x))).forEach(n => st.sub[k + "|" + n] = true); });
    DEF_CY.forEach(x => st.cy[x] = true);
  }
  /* 빌드 = 단계 묶음: build.stages[{id, name, perk, sub, cy, w:{m, r, s}}], build.sc = 지금 단계 번호 */
  let empty = {perk: {}, sub: {}, cy: {}, wl: [], qh: [], at: {}, rl: {}, qs: [], name: ""};
  /* 능력치 순서(게임 화면 순서)와 렐릭 목록: 나무위키 「특전과 렐릭」 3.6 */
  const ATTR = ["신체", "반사 신경", "테크 능력", "지능", "냉정"];
  const RELIC = [
    {n: "탈옥", pt: 3, fx: "팔 사이버웨어의 새로운 능력을 잠금 해제합니다(맨티스 블레이드 도약, 고릴라 암즈 충전 공격, 투사체 과충전, 모노와이어 제어 퀵핵 슬롯).",
      subs: [["공간 매핑", "맨티스 블레이드: 도약 공격이 적을 불구로 만들고 10초간 절단 확률 증가"], ["리미터 제거", "고릴라 암즈: 충전 공격 충격파가 범위 내 적을 모두 녹다운"], ["발사 용량 오버라이드", "투사체 발사 시스템: 충전량 +1"], ["데이터 터널링", "모노와이어: 업로드된 퀵핵을 다른 적에게 확산"]]},
    {n: "비상 클로킹", pt: 3, fx: "전투 중 광학 위장을 켜면 적이 추적하지 못해 전투에서 빠져나올 수 있습니다(전투 가젯 퀵슬롯에 광학 위장 필요).",
      subs: [["감각 프로토콜", "앉아 있을 때 발각되면 일시적으로 시간이 느려지고, 시야 밖으로 피하거나 대시하면 전투에서 벗어남"]]},
    {n: "취약점 분석", pt: 3, fx: "적의 방어구·사이버웨어 취약점을 감지합니다. 취약점 공격 시 치명타 확률 +100%, 방어구 관통 +25%, 충분히 때리면 EMP 폭발.",
      subs: [["머신 러닝", "취약점 파괴 시 새 취약점 빈도 +10%, 취약점 치명타 피해 +5%(25초, 5중첩)"]]}];
  const RIDX = RELIC.flatMap(r => [r.n, ...r.subs.map(x => r.n + "|" + x[0])]);
  const sid = () => "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const newStage = (name, from) => ({id: sid(), name, perk: from ? {...from.perk} : {}, sub: from ? {...from.sub} : {}, cy: from ? {...from.cy} : {},
    wl: from ? from.wl.map(r => ({...r})) : [], qh: from ? from.qh.map(q => ({label: q.label, list: [...q.list]})) : [],
    at: from ? {...(from.at || {})} : {}, cyup: from ? JSON.parse(JSON.stringify(from.cyup || {})) : {}, rl: from ? {...(from.rl || {})} : {}, qs: from ? [...(from.qs || [])] : []});
  const wFromOld = w => [["근접 쌍수", w.m], ["원거리", w.r], ["암살·잠입", w.s]].filter(x => x[1]).map(([r, n]) => ({r, n, m: "", o: ""}));
  const wtxt = x => (x || "").split("|").join(" 또는 ");
  function authorStages() {   // 원글: 극초반~후반 무기 표 + 후반에 특성·사이버웨어
    return B.stages.map(x => { const st = newStage(x.n); st.wl = wFromOld({m: wtxt(x.m), r: wtxt(x.r), s: x.a || ""}); return st; });
  }
  /* 기본으로 넣어 둔 다른 사람 빌드(build_presets.js) */
  const PR = id => (window.CP_PRESETS || []).find(p => p.id === id), PRESET_VER = 2;
  const titleOf = b => b ? b.name : "";
  const patchOf = b => (b && PR(b.id) ? PR(b.id).patch : B.patch);
  function presetStage(x) {
    const st = newStage(x.name);
    x.perk.forEach(n => st.perk[n] = true);
    Object.entries(x.sub || {}).forEach(([k, v]) => { const sp = PK[k] ? PK[k].subs.map(e => e.n) : []; (v === "all" ? sp : v.filter(n => sp.includes(n))).forEach(n => st.sub[k + "|" + n] = true); });
    x.cy.forEach(k => st.cy[k] = true);
    st.wl = (x.wl || []).map(([r, n, m, o]) => ({r, n, m: m || "", o: o || ""}));
    st.qh = (x.qh || []).map(([label, list]) => ({label, list: [...list]}));
    st.at = {...(x.at || {})}; (x.rl || []).forEach(k => st.rl[k] = true); st.qs = [...(x.qs || [])];
    return st;
  }
  function norm(b) {
    let ch = false;
    if (!b.stages && PR(b.id)) { b.stages = PR(b.id).stages.map(presetStage); b.sc = b.stages.length - 1; b.init = 3; ch = true; }
    if (!b.stages) {
      if (b.fixed) { b.stages = authorStages(); const last = b.stages[b.stages.length - 1];
        if (b.init && b.perk && Object.keys(b.perk).length) { last.perk = b.perk || {}; last.sub = b.sub || {}; last.cy = b.cy || {}; if (b.init < 2) { const t = {perk: {}, sub: {}, cy: {}}; defaults(t); Object.assign(last.sub, t.sub); } }
        else defaults(last);
        b.sc = b.stages.length - 1; }
      else { const st = newStage("전체"); st.perk = b.perk || {}; st.sub = b.sub || {}; st.cy = b.cy || {}; b.stages = [st]; b.sc = 0; }
      delete b.perk; delete b.sub; delete b.cy; b.init = 3; ch = true;
    }
    if (!(b.sc >= 0 && b.sc < b.stages.length)) { b.sc = 0; ch = true; }
    b.stages.forEach(st => { if (!st.at) { st.at = {}; ch = true; } if (!st.rl) st.rl = {}; if (!st.qs) st.qs = []; });
    if (b.fixed && (b.pv || 0) < PRESET_VER) {   // 기본 빌드에 새로 생긴 칸(능력치·지능·렐릭·장착 퀵핵)만 채움
      const p = PR(b.id), INT = PT["지능"] ? PT["지능"].n.map(x => x[0]) : [];
      b.stages.forEach((st, i) => { const x = p ? p.stages[i] && presetStage(p.stages[i]) : (i === b.stages.length - 1 ? (() => { const t = {perk: {}, sub: {}, cy: {}}; defaults(t); return t; })() : null);
        if (!x) return; if (!Object.keys(st.at).length && x.at) st.at = {...x.at};
        if (p) { if (!Object.keys(st.rl).length) st.rl = {...x.rl}; if (!st.qs.length) st.qs = [...x.qs];
          if (!INT.some(n => st.perk[n])) { INT.forEach(n => { if (x.perk[n]) st.perk[n] = true; }); Object.keys(x.sub).forEach(k => { if (INT.includes(k.split("|")[0])) st.sub[k] = true; }); } } });
      b.pv = PRESET_VER; ch = true; }
    b.stages.forEach(st => { ["perk", "sub", "cy"].forEach(k => { if (!st[k]) st[k] = {}; }); if (!st.wl) { st.wl = st.w ? wFromOld(st.w) : []; delete st.w; ch = true; } if (!st.qh) st.qh = [];
      Object.entries(CY_REN).forEach(([o, n]) => { if (st.cy[o]) { delete st.cy[o]; if (n) st.cy[n] = true; ch = true; } }); });
    if (ch) window.CP.saveBuild();
    return b;
  }
  const BB = () => (window.CP && window.CP.build) ? norm(window.CP.build()) : null;
  const BS = () => { const b = BB(); return b ? b.stages[b.sc] : empty; };
  const BP = () => { const b = BB(); return b && b.sc > 0 ? b.stages[b.sc - 1] : null; };
  const NOT_SUB = /(시|중)$/;
  const split = I => ({fx: I.fx, subs: I.subs});
  /* 부위별 후보: 나무위키 「사이버웨어/부위」 문서 목차(2026-11 기준) */
  const CYB = [
    ["운영체제", 1, 490, 25, 560, 95, null, [["사이버덱", ["밀리테크 칸토 MK.6", "넷워치 넷드라이버 MK.1", "아라사카 MK.5", "레이븐 마이크로사이버 MK.3", "바이오테크 Σ MK.4", "테트라토닉 리플러 MK.5", "밀리테크 패럴라인 MK.4"]], ["산데비스탄", ["다이넬러 산데비스탄", "제타테크 산데비스탄", "밀리테크 \"팔콘\" 산데비스탄", "치앤T \"워프 댄서\" 산데비스탄", "밀리테크 \"어포지\" 산데비스탄"]], ["버서크", ["바이오다인 버서크", "무어 테크 버서크", "제타테크 버서크", "밀리테크 버서크"]], ["기타", ["크롬 컴프레서"]]]],
    ["다리", 1, 490, 315, 550, 380, null, [["", ["리로이 인대 시스템", "보강 발목", "강화 힘줄", "젠킨스의 힘줄", "스라소니 앞발"]]]],
    ["팔", 1, 270, 105, 345, 160, null, [["고릴라 암즈", ["고릴라 팔", "독성 고릴라 암즈", "전기 고릴라 암즈", "열 고릴라 암즈"]], ["맨티스 블레이드", ["맨티스 블레이드", "독성 맨티스 블레이드", "전기 맨티스 블레이드", "열 맨티스 블레이드"]], ["모노와이어", ["모노와이어", "독성 모노와이어", "전기 모노와이어", "열 모노와이어"]], ["투사체 발사 시스템", ["투사체 발사 시스템", "독성 투사체 발사 시스템", "전기 투사체 발사 시스템", "열 투사체 발사 시스템"]]]],
    ["신경계", 3, 200, 240, 370, 305, null, [["", ["딥 필드 비쥬얼 인터페이스", "아드레노 트리거", "리벌서", "타이로신 주사기", "찌르개", "시냅스 가속기", "네오섬유", "리플렉스 튜너", "케렌지코프", "아토믹 센서", "아드레날린 컨버터", "시각령 보조"]]]],
    ["전두 피질", 3, 200, 25, 370, 95, null, [["", ["COX-2 사이버소매틱 옵티마이저", "양자 튜너", "아홀로틀", "램 재분배기", "메모리 부스트", "메카트로닉 코어", "셀프-ICE", "케렌지코프 부스트 시스템", "카밀로 램 매니저", "램 업그레이드", "바이오 전도체", "뉴튼 모듈", "엑스-디스크"]]]],
    ["골격", 2, 125, 170, 295, 235, null, [["", ["라라 에비스", "흉터 융합기", "티타늄 뼈", "범용 부스터", "램 회복", "에피모픽 스켈레톤", "바이오닉 관절", "파라 벨룸", "불싸조", "스캐럽", "고밀도 골수", "키네틱 프레임", "스프링 연결부"]]]],
    ["외피 시스템", 3, 200, 315, 370, 380, null, [["", ["페리퍼럴 인버스", "키틴", "고통 조절기", "나노 플레이팅", "옵티컬 카모", "피하 장갑", "코기토 격자", "레인지 가드", "카운터셀", "셀룰러 어댑터", "쇼크-엔-어", "프록시실드", "갑각", "페인듀서", "디펜지코프"]]]],
    ["얼굴", 1, 515, 100, 620, 165, null, [["", ["키로시 \"코카트리스\" 안구", "키로시 \"보초병\" 안구", "기본 키로시 안구", "키로시 \"비살상\" 안구 MK.9", "키로시 \"재앙 예언가\" 안구", "키로시 \"스토커\" 안구", "키로시 \"천리안\" 안구", "키로시 \"신탁\" 안구"]]]],
    ["손", 1, 550, 170, 665, 235, null, [["", ["움직이지 않는 힘", "문신: 타이거 클로 피부 각인", "손잡이 싸개", "마이크로 발전기", "충격 흡수기", "스마트 링크", "탄도 보조 프로세서"]]]],
    ["순환계", 3, 490, 240, 665, 305, null, [["", ["전자기 재생 처리기", "아이소매트릭 스태빌라이저", "마이크로 로터", "클러치 패딩", "두 번째 심장", "위협 회피", "힐-온-킬", "바이오 모니터", "아드레날린 부스터", "블랙맘바", "피드백 회로", "혈액 펌프"]]]]
  ];
  const itemsOf = c => c[7].flatMap(g => g[1]);
  /* 사이버웨어 배경(1160x760) 위 칸 자리: [x, y] = 칸 왼쪽 위, 크기 95x96. lock = 특전을 찍어야 열리는 칸 */
  const CYSQ = {"전두 피질": [[184, 38], [297, 38], [410, 38]], "운영체제": [[783, 38]], "팔": [[335, 188]], "얼굴": [[838, 188]],
    "골격": [[147, 338], [260, 338], {xy: [34, 338], lock: ["perk", "크롬 라이선스", "크롬 라이선스 3레벨"]}],
    "손": [[918, 338], {xy: [1031, 338], lock: ["sub", "크롬 라이선스|양손잡이", "양손잡이"]}],
    "신경계": [[184, 488], [297, 488], [410, 488]], "순환계": [[783, 488], [896, 488], [1009, 488]],
    "외피 시스템": [[184, 638], [297, 638], [410, 638]], "다리": [[783, 638]]};
  /* 일반 리퍼닥에서 바로 살 수 없는 것: 얻는 법(출처: 공략 사이트들, 가이드 대화 기록) */
  const CY_HOW = {"밀리테크 칸토 MK.6": ["「파이어스타터」: 리드 편", "「약간 손상됨」: 설계도 + 케르베로스 부품 챙기기", "요코에게 부품 해석 → 제작", "에레보스와 둘 중 하나만 제작 가능"], "크롬 컴프레서": ["도그타운 에론 클리닉 판매", "「부러진 날개의 새들」 중 보급품 상자", "주의: 장착 후 빼지 못하는 버그 → 장착 전 세이브"], "아홀로틀": ["레지나 존스 의뢰 23개 완료 보상", "왓슨 키부키 파인우드 정션 근처 리퍼닥 판매"], "양자 튜너": ["팬텀 리버티 메인스토리의 특정 엔딩을 보면 얻을 수 있는 신화 사이버웨어", "「파이어스타터」에서 송소미 편 → 「킬링 문」에서 송소미를 달로 보내기", "이후 사이드 퀘스트에서 송소미가 남긴 상자 열기"], "셀룰러 어댑터": ["테크 능력 「남들과는 다르게」 특성 필요(테크 능력 15, 크롬 라이선스 다음)", "찍은 뒤 리퍼닥 판매"], "밀리테크 버서크": ["도그타운 리퍼닥 판매(레벨 40 전후부터)", "도그타운 보급품 상자에서도 나옴"], "COX-2 사이버소매틱 옵티마이저": ["도그타운 리퍼닥 판매(레벨 40 전후부터)", "도그타운 보급품 상자에서도 나옴"], "램 재분배기": ["도그타운 리퍼닥 판매(레벨 40 전후부터)", "도그타운 보급품 상자에서도 나옴"], "라라 에비스": ["도그타운 리퍼닥 판매(레벨 40 전후부터)", "도그타운 보급품 상자에서도 나옴"], "리로이 인대 시스템": ["도그타운 리퍼닥 판매(레벨 40 전후부터)", "도그타운 보급품 상자에서도 나옴"], "움직이지 않는 힘": ["도그타운 리퍼닥 판매(레벨 40 전후부터)", "도그타운 보급품 상자에서도 나옴"], "페리퍼럴 인버스": ["도그타운 리퍼닥 판매(레벨 40 전후부터)", "도그타운 보급품 상자에서도 나옴"], "키틴": ["도그타운 리퍼닥 판매(레벨 40 전후부터)", "도그타운 보급품 상자에서도 나옴"], "키로시 \"코카트리스\" 안구": ["도그타운 리퍼닥 판매(레벨 40 전후부터)", "도그타운 보급품 상자에서도 나옴"], "리벌서": ["도그타운 리퍼닥 판매(레벨 40 전후부터)", "도그타운 보급품 상자에서도 나옴"], "아드레노 트리거": ["도그타운 리퍼닥 판매(레벨 40 전후부터)", "도그타운 보급품 상자에서도 나옴"], "딥 필드 비쥬얼 인터페이스": ["도그타운 리퍼닥 판매(레벨 40 전후부터)", "도그타운 보급품 상자에서도 나옴"], "아이소매트릭 스태빌라이저": ["도그타운 리퍼닥 판매(레벨 40 전후부터)", "도그타운 보급품 상자에서도 나옴"], "전자기 재생 처리기": ["도그타운 리퍼닥 판매(레벨 40 전후부터)", "도그타운 보급품 상자에서도 나옴"]};
  const sqOpen = () => true;   // 확장 칸도 특전과 상관없이 넣을 수 있게 함
  const sqPerk = (st, q) => !q.lock || !!st[q.lock[0]][q.lock[1]];
  const capOf = (st, n) => (CYSQ[n] || []).filter(q => sqOpen(st, q)).length;
  const cyNorm = s => String(s).replace(/\s+/g, "").replace(/MK\.\d+$/, "").replace(/낼/g, "넬").replace(/뎁/g, "댑");
  function cyIcon(slot, name) { const M = window.CP_CYICON || {}; if (M[slot + "|" + name]) return M[slot + "|" + name];
    const want = cyNorm(name); for (const k in M) { const [s2, n2] = k.split("|"); if (s2 === slot && (cyNorm(n2) === want || (want.length >= 2 && cyNorm(n2).startsWith(want + ":")))) return M[k]; } return ""; }
  const ck = (kind, key, on, label, sub) => { const pv = BP(), was = pv && pv[kind][key];
    const tag = pv ? (on && !was ? `<em class="tnew">새로</em>` : !on && was ? `<em class="trem">회수</em>` : "") : "";
    return `<label class="ckl"><input type="checkbox" data-bck="${kind}" data-key="${esc(key)}" ${on ? "checked" : ""}><span><b>${esc(label)}</b>${tag}${sub ? `<small class="ckd">${hl(sub)}</small>` : ""}</span></label>`; };
  /* 숫자(수치)만 강조 */
  const hl = t => esc(t).replace(/(?<!레벨\s?\d*)(?<![\d.])([+\-−]?\d+(?:\.\d+)?(?:\s?(?:%|초|미터|포인트|배))?)/g, '<em class="num">$1</em>');
  const LATER = `<p class="qe">이름 자료가 없어 비워 두었습니다. 인게임 정보를 가져오면 채웁니다.</p>`;
  /* 왼쪽 그림: CP_PUB_IMG에 넣은 인게임 캡처. 없으면 같은 자리에 칸만 그린 틀 */
  function bgImg(key, W, H) {
    const src = (window.CP_PUB_IMG || {})[key];   // 인게임 캡처 그림(나중에 넣음)
    return src ? `<img src="${src}" alt="">` : `<div class="ph" style="aspect-ratio:${W}/${H}"><span>그림 자리 · 인게임 화면을 넣을 곳</span></div>`;
  }
  const hasImg = key => !!(window.CP_PUB_IMG || {})[key];
  function cyber() {
    const W = 1160, H = 760, k = selT.cyber, st = BS();
    const pv = BP(), img = hasImg("cyber");
    const spots = CYB.map(c => { const n = c[0], items = itemsOf(c), on = items.filter(i => st.cy[n + "|" + i]);
      if (!img) { const [, , x1, y1, x2, y2] = c; return `<button class="hs rect ${k === n ? "on" : ""} ${on.length ? "mine" : ""}" data-hs="cyber" data-k="${esc(n)}" aria-label="${esc(n)}" style="left:${x1 / 850 * 100}%;top:${y1 / 441 * 100}%;width:${(x2 - x1) / 850 * 100}%;height:${(y2 - y1) / 441 * 100}%"><span class="hsl">${esc(n)} ${on.length}/${c[1]}</span></button>`; }
      let idx = 0;
      return (CYSQ[n] || []).map(q0 => { const q = Array.isArray(q0) ? {xy: q0} : q0, open = sqOpen(st, q), [x, y] = q.xy;
        const it = open ? on[idx++] : null, ic = it ? cyIcon(n, it) : "", isNew = it && pv && !pv.cy[n + "|" + it];
        return `<button ${it ? `data-cy="${esc(n + "|" + it)}"` : ""} class="hs sq ${k === n ? "on" : ""} ${it ? "mine" : ""} ${sqPerk(st, q) ? "" : "ext"} ${isNew ? "new" : ""}" data-hs="cyber" data-k="${esc(n)}" aria-label="${esc(n + (it ? " · " + it : ""))}" style="left:${x / W * 100}%;top:${y / H * 100}%;width:${95 / W * 100}%;height:${96 / H * 100}%">${it ? (ic ? `<img src="${ic}" alt="">` : `<span class="sqn">${esc(it)}</span>`) : ""}${!sqPerk(st, q) && !it ? `<span class="sqlock">확장 칸 · ${esc(q.lock[2])}</span>` : ""}</button>`; }).join(""); }).join("");
    const c = CYB.find(x => x[0] === k);
    const au = (BB() || {}).id === "orig";
    let info;
    if (!c) info = `<p class="qe">부위(칸)를 누르면 오른쪽에 그 부위의 사이버웨어가 나옵니다. 고른 것은 그림의 칸에 아이콘으로 들어갑니다.</p><p class="qe">아이콘은 인게임 리퍼닥 화면의 티어 5 기준입니다.</p>`;
    else { const cap = capOf(st, c[0]) || c[1], got = itemsOf(c).filter(i => st.cy[c[0] + "|" + i]).length, lockQ = (CYSQ[c[0]] || []).find(q => q.lock && !sqPerk(st, q));
      const miss = itemsOf(c).filter(i => !cyIcon(c[0], i));
      info = `<h4>${esc(c[0])} <span class="tk">${cap}칸</span></h4>${lockQ ? `<p class="qe">마지막 칸은 게임에서 ${esc(lockQ.lock[2])}을(를) 찍어야 열리는 확장 칸입니다. 여기서는 안 찍어도 넣을 수 있습니다.</p>` : ""}
        <h5>장착 <span class="qe ${got > cap ? "over" : ""}">${got} / ${cap}칸${got > cap ? " · 칸보다 많이 골랐습니다" : ""}</span></h5>
        ${c[7].map(g => `${g[0] ? `<div class="cg">${esc(g[0])}</div>` : ""}<div class="cytiles">${g[1].map(i => { const key = c[0] + "|" + i, on = !!st.cy[key], ic = cyIcon(c[0], i), was = pv && pv.cy[key];
          return `<label class="cyt ${on ? "on" : ""}" data-cy="${esc(key)}">${CY_HOW[i] ? `<i class="cyhow">!</i>` : ""}<input type="checkbox" data-bck="cy" data-key="${esc(key)}" ${on ? "checked" : ""}><span class="cyi">${ic ? `<img src="${ic}" alt="">` : `<i>그림 없음</i>`}</span><b>${esc(i)}</b>${pv ? (on && !was ? `<em class="tnew">새로</em>` : !on && was ? `<em class="trem">회수</em>` : "") : ""}</label>`; }).join("")}</div>`).join("")}
        ${miss.length ? `<p class="qe">그림 없음: 이번에 확인한 리퍼닥 목록에 없던 것입니다.</p>` : ""}
        ${(() => { const on = itemsOf(c).filter(i => st.cy[c[0] + "|" + i]); if (!on.length) return "";
          return `<h5>업그레이드 <span class="qe">장착한 것마다 2칸 · 게임에서 고른 추가 능력치를 적어 두는 칸</span></h5><div class="cyups">${on.map(i => { const key = c[0] + "|" + i, u = upOf(st, key);
            return `<div class="cyup"><b>${esc(i)}</b>${[0, 1].map(j => `<input type="text" class="win" maxlength="40" data-cyup="${esc(key)}" data-j="${j}" value="${esc(u[j] || "")}" placeholder="업그레이드 ${j + 1} (예: 치명타 피해량 +10%)">`).join("")}</div>`; }).join("")}</div>`; })()}`; }
    return `<div class="card"><h3>사이버웨어 <span class="bbtns">${!(BB() || {}).fixed ? "" : `<button class="btn sm" data-breset="def">원글대로 되돌리기</button>`}<button class="btn sm" data-breset="clear">모두 해제</button></span></h3><div class="hswrap"><div class="hsimg cyimg ${img ? "" : "noimg"}">${bgImg("cyber", W, H)}${spots}</div><div class="hsinfo">${info}</div></div></div>` + qhCard(st, pv);
  }
  /* 능력치 자동: 트리에서 찍은 특전의 줄(위에서부터 20·15·9·4)이 요구하는 값 중 가장 큰 것, 아무것도 없으면 비움 */
  const rowNeed = (T, y) => { const r = y / T.h; return r < 0.22 ? 20 : r < 0.42 ? 15 : r < 0.62 ? 9 : 4; };
  function atNeed(st) { const o = {};
    Object.entries(PT).forEach(([t, T]) => { let m = 0;
      T.n.forEach(([n, , y]) => { const subOn = Object.keys(st.sub || {}).some(k => k.split("|")[0] === n && st.sub[k]); if (st.perk[n] || subOn) m = Math.max(m, rowNeed(T, y)); });
      if (m) o[t] = m; });
    return o; }
  /* 능력치는 기본 3씩 강제로 찍혀 있음(합 15). 직접 넣은 값 > 특전 자동 값 > 기본 3 순서, 3 아래는 3으로 올림 */
  const AT_BASE = 3, AT_MAX = 20;
  const atMan = (st, k) => st.at[k] !== "" && st.at[k] != null;
  const atEff = (st, k, need) => Math.max(AT_BASE, Math.min(AT_MAX, atMan(st, k) ? +st.at[k] || AT_BASE : (need || atNeed(st))[k] || AT_BASE));
  const atSpent = (st, need) => ATTR.reduce((a, k) => a + atEff(st, k, need) - AT_BASE, 0);   // 기본 15를 뺀, 실제로 찍은 포인트
  function statsBox() {
    const st = BS(), pv = BP(), need = atNeed(st), pneed = pv ? atNeed(pv) : null;
    const vals = ATTR.map(k => atEff(st, k, need)), tot = atSpent(st, need), any = tot > 0 || ATTR.some(k => atMan(st, k));
    return `<div class="stats">${ATTR.map((k, i) => { const v = vals[i], man = atMan(st, k), w = pv ? atEff(pv, k, pneed) : null, d = w != null ? v - w : 0, low = man && need[k] && v < need[k];
      return `<label class="stat ${man ? "" : v != null ? "auto" : ""} ${low ? "low" : ""}" title="${man ? "직접 넣은 값 · 지우면 자동으로 돌아갑니다" : "찍은 특전 기준 자동 값 · 숫자를 넣으면 그 값을 씁니다"}"><span>${esc(k)}</span><input type="number" min="3" max="20" class="win" data-at="${esc(k)}" value="${man ? v : ""}" placeholder="${v != null ? v : "-"}">${!man && v != null ? `<i class="atag">${need[k] ? "자동" : "기본"}</i>` : ""}${low ? `<i class="atag low">필요 ${need[k]}</i>` : ""}${d ? `<em class="${d > 0 ? "tnew" : "trem"}">${d > 0 ? "+" : ""}${d}</em>` : ""}</label>`; }).join("")}
      <span class="qe">투자한 포인트 ${tot} (기본 3씩 15는 빼고 셈)${any ? " · 비운 칸은 찍은 특전에 맞춰 자동으로 채움" : " · 특전을 찍으면 필요한 값이 자동으로 들어갑니다."}</span></div>`;
  }
  function relicCard() {
    const st = BS(), pts = RELIC.reduce((a, r) => a + (st.rl[r.n] ? r.pt : 0) + r.subs.filter(x => st.rl[r.n + "|" + x[0]]).length, 0);
    return `<div class="card"><h3>렐릭 <span class="qe">팬텀 리버티 · 사용 포인트 ${pts} · 하위는 큰 렐릭이 있어야 찍힘</span></h3><div class="relics">${RELIC.map(r => `<div class="relic">
      ${ck("rl", r.n, st.rl[r.n], r.n, `(${r.pt}포인트) ${r.fx}`)}<div class="rsub">${r.subs.map(([n, e]) => ck("rl", r.n + "|" + n, st.rl[r.n + "|" + n], n, `(1포인트) ${e}`)).join("")}</div></div>`).join("")}</div></div>`;
  }
  function perks() {
    const st = BS(), au = (BB() || {}).id === "orig";
    const keys = [...PORD.filter(k => PT[k]), ...Object.keys(PT).filter(k => !PORD.includes(k))];
    if (!ptab || (ptab !== "렐릭" && !PT[ptab])) ptab = keys[0];
    const nPick = key => ptsOf(st, key);
    const rlPick = RELIC.reduce((a, r) => a + (st.rl[r.n] ? r.pt : 0) + r.subs.filter(x => st.rl[r.n + "|" + x[0]]).length, 0), ptot = keys.reduce((a, k) => a + nPick(k), 0);
    const ptabs = `<div class="ptabs">${keys.map(k => `<button class="btn ${k === ptab ? "on" : ""}" data-ptab="${esc(k)}">${esc(k)}${nPick(k) ? ` <span class="pc" title="사용한 특성 포인트">${nPick(k)}</span>` : ""}</button>`).join("")}<button class="btn ${ptab === "렐릭" ? "on" : ""}" data-ptab="렐릭">렐릭${rlPick ? ` <span class="pc" title="사용한 렐릭 포인트">${rlPick}</span>` : ""}</button><span class="ptot">특성 포인트 ${ptot}${rlPick ? ` · 렐릭 ${rlPick}` : ""}</span></div>`;
    const plist = keys.filter(k => k === ptab).map(key => B.perks.find(p => p.n.replace(/\s*\d+$/, "") === key) || {n: key, d: []});
    const trees = plist.map(p => {
      const key = p.n.replace(/\s*\d+$/, ""), T = PT[key]; if (!T) return "";
      const k = selT[key];
      const pv = BP();
      const spots = T.n.map(([n, x, y, orig0]) => { const orig = false;   // 배경이 찍지 않은 화면이라 원글 금색 칸 표시는 쓰지 않음
        const sp = PK[n] ? split(PK[n]).subs : [], got = sp.filter(e => st.sub[n + "|" + e.n]).length;
        return `<button class="hs ${k === n ? "on" : ""} ${st.perk[n] ? "mine" + (orig ? "" : " tint") : (orig ? "off" : "")} ${pv && st.perk[n] && !pv.perk[n] ? "new" : ""} ${pv && !st.perk[n] && pv.perk[n] ? "rem" : ""}" data-hs="${esc(key)}" data-k="${esc(n)}" aria-label="${esc(n)}" style="left:${x / T.w * 100}%;top:${y / T.h * 100}%"><span class="hsl">${esc(n)}</span>${st.perk[n] ? `<i class="hsc lv" title="찍은 레벨">${lvOf(n)}/${lvOf(n)}</i>` : ""}${pv && !st.perk[n] && pv.perk[n] ? `<i class="hsr">회수</i>` : ""}</button>`;
      }).join("") + T.n.map(([n, x, y]) => { const sp = PK[n] ? split(PK[n]).subs : [];
        return sp.map((e2, i) => { const [sx, sy] = subPos(T, n, x, y, i, sp.length), key2 = n + "|" + e2.n, on = !!st.sub[key2], was = pv && pv.sub[key2];
          return `<button class="hs hsub ${on ? "mine" : ""} ${k === n ? "par" : ""} ${pv && on && !was ? "new" : ""} ${pv && !on && was ? "rem" : ""}" data-hsub="${esc(key2)}" data-t="${esc(key)}" aria-label="${esc(n + " › " + e2.n)}" style="left:${sx / T.w * 100}%;top:${sy / T.h * 100}%"></button>`; }).join(""); }).join("");
      const node = T.n.find(x => x[0] === k), I = k && PK[k];
      let info;
      if (!I) info = `${au ? `<ul>${p.d.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}<p class="qe">칸을 누르면 여기에 효과가 나옵니다. 큰 칸은 처음 누르면 효과만 나오고, 한 번 더 누르면 찍히거나 빠집니다(여기의 「찍기」 버튼도 됩니다). 작은 하위 칸은 누르면 바로 찍히고, 다시 누르면 빠집니다. 하위를 찍으면 큰 특전이, 큰 특전을 찍으면 선행 특전이 함께 찍힙니다.</p>`;
      else { const S2 = split(I);
        const on = !!st.perk[k], gotS = S2.subs.filter(e => st.sub[k + "|" + e.n]).length;
        info = `<div class="ihead"><h4>${esc(k)}</h4><button class="pickbtn ${on ? "on" : ""}" data-pick="${esc(k)}">${on ? "✓ 찍음" : "찍기"}</button></div>
          ${I.pre ? `<p class="pre">선행 특전 <b>${esc(preOf(k).join(", ") || I.pre.replace(/ 필요$/, ""))}</b></p>` : ""}${autoMsg ? `<p class="amsg">${esc(autoMsg)}</p>` : ""}
          <h5>효과</h5><ul class="fx">${S2.fx.map(x => `<li>${hl(x)}</li>`).join("")}</ul>
          <h5>하위 특전${S2.subs.length ? ` <span class="cnt">${gotS} / ${S2.subs.length}</span>` : ""}${I.en ? ` <span class="qe">나무위키에 없어 영문 이름(2.0 기준)</span>` : ""}</h5>${S2.subs.length ? S2.subs.map(e => ck("sub", k + "|" + e.n, st.sub[k + "|" + e.n], e.n, e.e)).join("") : I.nodata ? `<p class="qe">하위 특전 이름 자료가 아직 없습니다. 인게임 정보를 가져오면 채웁니다.</p>` : `<p class="qe">하위 특전이 없는 특전입니다.</p>`}
          <p class="iclose"><button class="lnk" data-hs="${esc(key)}" data-k="">${au ? "원글 설명으로" : "닫기"}</button></p>`; }
      return `<div class="card"><h3>${esc(au ? p.n : key)}</h3><div class="hswrap"><div class="hsimg ${hasImg(key) ? "" : "noimg"}">${bgImg(key, T.w, T.h)}${spots}<div class="hspt"><span>능력치</span><b title="이 능력치의 값(위 「능력치」 칸과 같음)">${atEff(st, key, atNeed(st)) ?? "-"}</b><span>특성 포인트</span><em title="이 트리의 특전에 사용한 특성 포인트">${nPick(key)}</em></div></div><div class="hsinfo">${info}</div></div></div>`;
    }).join("");
    const bd = BB(), author = !bd || bd.id === "orig", sn = "";   // 원글 링크는 위 빌드 막대에 있어 특성 탭에서는 따로 띄우지 않음
    return `${sn}<div class="card"><h3>능력치 <span class="bbtns">${!(BB() || {}).fixed ? "" : `<button class="btn sm" data-breset="def">원글대로 되돌리기</button>`}<button class="btn sm" data-breset="clear">모두 해제</button></span></h3>${statsBox()}${author ? `<ul>${B.perkExtra.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="qe">위쪽에서 트리를 고르고, 그림의 칸을 눌러 효과를 보고, 같은 칸을 한 번 더 누르거나 오른쪽 「찍기」로 찍습니다.</p>`}</div>${ptabs}${ptab === "렐릭" ? relicCard() : trees}
      <p class="bsrc">특전 효과: 나무위키 「사이버펑크 2077/특전과 렐릭」 · CC BY-NC-SA 2.0 KR</p>`;
  }
  function combat() {
    const bd = BB(); if (bd && bd.id !== "orig") return srcNote() || `<div class="card"><p class="qe">이 빌드에는 원글이 없습니다.</p></div>`;
    return B.tips.map((t, i) => `<div class="card"><h3>${i + 1}. ${esc(t.t)}</h3><p>${esc(t.d)}</p>${t.img ? `<div class="imgs">${t.img.map((f, j) => pic(f, t.cap[j])).join("")}</div>` : ""}</div>`).join("");
  }
  const TABS0 = [["cyber", "사이버웨어", cyber], ["perk", "특성", perks], ["weapon", "무기", weapon], ["combat", "전투 방식", combat]];
  const TABS = TABS0.filter(t => t[0] !== "combat");   // 전투 방식(쌍수 원글 설명)은 갤산 빌드를 같은 모양으로 맞추며 뺌
  let bmode = "";   // "", "rename", "delete"
  function buildBar() {
    if (!(window.CP && window.CP.builds)) return "";
    const L = window.CP.builds(), cur = L.list.find(b => b.id === L.cur);
    const sel = bmode === "rename" ? `<input class="bname" id="bname" value="${esc(cur.name)}" maxlength="30"><button class="btn sm" data-bb="rename-ok">확인</button><button class="btn sm" data-bb="cancel">취소</button>`
      : `<select id="bsel">${L.list.map(b => `<option value="${b.id}" ${b.id === L.cur ? "selected" : ""}>${esc(b.name)}</option>`).join("")}</select>
         <button class="btn sm" data-bb="new">새 빌드</button><button class="btn sm" data-bb="copy">복제</button>
         <button class="btn sm" data-bb="rename" ${cur.fixed ? "disabled" : ""}>이름 바꾸기</button>
         <button class="btn sm route-btn" data-bb="export">내보내기</button><button class="btn sm route-btn" data-bb="import">가져오기</button>
         <button class="btn sm ${bmode === "delete" ? "danger" : ""}" data-bb="delete" ${cur.fixed ? "disabled title=\"기본으로 들어 있는 빌드는 지울 수 없습니다\"" : L.list.length < 2 ? "disabled title=\"빌드가 하나뿐이면 지울 수 없습니다\"" : ""}>${bmode === "delete" ? "한 번 더 누르면 삭제" : "삭제"}</button>`;
    return `<div class="bbar"><span class="qe">빌드</span>${sel}</div>${srcBar()}${bmode === "export" ? exportPanel() : bmode === "import" ? importPanel() : ""}${stageBar()}`;
  }
  /* 원글 링크: build.src = {url, title} (원글 빌드는 고정) */
  const srcOf = b => b.fixed ? (PR(b.id) ? {url: PR(b.id).src.url, title: PR(b.id).src.title} : {url: B.src.url, title: B.src.name}) : (b.src || {url: "", title: ""});
  const okUrl = u => /^https?:\/\/\S+$/i.test(u || "");
  function srcBar() {
    const b = BB(); if (!b) return ""; const s = srcOf(b);
    if (bmode === "src") return `<div class="srcbar"><span class="qe">원글</span><input class="bname wide" id="srcurl" value="${esc(s.url)}" placeholder="https://… 원글 주소"><input class="bname" id="srctitle" value="${esc(s.title)}" placeholder="원글 제목 (선택)" maxlength="80"><button class="btn sm" data-bb="src-ok">확인</button><button class="btn sm" data-bb="cancel">취소</button><span class="qe" id="srcmsg"></span></div>`;
    return `<div class="srcbar"><span class="qe">원글</span>${okUrl(s.url) ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a>` : `<span class="qe">없음 (직접 만든 빌드)</span>`}
      ${b.fixed ? "" : `<button class="btn sm" data-bb="src">${okUrl(s.url) ? "원글 바꾸기" : "원글 링크 넣기"}</button>`}</div>
      ${b.fixed ? `<p class="qe gnote">원글에서 고른 특전·사이버웨어·무기만 정리했고, 원글의 글과 이미지는 쓰지 않았습니다. 원글 작성자가 요청하면 뺍니다.</p>` : ""}`;
  }
  function stageBar() {
    const b = BB(); if (!b) return "";
    const chips = b.stages.map((st, i) => `<button class="stc ${i === b.sc ? "on" : ""}" data-sg="${i}"><b>${i + 1}</b>${esc(st.name || "단계")}</button>`).join(`<span class="ar">→</span>`);
    const cur = b.stages[b.sc];
    const ctl = bmode === "srename" ? `<input class="bname" id="sname" value="${esc(cur.name)}" maxlength="30" placeholder="예: 중반 (레벨 20~35)"><button class="btn sm" data-bb="srename-ok">확인</button><button class="btn sm" data-bb="cancel">취소</button>`
      : `<button class="btn sm" data-bb="sadd">단계 추가</button><button class="btn sm" data-bb="srename">단계 이름</button>
         <button class="btn sm ${bmode === "sdel" ? "danger" : ""}" data-bb="sdel" ${b.stages.length < 2 ? "disabled" : ""}>${bmode === "sdel" ? "한 번 더 누르면 삭제" : "단계 삭제"}</button>`;
    return `<div class="sbar"><span class="qe">단계</span><div class="stcs">${chips}</div>${ctl}</div>
      ${b.sc > 0 ? `<p class="qe sleg"><i class="lg new"></i>이번 단계에 새로 찍음 <i class="lg rem"></i>앞 단계에서 회수</p>` : ""}`;
  }
  /* ---------- 내보내기: 빌드 코드(이 사이트끼리)와 글·이미지 ---------- */
  const PIDX = Object.values(PT).flatMap(T => T.n.map(x => x[0]));
  const CIDX = () => CYB.flatMap(c => itemsOf(c).map(i => c[0] + "|" + i));
  const b64 = str => { const u = new TextEncoder().encode(str); let bin = ""; u.forEach(x => bin += String.fromCharCode(x)); return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const unb64 = s => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; const bin = atob(s); return new TextDecoder().decode(Uint8Array.from(bin, ch => ch.charCodeAt(0))); };
  function buildCode() {
    const b = BB(), ci = CIDX();
    const st = b.stages.map(x => [x.name,
      PIDX.map((n, i) => x.perk[n] ? i : -1).filter(i => i >= 0),
      Object.keys(x.sub).filter(k => x.sub[k]).map(k => { const [n, sn] = k.split("|"); const pi = PIDX.indexOf(n), si = PK[n] ? PK[n].subs.findIndex(e => e.n === sn) : -1; return pi >= 0 && si >= 0 ? pi * 100 + si : -1; }).filter(i => i >= 0),
      ci.map((k, i) => x.cy[k] ? i : -1).filter(i => i >= 0), x.wl.map(r => [r.r || "", r.n || "", r.m || "", r.o || ""]), x.qh.map(q => [q.label || "", q.list]),
      ATTR.map(k => x.at && x.at[k] !== "" && x.at[k] != null ? +x.at[k] : 0), RIDX.map((k, i) => x.rl && x.rl[k] ? i : -1).filter(i => i >= 0), x.qs || []]);
    const sr = srcOf(b);
    return "CPB1:" + b64(JSON.stringify([titleOf(b), st, okUrl(sr.url) ? [sr.url, sr.title || ""] : []]));
  }
  function readCode(code) {
    const m = code.match(/CPB1:([A-Za-z0-9_-]+)/); if (!m) return null;
    const [name, st, sr] = JSON.parse(unb64(m[1])), ci = CIDX();
    return {name, src: sr && okUrl(sr[0]) ? {url: sr[0], title: sr[1] || ""} : null, stages: st.map(([sn, p, q, c, w, qh, at, rl, qs]) => { const x = newStage(sn);
      (at || []).forEach((v, i) => { if (v) x.at[ATTR[i]] = v; }); (rl || []).forEach(i => { if (RIDX[i]) x.rl[RIDX[i]] = true; }); x.qs = (qs || []).map(String);
      p.forEach(i => { if (PIDX[i]) x.perk[PIDX[i]] = true; });
      q.forEach(v => { const n = PIDX[Math.floor(v / 100)], e = n && PK[n] && PK[n].subs[v % 100]; if (e) x.sub[n + "|" + e.n] = true; });
      c.forEach(i => { if (ci[i]) x.cy[ci[i]] = true; }); x.wl = Array.isArray(w[0]) ? w.map(r => ({r: r[0], n: r[1], m: r[2], o: r[3]})) : wFromOld({m: w[0] || "", r: w[1] || "", s: w[2] || ""});
      x.qh = (qh || []).map(([label, list]) => ({label, list})); return x; })};
  }
  function summary(b) {
    b = b || BS(); const out = [];
    Object.entries(PT).forEach(([tree, T]) => {
      const rows = T.n.slice().sort((p, q) => q[2] - p[2]).filter(([n]) => b.perk[n]).map(([n]) => { const subs = (PK[n] ? PK[n].subs : []).filter(e => b.sub[n + "|" + e.n]).map(e => e.n); return {n, subs}; });
      if (rows.length) out.push({tree, rows});
    });
    const cy = CYB.map(c => ({slot: c[0], items: itemsOf(c).filter(i => b.cy[c[0] + "|" + i])})).filter(x => x.items.length);
    const bb = BB();
    const nd = atNeed(b), at = atSpent(b, nd) > 0 || ATTR.some(k => atMan(b, k)) ? ATTR.map(k => k + " " + atEff(b, k, nd)) : [];
    const rl = RELIC.filter(r => b.rl && (b.rl[r.n] || r.subs.some(x => b.rl[r.n + "|" + x[0]]))).map(r => ({n: r.n, on: !!b.rl[r.n], subs: r.subs.filter(x => b.rl[r.n + "|" + x[0]]).map(x => x[0])}));
    return {name: bb ? titleOf(bb) : "", stage: b.name || "", perks: out, cy, wl: b.wl || [], qh: b.qh || [], at, rl, qs: (b.qs || []).filter(Boolean)};
  }
  function exportText() {
    const b = BB(), sr = srcOf(b), L = [`[사이버펑크 2077 빌드] ${titleOf(b)} (${patchOf(b)} 패치)`];
    if (okUrl(sr.url)) L.push(`원글: ${sr.title ? sr.title + " | " : ""}${sr.url}`);
    b.stages.forEach((st, i) => { const S = summary(st); L.push("", `◆ ${i + 1}단계: ${st.name}`);
      if (S.at.length) L.push("■ 능력치: " + S.at.join(" · "));
      if (S.wl.length) { L.push("■ 무기"); S.wl.forEach(r => L.push(`- ${r.r || "무기"}: ${r.n}${r.m ? " [" + r.m + "]" : ""}${r.o ? " — " + r.o : ""}`)); }
      if (S.qs.length) L.push("■ 장착 퀵핵: " + S.qs.join(", "));
      if (S.qh.length) { L.push("■ 퀵핵"); S.qh.forEach(q => L.push(`- ${q.label || "대기열"}: ${q.list.join(" → ")}`)); }
      if (S.perks.length) { L.push("■ 특성"); S.perks.forEach(p => { L.push(`[${p.tree}]`); p.rows.forEach(r => L.push(`- ${r.n}${r.subs.length ? " (" + r.subs.join(", ") + ")" : ""}`)); }); }
      if (S.rl.length) { L.push("■ 렐릭"); S.rl.forEach(r => L.push(`- ${r.n}${r.subs.length ? " (" + r.subs.join(", ") + ")" : ""}`)); }
      if (S.cy.length) { L.push("■ 사이버웨어"); S.cy.forEach(c => L.push(`- ${c.slot}: ${c.items.map(i => { const u = upOf(BS(), c.slot + "|" + i).filter(Boolean); return u.length ? `${i} (업그레이드: ${u.join(" / ")})` : i; }).join(", ")}`)); } });
    return L.join("\n").trim();
  }
  function exportPanel() {
    return `<div class="xpanel"><p class="qe">빌드 코드: 이 사이트의 「가져오기」에 붙여넣으면 단계·무기까지 그대로 추가됩니다.</p>
      <input id="xcode" class="xcode" readonly value="${esc(buildCode())}">
      <div class="xbtns"><button class="btn sm save" data-bb="xcopy">코드 복사</button><button class="btn sm" data-bb="ximg">이 단계 이미지로 저장</button><button class="btn sm" data-bb="cancel">닫기</button><span class="qe" id="xmsg"></span></div>
      <details class="xlong"><summary>글로 보기</summary><textarea id="xtext" readonly>${esc(exportText())}</textarea><button class="btn sm" data-bb="xcopy2">글 복사</button></details></div>`;
  }
  function importPanel() {
    return `<div class="xpanel"><p class="qe">공유받은 빌드 코드(CPB1:…)를 붙여넣으세요. 「글로 보기」의 글도 됩니다. 새 빌드로 추가됩니다.</p><textarea id="itext" placeholder="CPB1:..."></textarea>
      <div class="xbtns"><button class="btn sm save" data-bb="iok">가져오기</button><button class="btn sm" data-bb="cancel">닫기</button><span class="qe" id="xmsg"></span></div></div>`;
  }
  function parseBuild(txt) {
    const lines = txt.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const b = {perk: {}, sub: {}, cy: {}}, unknown = [];
    const head = lines.find(l => /^\[사이버펑크 2077 빌드\]/.test(l));
    b.name = head ? head.replace(/^\[사이버펑크 2077 빌드\]\s*/, "").replace(/\s*\([^)]*패치\)\s*$/, "").trim() : "가져온 빌드";
    let sec = "";
    lines.forEach(l => {
      if (/^■\s*특성/.test(l)) { sec = "perk"; return; } if (/^■\s*사이버웨어/.test(l)) { sec = "cy"; return; } if (/^■/.test(l)) { sec = ""; return; }
      if (!/^-\s*/.test(l)) return; const t = l.replace(/^-\s*/, "");
      if (sec === "perk") {
        const m = t.match(/^(.+?)\s*\((.*)\)\s*$/), n = (m ? m[1] : t).trim();
        if (!PK[n]) { unknown.push(n); return; } b.perk[n] = true;
        if (m) m[2].split(/,\s*/).map(x => x.trim()).filter(Boolean).forEach(sn => { if (PK[n].subs.some(e => e.n === sn)) b.sub[n + "|" + sn] = true; else unknown.push(n + " › " + sn); });
      } else if (sec === "cy") {
        const m = t.match(/^([^:]+):\s*(.+)$/); if (!m) return; const c = CYB.find(x => x[0] === m[1].trim()); if (!c) { unknown.push(m[1]); return; }
        m[2].split(/,\s*/).map(x => x.trim()).forEach(i => { if (itemsOf(c).includes(i)) b.cy[c[0] + "|" + i] = true; else unknown.push(c[0] + " › " + i); });
      }
    });
    return {b, unknown};
  }
  function parseTextAll(txt) {   // 「글로 보기」 형식(단계 ◆ 줄) 또는 예전 한 단계 글
    const head = (txt.match(/^\s*\[사이버펑크 2077 빌드\]\s*(.+)$/m) || [])[1];
    const name = head ? head.replace(/\s*\([^)]*패치\)\s*$/, "").trim() : "가져온 빌드";
    const parts = txt.split(/^\s*◆\s*\d+단계:\s*/m), unknown = [], stages = [];
    (parts.length > 1 ? parts.slice(1) : [txt]).forEach(chunk => {
      const sn = parts.length > 1 ? chunk.split(/\r?\n/)[0].trim() : "전체";
      const {b, unknown: u} = parseBuild(chunk); unknown.push(...u); const x = newStage(sn); x.perk = b.perk; x.sub = b.sub; x.cy = b.cy;
      const sec = (h) => { const m = chunk.split(/^\s*■\s*/m).find(z => z.startsWith(h)); return m ? m.split(/\r?\n/).slice(1).filter(l => /^\s*-\s*/.test(l)).map(l => l.replace(/^\s*-\s*/, "")) : []; };
      x.wl = sec("무기").map(l => { const m = l.match(/^([^:]+):\s*(.+?)(?:\s*\[(.*?)\])?(?:\s*—\s*(.*))?$/); return m ? {r: m[1].trim(), n: m[2].trim(), m: m[3] || "", o: m[4] || ""} : {r: "", n: l, m: "", o: ""}; });
      const one = h => (chunk.match(new RegExp("^\\s*■\\s*" + h + ":\\s*(.+)$", "m")) || [])[1];
      const atl = one("능력치"); if (atl) atl.split(/\s*·\s*/).forEach(t => { const m = t.match(/^(.+?)\s+(\d+)$/); if (m && ATTR.includes(m[1])) x.at[m[1]] = +m[2]; });
      const qsl = one("장착 퀵핵"); if (qsl) x.qs = qsl.split(/\s*,\s*/).filter(Boolean);
      sec("렐릭").forEach(l => { const m = l.match(/^(.+?)\s*(?:\((.*)\))?$/), r = m && RELIC.find(z => z.n === m[1].trim()); if (!r) { unknown.push(l); return; } x.rl[r.n] = true;
        (m[2] || "").split(/,\s*/).filter(Boolean).forEach(n => { if (r.subs.some(z => z[0] === n)) x.rl[r.n + "|" + n] = true; else unknown.push(r.n + " › " + n); }); });
      x.qh = sec("퀵핵").map(l => { const m = l.match(/^([^:]+):\s*(.+)$/); return m ? {label: m[1].trim(), list: m[2].split(/\s*→\s*/)} : {label: "", list: l.split(/\s*→\s*/)}; });
      stages.push(x); });
    const sl = (txt.match(/^\s*원글:\s*(.+)$/m) || [])[1], su = sl && (sl.match(/https?:\/\/\S+/) || [])[0];
    const src = su ? {url: su, title: sl.split("|").length > 1 ? sl.split("|")[0].trim() : ""} : null;
    return {got: {name, stages, src}, unknown};
  }
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  async function exportImage(withTrees) {
    const S = summary(), b = BS(), W = 1200, PAD = 32;
    const trees = withTrees ? await Promise.all(Object.entries(PT).map(async ([t, T]) => ({t, T, img: await loadImg((window.CP_PUB_IMG || {})[T.img])}))) : [];
    const lineH = 26, textLines = 3 + (S.at.length ? 1 : 0) + (S.qs.length ? 1 : 0) + (S.rl.length ? 2 + S.rl.length : 0) + S.perks.reduce((a, p) => a + 1 + p.rows.length, 0) + (S.cy.length ? 2 + S.cy.length : 0) + (S.wl.length ? 2 + S.wl.length : 0) + (S.qh.length ? 2 + S.qh.length : 0);
    const TW = (W - PAD * 2 - 16) / 2, rowH = trees.length ? Math.max(...trees.map(x => TW * x.T.h / x.T.w)) : 0;
    const treeH = withTrees ? Math.ceil(trees.length / 2) * (rowH + 16) + 4 : 0;
    const c = document.createElement("canvas"); c.width = W; c.height = PAD * 2 + treeH + textLines * lineH + 40;
    const g = c.getContext("2d"); g.fillStyle = "#0e1116"; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#f3e600"; g.font = "bold 30px sans-serif"; g.fillText(S.name, PAD, PAD + 28);
    g.fillStyle = "#62e6ff"; g.font = "16px sans-serif"; g.fillText(`사이버펑크 2077 · ${patchOf(BB())} 패치 · ${S.stage}`, PAD, PAD + 54);
    const sr = srcOf(BB()); if (okUrl(sr.url)) { g.fillStyle = "#9aa4b2"; g.font = "13px sans-serif"; g.fillText("원글: " + (sr.title ? sr.title + " · " : "") + sr.url, PAD, PAD + 72); }
    let y = PAD + 88;
    trees.forEach(({t, T, img}, i) => {
      const w = TW, h = w * T.h / T.w, x = PAD + (i % 2) * (w + 16), yy = y + Math.floor(i / 2) * (rowH + 16), sc = w / T.w;
      g.drawImage(img, x, yy, w, h);
      T.n.forEach(([n, nx, ny, orig]) => { const cx = x + nx * sc, cyy = yy + ny * sc, r = 30 * sc;
        if (b.perk[n]) { g.strokeStyle = "#f3e600"; g.lineWidth = 3; g.shadowColor = "#f3e600"; g.shadowBlur = 12; g.beginPath(); g.arc(cx, cyy, r, 0, 7); g.stroke(); g.shadowBlur = 0; }
 });
      Object.entries(T.sp || {}).forEach(([n, pts]) => { const sp = PK[n] ? split(PK[n]).subs : [];
        sp.forEach((e2, i) => { if (!b.sub[n + "|" + e2.n] || !pts[i]) return; g.strokeStyle = "#f3e600"; g.lineWidth = 3; g.beginPath(); g.arc(x + pts[i][0] * sc, yy + pts[i][1] * sc, 20 * sc, 0, 7); g.stroke(); }); });
    });
    if (withTrees) y += treeH;
    const line = (txt, col, font) => { g.fillStyle = col; g.font = font; g.fillText(txt, PAD, y += lineH); };
    if (S.at.length) line("■ 능력치  " + S.at.join(" · "), "#f3e600", "bold 18px sans-serif");
    if (S.perks.length) { line("■ 특성", "#f3e600", "bold 20px sans-serif"); S.perks.forEach(p => { line(p.tree, "#62e6ff", "bold 17px sans-serif"); p.rows.forEach(r => line(`  ${r.n}${r.subs.length ? "  (" + r.subs.join(", ") + ")" : ""}`, "#e8e8e8", "16px sans-serif")); }); }
    if (S.wl.length) { y += 8; line("■ 무기", "#f3e600", "bold 20px sans-serif"); S.wl.forEach(r => line(`  ${r.r ? r.r + ": " : ""}${r.n}${r.m ? " [" + r.m + "]" : ""}`, "#e8e8e8", "16px sans-serif")); }
    if (S.rl.length) { y += 8; line("■ 렐릭", "#f3e600", "bold 20px sans-serif"); S.rl.forEach(r => line(`  ${r.n}${r.subs.length ? "  (" + r.subs.join(", ") + ")" : ""}`, "#e8e8e8", "16px sans-serif")); }
    if (S.qs.length) { y += 8; line("■ 장착 퀵핵  " + S.qs.join(", "), "#f3e600", "bold 18px sans-serif"); }
    if (S.qh.length) { y += 8; line("■ 퀵핵", "#f3e600", "bold 20px sans-serif"); S.qh.forEach(q => line(`  ${q.label ? q.label + ": " : ""}${q.list.join(" → ")}`, "#e8e8e8", "16px sans-serif")); }
    if (S.cy.length) { y += 8; line("■ 사이버웨어", "#f3e600", "bold 20px sans-serif"); S.cy.forEach(cc => line(`  ${cc.slot}: ${cc.items.join(", ")}`, "#e8e8e8", "16px sans-serif")); }
    return c;
  }
  async function saveImage() {
    const msg = t => { const m = document.getElementById("xmsg"); if (m) m.textContent = t; };
    let c, url;
    try { c = await exportImage(true); url = c.toDataURL("image/png"); }
    catch (e) { c = await exportImage(false); url = c.toDataURL("image/png"); msg("트리 그림을 넣지 못해 글자만 넣었습니다."); }
    const a = document.createElement("a"); a.href = url; a.download = ((summary().name || "빌드") + " - " + (summary().stage || "")).replace(/[\\/:*?"<>|]/g, "_") + ".png"; document.body.appendChild(a); a.click(); a.remove();
  }
  window.renderBuild = function () {
    const el = document.getElementById("build"); if (!el) return;
    const L = window.CP && window.CP.builds ? window.CP.builds() : null, cur = L ? L.list.find(b => b.id === L.cur) : null;
    el.innerHTML = `<div class="card bhead"><h3>${esc(cur ? titleOf(cur) : B.title)} ${cur && PR(cur.id) ? `<span class="tagp">${esc(patchOf(cur))} 패치</span>` : ""}</h3>${buildBar()}
      <div class="btabs">${TABS.map(([k, n]) => `<button class="btn sm ${k === sub ? "on" : ""}" data-btab="${k}">${n}</button>`).join("")}</div></div>
      ${TABS.find(x => x[0] === sub)[2]()}
      ${cur && cur.fixed ? `<p class="bsrc">출처: <a href="${esc(srcOf(cur).url)}" target="_blank" rel="noopener">${esc(srcOf(cur).title)}</a> · 비영리 개인 열람용으로 형태만 정리</p>` : ""}`;
  };

  /* 마우스를 올리면 인게임처럼 뜨는 툴팁(특전 트리 칸) */
  const TIP_ONLY = /^(.+?)에만 (?:영향(?:을 줍니다)?|적용됨)\.?\s*/;
  function tipLines(lines) {   // 효과 줄 → 레벨 묶음·조건 머리말·일반 문장
    let only = "", out = [];
    lines.forEach((l0, i) => { let l = String(l0).trim(); if (!l) return;
      const m = l.match(TIP_ONLY); if (m && !only) { only = m[1]; l = l.slice(m[0].length).trim(); if (!l) return; }
      const lv = l.match(/^레벨\s?(\d+)\s*[:：]\s*(.*)$/);
      if (lv) { out.push(`<div class="tlv"><span class="tlvl">레벨 <b>${lv[1]}</b></span><p>${hl(lv[2])}</p></div>`); return; }
      const c = l.match(/^(.{2,30}?(?:시|때|중)\s?[:：])\s*(.*)$/);
      if (c) { out.push(`<p><span class="tcond">${esc(c[1].replace(/\s?[:：]$/, ":"))}</span>${c[2] ? "<br>" + hl(c[2]) : ""}</p>`); return; }
      out.push(`<p>${hl(l)}</p>`); });
    return {only, body: out.join("")};
  }
  const upOf = (st, key) => ((st.cyup || {})[key] || ["", ""]);
  function cyTip(key) { const [slot, n] = key.split("|"), st = BS(), on = !!st.cy[key], fx = (window.CP_CYFX || {})[key];
    const t = fx ? tipLines(String(fx).split(/\n/)) : null;
    return `<div class="th"><h4>${esc(n)}</h4><span class="tcnt ${on ? "on" : ""}">${esc(slot)}</span></div>${t && t.only ? `<div class="tonly"><i></i>${esc(t.only)}에만 영향을 줍니다</div>` : ""}
      <div class="tb">${t ? t.body : `<p class="tmute">효과 설명은 인게임 툴팁을 옮기는 대로 채웁니다.</p>`}${CY_HOW[n] ? `<div class="thow"><b>얻는 법</b><ul>${CY_HOW[n].map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}${upOf(st, key).some(Boolean) ? `<div class="thow up"><b>업그레이드</b><ul>${upOf(st, key).filter(Boolean).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}</div>
      <div class="tf"><span>사이버웨어 · ${esc(slot)}</span><span class="${on ? "ton" : ""}">${on ? "✓ 장착" : "클릭해서 장착"}</span></div>`; }
  function tipHtml(el) {
    const st = BS();
    if (el.dataset.cy) return cyTip(el.dataset.cy);
    if (el.dataset.hsub) { const key = el.dataset.hsub, [n, s2] = key.split("|"), e = (PK[n] ? PK[n].subs : []).find(x => x.n === s2) || {e: ""};
      const sentences = String(e.e).split(/(?<=[.다])\s+(?=\S)/), t = tipLines(sentences), on = !!st.sub[key];
      return `<div class="th"><h4>${esc(s2)}</h4></div>${t.only ? `<div class="tonly"><i></i>${esc(t.only)}에만 영향을 줍니다</div>` : ""}
        <div class="tb">${t.body || `<p class="tmute">효과 정보가 아직 없습니다.</p>`}</div>
        <div class="tf"><span>하위 특전 · ${esc(n)}</span><span class="${on ? "ton" : ""}">${on ? "✓ 찍음 · 클릭해서 빼기" : "클릭해서 찍기"}</span></div>`; }
    const n = el.dataset.k, I = PK[n]; if (!I) return "";
    const max = Math.max(1, ...I.fx.map(l => +((String(l).match(/^레벨\s?(\d+)/) || [])[1] || 0))), on = !!st.perk[n], t = tipLines(I.fx), pre = I.pre ? (preOf(n).join(", ") || I.pre.replace(/ 필요$/, "")) : "";
    const sp = I.subs || [], got = sp.filter(e => st.sub[n + "|" + e.n]).length;
    return `<div class="th"><h4>${esc(n)}</h4><span class="tcnt ${on ? "on" : ""}">${on ? max : 0}/${max}</span></div>${t.only ? `<div class="tonly"><i></i>${esc(t.only)}에만 영향을 줍니다</div>` : ""}
      <div class="tb">${t.body}</div>
      <div class="tf"><span>${pre ? "선행 " + esc(pre) : ""}${sp.length ? `${pre ? " · " : ""}하위 ${got}/${sp.length}` : ""}</span><span class="${on ? "ton" : ""}">${el.classList.contains("on") ? (on ? "✓ 찍음 · 한 번 더 클릭해서 빼기" : "한 번 더 클릭해서 찍기") : (on ? "✓ 찍음 · 클릭해서 설명 보기" : "클릭해서 설명 보기")}</span></div>`;
  }
  let tipEl = null, tipFor = null;
  function tipMove(x, y) { if (!tipEl) return; const r = tipEl.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    let L = x + 22, T = y + 16; if (L + r.width > W - 8) L = x - r.width - 22; if (T + r.height > H - 8) T = Math.max(8, H - r.height - 8);
    tipEl.style.left = Math.max(8, L) + "px"; tipEl.style.top = T + "px"; }
  function tipHide() { if (tipEl) tipEl.classList.remove("show"); tipFor = null; }
  document.addEventListener("mouseover", e => { const el = e.target.closest("[data-cy]") || e.target.closest(".hsimg .hs"); if (!el || (el.dataset.hs === "cyber" && !el.dataset.cy)) { if (tipFor && !e.target.closest(".cptip")) tipHide(); return; }
    if (el === tipFor) return; const h = tipHtml(el); if (!h) return tipHide();
    if (!tipEl) { tipEl = document.createElement("div"); tipEl.className = "cptip"; document.body.appendChild(tipEl); }
    tipEl.innerHTML = h; tipEl.classList.add("show"); tipFor = el; tipMove(e.clientX, e.clientY); });
  document.addEventListener("mousemove", e => { if (tipFor) tipMove(e.clientX, e.clientY); });
  document.addEventListener("mouseout", e => { if (tipFor && !e.relatedTarget?.closest?.(".hsimg .hs, [data-cy]")) tipHide(); });
  document.addEventListener("click", e => { if (tipFor && e.target.closest(".hsimg .hs, [data-cy]")) setTimeout(() => { if (!tipFor) return; if (document.body.contains(tipFor)) { tipEl.innerHTML = tipHtml(tipFor); } else { const k = tipFor.dataset.cy ? "[data-cy=\"" + CSS.escape(tipFor.dataset.cy) + "\"]" : e.target.closest("[data-hsub]") ? "[data-hsub=\"" + CSS.escape(tipFor.dataset.hsub) + "\"]" : "[data-k=\"" + CSS.escape(tipFor.dataset.k || "") + "\"]"; const nb = document.querySelector(tipFor.dataset.cy ? (tipFor.classList.contains("cyt") ? ".cyt" : ".hs") + k : ".hsimg " + k); if (nb) { tipFor = nb; tipEl.innerHTML = tipHtml(nb); } else tipHide(); } }, 0); });
  window.addEventListener("scroll", tipHide, {passive: true});
  document.addEventListener("change", e => { const u = e.target.closest("[data-cyup]"); if (!u) return; const st = BS(); st.cyup = st.cyup || {};
    const key = u.dataset.cyup, v = (st.cyup[key] || ["", ""]).slice(); v[+u.dataset.j] = u.value.trim(); if (v.some(Boolean)) st.cyup[key] = v; else delete st.cyup[key];
    if (window.CP && window.CP.saveBuild) window.CP.saveBuild(); });
  document.addEventListener("change", e => { const c = e.target.closest("[data-bck]"); if (!c) return; applyPick(c.dataset.bck, c.dataset.key, c.checked); });
  document.addEventListener("change", e => { if (e.target.id === "bsel") { window.CP.builds().cur = e.target.value; bmode = ""; window.CP.saveBuild(); window.renderBuild(); } });
  document.addEventListener("keydown", e => { const id = e.target.id; if (id !== "bname" && id !== "sname") return;
    if (e.key === "Enter") document.querySelector(id === "bname" ? "[data-bb=rename-ok]" : "[data-bb=srename-ok]").click(); if (e.key === "Escape") { bmode = ""; window.renderBuild(); } });
  document.addEventListener("change", e => {
    const f = e.target.closest("[data-wr]"); if (f) { const r = BS().wl[+f.dataset.wr]; if (r) { r[f.dataset.f] = f.value.trim(); window.CP.saveBuild(); window.renderBuild(); } return; }
    const a2 = e.target.closest("[data-at]"); if (a2) { const v = a2.value.trim(), st = BS(); if (v === "") delete st.at[a2.dataset.at]; else st.at[a2.dataset.at] = Math.max(3, Math.min(20, Math.round(+v) || 3)); window.CP.saveBuild(); window.renderBuild(); return; }
    const q2 = e.target.closest("[data-qs]"); if (q2) { BS().qs[+q2.dataset.qs] = q2.value.trim(); window.CP.saveBuild(); window.renderBuild(); return; }
    const q = e.target.closest("[data-qh]"); if (q) { const qs = BS().qh[+q.dataset.qh]; if (!qs) return; if (q.dataset.f === "label") qs.label = q.value.trim(); else qs.list[+q.dataset.j] = q.value.trim(); window.CP.saveBuild(); window.renderBuild(); } });
  document.addEventListener("click", e => {
    const bb = e.target.closest("[data-bb]");
    if (bb) { const L = window.CP.builds(), cur = L.list.find(b => b.id === L.cur), a = bb.dataset.bb;
      const nid = () => "b" + Date.now().toString(36);
      const uniq = base => { let n = base, i = 2; while (L.list.some(b => b.name === n)) n = base + " " + i++; return n; };
      if (a === "new") { const b = {id: nid(), name: uniq("내 빌드"), stages: [newStage("1단계")], sc: 0, init: 3}; L.list.push(b); L.cur = b.id; bmode = ""; }
      else if (a === "copy") { const b = JSON.parse(JSON.stringify(cur)); b.id = nid(); b.name = uniq(cur.name.replace(/^(원글|갤산|펨코|해외): /, "") + " 사본"); b.src = srcOf(cur); delete b.fixed; b.init = 2; L.list.push(b); L.cur = b.id; bmode = ""; }
      else if (a === "export") bmode = bmode === "export" ? "" : "export";
      else if (a === "xcopy" || a === "xcopy2") { const t = document.getElementById(a === "xcopy" ? "xcode" : "xtext"); t.select(); try { document.execCommand("copy"); } catch (e) {} if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(() => {}, () => {}); document.getElementById("xmsg").textContent = a === "xcopy" ? "코드를 복사했습니다." : "글을 복사했습니다."; return; }
      else if (a === "ximg") { saveImage(); return; }
      else if (a === "import") bmode = bmode === "import" ? "" : "import";
      else if (a === "iok") { const t = document.getElementById("itext").value, msg = document.getElementById("xmsg");
        let got = null, unknown = [];
        let fromCode = false;
        try { got = readCode(t); fromCode = !!got; } catch (err) { msg.textContent = "코드가 깨져 있습니다. 전체를 복사했는지 확인해 주세요."; return; }
        if (!got) { const r = parseTextAll(t); got = r.got; unknown = r.unknown; }
        const np = got ? got.stages.reduce((n, x) => n + Object.keys(x.perk).length, 0) : 0, nc = got ? got.stages.reduce((n, x) => n + Object.keys(x.cy).length, 0) : 0;
        if (!got || (!fromCode && !np && !nc && !got.stages.some(x => x.wl.length || x.qh.length))) { msg.textContent = "빌드 내용을 찾지 못했습니다. 코드나 글 전체를 붙여넣었는지 확인해 주세요."; return; }
        const b = {id: nid(), name: uniq((got.name || "가져온 빌드").replace(/^(원글|갤산|펨코|해외): /, "")), stages: got.stages, sc: 0, init: 3, src: got.src || null}; L.list.push(b); L.cur = b.id; bmode = "";
        window.CP.saveBuild(); window.renderBuild();
        const note = document.querySelector("#build .bhead"); if (note) note.insertAdjacentHTML("beforeend", `<p class="imsg">「${esc(b.name)}」을(를) 추가했습니다 · 단계 ${b.stages.length}개, 특전 ${np}개, 사이버웨어 ${nc}개${unknown.length ? ` · 알 수 없는 이름 ${unknown.length}개 건너뜀: ${esc(unknown.join(", "))}` : ""}</p>`);
        return; }
      else if (a === "sadd") { const bd = BB(), cs = bd.stages[bd.sc]; bd.stages.splice(bd.sc + 1, 0, newStage((bd.stages.length + 1) + "단계", cs)); bd.sc++; bmode = "srename"; }
      else if (a === "srename") bmode = "srename";
      else if (a === "wadd") BS().wl.push({r: "", n: "", m: "", o: ""});
      else if (a === "wdel") BS().wl.splice(+bb.dataset.i, 1);
      else if (a === "qadd") BS().qh.push({label: "", list: ["", "", "", ""]});
      else if (a === "qdel") BS().qh.splice(+bb.dataset.i, 1);
      else if (a === "qslot") BS().qh[+bb.dataset.i].list.push("");
      else if (a === "qslotdel") BS().qh[+bb.dataset.i].list.pop();
      else if (a === "qsadd") BS().qs.push("");
      else if (a === "qsdel") BS().qs.pop();
      else if (a === "src") bmode = "src";
      else if (a === "src-ok") { const u = document.getElementById("srcurl").value.trim(), t = document.getElementById("srctitle").value.trim();
        if (u && !okUrl(u)) { document.getElementById("srcmsg").textContent = "https:// 로 시작하는 주소를 넣어 주세요."; return; }
        const bd = BB(); bd.src = u ? {url: u, title: t} : null; bmode = ""; }
      else if (a === "srename-ok") { const v = document.getElementById("sname").value.trim(); if (v) BS().name = v; bmode = ""; }
      else if (a === "sdel") { const bd = BB(); if (bd.stages.length < 2) return; if (bmode !== "sdel") bmode = "sdel"; else { bd.stages.splice(bd.sc, 1); bd.sc = Math.max(0, bd.sc - 1); bmode = ""; } }
      else if (a === "rename") bmode = "rename";
      else if (a === "rename-ok") { const v = document.getElementById("bname").value.trim(); if (v) cur.name = v; bmode = ""; }
      else if (a === "cancel") bmode = "";
      else if (a === "delete") { if (cur.fixed) return; if (bmode !== "delete") bmode = "delete"; else { L.list = L.list.filter(b => b.id !== cur.id); L.cur = L.list.some(b => b.id === "orig") ? "orig" : L.list[0].id; bmode = ""; } }
      window.CP.saveBuild(); window.renderBuild(); if (bmode === "rename" || bmode === "srename") { const i = document.getElementById(bmode === "rename" ? "bname" : "sname"); i.focus(); i.select(); } return; }
    if ((bmode === "delete" || bmode === "sdel") && !e.target.closest("[data-bb]")) { bmode = ""; }
    const sg = e.target.closest("[data-sg]"); if (sg) { BB().sc = +sg.dataset.sg; bmode = ""; window.CP.saveBuild(); window.renderBuild(); return; }
    const r = e.target.closest("[data-breset]");
    if (r) { const st = BS(), part = sub === "cyber" ? ["cy"] : ["perk", "sub", "at", "rl"];
      part.forEach(k => { Object.keys(st[k]).forEach(x => delete st[k][x]); });
      if (r.dataset.breset === "def") { const bd = BB(), last = bd.sc === bd.stages.length - 1, p = bd.fixed ? PR(bd.id) : null;
        if (p) { const x = p.stages[bd.sc]; if (x) { const t = presetStage(x); part.forEach(k => Object.assign(st[k], t[k])); } }
        else if (!bd.fixed || last) { const t = {perk: {}, sub: {}, cy: {}, at: {}, rl: {}}; defaults(t); part.forEach(k => Object.assign(st[k], t[k])); } }
      window.CP.saveBuild(); window.renderBuild(); return; }
    const pk = e.target.closest("[data-pick]"); if (pk) { applyPick("perk", pk.dataset.pick, !BS().perk[pk.dataset.pick]); return; }
    const ptb = e.target.closest("[data-ptab]"); if (ptb) { ptab = ptb.dataset.ptab; autoMsg = ""; window.renderBuild(); return; }
    const hb = e.target.closest("[data-hsub]"); if (hb) { const k2 = hb.dataset.hsub; selT[hb.dataset.t] = k2.split("|")[0]; applyPick("sub", k2, !BS().sub[k2]); return; }   // 하위 칸: 누르면 찍고 빼며, 그 큰 특전 설명도 엶
    const h = e.target.closest("[data-hs]"); if (h) { const t = h.dataset.hs, k = h.dataset.k;
      if (t !== "cyber" && k && h.classList.contains("hs")) { if (selT[t] === k) { applyPick("perk", k, !BS().perk[k]); return; } selT[t] = k; autoMsg = ""; window.renderBuild(); return; }   // 큰 칸: 처음 누르면 고르기(설명), 고른 칸을 다시 누르면 찍고 빼기
      autoMsg = ""; selT[t] = selT[t] === k ? "" : k; window.renderBuild(); return; }
    const b = e.target.closest("[data-btab]"); if (b) { sub = b.dataset.btab; window.renderBuild(); window.scrollTo(0, 0); } });
})();
