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
    page.click("[data-open=modes]")
    page.click('a[href="tidsresan.html"]')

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


def fixed_clock(page):
    # Step the simulation deterministically without redrawing thousands of frames.
    page.add_init_script("window.requestAnimationFrame = fn => {window.nextFrame=fn}")
    three = (ROOT / "vendor/three.min.js").read_text()
    page.route("**/vendor/three.min.js", lambda route: route.fulfill(
        content_type="application/javascript",
        body=three + """
        THREE.WebGLRenderer = class extends THREE.WebGLRenderer {
            constructor(options) {
                super(options);
                this.render = (scene, camera) => {
                    scene.updateMatrixWorld();
                    camera.updateMatrixWorld();
                };
            }
        };
        """))


def chapter(page, url):
    fixed_clock(page)
    page.goto(url)
    page.click("#start")
    page.wait_for_function("!!window.sigfrid1959", polling=100)
    page.evaluate((ROOT / "tests/chapter.js").read_text())


def mobile(page, url):
    page.emulate_media(reduced_motion="reduce")
    fixed_clock(page)
    page.goto(url + "1959.html")
    page.evaluate("window.time=performance.now();window.step=()=>nextFrame(time+=50);step()")
    assert page.locator("#film").is_hidden()
    rect = page.locator("#stick").bounding_box()
    x, y = rect["x"]+rect["width"]/2, rect["y"]+rect["height"]/2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y-60)
    page.evaluate("step();step();step()")
    page.mouse.up()
    pos = page.evaluate("sigfrid1959.player.position.x")
    assert pos < 24.2
    page.evaluate("step();step()")
    assert page.evaluate("sigfrid1959.player.position.x") == pos
    yaw = page.evaluate("sigfrid1959.camS.yaw")
    page.mouse.move(290, 330)
    page.mouse.down()
    page.mouse.move(220, 330)
    page.mouse.up()
    assert page.evaluate("sigfrid1959.camS.yaw") > yaw
    page.set_viewport_size({"width": 844, "height": 390})
    for selector in ("header a svg", "#inventory svg"):
        assert page.locator(selector).bounding_box()["width"] >= 20
    page.click("#inventory")
    assert page.locator("#entry").is_visible()
    page.keyboard.press("Escape")
    page.evaluate("localStorage.setItem('sigfrid-1959-v1',JSON.stringify({st:1,inv:[],sak:{}}))")
    page.goto(url)
    assert "Fortsätt" in page.locator("#start").inner_text()


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                     args=["--enable-unsafe-swiftshader"])
        for test in (time_travel, courier, chapter, mobile):
            viewport = {"width": 390, "height": 844} if test == mobile else {"width": 990, "height": 720}
            page = browser.new_page(viewport=viewport, has_touch=test == mobile)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            test(page, f"http://127.0.0.1:{server.server_port}/")
            assert not errors, errors
            page.close()
            print(test.__name__, "OK")
        browser.close()
        server.shutdown()
