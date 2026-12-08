// Generates the static parts of the home page from the i18n dictionary in i18n.js:
//   - index.html: pt-BR static text (identical to DICT.pt) and the JSON-LD block
//   - en/index.html: full static English page (crawlers and LLMs do not run i18n.js)
// Usage: node scripts/build-pages.mjs [--check]   (--check fails if files are out of date)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'vm';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');
const check = process.argv.includes('--check');

const ctx = vm.createContext({
    navigator: { language: 'pt-BR' },
    localStorage: { getItem: () => null, setItem() {} },
    document: {
        readyState: 'complete',
        querySelectorAll: () => [],
        addEventListener() {},
        documentElement: { lang: '', getAttribute: () => null },
    },
});
ctx.window = ctx;
vm.runInContext(readFileSync(join(ROOT, 'i18n.js'), 'utf8'), ctx);
const DICT = ctx.NexaDuoI18n.dict;

const attrEsc = (v) => v.replace(/"/g, '&quot;');

function applyDict(html, d) {
    const get = (k) => {
        if (!(k in d)) throw new Error(`Missing i18n key: ${k}`);
        return d[k];
    };
    html = html.replace(/<([a-z0-9]+)((?:\s[^>]*?)?\sdata-i18n="([^"]+)"[^>]*)>([\s\S]*?)<\/\1>/g,
        (m, tag, attrs, key, inner) => {
            // Keep the original leading/trailing whitespace so hand-formatted markup does not churn.
            const lead = inner.match(/^\s*/)[0];
            const trail = inner.match(/\s*$/)[0];
            return `<${tag}${attrs}>${lead}${get(key)}${inner.trim() ? trail : ''}</${tag}>`;
        });
    html = html.replace(/<([a-z0-9]+)((?:\s[^>]*?)?\sdata-i18n-attr="([^"]+)"[^>]*)>/g, (m, tag, attrs, spec) => {
        let out = attrs;
        for (const pair of spec.split(';')) {
            const i = pair.indexOf(':');
            const attr = pair.slice(0, i).trim();
            const key = pair.slice(i + 1).trim();
            const re = new RegExp(`(\\s${attr}=")[^"]*(")`);
            if (!re.test(out)) throw new Error(`Attribute ${attr} not found for key ${key}`);
            const val = attrEsc(get(key));
            out = out.replace(re, (_, a, b) => a + val + b);
        }
        return `<${tag}${out}>`;
    });
    return html;
}

