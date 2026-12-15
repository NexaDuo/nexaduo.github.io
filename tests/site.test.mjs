import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFile, mkdir } from 'fs/promises';
import { execFileSync } from 'child_process';
import { existsSync } from 'fs';
import { join, extname, sep } from 'path';
import { fileURLToPath } from 'url';

const REQUESTED_PORT = Number(process.env.PORT) || 0;
const ROOT = join(fileURLToPath(import.meta.url), '..', '..');

const MIME = {
    '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript',
    '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json',
    '.txt': 'text/plain', '.xml': 'application/xml',
};

const server = createServer(async (req, res) => {
    const path = req.url.split('?')[0];
    const filePath = join(ROOT, path.endsWith('/') ? path + 'index.html' : path);
    if (filePath !== ROOT && !filePath.startsWith(ROOT + sep)) {
        res.writeHead(403);
        return res.end();
    }
    try {
        const data = await readFile(filePath);
        res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream' });
        res.end(data);
    } catch {
        res.writeHead(404);
        res.end();
    }
});

await new Promise(resolve => server.listen(REQUESTED_PORT, '127.0.0.1', resolve));
const PORT = server.address().port;
console.log(`Server running on http://localhost:${PORT}`);

const BASE = `http://localhost:${PORT}`;
let passed = 0;
let failed = 0;

function assert(condition, name) {
    if (condition) {
        console.log(`  ✅ ${name}`);
        passed++;
    } else {
        console.log(`  ❌ ${name}`);
        failed++;
    }
}

const headed = process.argv.includes('--headed');
const fallbackChrome = '/home/ubuntu-24/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH
    || (existsSync(fallbackChrome) ? fallbackChrome : undefined);
const browser = await chromium.launch({
    headless: !headed,
    executablePath,
    args: ['--no-sandbox'],
    slowMo: headed ? 400 : 0,
});

// =============================================
// DESKTOP TESTS (1440x900)
// =============================================
console.log('\n🖥️  DESKTOP (1440x900)');
console.log('─'.repeat(40));

const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR' });
await desktop.goto(BASE, { waitUntil: 'networkidle' });

// Header
console.log('\n📌 Header');
const header = desktop.locator('.header');
assert(await header.isVisible(), 'Header is visible');

const pill = desktop.locator('.nav-container');
assert(await pill.isVisible(), 'Floating pill nav is visible');

const pillBox = await pill.boundingBox();
assert(pillBox.width < 900, `Pill is narrower than viewport (${Math.round(pillBox.width)}px)`);
assert(pillBox.y > 0, `Pill floats from top edge (y=${Math.round(pillBox.y)}px)`);

const borderRadius = await pill.evaluate(el => getComputedStyle(el).borderRadius);
assert(borderRadius === '100px', `Pill has rounded shape (${borderRadius})`);

const backdropFilter = await pill.evaluate(el => getComputedStyle(el).backdropFilter);
assert(backdropFilter.includes('blur'), `Glass effect active (${backdropFilter})`);

// Brand logo/text vertical alignment (regression for #5: <picture> wrapper
// broke .nav-brand flex centering so the logo sat above the text).
const brandImgBox = await desktop.locator('.nav-container .nav-brand img').first().boundingBox();
const brandSpanBox = await desktop.locator('.nav-container .nav-brand span').first().boundingBox();
const brandDeltaDesktop = Math.abs(
    (brandImgBox.y + brandImgBox.height / 2) - (brandSpanBox.y + brandSpanBox.height / 2)
);
assert(brandDeltaDesktop <= 1.5, `Logo & "NexaDuo" text share vertical center on desktop (Δ=${brandDeltaDesktop.toFixed(2)}px)`);

// Nav links
console.log('\n🔗 Navigation');
const navLinks = desktop.locator('.nav-menu .nav-link');
assert(await navLinks.count() === 5, '5 nav links present (how, offers, proof, products, contact)');
assert(await desktop.locator('.nav-cta').isVisible(), 'CTA button visible');
assert(await desktop.locator('.nav-toggle').isHidden(), 'Hamburger hidden on desktop');

// CTA hover must not jump/shift vertically (regression for #7: .nav-cta:hover
// used transform: translateY(-1px) which made the button visibly jump).
const ctaHover = desktop.locator('.nav-cta');
const langBefore = await desktop.locator('.lang-switch').boundingBox().catch(() => null);
const ctaBefore = await ctaHover.boundingBox();
await ctaHover.hover();
await desktop.waitForTimeout(300);
const ctaAfter = await ctaHover.boundingBox();
const langAfter = await desktop.locator('.lang-switch').boundingBox().catch(() => null);
const ctaDeltaY = Math.abs(ctaAfter.y - ctaBefore.y);
assert(ctaDeltaY <= 0.5, `CTA does not jump vertically on hover (Δy=${ctaDeltaY.toFixed(2)}px)`);
if (langBefore && langAfter) {
    const langDeltaY = Math.abs(langAfter.y - langBefore.y);
    assert(langDeltaY <= 0.5, `Language switch neighbor does not shift when CTA hovered (Δy=${langDeltaY.toFixed(2)}px)`);
}
const ctaHoverTransform = await ctaHover.evaluate(el => getComputedStyle(el).transform);
assert(ctaHoverTransform === 'none' || /matrix\(1, 0, 0, 1, 0, 0\)/.test(ctaHoverTransform),
    `CTA hover has no vertical transform (${ctaHoverTransform})`);
const ctaHoverShadow = await ctaHover.evaluate(el => getComputedStyle(el).boxShadow);
assert(ctaHoverShadow !== 'none', `CTA keeps a hover feedback shadow (${ctaHoverShadow})`);
// Move mouse off the CTA so it does not interfere with later interactions.
await desktop.mouse.move(0, 0);

