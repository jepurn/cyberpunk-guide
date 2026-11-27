"""사이버웨어 탭 그림 만들기: cyber/*.json(리퍼닥 목록에서 확인한 이름·순서)과 같은 이름의 *.jpg(목록 격자 확대 캡처)에서
아이콘을 잘라 src/build_cyber_img.js 에 넣는다. 배경은 cyber/cyber_bg.jpg(빈 사이버웨어 화면, 1160x760)."""
import cv2, json, base64, pathlib, re, numpy as np
T = pathlib.Path(__file__).resolve().parent; C = T / "cyber"
def rd(p): return cv2.imdecode(np.fromfile(str(p), np.uint8), cv2.IMREAD_COLOR)
def uri(img, q=85):
    ok, b = cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, q]); return "data:image/jpeg;base64," + base64.b64encode(b.tobytes()).decode()
def cell(g, i):
    c, r = i % 4, i // 4; x0, y0 = 5 + 112 * c, 8 + 101 * r
    return cv2.resize(g[y0 + 1:y0 + 97, x0 + 13:x0 + 107], (88, 90), interpolation=cv2.INTER_AREA)
out = {}
for f in sorted(x for x in C.glob("*.json") if x.name != "fx.json"):
    d = json.load(open(f, encoding="utf-8")); g = rd(C / d["grid"]); slot = d["slot"]
    if "pick" in d:
        for n, i in d["pick"].items(): out[slot + "|" + n] = uri(cell(g, i))
        continue
    best = {}
    for i, s in enumerate(d["items"]):
        n, tier = s.rsplit("|", 1); base = re.sub(r"\s*MK\.\d+$", "", n)   # MK 번호만 다른 같은 물건은 높은 티어 하나
        if base not in best or int(tier) > best[base][1]: best[base] = (i, int(tier), n)
    for _, (i, t, n) in best.items():
        if i not in d.get("skip", []): out[slot + "|" + n] = uri(cell(g, i))   # skip: 요건 미충족으로 붉게 덮인 칸
bg = uri(rd(C / "cyber_bg.jpg"), 82)
(T.parent / "src" / "build_cyber_img.js").write_text("/* 사이버웨어 탭: 인게임 리퍼닥 화면 캡처(배경·아이콘, 티어 5 기준) */\nwindow.CP_PUB_IMG = Object.assign(window.CP_PUB_IMG || {}, {cyber: " + json.dumps(bg) + "});\nwindow.CP_CYICON = " + json.dumps(out, ensure_ascii=False) + ";\nwindow.CP_CYFX = " + json.dumps(json.load(open(C / "fx.json", encoding="utf-8")), ensure_ascii=False) + ";\n", encoding="utf-8")
print("아이콘", len(out))
