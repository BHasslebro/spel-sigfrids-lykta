"""Run from the repository root with Python and Playwright installed."""
import json
import shutil
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def menu_music(page, url):
    page.goto(url)
    theme = page.locator("#theme")
    if theme.evaluate("a=>a.paused"):
        page.click("#music")
    page.wait_for_function("document.querySelector('#theme').currentTime > .1")
    assert theme.evaluate("a=>a.loop && a.duration>108 && a.duration<109")
    page.click("#music")
    page.click("[data-open=help]")
    assert theme.evaluate("a=>a.paused")
    page.keyboard.press("Escape")
    page.click("#music")
    page.click("#audio")
    assert theme.evaluate("a=>a.paused")
    page.reload()
    assert theme.evaluate("a=>a.paused")
    page.click("#audio")
    page.wait_for_function("document.querySelector('#theme').currentTime > .1")
    page.click("#start")
    page.wait_for_url("**/1959.html")
    assert page.locator("#theme").count() == 0
    assert page.locator("#film audio").get_attribute("src").startswith("assets/intro.mp3")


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


def fixed_clock(page, *, live_time=False):
    # Step the simulation deterministically without redrawing thousands of frames.
    if not live_time:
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
                    window.renderedScene=scene;
                    window.renderedCamera=camera;
                    camera.updateMatrixWorld();
                };
            }
        };
        """))


def investigation(page, url):
    fixed_clock(page)
    page.add_init_script("localStorage.setItem('lykta-ljud','false')")
    page.goto(url + "1959.html")

    page.wait_for_function("!!window.sigfrid1959?.IT.elsa.obj.userData.poseModel", polling=50)
    assert page.evaluate("""() => {
        const actor=sigfrid1959.IT.elsa.obj;
        const skin=actor.getObjectByProperty('isSkinnedMesh',true);
        return skin.userData.it==='elsa' && skin.material.map.image.width===2048
            && !actor.userData.body.parent;
    }""")

    assert page.evaluate("""() => {
        const actor=sigfrid1959.player;
        const skin=actor.getObjectByProperty('isSkinnedMesh',true);
        const grip=actor.getObjectByName('Lyktgrepp');
        return skin && !skin.userData.it && !actor.userData.body.parent
            && grip.parent.name.endsWith('RightHand') && !grip.children[0].visible;
    }""")

    def resume():
        page.evaluate("""window.g=sigfrid1959; window.time=performance.now();
            window.tick=()=>nextFrame(time+=50);tick()""")

    def clip(name):
        assert page.eval_on_selector("#lineVoice", "(a,k)=>a.src.endsWith('/'+k+'.mp3')", name)
        assert page.evaluate("k=>document.querySelector('#txt').innerText.includes(repliker[k].text)", name)

    def advance(times=1):
        for _ in range(times):
            page.tap("#opts .main")

    def guide():
        page.evaluate("tick()")
        page.tap("#tracker")
        page.tap("#jobHelp")
        page.tap("#jobHelp")
        page.evaluate("tick()")
        page.tap("#walk")
        page.evaluate("""for(let i=0;i<900&&document.querySelector('#dlg').hidden&&
            !document.querySelector('#investigate').open;i++)tick();tick()""")

    def finish_sign(found_keys):
        clip("tyke-whisper" if found_keys else "tyke-school")
        advance()
        clip("tyke-hem")
        advance(2)
        assert page.evaluate("g.S.st===7 && g.S.reply && !g.scene.getObjectByName('Minnestavlan').visible")
        page.reload()
        resume()
        assert "arkitekten" in page.locator("#goal").inner_text()
        page.tap("#inventory")
        page.tap("#past summary")
        assert "Skolklockan" in page.locator("#pastEvents").inner_text()
        assert ("Hålet i fickan" in page.locator("#pastEvents").inner_text()) == found_keys
        page.keyboard.press("Escape")
        guide()
        assert "arkitekten" in page.locator("#who").inner_text().lower()
        clip("arch-svar")
        advance(4)
        clip("arch-tyst" if found_keys else "arch-elever")
        assert page.evaluate("g.S.st===7 && g.S.dusk")
        page.get_by_text("Se skylten nästa morgon", exact=True).tap()
        assert page.evaluate("!g.S.dusk")
        page.evaluate("tick()")
        assert page.locator("#dlg.morning").is_visible()
        assert page.evaluate("g.scene.getObjectByName('Minnestavlan').visible")
        advance()
        assert "Fyra toner" in page.inner_text("#txt")
        assert page.eval_on_selector("#lineVoice", "a=>a.src.endsWith('/gunnars-vissling.mp3')")
        advance()
        assert page.eval_on_selector("#lineVoice", "a=>a.paused")

    def identify():
        page.tap('[data-answer="keeper"]')
        assert page.evaluate("!g.S.inquiry.proof")
        page.tap('[data-answer="elsa"]')
        assert page.evaluate("g.S.inquiry.proof.length===2 && !g.S.inquiry.choice")
        page.tap("#caseBack")

    resume()
    for seconds, shot in [(6, "water"), (9.28, "worker"), (10, "worker"), (10.54, "worker"), (15, "towers"), (24, "wall"),
                          (31, "stone"), (37, "lantern"), (42, "title"), (48, "light"),
                          (50, "bell"), (51, "bell"), (52, "listen"), (54, "listen"),
                          (55, "ring"), (55.5, "ring"), (58, "startle"),
                          (59.99, "drop"), (60, "fall"), (61, "fall"), (62.5, "fall"),
                          (63, "accuse"), (63.45, "accuse"), (65.8, "accuse"), (67, "accuse"), (69.4, "deny"), (72, "deny"), (75, "question"),
                          (78.5, "wonder"), (80.5, "wonder"), (81.1, "call"), (82, "call"), (82.5, "call"), (83.4, "call")]:
        page.evaluate("t=>nextFrame(time+t*1000)", seconds)
        assert page.locator("#film").get_attribute("data-shot") == shot
        if shot == "worker":
            # Measure from the blade tip to the actual rendered plaster, not the brick behind it.
            assert page.evaluate("""() => {
                const tool=g.IT.murare.obj.userData.slev;
                const tip=tool.localToWorld(new THREE.Vector3(0,-.071,.317));
                const ray=new THREE.Raycaster(tip,new THREE.Vector3(0,0,-1),0,.005);
                const layers=[];
                g.scene.traverse(o=>{if(o.isMesh&&o.material.name==='bruk')layers.push(o)});
                return ray.intersectObjects(layers,false).length>0;
            }""")
        if seconds in (63.45, 65.8, 69.4):
            arch, keeper = page.evaluate("""() => {
                const plans=g.IT.arch.obj.getObjectByName('Ritningsrulle');
                if(!plans?.parent.name.endsWith('RightHand')) throw Error('Ritningsrulle');
                return ['arch','vakt'].map(role=>{
                    const actor=g.IT[role].obj,skin=actor.getObjectByProperty('isSkinnedMesh',true);
                    if(actor.userData.body.parent || skin.userData.it!==role) throw Error(role);
                    return skin.morphTargetInfluences[0];
                });
            }""")
            assert (arch > .2) == (seconds == 63.45)
            assert (keeper > .2) == (seconds == 69.4)
        if seconds == 80.5:
            assert page.evaluate("""['arch','vakt'].every(k=>
                g.IT[k].obj.userData.rig.head.rotation.x < -.3)""")
        if shot == "call":
            assert page.evaluate("!g.IT.flame.obj.visible")
            assert "Hallå! Du i rött! Vänta!" in page.inner_text("#film p")
            frame = page.eval_on_selector("#film", "el=>Number(getComputedStyle(el).getPropertyValue('--frame'))")
            assert frame == 1 if seconds <= 82.5 else 0 < frame < 1
            x, turn, head = page.evaluate("""() => {
                const e=g.IT.elsa.obj;
                return [e.position.x, e.rotation.y, e.userData.rig.head.rotation.y]
            }""")
            if seconds == 81.1:
                approach = x
            elif seconds == 82:
                assert page.evaluate("""g.IT.elsa.obj.getObjectByProperty('isSkinnedMesh',true)
                    .morphTargetInfluences[2] > .8""")
                stopped = x
                assert stopped < approach and turn < -2.9 and head < -.7
            elif seconds == 82.5:
                assert x == stopped
            else:
                assert x < stopped and turn > -1.6 and abs(head) < .1
        if seconds == 51:
            assert "Hm?" in page.inner_text("#film p")
            assert page.evaluate("""g.IT.murare.obj.rotation.y>1.6 &&
                g.IT.murare.obj.rotation.y<Math.PI && renderedCamera.position.y<14""")
        if seconds == 54:
            assert page.evaluate("""g.IT.murare.obj.rotation.y===0 &&
                g.IT.murare.obj.userData.rig.head.rotation.x<-.3 && renderedCamera.position.z<12.5""")
        if seconds == 55:
            page.evaluate("window.bellLight=g.scene.getObjectByName('Lyktans sken')")
            assert page.evaluate("bellLight.intensity===1.8")
        if seconds == 55.5:
            assert page.evaluate("bellLight.intensity>4")
        if seconds == 58:
            assert page.evaluate("bellLight.intensity===1.8")
            assert "all sin dar" in page.inner_text("#film p")
        subtitles = {67: "Varför ringde du", 72: "Kläppen", 75: "Hur kan det", 78.5: "Det undrar jag också."}
        if seconds in subtitles:
            assert subtitles[seconds] in page.inner_text("#film p")
        if seconds == 80.5:
            assert page.locator("#film p").is_hidden()
        if seconds == 59.99:
            page.evaluate("""window.heldTool=g.IT.murare.obj.userData.slev;
              window.fallenTool=g.scene.getObjectByName('Tappad murslev');
              window.grip=heldTool.getWorldPosition(new THREE.Vector3())""")
            assert page.evaluate("heldTool.visible && !fallenTool.visible")
            assert page.evaluate("""heldTool.parent.parent.name.endsWith("LeftHand") &&
                g.IT.murare.obj.getObjectByProperty("isSkinnedMesh",true).userData.it==="murare" &&
                heldTool.getWorldScale(new THREE.Vector3()).distanceTo(new THREE.Vector3(1,1,1))<.001""")
        if seconds == 60:
            assert page.evaluate("""!heldTool.visible && fallenTool.visible &&
                fallenTool.position.distanceTo(grip)<.01""")
        if seconds == 62.5:
            assert page.evaluate("""Math.abs(new THREE.Box3().setFromObject(fallenTool).min.y)<.001""")
        if seconds == 61:
            assert page.evaluate("fallenTool.position.y>7 && fallenTool.position.y<9")
            assert "Se upp där nere!" in page.inner_text("#film p")
    page.evaluate("time+=84100;tick();tick()")
    assert page.locator("#film").is_hidden()
    assert page.evaluate("g.IT.vakt.obj.position.z===-21")
    assert page.evaluate("g.IT.flame.obj.visible")
    assert "Hon hörde mig" in page.inner_text("#whisper")
    assert page.evaluate("g.IT.elsa.reach[0]===g.IT.elsa.obj.position.x")
    assert x-2 < page.evaluate("g.IT.elsa.obj.position.x") < x
    page.tap("#tracker")
    page.tap("#mapCase")
    page.tap("#mapTrack")
    for item in ["bell", "ledger"]:
        guide()
        if item == "ledger":
            assert page.evaluate("!g.IT.ledger && !g.IT.bell.obj.visible && !g.IT.bell.show()")
            assert "Handklocka" in page.text_content("#inv")
            assert "Vaktmästaren" in page.inner_text("#who")
            page.get_by_text("Vem har lånat K 17?", exact=True).tap()
            assert "anteckningsbok" in page.inner_text("#caseCaption")
        else:
            assert "gräset" in page.inner_text("#caseCaption")
        assert page.locator("#readMark").is_disabled()
        if item == "bell":
            box = page.locator("#specimen").bounding_box()
            page.mouse.move(box["x"]+box["width"]*.18, box["y"]+box["height"]*.5)
            page.mouse.down()
            page.mouse.move(box["x"]+box["width"]*.8, box["y"]+box["height"]*.5)
            page.mouse.up()
        else:
            page.set_viewport_size({"width": 844, "height": 390})
            page.tap("#flipMark")
        page.evaluate("tick()")
        assert "K 17" in page.locator("#caseCaption").inner_text()
        if item == "bell":
            page.evaluate("document.querySelector('#audio').click()")
        page.tap("#readMark")
        assert page.evaluate("id=>g.S.inquiry[id]===true", item)
        thought = page.inner_text("#caseThought")
        if item == "bell":
            assert "numren" in thought
            page.wait_for_function("document.querySelector('#thoughtVoice').currentTime > .05", polling=50)
            page.evaluate("document.querySelector('#audio').click()")
        else:
            assert "ett namn" in thought
        assert page.eval_on_selector("#thoughtVoice", "a=>a.paused")
        page.tap("#caseBack")
        page.reload()
        resume()
    page.tap("#inventory")
    page.tap("#journalCase")
    assert page.locator("#caseThought").is_hidden()
    page.tap("[data-note=ledger]")
    page.tap("[data-note=bell]")
    identify()
    guide()
    assert "K 17" in page.locator("#txt").inner_text()
    page.evaluate("document.querySelector('#audio').click()")
    def playing(clip):
        page.wait_for_function("""clip=>{
            const a=document.querySelector('#lineVoice');
            return a.currentSrc.endsWith('/'+clip+'.mp3') && !a.paused && a.currentTime>.05
        }""", arg=clip, polling=50)
    playing("elsa-kort")
    advance()
    playing("elsa-elev")
    page.tap("#speechBack")
    playing("elsa-kort")
    page.evaluate("document.querySelector('#audio').click()")
    assert page.eval_on_selector("#lineVoice", "a=>a.paused")
    advance(4)
    clip("elsa-klass")
    advance()
    clip("elsa-koren")
    advance()
    assert "Handklocka" not in page.text_content("#inv")
    assert page.evaluate("g.S.st===4 && g.S.inquiry.choice==='class' && g.S.focused==='main'")
    guide()
    advance()
    assert page.locator("#threshold").is_visible()
    page.tap("#skipDoor")
    assert page.evaluate("g.inSak && g.S.inv.filter(k=>k==='skey').length===1")
    page.evaluate("g.exitSak();g.S.st=7;g.act('lantern')")
    advance(2)
    clip("tyke-lofte")
    page.evaluate("document.querySelector('#audio').click()")
    playing("tyke-lofte")
    page.tap("#speechBack")
    assert page.eval_on_selector("#lineVoice", "a=>a.paused")
    advance()
    playing("tyke-lofte")
    page.evaluate("document.querySelector('#audio').click()")
    page.get_by_text("Berätta om skolbarnen", exact=True).tap()
    finish_sign(found_keys=False)
    assert page.evaluate("g.S.reply==='school' && g.S.st===8")
    page.evaluate("tick()")
    assert page.evaluate("""() => {
        const grip=g.player.getObjectByName('Lyktgrepp'), lamp=grip.children[0];
        const offset=lamp.getWorldPosition(new THREE.Vector3()).sub(grip.getWorldPosition(new THREE.Vector3()));
        return lamp.visible && offset.y < -.25 && Math.hypot(offset.x,offset.z)<.04;
    }""")
    coords = page.evaluate("g.player.position.toArray()")
    teacher = page.evaluate("g.IT.elsa.obj.position.toArray()")
    page.tap("#inventory")
    page.tap("#reviewBell")
    page.evaluate("tick();nextFrame(time+=64250)")
    assert page.locator("#film").get_attribute("data-shot") == "accuse"
    assert page.eval_on_selector("#film", "el=>getComputedStyle(el).getPropertyValue('--frame').trim()==='1'")
    page.evaluate("nextFrame(time+=18000)")
    page.tap("#film button")
    assert page.evaluate("g.IT.elsa.obj.position.toArray()") == teacher
    assert page.evaluate("g.player.position.toArray()") == coords
    assert page.evaluate("g.S.st===8 && g.S.inquiry.choice==='class' && g.IT.vakt.obj.position.z===-21")
    page.evaluate("g.act('vakt')")
    advance()
    clip("vakt-gunnar")
    advance()
    page.once("dialog", lambda dialog: dialog.accept())
    page.tap("#inventory")
    page.tap("#reset")
    assert page.evaluate("!g.S.inquiry && g.S.st===0")

    # A previous save with the lost keys can take the witness route without losing other findings.
    page.evaluate("""localStorage.setItem('sigfrid-1959-v1',JSON.stringify({
        st:3, inv:['key'], sak:{}, beam:1, flames:2, focused:'case'
    }))""")
    page.reload()
    resume()
    page.evaluate("g.act('elsa')")
    assert "mina elever" in page.locator("#txt").inner_text()
    assert page.eval_on_selector("#elsaGreeting", "a=>a.paused")
    page.evaluate("document.querySelector('#audio').click()")
    page.wait_for_function("document.querySelector('#elsaGreeting').currentTime > 0.05", polling=50)
    page.wait_for_function("!!g.IT.elsa.obj.userData.poseModel", polling=50)
    assert page.evaluate("""() => {
        const audio=document.querySelector('#elsaGreeting');
        const skin=g.IT.elsa.obj.getObjectByProperty('isSkinnedMesh',true);
        let sample=.2;
        Object.defineProperty(audio,'currentTime',{configurable:true,get:()=>sample});
        try {
            tick();
            const open=skin.morphTargetInfluences[0];
            const pose=g.IT.elsa.obj.userData.rig.dialogue;
            const startArm=pose.arm;
            sample=1;
            tick();
            const lifted=pose.arm;
            sample=3.15;
            tick();
            return open>.8 && skin.morphTargetInfluences[0]===0
                && lifted>startArm && pose.arm<lifted && pose.pitch>0
                && g.player.userData.rig.dialogue!==null;
        } finally {delete audio.currentTime}
    }""")
    page.get_by_text("Är du lärarinna?", exact=True).tap()
    assert page.eval_on_selector("#elsaGreeting", "a=>a.paused")
    page.evaluate("document.querySelector('#audio').click()")
    advance()
    assert page.evaluate("g.S.inquiry.lesson")
    assert "skolsignal" in page.inner_text("#whisper")
    guide()
    advance()
    page.get_by_text("Vad hörde du när du tappade sleven?", exact=True).tap()
    advance()
    assert page.evaluate("g.S.inquiry.mason")
    assert "låter ju som en signal" in page.inner_text("#whisper")
    page.evaluate("g.act('bell')")
    page.tap("#flipMark")
    page.tap("#readMark")
    page.tap("[data-note=mason]")
    page.tap("[data-note=bell]")
    assert page.locator("#suspects").is_hidden()
    page.tap("[data-note=bell]")
    page.tap("[data-note=lesson]")
    identify()
    guide()
    assert "korta" in page.locator("#txt").inner_text()
    advance(3)
    page.get_by_text("Vi håller ditt namn utanför", exact=True).tap()
    clip("elsa-tyst")
    advance()
    clip("elsa-koren")
    assert "knippan" in page.inner_text("#txt")
    advance()
    assert page.evaluate("""g.S.inquiry.choice==='quiet' && g.S.inquiry.returned &&
        g.S.st===4 && g.S.inv.join()==='skey' && g.S.beam===1 && g.S.flames===2""")
    guide()
    advance()
    assert page.locator("#threshold").is_visible()
    page.keyboard.press("Escape")
    assert page.evaluate("g.inSak")
    page.evaluate("g.exitSak();g.S.st=7;g.act('lantern')")
    advance(2)
    page.get_by_text("Viskar du också hans namn?", exact=True).tap()
    finish_sign(found_keys=True)
    assert page.evaluate("g.S.reply==='whisper' && g.S.st===8")

    # The loan card can only be asked for once the bell or the keeper has mentioned it.
    page.evaluate("g.S.inquiry={};g.S.st=1;g.S.loan=false;g.ui();g.act('vakt')")
    assert page.get_by_text("Får jag se lånekortet?", exact=True).count() == 0
    assert page.get_by_text("Vem har lånat K 17?", exact=True).count() == 0
    page.evaluate("document.querySelector('#dlg').hidden=true;g.S.st=0;g.act('vakt')")
    assert "lånekortet" in page.inner_text("#txt") and page.evaluate("g.S.loan")

    # Asking for the card first must not advance the keeper's key quest.
    page.evaluate("document.querySelector('#dlg').hidden=true;g.S.st=1;g.ui();g.act('vakt')")
    page.get_by_text("Får jag se lånekortet?", exact=True).tap()
    page.tap("#flipMark")
    page.tap("#readMark")
    page.tap("#caseBack")
    assert page.evaluate("g.S.st===1 && g.S.inquiry.ledger && !g.S.inquiry.bell && g.IT.bell.obj.visible")
    page.evaluate("g.act('vakt')")
    advance(2)
    assert page.evaluate("g.S.st===2")

    page.evaluate("g.S.st=3;g.S.inv=['key'];g.act('vakt')")
    for name in ("vakt-nyckel", "vakt-skrin", "vakt-tid"):
        clip(name)
        advance()
    assert page.evaluate("g.S.st===4 && g.S.inv.join()==='skey'")
    page.evaluate("g.S.beam=2;g.act('murare')")
    for name in ("murare-nils", "murare-minne", "murare-penna"):
        clip(name)
        advance()
    assert page.evaluate("g.S.beam===3")

    # The mason's account changes the first question without giving away Elsa's name.
    page.evaluate("g.S.inquiry={mason:true};g.act('elsa')")
    page.get_by_text("Jag vågar visst. Var är arkitekten?", exact=True).tap()
    clip("elsa-bror")
    assert "Kvinnan i rött" in page.inner_text("#who")
    page.get_by_text("Två korta och ett långt… Är det en skolsignal?", exact=True).tap()
    clip("elsa-signal")
    advance()
    page.evaluate("g.act('elsa')")
    assert "Elsa Lind" in page.inner_text("#who")
    page.get_by_text("Hur gick signalen nu igen?", exact=True).tap()
    assert "sätta punkt" in page.inner_text("#txt")
    advance()

    # The bell can be solved after the unveiling. The children have not been here yet.
    page.evaluate("""g.S.st=8;g.S.inquiry={proof:['bell','ledger'],bell:true,ledger:true};
        g.act('elsa')""")
    advance(3)
    assert "skylten är rättad" in page.inner_text("#txt")
    page.get_by_text("Låt klassen visa vad de hittade", exact=True).tap()
    advance(2)
    page.evaluate("g.act('elsa')")
    assert "Efter rasten" in page.inner_text("#txt")
    advance()
    for stage, expected in [(0, "körens nyckel"), (2, "Muraren hittade"), (3, "Tack för att du hittade")]:
        page.evaluate("""stage=>{
            g.S.st=4;g.S.inquiry={help:true,helpFrom:stage,returned:stage===3};
            g.act('vakt')
        }""", stage)
        assert expected in page.inner_text("#txt")
        advance(2)


def photographer(page, url):
    page.emulate_media(reduced_motion="reduce")
    fixed_clock(page)
    page.goto(url + "1959.html")
    page.evaluate("""window.game=sigfrid1959;window.time=performance.now();
        window.tick=()=>nextFrame(time+=50);tick()""")
    page.tap("#tracker")
    page.tap("#mapPress")
    page.tap("#mapTrack")
    for i, subject in enumerate(["Arkitekten", "Vaktmästaren", "Runstenen"]):
        page.evaluate("tick()")
        assert page.locator("#walk").is_hidden()
        page.tap("#tracker")
        page.tap("#jobHelp")
        page.tap("#jobHelp")
        page.evaluate("tick()")
        page.tap("#walk")
        page.evaluate("""for(let i=0;i<900&&!document.querySelector('#finder').open;i++)tick();
            tick()""")
        assert page.locator("#subject").inner_text() == subject
        if i == 1:
            page.set_viewport_size({"width": 844, "height": 390})
            page.tap("#mono")
        page.tap("#shutter")
        page.evaluate("tick()")
        assert page.evaluate("game.S.photos.length") == i+1
        assert page.evaluate("game.S.st===0")
        if i < 2:
            page.tap("#finder .close")
    page.tap("#album")
    page.tap("#frontPage")
    page.wait_for_selector("#downloadPage:visible")
    assert page.locator("#downloadPage").get_attribute("href").startswith("data:image/jpeg;")
    page.tap("#finder .close")
    page.evaluate("for(let i=0;i<12;i++)tick()")
    coords = page.evaluate("game.player.position.toArray()")
    page.reload()
    assert page.evaluate("sigfrid1959.player.position.toArray()") == coords
    assert page.evaluate("sigfrid1959.S.photos.length===3 && sigfrid1959.S.focused==='main'")
    page.tap("#inventory")
    page.tap("#showAlbum")
    assert page.locator("#photos img").count() == 3
    page.tap("#backLens")
    page.keyboard.press("Escape")
    assert page.locator("#finder").is_hidden()


def scaffold(page, url):
    page.emulate_media(reduced_motion="reduce")
    fixed_clock(page)
    page.goto(url + "1959.html")
    page.evaluate("""window.game=sigfrid1959;window.time=performance.now();
        window.tick=()=>nextFrame(time+=50);tick()""")
    assert page.locator("#walk").is_hidden()
    assert page.locator(".lbl.now").is_hidden()
    page.tap("#tracker")
    page.tap("#mapBeam")
    page.tap("#mapTrack")
    page.evaluate("tick()")
    assert page.locator("#walk").is_hidden()
    assert page.evaluate("game.S.focused==='beam'")

    def navigate():
        page.tap("#tracker")
        page.tap("#jobHelp")
        page.tap("#jobHelp")
        page.evaluate("tick()")
        page.tap("#walk")
        page.evaluate("for(let i=0;i<700&&!game.climb&&document.getElementById('dlg').hidden;i++)tick()")

    navigate()
    page.tap("#opts .main")
    page.tap("#opts .main")
    assert page.evaluate("game.S.beam===1 && game.S.st===0")
    navigate()
    assert page.locator("#roofTitle").inner_text() == "Över taken"
    page.tap("#roofGo")

    def point(name, number):
        rect = page.locator(f'[data-move="{name}"]').bounding_box()
        return dict(x=rect["x"]+rect["width"]/2, y=rect["y"]+rect["height"]/2, id=number)

    client = page.context.new_cdp_session(page)

    def send(event, *points):
        client.send("Input.dispatchTouchEvent", {"type": event, "touchPoints": list(points)})

    right, jump = point("arrowright", 1), point("jump", 2)
    send("touchStart", right)
    page.evaluate("for(let i=0;i<14;i++)tick()")
    send("touchStart", right, jump)
    send("touchEnd", jump)
    page.evaluate("tick()")
    assert page.evaluate("game.climb.y>0 && game.climb.vx>0")
    page.evaluate("for(let i=0;i<60&&!game.climb.lvl;i++)tick()")
    send("touchEnd")
    assert page.evaluate("game.climb.lvl===1 && game.climb.falls===0")
    page.tap("#roofPause")
    page.set_viewport_size({"width": 844, "height": 390})
    page.tap("#roofEasy")
    page.tap("#roofGo")
    for level in range(1, 8):
        direction = "arrowleft" if level % 2 else "arrowright"
        send("touchStart", point(direction, 1))
        page.evaluate("level=>{for(let i=0;i<80&&game.climb?.lvl===level;i++)tick()}", level)
        send("touchEnd")
    assert page.evaluate("!game.climb && game.S.beam===2")
    page.tap("#opts .main")
    page.evaluate("tick()")
    navigate()
    for _ in range(3):
        page.tap("#opts .main")
    assert page.evaluate("game.S.beam===3 && game.S.st===0 && game.S.focused==='main'")
    page.reload()
    assert page.evaluate("sigfrid1959.S.beam===3")
    page.keyboard.press("j")
    page.tap("#mapBeam")
    assert "Slutfört" in page.locator("#jobType").text_content()
    assert page.locator("#jobHelp").is_hidden()


def flames(page, url):
    page.emulate_media(reduced_motion="reduce")
    fixed_clock(page)
    page.goto(url + "1959.html")

    def start():
        page.evaluate("""window.time=performance.now();window.step=()=>nextFrame(time+=50);
                         window.game=sigfrid1959;step()""")

    def guide():
        page.evaluate("step()")
        assert page.locator("#walk").is_hidden()
        page.tap("#tracker")
        page.tap("#jobHelp")
        assert page.locator("#jobClue").is_visible()
        page.tap("#jobHelp")
        page.evaluate("step()")
        page.tap("#walk")

    def walk():
        guide()
        page.evaluate("for(let i=0;i<900&&!document.getElementById('seal').open;i++)step()")
        assert page.locator("#seal").is_visible()

    start()
    page.tap("#compass")
    page.tap("#tabJobs")
    page.tap("#mapSide")
    page.tap("#mapTrack")
    walk()
    client = page.context.new_cdp_session(page)
    for i, button in enumerate(page.locator("#disc .starNode").all()):
        rect = button.bounding_box()
        point = {"x": rect["x"]+rect["width"]/2, "y": rect["y"]+rect["height"]/2}
        client.send("Input.dispatchTouchEvent", {"type": "touchMove" if i else "touchStart",
                                                "touchPoints": [point]})
    client.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    page.tap("#sealDone")
    page.reload()
    start()
    assert page.evaluate("game.S.flames===1 && game.S.dusk && game.S.focused==='flame'")
    page.tap("#tracker")
    page.tap("#mapMain")
    page.tap("#mapTrack")
    assert page.evaluate("game.S.focused==='main' && game.S.st===0")
    page.tap("#tracker")
    page.tap("#mapSide")
    page.tap("#mapTrack")
    walk()
    for i, count in enumerate([3, 1, 2]):
        for _ in range(count):
            page.locator(".stoneWheel").nth(i).tap()
        if i:
            continue
        # Hjulet går också att vrida för hand, ett halvt varv åt varje håll.
        wheel = page.locator(".stoneWheel").first.bounding_box()
        x, y = wheel["x"] + wheel["width"]/2, wheel["y"] + wheel["height"]/2
        for turn in [1, -1]:
            page.mouse.move(x + 25, y)
            page.mouse.down()
            page.mouse.move(x, y + 25*turn)
            page.mouse.move(x - 25, y)
            page.mouse.up()
            assert page.locator(".stoneWheel").first.get_attribute("aria-pressed") == "true"
        page.keyboard.press("ArrowRight")
        page.keyboard.press("ArrowLeft")
    page.tap("#sealDone")
    assert page.evaluate("game.S.flames===2")
    walk()
    page.wait_for_function("document.querySelector('#sealHint').textContent.startsWith('Svara')", polling=100)
    for i in [0, 2, 1, 2]:
        page.locator(".echoNote").nth(i).tap()
    page.tap("#sealDone")
    page.wait_for_selector("#voyage:visible")
    page.evaluate("step()")
    page.tap("#stay")
    assert page.evaluate("game.S.st===0 && game.S.flames===3 && game.S.focused==='flame'")
    page.tap("#compass")
    page.tap("#mapLight")
    assert page.evaluate("!game.S.dusk")
    page.tap("#compass")
    page.tap("#mapReplay")
    page.tap("#stay")
    guide()
    page.evaluate("for(let i=0;i<900&&document.getElementById('dlg').hidden;i++)step()")
    first = page.locator("#txt").inner_text()
    page.tap("#txt")
    assert page.locator("#txt").inner_text() != first
    page.tap("#speechBack")
    assert page.locator("#txt").inner_text() == first
    page.tap("#opts .main")
    assert "Fel namn" not in page.inner_text("#txt")
    page.get_by_text("Vad sa han?", exact=True).tap()
    assert page.inner_text("#txt") == "”Fel namn.”"
    page.tap("#opts .main")
    page.get_by_text("Jag såg en båt på sjön.", exact=True).tap()
    assert "tre ljus" in page.locator("#txt").inner_text()
    for _ in range(3):
        page.tap("#opts .main")
    assert page.evaluate("game.S.st===1 && game.S.flames===3 && game.S.sketch")
    page.tap("#inventory")
    assert page.locator("#keepsake").is_visible()
    assert page.evaluate("document.getElementById('keepsake').naturalWidth>0")


def chapter(page, url):
    fixed_clock(page)
    page.goto(url)
    page.click("#start")
    page.wait_for_function("!!window.sigfrid1959", polling=100)
    page.wait_for_function("""() => {
        const surfaces = new Set();
        sigfrid1959.scene.traverse(o => {
            if (!o.isMesh) return;
            const m = o.material;
            if (m.map?.name && o.geometry.attributes.uv?.array.every(Number.isFinite))
                surfaces.add(m.name);
        });
        if (!sigfrid1959.player.userData.poseModel) return false; // Vänta in alla GLB-filer innan klockan snabbspolas.
        return ['tegel','puts','bruk','virke','plank'].every(name => surfaces.has(name))
            && sigfrid1959.IT.stone.obj.children[1].material.map?.image?.width===600;
    }""", polling=100, timeout=10000)
    page.evaluate((ROOT / "tests/chapter.js").read_text())


def strollers(page, url):
    fixed_clock(page)
    page.emulate_media(reduced_motion="reduce")
    page.goto(url + "1959.html")
    page.wait_for_function("!!window.sigfrid1959?.player.userData.poseModel", polling=100)
    report = page.evaluate("""() => {
        const g=sigfrid1959, mother=g.scene.children.find(o=>o.userData.pose);
        const pram=g.scene.children.find(o=>o.userData.roll);
        document.querySelectorAll('dialog[open]').forEach(d=>d.close());
        let time=performance.now();
        const gap=()=>Math.min(...[-.3,0,.3].map(a=>Math.hypot(
            g.player.position.x-pram.position.x-Math.sin(pram.rotation.y)*a,
            g.player.position.z-pram.position.z-Math.cos(pram.rotation.y)*a)),
            Math.hypot(g.player.position.x-mother.position.x,g.player.position.z-mother.position.z));
        const tick=n=>{let least=9;for(let i=0;i<n;i++){nextFrame(time+=50);least=Math.min(least,gap())}return least};
        const out={rolled:pram.children.at(-1).rotation.x};
        g.player.position.set(-10,0,26);tick(40);
        out.rolled=pram.children.at(-1).rotation.x-out.rolled;
        out.walked=mother.position.x+30;

        // Hon väjer för den som står på gången.
        g.player.position.set(mother.position.x+7,0,15);
        out.dodge=tick(200);out.passed=mother.position.x-g.player.position.x;

        // Ställ dig tätt framför vagnen: hon väntar, och går vidare när vägen är fri.
        const s=Math.sin(mother.rotation.y),c=Math.cos(mother.rotation.y),p=mother.position;
        g.player.position.set(p.x+s*2.3,0,p.z+c*2.3);
        const from=p.clone();tick(60);out.waited=p.distanceTo(from);
        g.player.position.set(-10,0,26);tick(60);out.resumed=p.distanceTo(from);

        // Spring rakt mot vagnen från sidan, framifrån och bakifrån.
        out.through=[[2.6,0],[-1.5,0],[1,1.6],[1,-1.6]].map(([ahead,side])=>{
            const s=Math.sin(mother.rotation.y),c=Math.cos(mother.rotation.y);
            g.player.position.set(p.x+s*ahead+c*side,0,p.z+c*ahead-s*side);
            g.camS.yaw=Math.atan2(g.player.position.x-pram.position.x,g.player.position.z-pram.position.z);
            g.keys.w=1;const least=tick(30);g.keys.w=0;
            return least;
        });
        return out;
    }""")
    print("  ", report)
    assert report["rolled"] > 3 and report["walked"] > 1.5
    assert report["dodge"] > .7 and report["passed"] > 1
    assert report["waited"] < .5 and report["resumed"] > 1.5
    assert min(report["through"]) > .7, report


def churchyard_audio(page, url):
    fixed_clock(page)
    page.emulate_media(reduced_motion="reduce")
    page.goto(url + "1959.html")
    page.evaluate("""() => {
        const create = window.churchyardSound;
        window.steps = [];
        window.churchyardSound = ac => {
            const yard = create(ac);
            window.context = ac;
            return {
                update(...args) {
                    window.outdoors = args[0]; window.quiet = args[4];
                    yard.update(...args);
                },
                step(...args) { steps.push(args[0]); yard.step(...args); }
            };
        };
        window.g = sigfrid1959;
        window.time = performance.now();
        window.tick = () => nextFrame(time+=50);
        tick();
    }""")
    page.keyboard.press("ArrowUp")
    page.wait_for_function("window.context?.state==='running'", polling=50)
    page.evaluate("tick()")
    assert page.evaluate("outdoors && !quiet && !steps.length")
    for z, gravel in [(15, True), (27, False)]:
        surface = page.evaluate("""z=>{
            steps.length=0;
            g.player.position.set(25,0,z);
            g.camS.yaw=Math.PI/2; g.keys.w=1;
            for(let i=0;i<12;i++)tick();
            g.keys.w=0;
            return steps;
        }""", z)
        assert surface and all((value > .5) == gravel for value in surface), surface
    page.evaluate("g.player.position.set(-7,0,18.6);g.act('arch');tick()")
    assert "TYKE" in page.inner_text("#txt").upper()
    page.keyboard.press("Enter")
    assert "Fel namn" not in page.inner_text("#txt")
    page.keyboard.press("Enter")
    page.wait_for_function("document.querySelector('#lineVoice').currentTime > .1", polling=50)
    assert page.eval_on_selector("#lineVoice", "a=>a.src.endsWith('/arch-fel.mp3')")
    page.evaluate("tick()")
    assert page.evaluate("!outdoors && renderedCamera.position.z<18")
    page.keyboard.press("ArrowUp")
    page.keyboard.press("Enter")
    page.evaluate("tick()")
    assert page.evaluate("renderedCamera.getWorldDirection(new THREE.Vector3()).y>.8 && g.S.st===0")
    page.keyboard.press("ArrowLeft")
    page.evaluate("tick()")
    assert page.evaluate("outdoors && renderedCamera.position.z<19")
    assert "Fel namn" not in page.inner_text("#txt")
    for _ in range(3):
        page.keyboard.press("Enter")
    assert page.evaluate("g.S.st===1")
    page.evaluate("g.act('murare');tick()")
    assert page.evaluate("outdoors && quiet")
    page.evaluate("document.querySelector('#audio').click();tick()")
    assert not page.evaluate("outdoors")
    page.evaluate("document.querySelector('#audio').click()")
    page.wait_for_function("context.state==='running'", polling=50)
    page.evaluate("g.enterSak();tick()")
    assert page.evaluate("g.inSak && !outdoors")


def controls(page, url):
    page.emulate_media(reduced_motion="reduce")
    fixed_clock(page)
    page.goto(url + "1959.html")
    page.evaluate("""window.g=sigfrid1959;window.time=performance.now();
        window.tick=()=>nextFrame(time+=50);tick()""")
    client = page.context.new_cdp_session(page)

    def send(event, *points):
        client.send("Input.dispatchTouchEvent", {"type": "touch" + event, "touchPoints": [
            dict(x=x, y=y, id=i) for i, (x, y) in enumerate(points)]})

    # Walk through the old invisible wall on both sides of the choir.
    for z in [7, -7]:
        x, last_z = page.evaluate("""z=>{
            const p=g.player.position, saved=p.clone(), yaw=g.camS.yaw;
            p.set(35,0,z);g.camS.yaw=Math.PI/2;g.keys.w=1;
            const ms=z>0?50:100;
            for(let i=0;i<1800/ms;i++)nextFrame(time+=ms);
            const result=[p.x,p.z];
            g.keys.w=0;p.copy(saved);g.camS.yaw=yaw;tick();
            return result;
        }""", z)
        assert abs(x-29.06) < .01 and abs(last_z-z) < .01, (x, last_z)
    # Start clear of the stick, then steer the camera independently with thumb two.
    yaw = page.evaluate("g.camS.yaw")
    send("Start", (126, 633))
    send("Move", (128, 565))
    page.evaluate("tick();tick()")
    assert page.evaluate("g.player.position.x<24.5 && g.camS.pitch===.1")
    assert page.locator("#stick.running").is_visible()
    send("Start", (128, 565), (310, 402))
    send("Move", (128, 565), (248, 402))
    # Chromium may coalesce touchmove events until the next display refresh.
    page.wait_for_function("before=>g.camS.yaw>before", arg=yaw, polling=20, timeout=3000)
    page.evaluate("tick()")
    assert page.evaluate("g.camS.yaw") > yaw
    send("End")
    page.evaluate("tick()")
    assert page.locator("#stick.active").count() == 0
    assert page.locator("#prompt.walk").count() == 0
    page.tap("#inventory")
    page.tap("#steering summary")
    page.tap("#mirror")
    page.tap("#tapWalk")
    page.locator("#sensitivity").focus()
    page.keyboard.press("End")
    page.keyboard.press("Escape")
    page.reload()
    page.evaluate("""window.g=sigfrid1959;window.time=performance.now();
        window.tick=()=>nextFrame(time+=50);tick()""")
    assert page.locator("#stick").bounding_box()["x"] > 195
    assert page.locator("#sensitivity").input_value() == "200"
    page.touchscreen.tap(200, 540)
    page.evaluate("tick()")
    assert page.locator("#prompt.walk").count() == 0
    yaw = page.evaluate("g.camS.yaw")
    page.keyboard.down("z")
    page.evaluate("tick()")
    page.keyboard.up("z")
    assert abs(page.evaluate("g.camS.yaw") - yaw - .235) < .001

    # Slide the same finger across both arrows while airborne.
    page.evaluate("g.startClimb()")
    page.tap("#roofGo")
    left, right, jump = [page.locator(f'[data-move="{key}"]').bounding_box()
                         for key in ("arrowleft", "arrowright", "jump")]
    assert jump["x"] < left["x"] < right["x"]
    r, l = (right["x"]+30, right["y"]+30), (left["x"]+30, left["y"]+30)
    j = (jump["x"]+39, jump["y"]+39)
    send("Start", r)
    page.evaluate("tick();tick();tick()")
    assert page.evaluate("g.climb.vx>0")
    send("Start", r, j)
    page.evaluate("tick()")
    send("Move", l, j)
    page.wait_for_selector('[data-move=arrowleft].pressed', timeout=3000)
    page.evaluate("tick();tick();tick()")
    assert page.evaluate("g.climb.vx<0 && g.climb.y>0")
    send("End")
    assert page.locator("#roofPad .pressed").count() == 0

    # Simulate standard Gamepad API input including held A across the start screen.
    page.evaluate("""g.startClimb();
        window.pad={axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};
        navigator.getGamepads=()=>[pad];
        pad.buttons[0].pressed=true;tick();tick()""")
    assert page.evaluate("!g.climb.paused && g.climb.y===0")
    page.evaluate("pad.buttons[0].pressed=false;tick();pad.buttons[0].pressed=true;tick()")
    assert page.evaluate("g.climb.y>0")
    page.evaluate("pad.buttons[9].pressed=true;tick()")
    assert page.evaluate("g.climb.paused")
    page.tap("#roofExit")
    page.evaluate("pad.axes=[.11,.1,.07,-.12];tick()")
    pose = page.evaluate("[g.player.position.x,g.player.position.z,g.camS.yaw,g.camS.pitch]")
    page.evaluate("tick();tick()")
    assert page.evaluate("[g.player.position.x,g.player.position.z,g.camS.yaw,g.camS.pitch]") == pose
    page.evaluate("pad.axes=[0,-1,1,0];tick();tick()")
    assert page.evaluate("g.camS.yaw") < pose[2]
    assert page.evaluate("g.player.position.x") < pose[0]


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
    page.tap("#centerView")
    page.evaluate("step()")
    assert page.evaluate("Math.cos(sigfrid1959.camS.yaw-sigfrid1959.player.rotation.y)<-.99")
    page.touchscreen.tap(200, 510)
    page.evaluate("step()")
    assert page.locator("#prompt.walk").is_visible()
    page.tap("#prompt")
    page.evaluate("step()")
    assert page.locator("#prompt.walk").is_hidden()
    page.keyboard.press("c")
    assert page.locator("#finder").is_visible()
    page.keyboard.press("c")
    assert page.locator("#finder").is_hidden()
    page.set_viewport_size({"width": 844, "height": 390})
    for selector in ("header a svg", "#inventory svg"):
        assert page.locator(selector).bounding_box()["width"] >= 20
    page.click("#inventory")
    assert page.locator("#entry").is_visible()
    page.keyboard.press("Escape")
    page.goto(url)
    page.evaluate("localStorage.setItem('sigfrid-1959-v1',JSON.stringify({st:1,inv:[],sak:{}}))")
    page.reload()
    assert "Fortsätt" in page.locator("#start").inner_text()
    original = page.evaluate("localStorage.getItem('sigfrid-1959-v1')")
    page.evaluate("localStorage.setItem('sigfrid-film-v1',JSON.stringify({arch:'data:image/jpeg;base64,abc'}))")
    page.emulate_media(reduced_motion="no-preference")
    page.tap("#newGame")
    page.wait_for_url("**/1959.html?spel=2")
    assert page.evaluate("sigfrid1959.S.st===0 && !sigfrid1959.S.photos?.length")
    assert page.locator("#film").is_visible()
    page.tap("#film button:first-child")
    page.evaluate("sigfrid1959.S.st=4;sigfrid1959.S.sak={};sigfrid1959.enterSak()")
    assert page.evaluate("JSON.parse(localStorage.getItem('sigfrid-1959-v1-2')).st===4")
    assert page.evaluate("localStorage.getItem('sigfrid-1959-v1')") == original
    page.goto(url)
    page.tap("#start")
    assert page.locator("#gameList a").count() == 2
    page.tap('#gameList a[href="1959.html"]')
    page.wait_for_url("**/1959.html")
    assert page.evaluate("sigfrid1959.S.st===1 && sigfrid1959.S.photos.includes('arch')")


def doorway(page, url):
    fixed_clock(page)
    page.add_init_script("""
        localStorage.setItem('sigfrid-1959-v1',JSON.stringify({st:4,inv:['skey'],sak:{}}));
    """)
    for reduced in (False, True):
        page.emulate_media(reduced_motion="reduce" if reduced else "no-preference")
        page.goto(url + "1959.html")
        page.evaluate("""window.g=sigfrid1959;window.time=performance.now();
            window.tick=()=>nextFrame(time+=50);tick();
            window.visitDoor=()=>{g.act('door');document.querySelector('#opts .main').click()};
            visitDoor();tick()""")
        if not reduced:
            assert page.locator("#threshold").is_visible()
            assert page.evaluate("!g.S.sak.seen && !g.inSak")
            page.evaluate("""navigator.getGamepads=()=>[{axes:[0,0,0,0],buttons:[{pressed:true}]}];tick()""")
        assert page.evaluate("g.inSak && g.S.sak.seen && g.SAK.backWall.visible")
        assert page.locator("#threshold").is_hidden()
        page.evaluate("""document.querySelector('#opts .main').click();
            document.querySelector('#opts .main').click();g.exitSak();visitDoor()""")
        assert page.evaluate("g.inSak && g.IT.door.obj.parent===g.scene")
        assert page.locator("#threshold").is_hidden()


def sacristy(page, url):
    fixed_clock(page)
    page.add_init_script("""
        localStorage.setItem('sigfrid-1959-v1',JSON.stringify({st:4,inv:['skey'],sak:{seen:1}}));
    """)
    page.goto(url + "1959.html")
    page.evaluate("""window.game=sigfrid1959;window.time=performance.now();
        window.tick=()=>nextFrame(time+=50);game.enterSak();tick()""")
    name = page.locator("#sakName")
    assert name.inner_text() == "Fönsterluckan"
    yaw = page.evaluate("game.camS.yaw")
    # Use genuine touch events so pointer capture, default scrolling and taps are exercised.
    client = page.context.new_cdp_session(page)
    for event, x in [("touchStart", 275), ("touchMove", 125), ("touchEnd", None)]:
        client.send("Input.dispatchTouchEvent", {
            "type": event, "touchPoints": [] if x is None else [{"x": x, "y": 260}]})
    assert name.inner_text() == "Sakristiskåpet"
    assert page.evaluate("game.camS.yaw") == yaw
    page.tap("#sakPrev")
    assert name.inner_text() == "Fönsterluckan"
    page.tap("#sakNext")
    page.keyboard.press("ArrowLeft")
    assert name.inner_text() == "Fönsterluckan"

    def finish_dialog():
        for _ in range(5):
            if page.locator("#dlg").is_hidden():
                return
            page.tap("#opts .main")
        raise AssertionError("Conversation didn't finish")

    for width, height in [(320, 568), (844, 390), (390, 844)]:
        page.set_viewport_size({"width": width, "height": height})
        page.evaluate("tick()")
        for selector in ("#sakOut", "#sakPrev", "#sakNext", "#sakInspect", "#sakBrowse"):
            rect = page.locator(selector).bounding_box()
            assert rect["height"] >= 44 and rect["y"] + rect["height"] <= height
            assert rect["x"] >= 0 and rect["x"] + rect["width"] <= width
        page.tap("#sakBrowse")
        assert page.locator("#sakHs button").count() == 8
        page.keyboard.press("Escape")
        assert page.locator("#sakList").is_hidden()
        assert page.evaluate("game.inSak")

    for key in ["lucka", "avr", "klocka", "lada", "skrin"]:
        page.tap("#sakBrowse")
        page.tap(f"[data-sak={key}]")
        page.evaluate("tick()")
        assert page.evaluate("game.SAK.hot[game.SAK.sel].id") == key
        page.tap("#sakInspect")
        if key == "avr":
            assert "1813" not in page.inner_text("#traceHint")
            page.tap("#traceLight")
            assert "1813" in page.inner_text("#traceHint")
            page.tap("#traceZoom")
            assert page.eval_on_selector("#traceFrame", "el=>el.scrollTop>0")
            page.tap("#traceZoom")
            page.tap("#traceFlip")
            assert page.evaluate("game.S.sak.readBack")
            page.keyboard.press("Escape")
            assert page.evaluate("!game.S.inv.includes('draw')")
            page.tap("#sakInspect")
            page.tap("#traceTake")
            page.tap("#sakInspect")
            assert "1813" in page.inner_text("#traceHint")
            page.tap("#traceTake")
            assert page.evaluate("game.S.inv.filter(x=>x==='draw').length===1")
        if key == "lada":
            page.tap("#deskPhoto")
            assert page.locator("#deskPhoto span").is_visible()
            page.tap("#deskPencil")
            page.tap("#receipt")
            page.tap("#deskNote")
            assert "Stryk första siffran" in page.locator("#dlg").inner_text()
            finish_dialog()
            page.tap("#sakInspect")
            assert page.locator("#deskNote").is_visible()
            page.keyboard.press("Escape")
        if key == "klocka":
            page.tap("#opts .main")
            page.tap("#opts .main")
            x, y = page.evaluate("""() => {
                for(let i=0;i<20;i++)tick();
                const room=game.SAK;
                const p=room.clock.key.localToWorld(new THREE.Vector3(0,-.061,0)).project(room.cam);
                const r=document.getElementById("cv").getBoundingClientRect();
                return [r.left+(1+p.x)*r.width/2,r.top+(1-p.y)*r.height/2];
            }""")
            page.touchscreen.tap(x, y)
            assert page.evaluate("game.S.sak.lkey && game.S.inv.includes('lkey')")
        finish_dialog()
    page.tap("#lockTry")
    assert "Fel kod" in page.locator("#lockMsg").inner_text()
    # Drag across zero and check that cancelling keeps the wheel positions.
    wheel = page.locator('#dials [role="spinbutton"]').first
    rect = wheel.bounding_box()
    x, y = rect["x"] + rect["width"]/2, rect["y"] + 12
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y + 57, steps=4)
    page.mouse.up()
    assert wheel.get_attribute("aria-valuenow") == "8"
    page.keyboard.press("Escape")
    page.tap("#sakInspect")
    assert wheel.get_attribute("aria-valuenow") == "8"
    for i, count in enumerate([0, 1, 3]):
        for _ in range(abs(count)):
            label = "ner" if count < 0 else "upp"
            page.tap(f'[aria-label="Hjul {i+1} {label}"]')
    page.tap("#lockTry")
    page.evaluate("for(let i=0;i<32;i++)tick()")
    assert page.evaluate("game.SAK.lid.rotation.x < -1.3 && game.SAK.coffer.card.visible")
    page.tap("#opts button:first-child")
    page.tap("#sakInspect")
    assert page.locator("#lock").is_hidden()
    finish_dialog()
    page.evaluate("tick()")
    assert page.evaluate("!game.SAK.coffer.card.visible && game.S.inv.filter(x=>x==='card').length===1")
    page.tap("#sakBrowse")
    assert page.locator("#sakFinds li.found").count() == 2
    page.tap("#sakList .close")
    page.tap("#sakOut")
    finish_dialog()
    assert page.evaluate("!game.inSak && game.S.st===5")
    assert page.locator("header a").is_visible()


def chapter_two(page, url):
    fixed_clock(page, live_time=True)  # Behåll timers och rörelser när lyktan öppnar nästa sida.
    # Namnet är räddat: lyktan tänds vid stenen och leder till Värend år 1008.
    page.emulate_media(reduced_motion="reduce")
    page.add_init_script("""
        if(!sessionStorage.getItem('k2'))localStorage.setItem('sigfrid-1959-v1',JSON.stringify(
            {st:8,inv:['draw','card'],painted:true,reply:'name',inquiry:{choice:'quiet'}}));
        sessionStorage.setItem('k2','1');
    """)
    page.goto(url)
    assert page.get_attribute("#chapter2", "aria-disabled") == "false"
    assert page.get_attribute("#chapter2", "href") == "1008.html"
    page.goto(url + "1959.html")
    page.wait_for_function("!!window.sigfrid1959", polling=100)
    assert page.evaluate("sigfrid1959.S.focused!=='none'")
    page.evaluate("sigfrid1959.act('stone')")
    for _ in range(5):
        if page.locator("#opts button", has_text="Lyft lyktan").count():
            break
        page.click("#opts .main")
    assert "Det där var inte jag" in page.evaluate("document.body.innerText") or page.evaluate(
        "sigfrid1959.S.dusk")
    with page.expect_navigation(url=lambda u: u.endswith("/1008.html")):
        page.click("#opts button:has-text('Lyft lyktan')")
    page.wait_for_function("!!window.sigfrid1008?.people.gunnar", polling=100, timeout=60000)
    page.wait_for_function("sigfrid1008.K.steg===1", polling=100, timeout=20000)
    assert page.evaluate("sigfrid1008.S.st===8 && sigfrid1008.S.inquiry.choice==='quiet'")
    page.evaluate("sigfrid1008.arrive()")
    page.wait_for_function("sigfrid1008.interactables().some(o=>o.id==='gunnar')", polling=100, timeout=20000)
    page.evaluate("sigfrid1008.interactables().find(o=>o.id==='gunnar').act()")
    assert page.locator("#who").inner_text() == "Roddaren"
    # Repliken ska spelas från sin inspelning, inte bara visas som text.
    assert page.evaluate("document.getElementById('lineVoice').src").endswith("/assets/repliker/gunnar-hager.mp3")
    assert page.get_attribute("#back1959", "href") == "1959.html"
    page.goto(url)
    assert page.get_attribute("#start", "href") == "1008.html"


def rowing(page, url):
    fixed_clock(page)
    page.emulate_media(reduced_motion="reduce")
    page.add_init_script("""localStorage.setItem('sigfrid-1959-v1',JSON.stringify({st:8,k2:{steg:1}}))""")
    page.goto(url + "1008.html")
    page.wait_for_function("!!window.sigfrid1008?.people.ylva", polling=100)
    # Mät mot den rörliga bygeln och båda årskaften under ett helt årtag.
    page.evaluate("""() => {
      const g=window.g=sigfrid1008, p=g.people.player, a=g.people.gunnar, b=g.world.boat;
      let t=performance.now();
      const frame=nextFrame;window.step=()=>frame(t+=50);
      const V=THREE.Vector3,lamp=g.scene.getObjectByName('Sigfrids lykta');
      step();
      const start=lamp.position.y;
      for(let i=0;i<60;i++){
        if(i===40)g.raise();
        step();
        const grip=lamp.localToWorld(new V(0,lamp.userData.gripY,0));
        if(!(grip.distanceTo(p.handPoint())<.001 && grip.distanceTo(p.hand.getWorldPosition(new V()))>.06))
          throw Error('Bygeln följer inte greppet');
        for(const [j,side] of [[0,'Left'],[1,'Right']]){
          const knuckle=f=>a.find(side+'Hand'+f+'1').getWorldPosition(new V());
          const hand=knuckle('Middle').lerp(knuckle('Ring'),.5);
          hand.add(new V(0,-.023,.009).applyQuaternion(b.quaternion));
          const handle=b.userData.oars[j].localToWorld(new V(j?-.537:.537,0,0));
          if(!(hand.distanceTo(handle)<.015))throw Error(side+' årgrepp '+hand.distanceTo(handle));
        }
      }
      if(!(lamp.position.y>start+.3))throw Error('Lyktan lyftes inte');
      g.arrive();step();
      if(g.near?.id!=='gunnar')throw Error('Båten går inte att nå');
      const screen=a.head.getWorldPosition(new V()).project(g.camera);
      if(Math.abs(screen.x)>.85||Math.abs(screen.y)>.85)throw Error('Gunnar är utanför bild');
      g.near.act();
    }""")
    assert page.is_hidden(".era")
    page.evaluate("""() => {
      for(let i=0;i<16&&!document.getElementById('dlg').hidden;i++)
        document.querySelector('#opts button').click();
    }""")
    page.wait_for_function("g.K.steg===2", polling=100)
    page.evaluate("for(let i=0;i<25;i++)step()")
    assert page.evaluate("""!g.people.gunnar.boat && g.people.gunnar.state.pose==='stand'
        && g.world.boat.position.distanceTo(g.world.spots.mooring)<.001
        && g.world.boat.userData.oars.every(o=>Math.abs(o.position.x)<.4)""")


def passage(page, url):
    fixed_clock(page)
    page.emulate_media(reduced_motion="no-preference")
    page.add_init_script("""localStorage.setItem('lykta-ljud','false');
        localStorage.setItem('sigfrid-1959-v1',JSON.stringify({st:8,k2:{steg:1}}))""")
    page.goto(url + "1008.html")
    page.wait_for_function("!!window.sigfrid1008?.people.ylva", polling=100)
    page.evaluate("""() => {
      const g=window.g=sigfrid1008;
      let t=performance.now();
      window.step=n=>{for(let i=0;i<n;i++)nextFrame(t+=50)};
      window.finishTalk=()=>{
        for(let i=0;i<20&&!document.getElementById('dlg').hidden;i++)
          document.querySelector('#opts button').click();
      };
      g.arrive();step(30);g.near.act();step(25);finishTalk();step(140);
    }""")
    assert page.is_visible("#skipPassage") and page.is_hidden("#fade")
    assert page.evaluate("""g.K.steg===1 && g.people.player.state.pose==='sit'
        && g.people.gunnar.state.pose==='row' && g.world.uniforms.wake.value>.8
        && g.world.boat.position.x<-15 && g.people.tyke.root.position.x>10""")
    page.keyboard.down("ArrowLeft")
    page.evaluate("step(12)")
    page.keyboard.up("ArrowLeft")
    assert page.is_hidden("#lookAround")
    page.evaluate("step(128)")
    assert page.evaluate("""g.world.uniforms.embers.value>.9 && g.K.steg===1
        && Math.abs(g.world.boat.position.x)<6 && g.people.player.state.look<0
        && JSON.parse(localStorage.getItem('sigfrid-1959-v1')).k2.steg===1""")
    page.evaluate("step(259)")
    assert page.evaluate("""g.K.steg===1 && g.people.gunnar.root.position.x<14.2
        && g.people.player.root.position.x>15 && g.world.boat.userData.oars.every(o=>Math.abs(o.position.x)<.4)""")
    page.evaluate("step(100)")
    assert page.is_hidden("#skipPassage")
    assert page.evaluate("""g.K.steg===2 && g.people.player.state.pose==='stand'
        && g.people.player.root.position.z>21 && !g.world.uniforms.wake.value
        && g.world.boat.position.distanceTo(g.world.spots.mooring)<.001""")
    assert page.evaluate("""() => {
      const t=g.people.tyke, wrist=()=>t.leftHand.getWorldPosition(new THREE.Vector3());
      const start=wrist();step(20);
      return g.world.tykeTools.visible && t.state.sharpening && start.distanceTo(wrist())>.012;
    }""")
    page.evaluate("""() => {
      window.tyke=()=>{
        g.startStep(5);g.people.player.root.position.set(12.6,0,14.4);step(20);
        g.interactables().find(i=>i.id==='tyke').act();step(20);finishTalk();
      };
      tyke();step(90);
    }""")
    assert page.is_visible("#skipPassage") and page.is_hidden("#fade")
    assert page.evaluate("g.K.steg===5 && g.people.unaman.state.pose==='sit'")
    page.evaluate("step(100)")
    assert page.evaluate("g.K.steg===6 && !g.people.tyke.root.visible")
    page.evaluate("tyke()")
    page.keyboard.press("Escape")
    assert page.is_hidden("#skipPassage") and page.evaluate("g.K.steg===6")


def neighbours(page, url):
    """Folket på Östrabo: barnen vid brasan, Tykes namn, morgonens frånvaro och hornets slutkort."""
    fixed_clock(page)
    page.emulate_media(reduced_motion="reduce")
    page.add_init_script("""
        localStorage.setItem('lykta-ljud','false');
        const met={st:8,reply:'name',grope:true},base={klocka:true,signal:true,fragat:[],toner:[]};
        for(const [key,save] of Object.entries({
            '':{...met,k2:{...base,steg:4}},'-2':{...met,k2:{...base,steg:8,sag:'ja',vaka:'sjung'}}
        }))localStorage.getItem('sigfrid-1959-v1'+key)||localStorage.setItem('sigfrid-1959-v1'+key,JSON.stringify(save));
    """)

    def ready(slot):
        page.goto(url + "1008.html" + slot)
        page.wait_for_function("!!window.sigfrid1008?.people.ylva", polling=100)
        page.evaluate("""window.g=sigfrid1008;window.t=performance.now();
            window.step=n=>{g.scene.visible=false;for(let i=0;i<n;i++)nextFrame(t+=50);g.scene.visible=true};step(3)""")

    def ask(who):
        page.evaluate("""id=>{const it=g.interactables().find(i=>i.id===id);
            if(!it)throw Error('Ingen att prata med: '+id);it.act()}""", who)
        said = []
        for _ in range(12):
            if page.is_hidden("#dlg"):
                break
            said.append((page.inner_text("#who"), page.inner_text("#txt")))
            page.locator("#opts button").last.click()
        return said

    ready("")
    # Barnen som Unaman ropade på står kring brasan och går att prata med.
    page.evaluate("g.vaka.load()")
    page.wait_for_function("g.vaka.circles().length===3", polling=100)
    assert page.evaluate("g.vaka.circles().every(([x,z])=>Math.hypot(x-g.world.spots.fire.x,z-g.world.spots.fire.z)<3)")
    assert ask("barn")[0][0] == "Ett av barnen"
    assert "Vi turas om" in ask("unaman")[0][1]
    # Tyke är en främling tills Gunnar eller han själv säger namnet.
    assert ask("tyke")[0][0] == "Mannen med kniven"
    page.evaluate("g.startStep(2)")
    assert "min fosterbror" in ask("gunnar")[1][1]
    assert page.evaluate("g.interactables().find(i=>i.id==='tyke').name==='Tyke' && !g.vaka.circles().length")
    page.evaluate("g.K.tyke=false;g.K.vaka='altare';g.startStep(5)")
    page.wait_for_function("g.vaka.circles().length===3", polling=100)
    assert "Ändå räknar jag" in ask("unaman")[0][1]
    assert "våra namn rätt" in ask("vinaman")[0][1]
    assert "Gröpe" in ask("gunnar")[0][1]
    page.evaluate("g.interactables().find(i=>i.id==='tyke').act()")
    names = []
    for _ in range(3):
        names.append(page.inner_text("#who"))
        page.locator("#opts button").last.click()
    assert names == ["", "Du tänker", "Tyke"], names

    ready("?spel=2")
    # Före gryningen är Gunnar ute på sjön. Alla andra har något att säga.
    assert page.evaluate("g.K.steg===8 && !g.people.gunnar.root.visible && !g.world.boat.visible")
    for who in ("unaman", "sunaman", "vinaman", "tyke"):
        assert ask(who)
    page.evaluate("g.K.runor=10;g.K.spar={kavel:true};g.K.bevis='bat';g.startStep(9);step(2)")
    assert page.evaluate("g.people.gunnar.root.visible && g.world.boat.visible")
    for who in ("sunaman", "vinaman"):
        assert ask(who)
    assert "Skynda dig" in ask("gunnar")[-1][1]
    assert page.evaluate("g.K.steg===10 && document.querySelector('#hornEnd').open")
    card = page.inner_text("#hornEnd")
    assert "en båt" in card and "barnen sjöng" in card, card
    page.click("#stayDay")
    assert page.evaluate("!document.querySelector('dialog[open]')")
    assert "ur min hand" in ask("unaman")[0][1]


def vakan(page, url):
    """1.4: tonerna, Gröpes besök, båda valen och vad Unaman säger nästa dag."""
    fixed_clock(page)
    page.emulate_media(reduced_motion="reduce")
    page.add_init_script("""
        localStorage.setItem('lykta-ljud','false');
        const vigil={steg:4,toner:['artag','svala','klocka','vind'],klocka:true,signal:true,sunamanTalat:true};
        for(const [key,save] of Object.entries({
            '':{st:8,grope:true,k2:vigil},'-2':{st:8,k2:vigil},'-3':{st:8,k2:{steg:9,sag:'ja',runor:10}}
        }))localStorage.getItem('sigfrid-1959-v1'+key)||localStorage.setItem('sigfrid-1959-v1'+key,JSON.stringify(save));
    """)

    def ready(slot):
        page.goto(url + "1008.html" + slot)
        page.wait_for_function("!!window.sigfrid1008?.people.ylva", polling=100)
        page.evaluate("""window.g=sigfrid1008;window.t=performance.now();
            window.step=n=>{g.scene.visible=false;for(let i=1;i<n;i++)nextFrame(t+=50);
                g.scene.visible=true;nextFrame(t+=50)};
            window.x=a=>a.root.position.x-g.world.church.position.x;step(3)""")

    def visit(choice):
        page.evaluate("g.interactables().find(i=>i.id==='sunaman').act()")
        page.wait_for_function("document.querySelector('#toneHint').textContent.startsWith('Svara')", polling=100)
        for key in range(4):
            tone = page.evaluate("i=>[0,1,2,1][i]", key)
            page.locator("#toneKeys button").nth([2, 3, 0, 1][tone]).click()
        page.wait_for_selector("#dlg:not([hidden])", timeout=20000)
        assert page.evaluate("g.vaka.active && !g.interactables().length")
        seen = []
        for _ in range(20):
            if page.is_hidden("#dlg"):
                break
            page.evaluate("step(60)")
            who, text = page.inner_text("#who"), page.inner_text("#txt")
            seen.append((who, text))
            if "tystnar de" in text:
                assert page.evaluate("g.people.grope.root.visible && x(g.people.grope)<-4")
            if "Vacker sång" in text:
                # Kalken följer handen, inte duken.
                assert page.evaluate("""() => {
                    const cup=g.scene.getObjectByName('Silverkalken').getWorldPosition(new THREE.Vector3());
                    return cup.distanceTo(g.people.grope.handPoint(new THREE.Vector3()))<.2 &&
                        g.people.grope.state.cup>.9;
                }""")
            if "Allt går att bära" in text:
                assert page.evaluate("g.scene.getObjectByName('Silverkalken').position.y<.51")
            options = page.locator("#opts button")
            (page.locator("#opts button", has_text=choice) if options.count() > 1 else options.last).click()
        assert ("Gästen", "Vacker sång. Och ett vackert kärl. Vad tror ni att det väger?") in seen
        assert any("alla säger Gröpe" in text for _, text in seen)
        assert not any(who == "Gröpe" for who, _ in seen)
        page.evaluate("step(5)")
        return [text for _, text in seen]

    def day_two(expected, trace):
        page.evaluate("g.K.spar??={kavel:true};g.startStep(9);step(3)")
        page.evaluate("g.interactables().find(i=>i.id==='kalk').act()")
        page.locator("#opts button").last.click()
        assert trace in page.inner_text("#txt"), page.inner_text("#txt")
        page.evaluate("""() => {for(let i=0;i<9&&!document.querySelector('#dlg').hidden;i++)
            document.querySelector('#opts button:last-child').click()}""")
        if expected:
            page.evaluate("g.interactables().find(i=>i.id==='unaman').act()")
            said = []
            for _ in range(9):
                if page.is_hidden("#dlg"):
                    break
                said.append(page.inner_text("#txt"))
                page.locator("#opts button").last.click()
            assert any(expected in text for text in said), said

    ready("")
    seen = visit("altaret")
    assert any("vem av oss som har lånat mest" in text for text in seen)
    assert "Gunnar Gröpe. Det var det namnet vaktmästaren sa." in seen
    assert page.evaluate("""g.K.steg===5 && g.K.vaka==='altare' && !g.vaka.active && !g.people.grope.root.visible
        && JSON.parse(localStorage.getItem('sigfrid-1959-v1')).k2.vaka==='altare'""")
    day_two("mellan Gröpe och altaret", "Gröpe vägde den")

    ready("?spel=2")
    seen = visit("sjunga")
    assert "Sjung ni. Det låter fint härifrån." in seen
    assert not any("vaktmästaren sa" in text for text in seen)
    assert page.evaluate("g.K.steg===5 && g.K.vaka==='sjung'")
    day_two("började sjunga", "Gröpe vägde den")

    # En sparning från före vakan får det gamla samtalet.
    ready("?spel=3")
    day_two(None, "Gröpe kom hit i går")


def shore_resume(page, url):
    fixed_clock(page)
    page.emulate_media(reduced_motion="reduce")
    page.add_init_script("""if(!localStorage.getItem('sigfrid-1959-v1'))
        localStorage.setItem('sigfrid-1959-v1',JSON.stringify({st:8,k2:{steg:1}}))""")

    def ready():
        page.wait_for_function("!!window.sigfrid1008?.people.ylva", polling=100)
        page.evaluate("""window.g=sigfrid1008;window.t=performance.now();
            window.step=n=>{for(let i=0;i<n;i++)nextFrame(t+=50)};step(5)""")

    page.goto(url + "1008.html")
    ready()
    assert page.evaluate("g.near.id==='signal' && !g.film.active")
    page.tap("#journalBtn")
    page.tap("#replayFilm")
    page.evaluate("step(20)")
    assert page.is_visible("#skipFilm")
    page.tap("#skipFilm")
    page.evaluate("step(5)")
    assert page.evaluate("g.near.id==='signal' && !g.K.signal")
    x, y = page.evaluate("""() => {
        const pos=g.world.boat.position.clone();pos.y+=1.55;pos.project(g.camera);
        const box=document.querySelector('#cv').getBoundingClientRect();
        return [box.x+(1+pos.x)*box.width/2,box.y+(1-pos.y)*box.height/2];
    }""")
    page.touchscreen.tap(x, y)
    assert page.evaluate("g.K.signal")
    page.reload()
    ready()
    assert page.evaluate("g.K.signal && !g.film.active && g.near?.id!=='signal'")
    page.evaluate("step(210)")
    page.tap("#prompt")
    assert "häger" in page.inner_text("#txt")


def two_lanterns(page, url):
    """Äldre sparning, omtag vid porten och de två andra dialogvalen med mus."""
    fixed_clock(page)
    page.emulate_media(reduced_motion="reduce")
    page.add_init_script("""if(!localStorage.getItem('sigfrid-1959-v1'))
        localStorage.setItem('sigfrid-1959-v1',JSON.stringify({st:8,k2:{steg:2,signal:true}}))""")

    def ready():
        page.wait_for_function("!!window.sigfrid1008?.people.ylva", polling=100)
        page.evaluate("""window.g=sigfrid1008;window.t=performance.now();
            window.step=n=>{for(let i=0;i<n;i++)nextFrame(t+=50)};step(5)""")

    page.goto(url + "1008.html")
    ready()
    page.evaluate("g.people.player.root.position.set(-6.48,2.75,-4.16);step(6)")
    page.click("#prompt")
    page.evaluate("step(43)")
    assert page.evaluate("g.people.player.state.lift && !g.K.paired")
    page.click("#journalBtn")
    page.evaluate("step(60)")
    assert page.evaluate("!g.K.paired")
    page.keyboard.press("Escape")
    page.evaluate("step(54)")
    assert page.evaluate("g.K.paired")
    for choice, answer, memory in [(2, "hjalp", "erbjöd"), (3, "namn", "två tornen")]:
        page.reload()
        ready()
        assert "Tala med bröderna" in page.inner_text("#prompt")
        page.click("#prompt")
        assert page.inner_text("#who") == "Unaman"
        for _ in range(2):
            page.click("#opts .main")
        page.click(f"#opts button:nth-child({choice})")
        for _ in range(10):
            if "Låt främlingen" in page.inner_text("#txt"):
                break
            page.click("#opts .main")
        page.evaluate("step(22)")
        assert page.evaluate("g.people.unaman.state.reach>.8 && g.people.vinaman.state.gesture>.8")
        page.click("#opts .main")
        page.click("#opts .main")
        page.evaluate("step(95)")
        assert page.evaluate("g.K.steg===3 && g.K.svarVidPorten") == answer
        page.click("#journalBtn")
        assert memory in page.inner_text("#entry")
        if choice == 2:
            page.evaluate("""const key='sigfrid-1959-v1',s=JSON.parse(localStorage.getItem(key));
                s.k2={steg:2,signal:true,paired:true};localStorage.setItem(key,JSON.stringify(s))""")


def vassen(page, url):
    """Från vassen till hornsignalen utan att hoppa över en scen eller byta sparning."""
    fixed_clock(page)
    page.emulate_media(reduced_motion="no-preference")
    page.add_init_script("""localStorage.setItem('lykta-ljud','false');
        localStorage.setItem('sigfrid-1959-v1',JSON.stringify({st:8,inv:['card'],reply:'school'}))""")
    page.goto(url + "1008.html")
    page.wait_for_function("!!window.sigfrid1008?.people.ylva", polling=100)
    page.evaluate("""() => {
      const g=window.g=sigfrid1008, p=g.people.player.root.position, frame=nextFrame;
      let t=performance.now();
      window.step=n=>{for(let i=0;i<n;i++)frame(t+=50)};
      window.finishTalk=()=>{
        for(let i=0;i<20&&!document.getElementById('dlg').hidden;i++)
          document.querySelector('#opts button').click();
      };
      // Flytta bara mellan platserna. Använd spelets vanliga interaktion på varje plats.
      window.visit=id=>{
        const item=g.interactables().find(i=>i.id===id);
        if(!item)throw Error('Saknas i steg '+g.K.steg+': '+id);
        p.copy(item.pos());step(3);
        if(g.near?.id!==id)throw Error('Vid '+id+' hittades '+g.near?.id);
        g.use();finishTalk();
      };
      step(10);window.start=p.clone();
    }""")
    assert page.evaluate("g.K.steg===1 && !g.film.active && !g.world.boat.visible")
    page.keyboard.down("s")
    page.evaluate("step(3)")
    page.keyboard.up("s")
    assert page.evaluate("g.people.player.root.position.distanceTo(start)>.05 && !g.people.gunnar.root.visible")
    page.evaluate("step(165);window.waiting=g.world.boat.position.clone();step(160)")
    assert page.evaluate("""g.near?.id==='signal' && g.world.boat.visible &&
        waiting.distanceTo(g.world.boat.position)<.05 && !g.K.signal""")
    page.keyboard.press("e")
    page.evaluate("step(25)")
    assert page.evaluate("""g.people.player.state.lift && JSON.parse(localStorage.getItem('sigfrid-1959-v1')).k2.signal""")
    page.evaluate("step(185)")
    assert page.evaluate("g.near?.id==='gunnar' && g.world.boat.position.distanceTo(waiting)>10")
    page.keyboard.press("e")
    assert "häger" in page.inner_text("#txt")
    page.evaluate("""() => {
        for(let i=0;i<4;i++)document.querySelector('#opts button').click();
    }""")
    assert page.inner_text("#who") == "Gunnar" and "Jag heter Gunnar" in page.inner_text("#txt")
    page.evaluate("finishTalk();step(650)")
    assert page.evaluate("g.K.steg===2")
    # Bröderna väntar tills spelaren har hunnit se lågorna svara varandra.
    page.evaluate("step(35)")
    marker = page.get_by_text("Kyrkporten", exact=True).bounding_box()
    page.mouse.click(marker["x"] + marker["width"]/2, marker["y"] + marker["height"]/2)
    page.evaluate("step(480)")
    assert page.evaluate("!g.K.paired")
    assert page.evaluate("g.near?.id==='threshold'")
    page.keyboard.press("l")
    page.evaluate("step(29)")
    assert page.is_hidden("#dlg") and page.evaluate("""() => {
        const lamps=g.scene.children.filter(c=>c.name==='Sigfrids lykta');
        const flame=l=>l.children.find(c=>c.isSprite);
        return g.people.player.state.lift && lamps.length===2 &&
            lamps.every(l=>flame(l).scale.y>.74 && Math.abs(l.position.clone().project(g.camera).x)<.95) &&
            Math.abs(flame(lamps[0]).scale.y-flame(lamps[1]).scale.y)<.001;
    }""")
    page.evaluate("step(100)")
    assert page.evaluate("g.camera.position.distanceTo(g.people.player.root.position)<3.35")
    page.keyboard.down("x")
    page.evaluate("step(8)")
    page.keyboard.up("x")
    assert page.evaluate("g.camera.position.distanceTo(g.people.player.root.position)>4")
    assert page.is_hidden("#dlg") and page.evaluate("g.K.paired && g.near?.id==='threshold'")
    page.keyboard.press("e")
    assert page.inner_text("#who") == "Unaman"
    page.evaluate("finishTalk();step(12)")
    assert page.evaluate("g.K.steg===3 && g.people.vinaman.state.speed>0")
    page.evaluate("step(95);visit('unaman')")
    assert page.is_visible("#bellPanel")
    assert page.evaluate("!g.people.player.root.visible")
    page.keyboard.press("Space")
    # Repet går att dra med musen. Släpps det sent räknas slaget som långt.
    page.mouse.move(495, 260)
    page.mouse.down()
    page.mouse.move(495, 380, steps=3)
    page.evaluate("step(4)")
    assert page.evaluate("Math.abs(g.world.bell.rotation.x)>.05")
    page.mouse.up()
    page.keyboard.press("Space", delay=600)
    page.wait_for_selector("#dlg")
    page.evaluate("""finishTalk();visit('sunaman');
        for(const sound of ['artag','svala','klocka','vind'])visit('ton-'+sound);
        visit('sunaman')""")
    page.wait_for_function("document.querySelector('#toneHint').textContent.startsWith('Svara')", polling=100)
    # En fel ton börjar om sången. Siffertangenterna spelar den rätta följden.
    page.keyboard.press("1")
    assert "börjar om" in page.inner_text("#toneHint")
    page.wait_for_function("document.querySelector('#toneHint').textContent.startsWith('Svara')", polling=100)
    for key in "3412":
        page.keyboard.press(key)
    page.wait_for_selector("#dlg")
    assert page.evaluate("g.K.steg===4 && g.vaka.active")
    page.evaluate("finishTalk()")
    page.wait_for_function("g.K.steg===5 && document.querySelector('#fade').hidden", polling=100)
    assert page.evaluate("g.K.vaka==='altare' && !g.vaka.active")
    page.evaluate("visit('tyke');step(200);visit('unaman')")
    page.wait_for_selector("#dlg")
    page.evaluate("finishTalk()")
    page.wait_for_selector("#nextDay")
    page.click("#nextDay")
    page.wait_for_function("g.K.steg===8 && document.querySelector('#fade').hidden", polling=100)
    page.evaluate("visit('ylva')")
    for letter in "kunarkalar":
        page.click(f'#runes [aria-label="Runan {letter}"]')
    page.click("#meaning button:nth-child(2)")
    page.evaluate("finishTalk()")
    page.wait_for_function("g.K.steg===9 && document.querySelector('#fade').hidden", polling=100)
    page.evaluate("visit('ylva')")
    page.click("#compare")
    # Dra tråden från det ena papperet till det andra.
    page.locator("#traces [value=kavel]").drag_to(page.locator("#traces [value=ylva]"), steps=5)
    assert page.locator("#traces [aria-pressed=true]").count() == 2
    assert page.get_attribute(".clueBoard .yarn", "d").startswith("M")
    page.click("#keepPair")
    page.keyboard.press("Escape")
    page.evaluate("visit('gunnar')")
    assert page.evaluate("g.K.steg===10 && g.S.reply==='school' && g.K.bevis==='ylva'")
    assert "Hov" in page.inner_text("#goal")


def budkavel(page, url):
    fixed_clock(page)
    page.emulate_media(reduced_motion="reduce")
    page.add_init_script("""
        for(const [id,sag] of [[2,'ja'],[3,'nej']]){
            const key='sigfrid-1959-v1-'+id;
            if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
              st:8,inv:['draw','card'],reply:'school',k2:{steg:7,sag,slut:id===2,klocka:true}
            }));
        }
    """)

    def ready():
        page.wait_for_function("!!window.sigfrid1008?.people.ylva", polling=100)
        page.evaluate("""window.g=sigfrid1008;window.time=performance.now();
            window.tick=()=>nextFrame(time+=50);tick();
            window.visit=id=>{
                const item=g.interactables().find(i=>i.id===id);
                const p=item.pos();
                if(!g.world.walkable(p.x,p.z))throw Error('Unreachable '+id);
                g.people.player.root.position.copy(p);tick();
                if(g.near?.id!==id)throw Error('Wrong prompt '+id);
            };void 0;""")

    def visit(name):
        page.evaluate("id=>visit(id)", name)
        page.tap("#prompt")

    def advance():
        for _ in range(12):
            if page.is_hidden("#dlg"):
                return
            page.tap("#opts .main")
        raise AssertionError("Dialog still open")

    def runes(letters):
        for letter in letters:
            page.tap(f'#runes [aria-label="Runan {letter}"]')

    for slot, proof in [(2, "bat"), (3, "ylva")]:
        page.goto(url + "1008.html?spel=" + str(slot))
        ready()
        page.tap("#daybreak")
        assert page.evaluate("g.K.steg===8 && g.people.ylva.root.visible")
        visit("ylva")
        advance()
        runes("fkunar")
        assert page.evaluate("g.K.runor===5")
        page.reload()
        ready()
        visit("kavel")
        assert page.inner_text("#letters").replace("\n", "") == "kunar"
        runes("kalar")
        page.tap("#meaning button:first-child")
        assert page.is_visible("#staff") and page.evaluate("g.K.steg===8")
        page.tap("#meaning button:nth-child(2)")
        advance()
        assert page.evaluate("g.K.steg===9 && g.K.spar.kavel")
        assert page.evaluate("!g.world.tykeTools.visible && !g.people.tyke.state.sharpening")
        for item in ["kalk", "tyke", proof]:
            visit(item)
            advance()
        page.tap("#compare")
        page.tap("#traces [value=kniv]")
        page.tap("#traces [value=kavel]")
        assert page.is_hidden("#keepPair") and "Kniven" in page.inner_text("#deduction")
        page.tap(f"#traces [value={proof}]")
        page.tap("#keepPair")
        page.keyboard.press("Escape")
        page.reload()
        ready()
        assert page.evaluate("id=>g.K.bevis===id && g.K.spar.kalk && g.K.spar.kniv", proof)
        visit("gunnar")
        assert ("båt" if proof == "bat" else "metspö") in page.inner_text("#txt")
        advance()
        assert page.evaluate("g.K.steg===10 && g.S.reply==='school' && g.S.inv.includes('card')")
        assert page.evaluate("g.K.sag") == ("ja" if slot == 2 else "nej")
        assert "Hov" in page.inner_text("#goal")
        page.tap("#stayDay")
        assert page.is_hidden("#hornEnd")
    page.tap("#journalBtn")
    page.once("dialog", lambda dialog: dialog.accept())
    with page.expect_navigation():
        page.tap("#restart")
    assert page.evaluate("""()=>{const read=id=>JSON.parse(localStorage.getItem('sigfrid-1959-v1-'+id));
        return read(2).k2.steg===10 && read(3).k2.steg<2 && !read(3).k2.spar && read(3).st===8}""")


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                     args=["--enable-unsafe-swiftshader"])
        for test in (menu_music, churchyard_audio, strollers, investigation, controls, photographer, scaffold, flames, doorway, sacristy, chapter, chapter_two, rowing, passage, vassen, vakan, neighbours, shore_resume, two_lanterns, budkavel, mobile, time_travel, courier):
            touch = test in (shore_resume, rowing, budkavel, investigation, controls, mobile, doorway, sacristy, flames, scaffold, photographer)
            viewport = {"width": 390, "height": 844} if touch else {"width": 990, "height": 720}
            page = browser.new_page(viewport=viewport, has_touch=touch)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            test(page, f"http://127.0.0.1:{server.server_port}/")
            assert not errors, errors
            page.close()
            print(test.__name__, "OK")
        browser.close()
        server.shutdown()