// Smooth scroll + no hash
console.log('\n📜 Scroll & URL');
await desktop.locator('.nav-link', { hasText: 'Ofertas' }).click();
await desktop.waitForTimeout(1000);
const urlAfterClick = desktop.url();
assert(!urlAfterClick.includes('#'), `No hash in URL after click (${urlAfterClick})`);

const servicesBox = await desktop.locator('#services').boundingBox();
assert(servicesBox && servicesBox.y < 900, 'Services section scrolled into view');

// Header scroll effect
await desktop.evaluate(() => window.scrollTo(0, 200));
await desktop.waitForTimeout(400);
const hasScrolledClass = await header.evaluate(el => el.classList.contains('header-scrolled'));
assert(hasScrolledClass, 'Header gets scrolled state on scroll');

// Hero section
console.log('\n🎯 Hero');
await desktop.evaluate(() => window.scrollTo(0, 0));
await desktop.waitForTimeout(300);
assert(await desktop.locator('.hero-title').isVisible(), 'Hero title visible');
assert(await desktop.locator('.hero-proof-bar').isVisible(), 'Hero practitioner proof bar visible');
assert(await desktop.locator('.telemetry-panel').isVisible(), 'Architecture telemetry panel visible');
assert(await desktop.locator('.telemetry-row').count() === 4, '4 architecture telemetry domains present');
assert(await desktop.locator('.hero-actions .btn-primary').isVisible(), 'Primary CTA visible');
assert((await desktop.locator('.hero-actions .btn-primary').getAttribute('href')) === 'mailto:contato@nexaduo.com', 'Hero primary CTA is a direct mailto (no lead-capture form)');
assert(await desktop.locator('form').count() === 0, 'No form on the home page');
assert((await desktop.locator('.hero-title').innerText()).includes('engenheiro sênior responde pela entrega'), 'Hero carries the thesis in PT');
assert(await desktop.locator('.hero-actions .btn-ghost').isVisible(), 'Secondary CTA visible');

const heroAccent = desktop.locator('.hero-accent').first();
const accentColor = await heroAccent.evaluate(el => getComputedStyle(el).color);
assert(accentColor !== 'rgb(248, 250, 252)', `Hero accent text has distinct emphasis color (${accentColor})`);

// Services section
console.log('\n💼 Services');
const cards = desktop.locator('.service-card');
assert(await cards.count() === 2, '2 offer cards (A and B)');

// Check grid layout (3 columns)
const card1 = await cards.nth(0).boundingBox();
const card2 = await cards.nth(1).boundingBox();
assert(Math.abs(card1.y - card2.y) < 5, 'Cards are in same row (2-col grid)');

// Reveal animations
await desktop.locator('#services').scrollIntoViewIfNeeded();
await desktop.waitForTimeout(800);
const animated = await cards.first().evaluate(el => el.classList.contains('visible'));
assert(animated, 'Service cards animate on scroll (reveal)');

// Cache busting: a stale styles.css with a new index.html left the
// products lists unstyled for returning visitors right after a deploy.
const unversioned = await desktop.evaluate(() => [
    ...document.querySelectorAll('link[href$=".css"], script[src$=".js"]'),
].map(el => el.getAttribute('href') || el.getAttribute('src')).filter(u => !/^https?:/.test(u)));
assert(unversioned.length === 0, `Local CSS/JS carry a ?v= version (${unversioned.join(', ') || 'all versioned'})`);

// Products section
console.log('\n📦 Products');
await desktop.locator('#products').scrollIntoViewIfNeeded();
await desktop.waitForTimeout(300);
const featured = desktop.locator('.product-featured');
assert(await featured.isVisible(), 'Featured product (Vaelo) is visible');
assert(await featured.locator('.product-featured-screen').isVisible(), 'Vaelo app screenshot is visible');
assert((await featured.locator('.product-name').textContent()).includes('Vaelo'), 'Featured product is Vaelo');
assert((await featured.locator('a[href*="play.google.com/store/apps/details?id=club.vaelo.android"]').count()) === 1, 'Vaelo Google Play link present');
assert(await featured.locator('.product-links .btn').count() === 4, '4 Vaelo links (app + Play + App Store + site) present');
assert((await featured.locator('a[href="https://apps.apple.com/br/app/vaelo/id6830326774"]').count()) === 1, 'Vaelo App Store link present');
const featuredBox = await featured.boundingBox();
assert(featuredBox.height < 640, `Featured product stays compact on desktop (${Math.round(featuredBox.height)}px)`);
// Regression for #16: the secondary card must stay a compact horizontal row.
const productCard = desktop.locator('.product-card').first();
assert(await productCard.isVisible(), 'Product card is visible');
const productCardBox = await productCard.boundingBox();
assert(productCardBox.height < 400, `Product card height stays under 400px on desktop (${Math.round(productCardBox.height)}px)`);
assert(await productCard.locator('.product-card-media img').isVisible(), 'Product thumbnail is visible');
assert(await productCard.locator('.project-tag').count() >= 1, 'Product tags present');
assert(await productCard.locator('.product-links .btn').count() === 2, '2 product links (site + repo) present');
assert(await desktop.locator('.product-card--lab').count() === 2, '2 open source and experiments cards present (Débora Whisper + Audio Blackbox)');
assert(await desktop.locator('.pub-card').count() === 4, '4 technical publications present');
assert(await desktop.locator('.pub-profile-link').count() === 3, '3 publication profile links (Medium, dev.to, LinkedIn) present');

// Contact section
console.log('\n📞 Contact');
await desktop.locator('#contact').scrollIntoViewIfNeeded();
await desktop.waitForTimeout(500);
assert(await desktop.locator('.contact-team').isVisible(), 'Team section visible');
assert(await desktop.locator('.contact-details').isVisible(), 'Details section visible');

const photos = desktop.locator('.contact-photo');
assert(await photos.count() === 1, '1 team member photo');

const socialLinks = desktop.locator('.contact-social .social-link');
assert(await socialLinks.count() === 2, '2 social links (LinkedIn, GitHub)');

