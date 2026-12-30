"""Check art workshops, exhibition and portable GLB exports in Chromium."""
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

    try:
        def go(name,room,first):
            operate("l","#floor-picker")
            row=search(name,1)
            assert row.get_attribute("data-site")=="art"
            if room in ("Clay","Leather"):
                assert "楼层推定" in row.inner_text()
            if phone:
                row.tap()
            else:
                key("Enter")
            close_map()
            action("进入")
            operate("e","#interact")
            action("关闭房门")
            enter("art"+room)
            action(first,"#device")
            assert not errors,errors

        def exported(mode):
            with page.expect_download() as event:
                click("#craft-export")
            dl=event.value
            assert dl.suggested_filename.endswith(".glb")
            if captures:
                dl.save_as(captures/(("touch-" if phone else "pc-")+mode+".glb"))
            buf=Path(dl.path()).read_bytes()
            assert buf[:4]==b"glTF" and int.from_bytes(buf[8:12],"little")==len(buf)
            end=20+int.from_bytes(buf[12:16],"little")
            doc=json.loads(buf[20:end])
            assert doc["buffers"][0]["byteLength"]+end+8==len(buf)
            assert doc["images"][0]["mimeType"]=="image/png"
            info=doc["nodes"][0]["extras"]
            assert info["kind"]==mode and info["tint"]==1,info
            if mode=="leather":
                assert len(info["stamps"])==1
            else:
                assert info["shape"][-1]==.297,info
            print(mode,len(buf),"bytes. Material, GLB and settings OK",flush=True)

        wait("document.querySelector('#here').dataset.site==='A' || document.querySelector('#loading').textContent.includes('失败')")
        assert not errors,errors
        operate("l","#floor-picker")
        rows=search("B307",2)
        assert set(rows.evaluate_all("xs=>xs.map(x=>x.dataset.site)"))=={"lab","art"}
        capture("art-search")
        click("#floors form button")
        close_map()
        for mode,name,room,action_name,second in [
            ("clay","拉坯","Clay","动手拉坯","继续拉坯"),
            ("leather","皮雕","Leather","制作皮雕","修改皮雕"),
        ]:
            go(name,room,action_name)
            operate("q","#device")
            page.wait_for_selector("#craft[open]")
            click("#craft-colors button:nth-child(2)")
            if mode=="clay":
                click("#craft-shape button:nth-child(3)")
                h=page.locator("#craft-shape input").last
                h.fill("297")
                assert "29.7" in h.locator("xpath=..").inner_text()
            else:
                click('#craft-shape button:text("清空")')
                click('#craft-shape button:text("双叶")')
                click("#craft-canvas")
                assert "1 / 32" in page.inner_text("#craft-info"),page.inner_text("#craft-info")
                click('#craft-shape button:text("落印")')
                click('#craft-shape button:text("撤销一枚")')
            page.wait_for_timeout(350)
            capture(mode+"-work")
            assert not errors,errors
            exported(mode)
            click("#craft-save")
            page.wait_for_selector("#craft",state="hidden")
            action(second,"#device")
            operate("r","#room-view")
            wait("document.querySelector('#room-view').dataset.shot==='1'")
            capture(mode+"-table")
            operate("q","#device")
            page.wait_for_selector("#craft[open]")
            assert page.get_attribute("#craft-colors button:nth-child(2)","aria-pressed")=="true"
            click("#craft-reset")
            click("#craft form button")
            page.wait_for_selector("#craft",state="hidden")
            operate("e","#interact")
            assert not errors,errors
        go("一楼展厅","Exhibition","切换展画")
        operate("r","#room-view")
        wait("document.querySelector('#room-view').dataset.shot==='1'")
        capture("showcase")
        assert not errors,errors
        if not url:
            assert not [r for r in requests if not r.startswith("blob:")],requests
        print("Art building, overlapping identifiers, craft dialogs, saved works and exhibition OK",flush=True)
    except Exception:
        print(page.evaluate("['here','range','device','interact','hint','floor-count','floor-tip'].map(k=>document.getElementById(k).textContent)"))
        print(errors)
        capture("art-fail")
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
