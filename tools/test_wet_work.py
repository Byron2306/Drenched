"""Exercise real music playback and venue cache changes in the standalone build."""
import os
from pathlib import Path
import subprocess
import sys
import tempfile

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
    path = Path(folder) / "wet-work.html"
    subprocess.run([sys.executable, root / 'tools/standalone.py', path], check=True)
    html = path.read_text().replace("prepare().then(", """window.visit=async n=>{
      $('venue').value=n; reset(); window.sfx.init(); await window.sfx.playMusic();
      await window.bankTest(); animateCast(.04); cos=0; sin=-1; render();
      const result=[n,activeTiles.length,...await window.bankTest()];
      window.sfx.stopMusic(true); return result;
    };prepare().then(""").replace("window.sfx={call,", """window.bankTest=async()=>{
      await ready;
      return [Object.keys(buffers).length,musicCache.size,!!source||!!(stream&&!stream.paused)];
    };window.sfx={call,""")
    path.write_text(html)
    del html
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=[
        "--no-zygote", "--disable-software-rasterizer", "--disable-accelerated-2d-canvas", "--disable-gpu", "--disable-dev-shm-usage",
        "--js-flags=--max-old-space-size=320", "--autoplay-policy=no-user-gesture-required"])
    page = browser.new_page(viewport={"width": 960, "height": 540})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("console", lambda msg: errors.append(msg.text[:120]) if msg.type == "warning" else None)
    page.goto(path.as_uri())
    page.wait_for_function("!document.getElementById('startBtn').disabled")
    runs = []
    for n in list(range(24)) + [0, 18, 15, 23, 0]:
        data = page.evaluate("n=>visit(n)", n)
        assert data[1] < 40 and data[2] < 130 and data[3] <= 1 and data[4], data
        runs.append(data)
    assert not errors, errors[:5]
    print(len(runs), "venue starts with audio. Peak tile, sound and song counts",
          [max(row[i] for row in runs) for i in (1, 2, 3)])
    browser.close()