// Footer
console.log('\n🔻 Footer');
assert(await desktop.locator('.footer').isVisible(), 'Footer visible');
assert(await desktop.locator('.footer-brand').isVisible(), 'Footer brand visible');
assert(await desktop.locator('.footer-nav').isVisible(), 'Footer nav visible');

await mkdir(join(ROOT, '.impeccable', 'review'), { recursive: true });
await desktop.evaluate(async () => {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    for (const img of document.querySelectorAll('img[loading="lazy"]')) {
        img.loading = 'eager';
        await img.decode().catch(() => {});
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
});
await desktop.waitForTimeout(200);
await desktop.screenshot({ path: join(ROOT, '.impeccable', 'review', 'desktop.png'), fullPage: true });
await desktop.screenshot({ path: '/tmp/pw-desktop.png', fullPage: true });
await desktop.close();

// =============================================
// MOBILE TESTS (390x844)
// =============================================
console.log('\n📱 MOBILE (390x844)');
console.log('─'.repeat(40));

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'pt-BR' });
await mobile.goto(BASE, { waitUntil: 'networkidle' });

console.log('\n📌 Header');
assert(await mobile.locator('.nav-toggle').isVisible(), 'Hamburger is visible');
assert(await mobile.locator('.nav-cta').isHidden(), 'CTA hidden on mobile');

// Check backdrop-filter is removed on mobile
const mobileBackdrop = await mobile.locator('.nav-container').evaluate(
    el => getComputedStyle(el).backdropFilter
);
assert(mobileBackdrop === 'none', `Backdrop-filter removed on mobile (${mobileBackdrop})`);

// Brand logo/text vertical alignment on mobile (regression for #5)
const mBrandImgBox = await mobile.locator('.nav-container .nav-brand img').first().boundingBox();
const mBrandSpanBox = await mobile.locator('.nav-container .nav-brand span').first().boundingBox();
const brandDeltaMobile = Math.abs(
    (mBrandImgBox.y + mBrandImgBox.height / 2) - (mBrandSpanBox.y + mBrandSpanBox.height / 2)
);
assert(brandDeltaMobile <= 1.5, `Logo & "NexaDuo" text share vertical center on mobile (Δ=${brandDeltaMobile.toFixed(2)}px)`);

// Architecture telemetry panel stays visible and fits on mobile
const mobileTelemetryBox = await mobile.locator('.telemetry-panel').boundingBox();
assert(mobileTelemetryBox && mobileTelemetryBox.width <= 390, `Telemetry panel fits mobile viewport (${Math.round(mobileTelemetryBox?.width)}px)`);

// Open mobile menu
console.log('\n🍔 Mobile Menu');
await mobile.locator('.nav-toggle').click();
await mobile.waitForTimeout(400);

const menuVisible = await mobile.locator('.nav-menu').isVisible();
assert(menuVisible, 'Menu overlay opens on toggle click');

const menuBox = await mobile.locator('.nav-menu').boundingBox();
assert(menuBox && menuBox.width >= 380, `Menu covers full width (${Math.round(menuBox?.width)}px)`);
assert(menuBox && menuBox.height >= 800, `Menu covers full height (${Math.round(menuBox?.height)}px)`);

await mobile.screenshot({ path: '/tmp/pw-mobile-menu.png' });

// Logo stays above the menu overlay (regression for audit #10.1: the logo was
// hidden behind the full-screen .nav-menu overlay when the menu was open).
const brandVisibleOpen = await mobile.locator('.nav-container .nav-brand').isVisible();
assert(brandVisibleOpen, 'Logo visible while mobile menu is open');
const brandZ = await mobile.locator('.nav-container .nav-brand').evaluate(el => {
    const cs = getComputedStyle(el);
    return { z: parseInt(cs.zIndex, 10), pos: cs.position };
});
assert(brandZ.z >= 1000 && brandZ.pos !== 'static',
    `Logo stacks above overlay when menu open (z-index ${brandZ.z}, position ${brandZ.pos})`);
const brandOnTop = await mobile.locator('.nav-container .nav-brand').evaluate(el => {
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!(hit && hit.closest('.nav-brand'));
});
assert(brandOnTop, 'Logo is the top hit-target (not covered by menu overlay)');

// aria-expanded
const expanded = await mobile.locator('.nav-toggle').getAttribute('aria-expanded');
assert(expanded === 'true', `aria-expanded is true when open`);

// Click a link to close menu and navigate
await mobile.locator('.nav-menu .nav-link', { hasText: 'Contato' }).click();
await mobile.waitForTimeout(800);

const menuHidden = await mobile.locator('.nav-menu').evaluate(
    el => getComputedStyle(el).visibility === 'hidden'
);
assert(menuHidden, 'Menu closes after link click');

const mobileUrl = mobile.url();
assert(!mobileUrl.includes('#'), `No hash in mobile URL (${mobileUrl})`);

// Escape key closes menu
await mobile.locator('.nav-toggle').click();
await mobile.waitForTimeout(400);
await mobile.keyboard.press('Escape');
await mobile.waitForTimeout(400);
const menuHiddenEsc = await mobile.locator('.nav-menu').evaluate(
    el => getComputedStyle(el).visibility === 'hidden'
);
assert(menuHiddenEsc, 'Escape key closes menu');

// Body scroll lock
await mobile.locator('.nav-toggle').click();
await mobile.waitForTimeout(300);
const bodyOverflow = await mobile.evaluate(() => getComputedStyle(document.body).overflow);
assert(bodyOverflow === 'hidden', `Body scroll locked when menu open (${bodyOverflow})`);

await mobile.locator('.nav-toggle').click();
await mobile.waitForTimeout(300);
const bodyOverflow2 = await mobile.evaluate(() => getComputedStyle(document.body).overflow);
assert(bodyOverflow2 !== 'hidden', 'Body scroll unlocked when menu closed');

