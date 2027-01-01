"""Run after npm run build. No site deploy, real network requests or customer data."""
import subprocess
import sys
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
OUT = ROOT / "preview-output"
OUT.mkdir(exist_ok=True)
PDF = OUT / "Deconart.pdf"
HTML = OUT / "Deconart-Menu.html"
URL = "https://deconart.ge/menu.html"


def check(browser, offline=False):
    errors, posts, requests = [], [], []
    context = browser.new_context(viewport={"width": 390, "height": 844},
                                  service_workers="block", offline=offline)
    page = context.new_page()
    page.set_default_timeout(8000)
    page.on("pageerror", lambda error: errors.append(str(error)))

    def mock(route):
        req = route.request
        parsed = urlparse(req.url)
        if parsed.hostname != "deconart.ge" or offline:
            errors.append("Unexpected network request " + req.url)
            return route.abort()
        if req.method == "POST" and parsed.path == "/":
            posts.append(parse_qs(req.post_data))
            return route.fulfill(status=200, body="mock")
        requests.append(parsed.path)
        file = (DIST / parsed.path.lstrip("/")).resolve()
        if DIST in file.parents and file.is_file():
            return route.fulfill(path=str(file))
        errors.append(parsed.path)
        route.abort()

    def snapshot(name):
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        if not offline:
            page.screenshot(path=OUT / (name + ".png"))

    def price(amount):
        assert page.inner_text("#sum") == f"{amount:,} ₾", page.inner_text("#sum")

    def ready():
        page.evaluate("document.fonts.ready")
        page.evaluate("Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode()))")

    context.route("https://**/*" if offline else "**/*", mock)
    url = HTML.as_uri() if offline else URL
    page.goto(url)
    ready()
    assert not any("/finishes/" in path for path in requests)
    snapshot("Menu-Mobile")
    page.set_viewport_size({"width": 1380, "height": 980})
    assert page.locator("#directory > *").count() == 9
    assert page.locator("#directory").evaluate("el=>getComputedStyle(el).gridTemplateColumns.split(' ').length") == 3
    if not offline:
        page.locator("#directory").screenshot(path=OUT / "Directory.png")
    page.click('#directory a[href="#wall"]')
    page.set_viewport_size({"width": 375, "height": 820})
    assert not errors, errors
    page.click("#kinds button:last-child")
    assert page.is_visible("#reference") and page.is_hidden("#areaPlans") and page.is_hidden("#design")
    assert page.get_attribute("#reference a","href")=="https://m.me/61588337703082"
    assert page.inner_text("#sum")=="შესაფასებელია"
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    if not offline:
        page.locator("#wallFinish").screenshot(path=OUT/"Custom-Wall.png",style=".mobile.row{display:none!important}")
    page.click("#mobileAdd")
    page.wait_for_selector("#cartItems .cartItem")
    assert "0 ₾" not in page.inner_text("#cartItems")
    page.click(".mobile .callback")
    assert page.is_visible("#sendReference")
    assert "დეკორი ფოტოს მიხედვით" in page.input_value("#payload") and "შესაფასებელია" in page.input_value("#payload")
    page.click("#dismiss")
    page.click('article nav a[href="#menu"]')
    page.click('#directory a[href="#floor"]')
    page.fill("#area","20")
    price(3200)
    assert "შესაფასებელია" in page.inner_text("#lines")
    page.click("#mobileAdd")
    page.wait_for_selector("#cartItems .cartItem:nth-child(2)")
    price(3200)
    page.click("#reset")
    page.set_viewport_size({"width": 1380, "height": 980})
    page.click('#directory a[href="#wall"]')
    page.click("#roomMeasure summary")
    for key,val in zip(("lengthM","widthM","heightM","openingsM"),("5","4","2.7","3.6")):
        page.fill("#"+key,val)
    assert "45 მ²" in page.inner_text("#roomResult")
    assert page.inner_text("#roomResult").count("20 მ²")==2
    if not offline:
        page.locator("#roomMeasure").screenshot(path=OUT/"Room-meter.png",style=".mobile.row{display:none!important}")
    page.fill("#openingsM","49")
    assert page.is_disabled("#useRoomArea")
    page.fill("#openingsM","3.6")
    page.click("#useRoomArea")
    price(4500)
    page.click('#dimensions summary')
    page.fill('#dimA', '7')
    page.fill('#dimB', '5')
    page.click('#applyDims')
    assert page.input_value('#area') == '35'
    price(3500)
    page.click('#quickRates')
    page.locator('#rateGroups summary').first.click()
    assert '100 ₾/მ²' in page.inner_text('#rateGroups')
    page.click('#showPosts')
    page.locator('#posts summary').first.click()
    assert '10 მ²' in page.inner_text('#posts')
    price(3500)
    snapshot("Guides")
    page.locator('#posts summary').first.click()
    page.locator('#rateGroups summary').first.click()
    page.set_viewport_size({"width": 390, "height": 844})
    page.click('article nav a:first-child')
    page.wait_for_selector('#menuHome #directory')
    page.click('#directory a[href="#shower"]')
    page.wait_for_selector("#tilePrep")
    if not offline:
        page.set_viewport_size({"width": 320, "height": 750})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.set_viewport_size({"width": 390, "height": 844})
    price(3750)
    assert not page.is_checked("#addTub")
    page.check("#addTub")
    price(10150)
    assert page.get_attribute("#hero","data-key").startswith("bath-")
    for i,total in enumerate([8900,10150,10750,11500]):
        page.locator("#sizes button").nth(i).click()
        price(total)
    page.locator("#sizes button").nth(1).click()
    page.check("#water")
    price(10690)
    assert "9 მ² × 60 ₾ = 540 ₾" in page.inner_text("#waterText")
    assert page.input_value("#waterArea")=="9"
    page.click("#waterLess")
    price(10630)
    page.click("#waterMore")
    page.click("#waterMore")
    price(10750)
    page.fill("#waterArea","0")
    assert page.is_disabled("#mobileAdd")
    page.fill("#waterArea","8.5")
    price(10660)
    page.uncheck("#addTub")
    price(4260)
    page.click("#mobileAdd")
    page.wait_for_selector(".cartItem")
    page.reload()
    page.wait_for_selector(".cartItem")
    price(4260)
    page.evaluate("previewCart(encodeCart())")
    assert "4,260" in page.inner_text("#incomingSum")
    page.click("#useQuote")
    page.locator("[data-edit]").first.click()
    page.wait_for_selector("#waterArea")
    assert page.input_value("#waterArea")=="8.5"
    page.fill("#waterArea","9")
    price(4290)
    if not offline:
        page.locator("#waterBox").screenshot(path=OUT/"Hydro.png",style=".mobile.row{display:none!important}")
    page.locator("#sizes button").first.click()
    assert page.input_value("#waterArea")=="7"
    price(2920)
    page.locator("#sizes button").nth(1).click()
    price(4290)
    page.check("#addTub")
    page.uncheck("#water")
    if not offline:
        page.locator("#tubOption").screenshot(path=OUT/"Tub-option.png",style=".mobile.row{display:none!important}")
    page.uncheck("#addTub")
    page.click("#mobileAdd")
    page.wait_for_selector(".cartItem")
    page.locator("#cartItems [data-index]").first.click()
    page.click('article nav a:first-child')
    page.click('#directory a[href="#shower"]')
    page.wait_for_selector("#tilePrep")
    price(3750)
    assert "14 მ²" not in page.inner_text("#sizes")
    assert page.locator("#included svg").count() == 5
    page.locator("#sizes button").first.click()
    price(2500)
    page.click("#packageDetails summary")
    assert "14 მ²" in page.inner_text("#scope")
    page.click("#packageDetails summary")
    page.locator("#sizes button").nth(1).click()
    if not offline:
        page.locator("#measure").screenshot(path=OUT / "Shower.png")
    page.check("#tilePrep")
    price(3925)
    page.click("#designTitle")
    page.wait_for_selector("#finishes img")
    ready()
    assert page.locator("#finishes img").count() == 6
    page.locator("#finishes button").last.click()
    page.locator("#sageChoices button").last.click()
    ready()
    assert "ხორკლიანი" in page.inner_text("#designTitle")
    assert "Palazzo" not in page.inner_text("#lines")
    page.check("#sageCustom")
    assert page.is_visible("#colors")
    page.uncheck("#sageCustom")
    assert page.is_hidden("#colors")
    assert page.locator("#sageChoices img").count() == 3
    page.locator("#finishes button").first.click()
    page.click("#nextSpace")
    page.click('#directory a[href="#floor"]')
    page.wait_for_selector("#area")
    page.check("#tilePrep")
    price(7825)
    plans = page.locator("#areaPlans button")
    assert plans.locator("svg.art").count()==4
    assert plans.first.locator("path[fill]").count()==1
    assert page.locator("#tileRow svg.art").count()==1
    plans.nth(3).click()
    price(7225)
    assert page.is_hidden("#tileRow")
    plans.first.click()
    page.check("#tilePrep")
    page.click("#mobileAdd")
    page.wait_for_selector(".cartItem")
    page.reload()
    page.wait_for_selector(".cartItem")
    price(7825)
    page.locator("[data-edit]").first.click()
    page.wait_for_selector("#tilePrep")
    assert page.is_checked("#tilePrep")
    price(7825)
    page.uncheck("#tilePrep")
    price(7650)
    page.click("#mobileAdd")
    page.wait_for_selector(".cartItem")
    assert page.locator(".cartItem").count() == 2
    price(7650)
    page.locator("[data-edit]").first.click()
    page.check("#tilePrep")
    page.click("#mobileAdd")
    page.wait_for_selector(".cartItem")
    price(7825)
    page.locator("#payments button").nth(1).click()
    if not offline:
        page.evaluate("Object.defineProperty(navigator,'share',{value:async data=>window.shared=data})")
        page.click("#shareQuote")
        assert page.evaluate("shared.text.includes('7,825') && !shared.text.includes('555000000')")
        page.locator("#payments").screenshot(path=OUT / "Bank.png")
        page.locator("#cartItems").screenshot(path=OUT / "Cart.png")
        page.goto(url + "#menu")
        page.wait_for_selector("#menuHome #directory")
        page.locator("#priceGuide").screenshot(path=OUT / "Services.png")
        page.click("#basket")
        page.wait_for_selector("#payments")
    page.reload()
    page.wait_for_selector(".cartItem")
    assert page.locator("#payments button").nth(1).get_attribute("aria-pressed")=="true"
    page.click("#transferTitle")
    page.wait_for_function("document.getElementById('shareCode').value.length>0")
    link=page.input_value("#shareCode")
    assert "555000000" not in link and "file:" not in link
    assert link.startswith("DA1-" if offline else URL+"#quote=DA1-")
    if offline:
        (OUT/"Example.html").write_text(f'<!doctype html><html lang="ka"><meta charset="utf-8"><title>Decon Art · 7 825 ₾</title><meta http-equiv="refresh" content="0;url=Deconart-Menu.html#quote={link}"><a href="Deconart-Menu.html#quote={link}">გათვლის ნახვა</a></html>')
        page.click("#receive summary")
        page.fill("#incoming",link)
        page.click("#readCode")
    else:
        page.goto(link)
    page.wait_for_selector("#quotePreview[open]")
    assert "7,825" in page.inner_text("#incomingSum")
    assert "15,650" in page.inner_text("#mergeHint")
    assert "განმეორდება" in page.inner_text("#mergeHint")
    page.locator('#incomingRows summary').first.click()
    assert "35 ₾" in page.inner_text("#incomingRows")
    page.locator('#incomingRows summary').first.click()
    if not offline:
        page.locator("#quotePreview").screenshot(path=OUT/"Quote-preview.png")
    page.click("#mergeQuote")
    page.wait_for_function("document.querySelectorAll('.cartItem').length===4")
    price(15650)
    page.click("#undoRemove")
    price(7825)
    page.click("#reset")
    page.wait_for_selector("body.emptyMenu")
    page.click("#undoRemove")
    page.wait_for_selector(".cartItem")
    price(7825)
    assert page.locator("#payments button").nth(1).get_attribute("aria-pressed")=="true"
    if not page.locator("#receive").evaluate("e=>e.open"):page.click("#receive summary")
    page.fill("#incoming","DA1-not-a-quote")
    page.click("#readCode")
    assert "უცვლელია" in page.inner_text("#readError")
    price(7825)
    page.click(".mobile .callback")
    payload = page.input_value("#payload")
    assert "ნაწილ-ნაწილ" in payload and payload.count("35 ₾") == 2
    if offline:
        assert "SMS" in page.inner_text("#send")
    else:
        page.fill("#number", "555000000")
        page.click("#send")
        page.wait_for_function("document.querySelector('#send').textContent.includes('✓')")
        assert len(posts) == 1 and "7,825" in posts[0]["estimated_total"][0]
        assert "20 მ²" in posts[0]["project_quantity"][0]
    page.click("#dismiss")
    if not offline:
        page.evaluate("exportPaper()")
        ready()
        page.pdf(path=OUT / "Estimate.pdf", prefer_css_page_size=True, print_background=True)
        page.set_viewport_size({"width": 1340, "height": 900})
        snapshot("Menu-Desktop")
        page.goto(url + "#catalog")
        page.wait_for_function("document.querySelectorAll('.paper .page').length===4")
        ready()
        page.pdf(path=PDF, prefer_css_page_size=True, print_background=True)
    page.set_viewport_size({"width": 390, "height": 844})
    page.goto(url + "#menu")
    page.wait_for_selector("#menuHome #directory")
    page.click("#reset")
    page.wait_for_selector("body.emptyMenu")
    page.click('#directory a[href="#bath"]')
    page.wait_for_selector("#bathPrice")
    assert page.is_checked("#addTub")
    page.uncheck("#addTub")
    price(3750)
    page.check("#addTub")
    assert page.get_attribute("#hero","data-key") == "bath-stone8"
    for i,key in [(0,"bath-sand8"),(2,"bath-sage8"),(1,"bath-stone8")]:
        page.locator("#bathLooks button").nth(i).click()
        assert page.get_attribute("#hero","data-key")==key
        page.locator("#hero").evaluate("i=>i.decode()")
        price(10150)
    page.check("#askShelves")
    assert "3 × 30" in page.inner_text("#lines")
    price(10150)
    page.uncheck("#askShelves")
    page.click("#layoutPanel summary")
    assert page.locator("#layoutPanel img").evaluate_all("imgs=>imgs.length===2 && Promise.all(imgs.map(i=>i.decode())).then(()=>true)")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.click("#layoutPanel summary")
    price(10150)
    assert page.is_visible("#waterLabel") and "ჰიდროიზოლაცია" in page.inner_text("#included")
    if not offline:
        page.locator("#measure").screenshot(path=OUT / "Bath-package.png")
    page.locator("#accentViews button").last.click()
    page.wait_for_selector('#hero[data-key="bath-ceramic-v7"]',state="attached")
    page.check("#askAccent")
    page.check("#askShelves")
    page.locator("#bathLooks button").last.click()
    assert "ხის ეფექტის კერამიკა" in page.inner_text("#lines")
    page.locator("#accentViews button").last.click()
    price(10150)
    assert "ხის ეფექტის კერამიკა" in page.inner_text("#lines")
    assert page.locator("#smartToggle,#smartBox").count()==0
    assert page.is_hidden("#smartLink")
    page.click("#mobileAdd")
    page.wait_for_selector(".cartItem")
    page.reload()
    page.wait_for_selector(".cartItem")
    price(10150)
    tub_code=page.evaluate("encodeCart()")
    page.evaluate("code=>previewCart(code)",tub_code)
    assert "10,150" in page.inner_text("#incomingSum")
    page.click("#useQuote")
    price(10150)
    assert "Smart Door" not in page.inner_text("#cartItems")
    page.evaluate("""()=>{
      const key='deconart-cart-v1', [q]=JSON.parse(sessionStorage.getItem(key));
      const old=structuredClone(q);
      old.choice.page=7;old.scene='bed-v3';old.deviceCost=89;old.lines=[['Smart Door · D60',89]];old.total=89;
      q.deviceCost=89;q.total+=89;q.lines.push(['Smart Door · D60',89]);q.desc='Smart Door · Test · '+q.desc+' · სავარაუდო ფასები';
      sessionStorage.setItem(key,JSON.stringify([q,old]))
    }""")
    page.reload()
    page.wait_for_selector('#oldDevices')
    price(10150)
    assert page.locator('.cartItem').count()==1
    assert 'Smart Door' not in page.inner_text('#cartItems')
    assert '3 × 30' in page.inner_text('#cartItems')
    page.locator("[data-duplicate]").first.click()
    price(20300)
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.locator("#cartItems [data-index]").last.click()
    price(10150)
    page.click("#undoRemove")
    price(20300)
    page.locator("#cartItems [data-index]").last.click()
    price(10150)
    page.click("[data-edit]")
    page.wait_for_selector("#askAccent")

    assert page.is_checked("#askAccent")
    assert page.is_checked("#askShelves")
    page.uncheck("#askShelves")
    assert page.get_attribute("#hero","data-key") == "bath-ceramic-v7"
    page.uncheck("#askAccent")

    price(10150)
    page.click("#mobileAdd")
    page.wait_for_selector(".cartItem")
    page.click("#reset")
    page.wait_for_selector("body.emptyMenu")
    assert page.locator("#smartLink img").evaluate("el=>el.decode().then(()=>el.naturalWidth>0)")
    assert page.locator("#stories + #smartLink + #backTop").count()==1
    assert "ერთსაძინებლიანი ბინა" in page.inner_text("#smartLink")
    amounts = [2*63+2*85+97,334,2*150,round(43*1.15)]
    assert page.locator(".sdPrices b").all_text_contents()==[f"{n} ₾" for n in amounts]
    assert page.inner_text(".sdTotal b")==f"≈ {sum(amounts):,} ₾".replace(",", " ")
    assert "მონტაჟი და გამართვა ფასში არ შედის" in page.inner_text("#smartLink")
    assert page.locator("#smartLink").evaluate("el=>el.scrollWidth<=el.clientWidth")
    assert page.get_attribute("#smartLink","href")==("Smart-Door-Home.html" if offline else "https://smartdoor.ge/collections/smart-home-components")
    for width in (320,390,768):
        page.set_viewport_size({"width":width,"height":844})
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.set_viewport_size({"width":390,"height":844})
    if not offline:
        page.locator("#smartLink").screenshot(path=OUT/"Smart-Home.png",style=".mobile.row{display:none!important}")
    page.click('#menuHome a[href="#wall"]')
    page.fill("#area", "10")
    price(2500)
    if not offline:
        page.goto("https://deconart.ge/index.html")
        page.emulate_media(reduced_motion="reduce")
        page.locator("#sageLab button").first.click()
        assert "ღია" in page.inner_text("#sageCaption")
        page.locator("#sageLab button").last.click()
        assert "ხორკლიანი" in page.inner_text("#sageCaption")
        page.locator("#sageLab button").nth(1).click()
        page.locator(".hero-art").screenshot(path=OUT / "Sage-Mobile.png")
        assert page.locator(".roomLinks svg .clay").count() == 8
        assert page.locator(".roomLinks a").count() == 8
        assert page.locator(".roomLinks").evaluate("el=>el.scrollWidth <= el.clientWidth")
        page.set_viewport_size({"width": 1180, "height": 830})
        page.locator(".hero-art").screenshot(path=OUT / "Sage.png")
        page.locator("#roomCalculator").screenshot(path=OUT / "Website.png")
        page.locator("#sageLab button").last.click()
        page.click('.hero-price[data-room="floor"]')
        page.wait_for_selector('#hero[data-key="floor-v3"]')
        assert "Forest Sage · ხორკლიანი" in page.inner_text("#designTitle")
        page.goto("https://deconart.ge/index.html#roomCalculator")
        page.click('.roomLinks a[href="menu.html#doors"]')
        page.wait_for_selector('#hero[data-key="doors-smoked"]')
        page.goto(url+"#floor")
        page.wait_for_selector('#hero[data-key="floor-v3"]')
    page.goto(url+"#menu")
    page.wait_for_selector("#menuHome #directory")
    page.evaluate("code=>previewCart(code)",link)
    page.wait_for_selector("#quotePreview[open]")
    page.click("#useQuote")
    page.wait_for_selector(".cartItem")
    price(7825)
    assert page.locator("#cartItems .cartItem").count()==2
    assert page.locator('#payments [aria-pressed="true"]').count()==0
    fresh=context.new_page()
    fresh.on("pageerror",lambda error:errors.append(str(error)))
    fresh.set_viewport_size({"width":320,"height":750})
    fresh.goto((OUT/"Example.html").as_uri() if offline else link)
    fresh.wait_for_selector('#quotePreview[open]',timeout=6000)
    assert fresh.is_hidden('#mergeQuote')
    assert fresh.evaluate('document.getElementById("quotePreview").scrollWidth<=document.getElementById("quotePreview").clientWidth')
    fresh.click("#useQuote")
    fresh.wait_for_selector(".cartItem")
    assert fresh.inner_text("#sum")=="7,825 ₾"
    fresh.close()
    assert not errors, errors
    context.close()
    print("PASS", "portable" if offline else "web preview")


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(args=["--disable-gpu", "--renderer-process-limit=1"])
    check(browser)
    subprocess.run([sys.executable, str(ROOT / "scripts/portable.py"), HTML, PDF], check=True)
    check(browser, offline=True)
    browser.close()
