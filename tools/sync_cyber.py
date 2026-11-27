"""가이드 사이버웨어 목록(build.js의 CYB)과 갤산 빌드(build_presets.js)를 tools/cyber/*.json(인게임 리퍼닥 목록)에 맞춘다.
인게임 목록에 없는 것은 빼고, 이름이 바뀐 것은 REN으로 옮긴다. 원본 프리셋: 인자로 받은 파일(없으면 src/build_presets.js)."""
import json, re, glob, sys, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; C = R / "tools" / "cyber"
game = {}
for f in C.glob("*.json"):
    d = json.load(open(f, encoding="utf-8")); best = {}
    for i, s in enumerate(d["items"]):
        n, t = s.rsplit("|", 1); base = re.sub(r"\s*MK\.\d+$", "", n)
        if base not in best or int(t) > best[base][1]: best[base] = (i, int(t), n)
    game[d["slot"]] = [x[2] for x in sorted(best.values())]
EL = ["독성", "전기", "열"]
def grp(slot, names):
    if slot == "운영체제":
        g = [["사이버덱", []], ["산데비스탄", []], ["버서크", []], ["기타", []]]
        for n in names: g[3 if "컴프레서" in n else 1 if "산데비스탄" in n else 2 if "버서크" in n else 0][1].append(n)
        return [x for x in g if x[1]]
    if slot == "팔":
        return [[lab, sorted([n for n in names if key in n], key=lambda n: EL.index(n.split()[0]) + 1 if n.split()[0] in EL else 0)]
                for lab, key in [("고릴라 암즈", "고릴라"), ("맨티스 블레이드", "맨티스"), ("모노와이어", "모노와이어"), ("투사체 발사 시스템", "투사체")]]
    return [["", names]]
REN = {"운영체제|밀리테크 패럴라인": "운영체제|밀리테크 패럴라인 MK.4", "운영체제|테트라토닉 리플러": "운영체제|테트라토닉 리플러 MK.5", "운영체제|바이오테크 Σ": "운영체제|바이오테크 Σ MK.4",
       "운영체제|레이븐 마이크로사이버": "운영체제|레이븐 마이크로사이버 MK.3", "운영체제|넷워치 넷드라이버": "운영체제|넷워치 넷드라이버 MK.1", "운영체제|다이낼러 산데비스탄": "운영체제|다이넬러 산데비스탄",
       "외피 시스템|셀룰러 어뎁터": "외피 시스템|셀룰러 어댑터", "외피 시스템|프록시 실드": "외피 시스템|프록시실드", "순환계|두번째 심장": "순환계|두 번째 심장", "순환계|블랙 맘바": "순환계|블랙맘바",
       "손|문신": "손|문신: 타이거 클로 피부 각인", "얼굴|키로시 \"비살상\" 안구": "얼굴|키로시 \"비살상\" 안구 MK.9",
       "팔|아라사카 고릴라 암즈": "팔|고릴라 팔", "팔|아라사카 투사체 발사 시스템": "팔|투사체 발사 시스템", "팔|켄다치 모노와이어": "팔|모노와이어", "팔|아라사카 맨티스 블레이드": "팔|맨티스 블레이드",
       "전두 피질|COX-2": "전두 피질|COX-2 사이버소매틱 옵티마이저"}
s = (R / "src" / "build.js").read_text(encoding="utf-8")
i = s.index("const CYB = [") + len("const CYB = "); j = s.index("];", i) + 1
CYB = json.loads(s[i:j]); new = set()
for c in CYB:
    c[7] = grp(c[0], game[c[0]]); new |= {c[0] + "|" + n for g in c[7] for n in g[1]}
s = s[:i] + "[\n" + ",\n".join("    " + json.dumps(c, ensure_ascii=False) for c in CYB) + "\n  ]" + s[j:]
(R / "src" / "build.js").write_text(s, encoding="utf-8")
src = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else R / "src" / "build_presets.js"
p = src.read_text(encoding="utf-8")
for a, b in REN.items(): p = p.replace(json.dumps(a, ensure_ascii=False), json.dumps(b, ensure_ascii=False))
SLOTS = {c[0] for c in CYB}; dropped = set()
def keep(m):
    k = json.loads(m.group(0))
    if k.split("|")[0] in SLOTS and k not in new: dropped.add(k); return "\x00"
    return m.group(0)
p = re.sub(r'"(?:[^"\\]|\\.)*"', keep, p)
p = re.sub(r",\s*\x00|\x00\s*,\s*|\x00", "", p)
(R / "src" / "build_presets.js").write_text(p, encoding="utf-8")
print("갤산 빌드에서 뺀 것:", sorted(dropped))
