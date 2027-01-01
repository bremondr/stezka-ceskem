# Dohraje partii v sestavené verzi docs/index.html. Spuštění: python3 testy/vydani.py
import asyncio, pathlib, os
from playwright.async_api import async_playwright
U = pathlib.Path(__file__).resolve().parent.parent.joinpath('docs/index.html').as_uri()
OUT = os.environ.get('SNIMKY', '/tmp')
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
    g = await b.new_page(viewport={'width': 390, 'height': 900}); er = []
    g.on('pageerror', lambda e: er.append(str(e)))
    await g.goto(U, wait_until='domcontentloaded'); await g.wait_for_timeout(500)
    assert await g.is_visible('#h-st'); await g.screenshot(path=f'{OUT}/v1.png')
    await g.select_option('#h-bo', '2'); await g.select_option('#h-ci', 'v4'); await g.click('#h-st')
    for i in range(2): await g.locator('#h-vo .kb').nth(i).click()
    await g.click('[data-a=nechat]')
    for T in range(200):
      await g.wait_for_function("HRAT.stav().na==0||HRAT.stav().faze=='konec'", timeout=30000)
      if await g.evaluate("HRAT.stav().faze=='konec'"): break
      for _ in range(2): await g.click('[data-a=balik]')
      for _ in range(2):
        for i in range(await g.locator('#h-ru .kb').count()):
          if await g.locator('#h-ru .kb').nth(i).is_disabled(): break
          await g.locator('#h-ru .kb').nth(i).click()
          if await g.locator('#h-us .slot').count():
            if T == 2 and _ == 0: await g.screenshot(path=f'{OUT}/v2.png', full_page=True)
            await g.locator('#h-us .slot').first.click(); break
      if await g.locator('[data-a=uzavrit]').count(): await g.click('[data-a=uzavrit]')
      await g.click('[data-a=konec]')
      while await g.evaluate("HRAT.stav().faze=='odhod'&&HRAT.stav().na==0"): await g.locator('#h-ru .kb').first.click()
      if T == 1: await g.reload(wait_until='domcontentloaded'); assert await g.is_visible('#h-hra')
    await g.fill('#h-po', 'zkouška'); await g.click('#h-ul'); print(await g.input_value('#vystup')); print(await g.inner_text('#h-us2'))
    await g.click('nav a[href="#pravidla"]'); await g.wait_for_timeout(200)
    t = await g.inner_text('#pravidla'); assert 'Zápisky' not in t and 'Podmínka výpravy' in t and not await g.is_visible('#hrat')
    await g.screenshot(path=f'{OUT}/v3.png', full_page=True)
    assert await g.evaluate('document.documentElement.scrollWidth') <= 390
    print('chyby', er); await b.close(); assert not er
asyncio.run(main())
