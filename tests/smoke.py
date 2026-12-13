"""Run from the repository root with Python and Playwright installed."""
import json
import shutil
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def time_travel(page, url):
    page.emulate_media(reduced_motion="reduce")
    page.goto(url)
    page.click("[data-open=help]")
    page.keyboard.press("Escape")
    page.click("#audio")
    assert page.locator("#audio").get_attribute("title").startswith("Slå")
    page.click("#start")

    def progress():
        return json.loads(page.evaluate('localStorage.getItem("sigfrid-v1")'))

    def click(selector):
        page.locator(selector).dispatch_event("click")

    for name in ("Vinaman", "Sunaman", "Unaman"):
        page.get_by_role("button", name=name, exact=True).click()
        if name == "Vinaman":
            assert progress()["found"] == [name]
            page.reload()
    assert progress()["i"] == 1
    for i in range(1, 10):
        click("#goBtn")
        click("#hintBtn")
        page.wait_for_selector("#beacon:visible")
        if i == 9:
            # Exercise the water mesh itself, independently of the hint button.
            pin = page.locator("#beacon").bounding_box()
            page.mouse.click(pin["x"] + 23, pin["y"] + 70)
        else:
            click("#beacon")
        assert progress()["i"] == min(i + 1, 9)
    assert progress()["done"]
    click("#ok")
    click("#goBtn")
    click("#dlg .close")
    assert progress()["done"]
    click("#goBtn")
    click("#ok")
    assert progress() == {"i": 0, "found": [], "done": False}


def courier(page, url):
    page.set_viewport_size({"width": 390, "height": 844})
    page.goto(url)
    page.click("[data-open=modes]")
    page.click('a[href="wexio-2d.html"]')
    page.click("#go")
    page.click("#hintBtn")
    assert page.locator("#hintBtn").is_disabled()
    page.click("#mapBtn")
    page.click("[data-open=journal]")
    page.keyboard.press("Escape")
    page.click('[data-y="1954"]')
    assert page.locator("#mapBtn").inner_text() == "Karta"
    page.click("#go")
    page.keyboard.press("1")
    assert page.locator("#hintBtn").is_disabled()
    assert page.locator("#title").inner_text().endswith("1844")


def chapter(page, url):
    # Step the simulation deterministically without redrawing thousands of frames.
    page.add_init_script("window.requestAnimationFrame = fn => {window.nextFrame=fn}")
    three = (ROOT / "vendor/three.min.js").read_text()
    page.route("**/vendor/three.min.js", lambda route: route.fulfill(
        content_type="application/javascript",
        body=three + "\nTHREE.WebGLRenderer.prototype.render=function(){};"))
    page.goto(url + "1959.html")
    page.evaluate((ROOT / "tests/chapter.js").read_text())


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                     args=["--enable-unsafe-swiftshader"])
        for test in (time_travel, courier, chapter):
            page = browser.new_page(viewport={"width": 990, "height": 720})
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            test(page, f"http://127.0.0.1:{server.server_port}/")
            assert not errors, errors
            page.close()
            print(test.__name__, "OK")
        browser.close()
        server.shutdown()
