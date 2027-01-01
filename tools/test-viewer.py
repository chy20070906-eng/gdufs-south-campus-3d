"""Optional end-to-end test with Python Playwright and a WebGL 2 capable Chromium."""
import argparse
from pathlib import Path
import shutil
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
STOPS = [
    ("A", "架空层"), ("B", "查看黑板"), ("C", "架空层"), ("D", "查看黑板"),
    ("teaching", "查看黑板"), ("lab", "查看演示"), ("library", "翻开书页"),
    ("hall", "阅读海报"), ("art", "阅读展签"), ("b8", "阅读海报"),
]


def check(browser, url):
    errors, requests = [], []
    context = browser.new_context(viewport={"width": 740, "height": 484}, offline=not url)
    page = context.new_page()
    page.set_default_timeout(120_000)
    page.on("pageerror", lambda error: errors.append(str(error)[:500]))
    page.on("console", lambda msg: errors.append(msg.text[:500]) if msg.type=="error" else None)
    page.on("request", lambda req: requests.append(req.url[:160]))
    if url:
        page.goto(url)
    else:
        # Load the exact single-document build into an empty offline context.
        with ZipFile(ROOT / "downloads/campus-walk.zip") as archive:
            page.set_content(archive.read("campus-walk.html").decode("utf-8"))
    page.wait_for_selector("#loading", state="hidden")
    page.wait_for_selector("main.walking #places")
    page.wait_for_function("document.querySelector('#here').dataset.site === 'A'")
    assert page.locator("#stops button").count() == len(STOPS) + 1

    # The map modal works over the current first-person view. Invalid clicks
    # must leave it open and must not move the player.
    page.keyboard.press("m")
    page.wait_for_selector("#travel[open]")
    assert page.locator("#atlas-labels button").count()==len(STOPS)+5
    assert page.locator("#viewpoints button").count()==12

    def click_map(x,y):
        rect=page.locator("#atlas").bounding_box()
        page.mouse.click(rect["x"]+(x+278)*rect["width"]/646,
                         rect["y"]+(397-y)*rect["height"]/646)

    click_map(100,30)
    page.wait_for_selector("#travel-status.invalid")
    assert page.locator("#here").get_attribute("data-site")=="A"
    click_map(112,25)
    page.wait_for_function("document.querySelector('#range').innerText.includes('F 座侧桥')")
    page.click("#mini")
    page.click("#viewpoints [data-view=plaza]")
    page.wait_for_function("document.querySelector('#here').dataset.site === 'plaza'")
    page.click("#mini")
    page.click("#atlas-labels [data-site=library]")
    page.wait_for_function("document.querySelector('#here').dataset.site === 'library'")
    page.keyboard.press("m")
    page.wait_for_selector("#travel[open]")
    click_map(0,200)
    page.wait_for_selector("#travel",state="hidden")
    assert '所选地点' in page.inner_text("#arrived")
    page.keyboard.press("m")
    page.wait_for_selector("#travel[open]")
    page.keyboard.press("Escape")
    page.wait_for_selector("#travel",state="hidden")
    assert not errors,errors
    print("Map teleport, invalid water, bridge, viewpoint, building, ground and cancel OK",flush=True)

    def forward_until(condition):
        page.keyboard.down("Shift")
        page.keyboard.down("w")
        try:
            page.wait_for_function(condition)
        finally:
            page.keyboard.up("w")
            page.keyboard.up("Shift")

    action = "(!document.querySelector('#interact').hidden && " \
             "document.querySelector('#interact').textContent.includes('{}'))"
    for side in "EFG":
        page.click("#mini")
        page.click("#atlas-labels [data-site=arcade"+side+"]")
        page.wait_for_function("document.querySelector('#here').dataset.site==='arcade"+side+"'")
        forward_until(action.format("座说明"))
        page.keyboard.press("e")
        page.wait_for_selector("#reading[open]")
        assert side+" 座" in page.inner_text("#reading h2")
        page.keyboard.press("Escape")
        page.wait_for_selector("#reading",state="hidden")
        forward_until("document.querySelector('#here').dataset.site==='garden-"+side+"'")
        assert side+" 座内院" in page.inner_text("#here")
        assert "距首层" in page.inner_text("#range")
        assert "步行回楼内" in page.inner_text("#device")
        page.keyboard.press("f")
        forward_until("document.querySelector('#range').textContent.includes('距示意通道')")
        print(side, "covered walk and courtyard round trip OK", flush=True)

    page.click("#mini")
    page.click("#atlas-labels [data-site=park]")
    page.wait_for_function("document.querySelector('#here').dataset.site==='park'")
    forward_until(action.format("坐上秋千"))
    page.keyboard.press("e")
    page.wait_for_function(action.format("起身"))
    page.keyboard.press("e")
    page.wait_for_function(action.format("坐上秋千"))
    page.keyboard.press("e")
    page.wait_for_function(action.format("起身"))
    print("G garden swing OK",flush=True)
    outside = "document.querySelector('#range').textContent.includes('距示意入口')"
    for index, (name, label) in enumerate(STOPS):
        page.click("#places")
        page.locator("#stops button").nth(index).click()
        page.wait_for_function("document.querySelector('#here').dataset.site === '"+name+"' && "+outside)
        if label=="架空层":
            forward_until("document.querySelector('#range').innerText.includes('架空层')")
            assert '玻璃门' not in page.inner_text("#interact")
            forward_until("!document.querySelector('#here').innerText.startsWith('1F')")
            print(name, "open pilotis crossed",flush=True)
            continue
        forward_until(action.format("打开玻璃门"))
        page.keyboard.press("e")
        page.wait_for_function(action.format("关闭玻璃门") +
                               " || document.querySelector('#hint').textContent.includes('可以通行')")
        forward_until(action.format(label))
        assert "首层示意" in page.inner_text("#range")
        page.keyboard.press("e")
        page.wait_for_selector("#reading[open]")
        assert page.inner_text("#reading h2") and page.inner_text("#reading p")
        page.keyboard.press("Escape")
        page.wait_for_selector("#reading", state="hidden")
        page.keyboard.press("f")
        forward_until(outside)
        assert not errors, errors
        print(name, label, "OK", flush=True)

    page.click("#oblique")
    page.wait_for_selector('#oblique[aria-pressed="true"]')
    page.wait_for_selector('#pins .pin:visible')
    assert page.get_attribute("#walk","aria-pressed")=="false"
    assert page.eval_on_selector_all("#pins button:visible", """pins => {
      const rects=pins.map(pin=>pin.getBoundingClientRect());
      return rects.every((a,i)=>rects.slice(i+1).every(b=>
        a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top));
    }"""), "Overlapping map labels"
    page.click("#expand")
    for alias in ("博学楼B座","博学楼F座","崇实楼","凤鸣会堂","德馨楼","语心报告厅"):
        page.fill("aside input",alias)
        assert page.locator("#list button:visible").count()==1, alias
    page.fill("aside input", "图书馆")
    page.click("#list button:visible")
    page.click("#walk-here")
    page.wait_for_function("document.querySelector('#here').dataset.site === 'library'")
    assert not errors, errors
    if not url:
        assert not requests, requests
    context.close()
    print("All entrances, indoor actions, exits and overview-to-walk passed.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", help="Local viewer URL. Omit for the offline ZIP.")
    parser.add_argument("--chromium", default=shutil.which("chromium"))
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.chromium, headless=True,
                                             args=["--enable-unsafe-swiftshader"])
        check(browser, args.url)
        browser.close()