// Products stay legible on mobile (no horizontal overflow, stacked layout)
await mobile.locator('#products').scrollIntoViewIfNeeded();
await mobile.waitForTimeout(300);
for (const sel of ['.product-featured', '.product-card', '.pub-card']) {
    const box = await mobile.locator(sel).first().boundingBox();
    assert(box.width <= 390, `${sel} does not overflow mobile viewport (${Math.round(box.width)}px)`);
}
assert(await mobile.locator('.product-featured .product-links .btn').count() === 4, '4 Vaelo links present on mobile');

await mobile.evaluate(async () => {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    for (const img of document.querySelectorAll('img[loading="lazy"]')) {
        img.loading = 'eager';
        await img.decode().catch(() => {});
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
});
await mobile.waitForTimeout(200);
await mobile.screenshot({ path: join(ROOT, '.impeccable', 'review', 'mobile.png'), fullPage: true });
await mobile.screenshot({ path: '/tmp/pw-mobile.png' });
await mobile.close();

// =============================================
// TABLET TESTS (768x1024)
// =============================================
console.log('\n📋 TABLET (768x1024)');
console.log('─'.repeat(40));

const tablet = await browser.newPage({ viewport: { width: 768, height: 1024 }, locale: 'pt-BR' });
await tablet.goto(BASE, { waitUntil: 'networkidle' });

// At exactly 768px, mobile styles kick in
assert(await tablet.locator('.nav-toggle').isVisible(), 'Hamburger at 768px breakpoint');

await tablet.close();

// =============================================
// ACCESSIBILITY
// =============================================
console.log('\n♿ ACCESSIBILITY');
console.log('─'.repeat(40));

const a11y = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR' });
await a11y.goto(BASE, { waitUntil: 'networkidle' });

// Skip link
const skipLink = a11y.locator('.skip-link');
assert(await skipLink.count() === 1, 'Skip link exists');

// Tab to skip link and check visibility
await a11y.keyboard.press('Tab');
const skipVisible = await skipLink.isVisible();
assert(skipVisible, 'Skip link visible on focus');

// Heading hierarchy
const h1Count = await a11y.locator('h1').count();
assert(h1Count === 1, 'Single H1 on page');

const h2Count = await a11y.locator('h2').count();
assert(h2Count === 6, `6 H2 sections: how + offers + proof + products + faq + contact (found ${h2Count})`);

// Alt text on images
const imgsWithoutAlt = await a11y.locator('img:not([alt])').count();
assert(imgsWithoutAlt === 0, 'All images have alt text');

// Social links have aria-label
const socialNoLabel = await a11y.locator('.social-link:not([aria-label])').count();
assert(socialNoLabel === 0, 'All social links have aria-label');

// Tap target sizes (regression for audit #10.2/#10.3: WCAG 2.5.8 min 24x24).
const langBtnBox = await a11y.locator('.lang-btn').first().boundingBox();
assert(langBtnBox && langBtnBox.height >= 24,
    `Language button meets min tap height (${Math.round(langBtnBox?.height)}px >= 24)`);
const socialBox = await a11y.locator('.social-link').first().boundingBox();
assert(socialBox && socialBox.width >= 44 && socialBox.height >= 44,
    `Social link is >= 44x44 (${Math.round(socialBox?.width)}x${Math.round(socialBox?.height)})`);

await a11y.close();

// nav-toggle tap size is measured on mobile where it is displayed.
const a11yToggle = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'pt-BR' });
await a11yToggle.goto(BASE, { waitUntil: 'networkidle' });
const toggleBox = await a11yToggle.locator('.nav-toggle').boundingBox();
assert(toggleBox && toggleBox.width >= 44 && toggleBox.height >= 44,
    `Hamburger toggle is >= 44x44 (${Math.round(toggleBox?.width)}x${Math.round(toggleBox?.height)})`);
await a11yToggle.close();

// =============================================
// PERFORMANCE
// =============================================
console.log('\n⚡ PERFORMANCE');
console.log('─'.repeat(40));

const perf = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR' });
const perfResponse = await perf.goto(BASE, { waitUntil: 'networkidle' });

assert(perfResponse.status() === 200, 'Page loads with 200 OK');

// Check critical CSS is inlined
const hasInlineStyle = await perf.locator('head style').count();
assert(hasInlineStyle >= 1, 'Critical CSS is inlined');

// Check async CSS loading (preload links convert to rel="stylesheet" after onload)
const asyncCSS = await perf.evaluate(() =>
    document.querySelectorAll('link[as="style"], link[rel="stylesheet"][href]').length
);
assert(asyncCSS >= 1, `External CSS loaded (${asyncCSS} stylesheets)`);

// Check that styles.css was loaded (preload→stylesheet conversion happened)
const stylesLoaded = await perf.evaluate(() =>
    [...document.styleSheets].some(s => s.href?.includes('styles.css'))
);
assert(stylesLoaded, 'styles.css loaded successfully');

// Lazy loading on contact images
const lazyImgs = await perf.locator('img[loading="lazy"]').count();
assert(lazyImgs >= 1, `Lazy-loaded images (${lazyImgs})`);

await perf.close();

// =============================================
// I18N (EN + PT-BR)
// =============================================
console.log('\n🌐 I18N (EN + PT-BR)');
console.log('─'.repeat(40));

// (1) The root is statically pt-BR (data-lang-fixed="pt"): even an en-US browser sees Portuguese there,
// so hreflang, JSON-LD and what is on screen agree. English lives at /en/.
const enCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-US' });
const enPage = await enCtx.newPage();
await enPage.goto(BASE, { waitUntil: 'networkidle' });

