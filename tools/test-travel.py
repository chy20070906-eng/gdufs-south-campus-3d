"""Run the actual desktop and touch map using an existing local viewer."""
import argparse
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright


def check(browser, url, phone, captures=None):
    width, height = (390, 844) if phone else (1300, 796)
    context = browser.new_context(viewport={"width": width, "height": height},
                                  is_mobile=phone, has_touch=phone, device_scale_factor=1)
    page = context.new_page()
    page.set_default_timeout(120_000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)[:280]))
    page.on("console", lambda msg: errors.append(msg.text[:280]) if msg.type == "error" else None)
    page.goto(url)
    page.wait_for_function("document.querySelector('#here').dataset.site==='A'")
    click = page.tap if phone else page.click
    land = page.touchscreen.tap if phone else page.mouse.click

    def capture(name):
        if captures:
            if not phone:
                page.mouse.move(width - 5, height / 2)
            page.screenshot(path=captures / (("m-" if phone else "") + name + ".png"))

    def open_map():
        click("#mini")
        page.wait_for_selector("#travel[open]")
        assert page.eval_on_selector("#travel", "o=>o.scrollHeight-o.clientHeight") <= 1
        assert page.is_disabled("#atlas-reset")
        assert page.is_visible("#atlas-labels button[data-site=hall]")

    def at_bridge():
        page.wait_for_selector("#travel", state="hidden")
        page.wait_for_function("document.querySelector('#range').textContent.includes('F 座侧桥')")

    open_map()
    rect = page.locator("#atlas").bounding_box()
    capture("map")

    # Select a real position near the middle of the F-side bridge. Recreate the
    # view transform independently from JS, testing the same spot at 1x and 2x.
    def project(x, y, zoom):
        return (rect["x"] + rect["width"] * (.5 + (x - 45) * zoom / 646),
                rect["y"] + rect["height"] * (.5 + (74 - y) * zoom / 646))

    click("#atlas-in")
    assert page.is_enabled("#atlas-reset")
    assert page.is_hidden("#atlas-labels button[data-site=art]")
    land(*project(100, 30, 2))
    page.wait_for_selector("#travel-status.invalid")
    land(*project(112, 25, 2))
    at_bridge()
    open_map()
    x, y = project(112, 25, 1)
    if phone:
        session = context.new_cdp_session(page)

        def pinch(kind, half):
            points = [{"id": i, "x": x + d, "y": y} for i, d in enumerate([-half, half])] if half else []
            session.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})

        pinch("touchStart", 28)
        pinch("touchMove", 59)
        pinch("touchMove", 105)
        pinch("touchEnd", 0)
    else:
        page.mouse.move(x, y)
        page.mouse.wheel(0, -470)
    page.wait_for_selector("#atlas-reset:enabled")
    capture("zoom")
    land(x, y)
    at_bridge()
    open_map()
    click("#atlas-in")
    before = page.locator("#atlas-labels button[data-site=teaching]").bounding_box()
    # Start a pan over a label. Pointer-up must not trigger a jump.
    px, py = before["x"] + before["width"] / 2, before["y"] + before["height"] / 2
    if phone:
        def drag(kind, dx=0):
            pts = [] if kind == "touchEnd" else [{"id": 0, "x": px + dx, "y": py}]
            session.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": pts})

        drag("touchStart")
        drag("touchMove", 50)
        drag("touchEnd")
    else:
        page.mouse.move(px, py)
        page.mouse.down()
        page.mouse.move(px + 50, py, steps=4)
        page.mouse.up()
    after = page.locator("#atlas-labels button[data-site=teaching]").bounding_box()
    assert after and abs(after["x"] - before["x"] - 50) < 1.6, (before, after)
    click("#atlas-reset")
    assert page.is_disabled("#atlas-reset")
    assert page.is_visible("#atlas-labels button[data-site=art]")
    click("#atlas-labels button[data-site=library]")
    page.wait_for_function("document.querySelector('#here').dataset.site==='library'")
    open_map()
    assert page.locator("#atlas-garden option").count()==9
    page.select_option("#atlas-garden","garden-D0")
    page.wait_for_function("document.querySelector('#here').dataset.site==='garden-D0'")
    page.wait_for_function("document.querySelector('#device').textContent.includes('步行回楼内')")
    capture("garden")
    click("#device")
    page.wait_for_function("""document.querySelector('#here').innerText.includes('1F')
        && document.querySelector('#here').dataset.site==='D'
        && !document.querySelector('#range').textContent.includes('前往')""")
    open_map()
    click("#viewpoints button[data-view=southwest]")
    device="document.querySelector('#device')"
    for index,label in enumerate(("收起伸缩门","展开伸缩门","收起伸缩门")):
        page.wait_for_function("!"+device+".hidden && "+device+".innerText.includes('"+label+"')")
        if index==2:
            break
        if label=="展开伸缩门":
            capture("southwest-open")
        click("#device")
    if phone:
        page.set_viewport_size({"width": 844, "height": 390})
        open_map()
        capture("landscape")
        click("#viewpoints button[data-view=wingG]")
        page.wait_for_function("document.querySelector('#here').dataset.site==='wingG'")
    assert not errors, errors
    context.close()
    print("Passed", "touch/landscape" if phone else "desktop", "zoom, bridge, pan, reset and teleport.", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8000/")
    parser.add_argument("--chromium", default=shutil.which("chromium"))
    parser.add_argument("--captures", type=Path, help="Optional output directory for map screenshots.")
    args = parser.parse_args()
    with sync_playwright() as runner:
        browser = runner.chromium.launch(executable_path=args.chromium, headless=True,
                                         args=["--enable-unsafe-swiftshader"])
        for touch in [False, True]:
            check(browser, args.url, touch, args.captures)
        browser.close()
