// probe: boot a page once, then for each job run its js (in the page), render frame t, screenshot → out/name.jpg
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [page, jobsFile, out, W = 640, H = 360] = process.argv.slice(2);
(async () => {
  const jobs = JSON.parse(fs.readFileSync(jobsFile, 'utf8')); fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => console.log('[pageerror]', e.message));
  p.on('console', (m) => { if (!/Mismatch between texture|GL_INVALID|too many errors/.test(m.text())) console.log('[console]', m.text().slice(0, 400)); });
  await p.goto('file://' + path.resolve(page) + `?capture&w=${W}&h=${H}`, { timeout: 300000 });
  await p.waitForFunction(() => window.SIM_READY === true || (document.getElementById('errorBox') || {}).textContent, null, { timeout: 900000 });
  const err = await p.evaluate(() => document.getElementById('errorBox').textContent); if (err) { console.log('ERRORBOX:', err); }
  const stage = await p.$('#stage');
  for (const j of jobs) {
    try { const r = await p.evaluate(([t, js]) => { let res = null; if (js) res = (0, eval)(js); window.SIM.captureFrame(t); return res; }, [j.t, j.js || '']); if (r != null) console.log(j.name, 'â', JSON.stringify(r).slice(0, 600)); } catch (e) { console.log(j.name, 'ERR', e.message.slice(0, 300)); }
    if (j.post) { try { const r = await p.evaluate(j.post); console.log(j.name, 'post', JSON.stringify(r).slice(0, 800)); } catch (e) { console.log(j.name, 'postERR', e.message.slice(0, 200)); } }
    if (!j.noshot) await stage.screenshot({ path: path.join(out, j.name + '.jpg'), type: 'jpeg', quality: 88 });
    console.log('done', j.name);
  }
  await br.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