let htmlLang = await enPage.evaluate(() => document.documentElement.lang);
assert(htmlLang === 'pt-BR', `Root stays pt-BR for an en-US browser (<html lang="${htmlLang}">)`);
let firstLink = (await enPage.locator('.nav-menu .nav-link').first().textContent()).trim();
assert(firstLink === 'Como funciona', `Root nav rendered in PT for en-US browser (first link "${firstLink}")`);
assert((await enPage.title()).startsWith('NexaDuo - Agentes constroem'), 'Root <title> is PT for en-US browser');

// (2) The EN toggle goes to /en/ (static English); the PT toggle there goes back to /.
await Promise.all([enPage.waitForURL(u => new URL(u).pathname === '/en/'), enPage.locator('.lang-btn[data-lang="en"]').click()]);
await enPage.waitForLoadState('networkidle');
htmlLang = await enPage.evaluate(() => document.documentElement.lang);
assert(htmlLang === 'en', `EN toggle navigates to /en/ (<html lang="${htmlLang}">)`);
firstLink = (await enPage.locator('.nav-menu .nav-link').first().textContent()).trim();
assert(firstLink === 'How it works', `/en/ nav rendered in EN (first link "${firstLink}")`);
const enTitle = await enPage.title();
assert(enTitle === 'NexaDuo - Agents build. Gates decide. A senior engineer is accountable.', `/en/ <title> is EN ("${enTitle}")`);
assert(await enPage.locator('.lang-btn[data-lang="en"]').getAttribute('aria-pressed') === 'true', 'EN selector marked active on /en/');
await Promise.all([enPage.waitForURL(u => new URL(u).pathname === '/'), enPage.locator('.lang-btn[data-lang="pt"]').click()]);
await enPage.waitForLoadState('networkidle');
htmlLang = await enPage.evaluate(() => document.documentElement.lang);
assert(htmlLang === 'pt-BR', `PT toggle on /en/ returns to / (<html lang="${htmlLang}">)`);
await enCtx.close();

// (4) An unknown locale falls back to PT-BR
const xxCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const xxPage = await xxCtx.newPage();
await xxPage.goto(BASE, { waitUntil: 'networkidle' });

htmlLang = await xxPage.evaluate(() => document.documentElement.lang);
assert(htmlLang === 'pt-BR', `Unknown locale (fr-FR) falls back to PT-BR ("${htmlLang}")`);

firstLink = (await xxPage.locator('.nav-menu .nav-link').first().textContent()).trim();
assert(firstLink === 'Como funciona', `Fallback content is PT ("${firstLink}")`);

let ptPressed = await xxPage.locator('.lang-btn[data-lang="pt"]').getAttribute('aria-pressed');
assert(ptPressed === 'true', 'PT selector marked active on fallback');
await xxCtx.close();

// =============================================
// POSITIONING: thesis, flow, offers, proof, parity
// =============================================
console.log('\n🏭 POSITIONING (software factory)');
console.log('─'.repeat(40));

const PT_TITLE = 'NexaDuo - Agentes constroem, o gate decide, um engenheiro sênior responde pela entrega';
const posCtx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR' });
const pos = await posCtx.newPage();
await pos.goto(BASE, { waitUntil: 'networkidle' });

// Static HTML (what LinkedIn and crawlers read, before any JS runs) already carries the PT thesis.
const rawHtml = await (await fetch(BASE + '/')).text();
assert(rawHtml.includes(`<title data-i18n="meta.title">${PT_TITLE}</title>`), 'Static <title> carries the PT thesis');
assert(!/Soluções Tecnológicas Inovadoras|soluções digitais inovadoras/i.test(rawHtml), 'No legacy agency jargon in static HTML');
for (const sel of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
    const m = new RegExp(`<meta[^>]*${sel.match(/"([^"]+)"/)[1]}[^>]*content="([^"]*)"`, 's').exec(rawHtml);
    assert(m && m[1].length > 60 && m[1].length <= 200, `${sel} present with sane length (${m ? m[1].length : 0})`);
}
assert(/twitter:card/.test(rawHtml), 'twitter:card meta present');

assert(await pos.title() === PT_TITLE, 'PT <title> after i18n');
assert(await pos.locator('#how .flow-step').count() === 5, 'Flow has 5 steps (spec, agent, gates, human decision, deploy)');
assert(await pos.locator('#how .flow-step--gate .project-tag').count() === 4, 'Gate step lists @sec, @rev, tests, CI');
assert(await pos.locator('#services .service-card').count() === 2, 'Two offers (A and B)');
assert(await pos.locator('#proof .proof-row').count() === 4, 'Proof has 4 rows');

// Proof links point to the verifiable sources.
const hrefs = await pos.locator('#proof a').evaluateAll(as => as.map(a => a.href));
for (const want of [
    'https://play.google.com/store/apps/details?id=cc.machado.audioblackbox',
    'https://github.com/alexandre-machado/audio-blackbox',
    'https://app.vaelo.club/',
    'https://play.google.com/store/apps/details?id=club.vaelo.android',
    'https://github.com/NexaDuo/mARC/pulls?q=is%3Apr+is%3Amerged',
    'https://github.com/NexaDuo/mARC',
]) {
    assert(hrefs.includes(want), `Proof link present: ${want}`);
}
assert(!hrefs.some(h => /github\.com\/NexaDuo\/vaelo/i.test(h)), 'Private Vaelo repo is not linked');

// i18n parity: identical key sets, every data-i18n key in the HTML exists in both languages.
const parity = await pos.evaluate(() => {
    const { dict } = window.NexaDuoI18n;
    const pt = Object.keys(dict.pt), en = Object.keys(dict.en);
    const used = new Set();
    document.querySelectorAll('[data-i18n]').forEach(el => used.add(el.getAttribute('data-i18n')));
    document.querySelectorAll('[data-i18n-attr]').forEach(el => el.getAttribute('data-i18n-attr').split(';').forEach(p => used.add(p.slice(p.indexOf(':') + 1).trim())));
    return {
        onlyPt: pt.filter(k => !(k in dict.en)),
        onlyEn: en.filter(k => !(k in dict.pt)),
        missing: [...used].filter(k => !(k in dict.pt) || !(k in dict.en)),
    };
});
assert(parity.onlyPt.length === 0 && parity.onlyEn.length === 0, `PT and EN dictionaries have identical keys (pt-only: ${parity.onlyPt.join(',') || 'none'}; en-only: ${parity.onlyEn.join(',') || 'none'})`);
assert(parity.missing.length === 0, `Every data-i18n key used on home exists in PT and EN (missing: ${parity.missing.join(',') || 'none'})`);

