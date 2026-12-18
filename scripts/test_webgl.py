"""Browser smoke test for the three standalone shader examples.

Requires Python Playwright and Chrome, or run with --chromium for bundled Chromium.
The pages and assets are local. Web Audio runs with browser output muted.
"""
import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright

EXAMPLES = Path(__file__).resolve().parents[1] / "examples"
SCENES = {
    "maren-audio": ('.plates [data-patch="brass"]', "brass"),
    "editorial-webgl": ('[data-project="helio"]', "helio"),
    "aurora-observatory": ('.preset-btn:last-child', "storm"),
}
MONITOR = """
window.draws = 0;
for (const name of ['drawArrays', 'drawElementsInstanced']) {
  const proto = WebGL2RenderingContext.prototype, draw = proto[name];
  proto[name] = function(...args) {
    draw.apply(this, args);
    window.draws++;
  };
}
"""


def check_tasks(page, name):
    if name == "maren-audio":
        page.keyboard.press("2")
        assert "216 Hz" in page.inner_text("#voice")
        page.click("#soundBtn")
        assert page.inner_text("#soundBtn") == "Stop sound"
        page.locator('[name="mass"]').press("ArrowRight")
        assert "216 Hz" not in page.inner_text("#voice")
        page.click("#soundBtn")
        page.click("#specBtn")
        assert page.locator("#specs dt:visible").count() == 10
        page.locator("#specs [data-open-deck]").click()
    elif name == "editorial-webgl":
        page.keyboard.press("ArrowRight")
        assert page.inner_text("#project") == "Helio"
        page.click("#viewProject")
        assert page.inner_text("#slide") == "Helio"
    else:
        page.click('[data-select-slot="00:00"]')
        assert page.is_disabled("#reserveBtn")
        assert page.input_value("#kpSlider") == "7.4"
        page.click("#jumpNextOpen")
        assert not page.is_disabled("#reserveBtn")
        assert "01:30" in page.inner_text("#sumSlot")
        page.click('[data-book-slot="22:30"]')
        page.click("#guestInc")
        page.click("#guestInc")
        assert page.is_disabled("#guestInc")
        page.uncheck("#thermalKit")
        assert "3,960" in page.inner_text("#sumTotal")
        page.click("#reserveBtn")
        assert page.is_visible("#confirmBanner")
        page.click("#editBookingBtn")
        assert not page.is_visible("#confirmBanner")
        return
    title = page.inner_text("#slide")
    page.keyboard.press("ArrowRight")
    assert page.inner_text("#slide") != title
    page.keyboard.press("Escape")
    assert not page.is_visible("dialog")


def check_scene(browser, name, action, still):
    errors = []
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    page.set_default_timeout(6000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.add_init_script(MONITOR)
    url = (EXAMPLES / (name + ".html")).as_uri()
    page.goto(url, wait_until="networkidle")
    page.wait_for_function("draws > 2")
    stage = page.locator("[data-renderer]")
    assert stage.get_attribute("data-renderer") == "webgl2"
    assert stage.locator("canvas").first.evaluate("c => c.getContext('webgl2').getError()") == 0

    page.emulate_media(reduced_motion="reduce")
    page.wait_for_timeout(150)
    count = page.evaluate("draws")
    page.wait_for_timeout(200)
    assert page.evaluate("draws") == count
    before = stage.screenshot()
    page.click(action)
    page.wait_for_function("n => draws > n", arg=count)
    assert stage.screenshot() != before
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_function("() => document.documentElement.scrollWidth <= innerWidth")
    page.evaluate("""() => {
      const gl = document.querySelector('canvas').getContext('webgl2');
      window.loss = gl.getExtension('WEBGL_lose_context');
      loss.loseContext();
    }""")
    page.wait_for_selector('[data-renderer="2d"]')
    page.wait_for_function("file => document.querySelector('[data-renderer]').style.backgroundImage.includes(file)", arg=still)
    page.evaluate("loss.restoreContext()")
    page.wait_for_selector('[data-renderer="webgl2"]')
    page.emulate_media(reduced_motion="no-preference")
    page.evaluate("window.scrollTo({top: document.body.scrollHeight, behavior:'instant'})")
    page.wait_for_timeout(250)
    count = page.evaluate("draws")
    page.wait_for_timeout(220)
    assert page.evaluate("draws") == count

    for forced, renderer in [("2d", "2d"), ("off", "css")]:
        page.goto(url + "?gl=" + forced, wait_until="networkidle")
        assert stage.get_attribute("data-renderer") == renderer
        page.click(action)
        page.wait_for_function("file => document.querySelector('[data-renderer]').style.backgroundImage.includes(file)", arg=still)
        assert page.evaluate("draws") == 0

    page.emulate_media(reduced_motion="reduce")
    page.goto(url, wait_until="networkidle")
    check_tasks(page, name)
    assert not errors, errors
    page.close()
    print(name, "passed")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chromium", action="store_true", help="Use Playwright Chromium")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            channel=None if args.chromium else "chrome",
            args=["--mute-audio"],
        )
        for name, (action, still) in SCENES.items():
            check_scene(browser, name, action, still)
        browser.close()
