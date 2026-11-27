"""site/ 원본을 HTML 한 파일로 합친다(배포판). 고칠 것은 site/에서 고치고 이 스크립트로 다시 만든다."""
import re, sys, pathlib, datetime
SRC = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent / "src")
OUTDIR = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else pathlib.Path(__file__).resolve().parent.parent / "outputs")
rd = lambda n: (SRC / n).read_text(encoding="utf-8")
ver = re.search(r'ver: "([\d.]+)"', rd("version.js")).group(1)
built = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).strftime("%Y-%m-%d %H:%M")
def js(t): return t.replace("</script", "<\\/script").replace("<!--", "<\\!--")
html = rd("index.html").replace('<link rel="stylesheet" href="style.css">', "<style>\n" + rd("style.css") + "\n</style>")
def inline(m):
    f = m.group(1); body = rd(f)
    if f == "version.js": body += f'\nwindow.CP_VER.built = "{built}";'
    return "<script>\n" + js(body) + "\n</script>"
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
assert 'src="' not in re.sub(r"<script>.*?</script>", "", html, flags=re.S), "외부 파일 참조가 남아 있음"
OUTDIR.mkdir(parents=True, exist_ok=True)
out = OUTDIR / f"사이버펑크2077_가이드_v{ver}.html"
for old in OUTDIR.glob("*.html"): old.unlink()
out.write_text(html, encoding="utf-8")
print(out, round(out.stat().st_size / 1e6, 2), "MB", built)
