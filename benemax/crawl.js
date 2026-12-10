const { chromium } = require('/data/npm/lib/node_modules/playwright');
const fs = require('fs');
const BASE = 'https://admin.benemax.com.br';
const PW = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1400, height: 900 } })).newPage();
  await p.goto(BASE + '/login');
  await p.fill('input[name=email]', 'crawler@benemax.local');
  await p.fill('input[name=password]', PW);
  await Promise.all([p.waitForNavigation(), p.click('form[action="/login"] button[type=submit]')]);
  if (p.url().includes('select-team')) {
    await p.click('[wire\\:click="selectTeam(0)"]');
    await p.waitForTimeout(3000);
  }
  const seen = new Set(), queue = ['/'], textos = {};
  const bad = /logout|delete|destroy|remove|force|restart|stop|start|deploy|reboot|cancel|revoke|reset|download|\.(png|svg|ico|json|txt)$/i;
  while (queue.length && seen.size < 260) {
    const u = queue.shift();
    if (seen.has(u)) continue;
    seen.add(u);
    try {
      await p.goto(BASE + u, { waitUntil: 'networkidle', timeout: 25000 });
      await p.waitForTimeout(1800);
    } catch (e) { continue; }
    const r = await p.evaluate(() => {
      const out = [];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        const pe = n.parentElement;
        if (!pe || ['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA'].includes(pe.tagName)) continue;
        if (pe.closest('.xterm,.cm-editor,.monaco-editor,pre,code')) continue;
        const t = n.textContent.replace(/\s+/g, ' ').trim();
        if (t) out.push(t);
      }
      document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(e => {
        ['placeholder', 'title', 'aria-label'].forEach(a => { const v = e.getAttribute(a); if (v) out.push(v.trim()); });
      });
      const links = [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
      return { out, links };
    });
    r.out.forEach(t => { (textos[t] = textos[t] || []).length < 2 && textos[t].push(u); });
    for (let h of r.links) {
      if (!h) continue;
      if (h.startsWith(BASE)) h = h.slice(BASE.length);
      if (!h.startsWith('/') || h.startsWith('//')) continue;
      h = h.split('#')[0];
      if (bad.test(h) || seen.has(h)) continue;
      queue.push(h);
    }
  }
  fs.writeFileSync('/data/work/benemaxadm/textos.json', JSON.stringify(textos, null, 1));
  console.log('paginas', seen.size, 'textos', Object.keys(textos).length);
  await b.close();
})();
