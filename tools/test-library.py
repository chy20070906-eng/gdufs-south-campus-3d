"""Check the library lobby, selected reading and loan loop in Chromium."""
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

    def choice(name):
        click('#reader button:text-is("'+name+'")')
        if page.is_visible("#reader"):
            assert page.eval_on_selector("#reader","n => n.scrollWidth <= n.clientWidth+1"),name
    def jump(name):
        operate("l","#floor-picker")
        row=search(name,1)
        assert row.get_attribute("data-site")=="library"
        if phone:row.tap()
        else:key("Enter")
        close_map()
    def close_reader():
        click("#reader form button")
        page.wait_for_selector("#reader",state="hidden")
    try:
        wait("document.querySelector('#here').dataset.site==='A' || document.querySelector('#loading').textContent.includes('失败')")
        assert not errors,errors
        jump("凤凰台")
        action("翻开书页")
        capture("library-foyer")
        jump("存包柜")
        action("打开示意柜门")
        operate("e","#interact")
        action("关上示意柜门")
        page.wait_for_timeout(610)
        capture("library-locker")
        operate("e","#interact")
        action("打开示意柜门")
        jump("总服务台")
        action("查看楼层索引")
        operate("e","#interact")
        choice("5F")
        assert "期刊阅览区" in page.inner_text("#reader-body")
        choice("3F")
        assert "研习舱" in page.inner_text("#reader-body")
        capture("library-index")
        choice("找一本书")
        assert page.locator("#reader .books button").count()==6
        capture("library-catalogue")
        click('#reader [data-book="1"]')
        choice("前往书架")
        action("进入中文借阅区")
        print("1F desk to 3F shelves",flush=True)
        operate("e","#interact")
        action("关闭房门")
        enter("libraryChinese1")
        action("挑选读本","#device")
        operate("q","#device")
        choice("拿起读本")
        carry=page.locator("#carry")
        assert carry.get_attribute("data-state")=="picked"
        close_reader()
        capture("library-held")
        operate("b","#carry")
        choice("去自助借书")
        action("体验自助借还")
        capture("library-pad")
        operate("e","#interact")
        choice("确认借出")
        assert carry.get_attribute("data-state")=="borrowed"
        choice("翻开读本")
        choice("下一页")
        assert "柱距" in page.inner_text("#reader-body")
        capture("library-reading")
        choice("上一页")
        close_reader()
        print("Picked up and borrowed a book, read both pages",flush=True)
        jump("四人研习舱")
        action("进入研习间")
        operate("e","#interact")
        action("关闭房门")
        enter("libraryResearch")
        operate("q","#device")
        action("关闭研习屏","#device")
        operate("r","#room-view")
        action("返回原位")
        operate("r","#room-view")
        capture("library-pod")
        operate("e","#interact")
        operate("b","#carry")
        choice("去自助还书")
        action("体验自助借还")
        operate("e","#interact")
        choice("归还读本")
        assert carry.get_attribute("data-state")=="empty"
        assert "已归还" in page.inner_text("#reader-note")
        close_reader()
        assert not carry.is_visible()
        assert not errors, errors
        if not url:assert not [u for u in requests if u.startswith("http")],requests[:3]
        print("Study pod, return, no active loan or browser errors",flush=True)
    except Exception:
        print(page.evaluate("['here','range','device','interact','hint','floor-count','floor-tip','reader-title','reader-note'].map(k=>document.getElementById(k).textContent)"))
        print(errors)
        capture("library-fail")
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