// Copy guards: no "linha" jargon in PT, no "the line" in EN, and no false claim that the agent
// has no production access (the deploy agent holds deploy credentials).
const copy = await pos.evaluate(() => {
    const { dict } = window.NexaDuoI18n;
    return { pt: Object.values(dict.pt).join('\n'), en: Object.values(dict.en).join('\n') };
});
const staticText = rawHtml.replace(/<[^>]+>/g, ' ');
const legalText = (await Promise.all(['/privacy-policy/', '/terms-of-service/'].map(async p => (await fetch(BASE + p)).text()))).join(' ').replace(/<[^>]+>/g, ' ');
assert(!/\blinhas?\b/i.test(copy.pt + staticText + legalText), 'No "linha" or "linhas" in PT copy (dictionary, home HTML and legal pages)');
assert(!/\b(the|our) line\b|production line/i.test(copy.en), 'No "the line" in EN copy');
assert(!/nunca tem credencial|never holds production|no production access|sem acesso (a|à) produção/i.test(copy.pt + copy.en + staticText), 'No false "agent has no production credentials" claim');
assert(/credencial de deploy/.test(copy.pt) && /deploy credential/.test(copy.en), 'Deploy step states the agent holds deploy credentials (PT and EN)');
assert(/issue no GitHub/.test(copy.pt) && /GitHub issue/.test(copy.en), 'Human decision step routes product and risk decisions via GitHub issue (PT and EN)');

// Copy guards in both languages: no em/en dashes; App Store is live, so the official link must be present.
for (const lang of ['pt', 'en']) {
    await pos.evaluate(l => window.NexaDuoI18n.setLanguage(l, false), lang);
    const text = await pos.evaluate(() => document.body.innerText);
    const meta = await pos.evaluate(() => [...document.querySelectorAll('meta[content], img[alt]')].map(e => e.getAttribute('content') ?? e.getAttribute('alt')).join('\n') + '\n' + document.title);
    assert(!/[—–]/.test(text + meta), `No em/en dash in visible home copy and meta (${lang})`);
    assert(/app store/i.test(text), `App Store is mentioned (${lang})`);
    assert(!/iphone (em breve|soon)|em breve no iphone/i.test(text + meta), `No stale iPhone-soon copy (${lang})`);
}
await pos.evaluate(() => window.NexaDuoI18n.setLanguage('en', false));
const enDesc = await pos.locator('meta[name="description"]').getAttribute('content');
assert(enDesc.startsWith('Agents build, gates decide, a senior engineer is accountable.'), 'EN meta description carries the thesis');
assert((await pos.locator('.hero-title').innerText()).includes('A senior engineer is accountable'), 'Hero carries the thesis in EN');
assert((await pos.locator('meta[name="twitter:description"]').getAttribute('content')).startsWith('Software built by agents'), 'EN twitter description translated');
await posCtx.close();

// Reduced motion: flow steps are visible without the scroll reveal.
const rmCtx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR', reducedMotion: 'reduce' });
const rm = await rmCtx.newPage();
await rm.goto(BASE, { waitUntil: 'networkidle' });
const rmOpacity = await rm.locator('.flow-step').first().evaluate(el => getComputedStyle(el).opacity);
assert(rmOpacity === '1', `Flow steps are visible under prefers-reduced-motion (opacity ${rmOpacity})`);
await rmCtx.close();

// Small phones: no horizontal overflow at 360px in either language.
for (const [locale, path] of [['pt-BR', '/'], ['en-US', '/en/']]) {
    const sm = await browser.newPage({ viewport: { width: 360, height: 740 }, locale });
    await sm.goto(BASE + path, { waitUntil: 'networkidle' });
    const sw = await sm.evaluate(() => document.documentElement.scrollWidth);
    assert(sw <= 360, `No horizontal overflow at 360px (${locale}, scrollWidth ${sw})`);
    await sm.close();
}

// =============================================
// SEO / GEO: static /en/, hreflang, robots, sitemap, llms.txt, JSON-LD, og:image, FAQ
// =============================================
console.log('\n🤖 SEO / GEO');
console.log('─'.repeat(40));

// Generated pages must be in sync with i18n.js (node scripts/build-pages.mjs).
let buildOk = true, buildErr = '';
try { execFileSync('node', [join(ROOT, 'scripts', 'build-pages.mjs'), '--check'], { stdio: 'pipe' }); } catch (e) { buildOk = false; buildErr = String(e.stderr || e.message).trim(); }
assert(buildOk, `Generated pages are in sync with i18n.js${buildOk ? '' : ': ' + buildErr}`);
if (!buildOk) console.log(buildErr);

const getText = async (path) => { const r = await fetch(BASE + path); return { status: r.status, body: await r.text() }; };
const ptRaw = (await getText('/')).body;
const enRaw = (await getText('/en/')).body;

