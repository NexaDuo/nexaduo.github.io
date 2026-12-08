// Renders assets/og-pt.png and assets/og-en.png (1200x630) with Playwright.
// Usage: node scripts/build-og.mjs
import { chromium } from 'playwright';
import { readFileSync } from 'fs';
import { loadDict } from './load-dict.mjs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');
const logo = 'data:image/png;base64,' + readFileSync(join(ROOT, 'assets', 'logo.png')).toString('base64');
// Optional: PLAYWRIGHT_EXECUTABLE_PATH to use a specific Chromium, PLAYWRIGHT_NO_SANDBOX=1 in sandboxed CI/containers.
const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined;
const args = process.env.PLAYWRIGHT_NO_SANDBOX === '1' ? ['--no-sandbox'] : [];

// Card text comes from the i18n dictionary (og.card1..3, og.card_sub), the single source of copy.
const DICT = loadDict();
const CARDS = Object.fromEntries(['pt', 'en'].map((l) => [l, {
    a: DICT[l]['og.card1'], b: DICT[l]['og.card2'], c: DICT[l]['og.card3'], sub: DICT[l]['og.card_sub'],
}]));

const page = (t) => `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;background:radial-gradient(900px 500px at 85% 15%,rgba(79,70,229,.22),transparent 65%),#030712;
font-family:Inter,'Segoe UI',Arial,sans-serif;color:#f8fafc;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between;
border:1px solid rgba(99,102,241,.25)}
.brand{display:flex;align-items:center;gap:16px;font-size:34px;font-weight:700}
.brand img{width:56px;height:56px}
h1{font-size:70px;line-height:1.08;letter-spacing:-.03em;font-weight:700}
h1 .hl{color:#a5b4fc}
.sub{font-size:30px;color:#94a3b8}
.url{font-family:Consolas,'Liberation Mono',monospace;font-size:26px;color:#818cf8}
.row{display:flex;justify-content:space-between;align-items:flex-end}
</style></head><body>
<div class="brand"><img src="${logo}" alt=""><span>NexaDuo</span></div>
<h1>${t.a}<br><span class="hl">${t.b}</span><br>${t.c}</h1>
<div class="row"><div class="sub">${t.sub}</div><div class="url">nexaduo.com</div></div>
</body></html>`;

const browser = await chromium.launch({ executablePath, args });
for (const [lang, t] of Object.entries(CARDS)) {
    const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await p.setContent(page(t));
    await p.screenshot({ path: join(ROOT, 'assets', `og-${lang}.png`) });
    await p.close();
}
await browser.close();
