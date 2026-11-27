"""특전 트리 배경 그림 만들기: ingame/captures/<트리>.png(찍지 않은 상태의 인게임 캡처)를
ingame/fit.json의 배율·위치로 잘라 src/build_img.js에 넣는다. 잘라 내는 범위는 apply_ingame.js와 같아야 한다."""
import cv2, json, base64, pathlib, numpy as np
T = pathlib.Path(__file__).resolve().parent; G = T / "ingame"
X0, Y0, X1, Y1, K = 250, 120, 1250, 615, 1.2
fit = json.load(open(G / "fit.json", encoding="utf-8")); out = {}
for k, t in fit.items():
    im = cv2.imdecode(np.fromfile(str(G / "captures" / f"{k}.png"), np.uint8), cv2.IMREAD_COLOR)
    M = np.float32([[t["s"] / K, 0, X0 * t["s"] + t["ox"]], [0, t["s"] / K, Y0 * t["s"] + t["oy"]]])
    o = cv2.warpAffine(im, M, (int((X1 - X0) * K), int((Y1 - Y0) * K)), flags=cv2.WARP_INVERSE_MAP | cv2.INTER_AREA, borderValue=(20, 10, 10))
    ok, buf = cv2.imencode(".jpg", o, [cv2.IMWRITE_JPEG_QUALITY, 80])
    out[k] = "data:image/jpeg;base64," + base64.b64encode(buf.tobytes()).decode()
(T.parent / "src" / "build_img.js").write_text("/* 특전 트리 배경: 인게임 화면(찍지 않은 상태) 캡처 */\nwindow.CP_PUB_IMG = Object.assign(window.CP_PUB_IMG || {}, " + json.dumps(out, ensure_ascii=False) + ");\n", encoding="utf-8")
print("완료", list(out))
