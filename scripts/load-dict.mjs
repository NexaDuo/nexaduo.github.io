// Loads the DICT from i18n.js without a browser, so build scripts share one source of copy.
import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'vm';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');

export function loadDict() {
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
    return ctx.NexaDuoI18n.dict;
}
