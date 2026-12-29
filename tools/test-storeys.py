"""Exercise the real floor picker, guided movement and working room devices."""
import argparse
import json
from pathlib import Path
import shutil
import struct
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]


def check(browser,url,phone,shots):
    context=browser.new_context(
        viewport={"width":390,"height":844} if phone else {"width":790,"height":525},
        device_scale_factor=1, is_mobile=phone, has_touch=phone, offline=not url)
    errors,requests=[],[]
    page=context.new_page()
    page.set_default_timeout(130_000)
    page.on("pageerror",lambda e:errors.append(str(e)[:300]))
    page.on("console",lambda e:errors.append(e.text[:300]) if e.type=="error" else None)
    page.on("request",lambda r:requests.append(r.url[:66]))
    if url:
        page.goto(url)
    else:
        with ZipFile(ROOT/"downloads/campus-walk.zip") as z:
            page.set_content(z.read("campus-walk.html").decode())
    wait=page.wait_for_function
    click=page.tap if phone else page.click
    wait("document.querySelector('#here').dataset.site==='A'")
    assert not errors,errors

    def capture(label):
        if shots:
            shots.mkdir(exist_ok=True,parents=True)
            page.screenshot(path=shots/(("phone-" if phone else "desk-")+label+".png"))

    def select(site,level,key,walking=False):
        click("#floor-picker")
        page.select_option("#floor-site",site)
        click(f'#floor-tabs [data-level="{level}"]')
        if walking:
            click('#walk-floor')
            capture("route")
        click(f'#floor-stops [data-dest="{key}"]')
        page.wait_for_selector("#floors",state="hidden")
        if walking:
            wait("document.querySelector('#range').innerText.startsWith('前往')")
            capture("travelling")
            wait("!document.querySelector('#range').innerText.startsWith('前往')")
        wait(f"document.querySelector('#here').dataset.level==='{level}'")
        wait("document.querySelector('#here').dataset.site==="+json.dumps(site))
        print(key,level,page.inner_text("#here"),flush=True)
        assert not errors,errors

    def action(text):
        wait("!document.querySelector('#interact').hidden && document.querySelector('#interact').textContent.includes("+json.dumps(text)+")")

    def advance(until):
        page.keyboard.down("w")
        try:
            wait(until)
        finally:
            page.keyboard.up("w")

    def use():
        if phone:
            click("#interact")
        else:
            page.keyboard.press("e")

    try:
        select("A",1,"A0")
        action("沿楼梯上至")
        capture("landing")
        if phone:
            use()
            wait("document.querySelector('#here').dataset.level==='2'")
        else:
            select("A",2,"AR3",True)
            action("进入")
            capture("roomdoor")
            use()
            action("关闭房门")
            advance("document.querySelector('#here').dataset.room==='AR3' && !document.querySelector('#device').hidden")
            assert '普通教室' in page.inner_text("#here")
            page.keyboard.press("q")
            wait("document.querySelector('#device').textContent.includes('关闭投影')")
            capture("class")
            page.keyboard.press("q")
        select("C",1,"CL0")
        action("乘坐")
        use()
        click('#car-keys [data-level="5"]')
        wait("document.querySelector('#here').dataset.level==='5'")
        assert page.locator('#here').get_attribute("data-site")=="C"
        capture("lift")
        if not phone:
            select("teaching",1,"teachingL0")
            action("F 座客梯")
            use()
            click('#car-keys [data-level="3"]')
            wait("document.querySelector('#here').dataset.level==='3'")
            click("#floor-picker")
            assert page.locator("#floor-stops a[title*='G307']").get_attribute("href").endswith("/1049/7313.htm")
            page.keyboard.press("Escape")
        select("library",6,"libraryL1")
        action("乘坐")
        capture("library")
        for site in ("hall","b8"):
            select(site,1,site+"Seats")
            action("坐到观众席")
            click("#device")
            wait("document.querySelector('#device').textContent.includes('还原舞台')")
            use()
            action("起身")
            capture(site+"-seat")
            use()
            select(site,1,site+"Stage")
            capture(site+"-stage")
        click("#mini")
        click("#viewpoints [data-view=copy]")
        wait("document.querySelector('#here').dataset.site==='copy'")
        advance("!document.querySelector('#interact').hidden && document.querySelector('#interact').innerText.includes('纪念地图')")
        use()
        page.wait_for_selector("#keepsake[open]")
        wait("document.querySelector('#keepsake img').naturalWidth===1632")
        assert page.get_attribute("#save-map","href").startswith("data:image/png;base64,")
        capture("shop")
        click('#keepsake button')
        click("#mini")
        click("#walk-map")
        click("#viewpoints [data-view=southwest]")
        action("停止步行")
        use()
        wait("!document.querySelector('#range').innerText.startsWith('前往')")
        click("#mini")
        click("#atlas-labels [data-site=cycling]")
        action("模拟骑行")
        capture("parked")
        use()
        action("下车")
        advance("parseFloat(document.querySelector('#range').textContent.split('·')[1])>6")
        capture("cycling")
        use()
        wait("!document.querySelector('#range').innerText.includes('km/h')")
        for label in ("傍晚","夜间","晴天"):
            click("#time-light")
            # Inspect the persistent state instead of a transient toast. A
            # software renderer can take a few seconds to redraw at night.
            wait("document.querySelector('#time-light').dataset.period==="+json.dumps(label))
        click("#instructions")
        click("#sound")
        assert page.get_attribute("#sound","aria-pressed")=="true"
        click("#sound")
        assert page.get_attribute("#sound","aria-pressed")=="false"
        click("#compose")
        page.wait_for_selector("body.clear-view")
        assert not page.is_visible("header") and not page.is_visible("#mini")
        with page.expect_download() as download:
            if phone:
                click("#photo")
            else:
                page.keyboard.press("p")
        png=download.value.path().read_bytes()
        assert png[:8]==b"\x89PNG\r\n\x1a\n"
        width,height=struct.unpack_from(">II",png,16)
        assert width>=700 and height>=480 and len(png)>38000
        if phone:
            click("#restore-view")
        else:
            page.keyboard.press("h")
        page.wait_for_selector("header")
        print("Sound and camera OK",width,height,flush=True)
        assert not errors,errors
        if not url:
            assert not requests,requests
        print("Floor/stairs, lift, two venues, souvenir, route, cycling, lighting OK",flush=True)
    except Exception:
        print(page.evaluate("['here','range','hint','device','interact','floor-tip','travel-status'].map(id=>document.getElementById(id).textContent)"))
        print(errors)
        capture("failure")
        raise
    finally:
        context.close()


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url",help="Local server URL. Without it the offline ZIP is tested.")
    parser.add_argument("--phone",action="store_true")
    parser.add_argument("--captures",type=Path)
    parser.add_argument("--chromium",default=shutil.which("chromium"))
    args=parser.parse_args()
    with sync_playwright() as runner:
        b=runner.chromium.launch(executable_path=args.chromium,headless=True,
            args=["--enable-unsafe-swiftshader","--use-angle=swiftshader"])
        check(b,args.url,args.phone,args.captures)
        b.close()
