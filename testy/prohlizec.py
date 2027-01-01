# Projde herní mód i Zkusit úsek v prohlížeči. Spuštění: python3 testy/prohlizec.py (potřebuje playwright a Chrome)
import asyncio, pathlib, os
from playwright.async_api import async_playwright
U = pathlib.Path(__file__).resolve().parent.parent.joinpath('index.html').as_uri()
OUT = os.environ.get('SNIMKY', '/tmp')
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
    g = await b.new_page(viewport={'width': 720, 'height': 1300}); er = []
    g.on('pageerror', lambda e: er.append(str(e)))
    await g.goto(U + '#hrat', wait_until='domcontentloaded'); await g.wait_for_timeout(500)
    for vyp, text in (('v4', 'Týden'), ('v6', 'Vlak')):
      await g.select_option('#h-ci', vyp); await g.click('#h-st')
      assert text in await g.inner_text('#h-pd')
      assert await g.locator('[data-a=nechat]').is_disabled()
      for i in range(2): await g.locator('#h-vo .kb').nth(i).click()
      await g.click('[data-a=nechat]'); zad = False
      for T in range(200):
        await g.wait_for_function("HRAT.stav().na==0||HRAT.stav().faze=='konec'", timeout=30000)
        if await g.evaluate("HRAT.stav().faze=='konec'"): break
        if T == 1:
          await g.click('[data-a=dzad]'); assert 'Nenechat' in await g.inner_text('#h-tl'); await g.click('[data-a=nechat]')
        else:
          for _ in range(2): await g.click('[data-a=balik]')
        for _ in range(2):
          for i in range(await g.locator('#h-ru .kb').count()):
            if await g.locator('#h-ru .kb').nth(i).is_disabled(): break
            await g.locator('#h-ru .kb').nth(i).click()
            if await g.locator('#h-us .slot').count():
              if T == 4 and _ == 0: await g.screenshot(path=f'{OUT}/hra-{vyp}.png', full_page=True)
              await g.locator('#h-us .slot').first.click(); break
        if await g.locator('[data-a=uzavrit]').count(): await g.click('[data-a=uzavrit]')
        await g.click('[data-a=konec]')
        while await g.evaluate("HRAT.stav().faze=='odhod'&&HRAT.stav().na==0"): await g.locator('#h-ru .kb').first.click()
      print(vyp, 'tahů', T, (await g.inner_text('#h-vy2')).split('\n')[2:5]); await g.click('[data-a=znovu]')
    # uzavření bez vykládání a hned nový úsek
    await g.select_option('#h-bo', '0'); await g.select_option('#h-ci', ''); await g.click('#h-st')
    for i in range(2): await g.locator('#h-vo .kb').nth(i).click()
    await g.click('[data-a=nechat]')
    await g.evaluate("""()=>{const G=HRAT.stav(),vez=id=>{for(const p of [G.bal,G.nab,G.hr[0].ruka]){const i=p.indexOf(id);if(i>=0)p.splice(i,1)}return {id,noc:false}};G.hr[0].us=['hejnice','smedava','jizerka','harrachov'].map(vez)}""")
    for _ in range(2): await g.click('[data-a=balik]')
    await g.click('[data-a=uzavrit]'); assert 'můžeš začít nový úsek' in await g.inner_text('#h-zp')
    for _ in range(2): await g.locator('#h-ru .kb').first.click(); await g.locator('#h-us .slot').first.click()
    assert await g.locator('#h-us .uk').count() == 2 and not await g.locator('[data-a=uzavrit]').count()
    await g.click('[data-a=konec]')
    await g.set_viewport_size({'width': 390, 'height': 1000})
    await g.click('[data-t=zkouska]'); await g.click('#z-nej'); print(await g.inner_text('#z-pod'), '|', await g.inner_text('#z-stav'))
    await g.screenshot(path=f'{OUT}/usek.png', full_page=True)
    await g.click('[data-t=zadani]'); await g.locator('#zs').screenshot(path=f'{OUT}/podminky.png')
    assert await g.evaluate('document.documentElement.scrollWidth') <= 390
    pr = await g.evaluate("[...document.querySelectorAll('#zadani .k')].filter(k=>k.firstChild.scrollHeight>k.firstChild.clientHeight+1).length"); print('přetéká', pr, 'chyby', er); await b.close()
    assert not er and not pr
asyncio.run(main())
