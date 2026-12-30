"""Check E508, duplicate codes, exterior stairs and the touch joystick in Chromium."""
import argparse
import json
from pathlib import Path
import shutil
from zipfile import ZipFile

from playwright.sync_api import sync_playwright


ROOT=Path(__file__).resolve().parents[1]


def check(browser,url,phone,captures):
    ctx=browser.new_context(viewport={"width":390,"height":844} if phone else {"width":1040,"height":672},
                            is_mobile=phone,has_touch=phone,offline=not url)
    page=ctx.new_page()
    page.set_default_timeout(150_000)
    errors,requests=[],[]
    page.on("pageerror",lambda exc:errors.append(str(exc)[:290]))
    page.on("console",lambda m:errors.append(m.text[:200]) if m.type=="error" else None)
    page.on("request",lambda r:requests.append(r.url[:128]))
    if url:
        page.goto(url)
    else:
        with ZipFile(ROOT/"downloads/campus-walk.zip") as z:
            page.set_content(z.read("campus-walk.html").decode())

    wait=page.wait_for_function
    click=page.tap if phone else page.click
    key=page.keyboard.press
    def operate(shortcut,selector):
        if phone:
            click(selector)
        else:
            key(shortcut)
    def capture(name):
        if captures:
            captures.mkdir(exist_ok=True,parents=True)
            page.screenshot(path=captures/(("touch-" if phone else "pc-")+name+".png"))
    def action(text,selector="#interact"):
        target="document.querySelector("+json.dumps(selector)+")"
        wait(f"!{target}.hidden && {target}.textContent.includes("+json.dumps(text)+")")
    def search(q,count):
        page.fill("#floor-find",q)
        targets=page.locator("#floor-stops button[data-dest]")
        assert targets.count()==count,(q,page.inner_text("#floor-count"))
        return targets
    def close_map():
        page.wait_for_selector("#floors",state="hidden")
        assert not errors,errors
    def enter():
        if phone:
            # Touch the top of the actual on-screen stick, then release it.
            box=page.locator("#pad").bounding_box()
            finger={"x":box["x"]+.5*box["width"],"y":box["y"]+.5*box["height"]-31}
            session=ctx.new_cdp_session(page)
            session.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[finger]})
        else:
            page.keyboard.down("w")
        try:
            wait("document.querySelector('#here').dataset.room==='labE508' && !document.querySelector('#device').hidden")
        finally:
            if phone:
                session.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
                session.detach()
            else:
                page.keyboard.up("w")

    try:
        wait("document.querySelector('#here').dataset.site==='A' || document.querySelector('#loading').textContent.includes('失败')")
        assert not errors,errors
        assert page.get_attribute("#here","data-site")=="A",page.inner_text("#loading")
        operate("l","#floor-picker")
        targets=search("Ｅ２０４",2)
        assert targets.evaluate_all("xs=>xs.map(x=>x.dataset.site)")==["teaching","lab"]
        capture("e204")
        if not phone:
            key("ArrowDown")
            assert page.input_value("#floor-site")=="lab"
            key("ArrowUp")
            assert page.input_value("#floor-site")=="teaching"
        search("G209",1)
        links=page.locator("#floor-stops a").evaluate_all("xs=>xs.map(x=>x.href)")
        assert [p.split("/")[-1] for p in links]==["5549.htm","5689.htm"]
        search("Z999",0)
        assert page.is_visible("#floor-stops p")
        search("湖岸",2)
        assert float(page.get_attribute("#floor-diagram","data-zoom"))>=4
        click("#floor-full")
        assert page.get_attribute("#floor-diagram","data-zoom")=="1.00"
        click("#floor-plus")
        assert float(page.get_attribute("#floor-diagram","data-zoom"))>1
        click("#floor-stops [data-dest=labLake][data-floor='1']")
        close_map()
        action("沿外梯上至 2F")
        capture("lakeflight")
        operate("e","#interact")
        wait("document.querySelector('#here').dataset.level==='2'")
        action("沿外梯下至 1F")
        assert "临湖外廊" in page.inner_text("#range")
        capture("lakewalk")
        action("走入楼内","#device")
        operate("q","#device")
        wait("document.querySelector('#range').innerText.startsWith('前往')")
        wait("document.querySelector('#range').innerText.includes('室内示意')")
        assert page.get_attribute("#here","data-level")=="2"
        capture("entrance2")
        if not phone:
            operate("l","#floor-picker")
            search("外梯 2F",3)
            click("#floor-stops [data-dest=labEast]")
            close_map()
            action("沿外梯上至 3F")
            key("e")
            wait("document.querySelector('#here').dataset.level==='3'")
            action("沿外梯下至 2F")
            capture("uppergallery")
        print("Duplicate codes, source links, zoom and exterior landing OK",flush=True)
        operate("l","#floor-picker")
        row=search("绿幕",1)
        assert "260 ㎡" in row.inner_text() and "72 人" in row.inner_text()
        capture("studio-map")
        if phone:
            row.tap()
        else:
            key("Enter")
        close_map()
        action("进入E508")
        operate("e","#interact")
        action("关闭房门")
        enter()
        action("切入虚拟布景","#device")
        capture("green")
        operate("q","#device")
        action("切回绿幕","#device")
        for k in (1,2):
            operate("r","#room-view")
            wait(f"document.querySelector('#room-view').dataset.shot==='{k}'")
            action("返回原位")
            capture("studio-"+str(k))
        operate("e","#interact")
        wait("document.querySelector('#room-view').dataset.shot==='0'")
        operate("q","#device")
        action("切入虚拟布景","#device")
        assert page.get_attribute("#here","data-room")=="labE508"
        assert not errors,errors
        if not url:
            assert not requests,requests
        print("Room search, door, physical movement, virtual backdrop, camera and return OK",flush=True)
    except Exception:
        print(page.evaluate("['here','range','device','interact','hint','floor-count','floor-tip'].map(k=>document.getElementById(k).textContent)"))
        print(errors)
        capture("lab-fail")
        raise
    finally:
        ctx.close()


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url",help="Local server URL. Without it the offline ZIP is tested.")
    parser.add_argument("--phone",action="store_true")
    parser.add_argument("--captures",type=Path)
    parser.add_argument("--chromium",default=shutil.which("chromium"))
    args=parser.parse_args()
    with sync_playwright() as runner:
        browser=runner.chromium.launch(executable_path=args.chromium,headless=True,
            args=["--enable-unsafe-swiftshader","--use-angle=swiftshader"])
        check(browser,args.url,args.phone,args.captures)
        browser.close()