// Static English page: crawlers that do not run JS see English.
assert(/<html lang="en" data-lang-fixed="en">/.test(enRaw), '/en/ declares lang="en" in static HTML');
assert(enRaw.includes('<title data-i18n="meta.title">NexaDuo - Agents build. Gates decide. A senior engineer is accountable.</title>'), '/en/ static <title> is English');
assert(/How it works/.test(enRaw) && /Two ways to work with NexaDuo/.test(enRaw), '/en/ static body is English');
assert(!/Duas formas de trabalhar|Perguntas frequentes/.test(enRaw), '/en/ static HTML has no PT body copy');
assert(enRaw.includes('<link rel="canonical" href="https://nexaduo.com/en/">'), '/en/ canonical is self-referencing');
assert(ptRaw.includes('<link rel="canonical" href="https://nexaduo.com/">'), '/ canonical is the root');
for (const raw of [ptRaw, enRaw]) {
    assert(raw.includes('hreflang="pt-BR" href="https://nexaduo.com/"') && raw.includes('hreflang="en" href="https://nexaduo.com/en/"') && raw.includes('hreflang="x-default" href="https://nexaduo.com/"'), 'hreflang pt-BR, en and x-default present');
    assert(/twitter:card" content="summary_large_image"/.test(raw), 'twitter:card is summary_large_image');
}
assert(/og:image" [^>]*content="https:\/\/nexaduo.com\/assets\/og-pt.png"/.test(ptRaw), 'PT og:image points to og-pt.png');
assert(/og:image" [^>]*content="https:\/\/nexaduo.com\/assets\/og-en.png"/.test(enRaw), 'EN og:image points to og-en.png');
assert(!/src="assets\/|href="styles\.css|src="i18n\.js|src="script\.js/.test(enRaw), '/en/ uses root-absolute asset paths');

// og:image files are 1200x630 PNGs.
for (const f of ['og-pt.png', 'og-en.png']) {
    const r = await fetch(`${BASE}/assets/${f}`);
    const b = Buffer.from(await r.arrayBuffer());
    assert(r.status === 200 && b.readUInt32BE(16) === 1200 && b.readUInt32BE(20) === 630, `${f} is 1200x630`);
}

// robots.txt
const robots = await getText('/robots.txt');
assert(robots.status === 200, 'robots.txt served');
for (const bot of ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'OAI-SearchBot']) {
    assert(new RegExp(`User-agent: ${bot}\\s+Allow: /`).test(robots.body), `robots.txt explicitly allows ${bot}`);
}
assert(/Sitemap: https:\/\/nexaduo\.com\/sitemap\.xml/.test(robots.body), 'robots.txt points to the sitemap');
assert(!/Disallow: \//.test(robots.body), 'robots.txt does not disallow the site');

// sitemap.xml
const sm = await getText('/sitemap.xml');
assert(sm.status === 200 && /<urlset[^>]*sitemaps\.org/.test(sm.body), 'sitemap.xml served and well-formed urlset');
for (const loc of ['https://nexaduo.com/', 'https://nexaduo.com/en/', 'https://nexaduo.com/privacy-policy/', 'https://nexaduo.com/terms-of-service/']) {
    assert(new RegExp(`<loc>${loc}</loc>\\s*<lastmod>\\d{4}-\\d{2}-\\d{2}</lastmod>`).test(sm.body), `sitemap has ${loc} with lastmod`);
}

// llms.txt
const llms = await getText('/llms.txt');
assert(llms.status === 200 && llms.body.startsWith('# NexaDuo'), 'llms.txt served and titled');
for (const url of ['https://nexaduo.com/en/', 'https://app.vaelo.club', 'https://play.google.com/store/apps/details?id=club.vaelo.android', 'https://play.google.com/store/apps/details?id=cc.machado.audioblackbox', 'https://github.com/NexaDuo/mARC', 'contato@nexaduo.com']) {
    assert(llms.body.includes(url), `llms.txt mentions ${url}`);
}
assert(!/[—–]/.test(llms.body + robots.body), 'No em/en dash in llms.txt and robots.txt');

// JSON-LD: valid JSON, expected types and facts, FAQ identical to the visible text.
for (const [label, raw, path] of [['pt', ptRaw, '/'], ['en', enRaw, '/en/']]) {
    const blocks = [...raw.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => m[1]);
    let ld = null, parseOk = blocks.length === 1;
    try { ld = JSON.parse(blocks[0]); } catch { parseOk = false; }
    assert(parseOk, `JSON-LD parses (${label})`);
    const graph = ld ? ld['@graph'] : [];
    const byType = (t) => graph.filter(n => n['@type'] === t);
    const org = byType('ProfessionalService')[0];
    assert(org && org.identifier.value === '29.667.108/0001-14' && org.address.addressLocality === 'Porto Alegre' && org.address.addressRegion === 'RS', `ProfessionalService has CNPJ and Porto Alegre address (${label})`);
    assert(org && org.sameAs.includes('https://github.com/NexaDuo') && org.sameAs.some(u => u.includes('linkedin.com/company/nexaduo')) && org.contactPoint.email === 'contato@nexaduo.com', `Organization sameAs and contactPoint (${label})`);
    assert(byType('Person')[0]?.name === 'Alexandre Machado' && org.founder['@id'] === byType('Person')[0]['@id'], `Person is the founder (${label})`);
    const apps = byType('SoftwareApplication');
    assert(apps.some(a => a.name === 'Vaelo' && a.downloadUrl.includes('id=club.vaelo.android')) && apps.some(a => a.name === 'Audio Blackbox' && a.downloadUrl.includes('id=cc.machado.audioblackbox')), `SoftwareApplication for Vaelo and Audio Blackbox with Play links (${label})`);
    assert(byType('SoftwareSourceCode').some(c => c.codeRepository === 'https://github.com/NexaDuo/mARC'), `SoftwareSourceCode for mARC (${label})`);
    assert(!/aggregateRating|"review"|"offers"|ratingValue/.test(JSON.stringify(ld)), `JSON-LD has no rating, review or offer (${label})`);
    const faqNode = byType('FAQPage')[0];
    const pg = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: label === 'pt' ? 'pt-BR' : 'en-US' });
    await pg.goto(BASE + path, { waitUntil: 'networkidle' });
    const visible = await pg.locator('.faq-item').evaluateAll(els => els.map(e => [e.querySelector('.faq-q').textContent.trim(), e.querySelector('.faq-a').textContent.trim()]));
    const ldQa = faqNode.mainEntity.map(q => [q.name, q.acceptedAnswer.text]);
    assert(visible.length === 6 && JSON.stringify(visible) === JSON.stringify(ldQa), `FAQPage JSON-LD matches visible FAQ word for word (${label})`);
    const lang = await pg.evaluate(() => document.documentElement.lang);
    assert(lang === (label === 'pt' ? 'pt-BR' : 'en'), `${path} renders with lang ${lang}`);
    assert(await pg.locator('h1').count() === 1 && await pg.locator('h2').count() === 6, `Heading hierarchy on ${path}: one h1, six h2`);
    const noDims = await pg.locator('img:not([width]):not([height])').count();
    assert(noDims === 0, `All images on ${path} declare width and height (${noDims} without)`);
    await pg.close();
}

// /en/ is fixed to English even for a pt-BR browser with a stored pt choice; the PT toggle goes to /.
const fx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR' });
const fxp = await fx.newPage();
await fxp.goto(BASE + '/en/', { waitUntil: 'networkidle' });
assert(await fxp.evaluate(() => document.documentElement.lang) === 'en', '/en/ stays English for a pt-BR browser');
assert((await fxp.locator('.hero-title').innerText()).includes('Agents build'), '/en/ hero is English for a pt-BR browser');
await Promise.all([fxp.waitForURL(u => new URL(u).pathname === '/'), fxp.locator('.lang-btn[data-lang="pt"]').click()]);
assert(new URL(fxp.url()).pathname === '/', 'PT toggle on /en/ navigates to /');
await fx.close();

// Review findings: static root language, keywords per language, privacy lists Clarity, no personal e-mail in
// JSON-LD, no dates in the future (sitemap lastmod, asset version).
assert(/<html lang="pt-BR" data-lang-fixed="pt">/.test(ptRaw), 'Root is statically fixed to pt-BR');
assert(/name="keywords"[^>]*content="[^"]*software factory, AI agents/.test(enRaw), '/en/ meta keywords are in English');
assert(!/agentes de IA/.test(enRaw.match(/name="keywords"[\s\S]*?>/)[0]), '/en/ meta keywords have no Portuguese');
assert(!/alexandre@nexaduo\.com/.test(ptRaw.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/)[0]), 'JSON-LD does not expose the personal e-mail');
const today = new Date().toISOString().slice(0, 10);
const lastmods = [...sm.body.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m => m[1]);
assert(lastmods.length === 4 && lastmods.every(d => d <= today), `sitemap lastmod dates are not in the future (${lastmods.join(', ')} <= ${today})`);
const versions = [...new Set((ptRaw + enRaw).match(/\?v=(\d{8})[a-z]*/g).map(v => v.slice(3, 11)))];
assert(versions.every(v => `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}` <= today), `Asset version is not a future date (${versions.join(', ')})`);
const privacyRaw = (await getText('/privacy-policy/')).body;
assert(/Microsoft Clarity/.test(privacyRaw), 'Privacy policy (pt, static) cites Microsoft Clarity');
const privDict = await browser.newPage();
await privDict.goto(BASE + '/privacy-policy/', { waitUntil: 'networkidle' });
const privEn = await privDict.evaluate(() => window.NexaDuoI18n.dict.en['privacy.p_4']);
assert(/Microsoft Clarity/.test(privEn) && /heatmaps/.test(privEn) && /Google Analytics/.test(privEn), 'Privacy policy (en) cites Microsoft Clarity next to Google Analytics');
await privDict.close();