function jsonLd(lang) {
    const d = DICT[lang];
    const pt = lang === 'pt';
    const home = pt ? 'https://nexaduo.com/' : 'https://nexaduo.com/en/';
    const strip = (v) => v.replace(/&amp;/g, '&');
    const org = {
        '@type': 'ProfessionalService',
        '@id': 'https://nexaduo.com/#org',
        name: 'NexaDuo',
        url: 'https://nexaduo.com/',
        logo: 'https://nexaduo.com/assets/logo.png',
        description: d['meta.description'],
        identifier: { '@type': 'PropertyValue', name: 'CNPJ', value: '29.667.108/0001-14' },
        address: { '@type': 'PostalAddress', addressLocality: 'Porto Alegre', addressRegion: 'RS', addressCountry: 'BR' },
        contactPoint: { '@type': 'ContactPoint', contactType: 'sales', email: 'contato@nexaduo.com', availableLanguage: ['pt-BR', 'en'] },
        founder: { '@id': 'https://nexaduo.com/#alexandre' },
        sameAs: ['https://www.linkedin.com/company/nexaduo', 'https://github.com/NexaDuo'],
    };
    const person = {
        '@type': 'Person',
        '@id': 'https://nexaduo.com/#alexandre',
        name: 'Alexandre Machado',
        jobTitle: strip(d['contact.person_role']),
        email: 'alexandre@nexaduo.com',
        image: 'https://nexaduo.com/assets/alexandre.jpeg',
        worksFor: { '@id': 'https://nexaduo.com/#org' },
        sameAs: ['https://www.linkedin.com/in/alexandre~machado/'],
    };
    const vaelo = {
        '@type': 'SoftwareApplication',
        name: 'Vaelo',
        url: 'https://vaelo.club',
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Web, Android',
        downloadUrl: 'https://play.google.com/store/apps/details?id=club.vaelo.android',
        description: d['product.vaelo.desc'],
        publisher: { '@id': 'https://nexaduo.com/#org' },
    };
    const ab = {
        '@type': 'SoftwareApplication',
        name: 'Audio Blackbox',
        url: 'https://audioblackbox.machado.cc/',
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Android',
        downloadUrl: 'https://play.google.com/store/apps/details?id=cc.machado.audioblackbox',
        description: d['project.audio_blackbox.desc'],
        publisher: { '@id': 'https://nexaduo.com/#org' },
    };
    const marc = {
        '@type': 'SoftwareSourceCode',
        name: 'mARC (Multi-Agent Relay Control)',
        url: 'https://marc.nexaduo.com',
        codeRepository: 'https://github.com/NexaDuo/mARC',
        description: d['project.marc.desc'],
        author: { '@id': 'https://nexaduo.com/#org' },
    };
    const faq = {
        '@type': 'FAQPage',
        '@id': home + '#faq',
        inLanguage: pt ? 'pt-BR' : 'en',
        mainEntity: [1, 2, 3, 4, 5, 6].map((i) => ({
            '@type': 'Question',
            name: d[`faq.q${i}`],
            acceptedAnswer: { '@type': 'Answer', text: d[`faq.a${i}`] },
        })),
    };
    const page = {
        '@type': 'WebPage',
        '@id': home,
        url: home,
        name: d['meta.title'],
        description: d['meta.description'],
        inLanguage: pt ? 'pt-BR' : 'en',
        isPartOf: { '@type': 'WebSite', name: 'NexaDuo', url: 'https://nexaduo.com/' },
        about: { '@id': 'https://nexaduo.com/#org' },
    };
    const data = { '@context': 'https://schema.org', '@graph': [org, person, page, vaelo, ab, marc, faq] };
    return JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
}

function setJsonLd(html, lang) {
    const re = /(<!-- jsonld:start -->\n)[\s\S]*?(\n\s*<!-- jsonld:end -->)/;
    if (!re.test(html)) throw new Error('jsonld markers not found');
    const body = jsonLd(lang).split('\n').map((l) => '    ' + l).join('\n');
    return html.replace(re, (_, a, b) => `${a}    <script type="application/ld+json">\n${body}\n    </script>${b}`);
}

const src = readFileSync(join(ROOT, 'index.html'), 'utf8');
const pt = applyDict(setJsonLd(src, 'pt'), DICT.pt);

function mustReplace(html, a, b) {
    if (!html.includes(a)) throw new Error(`Pattern not found for /en/: ${a}`);
    return html.replace(a, b);
}
let en = setJsonLd(pt, 'en');
en = applyDict(en, DICT.en);
en = mustReplace(en, '<html lang="pt-BR">', '<html lang="en" data-lang-fixed="en">');
en = mustReplace(en, '<link rel="canonical" href="https://nexaduo.com/">', '<link rel="canonical" href="https://nexaduo.com/en/">');
en = mustReplace(en, '<meta property="og:url" content="https://nexaduo.com/">', '<meta property="og:url" content="https://nexaduo.com/en/">');
en = mustReplace(en, '<meta property="og:locale" content="pt_BR">', '<meta property="og:locale" content="en_US">');
en = mustReplace(en, '<meta property="og:locale:alternate" content="en_US">', '<meta property="og:locale:alternate" content="pt_BR">');
en = en.replace(/(src|srcset|href)="(assets\/|styles\.css|i18n\.js|script\.js)/g, '$1="/$2');
en = en.replace(/<a href="#home" class="skip-link"/, '<a href="#home" class="skip-link"');

const targets = [[join(ROOT, 'index.html'), pt], [join(ROOT, 'en', 'index.html'), en]];
let stale = false;
for (const [file, content] of targets) {
    const current = existsSync(file) ? readFileSync(file, 'utf8') : null;
    if (current === content) continue;
    if (check) { console.error(`Out of date: ${file}. Run: node scripts/build-pages.mjs`); stale = true; continue; }
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, content);
    console.log(`Wrote ${file}`);
}
if (stale) process.exit(1);
