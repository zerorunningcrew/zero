"""照試算表的場次，畫選單大圖、排哪天放哪一張。GitHub 每幾個小時自己跑一次。
場次沒變就什麼都不動。電腦要有 Chrome 和 Noto Sans CJK 字型。"""
import io, base64, datetime, functools, hashlib, http.server, json, pathlib, re, threading, urllib.request
from playwright.sync_api import sync_playwright

LINE = pathlib.Path(__file__).resolve().parent.parent
MENU = LINE / "menu"
DAYS = 120
today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).date()

api = re.search(r"API:\s*'([^']*)'", (LINE / "config.js").read_text("utf8")).group(1)
events = None
data = {}
if api:
    with urllib.request.urlopen(api, timeout=60) as r:
        data = json.load(r)
    events = data["events"]
    assert isinstance(events, list)

# 認識 ZERO、跑步知識、IG：照片存一份在網站上，開得快，IG 的圖片網址過期也不怕
if "know" in data:
    from PIL import Image, ImageOps
    PIC = LINE / "pic"; PIC.mkdir(exist_ok=True); pics = {}
    want = {"ig:" + x["id"]: x["src"] for x in data.get("ig", [])}
    want.update({x["i"]: x["i"] for x in data.get("who", []) + data.get("know", []) if x["i"].startswith("https://")})
    for key, url in want.items():
        f = PIC / (hashlib.sha256(key.encode()).hexdigest()[:16] + ".jpg")
        if not f.exists():
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=30) as r:
                    im = ImageOps.exif_transpose(Image.open(io.BytesIO(r.read(15_000_000)))).convert("RGB")
                im.thumbnail((1000, 1400)); im.save(f, "JPEG", quality=82)
            except Exception as e:
                print("圖抓不到", key[:60], type(e).__name__); continue
        pics[key] = "pic/" + f.name
    for f in PIC.glob("*.jpg"):
        if "pic/" + f.name not in pics.values(): f.unlink()
    out = {"events": events, "who": data.get("who", []), "know": data.get("know", []), "ig": [{k: v for k, v in x.items() if k != "src"} for x in data.get("ig", [])], "pics": pics}
    text = json.dumps(out, ensure_ascii=False, indent=1); c = MENU / "content.json"
    if not c.exists() or c.read_text("utf8") != text: c.write_text(text, "utf8")

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(LINE)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
old = json.loads((MENU / "plan.json").read_text("utf8")) if (MENU / "plan.json").exists() else {}
art = hashlib.sha256(b"".join(p.read_bytes() for p in sorted((LINE / "tool").rglob("*")) if p.is_file() and p.suffix != ".pyc")).hexdigest()

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--no-sandbox"])
    g = b.new_page()
    g.goto(f"http://127.0.0.1:{srv.server_port}/tool/banner.html")
    if events is None:
        events = g.evaluate("EVENTS")
    # 從昨天排起，跑的時間晚一點也不會漏掉今天
    plan = g.evaluate("([f, n, L]) => plan(f, n, L)", [str(today - datetime.timedelta(days=1)), DAYS, events])
    for x in plan:
        x["file"] = "auto-" + hashlib.sha256((art + x.pop("key")).encode()).hexdigest()[:12] + ".jpg"
        if not (MENU / x["file"]).exists():
            (MENU / x["file"]).write_bytes(base64.b64decode(g.evaluate("d => shot(0, d)", x["from"])))
            print("畫了", x["from"], x["label"])
    b.close()

# 上一版還在用的圖先留著，下一次才刪
keep = {x["file"] for x in plan} | {x["file"] for x in old.get("plan", [])}
new = {"month": today.strftime("%Y-%m"), "events": events, "plan": plan}
same = [(x["file"], x["q"]) for x in old.get("plan", [])][-len(plan):] == [(x["file"], x["q"]) for x in plan] and old.get("events") == events and old.get("month") == new["month"] and {x["from"] for x in plan[1:]} <= {x["from"] for x in old.get("plan", [])}
if same:
    print("沒有變")
else:
    for f in MENU.glob("auto-*.jpg"):
        if f.name not in keep:
            f.unlink()
    (MENU / "plan.json").write_text(json.dumps(new, ensure_ascii=False, indent=1), "utf8")
    print("排好了，共", len(plan), "張")
