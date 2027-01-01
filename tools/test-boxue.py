"""Exercise A–D room numbers, aliases, mobile entry and on-screen devices."""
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
    def enter(room):
        if phone:
            # Touch the top of the actual on-screen stick, then release it.
            box=page.locator("#pad").bounding_box()
            finger={"x":box["x"]+.5*box["width"],"y":box["y"]+.5*box["height"]-31}
            session=ctx.new_cdp_session(page)
            session.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[finger]})
        else:
            page.keyboard.down("w")
        try:
            wait("document.querySelector('#here').dataset.room==='"+room+"' && !document.querySelector('#device').hidden")
        finally:
            if phone:
                session.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
                session.detach()
            else:
                page.keyboard.up("w")

    def photo(name):
        if captures and not phone:
            with page.expect_download() as item:
                key("p")
            dl=item.value
            assert dl.suggested_filename.endswith(".png")
            assert Path(dl.path()).read_bytes()[:8]==b"\x89PNG\r\n\x1a\n"
            dl.save_as(captures/("west-"+name+".png"))

    def view(number):
        operate("r","#room-view")
        wait("document.querySelector('#room-view').dataset.shot==="+json.dumps(str(number)))
        action("返回原位")

    def visit(query,room,code,initial,powered,other=False):
        operate("l","#floor-picker")
        if code=="C201":
            duplicates=search("C201",2)
            assert "报告厅" in duplicates.first.inner_text()
            assert "实验" in duplicates.last.inner_text() or "崇实" in duplicates.last.inner_text()
        if code=="D102":
            assert search("国际组织会议室",1).get_attribute("data-dest")==room
        row=search(query,1)
        assert row.get_attribute("data-site")==("teaching" if room.startswith("teaching") else code[0])
        assert row.get_attribute("data-floor")==code[1]
        assert row.get_attribute("data-dest")==room
        if code=="B109":
            assert "活动记录" in row.inner_text()
        if other:
            assert page.locator('#floor-stops a').count()==2
        if phone:
            row.tap()
        else:
            key("Enter")
        close_map()
        action("进入")
        operate("e","#interact")
        action("关闭房门")
        enter(room)
        assert code in page.inner_text("#here")
        action(initial,"#device")
        operate("q","#device")
        action(powered,"#device")
        view(1)
        capture("west-"+code)
        photo(code)
        if code in ("D102","C201"):
            view(2)
            photo(code+"-aisle")
        operate("q","#device")
        action(initial,"#device")
        operate("e","#interact")
        wait("document.querySelector('#room-view').dataset.shot==='0'")
        assert not errors,errors
        print(code,"room entry, projections and return OK",flush=True)

    try:
        wait("document.querySelector('#here').dataset.site==='A'")
        visit("C201 报告厅","CR0","C201","开始讲座","结束讲座",True)
        visit("国际组织实验室","DR3","D102","开始圆桌会议","结束圆桌会议",True)
        visit("博学楼 B403","BR1","B403","点亮会议屏","关闭会议屏",True)
        visit("母婴室","CR3","C103","点亮台灯","关闭台灯")
        if not phone:
            visit("博学楼 B208","BR0","B208","打开投影","关闭投影",True)
            visit("博学楼 E305","teachingE305","E305","开启授课预览","结束授课预览",True)
            visit("博学楼 B306","BR1","B306","打开投影","关闭投影")
            visit("D312 课室","DR0","D312","点亮教学屏","关闭教学屏",True)
            visit("博学楼 D506","DR2","D506","点亮会议屏","关闭会议屏",True)
            visit("手绘活动","BR3","B109","挂上手绘样稿","取下手绘样稿")
        assert not errors,errors
        if not url:
            assert not [r for r in requests if not r.startswith("blob:")],requests
        print("Boxue rooms and shared room numbers OK",flush=True)
    except Exception:
        print(page.evaluate("['here','range','device','interact','hint','floor-count','floor-tip'].map(k=>document.getElementById(k).textContent)"))
        print(errors)
        capture("boxue-fail")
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