// Legal pages: nav links resolve to sections that exist on the home page (nav.projects regression).
for (const path of ['/privacy-policy/', '/terms-of-service/']) {
    const lp = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR' });
    await lp.goto(BASE + path, { waitUntil: 'networkidle' });
    const anchors = await lp.locator('.nav-menu a.nav-link, .footer-nav a').evaluateAll(as => as.map(a => a.getAttribute('href')).filter(h => h.startsWith('/#')));
    const ids = await (async () => { const raw = ptRaw; return [...raw.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); })();
    assert(anchors.length >= 4 && anchors.every(h => ids.includes(h.slice(2))), `${path} nav anchors all exist on home (${anchors.join(', ')})`);
    assert(!(await lp.content()).includes('nav.projects'), `${path} has no undefined nav.projects key`);
    await lp.close();
}

// =============================================
// SEO — canonical / og:url on index + legal pages
// =============================================
console.log('\n🔎 SEO (canonical & og:url)');
console.log('─'.repeat(40));

const seoCases = [
    { path: '/index.html', url: 'https://nexaduo.com/' },
    { path: '/privacy-policy/index.html', url: 'https://nexaduo.com/privacy-policy/' },
    { path: '/terms-of-service/index.html', url: 'https://nexaduo.com/terms-of-service/' },
];
const seoPage = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR' });
for (const { path, url } of seoCases) {
    await seoPage.goto(BASE + path, { waitUntil: 'domcontentloaded' });
    const ogUrl = await seoPage.locator('meta[property="og:url"]').getAttribute('content');
    const canonical = await seoPage.locator('link[rel="canonical"]').getAttribute('content').catch(() => null)
        || await seoPage.locator('link[rel="canonical"]').getAttribute('href');
    assert(ogUrl === url, `${path} og:url is directory URL (${ogUrl})`);
    assert(canonical === url, `${path} canonical matches directory URL (${canonical})`);
    assert(!/\.html/.test(ogUrl || ''), `${path} og:url has no .html`);
}
await seoPage.close();

await browser.close();
server.close();

// =============================================
// SUMMARY
// =============================================
console.log('\n' + '═'.repeat(40));
console.log(`  TOTAL: ${passed + failed} tests`);
console.log(`  ✅ Passed: ${passed}`);
console.log(`  ❌ Failed: ${failed}`);
console.log('═'.repeat(40));

process.exit(failed > 0 ? 1 : 0);
