"""Optional end-to-end test with Python Playwright and a WebGL 2 capable Chromium."""
import argparse
from pathlib import Path
import shutil
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
STOPS = [
    ("A", "查看黑板"), ("B", "查看黑板"), ("C", "查看黑板"), ("D", "查看黑板"),
    ("teaching", "查看黑板"), ("lab", "查看演示"), ("library", "翻开书页"),
    ("hall", "阅读海报"), ("art", "阅读展签"), ("b8", "阅读海报"),
]


def check(browser, url):
    errors, requests = [], []
    context = browser.new_context(viewport={"width": 740, "height": 484}, offline=not url)
    page = context.new_page()
    page.set_default_timeout(120_000)
    page.on("pageerror", lambda error: errors.append(str(error)[:500]))
    page.on("request", lambda req: requests.append(req.url[:160]))
    if url:
        page.goto(url)
    else:
        # Load the exact single-document build into an empty offline context.
        with ZipFile(ROOT / "downloads/campus-walk.zip") as archive:
            page.set_content(archive.read("campus-walk.html").decode("utf-8"))
    page.wait_for_selector("#loading", state="hidden")
    page.wait_for_selector("main.walking #places")
    assert page.locator("#here").get_attribute("data-site") == "B"
    assert page.locator("#stops button").count() == len(STOPS) + 1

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
    outside = "document.querySelector('#range').textContent.includes('距示意入口')"
    for index, (name, label) in enumerate(STOPS):
        page.click("#places")
        page.locator("#stops button").nth(index).click()
        page.wait_for_function("document.querySelector('#here').dataset.site === '"+name+"' && "+outside)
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
    page.click("#expand")
    page.fill("input", "图书馆")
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
