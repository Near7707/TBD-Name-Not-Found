const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const source = readFileSync(join(__dirname, '..', 'index.js'), 'utf8');

function load({ lang = '', extensionSettings = {}, fetch } = {}) {
    const hook = {};
    const sandbox = {
        __TBD_TEST__: hook,
        SillyTavern: { getContext: () => ({ extensionSettings, saveSettingsDebounced() {} }) },
        localStorage: { getItem: k => (k === 'language' ? lang : null) },
        navigator: { language: 'en-US' },
        Event: class { constructor(type, o) { this.type = type; Object.assign(this, o); } },
        document: { getElementById: () => null },
        jQuery: () => { throw new Error('init should not run in tests'); },
        URLSearchParams,
        fetch,
    };
    sandbox.globalThis = sandbox;
    vm.runInNewContext(source, sandbox);
    return { api: hook.api, extensionSettings };
}

// Same numbers every time, so tests are stable.
function seeded(seed = 1) {
    let s = seed;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

test('every seed is different enough and respects length', () => {
    const { api } = load();
    const seeds = api.rollSeeds(30, { length: 'short' }, seeded(7));
    assert.equal(seeds.length, 30);
    for (const s of seeds) {
        assert.ok(s.syllables >= 1 && s.syllables <= 2);
        assert.ok(s.start && s.texture && s.spark);
    }
    const combos = new Set(seeds.map(s => `${s.start}|${s.texture}|${s.spark}`));
    assert.ok(combos.size > 25, 'seeds should rarely repeat');
});

test('must-contain drops the forced start letter', () => {
    const { api } = load();
    const seeds = api.rollSeeds(10, { mustContain: 'ren' }, seeded(3));
    assert.ok(seeds.every(s => s.start === undefined));
});

test('prompt carries seeds, avoid list and note language', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'custom', customVibe: 'foggy harbor', gender: 'feminine', length: 'any', mustContain: '' };
    const seeds = api.rollSeeds(3, form, seeded(5));
    const msgs = api.buildMessages(form, seeds, { lang: 'ko', avoid: ['Elara', 'Brindle'] });
    const user = msgs[1].content;
    assert.match(user, /Invent 3 original names/);
    assert.match(user, /foggy harbor/);
    assert.match(user, /Gender feel: feminine/);
    assert.match(user, /Do NOT use these names.*Elara, Brindle/);
    assert.match(user, /in Korean/);
    assert.match(user, /1\. starts with/);
    assert.match(user, /3\. starts with/);
});

test('gender is left out for non-person targets', () => {
    const { api } = load();
    const form = { target: 'place', vibe: 'fantasy', gender: 'masculine', length: 'any', mustContain: '' };
    const msgs = api.buildMessages(form, api.rollSeeds(1, form, seeded(2)), {});
    assert.doesNotMatch(msgs[1].content, /Gender feel/);
});

test('reads a JSON answer, even wrapped in thinking and code fences', () => {
    const { api } = load();
    const raw = '<think>hmm [not this]</think>\n```json\n[{"name":"Brindlecote","note":"cozy hedge"},{"name":"Harrowick","meaning":"old ford town"}]\n```';
    const out = api.parseNames(raw);
    assert.deepEqual([...out.map(n => n.name)], ['Brindlecote', 'Harrowick']);
    assert.equal(out[1].note, 'old ford town');
});

test('falls back to numbered lines when JSON is broken', () => {
    const { api } = load();
    const raw = '1. **Tamsell** — salt and bells\n2. Corvane: crow-dark\n- Pellow - soft pillow sound';
    const out = api.parseNames(raw);
    assert.deepEqual([...out.map(n => n.name)], ['Tamsell', 'Corvane', 'Pellow']);
});

test('filter removes avoided and repeated names, ignoring case', () => {
    const { api } = load();
    const out = api.filterNames(
        [{ name: 'Elara' }, { name: 'Quillon' }, { name: 'quillon' }, { name: 'Marrow' }],
        ['elara'],
    );
    assert.deepEqual([...out.map(n => n.name)], ['Quillon', 'Marrow']);
});

test('history is remembered, capped, and feeds the avoid list', () => {
    const { api } = load();
    const st = api.settings();
    st.historySize = 10;
    api.rememberNames(Array.from({ length: 15 }, (_, i) => `Name${i}`), st);
    assert.equal(st.history.length, 10);
    assert.equal(st.history[0], 'Name5');
    assert.ok(api.avoidList(st).includes('Name14'));
    st.rememberHistory = false;
    assert.ok(!api.avoidList(st).includes('Name14'));
    assert.ok(api.avoidList(st).includes('Elara'), 'clichés are always avoided');
});

test('own ban list splits on commas and new lines', () => {
    const { api } = load();
    const st = api.settings();
    st.banList = 'Foo, Bar\nBaz';
    const avoid = api.avoidList(st);
    for (const n of ['Foo', 'Bar', 'Baz']) assert.ok(avoid.includes(n));
});

test('settings fill defaults and clamp the count', () => {
    const extensionSettings = { tbd_names: { count: 99, theme: 'nope' } };
    const { api } = load({ extensionSettings });
    const st = api.settings();
    assert.equal(st.count, 30);
    assert.equal(st.theme, 'st');
    assert.equal(st.form.target, 'person');
    assert.equal(st.effects, true);
});

test('language: English by default, Korean when SillyTavern is Korean', () => {
    assert.equal(load({ lang: '' }).api.detectLang('auto'), 'en');
    assert.equal(load({ lang: 'ko-kr' }).api.detectLang('auto'), 'ko');
    assert.equal(load({ lang: 'ko-kr' }).api.detectLang('en'), 'en');
});

test('English and Korean have the same text keys', () => {
    const { api } = load();
    const keys = o => Object.keys(o).sort();
    assert.deepEqual(keys(api.STRINGS.ko), keys(api.STRINGS.en));
    for (const k of ['t', 'v', 'g', 'l', 'th']) assert.deepEqual(keys(api.STRINGS.ko[k]), keys(api.STRINGS.en[k]));
    assert.deepEqual(keys(api.STRINGS.en.th), [...api.THEMES].sort());
});

test('token budget grows with big batches', () => {
    const { api } = load();
    const st = api.settings();
    st.maxTokens = 1000;
    assert.equal(api.tokensFor(5, st), 1000);
    assert.equal(api.tokensFor(30, st), 300 + 30 * 100);
});

test('sound choice goes in the prompt and replaces the random texture', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'fantasy', gender: 'any', length: 'any', sound: 'hard', mustContain: '' };
    const user = api.buildMessages(form, api.rollSeeds(4, form, seeded(9)), {})[1].content;
    assert.match(user, /Sound: hard and firm/);
    assert.match(user, /not by the letters/);
    assert.doesNotMatch(user, /\d+ syllables?, [a-z-]+ sound/);
    const plain = api.buildMessages({ ...form, sound: 'any' }, api.rollSeeds(2, form, seeded(9)), {})[1].content;
    assert.doesNotMatch(plain, /Sound:/);
});

test('reshape prompt names the source, the direction and the avoid list', () => {
    const { api } = load();
    assert.deepEqual([...api.REFINE_MODES], ['soft', 'hard', 'sharp', 'bright', 'dark', 'shorter', 'longer']);
    const form = { target: 'place', vibe: 'gothic', gender: 'any', length: 'any', sound: 'any', mustContain: '' };
    const msgs = api.buildRefineMessages({ name: 'Dorwick' }, 'bright', form, { lang: 'ko', avoid: ['Dorwick', 'Tirken'] });
    const user = msgs[1].content;
    assert.match(user, /"Dorwick"/);
    assert.match(user, /Make 3 new variants/);
    assert.match(user, /front vowels/);
    assert.match(user, /Do NOT use these names.*Dorwick, Tirken/);
    assert.match(user, /in Korean/);
});

test('reshape prompt asks for real sound changes and can ask for just one', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'fantasy', gender: 'any', length: 'any', sound: 'any', mustContain: '' };
    const user = api.buildRefineMessages({ name: 'Brinet' }, 'hard', form, { count: 1 })[1].content;
    assert.match(user, /Make 1 new variant that/);
    assert.match(user, /not just by gluing a letter/);
    assert.match(user, /easy to pronounce/);
    assert.match(user, /pull the other way/);
    assert.match(user, /well-known real or mythological name/);
});

test('places get place rules, kind and setting-fitting seeds', () => {
    const { api } = load();
    const form = { target: 'place', vibe: 'scifi', kind: 'transit', kindText: '', gender: 'any', length: 'any', sound: 'any', mustContain: '' };
    const seeds = api.rollSeeds(20, form, seeded(4));
    for (const s of seeds) assert.ok(api.SPARKS.scifi.includes(s.spark), `sci-fi seed should be sci-fi: ${s.spark}`);
    assert.ok(!seeds.some(s => ['-wyn', '-ia', '-el'].includes(s.ending)), 'places never get person endings');
    const user = api.buildMessages(form, seeds.slice(0, 3), {})[1].content;
    assert.match(user, /specifically a station, port or airport/);
    assert.match(user, /not like a person's first name/);
    assert.match(user, /tech or corporate roots/);
    assert.match(user, /setting and what is being named come first/);
    assert.match(user, /may use real words/);
    assert.match(user, /single bare everyday word/);
    assert.ok(seeds.every(s => s.shape), 'places get a shape too');
    assert.ok(seeds.some(s => /real word/.test(s.shape)) && seeds.some(s => /invented/.test(s.shape)), 'mix of real-word and invented shapes');
    const person = api.buildMessages({ ...form, target: 'person' }, api.rollSeeds(1, { ...form, target: 'person' }, seeded(2)), {})[1].content;
    assert.match(person, /plain existing English word/);
});

test('custom kind and "other" use the typed text', () => {
    const { api } = load();
    assert.match(api.targetText({ target: 'place', kind: 'custom', kindText: 'a lake where a dragon sleeps' }), /specifically: "a lake where a dragon sleeps"/);
    assert.match(api.targetText({ target: 'other', kindText: 'a pirate ship' }), /"a pirate ship"/);
    assert.equal(api.targetText({ target: 'shop', kind: 'nope' }), 'a shop or business');
});

test('shops and items get a shape and may use real words', () => {
    const { api } = load();
    const form = { target: 'shop', vibe: 'cozy', kind: 'bakery', gender: 'any', length: 'any', sound: 'any', mustContain: '' };
    const seeds = api.rollSeeds(5, form, seeded(6));
    assert.ok(seeds.every(s => s.shape && !s.ending));
    const user = api.buildMessages(form, seeds, {})[1].content;
    assert.match(user, /shape: /);
    assert.match(user, /main word starts with/);
    assert.match(user, /may use real words/);
    assert.doesNotMatch(user, /plain existing English word/);
});

test('reading is asked for only when on, and is read back', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'fantasy', gender: 'any', length: 'any', sound: 'any', mustContain: '' };
    const seeds = api.rollSeeds(2, form, seeded(1));
    assert.match(api.buildMessages(form, seeds, { lang: 'ko', reading: true })[1].content, /Korean Hangul/);
    assert.match(api.buildMessages(form, seeds, { lang: 'en', reading: true })[1].content, /stressed syllable in capitals/);
    assert.doesNotMatch(api.buildMessages(form, seeds, { lang: 'ko' })[1].content, /"read"/);
    assert.match(api.buildRefineMessages({ name: 'Quilla' }, 'soft', form, { lang: 'ko', reading: true })[1].content, /"read"/);
    const out = api.parseNames('[{"name":"Quilla","read":"퀼라","note":"x"},{"name":"Aren","note":"y"}]');
    assert.equal(out[0].read, '퀼라');
    assert.equal(out[1].read, '');
    const lines = api.parseNames('1. Quilla (KWIL-uh) — soft');
    assert.equal(lines[0].name, 'Quilla');
    assert.equal(lines[0].read, 'KWIL-uh');
    assert.ok(api.settings().showReading, 'reading is on by default');
});

test('kind labels exist in both languages for every kind', () => {
    const { api } = load();
    for (const [target, keys] of Object.entries(api.KINDS)) {
        for (const lang of ['en', 'ko']) assert.deepEqual(Object.keys(api.STRINGS[lang].k[target]).sort(), [...keys].sort(), `${lang} ${target}`);
    }
});

test('old kinds carry over to the new everyday lists', () => {
    const { api } = load();
    assert.equal(api.normalizeKind('place', 'castle'), 'fort');
    assert.equal(api.normalizeKind('shop', 'smithy'), 'weapons');
    assert.equal(api.normalizeKind('item', 'potion'), 'medicine');
    assert.equal(api.normalizeKind('item', 'device'), 'device');
    assert.equal(api.normalizeKind('item', 'staff'), 'any');
    assert.equal(api.normalizeKind('person', 'city'), 'any');
    assert.ok(!api.KINDS.item.includes('potion') && !api.KINDS.item.includes('staff'), 'no fantasy-only item kinds left');
});

test('the details box goes into the prompt', () => {
    const { api } = load();
    assert.match(api.targetText({ target: 'item', kind: 'device', kindText: 'a half-broken military drone' }),
        /specifically an electronic device or gadget\. Details from the user: "a half-broken military drone"/);
    // No kind picked: the details say what the thing itself is.
    assert.match(api.targetText({ target: 'place', kind: 'any', kindText: 'an abandoned subway station' }), /a place, namely: "an abandoned subway station" \(the name is for this exact thing/);
    assert.match(api.targetText({ target: 'item', kind: 'any', kindText: '빵' }), /an item or object, namely: "빵"/);
    assert.equal(api.targetText({ target: 'shop', kind: 'bar', kindText: '  ' }), 'a shop or business, specifically a bar or pub');
});

test('one batch does not repeat an ending', () => {
    const { api } = load();
    const form = { target: 'place', vibe: 'scifi', kind: 'any', length: 'any', sound: 'any', mustContain: '' };
    for (let k = 1; k < 30; k++) {
        const ends = api.rollSeeds(8, form, seeded(k)).map(s => s.ending).filter(Boolean);
        assert.equal(new Set(ends).size, ends.length, `seed ${k}: ${ends}`);
    }
    assert.match(api.buildMessages(form, api.rollSeeds(3, form, seeded(1)), {})[1].content, /no two names may share the same ending/);
});

test('person name shape: plain given name stays the old way', () => {
    const { api } = load();
    assert.equal(api.nameShape({ target: 'person', parts: ['given'], extras: [] }), null);
    assert.equal(api.nameShape({ target: 'place', parts: ['given', 'family'] }), null);
    assert.equal(api.nameShape({ target: 'person', parts: [], extras: [] }), null, 'nothing picked falls back to a given name');
    const s = api.nameShape({ target: 'person', parts: ['family', 'given'], extras: ['codename', 'title'], fixedFamily: ' Holloway ' });
    assert.deepEqual([...s.roles], ['title', 'given', 'family', 'codename']);
    assert.equal(s.fixed, 'Holloway');
    assert.equal(api.nameShape({ target: 'person', parts: ['family'], fixedFamily: 'Holloway' }).fixed, '', 'only a kept family name leaves nothing to make');
});

test('full-name prompt lists the parts and asks for parts JSON', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'medieval', gender: 'feminine', length: 'any', sound: 'any', mustContain: '', parts: ['given', 'family'], extras: ['epithet'], fixedFamily: '' };
    const seeds = api.rollSeeds(4, form, seeded(3));
    assert.ok(seeds.every(s => s.family), 'family style seeds');
    assert.equal(new Set(seeds.map(s => s.family)).size, 4, 'no repeated family style in one batch');
    const user = api.buildMessages(form, seeds, { lang: 'ko', reading: true })[1].content;
    assert.match(user, /full names for a person/);
    assert.match(user, /- given: given \(first\) name/);
    assert.match(user, /- epithet:/);
    assert.match(user, /given name: starts with/);
    assert.match(user, /family name: /);
    assert.match(user, /"parts": \{"given": "\.\.\.", "family": "\.\.\.", "epithet": "\.\.\."\}/);
    assert.match(user, /whole full name, with a space/);
    assert.match(user, /No two family names may be the same/);
    assert.match(user, /spread the given-name endings out/);
    assert.match(user, /Family names, epithets and titles may use real words/);
    const fixed = api.buildMessages({ ...form, fixedFamily: 'Holloway' }, api.rollSeeds(2, { ...form, fixedFamily: 'Holloway' }, seeded(3)), {})[1].content;
    assert.match(fixed, /always exactly "Holloway"/);
    assert.doesNotMatch(fixed, /family name: from/);
});

test('parts answers become pieces in order, with a kept family name', () => {
    const { api } = load();
    const form = { target: 'person', parts: ['given', 'middle', 'family'], extras: ['title', 'codename', 'alias'], fixedFamily: 'Holloway' };
    const raw = '[{"parts":{"codename":"\\"Nightjar\\"","given":"Mira","middle":"Aldous","family":"Wrong","title":"Captain","alias":"Wren"},"read":"캡틴 미라 올더스 할로웨이","note":"x"}]';
    const [r] = api.applyShape(api.parseNames(raw), form);
    assert.equal(r.name, 'Captain Mira Aldous Holloway "Nightjar" (Wren)');
    assert.deepEqual([...r.pieces.map(p => p.role)], ['title', 'given', 'middle', 'family', 'codename', 'alias']);
    assert.equal(r.pieces[3].fixed, true);
    assert.equal(r.pieces[4].text, 'Nightjar');
    assert.deepEqual([...api.memoryNames(r)], ['Mira', 'Aldous', 'Nightjar', 'Wren'], 'no title, no kept family name');
    // A banned part knocks the whole name out; a plain answer still passes.
    assert.equal(api.filterNames([r], ['aldous']).length, 0);
    const plain = api.applyShape(api.parseNames('[{"name":"Mira Holloway","note":"y"}]'), form);
    assert.equal(plain[0].name, 'Mira Holloway');
    assert.equal(plain[0].pieces, undefined);
});

test('swapping one part asks for that part only', () => {
    const { api } = load();
    const src = { name: 'Mira Holloway', pieces: [{ role: 'given', text: 'Mira' }, { role: 'family', text: 'Holloway' }] };
    const user = api.buildPieceMessages(src, 'given', { vibe: 'cozy', gender: 'feminine' }, { reading: true, lang: 'en', avoid: ['Lyra'] })[1].content;
    assert.match(user, /Replace only its given part, now "Mira"/);
    assert.match(user, /given "Mira", family "Holloway"/);
    assert.match(user, /Gender feel: feminine/);
    assert.match(user, /Lyra/);
    assert.match(user, /"name" is the new part only/);
    const fam = api.buildPieceMessages(src, 'family', { vibe: 'cozy', gender: 'feminine' }, {})[1].content;
    assert.doesNotMatch(fam, /Gender feel/);
});

test('part labels exist in both languages', () => {
    const { api } = load();
    for (const lang of ['en', 'ko']) {
        const L = api.STRINGS[lang];
        assert.deepEqual(Object.keys(L.pc).sort(), ['family', 'given', 'middle']);
        assert.equal(Object.keys(L.ex).length, 8);
        for (const k of ['parts', 'extras', 'fixedFamily', 'fixedFamilyPh', 'copyPiece', 'rerollPiece', 'rerollingPiece', 'pieceRerolled']) assert.ok(L[k], `${lang}.${k}`);
    }
});

test('v0.1.9: person seeds follow the setting', () => {
    const { api } = load();
    const fantasyOnly = ['-wyn', '-ith', '-ond', '-ock', '-ane'];
    for (const vibe of ['scifi', 'modern', 'cozy']) {
        const form = { target: 'person', vibe, length: 'any', sound: 'any', mustContain: '' };
        const seeds = api.rollSeeds(40, form, seeded(9));
        assert.ok(!seeds.some(s => fantasyOnly.includes(s.ending)), `${vibe} got a fantasy ending`);
        if (vibe !== 'cozy') assert.ok(!seeds.some(s => ['old-fashioned', 'earthy'].includes(s.texture)), `${vibe} got an old texture`);
    }
    const custom = api.rollSeeds(20, { target: 'person', vibe: 'custom', customVibe: '1920s noir' }, seeded(2));
    assert.ok(custom.every(s => !s.spark && !s.ending), 'a typed vibe gets no inspiration word and no ending');
    const sf = { target: 'person', vibe: 'scifi', length: 'any', sound: 'any', mustContain: '' };
    const user = api.buildMessages(sf, api.rollSeeds(3, sf, seeded(1)), {})[1].content;
    assert.match(user, /Never like fantasy elves/);
    assert.match(user, /Setting \/ vibe: sci-fi \/ cyberpunk \(future technology, space travel, corporations, code\)/, 'no "neon" pushed by the vibe line');
    assert.doesNotMatch(api.buildMessages(sf, [], {})[0].content, /fantasy/);
});

test('v0.1.9: part examples follow the setting', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'scifi', gender: 'any', length: 'any', sound: 'any', mustContain: '', parts: ['given'], extras: ['title', 'epithet'] };
    const user = api.buildMessages(form, api.rollSeeds(2, form, seeded(3)), {})[1].content;
    assert.match(user, /- title: title or honorific \(like Dr\., Commander/);
    assert.doesNotMatch(user, /Sir, Lady|the Grey/);
    const old = api.buildMessages({ ...form, vibe: 'medieval' }, api.rollSeeds(2, { ...form, vibe: 'medieval' }, seeded(3)), {})[1].content;
    assert.match(old, /Sir, Lady/);
    const src = { name: 'Kade "Static"', pieces: [{ role: 'given', text: 'Kade' }, { role: 'codename', text: 'Static' }] };
    const piece = api.buildPieceMessages(src, 'codename', { vibe: 'scifi' }, {})[1].content;
    assert.match(piece, /like Static, Vex-9/);
    assert.match(piece, /Never like fantasy elves/);
});

test('v0.1.9: details and batches keep inspiration words in check', () => {
    const { api } = load();
    const bread = { target: 'item', vibe: 'modern', kind: 'any', kindText: '빵', length: 'short', sound: 'any', mustContain: '' };
    const seeds = api.rollSeeds(5, bread, seeded(4));
    assert.ok(seeds.every(s => !s.spark), 'typed details drop the inspiration word');
    assert.ok(!seeds.some(s => /the … of|epithet/.test(s.shape)), 'no old-world shapes in a modern setting');
    const user = api.buildMessages(bread, seeds, {})[1].content;
    assert.doesNotMatch(user, /inspiration: "/);
    assert.match(user, /plain word for this kind of thing/);
    assert.match(user, /ignore it if it doesn't fit/);
    assert.match(user, /same idea or image/);
    for (let k = 1; k < 20; k++) {
        const sparks = api.rollSeeds(8, { target: 'shop', vibe: 'scifi' }, seeded(k)).map(s => s.spark);
        assert.equal(new Set(sparks).size, sparks.length, `seed ${k}: repeated inspiration word`);
    }
});

test('v0.1.9: extras fold is closed by default', () => {
    const { api } = load();
    assert.equal(api.settings().extrasOpen, false);
});

test('v0.1.10: plain-word names are marked, and left out only when asked', () => {
    const { api, extensionSettings } = load();
    assert.equal(api.settings().wordNames, 'mark', 'mark by default');
    assert.equal(api.WORD_NAMES.get('wren'), '굴뚝새');
    const person = { target: 'person' };
    assert.deepEqual([...api.wordHits({ name: 'Wren', form: person }).map(w => w.word)], ['wren']);
    assert.equal(api.wordHits({ name: 'Wrenna', form: person }).length, 0, 'only exact words');
    assert.equal(api.wordHits({ name: 'Ox', form: { target: 'item' } }).length, 0, 'items may use real words');
    const full = { name: 'Ash Stone', pieces: [{ role: 'given', text: 'Ash' }, { role: 'family', text: 'Stone' }], form: person };
    assert.deepEqual([...api.wordHits(full).map(w => w.word)], ['ash'], 'family names may be words');
    const list = [{ name: 'Wren', note: '' }, { name: 'Voreth', note: '' }];
    assert.equal(api.keepNames(list, [], person).length, 2, 'marking keeps them');
    extensionSettings.tbd_names.wordNames = 'filter';
    assert.deepEqual([...api.keepNames(list, [], person).map(n => n.name)], ['Voreth']);
    extensionSettings.tbd_names.wordNames = 'nonsense';
    assert.equal(api.settings().wordNames, 'mark');
    for (const lang of ['en', 'ko']) {
        const L = api.STRINGS[lang];
        assert.ok(L.sWords && L.sWordOpts.mark && L.sWordOpts.filter && L.wordTip);
        assert.ok(L.wordTag([{ word: 'wren', ko: '굴뚝새' }]).length);
    }
});

test('v0.1.11: a cut-off answer keeps its finished names and never shows JSON as a name', () => {
    const { api } = load();
    const raw = '<think>hmm</think>[{"parts": {"given": "Parith", "family": "Marlfield"}, "read": "페리스 말필드", "note": "토속적인 {이름}."}, {"parts": {"given": "Delvor", "family": "Chandler"}, "read": "델보르 챈들러", "note": "a \\"quoted\\" note"}, {"parts": {"given": "Joth';
    assert.equal(api.answerCut(raw), true);
    const form = { target: 'person', parts: ['given', 'family'], extras: [] };
    const names = api.applyShape(api.parseNames(raw), form);
    assert.deepEqual([...names.map(n => n.name)], ['Parith Marlfield', 'Delvor Chandler']);
    assert.equal(names[0].note, '토속적인 {이름}.');
    // Even with no finished object, no JSON bit becomes a name.
    assert.equal(api.parseNames('[{"parts": {"given": "Jo').length, 0);
    assert.equal(api.answerCut('[{"name":"Aren","note":"x"}]'), false);
    assert.equal(api.answerCut('1. Aren — x'), false);
    assert.equal(api.parseNames('1. Aren — soft').length, 1, 'plain line answers still work');
    assert.ok(!api.looksLikeName('[{"parts') && api.looksLikeName('Aren'));
});

test('v0.1.11: max tokens default 2000, old default moves once, junk history is cleaned', () => {
    const fresh = load();
    assert.equal(fresh.api.settings().maxTokens, 2000);
    const old = load({ extensionSettings: { tbd_names: { maxTokens: 1000, history: ['Aren', '[{"parts', 'Mira'] } } });
    const st = old.api.settings();
    assert.equal(st.maxTokens, 2000);
    assert.deepEqual([...st.history], ['Aren', 'Mira']);
    st.maxTokens = 1000; // chosen again by the user after the move: stays
    assert.equal(old.api.settings().maxTokens, 1000);
    const own = load({ extensionSettings: { tbd_names: { maxTokens: 1500 } } });
    assert.equal(own.api.settings().maxTokens, 1500, 'a typed number stays');
    old.api.rememberNames(['{bad', 'Voreth'], st);
    assert.ok(!st.history.includes('{bad') && st.history.includes('Voreth'));
});

test('v0.1.12: past names list shows newest first, escaped, and the insert button is gone', () => {
    const { api } = load();
    const st = api.settings();
    st.history = ['Aldric', 'Bo<b>x', 'Corveth'];
    const L = api.STRINGS.ko;
    const html = api.historyHtml(st, L);
    assert.ok(html.indexOf('Corveth') < html.indexOf('Aldric'));
    assert.ok(!html.includes('<b>') && html.includes('Bo&lt;b&gt;x'));
    assert.ok(html.includes('data-i="2"'));
    st.history = [];
    assert.ok(api.historyHtml(st, L).includes(L.sHistoryEmpty));
    for (const lang of ['en', 'ko']) {
        const S = api.STRINGS[lang];
        assert.ok(S.sHistoryShow.includes('{n}') && S.sHistoryRemove);
        assert.equal(S.insert, undefined);
    }
    assert.equal(api.insertAtCursor, undefined);
});

test('v0.1.13: "like this" words steer the prompt, drop random nudges, and never come back as the name', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'fantasy', length: 'any', sound: 'any', likeText: 'Elric, Aldous ,, Elric', likeMode: 'sound', parts: ['given'], extras: [] };
    assert.deepEqual([...api.likeWords(form)], ['Elric', 'Aldous']);
    const seeds = api.rollSeeds(5, form);
    for (const s of seeds) assert.ok(!s.start && !s.ending && !s.texture && !s.spark && !s.syllables);
    const feelSeeds = api.rollSeeds(5, { ...form, likeMode: 'feel' });
    for (const s of feelSeeds) assert.ok(!s.start && !s.ending && !s.spark && s.syllables);
    const msg = api.buildMessages(form, seeds, { lang: 'en' })[1].content;
    assert.ok(msg.includes('sound like "Elric", "Aldous"') && msg.includes('Never use those words themselves'));
    assert.ok(!msg.includes('Do NOT use these names or close variants: Elric'));
    const feel = api.buildMessages({ ...form, likeMode: 'feel' }, feelSeeds, { lang: 'en' })[1].content;
    assert.ok(feel.includes('same feel as'));
    // Empty box: nothing changes.
    const plain = { ...form, likeText: '  ' };
    assert.equal(api.likeRule(plain, 'name'), '');
    assert.ok(api.rollSeeds(3, plain).every(s => s.start && s.syllables));
    // Exact copies are dropped, near ones kept.
    const kept = api.keepNames([{ name: 'elric' }, { name: 'Elrin' }, { name: 'Bran Elric', pieces: [{ role: 'given', text: 'Elric' }, { role: 'family', text: 'Bran' }] }], [], form);
    assert.deepEqual([...kept.map(n => n.name)], ['Elrin']);
    // Full names: the rule is about the given name.
    const shaped = { ...form, parts: ['given', 'family'] };
    assert.ok(api.buildMessages(shaped, api.rollSeeds(2, shaped), { lang: 'en' })[1].content.includes('Make each given name sound like'));
    for (const lang of ['en', 'ko']) {
        const L = api.STRINGS[lang];
        assert.ok(L.like && L.likePh && L.likeMode && L.likeModes.sound && L.likeModes.feel);
    }
});

test('v0.1.14: empty answers get their own message, and the preset can stay home', async () => {
    const { api, extensionSettings } = load();
    const L = api.STRINGS.ko;
    assert.equal(api.answerEmpty(''), true);
    assert.equal(api.answerEmpty('<think>long thought</think>\n  '), true);
    assert.equal(api.answerEmpty('<think>thinking that never ended'), true);
    assert.equal(api.answerEmpty('Sure! Here are some names.'), false);
    assert.ok(api.failText('<think>x</think>', L).includes(L.thinkFail));
    assert.ok(api.failText('', L).includes(L.emptyFail));
    assert.ok(api.failText('<think>never closed', L).includes(L.thinkFail));
    assert.ok(api.failText('[{"name": "Ab', L).includes(L.cutFail));
    assert.ok(api.failText('I can help with that.', L).includes(L.parseFail));
    for (const lang of ['en', 'ko']) {
        const S = api.STRINGS[lang];
        assert.ok(S.emptyFail && S.thinkFail && S.showRaw && S.hideRaw && S.rawEmpty && S.sPreset && S.sPresetHint);
    }
    // v0.1.15: off by default, and a saved "on" from v0.1.14 moves to off once; a later choice stays.
    assert.equal(api.settings().sendPreset, false);
    const old = load({ extensionSettings: { tbd_names: { sendPreset: true } } });
    assert.equal(old.api.settings().sendPreset, false);
    old.extensionSettings.tbd_names.sendPreset = true;
    assert.equal(old.api.settings().sendPreset, true);
});

test('v0.1.14: profile requests pass the preset choice and keep separate thinking for "see the answer"', async () => {
    const calls = [];
    const hook = {};
    const ctxObj = {
        extensionSettings: {},
        saveSettingsDebounced() {},
        ConnectionManagerRequestService: { sendRequest: async (id, msgs, max, o) => { calls.push(o); return { content: '', reasoning: 'hmm, names…' }; } },
    };
    const sandbox = {
        __TBD_TEST__: hook, SillyTavern: { getContext: () => ctxObj },
        localStorage: { getItem: () => null }, navigator: { language: 'en-US' },
        document: { getElementById: () => null }, jQuery: () => { throw new Error('no init'); },
    };
    sandbox.globalThis = sandbox;
    vm.runInNewContext(source, sandbox);
    const api = hook.api;
    const raw = await api.requestLLM([], { profileId: 'p1', maxTokens: 100, sendPreset: false });
    assert.equal(calls[0].includePreset, false);
    assert.equal(calls[0].includeInstruct, true);
    assert.ok(raw.includes('hmm, names'));
    assert.equal(api.answerEmpty(raw), true);
    assert.equal(api.parseNames(raw).length, 0);
    await api.requestLLM([], { profileId: 'p1', maxTokens: 100 });
    assert.equal(calls[1].includePreset, false);
    await api.requestLLM([], { profileId: 'p1', maxTokens: 100, sendPreset: true });
    assert.equal(calls[2].includePreset, true);
});

test('v0.1.16: sound-alike words beat the vibe, allow shared endings and say what to keep', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'medieval', gender: 'any', length: 'short', sound: 'any', likeText: 'Morvane', likeMode: 'sound', parts: ['given'], extras: [] };
    const msg = api.buildMessages(form, api.rollSeeds(5, form), { lang: 'en' })[1].content;
    assert.ok(msg.includes('follow them even if they don\'t match the setting'));
    assert.ok(!msg.includes('The setting and what is being named come first'));
    assert.ok(!msg.includes('share the same ending'));
    assert.ok(msg.includes('Go by ear') && !msg.includes('e.g. "'));
    // Full name: given endings may match, family names still may not repeat.
    const shaped = { ...form, parts: ['given', 'family'] };
    const full = api.buildMessages(shaped, api.rollSeeds(3, shaped), { lang: 'en' })[1].content;
    assert.ok(!full.includes('share the same ending') && full.includes('no two family names may be the same'));
    // Feel mode keeps the ending rule but the like words still come before the vibe.
    const feel = api.buildMessages({ ...form, likeMode: 'feel' }, api.rollSeeds(3, { ...form, likeMode: 'feel' }), { lang: 'en' })[1].content;
    assert.ok(feel.includes('share the same ending') && feel.includes('follow them even if'));
    // Empty box: unchanged.
    const plain = api.buildMessages({ ...form, likeText: '' }, api.rollSeeds(3, { ...form, likeText: '' }), { lang: 'en' })[1].content;
    assert.ok(plain.includes('The setting and what is being named come first') && plain.includes('share the same ending'));
});

test('v0.1.17: with only the given name on, no family name is asked for', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'medieval', gender: 'any', length: 'any', sound: 'any', parts: ['given'], extras: [] };
    const msg = api.buildMessages(form, api.rollSeeds(3, form), { lang: 'en' })[1].content;
    assert.ok(!msg.includes('optionally with a family name'));
    assert.ok(msg.includes('Give only the given name, with no family name after it.'));
    // Family on: the full-name rules take over, no "given only" line.
    const full = api.buildMessages({ ...form, parts: ['given', 'family'] }, api.rollSeeds(3, { ...form, parts: ['given', 'family'] }), { lang: 'en' })[1].content;
    assert.ok(!full.includes('Give only the given name'));
    // Places are untouched.
    const place = api.buildMessages({ ...form, target: 'place' }, api.rollSeeds(3, { ...form, target: 'place' }), { lang: 'en' })[1].content;
    assert.ok(!place.includes('Give only the given name'));
});

test('v0.1.18: thinking effort is sent only when picked, and sound-alike asks less', async () => {
    const calls = [];
    const hook = {};
    const ctxObj = {
        extensionSettings: {}, saveSettingsDebounced() {},
        ConnectionManagerRequestService: { sendRequest: async (...a) => { calls.push(a); return { content: '[]' }; } },
    };
    const sb = { __TBD_TEST__: hook, SillyTavern: { getContext: () => ctxObj }, localStorage: { getItem: () => null }, navigator: { language: 'en' }, Event: class {}, document: { getElementById: () => null }, jQuery: () => { throw new Error('no init'); } };
    sb.globalThis = sb;
    vm.runInNewContext(source, sb);
    const api = hook.api;
    assert.equal(api.settings().reasoning, 'default');
    await api.requestLLM([{ role: 'user', content: 'x' }], { profileId: 'p', maxTokens: 100 });
    assert.deepEqual({ ...calls[0][4] }, {});
    await api.requestLLM([{ role: 'user', content: 'x' }], { profileId: 'p', maxTokens: 100, reasoning: 'low' });
    assert.equal(calls[1][4].reasoning_effort, 'low');
    // A bad saved value falls back to default.
    ctxObj.extensionSettings.tbd_names.reasoning = 'banana';
    assert.equal(api.settings().reasoning, 'default');
    // Each sound-alike name gets its own part to echo; no inspiration rules or same-idea rule then.
    const form = { target: 'person', vibe: 'medieval', gender: 'any', length: 'any', sound: 'any', likeText: 'Morvane', likeMode: 'sound', parts: ['given'], extras: [] };
    const seeds = api.rollSeeds(5, form);
    assert.equal(new Set(seeds.map(x => x.likeFocus)).size, 5);
    const msg = api.buildMessages(form, seeds, { lang: 'en' })[1].content;
    assert.ok(msg.includes('mostly in its ending') && !msg.includes('inspiration') && !msg.includes('same idea or image') && !msg.includes('same last word'));
    // Feel mode: no focus line.
    assert.ok(api.rollSeeds(3, { ...form, likeMode: 'feel' }).every(x => !x.likeFocus));
    for (const lang of ['en', 'ko']) {
        const L = api.STRINGS[lang];
        assert.ok(L.sThink && L.sThinkHint && Object.keys(L.sThinkOpts).length === 5);
    }
});

test('v0.1.19: max response tokens go up to 65000', () => {
    const { api, extensionSettings } = load({ extensionSettings: { tbd_names: { maxTokens: 40000 } } });
    assert.equal(api.tokensFor(5, api.settings()), 40000);
    extensionSettings.tbd_names.maxTokens = 999999;
    assert.equal(api.tokensFor(5, api.settings()), 65000);
});

test('v0.1.21: real-names choice changes the prompt and the seeds', () => {
    const { api } = load();
    const base = { target: 'person', vibe: 'medieval', gender: 'any', length: 'any', sound: 'any', parts: ['given'], extras: [] };
    // Default: invented only, said plainly; no "real" field asked for.
    const inv = api.buildMessages(base, api.rollSeeds(3, base, seeded(2)), { lang: 'en' })[1].content;
    assert.match(inv, /Invent 3 original names/);
    assert.match(inv, /don't hand back names that real people commonly have/);
    assert.ok(!inv.includes('"real"'));
    // Real names only: asks for names (not "invent original"), drops the plain-word rule, asks which are real.
    const only = { ...base, realNames: 'only' };
    const seeds = api.rollSeeds(5, only, seeded(4));
    assert.ok(seeds.every(s => !s.ending && !s.texture && !s.spark && s.start));
    const msg = api.buildMessages(only, seeds, { lang: 'en' })[1].content;
    assert.match(msg, /Give 5 names/);
    assert.match(msg, /Use real given names that people actually use/);
    assert.ok(!msg.includes('plain existing English word'));
    assert.match(msg, /"real": false/);
    // Full name: applies to given/middle/family, not to a kept family name or extras.
    const full = { ...base, realNames: 'near', parts: ['given', 'family'], extras: ['epithet'], fixedFamily: 'Holloway' };
    assert.deepEqual([...api.realRoles(full)], ['given']);
    const full2 = { ...full, fixedFamily: '' };
    assert.deepEqual([...api.realRoles(full2)], ['given', 'family']);
    const m2 = api.buildMessages(full2, api.rollSeeds(2, full2, seeded(1)), { lang: 'en' })[1].content;
    assert.match(m2, /Base the given and family names on real names/);
    assert.match(m2, /"real": \["\.\.\."\]/);
    // Not for places.
    assert.equal(api.realMode({ target: 'place', realNames: 'only' }), 'invented');
    assert.deepEqual([...api.realRule({ target: 'place', realNames: 'only' })], []);
    // No example names in the real-name lines (models copy examples).
    for (const mode of ['invented', 'near', 'mix', 'only']) {
        for (const line of api.realRule({ ...full2, realNames: mode })) assert.ok(!/[A-Z][a-z]+ →|like "[A-Z]/.test(line), line);
    }
});

test('v0.1.21: "real" marks come through, and keep real names past the word filter', () => {
    const { api } = load();
    const one = api.parseNames('[{"name":"Rose","note":"n","real":true},{"name":"Wren","note":"n","real":false}]');
    assert.equal(one[0].real, true);
    assert.equal(one[1].real, undefined);
    const st = { wordNames: 'filter' };
    const only = { target: 'person', realNames: 'only' };
    assert.deepEqual([...api.keepNames(one, [], only, st).map(n => n.name)], ['Rose']);
    // Invented mode: the word filter wins as before.
    assert.deepEqual([...api.keepNames(one, [], { target: 'person' }, st).map(n => n.name)], []);
    // Full names: a list marks just those parts.
    const form = { target: 'person', realNames: 'mix', parts: ['given', 'family'], extras: [] };
    const shaped = api.applyShape(api.parseNames('[{"parts":{"given":"Agnes","family":"Torvel"},"note":"n","real":["given"]}]'), form);
    assert.equal(shaped[0].real, true);
    assert.deepEqual([...shaped[0].pieces.map(p => !!p.real)], [true, false]);
    const none = api.applyShape(api.parseNames('[{"parts":{"given":"Ysmel","family":"Torvel"},"note":"n","real":[]}]'), form);
    assert.equal(none[0].real, undefined);
});

test('v0.1.21: AI favorites stay with "real names only", marked instead', () => {
    const { api } = load();
    assert.ok(api.avoidList({ banList: 'Brindle', rememberHistory: false, history: [] }, { target: 'person', realNames: 'mix' }).includes('Luna'));
    const av = api.avoidList({ banList: 'Brindle', rememberHistory: false, history: [] }, { target: 'person', realNames: 'only' });
    assert.ok(!av.includes('Luna') && av.includes('Brindle'));
    assert.ok(api.clicheHit({ name: 'Luna' }));
    assert.ok(!api.clicheHit({ name: 'Agnes' }));
});

test('v0.1.21: nicknames are asked for only when on, and shown under the name', () => {
    const { api, extensionSettings } = load({ lang: 'ko' });
    const st = api.settings();
    assert.equal(st.nicknames, false);
    const form = { target: 'person', vibe: 'fantasy', parts: ['given'], extras: [] };
    assert.equal(api.nickOn(form, st), false);
    st.nicknames = true;
    assert.equal(api.nickOn(form, st), true);
    assert.equal(api.nickOn({ target: 'place' }, st), false);
    assert.equal(api.nickOn({ ...form, parts: [], extras: ['codename'] }, st), false);
    const msg = api.buildMessages(form, api.rollSeeds(2, form, seeded(3)), { lang: 'en', nicks: true })[1].content;
    assert.match(msg, /"nicks": 2 or 3 short nicknames/);
    assert.match(msg, /"nicks": \["\.\.\.", "\.\.\."\]/);
    // Cleaned: no JSON bits, not the name itself, no repeats, at most 3.
    assert.deepEqual([...api.cleanNicks(['Mimi', 'mimi', 'Mirabel', '{x}', 'Ree', 'Bel', 'Ra'], 'Mirabel')], ['Mimi', 'Ree', 'Bel']);
    const parsed = api.parseNames('[{"name":"Mirabel","note":"n","nicks":["Mira","Belle"]}]');
    assert.deepEqual([...parsed[0].nicks], ['Mira', 'Belle']);
    api.setResults([{ ...parsed[0], real: true, form }]);
    const html = api.resultsHtml();
    assert.match(html, /애칭:/);
    assert.match(html, /class="tbd-nick" data-n="1"[^>]*>Belle</);
    assert.match(html, />실제</);
    // Turned off: not shown.
    extensionSettings.tbd_names.nicknames = false;
    assert.ok(!api.resultsHtml().includes('tbd-nick'));
});

test('v0.1.21: one swapped part follows the real-names choice', () => {
    const { api } = load();
    const src = { name: 'Agnes Torvel', pieces: [{ role: 'given', text: 'Agnes' }, { role: 'family', text: 'Torvel' }] };
    const form = { target: 'person', vibe: 'medieval', realNames: 'only', parts: ['given', 'family'], extras: [] };
    const msg = api.buildPieceMessages(src, 'given', form, { lang: 'en', nicks: true })[1].content;
    assert.match(msg, /Use a real name that people actually use/);
    assert.match(msg, /"real": false/);
    assert.match(msg, /"nicks"/);
    const fam = api.buildPieceMessages(src, 'family', { ...form, realNames: 'invented' }, { lang: 'en', nicks: true })[1].content;
    assert.ok(!fam.includes('"real"') && !fam.includes('"nicks"'));
    assert.match(fam, /Invent it/);
    // Refine in a real mode doesn't forbid landing near a real name.
    const ref = api.buildRefineMessages({ name: 'Agnes' }, 'soft', { target: 'person', vibe: 'medieval', realNames: 'near' }, { lang: 'en' })[1].content;
    assert.ok(!ref.includes('Bridget') && ref.includes('"real": false'));
});

test('v0.1.22: myth, game, Lovecraftian and weird vibes have their own seeds and rules', () => {
    const { api } = load();
    for (const vibe of ['myth', 'game', 'cosmic', 'weird']) {
        assert.ok(api.STRINGS.en.v[vibe] && api.STRINGS.ko.v[vibe], `${vibe} has labels`);
        assert.ok(api.SPARKS[vibe].length >= 20, `${vibe} has inspiration words`);
        assert.ok(api.FAMILY_STYLES[vibe], `${vibe} has family styles`);
        const seeds = api.rollSeeds(10, { target: 'person', vibe, length: 'any', sound: 'any', mustContain: '' }, seeded(5));
        assert.ok(seeds.every(s => api.SPARKS[vibe].includes(s.spark)), `${vibe} sparks come from its own list`);
        const user = api.buildMessages({ target: 'person', vibe, gender: 'any', length: 'any', sound: 'any', mustContain: '' }, seeds.slice(0, 2), {})[1].content;
        assert.ok(!/Setting \/ vibe: any/.test(user), `${vibe} has a vibe line`);
    }
    assert.equal(api.STRINGS.ko.v.cosmic, '러브크래프트풍');
    assert.equal(api.STRINGS.en.v.cosmic, 'Lovecraftian');
    // Lovecraftian: don't reuse canon; beings may sound alien.
    const other = api.buildMessages({ target: 'other', vibe: 'cosmic', length: 'any', sound: 'any', mustContain: '' }, [{}], {})[1].content;
    assert.match(other, /Lovecraft's own stories/);
    assert.match(other, /alien/);
    // Weird stays sayable, and weird places get no pushed ending.
    const weird = api.buildMessages({ target: 'place', vibe: 'weird', length: 'any', sound: 'any', mustContain: '' }, [{}], {})[1].content;
    assert.match(weird, /sayable aloud/);
    assert.ok(api.rollSeeds(10, { target: 'place', vibe: 'weird' }, seeded(6)).every(s => !s.ending));
    // Game items can get loot shapes; myth items the old epithet shapes.
    const gameShapes = new Set(api.rollSeeds(40, { target: 'item', vibe: 'game' }, seeded(7)).map(s => s.shape));
    assert.ok([...gameShapes].some(s => /legendary|loot/.test(s)));
    const mythShapes = new Set(api.rollSeeds(40, { target: 'item', vibe: 'myth' }, seeded(8)).map(s => s.shape));
    assert.ok(mythShapes.has('"the … of …"'));
});

test('v0.1.22: game favorites and Lovecraft names are marked, not avoided', () => {
    const { api } = load();
    assert.ok(api.clicheHit({ name: 'Shadowfang' }));
    assert.ok(!api.avoidList(api.settings(), { target: 'item' }).includes('Shadowfang'));
    assert.ok(api.canonHit({ name: 'Innsmouth' }) && api.canonHit({ name: "r'lyeh" }));
    assert.ok(!api.canonHit({ name: 'Innsmoor' }));
    const form = { target: 'place', vibe: 'cosmic' };
    api.setResults([{ name: 'Arkham', note: 'n', form }, { name: 'Bloodmoon', note: 'n', form }]);
    const html = api.resultsHtml();
    assert.match(html, />Lovecraft</);
    assert.match(html, />AI favorite</);
});

test('v0.1.23: Lovecraftian people are eldritch when invented, old-town folk with real names', () => {
    const { api } = load();
    const base = { target: 'person', vibe: 'cosmic', gender: 'any', length: 'any', sound: 'any', mustContain: '', parts: ['given', 'family'], extras: [] };
    const inv = api.buildMessages({ ...base, realNames: 'invented' }, api.rollSeeds(2, base, seeded(3)), {})[1].content;
    assert.match(inv, /eldritch/);
    assert.ok(!/coastal town/.test(inv));
    const near = { ...base, realNames: 'near' };
    const folk = api.buildMessages(near, api.rollSeeds(2, near, seeded(3)), {})[1].content;
    assert.match(folk, /New England coastal town/);
    assert.ok(!/eldritch/.test(folk));
    // Family-name seeds follow the same switch.
    assert.ok(api.rollSeeds(6, near, seeded(4)).every(s => api.FAMILY_STYLES.cosmicFolk.includes(s.family)));
    assert.ok(api.rollSeeds(6, { ...base, realNames: 'invented' }, seeded(4)).every(s => api.FAMILY_STYLES.cosmic.includes(s.family)));
});

test('v0.1.23: "real" gets a meaning per vibe; cozy is 포근한', () => {
    const { api } = load();
    const rule = vibe => api.realRule({ target: 'person', vibe, realNames: 'only' }).join(' ');
    assert.match(rule('myth'), /actual myths/);
    assert.match(rule('weird'), /rare and sound strange/);
    assert.match(rule('game'), /video game/);
    assert.ok(!/Here/.test(rule('medieval')));
    assert.match(api.realPieceRule({ target: 'person', vibe: 'weird', realNames: 'near', parts: ['given'] }, 'given'), /rare and sound strange/);
    assert.equal(api.STRINGS.ko.v.cozy, '포근한');
});

test('v0.1.23: less-used conditions fold, and the fold shows what was changed', () => {
    const { api, extensionSettings } = load({ lang: 'ko' });
    api.settings();
    const form = { target: 'person', vibe: 'fantasy', length: 'short', sound: 'hard', mustContain: '', likeText: 'Elric', likeMode: 'sound', realNames: 'mix', parts: ['given'], extras: [] };
    const fold = api.moreFoldHtml(form);
    assert.match(fold, /조건 더 보기/);
    assert.match(fold, /소리 느낌: 단단하게 · 비슷하게: Elric · 실제 이름도 섞기/);
    const html = api.formHtml(form);
    assert.match(html, /id="tbd_more" hidden/);
    // Still in the page (just hidden), so the form keeps reading them.
    for (const id of ['tbd_sound', 'tbd_must', 'tbd_like', 'tbd_likemode', 'tbd_realnames']) assert.ok(html.includes(`id="${id}"`), id);
    extensionSettings.tbd_names.moreOpen = true;
    assert.ok(!/id="tbd_more" hidden/.test(api.formHtml(form)));
    assert.ok(!/tbd-fold-sum/.test(api.moreFoldHtml(form)), 'open: no summary');
    // Nothing changed: no summary either.
    assert.ok(!/tbd-fold-sum/.test(api.moreFoldHtml({ target: 'place', length: 'any', sound: 'any' })));
});

test('v0.1.24: name check looks up the full name, each name part, and the Korean reading in Korean', () => {
    const { api } = load();
    const plain = api.checkTargets({ name: 'Vistra', read: '비스트라' }, 'en');
    assert.deepEqual([...plain.map(t => `${t.wiki}:${t.role}:${t.text}`)], ['en:full:Vistra']);
    const ko = api.checkTargets({ name: 'Vistra', read: '비스트라' }, 'ko');
    assert.deepEqual([...ko.map(t => `${t.wiki}:${t.text}`)], ['en:Vistra', 'ko:비스트라']);
    // A reading in capital letters (English panel) is never sent to Korean Wikipedia.
    assert.equal(api.checkTargets({ name: 'Vistra', read: 'VIS-tra' }, 'ko').length, 1);
    const full = { name: 'Sir Rolan "Ash" Varrow', read: '롤란 배로', pieces: [
        { role: 'title', text: 'Sir' }, { role: 'given', text: 'Rolan' }, { role: 'family', text: 'Varrow' }, { role: 'codename', text: 'Ash' }] };
    assert.deepEqual([...api.checkTargets(full, 'ko').map(t => `${t.wiki}:${t.role}:${t.text}`)],
        ['en:full:Rolan Varrow', 'en:given:Rolan', 'en:family:Varrow', 'ko:full:롤란 배로']);
    // A kept family name is the user's own choice, so it isn't checked by itself.
    const kept = { name: 'Rolan Holloway', pieces: [{ role: 'given', text: 'Rolan' }, { role: 'family', text: 'Holloway', fixed: true }] };
    assert.deepEqual([...api.checkTargets(kept, 'en').map(t => t.text)], ['Rolan Holloway', 'Rolan']);
});

const WIKI = { batchcomplete: true, query: {
    normalized: [{ from: 'rolan', to: 'Rolan' }],
    redirects: [{ from: 'Rolan', to: 'Roland (name)' }],
    pages: [
        { ns: 0, title: 'Vistra', missing: true },
        { pageid: 1, ns: 0, title: 'Vistra Corp', fullurl: 'https://en.wikipedia.org/wiki/Vistra_Corp', pageprops: { 'wikibase-shortdesc': 'American power company' } },
        { pageid: 2, ns: 0, title: 'Roland (name)', fullurl: 'https://en.wikipedia.org/wiki/Roland_(name)', extract: 'Roland is a masculine given name.' },
        { pageid: 3, ns: 0, title: 'Mira', fullurl: 'https://en.wikipedia.org/wiki/Mira', pageprops: { disambiguation: '' } },
    ],
} };

test('v0.1.24: Wikipedia answers become hit / several pages / name page / nothing', () => {
    const { api } = load();
    const out = api.readWikiAnswer(WIKI, ['Vistra', 'Vistra Corp', 'rolan', 'Mira', 'Nobody']);
    assert.equal(out.get('Vistra'), null);
    assert.equal(out.get('Nobody'), null);
    assert.equal(out.get('Vistra Corp').kind, 'hit');
    assert.equal(out.get('Vistra Corp').desc, 'American power company');
    assert.equal(out.get('rolan').kind, 'name', 'followed the normalize + redirect steps');
    assert.equal(out.get('Mira').kind, 'many');
});

test('v0.1.24: lookups are cached, batched, and keyless', async () => {
    const calls = [];
    const fetch = async url => { calls.push(String(url)); return { ok: true, json: async () => WIKI }; };
    const { api } = load({ fetch });
    const first = await api.wikiLookup('en', ['Vistra Corp', 'Mira', 'Mira']);
    assert.equal(calls.length, 1);
    assert.match(calls[0], /^https:\/\/en\.wikipedia\.org\/w\/api\.php\?/);
    assert.match(calls[0], /origin=\*/);
    assert.match(decodeURIComponent(calls[0].replace(/\+/g, ' ')), /titles=Vistra Corp\|Mira/);
    assert.equal(first.get('Mira').kind, 'many');
    await api.wikiLookup('en', ['Mira']);
    assert.equal(calls.length, 1, 'second time comes from the cache');
    const bad = load({ fetch: async () => ({ ok: false, status: 503 }) });
    await assert.rejects(bad.api.wikiLookup('en', ['X']));
});

test('v0.1.24: the check line shows parts, Korean wiki, Google and the AI button; auto check hides clean results', () => {
    const { api } = load({ lang: 'ko' });
    const hit = { kind: 'hit', title: 'Vistra Corp', desc: '미국 전력 회사', url: 'https://en.wikipedia.org/wiki/Vistra_Corp' };
    const r = { name: 'Rolan Varrow', pieces: [{ role: 'given', text: 'Rolan' }, { role: 'family', text: 'Varrow' }],
        check: { state: 'done', items: [
            { role: 'full', wiki: 'en', text: 'Rolan Varrow', hit: null },
            { role: 'given', wiki: 'en', text: 'Rolan', hit: { kind: 'name', title: 'Roland (name)', url: 'u' } },
            { role: 'family', wiki: 'en', text: 'Varrow', hit },
            { role: 'full', wiki: 'ko', text: '롤란 배로', hit: null },
        ] } };
    const html = api.checkHtml(r);
    assert.match(html, /전체<\/span> ✓ 없음/);
    assert.match(html, /이름<\/span> ℹ <a[^>]*>이름 문서/);
    assert.match(html, /성<\/span> ⚠ <a[^>]*>Vistra Corp<\/a> — 미국 전력 회사/);
    assert.match(html, /한국어 위키<\/span> ✓ 없음/);
    assert.match(html, /google\.com\/search\?q=%22Rolan%20Varrow%22/);
    assert.match(html, /AI에게도 묻기/);
    assert.ok(api.checkWarns(r.check));
    // Auto check: nothing worth a ⚠ → nothing shown. A name page alone isn't a warning.
    const quiet = { name: 'Rolan', check: { state: 'done', quiet: true, items: [{ role: 'full', wiki: 'en', text: 'Rolan', hit: { kind: 'name', url: 'u' } }] } };
    assert.equal(api.checkHtml(quiet), '');
    quiet.check.items[0].hit = hit;
    assert.match(api.checkHtml(quiet), /⚠/);
    assert.equal(api.checkHtml({ name: 'X', check: { state: 'fail', hidden: true } }), '');
    assert.match(api.checkHtml({ name: 'X', check: { state: 'fail' } }), /위키백과에 연결하지 못했어요/);
    const single = api.checkHtml({ name: 'X', check: { state: 'done', items: [{ role: 'full', wiki: 'en', text: 'X', hit: null }] } });
    assert.match(single, /위키백과<\/span> ✓ 없음/);
});

test('v0.1.24: 🔎 button on every name, AI check asks plainly, "real" tooltip points to 🔎, auto check off by default', () => {
    const { api } = load({ lang: 'ko' });
    const st = api.settings();
    assert.equal(st.autoCheck, false);
    api.setResults([{ name: 'Vistra', note: 'n' }]);
    assert.match(api.resultsHtml(), /tbd-check-btn/);
    const msg = api.buildCheckMessages('Vistra', 'ko')[1].content;
    assert.match(msg, /"Vistra"/);
    assert.match(msg, /in Korean/);
    assert.match(msg, /brand/);
    assert.match(api.STRINGS.ko.realTip, /🔎/);
    assert.match(api.STRINGS.en.sCheckHint, /not a legal trademark check/);
});

test('v0.2.0: every Cache root makes sayable people and places, and says what each fragment means', () => {
    const { api } = load();
    for (const root of api.CACHE_ROOTS) {
        const R = api.CACHE[root];
        for (const k of ['head', 'masc', 'fem', 'placeHead', 'placeTail']) assert.ok(R[k].length >= 4, `${root}.${k}`);
        for (const f of [...R.head, ...R.placeHead]) assert.ok(f.en && f.ko, `${root}: ${f.t} has a meaning`);
        // Endings may have no meaning, but then neither language has one (no category slipped into the meaning).
        for (const f of [...R.masc, ...R.fem, ...R.placeTail]) assert.ok(!!f.en === !!f.ko && !/^(town|water|forest|hill|field|fort|coast)/.test(f.ko), `${root}: ${f.t}`);
        const people = api.cacheNames({ target: 'person', method: 'cache', roots: [root], parts: ['given'] }, 8, [], seeded(11));
        const places = api.cacheNames({ target: 'place', method: 'cache', roots: [root] }, 8, [], seeded(12));
        assert.equal(people.length, 8);
        assert.equal(places.length, 8);
        for (const n of [...people, ...places]) {
            assert.ok(n.cache && n.root === root && n.frags?.length >= 2, n.name);
            assert.ok(api.sayable(n.name), n.name);
            assert.match(n.name, /^[A-Z]/);
        }
        assert.equal(new Set(people.map(n => n.name)).size, 8, 'no repeats in one batch');
    }
});

test('v0.2.0: noble houses, monks and saints, family names per root', () => {
    const { api } = load();
    const rnd = seeded(21);
    const noble = api.cacheOne({ target: 'person', parts: ['given', 'family'], gender: 'masculine' }, 'germanic', 'noble', rnd);
    assert.deepEqual([...noble.pieces.map(p => p.role)], ['given', 'particle', 'family']);
    assert.equal(noble.pieces[1].text, 'von');
    assert.ok(noble.pieces[1].fixed, 'the particle has no swap button');
    const kept = api.cacheOne({ target: 'person', parts: ['given', 'family'], fixedFamily: 'Holloway' }, 'norman', 'noble', rnd);
    assert.match(kept.name, / de Holloway$/);
    const monk = api.cacheOne({ target: 'person', parts: ['given', 'family'], gender: 'feminine' }, 'latin', 'religious', rnd);
    assert.deepEqual([...monk.pieces.map(p => p.role)], ['title', 'given', 'origin']);
    assert.ok(['Soror', 'Sancta'].includes(monk.pieces[0].text));
    assert.match(monk.pieces[2].text, /^(de |d')/);
    // "de" before a vowel becomes d'.
    for (let i = 0; i < 40; i++) {
        const n = api.cacheOne({ target: 'person', parts: ['given', 'family'] }, 'norman', 'noble', rnd);
        assert.ok(!/\bde [AEIOUY]/.test(n.name), n.name);
    }
    const daughter = api.cacheFamilyBranch('norse', 'patron', 'f', rnd);
    assert.match(daughter.text, /dottir$/);
    assert.match(api.cacheFamilyBranch('norse', 'patron', 'm', rnd).text, /son$/);
    assert.match(api.cacheFamilyBranch('celtic', 'patron', 'm', rnd).text, /^(Mac|O')/);
    assert.equal(api.glue('Wulf', 'frith'), 'Wulfrith');
});

test('v0.2.0: Cache follows place kind, length, sound, letters and the avoid list', () => {
    const { api } = load();
    const water = api.cacheNames({ target: 'place', method: 'cache', roots: ['oldenglish'], kind: 'water' }, 10, [], seeded(31));
    const waterTails = new Set(api.CACHE.oldenglish.placeTail.filter(f => f.cats?.includes('water')).map(f => f.t));
    for (const n of water) assert.ok(n.frags.some(f => waterTails.has(f.t)), n.name);
    const must = api.cacheNames({ target: 'person', method: 'cache', roots: ['oldenglish'], parts: ['given'], mustContain: 'win' }, 5, [], seeded(32));
    assert.ok(must.every(n => n.name.toLowerCase().includes('win')));
    const short = api.cacheNames({ target: 'person', method: 'cache', roots: ['norse'], parts: ['given'], length: 'short' }, 5, [], seeded(33));
    assert.ok(short.every(n => (n.name.toLowerCase().match(/[aeiouy]+/g) || []).length <= 2), short.map(n => n.name).join());
    const first = api.cacheNames({ target: 'place', method: 'cache', roots: ['celtic'] }, 3, [], seeded(34));
    const again = api.cacheNames({ target: 'place', method: 'cache', roots: ['celtic'] }, 3, first.map(n => n.name), seeded(34));
    assert.ok(again.every(n => !first.some(f => f.name === n.name)));
    // Two roots take turns.
    const both = api.cacheNames({ target: 'place', method: 'cache', roots: ['latin', 'norse'] }, 4, [], seeded(35));
    assert.deepEqual([...new Set(both.map(n => n.root))].sort(), ['latin', 'norse']);
    assert.ok(api.soundScore('Lilwen', 'soft') > api.soundScore('Gattbek', 'soft'));
});

test('v0.2.0: swapping one part stays in the cache; ✨ gets the roots instead of the hidden vibe', () => {
    const { api } = load();
    const form = { target: 'person', method: 'cache', roots: ['oldenglish'], ckinds: ['noble'], parts: ['given', 'family'] };
    const src = api.cacheOne(form, 'oldenglish', 'noble', seeded(41));
    const k = src.pieces.findIndex(p => p.role === 'family');
    const next = api.cachePiece(src, k, form, [], seeded(42));
    assert.ok(next && next.text !== src.pieces[k].text && next.frags?.length);
    assert.equal(api.cachePiece(src, src.pieces.findIndex(p => p.role === 'particle'), form), null);
    const ai = api.aiForm({ ...form, vibe: 'cosmic', realNames: 'only', likeText: 'Elric' }, src);
    assert.equal(ai.vibe, 'custom');
    assert.match(ai.customVibe, /Old English name roots/);
    assert.equal(ai.realNames, 'invented');
    assert.equal(ai.likeText, '');
    assert.equal(ai.target, 'other', 'a full name goes as one whole name');
    assert.equal(api.aiForm({ ...form, parts: ['given'] }, { name: 'Edwin' }).target, 'person');
    const notCache = { target: 'shop', method: 'cache' };
    assert.equal(api.isCache(notCache), false);
    assert.equal(api.aiForm(notCache, {}), notCache);
});

test('v0.2.0: the form shows AI / Cache for people and places, roots and kinds in Cache mode, and the fragments line', () => {
    const { api } = load({ lang: 'ko' });
    api.settings();
    const cache = api.formHtml({ target: 'person', method: 'cache', roots: ['latin'], ckinds: ['common'], parts: ['given'], extras: [] });
    assert.match(cache, /tbd-form tbd-cache/);
    assert.match(cache, /data-chip="method" data-v="cache" aria-pressed="true"/);
    assert.match(cache, /data-chip="root" data-v="latin" aria-pressed="true"/);
    assert.match(cache, /수도원·성인/);
    assert.match(cache, /class="tbd-ai-only">분위기/);
    const place = api.formHtml({ target: 'place', method: 'cache', roots: ['latin'] });
    assert.ok(!/data-chip="ckind"/.test(place), 'places use the kind select instead');
    const shop = api.formHtml({ target: 'shop', method: 'cache' });
    assert.ok(!/data-chip="method"/.test(shop) && !/tbd-cache/.test(shop));
    const n = api.cacheNames({ target: 'place', method: 'cache', roots: ['oldenglish'] }, 1, [], seeded(51))[0];
    const line = api.fragsHtml(n).replace(/<[^>]+>/g, '');
    assert.match(line, /^fragments: \S+ .+ \+ \S+ .+ · 옛 영어$/);
    api.setResults([{ ...n, form: { target: 'place', method: 'cache' } }]);
    assert.match(api.resultsHtml(), /ARCHIVE/);
    assert.equal(api.fragsHtml({ name: 'X' }), '');
});

test('v0.2.1: picked roots reach the AI per name, and "Any" changes nothing', () => {
    const { api } = load();
    const base = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai' };
    // Nothing picked: same prompt as before, with the vibe endings still in the seeds.
    assert.deepEqual([...api.aiRoots(base)], []);
    const plain = api.rollSeeds(20, base, seeded(3));
    assert.ok(plain.every(s => !s.root));
    assert.ok(plain.some(s => s.ending) && plain.some(s => s.family));
    const plainText = api.buildMessages(base, plain)[1].content;
    assert.ok(!/Name roots/.test(plainText));
    assert.match(plainText, /Don't claim a real meaning/);

    const form = { ...base, aiRoots: ['celtic', 'norse'] };
    const seeds = api.rollSeeds(6, form, seeded(3));
    assert.deepEqual([...new Set(seeds.map(s => s.root))].sort(), ['celtic', 'norse'], 'roots take turns');
    assert.ok(seeds.every(s => !s.ending), 'vibe endings would argue with the roots');
    // v0.2.15: no vibe family styles, only the plain kinds in turn.
    assert.ok(seeds.every(s => /^from (a |looks )/.test(s.family)), 'only plain family kinds with roots');
    assert.ok(seeds.every(s => s.syllables), 'syllable count stays');
    const text = api.buildMessages(form, seeds)[1].content;
    assert.match(text, /Name roots: build each name from Celtic or Norse name elements .*each name below says which\. Family names follow/);
    assert.match(text, /name roots: they decide the sounds/);
    assert.match(text, /1\. given name: (Welsh|Irish|Scottish Gaelic|Norse) roots, /);
    assert.match(text, /Don't state what the name means or where it comes from/);
    assert.ok(!/Don't claim a real meaning/.test(text));
});

test('v0.2.1: when another choice says the opposite, the roots stay home', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'fantasy', parts: ['given'], extras: [], method: 'ai', aiRoots: ['latin'] };
    assert.equal(api.aiRootsOff(form), '');
    const like = { ...form, likeText: 'Elric' };
    assert.equal(api.aiRootsOff(like), 'like');
    assert.ok(!/Name roots/.test(api.buildMessages(like, api.rollSeeds(3, like, seeded(2)))[1].content));
    const cosmic = { ...form, vibe: 'cosmic' };
    assert.equal(api.aiRootsOff(cosmic), 'cosmic');
    assert.equal(api.aiRootsOff({ ...cosmic, realNames: 'near' }), '', 'old-town folk can have roots');
    assert.equal(api.aiRootsOff({ ...cosmic, target: 'place' }), '', 'cosmic places can');
    // Shops, items and Cache mode never take AI roots.
    assert.deepEqual([...api.aiRoots({ ...form, target: 'shop' })], []);
    assert.deepEqual([...api.aiRoots({ ...form, method: 'cache' })], []);
    // Places drop the English-style landscape ending line, which would fight a Germanic or Latin root.
    const place = { target: 'place', vibe: 'fantasy', method: 'ai', aiRoots: ['germanic'] };
    const placeText = api.buildMessages(place, api.rollSeeds(3, place, seeded(4)))[1].content;
    assert.ok(!/-holm, -mere/.test(placeText));
    assert.match(placeText, /Germanic place-name elements/);
    assert.match(api.buildMessages({ ...place, aiRoots: [] }, api.rollSeeds(3, { ...place, aiRoots: [] }, seeded(4)))[1].content, /-holm, -mere/);
});

test('v0.2.1: ✨ and swapping a part keep the roots; ✨ from Cache does not add them twice', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'fantasy', parts: ['given', 'family'], extras: [], method: 'ai', aiRoots: ['latin'] };
    const src = { name: 'Aurel Vantis', pieces: [{ role: 'given', text: 'Aurel' }, { role: 'family', text: 'Vantis' }] };
    assert.match(api.buildRefineMessages(src, 'soft', form)[1].content, /Keep it built from Latin name roots/);
    assert.match(api.buildPieceMessages(src, 'family', form)[1].content, /Build it from Latin name roots/);
    assert.ok(!/Build it from/.test(api.buildPieceMessages(src, 'given', { ...form, aiRoots: [] })[1].content));
    const fromCache = api.aiForm({ target: 'person', method: 'cache', roots: ['norse'], aiRoots: ['latin'] }, { name: 'Ulfgeir' });
    assert.deepEqual([...fromCache.aiRoots], []);
});

test('v0.2.1: the roots chips sit in "More options" and the folded line shows them', () => {
    const { api, extensionSettings } = load({ lang: 'ko' });
    api.settings();
    const form = { target: 'person', vibe: 'fantasy', method: 'ai', parts: ['given'], extras: [], aiRoots: ['celtic'] };
    const html = api.formHtml(form);
    assert.match(html, /id="tbd_airoots"/);
    assert.match(html, /data-chip="airoot" data-v="any" aria-pressed="false"/);
    assert.match(html, /data-chip="airoot" data-v="celtic" aria-pressed="true"/);
    assert.ok(html.indexOf('id="tbd_airoots"') > html.indexOf('id="tbd_more"'), 'inside the fold');
    assert.match(api.formHtml({ ...form, aiRoots: [] }), /data-chip="airoot" data-v="any" aria-pressed="true"/);
    assert.ok(!/tbd_airoots/.test(api.formHtml({ ...form, target: 'shop' })));
    extensionSettings.tbd_names.moreOpen = false;
    assert.match(api.moreFoldHtml(form).replace(/<[^>]+>/g, ''), /뿌리: 켈트/);
    const off = api.moreFoldHtml({ ...form, likeText: 'Elric' });
    assert.match(off, /tbd-fold-off[^>]*>뿌리: 켈트/);
    assert.match(api.aiRootsHtml({ ...form, likeText: 'Elric' }), /지금은 안 써요/);
    assert.match(api.aiRootsHtml(form), /id="tbd_airoot_note" hidden/);
});

test('v0.2.1: start letters skip ones the root never uses', () => {
    const { api } = load();
    const seeds = api.rollSeeds(200, { target: 'person', vibe: 'fantasy', method: 'ai', aiRoots: ['latin'] }, seeded(9));
    assert.ok(seeds.every(s => !['W', 'K'].includes(s.start)));
});

test('v0.2.2: eight roots and six kinds, all named in both languages, every fragment with a clean meaning', () => {
    const { api } = load();
    assert.deepEqual([...api.CACHE_ROOTS], ['latin', 'oldenglish', 'norman', 'germanic', 'celtic', 'norse', 'greek', 'slavic']);
    assert.deepEqual([...api.CACHE_KINDS], ['common', 'noble', 'religious', 'royal', 'warrior', 'scholar']);
    for (const lang of ['en', 'ko']) {
        const L = api.STRINGS[lang];
        for (const r of api.CACHE_ROOTS) assert.ok(L.roots[r], `${lang} root ${r}`);
        for (const k of api.CACHE_KINDS) assert.ok(L.ck[k], `${lang} kind ${k}`);
        for (const b of ['patron', 'place', 'dwell', 'trade', 'looks']) assert.ok(L.branch[b], `${lang} branch ${b}`);
    }
    const cat = /^(town|water|forest|hill|field|fort|coast|at|by|under|du|dela)(\/|$)/;
    let total = 0;
    for (const root of api.CACHE_ROOTS) {
        const R = api.CACHE[root];
        let n = 0;
        for (const key of ['head', 'masc', 'fem', 'placeHead', 'placeTail', 'placePre', 'placePost', 'dwellPre', 'dwellWord', 'dwell', 'trade', 'looks', 'war', 'royalEpithets']) {
            for (const f of R[key] || []) {
                n++;
                // "Text=English=Korean=cats": a missing "=" pushes a category into the Korean meaning.
                assert.ok(!cat.test(f.ko), `${root}.${key}: ${f.t}`);
                if (!['masc', 'fem', 'placeTail'].includes(key)) assert.ok(f.en && f.ko, `${root}.${key}: ${f.t} has a meaning`);
                assert.ok(!/[=;]/.test(f.t + f.en + f.ko), `${root}.${key}: ${f.t}`);
            }
        }
        assert.ok(n >= 90, `${root} has ${n} fragments`);
        assert.ok(R.titles?.m?.length && R.titles?.f?.length && R.royal?.m?.length && R.royal?.f?.length, root);
        total += n;
    }
    assert.ok(total >= 900, `${total} fragments`);
});

test('v0.2.2: hundreds of names stay sayable and fresh', () => {
    const { api } = load();
    const rnd = seeded(71);
    for (const root of api.CACHE_ROOTS) {
        const people = api.cacheNames({ target: 'person', method: 'cache', roots: [root], parts: ['given', 'family'], ckinds: [...api.CACHE_KINDS] }, 200, [], rnd);
        const places = api.cacheNames({ target: 'place', method: 'cache', roots: [root] }, 200, [], rnd);
        const givens = people.map(n => n.pieces.find(p => p.role === 'given').text);
        const bad = [...givens, ...places.map(n => n.name)].filter(t => !api.sayable(t));
        assert.ok(bad.length <= 4, `${root}: ${bad.join(', ')}`);
        assert.ok(new Set(givens).size >= 150, `${root}: only ${new Set(givens).size} different given names`);
        assert.ok(new Set(places.map(n => n.name)).size >= 150, `${root} places`);
        // No head and ending of the same word (Archo + archos).
        assert.ok(!givens.some(t => /^(arch\w*arch|slav\w*slav)/i.test(t)), root);
    }
});

test('v0.2.2: royal, warrior and scholar names', () => {
    const { api } = load();
    const rnd = seeded(81);
    const king = api.cacheOne({ target: 'person', parts: ['given', 'family'], gender: 'masculine', fixedFamily: 'Holloway' }, 'oldenglish', 'royal', rnd);
    assert.deepEqual([...king.pieces.map(p => p.role)], ['title', 'given', 'epithet']);
    assert.ok(['King', 'Prince', 'Duke', 'Earl'].includes(king.pieces[0].text));
    assert.ok(king.pieces[0].fixed && !king.pieces[2].fixed);
    assert.ok(!/Holloway/.test(king.name), 'kings go by a number or an epithet, not a kept family name');
    assert.match(king.pieces[2].text, /^(II|III|IV|V|VI|VII|VIII|IX|the \w+)$/);
    for (let i = 0; i < 30; i++) {
        const q = api.cacheOne({ target: 'person', parts: ['given'], gender: 'feminine' }, 'latin', 'royal', rnd);
        assert.ok(['Regina', 'Imperatrix', 'Ducissa', 'Principissa'].includes(q.pieces[0].text));
        assert.ok(!/us$/.test(q.pieces[2].text), `a queen is Magna, not Magnus: ${q.name}`);
        const g = api.cacheOne({ target: 'person', parts: ['given'] }, 'greek', 'royal', rnd);
        assert.ok(!/^(II|III|IV|V|VI|VII|VIII|IX)$/.test(g.pieces[2].text), `Greek kings use epithets: ${g.name}`);
    }
    const war = api.cacheOne({ target: 'person', parts: ['given', 'family'] }, 'norse', 'warrior', rnd);
    assert.deepEqual([...war.pieces.map(p => p.role)], ['given', 'epithet']);
    assert.ok(war.pieces[1].frags.length >= 1 && war.pieces[1].frags.every(f => f.ko));
    // Swapping the byname keeps it a byname; swapping a king's keeps it royal.
    const kRoll = api.cachePiece(king, 2, { target: 'person', gender: 'masculine' }, [], rnd);
    assert.match(kRoll.text, /^(II|III|IV|V|VI|VII|VIII|IX|the \w+)$/);
    for (const root of api.CACHE_ROOTS) {
        const s = api.cacheOne({ target: 'person', parts: ['given'], gender: 'masculine' }, root, 'scholar', rnd);
        assert.deepEqual([...s.pieces.map(p => p.role)], ['given', 'family']);
        assert.match(s.pieces[0].text, /(us|es|as)$/, s.name);
        assert.match(s.pieces[1].text, /(ius|ensis)$/, s.name);
        assert.ok(!/(ides|ović|ski)ius$/.test(s.pieces[1].text), s.name);
    }
    const she = api.cacheOne({ target: 'person', parts: ['given'], gender: 'feminine' }, 'germanic', 'scholar', rnd);
    assert.match(she.pieces[0].text, /a$/);
    const kept = api.cacheOne({ target: 'person', parts: ['given', 'family'], fixedFamily: 'Holloway' }, 'norman', 'scholar', rnd);
    assert.equal(kept.pieces[1].text, 'Hollowius');
    assert.ok(kept.pieces[1].fixed);
    assert.equal(api.latinGiven({ text: 'Theodoros', frags: [] }, 'm').text, 'Theodorus');
});

test('v0.2.2: family names come from five kinds, each root in its own way', () => {
    const { api } = load();
    const rnd = seeded(91);
    const seen = new Set();
    for (let i = 0; i < 300; i++) seen.add(api.cacheFamily('oldenglish', 'm', rnd).branch);
    assert.deepEqual([...seen].sort(), ['dwell', 'looks', 'patron', 'place', 'trade']);
    for (let i = 0; i < 40; i++) {
        const d = api.cacheFamilyBranch('oldenglish', 'dwell', 'm', rnd);
        assert.ok(d.frags.length === 1 || /^(At|By|Under)/.test(d.text), d.text);
        if (/^Under/.test(d.text)) assert.match(d.text, /^Under(wood|hill|down)$/);
        const fr = api.cacheFamilyBranch('norman', 'dwell', 'm', rnd);
        assert.match(fr.text, /^(Du|Dela)[a-zé]+$/, fr.text);
        assert.match(api.cacheFamilyBranch('norman', 'looks', 'm', rnd).text, /^Le[a-z]+$/);
        assert.match(api.cacheFamilyBranch('norman', 'patron', 'm', rnd).text, /^Fitz[A-Z]/);
        const sf = api.cacheFamily('slavic', 'f', rnd).text;
        assert.ok(!/(sk[iy]|ov|ev)$/.test(sf), `a Slavic woman's family name agrees: ${sf}`);
        const gf = api.cacheFamily('greek', 'f', rnd).text;
        assert.match(gf, /^of /, '-ides means "son of"');
        assert.match(api.cacheFamilyBranch('greek', 'patron', 'm', rnd).text, /ides$/);
    }
    assert.equal(api.glue('Aristo', 'ippos', true), 'Aristippos');
    assert.equal(api.glue('Theo', 'doros', true), 'Theodoros');
    // Slavic nobles take -ski from the estate.
    const pan = api.cacheOne({ target: 'person', parts: ['given', 'family'], gender: 'masculine' }, 'slavic', 'noble', rnd);
    assert.match(pan.name, /[sc]ki$/);
    assert.ok(!pan.pieces.some(p => p.role === 'particle'));
});

test('v0.2.2: places now and then get Great / -on-Sea / a saint, and only where they fit', () => {
    const { api } = load();
    const rnd = seeded(101);
    const extras = { pre: 0, post: 0, saint: 0 };
    for (let i = 0; i < 600; i++) {
        const p = api.cachePlace('oldenglish', null, rnd);
        if (p.saint) { extras.saint++; assert.match(p.text, /^St\. [A-Z][a-z]+'s$/); }
        else if (/^(Great|Little|Upper|Lower|North|South|East|West|Long|Market) /.test(p.text)) extras.pre++;
        else if (/(-on-Sea|-le-Street|-upon-Avon| Magna| Parva)$/.test(p.text)) extras.post++;
    }
    assert.ok(extras.pre > 5 && extras.post > 5 && extras.saint > 5, JSON.stringify(extras));
    for (let i = 0; i < 300; i++) {
        const w = api.cachePlace('oldenglish', ['water'], rnd);
        assert.ok(!/(-on-Sea|-le-Street|^St\.|^Market )/.test(w.text), w.text);
        const k = api.cachePlace('celtic', null, rnd);
        if (k.saint) assert.match(k.text, /^(Kil|Llan)[a-z]+$/);
    }
    assert.equal(api.cachePlace('germanic', null, seeded(5), true).frags.length, 2, 'plain places (inside family names) never get extras');
});

test('v0.2.2: the fragments line says which kind of family name it is', () => {
    const { api } = load({ lang: 'ko' });
    api.settings();
    const r = { name: 'Edwin Atwood', cache: true, root: 'oldenglish', pieces: [
        { role: 'given', text: 'Edwin', frags: [{ t: 'Ed', en: 'wealth', ko: '부·행운' }, { t: 'win', en: 'friend', ko: '벗' }] },
        { role: 'family', text: 'Atwood', branch: 'dwell', frags: [{ t: 'At', en: 'at', ko: '곁에' }, { t: 'wood', en: 'wood', ko: '숲' }] },
    ] };
    const line = api.fragsHtml(r).replace(/<[^>]+>/g, '');
    assert.equal(line, 'fragments: Ed 부·행운 + win 벗 / At 곁에 + wood 숲 · 사는 곳 · 옛 영어');
    const html = api.formHtml({ target: 'person', method: 'cache', roots: ['greek'], ckinds: ['royal'], parts: ['given'], extras: [] });
    assert.match(html, /data-chip="root" data-v="slavic"/);
    assert.match(html, /data-chip="ckind" data-v="royal" aria-pressed="true"/);
    assert.match(html, /왕족·군주/);
});

// ---------- v0.2.3 Cache + AI ----------
test('Cache + AI counts as Cache, only for people and places', () => {
    const { api } = load();
    assert.equal(api.isCache({ method: 'polish', target: 'person' }), true);
    assert.equal(api.isPolish({ method: 'polish', target: 'place' }), true);
    assert.equal(api.isPolish({ method: 'polish', target: 'shop' }), false);
    assert.equal(api.isPolish({ method: 'cache', target: 'person' }), false);
    assert.deepEqual([...api.METHODS], ['ai', 'cache', 'polish', 'roster']);
});

test('polish prompt lists only the parts it may change, and no meanings', () => {
    const { api } = load();
    const form = { method: 'polish', target: 'person', roots: ['oldenglish'], ckinds: ['religious'], mustContain: 'or' };
    const list = [
        { name: 'Wulfrith', root: 'oldenglish', cache: true },
        { name: 'Sister Ormhild of Stainthorpe', root: 'oldenglish', cache: true, kind: 'religious', pieces: [
            { role: 'title', text: 'Sister', fixed: true }, { role: 'given', text: 'Ormhild' }, { role: 'origin', text: 'of Stainthorpe' }] },
    ];
    const user = api.buildPolishMessages(list, form, { lang: 'ko', reading: true })[1].content;
    assert.match(user, /Old English/);
    assert.match(user, /1\. "Wulfrith"/);
    assert.match(user, /2\. "Sister Ormhild of Stainthorpe" — change only: given "Ormhild"/);
    assert.match(user, /Keep the letters "or"/);
    assert.match(user, /describe only its feel/);
    assert.match(user, /in Korean/);
    assert.doesNotMatch(user, /origin "/);
});

test('polish answers line up by n, and a missing one stays empty', () => {
    const { api } = load();
    const raw = '<think>hmm</think>[{"n": 2, "name": "Bee"}, {"n": 1, "name": "Ay"}]';
    const out = api.polishAnswers(raw, 3);
    assert.equal(out[0].name, 'Ay');
    assert.equal(out[1].name, 'Bee');
    assert.equal(out[2], null);
    assert.deepEqual([...api.polishAnswers('nothing here', 2)], []);
});

test('a polish must stay light: same first letter, same word count, close length', () => {
    const { api } = load();
    assert.equal(api.polishOk('Wulfrith', 'Wulfrath'), true);
    assert.equal(api.polishOk('Richier', 'Richie'), false, 'the ending stays');
    assert.equal(api.polishOk('Wulfrith', 'Thomas'), false);
    assert.equal(api.polishOk('Wulfrith', 'Wulfrithingtonius'), false);
    assert.equal(api.polishOk('Gornji Volkets', 'Gornji Volkats'), true);
    assert.equal(api.polishOk('Gornji Volkets', 'Gornjivolkets'), false);
    assert.equal(api.polishOk('Wulfrith', '{"name'), false);
});

test('applying a polish keeps fixed parts, marks the original, and falls back when it is off', () => {
    const { api } = load();
    const form = { method: 'polish', target: 'person' };
    const n = { name: 'Godgar Underwood', root: 'oldenglish', cache: true, pieces: [
        { role: 'given', text: 'Godgar', frags: [] }, { role: 'family', text: 'Underwood', frags: [] }] };
    const p = api.applyPolish(n, { parts: { given: 'Godgaer', family: 'Xyz' }, read: '고드개어', note: '단단한 느낌' }, form);
    assert.equal(p.name, 'Godgaer Underwood');
    assert.equal(p.orig, 'Godgar Underwood');
    assert.equal(p.polished, true);
    assert.equal(p.pieces[0].orig, 'Godgar');
    assert.equal(p.note, '단단한 느낌');
    // A word on the avoid list keeps the cache's own part.
    const q = api.applyPolish(n, { parts: { given: 'Godgaer' } }, form, new Set(['godgaer']));
    assert.equal(q.name, 'Godgar Underwood');
    assert.equal(api.applyPolish(n, null, form), null);
    // Must-contain letters can't be polished away.
    const one = { name: 'Everton', cache: true, root: 'oldenglish' };
    assert.equal(api.applyPolish(one, { name: 'Evarten' }, { ...form, target: 'place', mustContain: 'ton' }).name, 'Everton');
    assert.equal(api.applyPolish(one, { name: 'Evertun' }, { ...form, target: 'place' }).name, 'Evertun');
});

test('one-part polish only touches that part', () => {
    const { api } = load();
    const n = { name: 'Edwin Ashford', pieces: [{ role: 'given', text: 'Edwin' }, { role: 'family', text: 'Ashford' }], polishOnly: ['family'] };
    assert.deepEqual([...api.polishRoles(n)], ['family']);
    const p = api.applyPolish(n, { parts: { family: 'Asheford', given: 'Edwyn' } }, { target: 'person' });
    assert.equal(p.name, 'Edwin Asheford');
    assert.equal(p.polishOnly, undefined);
});

// ---------- v0.2.4 Found ⭐ ----------
test('Found keeps a clean copy and toggles in and out', () => {
    const ext = {};
    const { api } = load({ extensionSettings: ext });
    const st = api.settings();
    const r = { name: 'Mirelda Thornby', read: '미렐다', note: 'soft', form: { target: 'person', vibe: 'fantasy', parts: ['given', 'family'] },
        pieces: [{ role: 'given', text: 'Mirelda' }, { role: 'family', text: 'Thornby' }], check: { state: 'done' }, nicks: ['Mira'], from: { name: 'Mirella' }, tag: 'soft' };
    assert.equal(api.toggleFound(r, st), 'in');
    assert.equal(st.found.length, 1);
    const e = st.found[0];
    assert.equal(e.target, 'person');
    assert.equal(e.from, 'Mirella');
    assert.equal(e.check, undefined);
    assert.equal(api.isFound(r, st), true);
    // Kept names stay off new results.
    const avoid = api.avoidList(st, r.form);
    assert.ok(avoid.includes('Mirelda') && avoid.includes('Thornby'));
    assert.equal(api.toggleFound(r, st), 'out');
    assert.equal(st.found.length, 0);
    assert.ok(!api.avoidList(st, r.form).includes('Mirelda'));
});

test('the same name can be kept once per target, and Found has a cap', () => {
    const { api } = load({ extensionSettings: {} });
    const st = api.settings();
    api.toggleFound({ name: 'Vellow', form: { target: 'person' } }, st);
    api.toggleFound({ name: 'Vellow', form: { target: 'place' } }, st);
    assert.equal(st.found.length, 2);
    st.found = Array.from({ length: api.FOUND_MAX }, (_, i) => ({ name: `N${i}`, target: 'other' }));
    assert.equal(api.toggleFound({ name: 'Extra', form: { target: 'other' } }, st), 'full');
});

test('Found export / import round-trips, skips repeats and junk', () => {
    const { api } = load({ extensionSettings: {} });
    const st = api.settings();
    api.toggleFound({ name: 'Calderwick', form: { target: 'place' }, cache: true, root: 'oldenglish', frags: [{ t: 'Calder', en: 'rocky water', ko: '바위 물' }] }, st);
    const text = api.foundExportText(st);
    st.found = [];
    assert.equal(api.foundImport(text, st), 1);
    assert.equal(st.found[0].frags[0].t, 'Calder');
    assert.equal(api.foundImport(text, st), 0);
    assert.equal(api.foundImport('not json', st), -1);
    assert.equal(api.foundImport('{"x":1}', st), -1);
    const junk = JSON.stringify({ items: [{ name: '[{"parts' }, { name: 42 }, { name: 'Ossley', target: 'evil', pieces: 'no', onclick: 'x' }] });
    assert.equal(api.foundImport(junk, st), 1);
    const o = st.found.find(e => e.name === 'Ossley');
    assert.equal(o.target, 'other');
    assert.equal(o.onclick, undefined);
    assert.equal(o.pieces, undefined);
});

test('Found list shows names newest first and escapes text', () => {
    const { api } = load({ extensionSettings: {} });
    const st = api.settings();
    st.found = [{ name: 'Ashmere', target: 'place', at: 1 }, { name: 'Bryn<b>', target: 'person', at: 2 }];
    const html = api.foundHtml(st);
    assert.ok(html.indexOf('Bryn&lt;b&gt;') < html.indexOf('Ashmere'));
    assert.doesNotMatch(html, /Bryn<b>/);
    assert.match(api.tabsHtml(st), /tbd-tab-n">2</);
});

// ---------- v0.2.6 ----------
test('rulers get more than one title, and Norman / Germanic bynames match the title language and gender', () => {
    const { api } = load();
    const rnd = seeded(5);
    const titles = new Set();
    for (let i = 0; i < 80; i++) {
        const m = api.cacheOne({ target: 'person', parts: ['given'], gender: 'masculine' }, 'norman', 'royal', rnd);
        titles.add(m.pieces[0].text);
        assert.doesNotMatch(m.pieces[2].text, /^(the |la |die )/, m.name);
        const f = api.cacheOne({ target: 'person', parts: ['given'], gender: 'feminine' }, 'germanic', 'royal', rnd);
        assert.doesNotMatch(f.pieces[2].text, /^(the |der |le )/, f.name);
        assert.equal(f.gender, 'f');
        const gq = api.cacheOne({ target: 'person', parts: ['given'], gender: 'feminine' }, 'greek', 'royal', rnd);
        assert.ok(!['Soter', 'Nikator', 'Megas', 'Euergetes', 'Kallinikos'].includes(gq.pieces[2].text), gq.name);
        const lq = api.cacheOne({ target: 'person', parts: ['given'], gender: 'feminine' }, 'latin', 'royal', rnd);
        assert.notEqual(lq.pieces[2].text, 'Victor', lq.name);
    }
    assert.ok(titles.has('Roi') && titles.size >= 3, [...titles].join(','));
    // A swapped byname keeps the gender of the name, even when the form says "any".
    const q = api.cacheOne({ target: 'person', parts: ['given'], gender: 'feminine' }, 'norman', 'royal', rnd);
    for (let i = 0; i < 20; i++) {
        const e = api.cachePiece(q, 2, { target: 'person', gender: 'any' }, [], rnd);
        assert.doesNotMatch(e.text, /^le /, e.text);
    }
});

// ---------- v0.2.7: a sweep over every root, kind and gender, so odd names can't creep back in ----------
function sweep(api, n = 60) {
    const rnd = seeded(2027);
    const people = [];
    for (const root of api.CACHE_ROOTS) for (const kind of api.CACHE_KINDS) for (const gender of ['masculine', 'feminine']) {
        for (let i = 0; i < n; i++) people.push({ root, kind, g: gender[0], n: api.cacheOne({ target: 'person', parts: ['given', 'family'], gender }, root, kind, rnd) });
    }
    const places = [];
    for (const root of api.CACHE_ROOTS) for (let i = 0; i < n * 4; i++) places.push({ root, n: api.cachePlace(root, null, rnd, true) });
    return { people, places };
}
const MALE_ONLY = ['Niger', 'Longus', 'Paullus', 'Crassus', 'Calvus', 'Barbatus', 'Rufus', 'Albinus', 'Naso', 'Capito', 'Leo', 'Bellator', 'Victor', 'Magnus', 'Pius',
    'Nikator', 'Leon', 'Hoplomachos', 'Poliorketes', 'Monophthalmos', 'Soter', 'Megas', 'Euergetes', 'Kallinikos'];
test('sweep: women never get a man-only byname or family name', () => {
    const { api } = load();
    const trades = new Set(api.CACHE.latin.trade.map(f => f.t));
    for (const { root, g, n } of sweep(api).people) {
        if (g !== 'f') continue;
        const words = n.name.split(/\s+/);
        for (const w of words) {
            assert.ok(!MALE_ONLY.includes(w), `${root}: ${n.name}`);
            if (root === 'latin') assert.ok(!trades.has(w), `Roman women had no trade name: ${n.name}`);
        }
        assert.doesNotMatch(n.name, /\b(le|der) [A-Z]/, n.name);
        assert.doesNotMatch(n.name, /\b(Roi|Duc|Comte|König|Kaiser|Herzog|Fürst|Graf|King|Prince|Duke|Earl|Jarl|Rex|Imperator|Dux|Princeps|Basileus|Anax|Despotes|Archon|Knyaz|Tsar|Voivode)\b/, n.name);
    }
});
test('sweep: Slavic -ski names, Latin scholars and places come out well-formed', () => {
    const { api } = load();
    const { people, places } = sweep(api);
    for (const { n } of people) {
        assert.doesNotMatch(n.name, /(cs|ks|tss)k[aiy]\b|[ck]sk[aiy]\b/, n.name);
        assert.doesNotMatch(n.name, /aius\b|ovaius\b/, n.name);
    }
    for (const { root, n } of places) {
        // Two consonants never meet at the join in Latin or Slavic place names (Petr + magus → Petromagus).
        if ((root === 'latin' || root === 'slavic') && n.frags.length === 2) {
            const [h, t] = n.frags;
            if (/[^aeiouy]$/i.test(h.t) && /^[^aeiouy]/i.test(t.t)) assert.ok(!n.text.toLowerCase().includes((h.t + t.t).toLowerCase()), n.text);
        }
        assert.doesNotMatch(n.text.toLowerCase(), /(castr\w*castr|grad\w*grad)/, n.text);
    }
    assert.equal(api.latinGiven({ text: 'Apollokles', frags: [] }, 'm').text, 'Apollokles');
    assert.equal(api.latinGiven({ text: 'Neolaos', frags: [] }, 'm').text, 'Neolaus');
});

// ---------- v0.2.8: Split / Merge ----------
function mergeSweep(api, n = 12) {
    const rnd = seeded(2028);
    const people = [], places = [];
    for (const a of api.CACHE_ROOTS) for (const b of api.CACHE_ROOTS) {
        if (a === b) continue;
        for (const kind of api.CACHE_KINDS) for (const gender of ['masculine', 'feminine']) {
            for (let i = 0; i < n; i++) {
                const side = rnd() < 0.5 ? a : b;
                people.push({ root: side, mix: [a, b], kind, g: gender[0], n: api.cacheOne({ target: 'person', parts: ['given', 'middle', 'family'], gender }, side, kind, rnd, [a, b]) });
            }
        }
        for (let i = 0; i < n * 3; i++) places.push({ mix: [a, b], n: api.cacheOne({ target: 'place', kind: 'any' }, a, 'common', rnd, [a, b]) });
    }
    return { people, places };
}
test('merge: only with two or more roots, and each name gets two different roots', () => {
    const { api } = load();
    assert.equal(api.cacheMerge({ target: 'person', method: 'cache', roots: ['latin'], rootMix: 'merge' }), false);
    assert.equal(api.cacheMerge({ target: 'person', method: 'cache', roots: ['latin', 'norse'], rootMix: 'split' }), false);
    assert.equal(api.cacheMerge({ target: 'person', method: 'ai', roots: ['latin', 'norse'], rootMix: 'merge' }), false);
    assert.equal(api.cacheMerge({ target: 'place', method: 'polish', roots: ['latin', 'norse'], rootMix: 'merge' }), true);
    const pairs = api.rootPairs(['latin', 'norse', 'celtic'], seeded(3));
    assert.equal(pairs.length, 6);
    for (const [a, b] of pairs) assert.notEqual(a, b);
    const form = { target: 'person', method: 'cache', roots: ['latin', 'norse', 'celtic'], rootMix: 'merge', gender: 'any', parts: ['given', 'family'], ckinds: ['common'] };
    const names = api.cacheNames(form, 12, [], seeded(5));
    assert.equal(names.length, 12);
    for (const n of names) {
        assert.equal(n.mix.length, 2);
        assert.notEqual(n.mix[0], n.mix[1]);
        assert.ok(n.mix.includes(n.root), 'family name follows one of the two');
        const given = n.pieces.find(p => p.role === 'given');
        assert.deepEqual([...given.frags.map(f => f.r)], [...n.mix]);
    }
    // Split stays as it was: one root per name, no mix.
    for (const n of api.cacheNames({ ...form, rootMix: 'split' }, 6, [], seeded(5))) assert.equal(n.mix, undefined);
});
test('merge: places take the head from one root and the tail from the other', () => {
    const { api } = load();
    const names = api.cacheNames({ target: 'place', method: 'cache', roots: ['latin', 'oldenglish'], rootMix: 'merge', kind: 'any' }, 10, [], seeded(9));
    for (const n of names) {
        assert.equal(n.mix.length, 2);
        assert.ok(n.frags.length >= 2);
        assert.ok(n.frags.every(f => n.mix.includes(f.r)), n.name);
        assert.ok(new Set(n.frags.map(f => f.r)).size === 2, n.name);
    }
});
test('merge: fragments line names each root, and 🔄 keeps the same two roots', () => {
    const { api } = load({ lang: 'ko' });
    const n = api.cacheOne({ target: 'place', kind: 'any' }, 'latin', 'common', seeded(4), ['latin', 'oldenglish']);
    const html = api.fragsHtml(n);
    assert.match(html, /\(라틴\)/);
    assert.match(html, /\(옛 영어\)/);
    assert.match(html, /라틴 \+ 옛 영어/);
    const f = api.rerollForm(n, { roots: ['greek'] });
    assert.deepEqual([...f.roots], ['latin', 'oldenglish']);
    assert.equal(f.rootMix, 'merge');
    assert.deepEqual([...api.rerollForm({ root: 'greek' }, { roots: ['latin', 'norse'], rootMix: 'merge' }).roots], ['greek']);
    // Swapping the given name keeps the two roots; the family name stays with its one root.
    const p = api.cacheOne({ target: 'person', parts: ['given', 'family'], gender: 'masculine' }, 'norse', 'common', seeded(8), ['latin', 'norse']);
    for (let i = 0; i < 10; i++) {
        const g = api.cachePiece(p, 0, {}, [], seeded(20 + i));
        assert.ok(g.frags.every(x => ['latin', 'norse'].includes(x.r)));
    }
    const fam = p.pieces.find(x => x.role === 'family');
    assert.ok(fam.frags.every(x => !x.r));
    assert.match(api.fragsHtml(p), /· 북유럽/);
});
test('merge: Found keeps the two roots, and bad values are dropped', () => {
    const { api } = load();
    const e = api.foundEntry({ name: 'Silvwick', target: 'place', cache: true, root: 'latin', mix: ['latin', 'oldenglish'], frags: [{ t: 'Silv', en: 'wood', ko: '숲', r: 'latin' }, { t: 'wick', en: 'farm', ko: '마을', r: 'nope' }] });
    assert.deepEqual([...e.mix], ['latin', 'oldenglish']);
    assert.equal(e.frags[0].r, 'latin');
    assert.equal(e.frags[1].r, undefined);
    assert.equal(api.foundEntry({ name: 'Silvwick', mix: ['latin', 'latin'] }).mix, undefined);
    assert.equal(api.foundEntry({ name: 'Silvwick', mix: ['latin', 'x'] }).mix, undefined);
});
test('merge sweep: merged names stay sayable and fit the gender', () => {
    const { api } = load();
    const { people, places } = mergeSweep(api);
    for (const { g, n } of people) {
        for (const p of n.pieces || []) if (['given', 'middle'].includes(p.role)) assert.ok(api.sayable(p.text), n.name);
        if (g === 'f') {
            for (const w of n.name.split(/\s+/)) assert.ok(!MALE_ONLY.includes(w), n.name);
            assert.doesNotMatch(n.name, /\b(le|der) [A-Z]/, n.name);
            assert.doesNotMatch(n.name, /\b(Roi|Duc|Comte|König|Kaiser|Herzog|Fürst|Graf|King|Prince|Duke|Earl|Jarl|Rex|Imperator|Dux|Princeps|Basileus|Anax|Despotes|Archon|Knyaz|Tsar|Voivode)\b/, n.name);
        }
        assert.doesNotMatch(n.name, /(cs|ks|tss)k[aiy]\b|[ck]sk[aiy]\b/, n.name);
        // A merged given name can be a real one (Gai + ius → Gaius); only Latinized family names must not end -aius.
        const fam = (n.pieces || []).find(p => p.role === 'family');
        if (fam) assert.doesNotMatch(fam.text, /aius\b|ovaius\b/, n.name);
    }
    for (const { n } of places) {
        assert.ok(api.sayable(n.name.replace(/[-\s].*$/, '')) || /\s|-/.test(n.name), n.name);
        if (n.frags.length >= 2) assert.notEqual(n.frags[0].t.toLowerCase(), n.frags[1].t.toLowerCase());
    }
});
test('merge: the AI gets two roots per name, one short rule, and the ✨ line says blend', () => {
    const { api } = load();
    const form = { target: 'person', method: 'ai', vibe: 'fantasy', aiRoots: ['latin', 'celtic', 'norse'], aiRootMix: 'merge', parts: ['given'] };
    assert.equal(api.aiMerge(form), true);
    assert.equal(api.aiMerge({ ...form, aiRoots: ['latin'] }), false);
    assert.equal(api.aiMerge({ ...form, likeText: 'Elric' }), false, 'like words switch the roots off');
    const seeds = api.rollSeeds(6, form, seeded(2));
    for (const s of seeds) { assert.ok(s.root && s.root2); assert.notEqual(s.root, s.root2); }
    const msgs = api.buildMessages(form, seeds);
    const text = msgs.map(m => m.content).join('\n');
    assert.match(text, /blend two roots in each name/);
    assert.match(text, /\d\. (Latin|Welsh|Irish|Scottish Gaelic|Norse) start \+ (Latin|Welsh|Irish|Scottish Gaelic|Norse) ending/);
    assert.match(text, /says which of Latin, Celtic and Norse gives its start and which gives its ending/);
    assert.match(api.rootsPhrase(form, ['latin', 'celtic'], 'keep'), /^Keep it blending Latin and Celtic/);
    assert.match(api.rootsPhrase({ ...form, aiRootMix: 'split' }, ['latin', 'celtic'], 'keep'), /^Keep it built from Latin or Celtic/);
    // Split: one root per name, as before.
    for (const s of api.rollSeeds(4, { ...form, aiRootMix: 'split' }, seeded(2))) assert.equal(s.root2, undefined);
});
test('merge: settings default to Split and bad values fall back', () => {
    const { api, extensionSettings } = load({ extensionSettings: { tbd_names: { form: { rootMix: 'weird', aiRootMix: 'merge' } } } });
    const st = api.settings();
    assert.equal(st.form.rootMix, 'split');
    assert.equal(st.form.aiRootMix, 'merge');
    assert.ok(extensionSettings);
});

// ---------- v0.2.9: Copy for review ----------
test('review text: choices once per group, every name with its fragments, in English', () => {
    const { api } = load({ lang: 'ko' });
    const form = { target: 'person', method: 'cache', roots: ['latin', 'norse'], rootMix: 'merge', ckinds: ['royal'], gender: 'feminine', parts: ['given', 'family'] };
    const names = api.cacheNames(form, 3, [], seeded(6)).map(n => ({ ...n, form }));
    const place = { ...api.cacheOne({ target: 'place', kind: 'forest' }, 'celtic', 'common', seeded(2)), form: { target: 'place', method: 'cache', roots: ['celtic'], kind: 'forest' } };
    const ai = { name: 'Morvel', read: '모르벨', note: '부드러운 느낌', real: true, nicks: ['Mor'], form: { target: 'person', method: 'ai', vibe: 'medieval', aiRoots: ['celtic', 'latin'], aiRootMix: 'merge', realNames: 'near', parts: ['given'] } };
    const text = api.reviewText([...names, place, ai]);
    assert.match(text, /\[Made with: Archive · Target: person · Gender: feminine · Roots: Latin, Norse \(Merge\) · Kind of name: Royal \/ ruler · Parts: given, family\]/);
    assert.equal(text.split('Made with: Archive · Target: person').length - 1, 1, 'same choices written once');
    assert.match(text, /\[Made with: Archive · Target: place · Kind: forest · Roots: Celtic\]/);
    assert.match(text, /\[Made with: AI · Target: person · Vibe: medieval · Gender: any · Roots: Celtic, Latin \(Merge\) · Real names: near · Parts: given\]/);
    for (const n of names) {
        assert.ok(text.includes(n.name), n.name);
        assert.match(text, /female, Royal \/ ruler/);
        assert.match(text, /given "[^"]+": \S+ \([^)]*\) \[(Latin|Norse)\] \+ /);
    }
    assert.match(text, /title "[^"]+" \(kept as is\)/);
    assert.match(text, /roots: (Latin \+ Norse|Norse \+ Latin)/);
    assert.match(text, /fragments: .+ · ?|fragments: /);
    assert.match(text, /Morvel  \{real\}\n   reading: 모르벨\n   note: 부드러운 느낌\n   nicknames: Mor/);
    // English meanings, not the Korean ones, even on a Korean screen.
    assert.doesNotMatch(text.split('Morvel')[0], /[가-힣]/);
});

// ---------- v0.2.10: chips can all go off · no shared part between name and family ----------
test('roots and kinds can all be off; finding then asks for one (400)', () => {
    const { api } = load();
    const form = { target: 'person', method: 'cache', roots: [], ckinds: ['common'] };
    assert.deepEqual([...api.pickedRoots(form)], []);
    assert.equal(api.cacheNeed(form), 'roots');
    assert.equal(api.cacheNeed({ ...form, roots: ['latin'], ckinds: [] }), 'kinds');
    assert.equal(api.cacheNeed({ ...form, target: 'place', roots: ['latin'], ckinds: [] }), '', 'places have no kinds of name');
    assert.equal(api.cacheNeed({ ...form, method: 'ai' }), '', 'AI mode is never blocked by Cache chips');
    assert.equal(api.cacheNeed({ ...form, roots: ['latin'] }), '');
    // Settings keep an empty pick (it isn't refilled), and an old save with no list gets the default.
    const { api: a2 } = load({ extensionSettings: { tbd_names: { form: { roots: [], ckinds: [] } } } });
    assert.deepEqual([...a2.settings().form.roots], []);
    const { api: a3 } = load({ extensionSettings: { tbd_names: { form: {} } } });
    assert.deepEqual([...a3.settings().form.roots], ['oldenglish']);
    // Making a name still never breaks: an empty list falls back where names are made.
    assert.equal(api.cacheNames(form, 2, [], seeded(1)).length, 2);
    // The chips show nothing on, with the note.
    const html = api.cacheChipsHtml(form);
    assert.doesNotMatch(html, /data-chip="root"[^>]*aria-pressed="true"/);
    assert.match(html, /id="tbd_root_need"(?! hidden)/);
});
test('family name and "of a place" never reuse a part of the given name', () => {
    const { api } = load();
    assert.equal(api.sharedStems([{ t: 'Ver' }, { t: 'ia' }], [{ t: 'Ver' }, { t: 'ia' }]), true);
    assert.equal(api.sharedStems([{ t: 'Tiho' }, { t: 'mira' }], [{ t: 'Miro' }, { t: 'drag' }, { t: 'ović' }]), true);
    assert.equal(api.sharedStems([{ t: 'Cad' }, { t: 'an' }], [{ t: 'Mac' }, { t: 'Gov' }, { t: 'an' }]), false, 'short endings like -an don\'t count');
    assert.equal(api.sharedStems([{ t: 'Fid' }, { t: 'ia' }], [{ t: 'Ver' }, { t: 'ia' }]), false);
    const rnd = seeded(2030);
    for (const root of api.CACHE_ROOTS) for (const kind of api.CACHE_KINDS) for (const gender of ['masculine', 'feminine']) {
        for (let i = 0; i < 40; i++) {
            const n = api.cacheOne({ target: 'person', parts: ['given', 'middle', 'family'], gender }, root, kind, rnd);
            const names = (n.pieces || []).filter(p => ['given', 'middle'].includes(p.role)).flatMap(p => p.frags || []);
            for (const p of n.pieces || []) {
                if (['family', 'origin'].includes(p.role) && !p.fixed) assert.equal(api.sharedStems(names, p.frags || []), false, n.name);
            }
        }
    }
    // Swapping the family name keeps to the rule too.
    const n = api.cacheOne({ target: 'person', parts: ['given', 'family'], gender: 'feminine' }, 'latin', 'common', seeded(3));
    const k = n.pieces.findIndex(p => p.role === 'family');
    for (let i = 0; i < 20; i++) {
        const f = api.cachePiece(n, k, {}, [], seeded(40 + i));
        assert.equal(api.sharedStems(n.pieces[0].frags, f.frags), false, `${n.pieces[0].text} ${f.text}`);
    }
});

// ---------- v0.2.11 ----------
test('v0.2.11: Greek -os parts count as the same stem (Staninikos Nikodemides)', () => {
    const { api } = load();
    assert.equal(api.sharedStems([{ t: 'Stani' }, { t: 'nikos' }], [{ t: 'Niko' }, { t: 'demos' }, { t: 'ides' }]), true);
    assert.equal(api.sharedStems([{ t: 'Theo' }, { t: 'doros' }], [{ t: 'Philo' }, { t: 'kles' }, { t: 'ides' }]), false);
    assert.equal(api.sharedStems([{ t: 'Cad' }, { t: 'us' }], [{ t: 'Mac' }, { t: 'us' }]), false, 'a bare -us is too short to count');
    const rnd = seeded(77);
    for (let i = 0; i < 400; i++) {
        const n = api.cacheOne({ target: 'person', parts: ['given', 'family'], gender: 'masculine' }, 'greek', 'common', rnd);
        const names = n.pieces.filter(p => p.role === 'given').flatMap(p => p.frags || []);
        const fam = n.pieces.find(p => p.role === 'family');
        assert.equal(api.sharedStems(names, fam.frags || []), false, n.name);
    }
});
test('v0.2.11: a Roman woman\'s looks name is labelled looks, not trade', () => {
    const { api } = load();
    const rnd = seeded(5);
    for (let i = 0; i < 300; i++) {
        const f = api.cacheFamily('latin', 'f', rnd);
        assert.notEqual(f.branch, 'trade', f.text);
    }
});
test('v0.2.11: a nickname is never the name or one of its words', () => {
    const { api } = load();
    assert.deepEqual([...api.cleanNicks(['Pell', 'Pelly', 'acerby'], 'Pell Acerby')], ['Pelly']);
    assert.deepEqual([...api.cleanNicks(['Nuala', 'Nu'], 'Nuala')], ['Nu']);
});
test('v0.2.11: "AI polished" only when the spelling changed', () => {
    const { api } = load();
    const kept = { name: 'Ferrand', cache: true, polished: true, orig: 'Ferrand', read: 'x' };
    const changed = { name: 'Ferand', cache: true, polished: true, orig: 'Ferrand' };
    assert.equal(api.polishChanged(kept), false);
    assert.equal(api.polishChanged(changed), true);
    assert.match(api.tagsHtml(kept), />ARCHIVE</);
    assert.doesNotMatch(api.tagsHtml(kept), /AI polished/);
    assert.match(api.tagsHtml(changed), /AI polished/);
    const form = { target: 'person', method: 'polish', parts: ['given'] };
    assert.match(api.reviewText([{ ...kept, form }]), /ARCHIVE, AI read only/);
    assert.match(api.reviewText([{ ...changed, form }]), /AI polished/);
});
test('v0.2.11: one list never gives the same byname twice, and small ordinals come first', () => {
    const { api } = load();
    for (const root of api.CACHE_ROOTS) for (const kind of ['royal', 'warrior']) for (const gender of ['masculine', 'feminine']) {
        const list = api.cacheNames({ target: 'person', method: 'cache', gender, roots: [root], ckinds: [kind], parts: ['given'] }, 5, [], seeded(9));
        const epi = list.flatMap(n => n.pieces.filter(p => p.role === 'epithet' && !/^[IVX]+$/.test(p.text)).map(p => p.text));
        assert.equal(new Set(epi).size, epi.length, `${root} ${kind} ${gender}: ${epi.join(', ')}`);
    }
    const rnd = seeded(4), count = {};
    for (let i = 0; i < 2000; i++) { const t = api.pickOrdinal(rnd).t; count[t] = (count[t] || 0) + 1; }
    assert.ok(count.II > count.V && count.III > count.VI && count.V > count.IX);
    assert.ok(count.IX < 2000 * 0.05);
});
test('v0.2.11: AI roots drop the inspiration word and ask for new names, not real ones', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai', aiRoots: ['latin', 'norse'], aiRootMix: 'merge' };
    const seeds = api.rollSeeds(10, form, seeded(3));
    assert.ok(seeds.every(s => !s.spark));
    const text = api.buildMessages(form, seeds)[1].content;
    assert.doesNotMatch(text, /inspiration/i);
    assert.match(text, /not names that already exist\. Any real word in a name comes from those roots' own languages/);
    const split = { ...form, aiRootMix: 'split', aiRoots: ['celtic'] };
    const t2 = api.buildMessages(split, api.rollSeeds(5, split, seeded(3)))[1].content;
    assert.match(t2, /\(word roots and endings\)/);
    assert.doesNotMatch(t2, /naming customs/);
    // Real-name modes keep the customs and don't get the "new names" line.
    const real = { ...split, realNames: 'near' };
    const t3 = api.buildMessages(real, api.rollSeeds(5, real, seeded(3)))[1].content;
    assert.match(t3, /naming customs/);
    assert.doesNotMatch(t3, /not names that already exist/);
    // No roots: the inspiration word is still there.
    const plain = { ...form, aiRoots: [] };
    assert.ok(api.rollSeeds(10, plain, seeded(3)).some(s => s.spark));
});

// ---------- v0.2.12 ----------
test('v0.2.12: nicknames of a full name (sent as parts) never repeat a part', () => {
    const { api } = load();
    const out = api.parseNames('[{"parts":{"given":"Orv","family":"Brandhov"},"note":"x","nicks":["Orv","Orvy","Brandhov"]}]');
    assert.deepEqual([...out[0].nicks], ['Orvy']);
});
test('v0.2.12: Latin AI roots ask for classical Latin forms', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai', aiRoots: ['latin', 'norse'], aiRootMix: 'merge' };
    assert.match(api.buildMessages(form, api.rollSeeds(4, form, seeded(3)))[1].content, /classical Latin forms .*not Italian or French/);
    const split = { ...form, aiRoots: ['latin'], aiRootMix: 'split', realNames: 'near' };
    assert.match(api.buildMessages(split, api.rollSeeds(4, split, seeded(3)))[1].content, /classical Latin forms/);
    const norse = { ...form, aiRoots: ['norse'] };
    assert.doesNotMatch(api.buildMessages(norse, api.rollSeeds(4, norse, seeded(3)))[1].content, /classical Latin/);
});

test('v0.2.13: AI roots with any length give no one-syllable person names', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai', aiRoots: ['latin', 'norse'], aiRootMix: 'merge' };
    const syl = f => [...api.rollSeeds(200, f, seeded(6))].map(s => s.syllables);
    assert.ok(syl(form).every(n => n >= 2 && n <= 4));
    assert.ok(syl({ ...form, length: 'any' }).every(n => n >= 2));
    // "Short" still allows one syllable, and so do names with no roots.
    assert.ok(syl({ ...form, length: 'short' }).includes(1));
    assert.ok(syl({ ...form, aiRoots: [] }).includes(1));
    // Places keep the old range.
    assert.ok(syl({ target: 'place', vibe: 'medieval', method: 'ai', aiRoots: ['latin'] }).includes(1));
});

test('v0.2.15: AI roots with a family name give each name its own kind of family name', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai', aiRoots: ['latin', 'norse'], aiRootMix: 'merge' };
    const seeds = [...api.rollSeeds(4, form, seeded(3))];
    assert.deepEqual([...new Set(seeds.map(s => s.family))].sort(), ["from a father's name", 'from a place', 'from a trade', 'from looks or a nickname']);
    const text = api.buildMessages(form, seeds)[1].content;
    assert.match(text, /; family name: (Latin|Norse) words, from (a place|a trade|a father's name|looks or a nickname)/);
    // The old batch-wide line is gone.
    assert.doesNotMatch(text, /mix kinds of family names/);
    // No family name or a fixed one: no kind seed. No roots: the vibe's own family styles as before.
    assert.ok([...api.rollSeeds(4, { ...form, parts: ['given'] }, seeded(3))].every(s => !s.family));
    assert.ok([...api.rollSeeds(4, { ...form, fixedFamily: 'Pell' }, seeded(3))].every(s => !s.family));
    const plain = [...api.rollSeeds(4, { ...form, aiRoots: [] }, seeded(3))];
    assert.ok(plain.every(s => s.family));
    assert.ok([...api.rollSeeds(12, { ...form, aiRoots: [] }, seeded(5))].some(s => /-ford|landscape|Fitz/.test(s.family)), 'vibe styles without roots');
});

test('v0.2.14: the batch is asked to vary sounds, except in sound-alike mode', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai', aiRoots: ['latin', 'norse'], aiRootMix: 'merge' };
    const text = f => api.buildMessages(f, api.rollSeeds(4, f, seeded(3)))[1].content;
    assert.match(text(form), /vary the sounds too: don't let one sound or word part run through most of the names/);
    assert.match(text({ target: 'place', vibe: 'fantasy', method: 'ai' }), /vary the sounds too/);
    assert.doesNotMatch(text({ ...form, aiRoots: [], likeText: 'Elric', likeMode: 'sound' }), /vary the sounds too/);
    assert.doesNotMatch(api.buildMessages(form, api.rollSeeds(1, form, seeded(3)))[1].content, /vary the sounds too/);
});

test('v0.2.14: Korean notes ask for Hangul only, English notes stay plain', () => {
    const ko = load({ lang: 'ko' }).api;
    const en = load().api;
    const form = { target: 'person', vibe: 'medieval', parts: ['given'], extras: [], method: 'ai' };
    const k = ko.buildMessages(form, ko.rollSeeds(3, form, seeded(3)), { lang: 'ko' })[1].content;
    assert.match(k, /in Korean \(Korean words written in Hangul only, no Chinese characters or Chinese words\)/);
    const e = en.buildMessages(form, en.rollSeeds(3, form, seeded(3)))[1].content;
    assert.match(e, /note \(under 12 words\) in English about/);
    assert.doesNotMatch(e, /Hangul only/);
    assert.match(ko.buildCheckMessages('Pell', 'ko')[1].content, /Hangul only/);
});

test('v0.2.16: the family-name seed says which root its words come from', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai', aiRoots: ['latin', 'norse'], aiRootMix: 'merge' };
    const seeds = [...api.rollSeeds(20, form, seeded(3))];
    // Merge: one of the name's two roots, and both roots show up for every kind of family name.
    assert.ok(seeds.every(s => [s.root, s.root2].includes(s.familyRoot)));
    for (const kind of new Set(seeds.map(s => s.family))) {
        assert.deepEqual([...new Set(seeds.filter(s => s.family === kind).map(s => s.familyRoot))].sort(), ['latin', 'norse'], kind);
    }
    const text = api.buildMessages(form, seeds.slice(0, 4))[1].content;
    assert.match(text, /; family name: (Latin|Norse) words, from /);
    // Split: the name's own root.
    const split = { ...form, aiRootMix: 'split' };
    assert.ok([...api.rollSeeds(8, split, seeded(3))].every(s => s.familyRoot === s.root));
    // No roots: no root in the family seed.
    assert.ok([...api.rollSeeds(4, { ...form, aiRoots: [] }, seeded(3))].every(s => !s.familyRoot));
});

test('v0.2.17: "Copy for review" shows each name\'s seed, the same line the AI saw', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai', aiRoots: ['latin', 'norse'], aiRootMix: 'merge' };
    const seeds = [...api.rollSeeds(3, form, seeded(5))];
    const prompt = api.buildMessages(form, seeds)[1].content;
    // The prompt still has one numbered line per seed, built by the same helper.
    seeds.forEach((s, i) => assert.ok(prompt.includes(`${i + 1}. ${api.seedLine(form, s)}`), `seed ${i + 1}`));
    // Answers in parts get their seed by order, and it survives applyShape.
    const raw = JSON.stringify([
        { parts: { given: 'Pellam', family: 'Ostrand' }, note: 'a' },
        { parts: { given: 'Corvan', family: 'Mirelund' }, note: 'b' },
    ]);
    const shaped = api.applyShape(api.withSeeds(api.parseNames(raw), form, seeds), form);
    assert.equal(shaped.length, 2);
    assert.equal(shaped[0].seed, api.seedLine(form, seeds[0]));
    assert.equal(shaped[1].seed, api.seedLine(form, seeds[1]));
    assert.match(shaped[0].seed, /; family name: (Latin|Norse) words, from /);
    const text = api.reviewText(shaped.map(r => ({ ...r, form })));
    assert.match(text, /\n   seed: given name: (Latin start \+ Norse ending|Norse start \+ Latin ending), /);
    // Old results with no seed print no seed line.
    assert.doesNotMatch(api.reviewText([{ name: 'Pellam', form }]), /seed:/);
});

test('v0.2.18: with roots on, about half the names get a "no v" seed, spread over both Merge orders', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai', aiRoots: ['latin', 'norse'], aiRootMix: 'merge' };
    for (const n of [3, 5, 11]) {
        const seeds = [...api.rollSeeds(20, form, seeded(n))];
        const noV = seeds.filter(s => s.noV);
        assert.ok(noV.length >= 7 && noV.length <= 10, `seed ${n}: ${noV.length}`);
        // Not all on one pair order.
        assert.ok(noV.some(s => s.root === 'latin') && noV.some(s => s.root === 'norse'), `seed ${n}`);
        // Never on a name told to start with V or W.
        assert.ok(noV.every(s => !'VW'.includes(s.start)));
        assert.match(api.seedLine(form, noV[0]), /no "v" or "w" sound/);
    }
    // No roots: no "no v" seed, and the prompt is as before.
    assert.ok([...api.rollSeeds(20, { ...form, aiRoots: [] }, seeded(3))].every(s => !s.noV));
    // "Like this" turns roots off, so no "no v" seed either.
    assert.ok([...api.rollSeeds(10, { ...form, likeText: 'Pellam' }, seeded(3))].every(s => !s.noV));
});

test('v0.2.18: Latin trade and looks family names keep -us / -ius / -arius, not -a', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai', aiRoots: ['latin', 'norse'], aiRootMix: 'merge' };
    assert.match(api.rootRule(form, ['latin', 'norse']), /trade or from looks keeps its -us, -ius or -arius form \(not -a\), unless it belongs to a woman/);
    // Only with a family name, and only with Latin.
    assert.doesNotMatch(api.rootRule({ ...form, parts: ['given'] }, ['latin', 'norse']), /-arius/);
    assert.doesNotMatch(api.rootRule(form, ['norse', 'celtic']), /-arius/);
    assert.doesNotMatch(api.rootRule({ ...form, fixedFamily: 'Ostrand' }, ['latin']), /-arius/);
});

test('v0.2.19: word names mode — who it is for and what wins over it', () => {
    const { api } = load();
    const p = { target: 'person', method: 'ai', wordMode: 'mix' };
    assert.equal(api.wordMode(p), 'mix');
    assert.equal(api.wordMode({ ...p, wordMode: 'nonsense' }), 'avoid');
    assert.equal(api.wordMode({ target: 'person' }), 'avoid', 'off by default');
    assert.equal(api.wordMode({ ...p, target: 'place' }), 'avoid', 'people only');
    assert.equal(api.wordMode({ ...p, method: 'cache' }), 'avoid', 'AI only');
    assert.equal(api.wordMode({ ...p, method: 'polish' }), 'avoid', 'not Cache + AI either');
    assert.equal(api.wordOff({ ...p, likeText: 'Pellam' }), 'like');
    assert.equal(api.wordOff({ ...p, realNames: 'only' }), 'real');
    assert.equal(api.wordOff({ ...p, realNames: 'mix' }), '', 'mixing real names is fine');
    assert.equal(api.wordUsed({ ...p, realNames: 'only' }), 'avoid');
    // The Cache ✨ path builds its own AI form: no word names there.
    assert.equal(api.aiForm({ ...p, method: 'cache', roots: ['latin'] }, { name: 'Pellam' }).wordMode, 'avoid');
    // The chips, with the "not used now" note only when another choice wins.
    assert.match(api.wordModeHtml(p), /data-chip="wordmode" data-v="mix" aria-pressed="true"/);
    assert.match(api.wordModeHtml(p), /id="tbd_word_note" hidden/);
    assert.doesNotMatch(api.wordModeHtml({ ...p, likeText: 'Pellam' }), /id="tbd_word_note" hidden/);
});

test('v0.2.19: word name seeds — off changes nothing, mix is about 1 in 3, main is all', () => {
    const { api } = load();
    const base = { target: 'person', vibe: 'fantasy', parts: ['given'], extras: [], method: 'ai' };
    // Off: exactly the same seeds as before (no extra random draws).
    assert.deepEqual(JSON.parse(JSON.stringify(api.rollSeeds(12, { ...base, wordMode: 'avoid' }, seeded(4)))),
        JSON.parse(JSON.stringify(api.rollSeeds(12, base, seeded(4)))));
    const mix = [...api.rollSeeds(21, { ...base, wordMode: 'mix' }, seeded(4))];
    assert.equal(mix.filter(s => s.word).length, 7);
    const main = [...api.rollSeeds(10, { ...base, wordMode: 'main' }, seeded(4))];
    assert.ok(main.every(s => s.word && !s.syllables && !s.ending && !s.spark && !s.start));
    // No roots: any language, English too.
    assert.match(api.seedLine(base, main[0]), /^real word: a pretty word from any language that fits the setting \(English is fine\)/);
    // Roots on: the word comes from those roots' languages, and "no v" is never added to a word.
    const roots = { ...base, parts: ['given', 'family'], aiRoots: ['latin', 'norse'], aiRootMix: 'merge', wordMode: 'main' };
    const rs = [...api.rollSeeds(8, roots, seeded(4))];
    assert.ok(rs.every(s => s.word && !s.noV && s.family));
    assert.match(api.seedLine(roots, rs[0]), /^given name: real word: a pretty (Latin or Norse|Norse or Latin) word, as it is or lightly changed/);
    assert.match(api.seedLine(roots, rs[0]), /; family name: (Latin|Norse) words, from /);
    // "Real names only" wins: no word seeds.
    assert.ok([...api.rollSeeds(6, { ...base, wordMode: 'main', realNames: 'only' }, seeded(4))].every(s => !s.word));
});

test('v0.2.19: word name prompt lines — exceptions instead of two rules that fight', () => {
    const { api } = load();
    const base = { target: 'person', vibe: 'fantasy', parts: ['given'], extras: [], method: 'ai' };
    const text = (form, n = 6) => api.buildMessages(form, api.rollSeeds(n, form, seeded(2)), { lang: 'ko' })[1].content;
    const off = text(base);
    assert.doesNotMatch(off, /real word|"word"/);
    assert.match(off, /Never use a plain existing English word on its own as the name \(like "Mold" or "Salt"\)\.\n/);
    const mix = text({ ...base, wordMode: 'mix' });
    assert.match(mix, /plain existing English word.*\(Names whose seed says "real word" are the exception\.\)/);
    assert.match(mix, /Invent the given names.*\(Names whose seed says "real word" are the exception\.\)/);
    assert.match(mix, /add "word": \{"meaning": "...", "lang": "..."\}.*both in Korean/);
    assert.match(mix, /"word": \{"meaning": "...", "lang": "..."\}\}\]/);
    // "Mostly" with a given name only: the plain-word rule goes away entirely.
    assert.doesNotMatch(text({ ...base, wordMode: 'main' }), /plain existing English word/);
    // Full name: the exception is for the given name only.
    const full = text({ ...base, parts: ['given', 'family'], aiRoots: ['latin', 'norse'], aiRootMix: 'merge', wordMode: 'main' });
    // v0.2.21: with roots on, the roots line covers English words, so the plain-word line stays home.
    assert.doesNotMatch(full, /must not be plain existing English words/);
    assert.match(full, /Put new names together from those parts, not names that already exist\. \(A given name whose seed says "real word" is the exception\.\)/);
    // A batch with no word seed (mix can roll none for one name) sends no word lines.
    const one = { ...base, wordMode: 'mix' };
    const plain = api.buildMessages(one, [{ start: 'D', syllables: 2 }], { lang: 'en' })[1].content;
    assert.doesNotMatch(plain, /add "word"/);
});

test('v0.2.19: the word comes back, shows as a mark, and is kept', () => {
    const { api } = load();
    const raw = JSON.stringify([
        { name: 'Stellan', note: 'a', word: { meaning: '별', lang: '라틴어' } },
        { name: 'Voreth', note: 'b' },
        { name: 'Wren', note: 'c', word: '굴뚝새' },
        { name: 'Pell', note: 'd', word: { meaning: '{"x": 1}', lang: '' } },
    ]);
    const list = api.parseNames(raw);
    assert.deepEqual({ ...list[0].word }, { meaning: '별', lang: '라틴어' });
    assert.equal(list[1].word, undefined);
    assert.deepEqual({ ...list[2].word }, { meaning: '굴뚝새' });
    assert.equal(list[3].word, undefined, 'JSON bits are not a meaning');
    // Full names in parts keep the word too.
    const form = { target: 'person', parts: ['given', 'family'], extras: [], method: 'ai', wordMode: 'main' };
    const shaped = api.applyShape(api.parseNames(JSON.stringify([{ parts: { given: 'Aster', family: 'Holm' }, note: 'n', word: { meaning: '별', lang: '그리스어' } }])), form);
    assert.equal(shaped[0].word.lang, '그리스어');
    // The mark: our own word tag, not the plain English word tag as well.
    const wren = { ...list[2], form: { target: 'person' } };
    const tags = api.tagsHtml(wren, api.STRINGS.ko);
    assert.match(tags, /낱말: 굴뚝새/);
    assert.equal((tags.match(/tbd-word-tag/g) || []).length, 1);
    assert.match(api.tagsHtml({ ...list[0], form: {} }, api.STRINGS.en), /word: 별 · 라틴어/);
    // Copy for review and Found.
    const review = api.reviewText([{ ...list[0], form: { ...form, parts: ['given'] } }]);
    assert.match(review, /Stellan  \{word: 별, 라틴어\}/);
    assert.match(review, /Word names: main/);
    assert.deepEqual({ ...api.foundEntry({ ...list[0], form }).word }, { meaning: '별', lang: '라틴어' });
});

test('v0.2.19: word names are never filtered as plain words, and "mostly" only marks AI favorites', () => {
    const { api } = load();
    const st = { wordNames: 'filter', banList: '', rememberHistory: false, history: [], found: [] };
    const list = [{ name: 'Wren', note: '' }, { name: 'Voreth', note: '' }];
    assert.deepEqual([...api.keepNames(list, [], { target: 'person' }, st).map(n => n.name)], ['Voreth'], 'as before when off');
    assert.equal(api.keepNames(list, [], { target: 'person', wordMode: 'mix' }, st).length, 2);
    const fav = api.CLICHES[0];
    assert.ok(api.avoidList(st, { target: 'person', wordMode: 'mix' }).includes(fav), 'mix still avoids them');
    assert.ok(!api.avoidList(st, { target: 'person', wordMode: 'main' }).includes(fav), 'mostly: marked only');
});

test('v0.2.20: word names spread over three Split roots and both Merge orders', () => {
    const { api } = load();
    for (const n of [1, 2, 3, 4, 5]) {
        const split = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai', wordMode: 'mix', aiRoots: ['oldenglish', 'norman', 'germanic'] };
        const seeds = api.rollSeeds(20, split, seeded(n));
        const words = seeds.filter(s => s.word);
        assert.ok(words.length >= 6 && words.length <= 7, `about one in three (${words.length})`);
        assert.ok(new Set(words.map(s => s.root)).size === 3, 'word names land on every root');
        const merge = { ...split, aiRoots: ['greek', 'slavic'], aiRootMix: 'merge' };
        const ms = api.rollSeeds(20, merge, seeded(n)).filter(s => s.word);
        assert.ok(new Set(ms.map(s => s.root)).size === 2, 'word names land on both Merge orders');
    }
});

test('v0.2.20: Slavic names get no "no v" seed; others still do', () => {
    const { api } = load();
    const base = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai' };
    const sl = api.rollSeeds(20, { ...base, aiRoots: ['greek', 'slavic'], aiRootMix: 'merge' }, seeded(2));
    assert.ok(sl.every(s => !s.noV));
    const split = api.rollSeeds(20, { ...base, aiRoots: ['latin', 'slavic'] }, seeded(2));
    assert.ok(split.filter(s => s.root === 'slavic').every(s => !s.noV));
    assert.ok(split.some(s => s.root === 'latin' && s.noV));
});

test('v0.2.20: each Celtic name gets one language, and a Germanic word says German', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai', aiRoots: ['celtic'] };
    const seeds = api.rollSeeds(9, form, seeded(4));
    assert.deepEqual([...new Set(seeds.map(s => s.celtic))].sort(), ['Irish', 'Scottish Gaelic', 'Welsh']);
    for (const s of seeds) {
        const line = api.seedLine(form, s);
        assert.ok(line.startsWith(`given name: ${s.celtic} roots`), line);
        assert.ok(line.includes(`family name: ${s.celtic} words, `), line);
        assert.ok(!/Celtic/.test(line));
    }
    const text = api.buildMessages(form, seeds)[1].content;
    assert.match(text, /Celtic means Welsh, Irish or Scottish Gaelic .*keep the whole name, family name too, in that one language, with no English or Scots words\./);
    const merge = { ...form, aiRoots: ['celtic', 'norse'], aiRootMix: 'merge' };
    assert.match(api.rootRule(merge, ['celtic', 'norse']), /its Celtic parts stay in that one language/);
    assert.ok(!/Celtic means/.test(api.rootRule({ ...form, aiRoots: ['latin'] }, ['latin'])));
    // Germanic: plain roots stay "Germanic", a word name asks for a German word.
    assert.match(api.seedLine(form, { root: 'germanic', start: 'A' }), /^given name: Germanic roots/);
    assert.match(api.seedLine(form, { root: 'germanic', word: true }), /a pretty German word/);
    assert.match(api.seedLine(form, { root: 'germanic', root2: 'norman', word: true }), /a pretty German or Norman \/ French word/);
});

test('v0.2.20: Slavic family names take the feminine form for women', () => {
    const { api } = load();
    const base = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai' };
    assert.match(api.rootRule({ ...base, aiRoots: ['slavic'] }, ['slavic']), /Slavic family name takes its feminine form \(-ova, -eva, -ina, -ska\)/);
    assert.ok(!/feminine form/.test(api.rootRule({ ...base, parts: ['given'], aiRoots: ['slavic'] }, ['slavic'])), 'no family name, no line');
    assert.ok(!/feminine form/.test(api.rootRule({ ...base, aiRoots: ['greek'] }, ['greek'])));
});

test('v0.2.20: one batch never repeats a start letter until the letters run out', () => {
    const { api } = load();
    const base = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai' };
    for (const n of [1, 2, 3]) {
        const starts = api.rollSeeds(20, base, seeded(n)).map(s => s.start);
        assert.equal(new Set(starts).size, 20);
        // Greek leaves out six letters, so 16 come first, then repeats.
        const gr = api.rollSeeds(20, { ...base, aiRoots: ['greek'] }, seeded(n)).map(s => s.start);
        assert.equal(new Set(gr.slice(0, 16)).size, 16);
    }
});

test('v0.2.20: the batch "v" example stays out when Slavic is a root', () => {
    const { api } = load();
    const base = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai' };
    const sl = { ...base, aiRoots: ['slavic'] };
    const t = api.buildMessages(sl, api.rollSeeds(5, sl, seeded(1)))[1].content;
    assert.match(t, /vary the sounds too: don't let one sound or word part run through most of the names\.\n/);
    const la = { ...base, aiRoots: ['latin'] };
    assert.match(api.buildMessages(la, api.rollSeeds(5, la, seeded(1)))[1].content, /\(not a "v" in nearly every name\)/);
});

test('v0.2.21: roots never hand out start letters their own words lack; Merge skips both roots\' letters', () => {
    const { api } = load();
    const base = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai' };
    const slav = [...api.rollSeeds(60, { ...base, aiRoots: ['slavic'] }, seeded(5))];
    assert.ok(slav.every(s => !'EFQX'.includes(s.start)));
    const celt = [...api.rollSeeds(60, { ...base, aiRoots: ['celtic'] }, seeded(5))];
    assert.ok(celt.every(s => !'KVWJ'.includes(s.start)));
    const merge = [...api.rollSeeds(60, { ...base, aiRoots: ['greek', 'slavic'], aiRootMix: 'merge' }, seeded(5))];
    assert.ok(merge.every(s => !'WJQFVYUEX'.includes(s.start)));
});

test('v0.2.21: word seeds carry no start letter, and the other names still do not repeat one', () => {
    const { api } = load();
    const form = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai', aiRoots: ['greek', 'slavic'], aiRootMix: 'merge', wordMode: 'mix' };
    const seeds = [...api.rollSeeds(20, form, seeded(9))];
    assert.ok(seeds.some(s => s.word));
    assert.ok(seeds.filter(s => s.word).every(s => !s.start && !/starts with/.test(api.seedLine(form, s))));
    const starts = seeds.filter(s => !s.word).map(s => s.start);
    assert.equal(new Set(starts).size, starts.length);
    assert.ok(seeds.every(s => !('newStart' in s)));
    // No roots: word names alone get no start-letter line either.
    const noRoots = { ...form, aiRoots: [] };
    assert.doesNotMatch(api.buildMessages(noRoots, api.rollSeeds(6, noRoots, seeded(2)), {})[1].content, /nearby letter/);
});

test('v0.2.21: with roots on, the prompt drops rules the roots already cover and gives a way out', () => {
    const { api } = load();
    const base = { target: 'person', vibe: 'medieval', parts: ['given', 'family'], extras: [], method: 'ai', length: 'any' };
    const text = form => api.buildMessages(form, api.rollSeeds(6, form, seeded(2)), { lang: 'en', avoid: ['Elara'] })[1].content;
    const roots = text({ ...base, aiRoots: ['greek', 'slavic'], aiRootMix: 'merge' });
    assert.doesNotMatch(roots, /plain existing English words/);
    assert.match(roots, /Invent the given and family names/);
    assert.doesNotMatch(roots, /same idea or image/);
    assert.match(roots, /not names that already exist/);
    assert.match(roots, /If a start letter doesn't suit the name's roots, a nearby letter is fine\./);
    assert.doesNotMatch(roots, /move on|search long/);
    assert.match(roots, /Do NOT use these names: Elara\./);
    const plain = text(base);
    assert.match(plain, /plain existing English words/);
    assert.match(plain, /Invent the given and family names/);
    assert.match(plain, /same idea or image/);
    assert.doesNotMatch(plain, /nearby letter/);
});

test('v0.2.21: the prompt avoid list is AI favorites and the user\'s own list; past and kept names are only filtered', () => {
    const { api } = load();
    const st = { banList: 'Mira, Tobin', history: ['Pastname'], rememberHistory: true, found: [{ target: 'person', name: 'Keptname' }] };
    const ask = [...api.promptAvoid(st, { target: 'person' })];
    assert.ok(ask.includes('Mira') && ask.includes('Tobin') && ask.includes(api.CLICHES[0]));
    assert.ok(!ask.includes('Pastname') && !ask.includes('Keptname'));
    const all = [...api.avoidList(st, { target: 'person' })];
    assert.ok(all.includes('Pastname') && all.includes('Keptname'));
    assert.ok([...api.promptAvoid(st, { target: 'person' }, ['Onscreen'])].includes('Onscreen'));
});

// ---------- v0.2.24 ----------
test('v0.2.24: Merge seeds say which root gives the start and which the ending, both ways round', () => {
    const { api } = load();
    for (const roots of [['latin', 'norse'], ['greek', 'slavic', 'norman']]) {
        const form = { target: 'person', method: 'ai', vibe: 'medieval', aiRoots: roots, aiRootMix: 'merge', parts: ['given', 'family'] };
        const seeds = api.rollSeeds(20, form, seeded(7)).filter(s => !s.word);
        const lines = seeds.map(s => api.seedLine(form, s));
        for (const l of lines) assert.match(l, /^given name: [A-Za-z /]+ start \+ [A-Za-z /]+ ending/);
        // Every root shows up both as a start and as an ending.
        for (const r of roots) {
            assert.ok(seeds.some(s => s.root === r), `${r} as a start`);
            assert.ok(seeds.some(s => s.root2 === r), `${r} as an ending`);
        }
    }
    // Split and no roots: unchanged wording.
    const split = { target: 'person', method: 'ai', vibe: 'medieval', aiRoots: ['latin', 'norse'], aiRootMix: 'split', parts: ['given'] };
    assert.match(api.seedLine(split, { root: 'latin', start: 'A' }), /^Latin roots/);
});
test('v0.2.24: a family name seen before keeps the name; the given name and the own list still filter', () => {
    const { api } = load();
    const mk = (given, family) => ({ name: `${given} ${family}`, pieces: [{ role: 'given', text: given }, { role: 'family', text: family }] });
    const list = [mk('Corvan', 'Lignarius'), mk('Ostric', 'Faber'), mk('Pellam', 'Holm'), mk('Ulric', 'Ostrand')];
    const avoid = ['Lignarius', 'Ostric', 'Holm', 'Ulric Ostrand'];
    const out = api.filterNames(list, avoid, ['Holm']).map(n => n.name);
    assert.deepEqual([...out], ['Corvan Lignarius']);
    // Without a family list (old callers), family parts still filter as before.
    assert.deepEqual([...api.filterNames(list, avoid).map(n => n.name)], []);
    // keepNames uses the own avoid list for family names.
    const { api: a2 } = load({ extensionSettings: { tbd_names: { banList: 'Faber' } } });
    const kept = a2.keepNames([mk('Corvan', 'Lignarius'), mk('Brannoc', 'Faber')], ['Lignarius', 'Faber'], { target: 'person', method: 'ai' });
    assert.deepEqual([...kept.map(n => n.name)], ['Corvan Lignarius']);
});

test('v0.2.25: Archive joins — small rules, one by one', () => {
    const { api } = load();
    // same sound at the join
    assert.ok(api.sameSound('Gor', 'gorod') && api.sameSound('Stell', 'ella') && api.sameSound('Gwyn', 'wyn') && api.sameSound('Rich', 'rik'));
    assert.ok(!api.sameSound('Wulf', 'frith') && !api.sameSound('Ed', 'mund'));
    // same or close meaning
    assert.ok(api.meaningClash({ en: 'fort' }, { en: 'fort, hill' }) && api.meaningClash({ en: 'stream' }, { en: 'pond' }) && api.meaningClash({ en: 'by the forest' }, { en: 'wood' }));
    assert.ok(!api.meaningClash({ en: 'oak' }, { en: 'hill' }) && !api.meaningClash({ en: 'land of' }, { en: 'place of' }));
    // two describing words, but Slavic -ica / -ets are fine
    assert.ok(api.twoAdjectives({ t: 'Shan', en: 'old' }, { t: 'boy', en: 'yellow' }));
    assert.ok(!api.twoAdjectives({ t: 'Bel', en: 'white' }, { t: 'ica', en: 'little' }));
    assert.ok(!api.twoAdjectives({ t: 'Shan', en: 'old' }, { t: 'derry', en: 'oak wood' }));
    // Slavic adjectives agree
    assert.equal(api.slavicAgree('Veliki', 'Slavoreka'), 'Velika');
    assert.equal(api.slavicAgree('Gornji', 'Tikhoselo'), 'Gornje');
    assert.equal(api.slavicAgree('Stari', 'Lipovo'), 'Staro');
    assert.equal(api.slavicAgree('Mali', 'Novgrad'), 'Mali');
    // Latin scholars
    assert.equal(api.latinGiven({ text: 'Clairienne', frags: [] }, 'f').text, 'Clairiana');
    assert.equal(api.latinGiven({ text: 'Guéric', frags: [] }, 'm').text, 'Guericus');
    assert.equal(api.noAccents('Guévalensis'), 'Guevalensis');
    assert.equal(api.noAccents('Großius'), 'Grossius');
});

test('v0.2.25: sweep — Archive places and people keep the join rules', () => {
    const { api } = load();
    const rnd = seeded(2030);
    const extraWords = api.CACHE_ROOTS.flatMap(k => [...(api.CACHE[k].placePre || []), ...(api.CACHE[k].placePost || [])]).map(f => f.t)
        .concat(['Stara', 'Staro', 'Velika', 'Veliko', 'Mala', 'Malo', 'Gornja', 'Gornje', 'Donja', 'Donje']);
    const core = r => (r.frags || []).filter(f => !extraWords.includes(f.t) && !/^(Saint|Sainte|St\.|Sveti|Sveta|Kil)$/.test(f.t));
    const KIND_CATS = { mountain: ['hill'], water: ['water'], forest: ['forest'], sea: ['coast', 'water'], fort: ['fort', 'hill'] };
    for (const root of api.CACHE_ROOTS) for (const kind of ['', 'mountain', 'water', 'forest', 'sea', 'fort', 'town']) {
        for (const r of api.cacheNames({ target: 'place', method: 'cache', roots: [root], kind }, 40, [], rnd)) {
            const [h, t] = core(r);
            // Saint places are a person's name (Kilgwenwyn, Saint-Roric): the place rules don't apply.
            if (r.saint || ['saint', 'church of'].includes(r.frags[0].en) || !h || !t) continue;
            assert.ok(!api.sameSound(h.t, t.t), `same sound: ${r.name}`);
            assert.ok(!api.meaningClash(h, t), `same meaning: ${r.name}`);
            assert.ok(!api.twoAdjectives(h, t), `two describing words: ${r.name}`);
            assert.ok(!/ror/i.test(r.name), `r-o-r: ${r.name}`);
            assert.ok(!/^(Stari|Veliki|Mali|Gornji|Donji) \S*[aoe]$/.test(r.name), `Slavic agreement: ${r.name}`);
            const extra = (r.frags || []).find(f => extraWords.includes(f.t));
            if (extra) assert.ok(![h, t].some(f => api.meaningClash(extra, f)), `extra word says it twice: ${r.name}`);
            if (KIND_CATS[kind]) assert.ok([h, t].some(f => f.cats && f.cats.some(c => KIND_CATS[kind].includes(c))), `${kind}: ${r.name}`);
        }
    }
    // Old English head + short Latin ending stays out of Merge places
    for (const r of api.cacheNames({ target: 'place', method: 'cache', roots: ['latin', 'oldenglish'], rootMix: 'merge' }, 120, [], rnd)) {
        const [h, t] = core(r);
        if (h && t && h.r === 'oldenglish' && t.r === 'latin') assert.ok(t.t.length > 4, `short Latin ending: ${r.name}`);
    }
    // people: given names don't echo, Slavic father's names stay short, scholars write plain Latin
    for (const root of api.CACHE_ROOTS) for (const ckind of ['common', 'scholar']) for (const gender of ['masculine', 'feminine']) {
        for (const r of api.cacheNames({ target: 'person', method: 'cache', roots: [root], ckinds: [ckind], gender, parts: ['given', 'family'] }, 30, [], rnd)) {
            const given = r.pieces.find(p => p.role === 'given');
            if (given.frags.length >= 2) assert.ok(!api.sameSound(given.frags[0].t, given.frags[1].t), `same sound: ${r.name}`);
            const fam = r.pieces.find(p => p.role === 'family');
            if (root === 'slavic' && fam && fam.branch === 'patron') assert.ok(fam.text.length <= 12, `long: ${r.name}`);
            if (ckind === 'scholar') {
                assert.ok(!/[\u00c0-\u00e5\u00e7-\u0152\u0154-\u017f]/.test(r.name), `accent: ${r.name}`); // æ and œ are Latin letters
                assert.ok(!/ienna\b/.test(r.name), `-ienna: ${r.name}`);
            }
        }
    }
});

test('v0.2.26: Archive — -recki, no swallowed endings or doubled vowels, short Greek father names, no great + little', () => {
    const { api } = load();
    assert.equal(api.slavicSki('Poloreka'), 'Polorecki');
    assert.equal(api.slavicSki('Polovka'), 'Polovski');
    assert.equal(api.slavicSki('Lipets'), 'Lipecki');
    assert.ok(api.twoAdjectives({ t: 'Megalo', en: 'great' }, { t: 'ets', en: 'little' }));
    assert.ok(!api.twoAdjectives({ t: 'Bel', en: 'white' }, { t: 'ets', en: 'little' }));
    assert.ok(api.newDoubleVowel('Neevo', 'Nea', 'evo') && !api.newDoubleVowel('Leukozero', 'Leuko', 'ozero'));
    const rnd = seeded(2030);
    const R = api.CACHE_ROOTS;
    for (let i = 0; i < R.length; i++) for (let j = i; j < R.length; j++) {
        const roots = i === j ? [R[i]] : [R[i], R[j]];
        for (const r of api.cacheNames({ target: 'person', method: 'cache', roots, rootMix: 'merge', ckinds: ['common'], parts: ['given', 'family'] }, 20, [], rnd)) {
            const g = r.pieces.find(p => p.role === 'given');
            assert.notEqual(g.text.toLowerCase(), g.frags[0].t.toLowerCase(), `swallowed ending: ${r.name}`);
            assert.ok(!api.newDoubleVowel(g.text, g.frags[0].t, g.frags[1].t), `doubled vowel: ${r.name}`);
            const f = r.pieces.find(p => p.role === 'family');
            if (f && /ides$/.test(f.text)) assert.ok(f.text.length <= 12, `long: ${r.name}`);
        }
        for (const r of api.cacheNames({ target: 'place', method: 'cache', roots, rootMix: 'merge' }, 20, [], rnd)) {
            if (r.frags.length === 2) assert.ok(!api.newDoubleVowel(r.name, r.frags[0].t, r.frags[1].t), `doubled vowel: ${r.name}`);
        }
    }
});

test('v0.2.27: Archive — -ski family names stay sayable, and one list spreads out its first parts', () => {
    const { api } = load();
    const rnd = seeded(2030);
    const HEADS = new Set(api.CACHE_ROOTS.flatMap(k => [...api.CACHE[k].head, ...api.CACHE[k].placeHead].map(f => f.t)));
    for (const kind of ['common', 'noble']) for (const gender of ['masculine', 'feminine']) {
        for (const r of api.cacheNames({ target: 'person', method: 'cache', roots: ['slavic'], ckinds: [kind], gender, parts: ['given', 'family'] }, 40, [], rnd)) {
            for (const p of r.pieces) assert.ok(api.sayable(p.text), `hard to say: ${r.name}`);
        }
    }
    for (const roots of [['greek', 'slavic'], ['latin'], ['norse', 'oldenglish']]) for (const target of ['person', 'place']) {
        const list = api.cacheNames({ target, method: 'cache', roots, rootMix: 'merge', ckinds: ['common'], parts: ['given', 'family'] }, 20, [], rnd);
        const count = {};
        for (const r of list) for (const f of [...(r.frags || []), ...(r.pieces || []).flatMap(p => p.frags || [])]) if (HEADS.has(f.t)) count[f.t] = (count[f.t] || 0) + 1;
        assert.ok(Math.max(...Object.values(count)) <= 3, `${roots} ${target}: ${JSON.stringify(count)}`);
    }
});

test('v0.2.28: Archive — places named for a saint stay rare when one list spreads out its first parts', () => {
    const { api } = load();
    const rnd = seeded(2030);
    const saintly = r => (r.frags || []).some(f => f.en === 'saint' || f.en === 'church of');
    for (const roots of [['slavic'], ['norman'], ['oldenglish'], ['germanic']]) for (const kind of ['street', 'town']) {
        let saints = 0;
        for (let i = 0; i < 10; i++) saints += api.cacheNames({ target: 'place', method: 'cache', kind, roots }, 20, [], rnd).filter(saintly).length;
        // About 7% of names (14 in 200); before the fix it was close to half.
        assert.ok(saints <= 30, `${roots} ${kind}: ${saints} saints in 200`);
    }
});

test('v0.2.29: Archive — endings spread out, no stutter, Latin scholars keep Latin words, -ovo/-evo', () => {
    const { api } = load();
    // 91: Mart + ata, Fel + ella stutter; real shapes stay.
    assert.ok(api.echoSyllable('Mart', 'ata') && api.echoSyllable('Fel', 'ella') && api.echoSyllable('Fel', 'ellus'));
    assert.ok(!api.echoSyllable('Stein', 'unn') && !api.echoSyllable('Adal', 'olf') && !api.echoSyllable('Marc', 'ella'));
    // 93: -ovo after a hard sound, -evo after a soft one.
    const S = api.CACHE.slavic;
    const evo = S.placeTail.find(f => f.t === 'evo'), ovo = S.placeTail.find(f => f.t === 'ovo');
    assert.equal(api.slavicOvo('Krasno', evo, S).t, 'ovo');
    assert.equal(api.slavicOvo('Tikh', evo, S).t, 'ovo');
    assert.equal(api.slavicOvo('Kovač', ovo, S).t, 'evo');
    const rnd = seeded(2030);
    // 92: a Latin scholar keeps a Latin word as his family name (Agricola, not Agricolius).
    for (let i = 0; i < 300; i++) {
        const f = api.scholarFamily('latin', i % 2 ? 'f' : 'm', rnd);
        assert.ok(!/[ao]ius$/.test(f.text) || !f.frags.some(x => new RegExp(`^${x.t}$`, 'i').test(f.text.replace(/ius$/, 'a')) || new RegExp(`^${x.t}$`, 'i').test(f.text.replace(/ius$/, 'o'))), f.text);
    }
    for (const roots of [['latin', 'oldenglish'], ['norman', 'celtic'], ['oldenglish'], ['germanic'], ['slavic']]) {
        for (let k = 0; k < 5; k++) {
            const list = api.cacheNames({ target: 'place', method: 'cache', kind: 'town', roots, rootMix: 'merge' }, 20, [], rnd);
            // 89: one list doesn't pile up one ending.
            const count = {};
            for (const r of list) { const t = r.frags[r.frags.length - 1]; if (!/^-|\s/.test(t.t)) count[t.t] = (count[t.t] || 0) + 1; }
            assert.ok(Math.max(...Object.values(count)) <= 5, `${roots}: ${JSON.stringify(count)}`);
            for (const r of list) {
                // 90: no -arium after an Old English word; 93: no -evo after a hard sound.
                const [h, t] = r.frags.filter(f => f.r || r.frags.length === 2);
                if (h && t && h.r === 'oldenglish' && t.r === 'latin') assert.notEqual(t.t, 'arium', r.name);
                assert.ok(!/[knrtdbpmlv]evo/.test(r.name), r.name);
            }
        }
    }
    for (const gender of ['masculine', 'feminine']) for (const r of api.cacheNames({ target: 'person', method: 'cache', roots: ['latin'], ckinds: ['common', 'scholar'], gender, parts: ['given', 'family'] }, 40, [], rnd)) {
        const g = r.pieces.find(p => p.role === 'given');
        if (g.frags.length >= 2) assert.ok(!api.echoSyllable(g.frags[0].t, g.frags[1].t), r.name);
    }
});

test('v0.2.30: Archive — given endings and families spread out, Mesnil no longer piles up, no great + small', () => {
    const { api } = load();
    // 96: an extra word never says the opposite of the name.
    assert.ok(api.oppositeClash({ en: 'great' }, { en: 'small' }) && api.oppositeClash({ en: 'little (Latin)' }, { en: 'great' }));
    assert.ok(!api.oppositeClash({ en: 'great' }, { en: 'river' }));
    const rnd = seeded(2030);
    let mesnil = 0;
    for (let k = 0; k < 6; k++) {
        for (const roots of [['slavic'], ['greek', 'slavic']]) {
            const list = api.cacheNames({ target: 'person', method: 'cache', roots, rootMix: 'merge', ckinds: ['common'], parts: ['given', 'family'] }, 20, [], rnd);
            // 94: one list doesn't pile up one given-name ending (-mila six times).
            const ends = {};
            for (const r of list) { const g = r.pieces.find(p => p.role === 'given'); if (g.frags.length > 1) { const e = g.frags.slice(1).map(f => f.t).join('').toLowerCase().replace(/a$/, ''); ends[e] = (ends[e] || 0) + 1; } }
            assert.ok(Math.max(...Object.values(ends)) <= 5, `${roots}: ${JSON.stringify(ends)}`);
            // 97: no Chernov and Chernova in one list.
            const fams = list.map(r => r.pieces.find(p => p.role === 'family' || p.role === 'patronymic')).filter(Boolean)
                .map(p => p.text.toLowerCase().replace(/(sk|ck)a$/, '$1i').replace(/(ov|ev|in)a$/, '$1'));
            assert.ok(fams.length - new Set(fams).size <= 1, fams.join(', '));
        }
        const places = api.cacheNames({ target: 'place', method: 'cache', kind: 'street', roots: ['norman', 'celtic'], rootMix: 'merge' }, 20, [], rnd);
        mesnil += places.filter(r => /^Mesnil/.test(r.name)).length;
        for (const r of places) {
            const e = r.frags.map(f => f.en || '').join(' ');
            assert.ok(!(/\b(great|big)\b/.test(e) && /\b(small|little)\b/.test(e)), r.name);
        }
    }
    // 95: Mesnil… as the first part about three times in 20 at most, on average (was five).
    assert.ok(mesnil / 6 <= 3.5, String(mesnil / 6));
});

const STREET_WORDS = /^(rue|ruelle|venelle|chemin|de|d'|heol|stryd|sráid|bóthar)$/;

test('v0.2.31: Archive — first parts and endings spread out together, family-name endings too', () => {
    const { api } = load();
    const rnd = seeded(2030);
    let anyMax = 0, famMax = 0;
    for (let k = 0; k < 6; k++) {
        // 99: one word (as first part or ending) about three times in 20 at most (Pont…, …lieu).
        const places = api.cacheNames({ target: 'place', method: 'cache', kind: 'street', roots: ['norman', 'celtic'], rootMix: 'merge' }, 20, [], rnd);
        const w = {};
        // v0.2.45: the street word itself (Rue, Heol, de) comes back on purpose; the words around it spread out.
        for (const r of places) for (const f of r.frags) { const t = f.t.toLowerCase().replace(/^-|-$/g, ''); if (STREET_WORDS.test(t)) continue; w[t] = (w[t] || 0) + 1; }
        anyMax += Math.max(...Object.values(w));
        // 100: scholar family names don't pile up one ending (-castrensis three times).
        const people = api.cacheNames({ target: 'person', method: 'cache', roots: ['latin'], ckinds: ['scholar'], gender: 'masculine', parts: ['given', 'family'] }, 20, [], rnd);
        const f = {};
        for (const r of people) { const p = r.pieces.find(x => x.role === 'family'); if (p.frags.length >= 3) { const t = p.frags[p.frags.length - 2].t; f[t] = (f[t] || 0) + 1; } }
        famMax += Math.max(0, ...Object.values(f));
    }
    assert.ok(anyMax / 6 <= 3.5, `any part ${anyMax / 6}`);
    assert.ok(famMax / 6 <= 3.2, `family ending ${famMax / 6}`);
});

test('v0.2.32: Latin scholars keep -or trade words half the time (Pictor and Pictorius), no Malbane', () => {
    const { api } = load();
    const rnd = seeded(2030);
    const seen = { m: { or: 0, orius: 0 }, f: { or: 0, orius: 0 } };
    for (let i = 0; i < 2000; i++) {
        const g = i % 2 ? 'f' : 'm';
        const f = api.scholarFamily('latin', g, rnd);
        if (/orius$/.test(f.text)) seen[g].orius++;
        else if (/or$/.test(f.text)) seen[g].or++;
    }
    assert.ok(seen.m.or > 0 && seen.m.orius > 0, JSON.stringify(seen));
    assert.ok(seen.m.or < seen.m.orius * 2 && seen.m.orius < seen.m.or * 2, JSON.stringify(seen));
    // A woman never takes a bare Latin trade word as her family name.
    assert.equal(seen.f.or, 0);
    // "bad" counts as an adjective, so Mal + bane (bad + white) doesn't join.
    assert.ok(api.twoAdjectives({ t: 'Mal', en: 'bad' }, { t: 'bane', en: 'white' }));
});

test('v0.2.33: qu always takes a vowel after it (no Aqudunum, Aqus, Aquwulf)', () => {
    const { api } = load();
    assert.ok(!api.sayable('Aqudunum'));
    assert.ok(!api.sayable('Aqus'));
    assert.ok(!api.sayable('Aquwulf'));
    assert.ok(api.sayable('Aquila'));
    assert.ok(api.sayable('Quercensis'));
    const rnd = seeded(2030);
    for (const roots of [['latin'], ['latin', 'oldenglish'], ['latin', 'celtic']]) {
        for (const target of ['person', 'place']) {
            for (let k = 0; k < 10; k++) {
                const list = api.cacheNames({ target, method: 'cache', roots, rootMix: roots.length > 1 ? 'merge' : 'split', ckinds: ['common', 'scholar'], parts: ['given', 'family'] }, 20, [], rnd);
                for (const r of list) assert.ok(!/qu(?![aeio])/i.test(r.name), r.name);
            }
        }
    }
});

test('v0.2.34 Norman given names: no French word + Germanic ending, smooth joins, no stray words', () => {
    const { api } = load();
    const N = api.CACHE.norman;
    assert.ok(!N.head.some(f => f.t === 'Grand'));
    const rnd = seeded(2030);
    const seen = { fr: 0, ge: 0 };
    for (const gender of ['masculine', 'feminine']) {
        for (let i = 0; i < 20; i++) {
            for (const x of api.cacheNames({ target: 'person', method: 'cache', roots: ['norman'], ckinds: ['common'], parts: ['given'], gender }, 20, [], rnd)) {
                const [h, t] = x.pieces ? x.pieces[0].frags : x.frags;
                seen[N.frenchWords.has(h.t) ? 'fr' : 'ge']++;
                assert.ok(!(N.frenchWords.has(h.t) && N.germanEnds.has(t.t)), x.name);
                assert.ok(!(/[aeiouy]$/i.test(h.t) && /^[aeiouy]/i.test(t.t)), x.name);
                assert.ok(((h.t.match(/[^aeiouy]+$/i) || [''])[0] + (t.t.match(/^[^aeiouy]+/i) || [''])[0]).length < 3, x.name);
                assert.ok(!N.notNames.has(x.name.toLowerCase()), x.name);
            }
        }
    }
    // Both kinds still come out: French pet forms (Clairette) and Germanic names (Thibaud).
    assert.ok(seen.fr > 20 && seen.ge > 20, JSON.stringify(seen));
});

test('v0.2.35 Celtic names keep to one language: Welsh, Gaelic or Gaulish', () => {
    const { api } = load();
    const C = api.CACHE.celtic;
    const langs = x => {
        const s = new Set();
        for (const p of x.pieces || [{ frags: x.frags, text: x.name }]) {
            for (const f of p.frags || []) { const b = C.branchOf[f.t]; if (b) s.add(b === 'X' ? 'W' : b); }
            if (/^(ap|ab|ferch) /.test(p.text)) s.add('W');
            if (/^(Mac|O')/.test(p.text)) s.add('G');
        }
        return s;
    };
    assert.ok(!C.fem.some(f => f.t === 'finn'));
    const rnd = seeded(2030);
    let ap = 0, mac = 0;
    for (const kind of ['common', 'noble', 'religious', 'scholar']) {
        for (const gender of ['masculine', 'feminine']) {
            for (let i = 0; i < 6; i++) {
                for (const x of api.cacheNames({ target: 'person', method: 'cache', roots: ['celtic'], ckinds: [kind], parts: ['given', 'middle', 'family'], gender }, 20, [], rnd)) {
                    assert.ok(langs(x).size <= 1, x.name);
                    const g = x.pieces.find(p => p.role === 'given');
                    if (gender === 'feminine') assert.ok(g.frags[0].t !== 'Fer', x.name);
                    // Gaulish endings only after a head every branch shares.
                    if (C.branchOf[g.frags[1]?.t] === 'X') assert.ok(!C.branchOf[g.frags[0].t], x.name);
                    if (x.pieces.some(p => /^(ap|ab) /.test(p.text))) { ap++; assert.equal(gender, 'masculine', x.name); }
                    if (x.pieces.some(p => /^ferch /.test(p.text))) assert.equal(gender, 'feminine', x.name);
                    if (x.pieces.some(p => /^(Mac|O')/.test(p.text))) mac++;
                }
            }
        }
    }
    assert.ok(ap > 10 && mac > 10, `${ap} ${mac}`);
    for (const kind of ['any', 'forest', 'water', 'town']) {
        for (let i = 0; i < 10; i++) {
            for (const p of api.cacheNames({ target: 'place', method: 'cache', roots: ['celtic'], kind }, 20, [], rnd)) {
                assert.ok(langs(p).size <= 1, p.name);
                if (p.frags[0].en === 'church of') assert.match(p.name, /^(Kil|Llan)[a-z]+$/);
            }
        }
    }
    // A swapped part keeps the language of the rest.
    for (let i = 0; i < 60; i++) {
        const [x] = api.cacheNames({ target: 'person', method: 'cache', roots: ['celtic'], ckinds: ['common'], parts: ['given', 'middle', 'family'] }, 1, [], rnd);
        for (let k = 0; k < x.pieces.length; k++) {
            const np = api.cachePiece(x, k, { target: 'person', method: 'cache', roots: ['celtic'] }, [], rnd);
            if (np) assert.ok(langs({ pieces: x.pieces.map((p, j) => (j === k ? np : p)) }).size <= 1, `${x.name} → ${np.text}`);
        }
    }
});

test('v0.2.36: spellings, plain words and English-looking Merge endings', () => {
    const { api } = load();
    // accents count as plain letters when checking a name can be said
    assert.ok(api.sayable('Grünfeld') && api.sayable('Mühlbach') && api.sayable('Chesnepré'));
    const people = (root, g, n) => {
        const out = [];
        for (let b = 0; b < n; b++) out.push(...api.cacheNames({ target: 'person', method: 'cache', roots: [root], ckinds: ['common'], gender: g, parts: ['given'] }, 20, [], seeded(2030 + b)));
        return out;
    };
    const places = (roots, mix, n) => {
        const out = [];
        for (let b = 0; b < n; b++) out.push(...api.cacheNames({ target: 'place', method: 'cache', roots, rootMix: mix }, 20, [], seeded(2030 + b)));
        return out;
    };
    const latin = [...people('latin', 'masculine', 15), ...people('latin', 'feminine', 15)];
    assert.ok(!latin.some(n => /^(Dominus|Domina|Sanctus|Sancta|Solus|Sola|Vitulus|Vitula|Aqua|Terra|Lupa)$/.test(n.name)));
    const slavic = [...people('slavic', 'feminine', 15)];
    assert.ok(!slavic.some(n => /^(Ostra|Bola|Luta|Dobra)$/.test(n.name)));
    assert.ok(!people('oldenglish', 'masculine', 10).some(n => /^Bert/.test(n.name)));
    const norman = places(['norman'], 'split', 15);
    assert.ok(!norman.some(n => /Riv(?!e|a)|Foret|eay|pre\b/.test(n.name)));
    for (const other of ['norman', 'oldenglish']) {
        const merged = places([other, 'celtic'], 'merge', 15);
        for (const n of merged) {
            const [h, t] = n.frags.filter(f => f.r);
            if (h && t && h.r !== 'celtic' && t.r === 'celtic') assert.ok(!/^(boy|more|bane|lea|roe|coole)$/.test(t.t), n.name);
        }
    }
});

test('v0.2.37: given-only names spread their endings (-ianus/-iana as one); asked letters win', () => {
    const { api } = load();
    for (let b = 0; b < 10; b++) {
        const list = api.cacheNames({ target: 'person', method: 'cache', roots: ['latin'], ckinds: ['common'], parts: ['given'] }, 20, [], seeded(2030 + b));
        const count = {};
        for (const n of list) { const k = n.frags.slice(1).map(f => f.t).join('').replace(/(us|um|a)$/, ''); count[k] = (count[k] || 0) + 1; }
        assert.ok(Math.max(...Object.values(count)) <= 3, JSON.stringify(count));
        assert.ok(!list.some(n => n.name === 'Maxilla'));
    }
    const must = api.cacheNames({ target: 'person', method: 'cache', roots: ['oldenglish'], parts: ['given', 'family'], mustContain: 'win' }, 10, [], seeded(2030));
    assert.ok(must.filter(n => /win/i.test(n.name)).length >= 9);
    const slavic = api.cacheNames({ target: 'person', method: 'cache', roots: ['slavic'], ckinds: ['common'], gender: 'feminine', parts: ['given'] }, 20, [], seeded(2030));
    assert.ok(!slavic.some(n => /^(Velika|Dala|Voja)$/.test(n.name)));
});

test('v0.2.38: Norse, Norman and German woods, hills and forts have more endings; ch keeps the h', () => {
    const { api } = load();
    for (const [root, kind] of [['norse', 'forest'], ['norman', 'forest'], ['norman', 'mountain'], ['germanic', 'forest'], ['germanic', 'mountain'], ['germanic', 'fort']]) {
        for (let b = 0; b < 8; b++) {
            const list = api.cacheNames({ target: 'place', method: 'cache', roots: [root], kind }, 20, [], seeded(2030 + b));
            const R = api.CACHE[root], count = {};
            for (const n of list) {
                const t = [...n.frags].reverse().find(f => R.placeTail.some(x => x.t === f.t));
                if (t) count[t.t] = (count[t.t] || 0) + 1;
            }
            assert.ok(Math.max(0, ...Object.values(count)) <= 4, `${root} ${kind} ${JSON.stringify(count)}`);
        }
    }
    const german = [];
    for (let b = 0; b < 20; b++) german.push(...api.cacheNames({ target: 'place', method: 'cache', roots: ['germanic'], kind: 'forest' }, 20, [], seeded(2030 + b)));
    assert.ok(!german.some(n => /ch(?!h)(agen|olz|orst|ardt|alde)/.test(n.name)), german.filter(n => /ch(agen|olz|orst|ardt|alde)/.test(n.name)).map(n => n.name).join());
    assert.ok(german.some(n => /chh/.test(n.name)));
});

test('v0.2.39: no plain German words as places; no Norwegian word before an English-north ending', () => {
    const { api } = load();
    const all = [];
    for (let b = 0; b < 40; b++) {
        for (const kind of ['any', 'mountain', 'water', 'forest']) {
            all.push(...api.cacheNames({ target: 'place', method: 'cache', roots: ['germanic'], kind }, 20, [], seeded(2030 + b)));
            all.push(...api.cacheNames({ target: 'place', method: 'cache', roots: ['norse'], kind }, 20, [], seeded(2030 + b)));
        }
    }
    assert.ok(!all.some(n => /^(Eisberg|Steinschlag|Waldhorn)$/.test(n.name)));
    const dane = all.filter(n => /^(Ytre|Lille|Indre|Store) /.test(n.name) && api.CACHE.norse.danelaw.has(n.frags[n.frags.length - 1].t));
    assert.equal(dane.length, 0, dane.map(n => n.name).join());
    assert.ok(all.some(n => /^(Ytre|Lille|Indre|Store) /.test(n.name)));
});

test('v0.2.40: Greek and Slavic places have more endings', () => {
    const { api } = load();
    for (const [root, kind, most] of [['greek', 'water', 5], ['greek', 'forest', 5], ['greek', 'mountain', 5], ['greek', 'sea', 4], ['greek', 'town', 5], ['greek', 'fort', 4],
        ['slavic', 'water', 4], ['slavic', 'mountain', 4], ['slavic', 'sea', 4], ['slavic', 'fort', 4]]) {
        for (let b = 0; b < 8; b++) {
            const list = api.cacheNames({ target: 'place', method: 'cache', roots: [root], kind }, 20, [], seeded(2030 + b));
            const R = api.CACHE[root], count = {};
            for (const n of list) {
                const t = [...n.frags].reverse().find(f => R.placeTail.some(x => x.t === f.t || x.t === f.t.replace(/^e/, 'o')));
                if (t) count[t.t] = (count[t.t] || 0) + 1;
            }
            assert.ok(Math.max(0, ...Object.values(count)) <= most, `${root} ${kind} ${JSON.stringify(count)}`);
        }
    }
    assert.ok(api.CACHE.slavic.placeTail.some(f => f.t === 'more' && f.cats.includes('coast')));
});

test('v0.2.41: the version in the code matches manifest.json and shows in the review text', () => {
    const fs = require('fs'), path = require('path');
    const src = fs.readFileSync(path.join(__dirname, '..', 'index.js'), 'utf8');
    const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));
    const m = src.match(/const TBD_VERSION = '([^']+)'/);
    assert.ok(m);
    assert.equal(m[1], manifest.version);
    const { api } = load();
    assert.ok(api.reviewText().startsWith(`TBD names for review (v${manifest.version})`));
});

test('v0.2.42: a sea place always has a sea part, and never ends in a lake or stream', () => {
    const { api } = load();
    for (const root of api.CACHE_ROOTS) {
        for (let b = 0; b < 6; b++) {
            const list = api.cacheNames({ target: 'place', method: 'cache', roots: [root], kind: 'sea' }, 20, [], seeded(2030 + b));
            for (const n of list) {
                const fr = n.frags || [];
                assert.ok(fr.some(f => f.cats && f.cats.includes('coast')), `${root}: ${n.name} has no sea part`);
                const R = api.CACHE[root];
                const tail = [...fr].reverse().find(f => R.placeTail.some(t => t.t === f.t));
                if (tail && tail.cats) assert.ok(tail.cats.includes('coast') || !tail.cats.includes('water'), `${root}: ${n.name} ends in ${tail.t}`);
                assert.ok(!/ am See$|-upon-Avon$/.test(n.name), `${root}: ${n.name}`);
                assert.ok(!/c(h(ou|avre|aven)$)/i.test(n.name) || /ch(h)/i.test(n.name), `${root}: ${n.name} reads as ch`);
            }
        }
    }
    assert.ok(api.CACHE.germanic.notPlaces.has('goldfisch'));
});

test('v0.2.43: Latin places come as two words too, with the adjective agreeing', () => {
    const { api } = load();
    const R = api.CACHE.latin;
    const ends = { m: 'us', f: 'a', n: 'um', fp: 'ae', np: 'a' };
    let two = 0, total = 0;
    for (const kind of ['', 'water', 'forest', 'mountain', 'sea', 'town', 'fort']) {
        for (let b = 0; b < 4; b++) {
            for (const n of api.cacheNames({ target: 'place', method: 'cache', roots: ['latin'], kind }, 20, [], seeded(2030 + b))) {
                total++;
                const noun = n.frags.find(f => R.placeWords.some(w => w.t === f.t));
                if (!noun || !/ /.test(n.name)) continue;
                two++;
                const other = n.frags.find(f => f !== noun);
                if (other.use) assert.ok(other.t.endsWith(ends[R.wordGender[noun.t]]), `agreement: ${n.name}`);
                else assert.match(other.t, /i$/, `a man's name in the genitive: ${n.name}`);
                assert.ok(!api.sameSound(noun.t, other.t), `same sound: ${n.name}`);
            }
        }
    }
    assert.ok(two > total * 0.3 && two < total * 0.8, `two-word share ${two}/${total}`);
    for (const w of R.placeWords) assert.ok(R.wordGender[w.t], `gender for ${w.t}`);
    // Not in family names or Merge places.
    for (const n of api.cacheNames({ target: 'person', method: 'cache', roots: ['latin'], ckinds: ['scholar', 'noble'], parts: ['given', 'family'] }, 40, [], seeded(2030))) {
        for (const p of n.pieces.filter(p => p.role === 'family')) assert.ok(!R.placeWords.some(w => p.text.startsWith(w.t + ' ')), `family: ${p.text}`);
    }
    for (const n of api.cacheNames({ target: 'place', method: 'cache', roots: ['latin', 'greek'], rootMix: 'merge' }, 40, [], seeded(2030))) {
        assert.ok(!n.frags.some(f => R.placeWords.some(w => w.t === f.t) && / /.test(n.name) && !/ (Magna|Parva|Superior|Inferior)$/.test(n.name)), `merge: ${n.name}`);
    }
});

test('v0.2.44: Latin -etum only after a tree or plant, and Magna / Parva agree', () => {
    const { api } = load();
    const plant = /\b(oak|beech|pine|ash tree|birch|elm|linden|fir|laurel|olive|alder|hazel|cypress|wine|vine|flower|apple|yew|willow|thorn|broom|reed|rush)\b/;
    const words = api.CACHE.latin.placeWords.map(f => f.t);
    for (const roots of [['latin'], ['latin', 'greek'], ['slavic', 'latin']]) {
        for (const kind of ['', 'forest']) {
            for (let b = 0; b < 4; b++) {
                for (const n of api.cacheNames({ target: 'place', method: 'cache', roots, rootMix: roots.length > 1 ? 'merge' : 'split', kind }, 20, [], seeded(2030 + b))) {
                    const i = n.frags.findIndex(f => f.t === 'etum');
                    if (i > 0) assert.match(n.frags[i - 1].en, plant, `${n.name}`);
                    const m = n.name.match(/^(\S+) (Magn|Parv)(a|um|us)$/);
                    if (m && !words.includes(m[1])) assert.equal(m[3], /um$/.test(m[1]) ? 'um' : /us$/.test(m[1]) ? 'us' : 'a', n.name);
                }
            }
        }
    }
});

test('v0.2.45: street boards name streets each root\'s way; street words stay out of other names', () => {
    const { api } = load();
    const rnd = seeded(2030);
    const STREETY = /(^|\s)(Rue|Ruelle|Venelle|Chemin|Grande?-\w+|Street|Lane|Row|ulica|Hodos|Agyia|Stoa|Stryd|Heol|Sráid|Bóthar|Via|Clivus|Semita|Vicus|Straße)(\s|$)|(gasse|straße|weg|markt|graben|steig|tor|gate|gata|veg|stig|smug|brygge)$/;
    for (const roots of [['latin'], ['oldenglish'], ['norman'], ['germanic'], ['celtic'], ['norse'], ['greek'], ['slavic'], ['norman', 'celtic'], ['greek', 'slavic']]) {
        let streets = 0, total = 0;
        for (let b = 0; b < 5; b++) {
            const list = api.cacheNames({ target: 'place', method: 'cache', kind: 'street', roots, rootMix: 'merge' }, 20, [], rnd);
            for (const n of list) { total++; if (STREETY.test(n.name)) streets++; assert.ok(n.frags.every(f => f.ko !== undefined), n.name); }
        }
        assert.ok(streets / total >= 0.45, `${roots}: ${streets}/${total}`);
    }
    // Street-only words never reach other places, family names or "of" places.
    const ONLY = /(gasse|straße|steig|graben|gata|smug|brygge|stig)$|\b(Via|Clivus|Semita|Rue|ulica|Stryd|Heol|Hodos)\b|Bäcker|Schmied|Gerber|Mickle|Smed|Torg/;
    for (const root of ['germanic', 'norse', 'latin', 'norman', 'slavic']) {
        for (const kind of ['any', 'town', 'forest', 'fort']) {
            for (const n of api.cacheNames({ target: 'place', method: 'cache', kind, roots: [root] }, 20, [], rnd)) assert.ok(!ONLY.test(n.name), `${kind}: ${n.name}`);
        }
        // (People only by street endings and words: Gerbert is a real given name.)
        const ENDS = /(gasse|straße|steig|graben|gata|smug|brygge|stig)\b|\b(Via|Clivus|Semita|Rue|ulica|Stryd|Heol|Hodos)\b/;
        for (const n of api.cacheNames({ target: 'person', method: 'cache', roots: [root], ckinds: ['common', 'noble', 'religious', 'scholar'], parts: ['given', 'family'] }, 40, [], rnd)) assert.ok(!ENDS.test(n.name), n.name);
    }
    // Grande-Rue / Via Aurelia shapes, and more Norman town heads.
    assert.ok(api.CACHE.norman.placeHead.filter(f => f.cats && f.cats.includes('town')).length >= 8);
    assert.ok(api.CACHE.latin.placeWords.some(f => f.t === 'Via'));
});

test('v0.2.46: a Slavic "road to" street only for a town with a Slavic ending (no Chernototska ulica)', () => {
    const { api } = load();
    const rnd = seeded(2030);
    let ska = 0;
    for (const roots of [['slavic', 'norman'], ['greek', 'slavic'], ['norman', 'celtic', 'slavic']]) {
        for (let b = 0; b < 10; b++) {
            for (const n of api.cacheNames({ target: 'place', method: 'cache', kind: 'street', roots, rootMix: 'merge' }, 20, [], rnd)) {
                if (!n.frags.some(f => f.t === 'ska ulica')) continue;
                ska++;
                const end = n.frags[n.frags.length - 2];
                assert.ok(!end.r || end.r === 'slavic', n.name);
            }
        }
    }
    assert.ok(ska > 0);
});

test('v0.2.47: fewer "Rue de" in a Merge, more Vicus than Clivus, no Beaovo', () => {
    const { api } = load();
    const rnd = seeded(2030);
    let rue = 0;
    for (let b = 0; b < 10; b++) {
        for (const n of api.cacheNames({ target: 'place', method: 'cache', kind: 'street', roots: ['norman', 'slavic'], rootMix: 'merge' }, 20, [], rnd)) {
            if (/^Rue (de |d')(?!la )/.test(n.name)) rue++;
            const h = n.frags.find(f => /(au|eu)$/i.test(f.t));
            assert.ok(!h || n.name.includes(h.t), n.name);
        }
    }
    assert.ok(rue / 10 <= 4, `Rue de ${rue / 10} a list`);
    const seen = { Vicus: 0, Clivus: 0 };
    for (let i = 0; i < 400; i++) {
        const p = api.cachePlace('latin', ['town'], rnd);
        const t = api.cachePlace('latin', Object.assign(['town'], { street: true }), rnd);
        for (const w of Object.keys(seen)) if (new RegExp(`\\b${w}\\b`).test(t.text)) seen[w]++;
        assert.ok(!/\b(Via|Clivus|Semita)\b/.test(p.text), p.text);
    }
    assert.ok(seen.Vicus > seen.Clivus, JSON.stringify(seen));
});

test('v0.2.48: Latin streets: no Via + genitive, street words spread, Sacer', () => {
    const { api } = load();
    let worst = 0, gen = 0, sacr = 0;
    for (let b = 0; b < 30; b++) {
        const list = api.cacheNames({ target: 'place', method: 'cache', roots: ['latin'], rootMix: 'split', kind: 'street' }, 20, [], seeded(2030 + b));
        const count = {};
        for (const n of list) {
            const [a, c] = n.name.split(' ');
            for (const w of ['Via', 'Vicus', 'Semita', 'Clivus']) if (a === w || c === w) count[w] = (count[w] || 0) + 1;
            if (a === 'Via' && c && /i$/.test(c)) gen++;
            if (/Sacrus/.test(n.name)) sacr++;
        }
        worst = Math.max(worst, ...Object.values(count));
    }
    assert.equal(gen, 0, 'a via takes no genitive');
    assert.equal(sacr, 0, 'Sacer, not Sacrus');
    assert.ok(worst <= 6, `one street word at most 6 times in 20 (got ${worst})`);
});

test('v0.2.49: one list never gives a place both with and without its add-on word', () => {
    const { api } = load();
    for (const root of ['norse', 'norman', 'germanic', 'oldenglish']) {
        for (let b = 0; b < 15; b++) {
            const list = api.cacheNames({ target: 'place', method: 'cache', roots: [root], rootMix: 'split', kind: 'any' }, 20, [], seeded(2030 + b));
            const cores = list.map(n => {
                const a = n.frags.find(f => f.addon);
                return (a ? n.name.replace(a.t, '') : n.name).trim().toLowerCase();
            });
            assert.equal(new Set(cores).size, cores.length, `${root}: ${list.map(n => n.name).join(', ')}`);
        }
    }
});

test('v0.2.50: no man/woman pair of one family, Slavic -ka, short -ski, word names, place parts spread', () => {
    const { api } = load();
    const key = p => (p.frags && p.frags.length === 1 ? p.frags[0].t : p.text).toLowerCase()
        .replace(/^(ap|ab|ferch) /, '').replace(/(son|dottir)$/, '')
        .replace(/(sk|ck)a$/, '$1i').replace(/(ov|ev|in)a$/, '$1').replace(/(ius|ia)$/, 'i');
    for (const root of ['latin', 'slavic', 'celtic', 'norse', 'greek']) {
        for (let b = 0; b < 15; b++) {
            const list = api.cacheNames({ target: 'person', method: 'cache', roots: [root], ckinds: ['common'], parts: ['given', 'family'] }, 20, [], seeded(2030 + b));
            const fams = list.map(n => n.pieces.find(p => p.role === 'family' || p.role === 'patronymic')).filter(Boolean).map(key);
            assert.equal(new Set(fams).size, fams.length, `${root}: ${list.map(n => n.name).join(', ')}`);
            for (const n of list) {
                const g = n.pieces.find(p => p.role === 'given');
                assert.ok(!/[aeiouy]ka$/i.test(g.text) || g.frags[1].t !== 'ka', g.text);
                assert.ok(!/^(hardier|benana|lutka)$/i.test(g.text), g.text);
                const f = n.pieces.find(p => p.role === 'family');
                if (root === 'slavic' && f && /(sk|ck)[iay]$/.test(f.text) && f.frags.length > 1) assert.ok(f.text.length <= 13, f.text);
            }
            if (root === 'greek') {
                const parts = new Map();
                for (const n of list) for (const p of n.pieces) if ((p.frags || []).length === 2 && /^of /.test(p.text))
                    for (const fr of p.frags) { const s = fr.t.toLowerCase().replace(/[aeiouy]+$/, ''); parts.set(s, (parts.get(s) || 0) + 1); }
                assert.ok(Math.max(0, ...parts.values()) <= 3, [...parts].join(' '));
            }
        }
    }
});

test('v0.2.51 Roster: pasted lists, picking as is, joining, varying, import', async () => {
    const { api } = load();
    // Paste: one per line, "name | note" or a tab, # skipped, repeats and JSON bits dropped.
    const p = api.parseRosterText('# a heading\nAubert\n  Gautier  |  13th c. roll \nIsabeau\tfrom a sheet\naubert\n\n[{"x\nAmaury');
    assert.deepEqual([...p.items.map(it => it.n)], ['Aubert', 'Gautier', 'Isabeau', 'Amaury']);
    assert.equal(p.items[1].note, '13th c. roll');
    assert.equal(p.items[2].note, 'from a sheet');
    assert.equal(p.dupes, 1);
    assert.equal(p.bad, 1);
    assert.equal(api.rosterText({ items: p.items }).split('\n')[1], 'Gautier | 13th c. roll');

    const given = { id: 'g', title: 'Given', target: 'person', kind: 'given', items: api.parseRosterText('Aubert\nGautier\nIsabeau\nAmaury\nHersende\nOsbern').items };
    const family = { id: 'f', title: 'Family', target: 'person', kind: 'family', items: api.parseRosterText('Varenne\nMarchand | a trade\nDelacroix\nBeaumont').items };
    const towns = { id: 't', title: 'Towns', target: 'place', kind: 'given', items: api.parseRosterText('Harfleur\nValmont\nBarfleur').items };
    const settings = { rosters: [given, family, towns], form: { target: 'person', method: 'roster', rosterIds: ['g', 'f', 't'] } };
    const env = load({ extensionSettings: { tbd_names: settings } });
    const R = env.api;
    const form = { target: 'person', method: 'roster', rosterIds: ['g', 'f', 't'], rosterUse: 'asis' };
    assert.ok(R.isRoster(form) && R.notAi(form) && !R.isCache(form));
    assert.ok(!R.isRoster({ ...form, target: 'shop' }));
    // Only lists for this target count (a place list never names a person).
    assert.deepEqual([...R.rosterLists(form).map(l => l.id)], ['g', 'f']);
    assert.equal(R.rosterNeed(form), '');
    assert.equal(R.rosterNeed({ ...form, rosterIds: [] }), 'pick');
    assert.equal(R.rosterNeed({ ...form, target: 'place', rosterIds: [] }), 'pick');
    const env2 = load({ extensionSettings: { tbd_names: { rosters: [towns] } } });
    assert.equal(env2.api.rosterNeed(form), 'none');

    // Given-only + family-only lists are joined; never the same name twice; the user's avoid list holds.
    const list = R.rosterPick(form, 10, ['Gautier'], R.rosterLists(form), seeded(2030));
    assert.equal(list.length, 10);
    assert.equal(new Set(list.map(n => n.name)).size, 10);
    for (const n of list) {
        assert.match(n.name, /^\S+ \S+$/);
        assert.ok(!n.name.startsWith('Gautier'), n.name);
        assert.ok(n.roster && !n.cache);
        assert.deepEqual([...n.lists], ['Given', 'Family']);
    }
    assert.ok(list.some(n => n.note === 'a trade'));
    // Parts spread out: with 4 family names, none comes a third time in 8 joined names.
    const fams = R.rosterPick(form, 8, [], R.rosterLists(form), seeded(77)).map(n => n.name.split(' ')[1]);
    assert.ok(Math.max(...['Varenne', 'Marchand', 'Delacroix', 'Beaumont'].map(f => fams.filter(x => x === f).length)) <= 2, fams.join(' '));
    // A list on its own gives its own names; letters asked for come first.
    const one = R.rosterPick({ ...form, mustContain: 'ers' }, 2, [], [given], seeded(11));
    assert.equal(one[0].name, 'Hersende');
    // Runs out instead of repeating.
    assert.equal(R.rosterPick({ target: 'place' }, 9, [], [towns], seeded(3)).length, 3);

    // Vary: the prompt carries the names only; an answer that is the same, banned or another listed name is refused.
    const msgs = R.buildVaryMessages([{ name: 'Aubert Varenne' }], form, { lang: 'ko', reading: true });
    assert.match(msgs[1].content, /1\. "Aubert Varenne"/);
    assert.match(msgs[1].content, /same number of words/);
    assert.match(msgs[1].content, /"read"/);
    const src = { name: 'Aubert Varenne', roster: true, lists: ['Given', 'Family'], note: 'memo' };
    const banned = new Set(['gautier varenne']);
    assert.equal(R.applyVary(src, { name: 'Aubert Varenne' }, form, banned), null);
    assert.equal(R.applyVary(src, { name: 'Gautier Varenne' }, form, banned), null);
    assert.equal(R.applyVary(src, { name: 'Aubrecht' }, form, banned), null);
    const v = R.applyVary(src, { name: 'Aubrecht Varenne', note: 'firmer end', read: 'AU-brecht' }, form, banned);
    assert.equal(v.name, 'Aubrecht Varenne');
    assert.equal(v.orig, 'Aubert Varenne');
    assert.ok(v.varied && v.roster);
    assert.equal(v.note, 'firmer end');

    // v0.2.52: swapping in another listed name is not a new name; the part asked for has to change.
    const listed = new Set(['fontaine', 'marchand']);
    assert.equal(R.applyVary(src, { name: 'Aubert Fontaine' }, form, listed), null);
    assert.equal(R.applyVary(src, { name: 'Marchand Varenne' }, form, listed), null);
    assert.ok(R.applyVary(src, { name: 'Aubert Fontenay' }, form, listed));
    assert.equal(R.applyVary({ ...src, change: 'given' }, { name: 'Aubert Vareuil' }, form, listed), null);
    assert.ok(R.applyVary({ ...src, change: 'given' }, { name: 'Aubrin Varenne' }, form, listed));
    assert.equal(R.applyVary({ ...src, change: 'both' }, { name: 'Aubrin Varenne' }, form, listed), null);
    const both = R.applyVary({ ...src, change: 'both' }, { name: 'Aubrin Vareuil' }, form, listed);
    assert.ok(both && both.change === undefined);
    // Full names take turns (given / family / both); a single name gets no part.
    const plan = R.varyPlan([{ name: 'A B' }, { name: 'C D' }, { name: 'E F' }, { name: 'G' }], form, seeded(5));
    assert.deepEqual(new Set(plan.slice(0, 3).map(n => n.change)).size, 3);
    assert.equal(plan[3].change, undefined);
    // v0.2.74: place names take turns between changing the start and the ending.
    const pp = R.varyPlan([{ name: 'Old Harbor' }, { name: 'Westwick' }, { name: 'Saltby' }, { name: 'Harfleur' }], { target: 'place' }, seeded(5));
    assert.deepEqual(pp.map(n => n.change).join(','), pp[0].change === 'start' ? 'start,end,start,end' : 'end,start,end,start');
    const ppm = R.buildVaryMessages(pp, { target: 'place' }, {})[1].content;
    assert.match(ppm, /Each place name below says which part to change\./);
    assert.match(ppm, /"Harfleur" — change its (first part, keep its ending|ending for another ending that language uses in place names, keep its first part)/);
    assert.doesNotMatch(ppm, /Each full name/);
    const pv = R.applyVary(pp[1], { name: 'Westholm' }, { target: 'place' }, new Set());
    assert.ok(pv && pv.name === 'Westholm' && pv.change === undefined);
    // Person plans keep their old order (same rnd use).
    const again = R.varyPlan([{ name: 'A B' }, { name: 'C D' }, { name: 'E F' }, { name: 'G' }], form, seeded(5));
    assert.deepEqual(again.map(n => n.change || ''), plan.map(n => n.change || ''));
    const pm = R.buildVaryMessages(plan, form, {})[1].content;
    assert.match(pm, /1\. "A B" — change (the given name|the family name|both)/);
    assert.match(pm, /4\. "G"\n/);
    // v0.2.53: a given name changes only a little (Foulques → Firmin was a swap, not a variant).
    const pg = R.buildVaryMessages([{ name: 'A B', change: 'given' }, { name: 'C D', change: 'both' }], form, {})[1].content;
    assert.match(pg, /1\. "A B" — change the given name \(the first word\) a little, keeping its first sound or its ending/);
    assert.match(pg, /2\. "C D" — change both .*given name only a little/);
    assert.match(pg, /sound related to the original/);

    // Kept in Found with where it came from; the review text says so too.
    const e = R.foundEntry(v);
    assert.ok(e.roster && e.varied);
    assert.deepEqual([...e.lists], ['Given', 'Family']);
    assert.equal(e.orig, 'Aubert Varenne');
    const review = R.reviewText([{ ...list[0], form }]);
    assert.match(review, /Made with: Roster \(as is\)/);
    assert.match(review, /Lists: Given \[given\], Family \[family\]/);
    assert.match(review, /\{ROSTER\}/);
    assert.match(review, /from list: Given \+ Family/);

    // Import: a Roster file adds its lists; plain text becomes one list named after the file; other files are refused.
    const st = { rosters: [], form: {} };
    const r1 = R.rosterImport(R.rosterExportText({ rosters: [given, towns] }), 'x.json', st);
    assert.deepEqual({ ...r1 }, { lists: 2, names: 9, cut: false, full: false });
    assert.equal(st.rosters[1].target, 'place');
    const r2 = R.rosterImport('Ashby\nKirkby, an old note\n', 'Old_towns.csv', st, 'place');
    assert.equal(r2.lists, 1);
    assert.equal(st.rosters[2].title, 'Old towns');
    assert.equal(st.rosters[2].items[1].note, 'an old note');
    assert.equal(R.rosterImport(JSON.stringify({ type: 'found', items: [] }), 'f.json', st), null);
    // The cap across all lists holds.
    const big = { rosters: [{ id: 'b', title: 'Big', target: 'person', kind: 'full', items: Array.from({ length: R.ROSTER_MAX - 1 }, (_, i) => ({ n: `N${i}` })) }] };
    const r3 = R.rosterImport('Ana\nBo\nCy', 'more.txt', big);
    assert.equal(r3.names, 1);
    assert.ok(r3.cut);
    // A broken saved list is cleaned on load.
    const env3 = load({ extensionSettings: { tbd_names: { rosters: [{ title: 'x', items: ['A', { n: 'B', note: 'n' }, 5] }, 'junk'] } } });
    const s3 = env3.api.settings ? env3.api.settings() : null;
    if (s3) assert.equal(s3.rosters.length, 1);
});

test('v0.2.54: real places (AI only) have their own choice', () => {
    const { api } = load({ lang: 'ko' });
    api.settings();
    const place = { target: 'place', vibe: 'medieval', kind: 'any', length: 'any', method: 'ai' };
    // Default and the people's choice leave place prompts as they were.
    assert.equal(api.realMode(place), 'invented');
    assert.equal(api.realMode({ ...place, realNames: 'only' }), 'invented');
    assert.deepEqual([...api.realRule(place)], []);
    // Archive / Roster places stay invented.
    assert.equal(api.realMode({ ...place, placeReal: 'only', method: 'cache' }), 'invented');
    assert.equal(api.realMode({ ...place, placeReal: 'only', method: 'roster' }), 'invented');
    // A person's form ignores placeReal.
    assert.equal(api.realMode({ target: 'person', placeReal: 'only' }), 'invented');

    const only = { ...place, placeReal: 'only' };
    const user = api.buildMessages(only, api.rollSeeds(4, only, seeded(5)))[1].content;
    assert.match(user, /^Give 4 names for a place/);
    assert.match(user, /Use real place names that exist or existed/);
    assert.match(user, /"real": false/);
    assert.ok(!/bare everyday word|Old-world places/.test(user), 'no rules that fight real places');
    assert.ok(!/not place names that already exist/.test(api.buildMessages({ ...only, aiRoots: ['norse'] }, api.rollSeeds(3, { ...only, aiRoots: ['norse'] }, seeded(5)))[1].content), 'roots line drops "new" for real places');
    // Vibe hints, and Lovecraftian real places drop the alien-places line.
    const cosmic = api.buildMessages({ ...place, vibe: 'cosmic', placeReal: 'near' }, api.rollSeeds(3, { ...place, vibe: 'cosmic', placeReal: 'near' }, seeded(5)))[1].content;
    assert.match(cosmic, /New England coastal or marsh towns/);
    assert.ok(!/ancient alien places/.test(cosmic));
    assert.ok(api.rollSeeds(10, only, seeded(3)).every(s => !s.shape && !s.ending && !s.spark));

    // Answer, field, fold and review line.
    const [n] = api.parseNames('[{"name": "Whitby", "note": "x", "real": true}]');
    assert.equal(n.real, true);
    const html = api.formHtml(only);
    assert.ok(html.includes('id="tbd_placereal"') && !html.includes('id="tbd_realnames"'));
    assert.match(html, /실제 지명/);
    assert.ok(!api.formHtml({ target: 'person', parts: ['given'], extras: [] }).includes('id="tbd_placereal"'));
    assert.match(api.moreFoldHtml(only), /실제 지명만/);
    assert.match(api.reviewFormLine(only), /Real places: only/);
    assert.match(api.tagsHtml({ name: 'Whitby', real: true, form: only }), /실제로 있는 지명/);
});

test('v0.2.55: "real … only" sends Merge as Split and says so', () => {
    const { api } = load({ lang: 'ko' });
    api.settings();
    const place = { target: 'place', vibe: 'medieval', kind: 'any', length: 'any', method: 'ai', aiRoots: ['latin', 'norse'], aiRootMix: 'merge', placeReal: 'only' };
    assert.equal(api.mergeBlocked(place), true);
    assert.equal(api.aiMerge(place), false);
    // Same prompt as Split.
    const split = { ...place, aiRootMix: 'split' };
    assert.equal(api.buildMessages(place, api.rollSeeds(5, place, seeded(4)))[1].content,
        api.buildMessages(split, api.rollSeeds(5, split, seeded(4)))[1].content);
    // Only "only" with Merge and two roots.
    for (const f of [{ placeReal: 'near' }, { placeReal: 'mix' }, { aiRootMix: 'split' }, { aiRoots: ['latin'] }, { method: 'cache' }]) assert.equal(api.mergeBlocked({ ...place, ...f }), false, JSON.stringify(f));
    const person = { target: 'person', parts: ['given'], extras: [], aiRoots: ['greek', 'slavic'], aiRootMix: 'merge', realNames: 'only', method: 'ai' };
    assert.equal(api.mergeBlocked(person), true);
    assert.equal(api.mergeBlocked({ ...person, realNames: 'near' }), false);
    // Note, dimmed chip, fold and review line.
    const html = api.aiRootsHtml(place);
    assert.match(html, /id="tbd_mix_note">지금은 Split로 뽑아요: &quot;실제 지명만&quot;/);
    assert.match(html, /class="tbd-chip tbd-mix-off" data-chip="airootmix" data-v="merge"/);
    assert.match(api.aiRootsHtml(person), /&quot;실제 이름만&quot;/);
    assert.match(api.aiRootsHtml({ ...place, placeReal: 'near' }), /id="tbd_mix_note" hidden>/);
    assert.ok(!/tbd-mix-off/.test(api.aiRootsHtml({ ...place, placeReal: 'near' })));
    assert.match(api.moreFoldHtml(place), /라틴, 북유럽 \(Merge → Split\)/);
    assert.match(api.reviewFormLine(place), /\(Merge → Split now\)/);
});

test('v0.2.57: real places with any length get no syllable seed', () => {
    const { api } = load();
    const base = { target: 'place', vibe: 'medieval', kind: 'any', length: 'any', method: 'ai' };
    for (const placeReal of ['near', 'mix', 'only']) {
        const seeds = api.rollSeeds(40, { ...base, placeReal }, seeded(3));
        assert.ok(seeds.every(s => s.syllables === undefined && s.start), placeReal);
        const user = api.buildMessages({ ...base, placeReal }, seeds)[1].content;
        assert.ok(!/syllable/.test(user), placeReal);
    }
    // A picked length still gives one; invented places are as before.
    assert.ok(api.rollSeeds(40, { ...base, placeReal: 'near', length: 'short' }, seeded(3)).some(s => s.syllables === 1));
    assert.ok(api.rollSeeds(40, base, seeded(3)).some(s => s.syllables === 1));
});

test('v0.2.58: Korean names in the Archive', () => {
    const { api } = load({ lang: 'ko' });
    // Data: every hanja has six fields, a known place and gender, and Hangul sound.
    for (const c of api.KO_GIVEN) {
        assert.ok(c.t && c.rd && c.en && c.ko, c.t);
        assert.ok(['1', '2', 'b'].includes(c.pos) && ['m', 'f', 'c'].includes(c.g), c.t);
        assert.match(c.rd, /^[가-힣]$/);
    }
    assert.ok(api.KO_FAMILY.every(f => f.z && /^[가-힣]{1,2}$/.test(f.h) && f.z.length === f.h.length && /^[A-Z][a-z]+$/.test(f.r) && f.n > 0));
    // Romanization: syllables kept as written, joined by a hyphen.
    assert.equal(api.koRoman('서윤'), 'Seo-yun');
    assert.equal(api.koRoman('도현'), 'Do-hyeon');
    assert.equal(api.koRoman('하은'), 'Ha-eun');
    assert.equal(api.koRoman('채율'), 'Chae-yul');
    assert.ok(api.ARCHIVE_ROOTS.includes('korean') && !api.CACHE_ROOTS.includes('korean'));
    const byT = new Map(api.KO_GIVEN.map(c => [c.t, c]));
    for (const g of ['masculine', 'feminine']) {
        for (const s of [1, 2, 3, 4]) {
            const list = api.cacheNames({ target: 'person', method: 'cache', roots: ['korean'], ckinds: ['common'], parts: ['given', 'family'], gender: g }, 20, [], seeded(s));
            assert.equal(list.length, 20);
            const syl = new Map();
            for (const n of list) {
                const k = n.kor;
                assert.equal(n.name, k.hangul);
                assert.ok([3, 4].includes(k.hangul.length), k.hangul);
                assert.equal(k.hanja.length, k.hangul.length);
                assert.equal(k.roman, `${k.famR} ${api.koRoman(k.givenH)}`);
                const [a, b] = [...k.givenZ].map(t => byT.get(t));
                // v0.2.61: the given name comes from the list of names in use; each hanja has its sound.
                const item = api.KO_NAMES.find(x => x.h === k.givenH);
                const other = g === 'masculine' ? 'f' : 'm';
                assert.ok(item && item.g !== other, `${k.hangul} ${g}`);
                assert.ok(a && b && a.rd + b.rd === k.givenH && k.famH.slice(-1) !== a.rd, k.hanja);
                assert.ok(!api.KO_NOT_NAMES.has(k.givenH), k.givenH);
                assert.equal(n.pieces[0].role, 'family');
                assert.equal(n.pieces[1].text, k.givenH);
                for (const c of k.givenH) syl.set(c, (syl.get(c) || 0) + 1);
            }
            assert.ok(Math.max(...syl.values()) <= 3, 'one syllable spread out');
        }
    }
    // Given name alone; English screen shows the romanization first.
    const only = api.koreanOne({ target: 'person', parts: ['given'], gender: 'feminine' }, seeded(5));
    assert.ok(!only.pieces && only.frags.length === 2 && only.kor.givenH === only.name);
    const en = load({ lang: 'en' }).api.koreanOne({ target: 'person', parts: ['given', 'family'], fixedFamily: 'park' }, seeded(5));
    assert.match(en.name, /^Park [A-Z][a-z]+-[a-z]+$/);
    assert.ok(en.pieces[0].fixed);
    assert.match(api.koAltHtml(en), /朴/);
    // Merge with Korean runs as Split; no Korean places (another root makes them, or a 400).
    const mix = { target: 'person', method: 'cache', roots: ['latin', 'korean'], rootMix: 'merge', ckinds: ['common'], parts: ['given', 'family'] };
    assert.equal(api.cacheMerge(mix), false);
    assert.equal(api.koMergeOff(mix), true);
    const both = api.cacheNames(mix, 10, [], seeded(2));
    assert.ok(both.some(n => n.kor) && both.some(n => !n.kor && !n.mix));
    // v0.2.63: Korean places exist now, so Korean alone is enough for a place.
    assert.equal(api.cacheNeed({ target: 'place', method: 'cache', roots: ['korean'] }), '');
    // One part swapped: a new family name keeps the given name, and the three spellings follow.
    const src = api.cacheNames({ target: 'person', method: 'cache', roots: ['korean'], parts: ['given', 'family'] }, 1, [], seeded(8))[0];
    const next = api.cachePiece(src, 0, src.form || {}, [], seeded(9));
    assert.ok(next && next._kor && next._kor.givenH === src.kor.givenH && next._kor.famH !== src.kor.famH);
    // Sound feel works on Hangul.
    assert.ok(api.koSoundScore('예린', 'bright') > api.koSoundScore('도훈', 'bright'));
    assert.ok(api.soundScore('예린', 'soft') > 0);
    // Wiki check looks up the Hangul on the Korean Wikipedia; review text shows all three.
    assert.deepEqual([...api.checkTargets(src, 'en')].map(t => `${t.wiki}:${t.text}`), [`ko:${src.kor.hangul}`]);
    assert.match(api.reviewText([{ ...src, form: { target: 'person', method: 'cache', roots: ['korean'] } }]), new RegExp(`${src.kor.hangul} · ${src.kor.hanja} · ${src.kor.roman}`));
    // Found keeps the three spellings.
    assert.equal(api.foundEntry({ ...src, target: 'person' }).kor.hanja, src.kor.hanja);
});

test('v0.2.59: more Korean family names and hanja; rare family names are marked', () => {
    const { api } = load({ lang: 'ko' });
    assert.ok(api.KO_FAMILY.length >= 100 && api.KO_GIVEN.length >= 180);
    assert.equal(new Set(api.KO_GIVEN.map(c => c.t)).size, api.KO_GIVEN.length);
    assert.equal(new Set(api.KO_FAMILY.map(f => f.z)).size, api.KO_FAMILY.length);
    const rare = api.KO_FAMILY.filter(f => f.rare);
    assert.ok(rare.length > 10 && rare.every(f => f.n < 10000) && api.KO_FAMILY.filter(f => !f.rare).every(f => f.n >= 10000));
    assert.ok(['남궁', '제갈', '선우', '황보', '독고'].every(h => api.KO_FAMILY.some(f => f.h === h)));
    // Every family is picked about equally, and a rare one carries its mark through to the screen, review and Found.
    const seen = new Map();
    let marked = null;
    for (let b = 0; b < 60; b++) {
        for (const n of api.cacheNames({ target: 'person', method: 'cache', roots: ['korean'], parts: ['given', 'family'], koFamRatio: 'even' }, 20, [], seeded(500 + b))) {
            seen.set(n.kor.famH, (seen.get(n.kor.famH) || 0) + 1);
            if (n.kor.rare && !marked) marked = n;
            const f = api.KO_FAMILY.find(x => x.z === n.kor.famZ);
            assert.equal(!!n.kor.rare, f.rare);
            assert.ok(!api.KO_NOT_NAMES.has(n.kor.givenH), n.kor.givenH);
        }
    }
    assert.ok(seen.size > 90);
    assert.ok(marked);
    assert.match(api.tagsHtml(marked), /희귀 성/);
    assert.match(api.reviewText([{ ...marked, form: { target: 'person', method: 'cache', roots: ['korean'] } }]), /rare family name/);
    assert.equal(api.foundEntry({ ...marked, target: 'person' }).kor.rare, true);
    // Two-syllable family names romanize as one word.
    const dk = api.koreanOne({ target: 'person', parts: ['given', 'family'], fixedFamily: '제갈' }, seeded(3));
    assert.match(dk.kor.roman, /^Jegal [A-Z][a-z]+-[a-z]+$/);
    assert.equal(dk.kor.hangul.length, 4);
});

test('v0.2.60: native Korean given names, chosen with their own chips', () => {
    const { api } = load({ lang: 'ko' });
    assert.ok(api.KO_PURE.length >= 70);
    assert.equal(new Set(api.KO_PURE.map(p => p.h)).size, api.KO_PURE.length);
    assert.ok(api.KO_PURE.every(p => /^[가-힣]{1,3}$/.test(p.h) && ['m', 'f', 'c'].includes(p.g) && p.en && p.ko));
    const base = { target: 'person', method: 'cache', roots: ['korean'], parts: ['given', 'family'] };
    // Hanja only is still the default and makes the same names as before.
    assert.deepEqual([...api.pickedKoKinds({})], ['hanja']);
    const a = api.cacheNames(base, 20, [], seeded(11)).map(n => n.name);
    const b = api.cacheNames({ ...base, koKinds: ['hanja'] }, 20, [], seeded(11)).map(n => n.name);
    assert.deepEqual([...a], [...b]);
    assert.ok(api.cacheNames(base, 20, [], seeded(11)).every(n => !n.kor.pure && n.kor.hanja));
    // Native only: Hangul and Latin letters, no hanja, the right gender, no clash with the family name.
    for (const g of ['masculine', 'feminine']) {
        for (let k = 0; k < 10; k++) {
            for (const n of api.cacheNames({ ...base, koKinds: ['pure'], gender: g }, 20, [], seeded(300 + k))) {
                const p = api.KO_PURE.find(x => x.h === n.kor.pure);
                assert.ok(p, n.name);
                assert.ok(p.g === 'c' || p.g === g[0], n.name);
                assert.equal(n.kor.hanja, undefined);
                assert.equal(n.kor.hangul, n.kor.famH + p.h);
                assert.notEqual(n.kor.famH.slice(-1), p.h[0]);
                assert.ok(!['소나무', '피바다'].includes(n.kor.hangul));
                assert.equal(n.pieces[1].branch, 'pure');
            }
        }
    }
    // Both on: about half and half.
    let pure = 0;
    for (let k = 0; k < 10; k++) pure += api.cacheNames({ ...base, koKinds: ['hanja', 'pure'] }, 20, [], seeded(700 + k)).filter(n => n.kor.pure).length;
    assert.ok(pure > 60 && pure < 140, String(pure));
    // 🔄 on the given name keeps it native; the alt line, Found and review work without hanja.
    const n = api.cacheNames({ ...base, koKinds: ['pure'] }, 1, [], seeded(5))[0];
    const next = api.cachePiece(n, 1, { ...base, koKinds: ['pure'] }, [], seeded(6));
    assert.ok(next._kor.pure && next._kor.pure !== n.kor.pure);
    assert.match(api.koAltHtml(n), new RegExp(n.kor.roman));
    assert.equal(api.foundEntry({ ...n, target: 'person' }).kor.roman, n.kor.roman);
    const rv = api.reviewText([{ ...n, form: { ...base, koKinds: ['pure'] } }]);
    assert.match(rv, /Korean names: Native Korean names/);
    assert.match(rv, /native Korean/);
    assert.ok(rv.includes(`${n.kor.hangul} · ${n.kor.roman}`));
    // The chips show only with Korean on; all off asks for one.
    assert.match(api.cacheChipsHtml({ ...base, koKinds: ['hanja'] }), /id="tbd_kokinds">/);
    assert.match(api.cacheChipsHtml({ ...base, roots: ['latin'] }), /id="tbd_kokinds" hidden/);
    assert.equal(api.cacheNeed({ ...base, koKinds: [] }), 'koKinds');
    assert.equal(api.cacheNeed({ ...base, roots: ['latin'], koKinds: [] }), '');
});

test('v0.2.61: Korean given names from names in use; family name ratio can be picked', () => {
    const { api } = load({ lang: 'ko' });
    assert.ok(api.KO_NAMES.length >= 150);
    assert.equal(new Set(api.KO_NAMES.map(n => n.h)).size, api.KO_NAMES.length);
    // Every sound in the list has a hanja, and no name is an everyday word.
    for (const n of api.KO_NAMES) {
        assert.ok(/^[가-힣]{2}$/.test(n.h) && ['m', 'f', 'c'].includes(n.g), n.h);
        assert.ok([...n.h].every(c => api.KO_GIVEN.some(x => x.rd === c)), n.h);
        assert.ok(!api.KO_NOT_NAMES.has(n.h), n.h);
    }
    assert.ok(!api.KO_NAMES.some(n => ['예우', '주수', '온람', '효순'].includes(n.h)));
    assert.equal(api.koFamRatio({}), 'mid');
    // Common family names (top 10) and rare ones under each ratio.
    const top = new Set(['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임']);
    const share = ratio => {
        let t = 0, r = 0, all = 0;
        for (let b = 0; b < 20; b++) {
            for (const n of api.cacheNames({ target: 'person', method: 'cache', roots: ['korean'], parts: ['given', 'family'], koFamRatio: ratio }, 20, [], seeded(900 + b))) {
                all++; if (top.has(n.kor.famH)) t++; if (n.kor.rare) r++;
            }
        }
        return [t / all, r / all];
    };
    const [rt, rr] = share('real'), [mt, mr] = share('mid'), [et, er] = share('even');
    assert.ok(rt > 0.45 && rr < 0.02, `real ${rt} ${rr}`);
    assert.ok(mt > 0.2 && mt < 0.5 && mr < 0.1, `mid ${mt} ${mr}`);
    assert.ok(et < 0.2 && er > 0.15, `even ${et} ${er}`);
    // 🔄 on the family name keeps the ratio; the chips show with the family part only.
    assert.match(api.cacheChipsHtml({ target: 'person', method: 'cache', roots: ['korean'], parts: ['given', 'family'] }), /id="tbd_kofam">/);
    assert.match(api.cacheChipsHtml({ target: 'person', method: 'cache', roots: ['korean'], parts: ['given'] }), /id="tbd_kofam" hidden/);
    assert.match(api.reviewText([{ ...api.cacheNames({ target: 'person', method: 'cache', roots: ['korean'], parts: ['given', 'family'] }, 1, [], seeded(4))[0], form: { target: 'person', method: 'cache', roots: ['korean'], parts: ['given', 'family'], koFamRatio: 'real' } }]), /family names: Like real life/);
});

test('v0.2.62: native Korean names that sound feminine are not given to men', () => {
    const { api } = load();
    const fem = '아라 단비 나래 새봄 다솜 슬기 늘봄 여울 윤슬 샛별 미리내'.split(' ');
    for (const h of fem) assert.equal(api.KO_PURE.find(p => p.h === h).g, 'f', h);
    const form = { target: 'person', method: 'cache', roots: ['korean'], koKinds: ['pure'], parts: ['given', 'family'], gender: 'masculine' };
    for (let b = 0; b < 10; b++) {
        for (const n of api.cacheNames(form, 20, [], seeded(2030 + b))) assert.ok(!fem.includes(n.kor.pure), n.name);
    }
});

test('v0.2.63: Korean places from hanja, ending by kind, Latin letters with sound changes', () => {
    const { api } = load({ lang: 'ko' });
    // Romanization as on road signs: sound changes inside, none across the hyphen before 리/동/읍.
    assert.equal(api.koRomanPlace('한라산'), 'Hallasan');
    assert.equal(api.koRomanPlace('백운산'), 'Baegunsan');
    assert.equal(api.koRomanPlace('백룡원'), 'Baengnyongwon');
    assert.equal(api.koRomanPlace('삼운로'), 'Samullo');
    assert.equal(api.koRomanPlace('월곶'), 'Wolgot');
    assert.equal(api.koRomanPlace('북송리', 1), 'Buksong-ri');
    assert.equal(api.koRomanPlace('수읍', 0), 'Su-eup');
    assert.equal(api.koRomanPlace('은석리', 1), 'Eunseok-ri');
    const ends = kind => new Set(api.KO_PLACE_END.filter(e => e.kinds.includes(kind)).map(e => e.t));
    for (const kind of ['mountain', 'water', 'sea', 'town', 'building', 'fort', 'ruins']) {
        for (let b = 0; b < 5; b++) {
            const list = api.cacheNames({ target: 'place', method: 'cache', roots: ['korean'], koPlaceEra: 'old', kind }, 20, [], seeded(2030 + b));
            assert.equal(list.length, 20, kind);
            for (const n of list) {
                assert.ok(n.kor && n.kor.place && n.root === 'korean', n.name);
                assert.equal(n.name, n.kor.hangul);
                assert.ok(/^[가-힣]{2,5}$/.test(n.kor.hangul) && /^[A-Z][a-z-]+$/.test(n.kor.roman), n.kor.roman);
                assert.ok(ends(kind).has(n.frags[n.frags.length - 1].t), `${kind}: ${n.name}`);
                assert.equal(n.frags.map(f => f.t).join(''), n.kor.hanja);
                assert.notEqual(Math.floor((n.kor.hangul.charCodeAt(0) - 0xAC00) / 588), 5, n.name); // never starts with ㄹ
                const H = n.kor.hangul, inEnd = H.length - n.frags[n.frags.length - 1].rd.length;
                for (let k = 0; k < H.length - 1 && k < Math.max(inEnd, 1); k++) assert.ok(!api.KO_PLACE_NOT.has(H.slice(k, k + 2)), n.name);
            }
            assert.equal(new Set(list.map(n => n.name)).size, 20);
        }
    }
    // English screen: the Latin letters, and 리/동/읍 after a hyphen.
    const en = load({ lang: 'en' }).api;
    const town = en.cacheNames({ target: 'place', method: 'cache', roots: ['korean'], koPlaceEra: 'old', kind: 'town' }, 20, [], seeded(5));
    assert.ok(town.every(n => n.name === n.kor.roman));
    assert.ok(town.some(n => /-(ri|dong|eup)$/.test(n.name)));
    // Korean with another root (Split): both kinds of place in one list.
    const both = api.cacheNames({ target: 'place', method: 'cache', roots: ['korean', 'latin'], koPlaceEra: 'old', kind: 'town' }, 20, [], seeded(4));
    assert.ok(both.some(n => n.kor) && both.some(n => !n.kor));
});

test('v0.2.65: Korean streets as road names today (-ro, -daero, -gil), ruins with abandoned places', () => {
    const { api } = load({ lang: 'ko' });
    assert.equal(api.koRomanPlace('만송로', 1), 'Mansong-ro');
    assert.equal(api.koRomanPlace('평화대로', 1), 'Pyeonghwa-daero');
    assert.equal(api.koRomanPlace('운로', 0), 'Un-ro');
    assert.ok(!api.KO_PLACE_END.some(e => e.t === '街'));
    let words = 0, all = 0;
    for (let b = 0; b < 5; b++) {
        const list = api.cacheNames({ target: 'place', method: 'cache', roots: ['korean'], koPlaceEra: 'old', kind: 'street' }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        for (const n of list) {
            all++;
            assert.ok(/^(로|대로|길)$/.test(n.frags[n.frags.length - 1].rd), n.name);
            assert.ok(/-(ro|daero|gil)$/.test(n.kor.roman), n.kor.roman);
            assert.ok(n.kor.stem.length >= 2, n.name); // no 양로, 일길
            assert.equal(n.frags.map(f => f.t).join(''), n.kor.hanja);
            if (n.frags.length === 2) words++;
        }
    }
    assert.ok(words > 20 && words < 80, String(words));
    const ruins = api.cacheNames({ target: 'place', method: 'cache', roots: ['korean'], koPlaceEra: 'old', kind: 'ruins' }, 20, [], seeded(7));
    assert.ok(ruins.some(n => /폐(촌|성|광)$/.test(n.name)) && ruins.some(n => /(사지|성지)$/.test(n.name)));
    assert.ok(ruins.filter(n => /폐/.test(n.name)).every(n => n.kor.stem.length === 2), 'no 노폐성');
});

test('v0.2.66: native Korean place names (밤골, 솔내), chip kept apart from names, hanja for kinds they don\'t fit', () => {
    const { api } = load({ lang: 'ko' });
    assert.equal(api.koNInsert('학', '여울'), '학녀울');
    assert.equal(api.koNInsert('새', '여울'), '새여울');
    assert.equal(api.koRomanPlace(api.koNInsert('밤', '여울')), 'Bamnyeoul');
    assert.equal(api.koRomanPlace('솔내'), 'Sollae');
    assert.equal(api.koRomanPlace('윗말'), 'Winmal');
    assert.equal(api.koRomanPlace('솔길', 0), 'Sol-gil');
    const base = { target: 'place', method: 'cache', roots: ['korean'], koPlaceEra: 'old' };
    // Default (no chip saved): hanja only, as before.
    assert.ok(api.cacheNames({ ...base, kind: 'town' }, 20, [], seeded(2030)).every(n => n.kor.hanja && !n.kor.native));
    assert.deepEqual([...api.pickedKoPlaceKinds({})], ['hanja']);
    assert.equal(api.cacheNeed({ ...base, koPlaceKinds: [] }), 'koPlaceKinds');
    assert.equal(api.cacheNeed({ ...base, koPlaceKinds: ['pure'] }), '');
    const ends = kind => new Set(api.KO_PURE_END.filter(e => e.kinds.includes(kind)).map(e => e.h));
    for (const kind of ['mountain', 'water', 'sea', 'town', 'forest', 'park', 'street', 'transit', 'ruins']) {
        for (let b = 0; b < 3; b++) {
            const list = api.cacheNames({ ...base, kind, koPlaceKinds: ['pure'] }, 20, [], seeded(2030 + b));
            assert.equal(list.length, 20, kind);
            assert.equal(new Set(list.map(n => n.name)).size, 20, kind);
            for (const n of list) {
                assert.ok(n.kor.native && !n.kor.hanja && n.branch === 'pure', n.name);
                assert.ok(ends(kind).has(n.frags[1].t), `${kind}: ${n.name}`);
                assert.equal(n.frags.map(f => f.t).join(''), n.kor.hangul);
                assert.ok(!api.KO_PURE_PLACE_NOT.has(n.kor.hangul), n.name);
                assert.ok(/^[A-Z][a-z-]+$/.test(n.kor.roman), n.kor.roman);
                if (kind === 'street' && n.frags[1].t === '길') assert.ok(/-gil$/.test(n.kor.roman), n.kor.roman);
            }
        }
    }
    // Kinds a native name doesn't fit stay hanja.
    for (const kind of api.KO_PURE_NOT_KINDS) assert.ok(api.cacheNames({ ...base, kind, koPlaceKinds: ['pure'] }, 10, [], seeded(9)).every(n => n.kor.hanja), kind);
    const both = api.cacheNames({ ...base, kind: 'town', koPlaceKinds: ['hanja', 'pure'] }, 20, [], seeded(4));
    assert.ok(both.some(n => n.kor.native) && both.some(n => n.kor.hanja));
    // v0.2.67: street boards skip plain words (물길, 큰길, 뒷골목).
    for (let b = 0; b < 5; b++) assert.ok(api.cacheNames({ ...base, kind: 'street', koPlaceKinds: ['pure'] }, 20, [], seeded(40 + b)).every(n => !['물길', '꽃길', '새길', '큰길', '돌길', '앞길', '뒷길', '한길', '뒷골목'].includes(n.name)));
    const one = api.cacheNames({ ...base, kind: 'water', koPlaceKinds: ['pure'] }, 1, [], seeded(3))[0];
    assert.ok(api.fragsHtml(one).includes('순우리말'));
    assert.ok(api.reviewText([{ ...one, form: { ...base, koPlaceKinds: ['pure'] } }]).includes('native Korean'));
    assert.ok(api.reviewText([{ ...one, form: { ...base, koPlaceKinds: ['pure'] } }]).includes('Korean places: Native Korean places'));
});

test('v0.2.68: more 海 on sea boards, 노영 and 앞마당 skipped, no tripled letters in Latin', () => {
    const { api } = load();
    assert.equal(api.KO_PLACE_END.find(e => e.t === '海').w, 3);
    for (const w of ['노영', '사해', '연해', '풍해']) assert.ok(api.KO_PLACE_NOT.has(w), w);
    assert.ok(api.KO_PURE_PLACE_NOT.has('앞마당'));
    // v0.2.69: plural-sounding 들 names.
    for (const w of ['여우들', '까치들', '바람들', '해들']) assert.ok(api.KO_PURE_PLACE_NOT.has(w), w);
    // v0.2.70
    for (const w of ['평양', '일해']) assert.ok(api.KO_PLACE_NOT.has(w), w);
    assert.ok(api.KO_PURE_PLACE_NOT.has('꽃벌'));
    for (const n of api.cacheNames({ target: 'place', method: 'cache', roots: ['korean'], koPlaceEra: 'old', kind: 'park', koPlaceKinds: ['pure'] }, 20, [], seeded(2030))) assert.ok(!api.KO_PURE_PLACE_NOT.has(n.kor.hangul), n.name);
    assert.equal(api.koRomanPlace('숯뜰'), 'Sutteul');
    assert.equal(api.koRomanPlace('아랫뜸'), 'Araetteum');
    assert.equal(api.koRomanPlace('곰뜰'), 'Gomtteul');
    const base = { target: 'place', method: 'cache', roots: ['korean'], koPlaceEra: 'old', kind: 'sea' };
    let sea = 0, all = 0;
    for (let b = 0; b < 5; b++) {
        for (const n of api.cacheNames(base, 20, [], seeded(2030 + b))) {
            all++;
            if (n.kor.hanja.endsWith('海')) sea++;
            assert.ok(!/([a-z])\1\1/i.test(n.kor.roman), n.kor.roman);
        }
    }
    assert.ok(sea >= 10, `海 ${sea}/${all}`);
});

test('v0.2.71: Three Kingdoms era names (삼국풍) — old family names and endings, famous names left out, Today unchanged', () => {
    const { api } = load({ lang: 'ko' });
    const base = { target: 'person', method: 'cache', roots: ['korean'], ckinds: ['common'], parts: ['given', 'family'] };
    // Today (or no value) is exactly the names from before.
    for (const g of ['masculine', 'feminine']) {
        const a = api.cacheNames({ ...base, gender: g }, 20, [], seeded(2030)).map(n => n.name).join();
        const b = api.cacheNames({ ...base, gender: g, koEra: 'now' }, 20, [], seeded(2030)).map(n => n.name).join();
        assert.equal(a, b);
    }
    assert.equal(api.koEra({}), 'now');
    assert.equal(api.koEra({ koEra: 'x' }), 'now');
    const fams = new Set(api.KO_SAM_FAMILY.map(f => f.h));
    const syl = new Set(api.KO_SAM_GIVEN.map(c => c.t));
    let three = 0, all = 0;
    for (const g of ['masculine', 'feminine']) {
        for (let b = 0; b < 5; b++) {
            const list = api.cacheNames({ ...base, gender: g, koEra: 'sam', koKinds: ['hanja', 'pure'] }, 20, [], seeded(2030 + b));
            assert.equal(list.length, 20);
            for (const n of list) {
                all++;
                const h = n.kor.givenH;
                if (h.length === 3) three++;
                assert.equal(n.kor.era, 'sam');
                assert.ok(fams.has(n.kor.famH), n.name);
                assert.ok(!n.kor.pure, n.name);
                assert.ok(n.kor.chars.every(t => syl.has(t)), n.name);
                assert.ok(h.length === 2 || (h.length === 3 && n.kor.famH.length === 1), n.name);
                for (let i = 0; i + 2 <= h.length; i++) assert.ok(!api.KO_SAM_NOT.has(h.slice(i, i + 2)), n.name);
                assert.ok(![...h].some(ch => n.kor.famH.includes(ch)), n.name);
                // Written whole in Latin letters, as history books do.
                assert.ok(!n.kor.givenR.includes('-'), n.kor.roman);
                const gp = n.pieces.find(p => p.role === 'given');
                assert.equal(gp.branch, 'sam');
                const lasts = api.KO_SAM_GIVEN.filter(c => c.pos === '2' && c.t === gp.frags[gp.frags.length - 1].t);
                assert.ok(lasts.some(c => c.g === 'c' || c.g === (g === 'masculine' ? 'm' : 'f')), n.name);
            }
        }
    }
    assert.ok(three > 0 && three < all * 0.4, `three ${three}/${all}`);
    // v0.2.72: one list doesn't repeat a Three Kingdoms family name (22 of them, picked evenly).
    for (let b = 0; b < 5; b++) {
        const fams20 = api.cacheNames({ ...base, gender: 'any', koEra: 'sam' }, 20, [], seeded(2030 + b)).map(n => n.kor.famH);
        assert.equal(new Set(fams20).size, 20, fams20.join(' '));
    }
    for (const w of ['문덕', '유신', '온달', '계백', '보지', '거지', '두부']) assert.ok(api.KO_SAM_NOT.has(w) || api.KO_NOT_NAMES.has(w), w);
    assert.equal(api.samRoman('을지'), 'Eulji');
    // Given name only: the parts and the label stay.
    const one = api.cacheNames({ ...base, parts: ['given'], gender: 'feminine', koEra: 'sam' }, 3, [], seeded(5))[0];
    assert.ok(!one.pieces && one.frags.length >= 2 && one.branch === 'sam');
    assert.ok(api.fragsHtml(one).includes('삼국풍'));
    // Kept family name: either list.
    const kept = api.cacheNames({ ...base, gender: 'masculine', koEra: 'sam', fixedFamily: '을지' }, 5, [], seeded(3));
    assert.ok(kept.every(n => n.kor.famH === '을지'));
    // 🔄 on one part stays in the era.
    const src = api.cacheNames({ ...base, gender: 'masculine', koEra: 'sam' }, 1, [], seeded(8))[0];
    const famNext = api.cachePiece(src, 0, { ...base, koEra: 'sam' }, [], seeded(9));
    assert.ok(famNext && fams.has(famNext._kor.famH) && famNext._kor.era === 'sam');
    const givenNext = api.cachePiece(src, 1, { ...base, koEra: 'sam' }, [], seeded(9));
    assert.ok(givenNext && givenNext._kor.chars.every(t => syl.has(t)));
    // Copy all says so; the chip shows; the family-ratio chips hide in this era.
    assert.match(api.reviewFormLine({ ...base, koEra: 'sam' }), /Korean names: Era: Three Kingdoms/);
    const html = api.cacheChipsHtml({ ...base, koEra: 'sam', koKinds: ['hanja', 'pure'] });
    assert.ok(html.includes('data-chip="koera"'));
    assert.match(html, /id="tbd_kofam" hidden/);
    assert.match(html, /id="tbd_koera_pure">/);
    const now = api.cacheChipsHtml({ ...base });
    assert.match(now, /id="tbd_koera_tip" hidden/);
    assert.doesNotMatch(now, /id="tbd_kofam" hidden/);
});

test('v0.2.73: Goryeo–Joseon era names (고려·조선풍) — today\'s family names, old given names, other eras unchanged', () => {
    const { api } = load({ lang: 'ko' });
    const base = { target: 'person', method: 'cache', roots: ['korean'], ckinds: ['common'], parts: ['given', 'family'] };
    assert.equal(api.koEra({ koEra: 'joseon' }), 'joseon');
    const fams = new Set(api.KO_FAMILY.map(f => f.h));
    for (const g of ['masculine', 'feminine']) {
        const want = g === 'masculine' ? 'm' : 'f';
        for (let b = 0; b < 5; b++) {
            const list = api.cacheNames({ ...base, gender: g, koEra: 'joseon', koKinds: ['hanja', 'pure'] }, 20, [], seeded(2030 + b));
            assert.equal(list.length, 20);
            for (const n of list) {
                const h = n.kor.givenH;
                assert.equal(n.kor.era, 'joseon');
                assert.ok(fams.has(n.kor.famH), n.name);
                assert.ok(!n.kor.pure, n.name);
                assert.equal(h.length, 2, n.name);
                assert.ok(!api.KO_JO_NOT.has(h) && !api.KO_NOT_NAMES.has(h), n.name);
                assert.ok(!n.kor.chars.some(t => n.kor.famZ.includes(t)), n.name);
                assert.notEqual(n.kor.famH.slice(-1), h[0], n.name);
                // Romanized like today's names.
                assert.ok(n.kor.givenR.includes('-'), n.kor.roman);
                const gp = n.pieces.find(p => p.role === 'given');
                assert.equal(gp.branch, 'joseon');
                const [a, z] = gp.frags;
                assert.ok(api.KO_JO_GIVEN.some(c => c.t === a.t && c.rd === a.rd && c.pos !== '2' && (c.g === 'c' || c.g === want)), n.name);
                assert.ok(api.KO_JO_GIVEN.some(c => c.t === z.t && c.rd === z.rd && c.pos !== '1' && (c.g === 'c' || c.g === want)), n.name);
            }
        }
    }
    for (const w of ['춘향', '명월', '윤복', '홍도', '치한', '인분', '계란', '김치']) assert.ok(api.KO_JO_NOT.has(w), w);
    // The family-name ratio still works here.
    let common = 0;
    for (let b = 0; b < 5; b++) common += api.cacheNames({ ...base, gender: 'any', koEra: 'joseon', koFamRatio: 'real' }, 20, [], seeded(2030 + b)).filter(n => ['김', '이', '박'].includes(n.kor.famH)).length;
    assert.ok(common > 30, `common ${common}`);
    // Given name only.
    const one = api.cacheNames({ ...base, parts: ['given'], gender: 'feminine', koEra: 'joseon' }, 3, [], seeded(5))[0];
    assert.ok(!one.pieces && one.frags.length === 2 && one.branch === 'joseon');
    assert.ok(api.fragsHtml(one).includes('고려·조선풍'));
    // 🔄 on one part stays in the era.
    const src = api.cacheNames({ ...base, gender: 'feminine', koEra: 'joseon' }, 1, [], seeded(8))[0];
    const famNext = api.cachePiece(src, 0, { ...base, koEra: 'joseon' }, [], seeded(9));
    assert.ok(famNext && fams.has(famNext._kor.famH) && famNext._kor.era === 'joseon');
    const givenNext = api.cachePiece(src, 1, { ...base, koEra: 'joseon' }, [], seeded(9));
    assert.ok(givenNext && givenNext._kor.era === 'joseon' && givenNext._kor.chars.every(t => api.KO_JO_GIVEN.some(c => c.t === t)));
    // Copy all, chips: the ratio chips show, the native-Korean note shows when native names are on.
    assert.match(api.reviewFormLine({ ...base, koEra: 'joseon' }), /Korean names: Era: Goryeo–Joseon · family names: Balanced/);
    const html = api.cacheChipsHtml({ ...base, koEra: 'joseon', koKinds: ['hanja', 'pure'] });
    assert.ok(html.includes('고려·조선풍'));
    assert.doesNotMatch(html, /id="tbd_kofam" hidden/);
    assert.match(html, /id="tbd_koera_pure">/);
    assert.match(html, /id="tbd_koera_tip">고려·조선풍:/);
    assert.match(html, /id="tbd_kokind_tip" hidden/);
});

test('v0.2.75: Chinese names (Archive) — names in use, Hangul sound, pinyin, family ratio, no places, Merge as Split', () => {
    const { api } = load({ lang: 'ko' });
    const H = api.zhHangulSyllable;
    for (const [p, h] of [['wang', '왕'], ['zi', '쯔'], ['xiao', '샤오'], ['tian', '톈'], ['jian', '젠'], ['xuan', '쉬안'], ['yuan', '위안'], ['jun', '쥔'], ['cui', '추이'], ['zhou', '저우'], ['lü', '뤼'], ['shi', '스'], ['wei', '웨이'], ['ou', '어우'], ['guo', '궈'], ['xiong', '슝']]) {
        assert.equal(H(p), h, p);
    }
    const base = { target: 'person', method: 'cache', roots: ['chinese'], parts: ['given', 'family'], ckinds: ['common'] };
    const names = new Set([...api.ZH_NAMES].map(n => n.z));
    // v0.2.76: about 200 names, no repeats, every character known.
    assert.ok(names.size >= 190 && names.size === api.ZH_NAMES.length, String(names.size));
    assert.ok([...names].every(z => [...z].every(c => api.ZH_CHARS.has(c))));
    for (let b = 0; b < 10; b++) {
        for (const gender of ['masculine', 'feminine']) {
            const list = api.cacheNames({ ...base, gender }, 20, [], seeded(2030 + b));
            assert.equal(list.length, 20);
            for (const n of list) {
                const k = n.kor;
                assert.ok(k.zh && n.root === 'chinese');
                assert.ok(names.has(k.givenZ), k.givenZ);
                // v0.2.76: the family character isn't in the given name (程锦程).
                assert.ok(![...k.famZ].some(c => k.givenZ.includes(c)), k.hanja);
                const rec = [...api.ZH_NAMES].find(x => x.z === k.givenZ);
                assert.ok(rec.g === 'c' || rec.g === (gender === 'masculine' ? 'm' : 'f'));
                assert.equal(n.name, k.hangul);
                assert.equal(k.hanja, k.famZ + k.givenZ);
                assert.match(k.roman, /^[A-ZÜ][a-zü']+ [A-Z][a-zü']+$/);
                assert.ok(!api.ZH_NOT.has(k.hanja));
            }
        }
    }
    // English screen: toneless pinyin, family name first; tones and characters underneath.
    const en = load({ lang: 'en' }).api;
    const e = en.cacheNames(base, 5, [], seeded(9))[0];
    assert.equal(e.name, e.kor.roman);
    assert.match(en.koAltHtml(e), new RegExp(e.kor.hanja));
    assert.match(en.koAltHtml(e), /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/);
    assert.match(en.reviewText([e], base), new RegExp(`${e.kor.hanja} · ${e.kor.tone}`));
    assert.deepEqual([...en.checkTargets(e)].map(t => t.wiki + ':' + t.text), ['en:' + e.kor.roman]);
    const fe = en.foundEntry(e);
    assert.ok(fe.kor && fe.kor.zh && fe.kor.tone === e.kor.tone && fe.root === 'chinese');
    // Given name only.
    const solo = api.cacheNames({ ...base, parts: ['given'] }, 10, [], seeded(5));
    assert.ok(solo.every(n => !n.pieces && n.frags.length && !n.kor.famZ));
    // Family ratio: like real life gives the top five far more often than even.
    const top = r => { let k = 0; for (let b = 0; b < 10; b++) for (const n of api.cacheNames({ ...base, zhFamRatio: r }, 20, [], seeded(400 + b))) if ('王李张刘陈'.includes(n.kor.famZ)) k++; return k; };
    assert.ok(top('real') > 40 && top('even') < 30, `${top('real')} ${top('even')}`);
    assert.equal(api.zhFamRatio({}), 'mid');
    assert.equal(api.zhFamily(seeded(1), '欧阳').z, '欧阳');
    assert.equal(api.zhFamily(seeded(1), 'zhang').z, '张');
    // 🔄 on one part keeps it Chinese.
    const src = api.cacheNames({ ...base, gender: 'feminine' }, 1, [], seeded(3))[0];
    const piece = api.cachePiece(src, 0, { ...base, gender: 'feminine' }, [], seeded(4));
    assert.ok(piece && piece._kor.zh && piece._kor.givenZ === src.kor.givenZ);
    // v0.2.89: places too — alone it needs nothing more; with another root (Split) both come.
    assert.equal(api.cacheNeed({ ...base, target: 'place' }), '');
    const mixed = api.cacheNames({ ...base, target: 'place', roots: ['chinese', 'latin'], kind: 'any' }, 10, [], seeded(6));
    assert.ok(mixed.some(n => n.root === 'latin') && mixed.some(n => n.root === 'chinese'));
    // Merge runs as Split, with a note; the chips show the Chinese family ratio.
    const merge = { ...base, roots: ['chinese', 'latin'], rootMix: 'merge' };
    assert.ok(api.zhMergeOff(merge) && !api.cacheMerge(merge));
    const html = api.cacheChipsHtml(merge);
    assert.match(html, /id="tbd_zh_mix">/);
    assert.match(html, /id="tbd_zhfam">/);
    assert.match(html, /class="tbd-chip tbd-mix-off" data-chip="rootmix" data-v="merge"/);
    assert.match(api.cacheChipsHtml({ ...base, parts: ['given'] }), /id="tbd_zhfam" hidden/);
    assert.match(en.reviewFormLine(base), /Chinese names: family names: Balanced/);
});

test('v0.2.77: Chinese names carry the Korean reading of their characters', () => {
    const { api } = load({ lang: 'ko' });
    const en = load({ lang: 'en' }).api;
    // every character and family name has a reading
    for (const c of api.ZH_CHARS.keys()) assert.ok(api.ZH_KO.has(c), c);
    for (const f of api.ZH_FAMILY) assert.ok(api.ZH_KO.has(f.z), f.z);
    // initial rule on the first syllable only
    assert.equal(api.koDueum('리'), '이'); assert.equal(api.koDueum('려'), '여'); assert.equal(api.koDueum('라'), '나');
    assert.equal(api.koDueum('녕'), '영'); assert.equal(api.koDueum('뢰'), '뇌'); assert.equal(api.koDueum('왕'), '왕');
    assert.equal(api.zhKoWord([...'子涵']), '자함'); assert.equal(api.zhKoWord([...'梦瑶']), '몽요'); assert.equal(api.zhKoWord([...'琳']), '임');
    assert.equal(api.zhKoWord([...'晓琳']), '효림');
    assert.equal(api.ZH_KO.get('叶'), '엽');
    const rnd = seeded(2030);
    for (let i = 0; i < 40; i++) {
        const n = api.chineseOne({ parts: ['given', 'family'], gender: 'any' }, rnd);
        assert.match(n.kor.dok, /^[가-힣]{2,5}$/);
        const famZ = n.kor.famZ;
        const fam = api.ZH_KO.get(famZ);
        assert.equal(n.kor.dok, api.koDueum(fam) + api.zhKoWord(n.kor.chars));
        assert.equal(api.copyName(n), `${n.name}(${n.kor.dok})`);
        const html = api.koAltHtml(n);
        assert.ok(html.includes('tbd-kdok') && html.includes(`data-v="${n.kor.dok}"`));
        const e = api.foundEntry(n);
        assert.equal(e.kor.dok, n.kor.dok);
        assert.equal(api.copyName(e), `${n.name}(${n.kor.dok})`);
    }
    const lee = api.chineseOne({ parts: ['given', 'family'], gender: 'f', fixedFamily: '李' }, seeded(7));
    assert.match(lee.kor.dok, /^이/);
    const oy = api.chineseOne({ parts: ['given', 'family'], gender: 'm', fixedFamily: '欧阳' }, seeded(7));
    assert.match(oy.kor.dok, /^구양/);
    // given only
    const g = api.chineseOne({ parts: ['given'], gender: 'm' }, seeded(9));
    assert.equal(g.kor.dok, api.zhKoWord(g.kor.chars));
    assert.equal(api.copyName(g), `${g.name}(${g.kor.dok})`);
    // English screen: no reading line, plain copy
    const ne = en.chineseOne({ parts: ['given', 'family'], gender: 'any' }, seeded(5));
    assert.ok(!en.koAltHtml(ne).includes('tbd-kdok'));
    assert.equal(en.copyName(ne), ne.name);
    // Korean names and other names copy as they are
    const ko = api.koreanOne({ roots: ['korean'], parts: ['given', 'family'], gender: 'f' }, seeded(3));
    assert.equal(api.copyName(ko), ko.name);
    assert.ok(!api.koAltHtml(ko).includes('tbd-kdok'));
    assert.equal(api.copyName({ name: 'Aldric' }), 'Aldric');
    // review line
    api.setResults([{ ...api.chineseOne({ parts: ['given', 'family'], gender: 'm' }, seeded(11)), form: { target: 'person', method: 'cache', roots: ['chinese'] } }]);
    assert.match(api.reviewText(), /Korean reading [가-힣]+/);
});

test('v0.2.79: Chinese wuxia era names', () => {
    const { api } = load({ lang: 'ko' });
    const base = { target: 'person', method: 'cache', roots: ['chinese'], parts: ['given', 'family'] };
    assert.equal(api.zhEra({}), 'now');
    assert.equal(api.zhEra({ zhEra: 'wuxia' }), 'wuxia');
    assert.equal(api.zhEra({ zhEra: 'odd' }), 'now');
    const fams = new Set(api.ZH_WX_FAMILY.map(f => f.z));
    let one = 0, total = 0, compound = 0;
    for (const gender of ['masculine', 'feminine']) {
        for (let b = 0; b < 10; b++) {
            const list = api.cacheNames({ ...base, gender, zhEra: 'wuxia' }, 20, [], seeded(2030 + b));
            assert.equal(list.length, 20);
            // one list doesn't repeat a family name
            assert.equal(new Set(list.map(n => n.kor.famZ)).size, 20);
            for (const n of list) {
                total++;
                if (n.kor.chars.length === 1) one++;
                if (n.kor.famZ.length === 2) compound++;
                assert.ok(fams.has(n.kor.famZ), n.kor.hanja);
                assert.equal(n.kor.era, 'wuxia');
                // shown by its Korean reading on the Korean screen; copying gives the reading too
                assert.ok(n.kor.dok && n.name === n.kor.dok, n.kor.hanja);
                assert.equal(api.copyName(n), n.kor.dok);
                const whole = api.ZH_WX_NAMES.find(x => x.z === n.kor.chars.join(''));
                assert.ok(whole && (whole.g === 'c' || whole.g === gender[0]), n.kor.hanja);
                const famK = n.pieces[0].text, givenK = n.pieces[1].text;
                assert.equal(famK + givenK, n.kor.dok);
                assert.equal(givenK, n.kor.chars.map(c => api.ZH_KO.get(c)).join(''));
                assert.ok(!api.ZH_WX_NOT.has(n.kor.chars.join('')) && !api.ZH_WX_NOT.has(n.kor.hanja), n.kor.hanja);
                assert.ok(!(givenK.length > 1 && api.ZH_WX_NOT_KO.has(givenK)) && !api.ZH_WX_NOT_KO.has(famK.slice(-1) + givenK[0]) && !api.ZH_WX_NOT_KO.has(n.kor.dok), n.kor.dok);
                assert.ok(![...givenK].some(x => famK.includes(x)), n.kor.dok);
                assert.equal(n.pieces[1].branch, 'wuxia');
            }
        }
    }
    assert.ok(one / total > 0.15 && one / total < 0.5, `one-character ${one}/${total}`);
    // v0.2.80: every name's characters are in the table, no name twice in the list
    assert.equal(new Set(api.ZH_WX_NAMES.map(x => x.z)).size, api.ZH_WX_NAMES.length);
    // v0.2.81: no name in the list reads as a skipped word, alone or after a family name
    for (const x of api.ZH_WX_NAMES) assert.ok(x.z.length === 1 || (!api.ZH_WX_NOT_KO.has(api.zhKoWord([...x.z])) && !api.ZH_WX_NOT_KO.has([...x.z].map(c => api.ZH_KO.get(c)).join(''))), x.z);
    // v0.2.82: 고 + 子 (고자) is skipped, 菀 reads 완
    assert.ok(api.ZH_WX_NOT_KO.has('고자') && api.ZH_KO.get('菀') === '완');
    for (const z of ['承衡', '仲远', '灵珂', '婉棠']) assert.ok(!api.ZH_WX_NAMES.some(x => x.z === z), z);
    assert.ok(api.ZH_WX_NAMES.length >= 200 && api.ZH_WX_NAMES.every(x => [...x.z].every(c => api.ZH_WX_GIVEN.some(y => y.t === c) && api.ZH_KO.has(c))));
    assert.ok(compound / total > 0.25 && compound / total < 0.55, `compound ${compound}/${total}`);
    // after a family name the given name keeps its original sound (초류향), alone it takes the initial rule
    const fam = api.ZH_WX_FAMILY.find(f => f.z === '楚');
    assert.equal(api.wxGiven('f', () => 0.01, fam).length, 1);
    assert.equal(api.wxGiven('f', () => 0.99, fam).length, 2);
    assert.equal(api.wxFamily(seeded(1), '남궁').z, '南宫');
    assert.equal(api.wxFamily(seeded(1), 'murong').z, '慕容');
    assert.equal(api.wxFamily(seeded(1), '영호').z, '令狐');
    assert.equal(api.wxFamily(seeded(1), '王').z, '王');
    const solo = api.cacheNames({ ...base, parts: ['given'], gender: 'feminine', zhEra: 'wuxia' }, 20, [], seeded(7));
    assert.ok(solo.every(n => n.branch === 'wuxia' && n.name === n.kor.dok && !n.pieces));
    // the line under it: characters and pinyin, then the Chinese sound in Hangul
    const n = api.cacheNames({ ...base, gender: 'masculine', zhEra: 'wuxia' }, 1, [], seeded(11))[0];
    const alt = api.koAltHtml(n);
    assert.ok(alt.includes(n.kor.hanja) && alt.includes(n.kor.tone.split("'")[0]) && alt.includes('중국어 소리') && alt.includes(`data-v="${n.kor.hangul}"`));
    assert.ok(!alt.includes('>독음<'));
    // 🔎 also looks the reading up on the Korean Wikipedia
    assert.deepEqual([...api.checkTargets(n, 'ko').map(t => t.wiki)], ['ko', 'en']);
    // 🔄 on a part keeps to wuxia names
    for (const k of [0, 1]) {
        const p = api.cachePiece(n, k, { ...base, zhEra: 'wuxia' }, [], seeded(5 + k));
        assert.ok(p && p._kor.era === 'wuxia' && p._name === p._kor.dok);
        assert.ok(fams.has(p._kor.famZ));
    }
    // the review line says the era; Found keeps it
    api.setResults([{ ...n, form: { ...base, zhEra: 'wuxia', gender: 'masculine' } }]);
    assert.match(api.reviewText(), /Chinese names: Era: Wuxia/);
    assert.equal(api.foundEntry(n).kor.era, 'wuxia');
    // the family-name ratio chips hide for wuxia; the era chips show for Chinese people
    assert.ok(/id="tbd_zhera"(?! hidden)/.test(api.cacheChipsHtml({ ...base, zhEra: 'wuxia' })));
    assert.ok(/id="tbd_zhfam" hidden/.test(api.cacheChipsHtml({ ...base, zhEra: 'wuxia' })));
    assert.ok(/id="tbd_zhfam"(?! hidden)/.test(api.cacheChipsHtml({ ...base })));
    assert.ok(/id="tbd_zhera" hidden/.test(api.cacheChipsHtml({ ...base, roots: ['latin'] })));
    // English screen: pinyin, copy as is
    const en = load({ lang: 'en' }).api;
    const e = en.cacheNames({ ...base, gender: 'feminine', zhEra: 'wuxia' }, 5, [], seeded(3));
    assert.ok(e.every(x => /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(x.name) && en.copyName(x) === x.name));
    assert.ok(!en.koAltHtml(e[0]).includes('중국어 소리'));
});

test('v0.2.83: Chinese xianxia era names', () => {
    const { api } = load({ lang: 'ko' });
    const base = { target: 'person', method: 'cache', roots: ['chinese'], parts: ['given', 'family'] };
    assert.equal(api.zhEra({ zhEra: 'xianxia' }), 'xianxia');
    const fams = new Set(api.ZH_WX_FAMILY.map(f => f.z));
    const wx = new Set(api.ZH_WX_NAMES.map(x => x.z));
    // the list: no name twice, none also a wuxia name or a famous one, all characters known, no skipped word in the reading
    assert.equal(new Set(api.ZH_XX_NAMES.map(x => x.z)).size, api.ZH_XX_NAMES.length);
    for (const x of api.ZH_XX_NAMES) {
        assert.ok(!wx.has(x.z) && !api.ZH_WX_NOT.has(x.z), x.z);
        assert.ok([...x.z].every(c => api.ZH_WX_GIVEN.some(y => y.t === c) && api.ZH_KO.has(c)), x.z);
        assert.ok(x.z.length === 1 || (!api.ZH_WX_NOT_KO.has(api.zhKoWord([...x.z])) && !api.ZH_WX_NOT_KO.has([...x.z].map(c => api.ZH_KO.get(c)).join(''))), x.z);
    }
    assert.ok(api.ZH_XX_NAMES.length >= 110 && ['m', 'f'].every(g => api.ZH_XX_NAMES.filter(x => x.g === g).length >= 50));
    assert.ok(api.ZH_WX_NOT.has('魏无羡') && api.ZH_WX_NOT.has('千骨') && api.ZH_WX_NOT.has('玄霄'));
    const xx = new Set(api.ZH_XX_NAMES.map(x => x.z));
    let one = 0, total = 0;
    for (const gender of ['masculine', 'feminine']) {
        for (let b = 0; b < 10; b++) {
            const list = api.cacheNames({ ...base, gender, zhEra: 'xianxia' }, 20, [], seeded(4040 + b));
            assert.equal(list.length, 20);
            assert.equal(new Set(list.map(n => n.kor.famZ)).size, 20);
            for (const n of list) {
                total++;
                const z = n.kor.chars.join('');
                if (z.length === 1) one++;
                assert.ok(fams.has(n.kor.famZ) && xx.has(z), n.kor.hanja);
                const whole = api.ZH_XX_NAMES.find(x => x.z === z);
                assert.ok(whole.g === 'c' || whole.g === gender[0], n.kor.hanja);
                assert.equal(n.kor.era, 'xianxia');
                assert.equal(n.pieces[1].branch, 'xianxia');
                assert.ok(n.kor.dok && n.name === n.kor.dok && api.copyName(n) === n.kor.dok, n.kor.hanja);
                const famK = n.pieces[0].text, givenK = n.pieces[1].text;
                assert.ok(!api.ZH_WX_NOT_KO.has(famK.slice(-1) + givenK[0]) && !api.ZH_WX_NOT_KO.has(n.kor.dok), n.kor.dok);
            }
        }
    }
    assert.ok(one / total > 0.1 && one / total < 0.45, `one-character ${one}/${total}`);
    const solo = api.cacheNames({ ...base, parts: ['given'], gender: 'any', zhEra: 'xianxia' }, 20, [], seeded(9));
    assert.ok(solo.every(n => n.branch === 'xianxia' && n.name === n.kor.dok && xx.has(n.kor.chars.join(''))));
    // the line under it, 🔎, 🔄, the review line and Found work as for wuxia
    const n = api.cacheNames({ ...base, gender: 'feminine', zhEra: 'xianxia' }, 1, [], seeded(12))[0];
    const alt = api.koAltHtml(n);
    assert.ok(alt.includes(n.kor.hanja) && alt.includes('중국어 소리') && !alt.includes('>독음<'));
    assert.deepEqual([...api.checkTargets(n, 'ko').map(t => t.wiki)], ['ko', 'en']);
    for (const k of [0, 1]) {
        const p = api.cachePiece(n, k, { ...base, zhEra: 'xianxia' }, [], seeded(6 + k));
        assert.ok(p && p._kor.era === 'xianxia' && p._name === p._kor.dok);
        if (k === 1) assert.ok(xx.has(p._kor.chars.join('')));
    }
    api.setResults([{ ...n, form: { ...base, zhEra: 'xianxia', gender: 'feminine' } }]);
    assert.match(api.reviewText(), /Chinese names: Era: Xianxia/);
    assert.equal(api.foundEntry(n).kor.era, 'xianxia');
    const html = api.cacheChipsHtml({ ...base, zhEra: 'xianxia' });
    assert.ok(/data-v="xianxia"/.test(html) && html.includes('선협') && /id="tbd_zhfam" hidden/.test(html));
    // v0.2.84: 육신, 악운, 악성 and 풍경 are skipped; 慕真 (모진) is gone; 雷 comes up about a third as often
    assert.ok(['육신', '악운', '악성', '풍경'].every(w => api.ZH_WX_NOT_KO.has(w)) && !xx.has('慕真'));
    // v0.2.85: 방귀, 풍선, 임의, 연예, 맹주 and 사월리 are skipped; 傅恒 is a real person; 瑶雪 (요설) is gone
    assert.ok(['방귀', '풍선', '임의', '연예', '맹주', '사월리'].every(w => api.ZH_WX_NOT_KO.has(w)) && api.ZH_WX_NOT.has('傅恒') && !xx.has('瑶雪'));
    let lei = 0, all = 0;
    for (let b = 0; b < 150; b++) for (const x of api.cacheNames({ ...base, gender: b % 2 ? 'masculine' : 'feminine', zhEra: b % 3 ? 'wuxia' : 'xianxia' }, 20, [], seeded(500 + b))) { all++; if (x.kor.famZ === '雷') lei++; }
    assert.ok(lei / all > 0.001 && lei / all < 0.012, `雷 ${lei}/${all}`);
    // English screen: pinyin
    const en = load({ lang: 'en' }).api;
    const e = en.cacheNames({ ...base, gender: 'masculine', zhEra: 'xianxia' }, 5, [], seeded(3));
    assert.ok(e.every(x => /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(x.name) && en.copyName(x) === x.name));
});

test('v0.2.86: epithets and Dao names (Titles chip)', () => {
    const { api } = load({ lang: 'ko' });
    const base = { target: 'person', method: 'cache', roots: ['chinese'], ckinds: ['common'], parts: ['given', 'family'] };
    assert.ok(api.ZH_TITLE_FRONT.wuxia.length >= 50 && api.ZH_TITLE_FRONT.xianxia.length >= 40);
    for (const e of ['wuxia', 'xianxia']) for (const f of api.ZH_TITLE_FRONT[e]) {
        assert.ok(f.z.length === 2 && f.ko.length === 2 && f.p && f.en && ['c', 'm', 'f'].includes(f.g), f.z);
        assert.ok(!api.ZH_WX_NOT_KO.has(f.ko), f.ko);
    }
    // Off by default, and off changes nothing; Today names never get one.
    const off = api.cacheNames({ ...base, zhEra: 'wuxia', gender: 'masculine' }, 20, [], seeded(2030));
    assert.ok(off.every(n => !n.title));
    assert.deepEqual(api.cacheNames({ ...base, zhEra: 'wuxia', zhTitle: 'off', gender: 'masculine' }, 20, [], seeded(2030)).map(n => n.name), off.map(n => n.name));
    assert.ok(api.cacheNames({ ...base, zhEra: 'now', zhTitle: 'on' }, 20, [], seeded(2030)).every(n => !n.title));
    for (const era of ['wuxia', 'xianxia']) for (let b = 0; b < 20; b++) {
        const g = b % 2 ? 'masculine' : 'feminine';
        for (const n of api.cacheNames({ ...base, parts: b % 4 ? ['given', 'family'] : ['given'], zhEra: era, zhTitle: 'on', gender: g }, 20, [], seeded(2030 + b))) {
            const t = n.title;
            assert.ok(t && t.era === era && t.z.length >= 3 && t.ko.length === t.z.length && t.en && t.p, JSON.stringify(n.name));
            const used = (n.kor.famZ || '') + n.kor.chars.join('');
            assert.ok(![...t.z].some(c => used.includes(c)), `${n.name} ${t.z}`);
            assert.ok(!api.ZH_TITLE_NOT.has(t.z) && !api.ZH_WX_NOT_KO.has(t.ko), t.z);
            if (g === 'masculine') assert.ok(!/仙子|女侠|魔女|罗刹|元君/.test(t.z), t.z);
            else assert.ok(!/公子|魔君|剑客|道人|散人|郎|王/.test(t.z), t.z);
        }
    }
    // Shown above the name, copied alone, kept in Found and in Copy all.
    const form = { ...base, zhEra: 'wuxia', zhTitle: 'on', gender: 'masculine' };
    const [n] = api.cacheNames(form, 1, [], seeded(41));
    const html = api.titleHtml(n);
    assert.ok(html.includes(`「${n.title.ko}」`) && html.includes(n.title.z) && html.includes(`data-v="${n.title.ko}"`));
    api.setResults([{ ...n, form }]);
    const res = api.resultsHtml();
    assert.ok(res.indexOf('tbd-title-btn') > 0 && res.indexOf('tbd-title-btn') < res.indexOf('class="tbd-name"'));
    assert.match(api.reviewText(), /Era: Wuxia, titles/);
    assert.ok(api.reviewText().includes(`title: ${n.title.z} · ${n.title.p} · ${n.title.ko} · ${n.title.en}`));
    assert.equal(api.foundEntry({ ...n, form }).title.ko, n.title.ko);
    // The chip: only for Wuxia / Xianxia, tip only when on.
    const chip = api.zhTitleHtml({ ...base, zhEra: 'xianxia', zhTitle: 'on' });
    assert.ok(/data-chip="zhtitle" data-v="on" aria-pressed="true"/.test(chip) && !/id="tbd_zhtitle" hidden/.test(chip) && !/id="tbd_zhtitle_tip" hidden/.test(chip) && chip.includes('도호'));
    assert.ok(/id="tbd_zhtitle" hidden/.test(api.zhTitleHtml({ ...base, zhEra: 'now' })));
    assert.ok(/id="tbd_zhtitle_tip" hidden/.test(api.zhTitleHtml({ ...base, zhEra: 'wuxia' })));
    assert.ok(api.cacheChipsHtml({ ...base, zhEra: 'wuxia' }).includes('id="tbd_zhtitle"'));
    // English screen: the English title is big, pinyin small.
    const en = load({ lang: 'en' }).api;
    const [m] = en.cacheNames({ ...base, zhEra: 'xianxia', zhTitle: 'on', gender: 'feminine' }, 1, [], seeded(9));
    assert.ok(en.titleHtml(m).includes(`「${m.title.en}」`) && en.titleHtml(m).includes(m.title.p) && /^(Master|Perfected|Fairy|Lady) /.test(m.title.en));
});

test('v0.2.87: one list keeps its title fronts apart; 万里魔 and 夺魄魔 never come', () => {
    const { api } = load();
    const base = { target: 'person', method: 'cache', roots: ['chinese'], ckinds: ['common'], parts: ['given', 'family'] };
    for (const era of ['wuxia', 'xianxia']) for (const gender of ['any', 'masculine', 'feminine']) for (let b = 0; b < 15; b++) {
        const list = api.cacheNames({ ...base, zhEra: era, zhTitle: 'on', gender }, 20, [], seeded(2030 + b));
        const fronts = list.map(n => n.title.z.slice(0, 2));
        assert.equal(new Set(fronts).size, fronts.length, `${era} ${gender} ${fronts.join(' ')}`);
        assert.ok(list.every(n => !['万里魔', '夺魄魔'].includes(n.title.z)));
    }
    assert.ok(api.ZH_TITLE_NOT.has('万里魔') && api.ZH_TITLE_NOT.has('夺魄魔'));
});

test('v0.2.88: Titles only gives epithets / Dao names with no name', () => {
    const { api } = load({ lang: 'ko' });
    const base = { target: 'person', method: 'cache', roots: ['chinese'], ckinds: ['common'], parts: ['given', 'family'] };
    for (const era of ['wuxia', 'xianxia']) for (const gender of ['any', 'masculine', 'feminine']) for (let b = 0; b < 10; b++) {
        const list = api.cacheNames({ ...base, zhEra: era, zhTitle: 'only', gender }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        const fronts = list.map(n => n.title.z.slice(0, 2));
        assert.equal(new Set(fronts).size, 20, fronts.join(' '));
        const ends = {};
        for (const n of list) {
            assert.ok(n.titleOnly && n.name === n.title.ko && n.kor.hanja === n.title.z && n.title.era === era, n.name);
            assert.ok(!api.ZH_TITLE_NOT.has(n.title.z) && n.pieces.length === 2 && n.pieces[0].text + n.pieces[1].text === n.name);
            ends[n.title.z.slice(2)] = (ends[n.title.z.slice(2)] || 0) + 1;
            if (n.gender === 'm') assert.ok(!/仙子|女侠|魔女|罗刹|元君/.test(n.title.z), n.title.z);
            else assert.ok(!/公子|魔君|剑客|道人|散人|郎|王/.test(n.title.z), n.title.z);
        }
        // At most six of one ending while others are left (Xianxia women have only four endings, so 7 can happen).
        assert.ok(Math.max(...Object.values(ends)) <= 8, JSON.stringify(ends));
    }
    // Today ignores it; Titles on is as before.
    assert.ok(api.cacheNames({ ...base, zhEra: 'now', zhTitle: 'only' }, 10, [], seeded(2030)).every(n => !n.titleOnly && !n.title));
    // The screen: big title, characters · pinyin under it, no title line, no 🔎, no ✨; two parts to swap.
    const form = { ...base, zhEra: 'wuxia', zhTitle: 'only', gender: 'masculine' };
    const [n] = api.cacheNames(form, 1, [], seeded(41));
    api.setResults([{ ...n, form }]);
    const res = api.resultsHtml();
    assert.ok(res.includes(`>${n.title.z}</button>`) && res.includes(n.title.p) && !res.includes('tbd-title-btn') && !res.includes('tbd-check-btn') && !res.includes('tbd-refine'));
    assert.ok(res.includes('호 앞') && res.includes('호 끝') && res.includes('별호'));
    assert.deepEqual([...api.checkTargets(n, 'ko')], []);
    // Swapping one part keeps the other and makes a new, allowed title.
    for (const k of [0, 1]) {
        const p = api.cachePiece(n, k, form, [], seeded(7 + k));
        assert.ok(p && p.role === n.pieces[k].role && p._title.z !== n.title.z && p._name === p._title.ko, JSON.stringify(p));
        assert.ok(k === 0 ? p._title.z.endsWith(n.title.z.slice(2)) : p._title.z.startsWith(n.title.z.slice(0, 2)));
    }
    // Copy all and Found.
    assert.match(api.reviewText(), /Era: Wuxia, titles only/);
    assert.ok(api.reviewText().includes(`1. ${n.title.z} · ${n.title.p} · ${n.title.ko} · ${n.title.en}`) && !/\n\s+title: /.test(api.reviewText()));
    const f = api.foundEntry({ ...n, form });
    assert.ok(f.titleOnly && f.name === n.title.ko && f.kor.hanja === n.title.z);
    // The chip has three values; the parts chips hide only with Chinese alone.
    const chip = api.zhTitleHtml({ ...base, zhEra: 'xianxia', zhTitle: 'only' });
    assert.ok(/data-chip="zhtitle" data-v="only" aria-pressed="true"/.test(chip) && chip.includes('호만: 이름 없이 청허자'));
    assert.ok(api.partsHidden(form) && !api.partsHidden({ ...form, roots: ['chinese', 'latin'] }) && !api.partsHidden({ ...form, zhTitle: 'on' }) && !api.partsHidden({ ...form, zhEra: 'now' }));
    assert.ok(/id="tbd_partset" hidden/.test(api.personPartsHtml(form)) && !/id="tbd_partset" hidden/.test(api.personPartsHtml({ ...form, zhTitle: 'on' })));
    // English screen: the English is big.
    const en = load({ lang: 'en' }).api;
    const [m] = en.cacheNames({ ...base, zhEra: 'xianxia', zhTitle: 'only', gender: 'feminine' }, 1, [], seeded(9));
    assert.ok(m.titleOnly && m.name === m.title.en && /^(Master|Perfected|Fairy|Lady) /.test(m.name));
    // A saved form keeps "only".
    const s = load({ extensionSettings: { tbd_names: { form: { zhTitle: 'only' } } } }).api.settings();
    assert.equal(s.form.zhTitle, 'only');
});

test('v0.2.89: Chinese places (Archive, today)', () => {
    const { api } = load({ lang: 'ko' });
    const en = load({ lang: 'en' }).api;
    const base = { target: 'place', method: 'cache', roots: ['chinese'] };
    for (const list of [api.ZH_PLACE_MOD, api.ZH_PLACE_NAT, api.ZH_PLACE_END, api.ZH_CITY_TAIL, api.ZH_STREET_WORD])
        for (const c of list) assert.ok(c.t && c.p && c.dk && c.en && c.ko && c.dk.length === c.t.length && c.p.split(' ').length === c.t.length, JSON.stringify(c));
    const word = s => api.ZH_PLACE_NOT_KO.has(s);
    const kinds = ['any', 'region', 'city', 'town', 'street', 'building', 'transit', 'park', 'mountain', 'water', 'forest', 'sea', 'fort', 'ruins'];
    for (const kind of kinds) for (let b = 0; b < 4; b++) {
        const list = api.cacheNames({ ...base, kind }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        assert.equal(new Set(list.map(n => n.kor.hanja)).size, 20, kind);
        for (const n of list) {
            const k = n.kor;
            assert.ok(k.zh && k.place && n.root === 'chinese' && n.cache && !n.pieces, JSON.stringify(n));
            assert.equal(n.name, k.hangul);
            assert.equal(n.frags.map(f => f.t).join(''), k.hanja);
            assert.equal(api.koDueum(k.dok[0]), k.dok[0], k.dok);
            assert.match(k.roman, /^[A-Z][a-z']+( [A-Z][a-z]+)?$/, k.roman);
            assert.ok(![...k.hanja].some((_, i) => api.ZH_PLACE_NOT.has(k.hanja.slice(i, i + 2))), k.hanja);
            assert.ok(!word(k.dok.slice(0, 2)) && ![...k.dok].some((c, i) => i && c === k.dok[i - 1]), k.dok);
            // The ending fits the kind (city and region may be a two-character name with no ending).
            const end = [...api.ZH_PLACE_END].sort((a, b) => b.t.length - a.t.length).find(e => k.hanja.endsWith(e.t) && k.hanja.length > e.t.length);
            if (kind !== 'any' && !(end && end.kinds.includes(kind))) assert.ok((kind === 'city' || kind === 'region') && k.hanja.length === 2, `${kind} ${k.hanja}`);
        }
    }
    // Spelling: a one-syllable name joins its ending (Songjiang); two syllables stand apart (Qingshi Zhen).
    const many = api.cacheNames({ ...base, kind: 'water' }, 20, [], seeded(77)).concat(api.cacheNames({ ...base, kind: 'town' }, 20, [], seeded(78)));
    assert.ok(many.some(n => n.kor.hanja.length === 2 && !n.kor.roman.includes(' ')));
    assert.ok(many.some(n => n.kor.hanja.length === 3 && / [A-Z]/.test(n.kor.roman)));
    // The screens: Korean shows the Chinese sound and the reading under it; English shows pinyin.
    const n = many[0];
    assert.match(api.koAltHtml(n), new RegExp(n.kor.hanja));
    assert.ok(api.koAltHtml(n).includes(n.kor.dok) && api.koAltHtml(n).includes('독음'));
    assert.equal(api.copyName(n), `${n.kor.hangul}(${n.kor.dok})`);
    assert.deepEqual([...api.checkTargets(n, 'ko')].map(t => t.wiki + ':' + t.text), ['ko:' + n.kor.hangul, 'en:' + n.kor.roman]);
    const e = en.cacheNames({ ...base, kind: 'mountain' }, 5, [], seeded(9))[0];
    assert.equal(e.name, e.kor.roman);
    assert.equal(en.copyName(e), e.kor.roman);
    assert.ok(!en.koAltHtml(e).includes('tbd-kdok'));
    assert.deepEqual([...en.checkTargets(e, 'en')].map(t => t.wiki), ['en']);
    assert.match(en.reviewText([e]), new RegExp(`${e.kor.hanja} · ${e.kor.tone}`));
    const fe = api.foundEntry(n);
    assert.ok(fe.kor && fe.kor.zh && fe.kor.dok === n.kor.dok && fe.root === 'chinese');
    // Street boards use road-name words now and then; ruins with a two-character ending have two characters before it.
    const streets = api.cacheNames({ ...base, kind: 'street' }, 20, [], seeded(5));
    assert.ok(streets.some(s => s.frags[0].t.length === 2));
    for (const r of api.cacheNames({ ...base, kind: 'ruins' }, 20, [], seeded(6))) if (/遗址|故城|废村$/.test(r.kor.hanja)) assert.equal(r.kor.hanja.length, 4, r.kor.hanja);
    // v0.2.90: one-character names about one in four, not most of a board; no 集; road words about two in five.
    let one = 0, all = 0, words = 0;
    for (let b = 0; b < 10; b++) {
        for (const kind of ['town', 'mountain']) for (const x of api.cacheNames({ ...base, kind }, 20, [], seeded(2030 + b))) { all++; if (x.kor.hanja.length === 2) one++; assert.ok(!x.kor.hanja.includes('集') && !/연장|노둔|주위|안마/.test(x.kor.dok), x.kor.hanja); }
        for (const x of api.cacheNames({ ...base, kind: 'street' }, 20, [], seeded(500 + b))) if (x.frags[0].t.length === 2) words++;
    }
    assert.ok(one / all > 0.12 && one / all < 0.4, `${one}/${all}`);
    assert.ok(words > 40 && words < 120, String(words));
    // Alone it needs nothing more; no "no places yet" note; Merge runs as Split.
    assert.equal(api.cacheNeed(base), '');
    assert.match(api.cacheChipsHtml(base), /id="tbd_zh_place" hidden/);
    const merge = { ...base, roots: ['chinese', 'norse'], rootMix: 'merge', kind: 'any' };
    assert.ok(api.zhMergeOff(merge) && !api.cacheMerge(merge));
    const split = api.cacheNames(merge, 20, [], seeded(3));
    assert.ok(split.some(x => x.root === 'chinese') && split.some(x => x.root === 'norse' && !x.mix));
});

test('v0.2.91: wuxia and xianxia places (Era chips on place boards)', () => {
    const { api } = load({ lang: 'ko' });
    const en = load({ lang: 'en' }).api;
    const base = { target: 'place', method: 'cache', roots: ['chinese'] };
    // Data: fronts are two checked characters; endings and famous places are well formed.
    for (const era of ['wuxia', 'xianxia']) {
        const fr = api.ZH_WXP_FRONT[era];
        assert.ok(fr.length >= 50, era);
        assert.equal(new Set(fr.map(f => f.t)).size, fr.length);
        for (const f of fr) assert.ok(f.t.length === 2 && f.dk.length === 2 && f.p.split(' ').length === 2 && f.en && f.ko && api.koDueum(f.dk[0]) === f.dk[0], JSON.stringify(f));
        for (const e of api.ZH_WXP_END[era]) assert.ok(e.t && e.dk.length === e.t.length && e.p.split(' ').length === e.t.length && e.kinds.length && e.w > 0, JSON.stringify(e));
        for (const f of api.ZH_WXP_FAMOUS[era]) assert.ok(f.t && f.dk.length === f.t.length && f.p.split(' ').length === f.t.length && ['real', 'story', 'myth'].includes(f.src) && f.kinds.length, JSON.stringify(f));
    }
    assert.ok(!api.ZH_WXP_FRONT.xianxia.some(f => f.t === '澄心' || f.t === '悬空' || f.t === '天音'));
    // Boards: Korean reading big, ending fits the kind, no doubles, famous places marked.
    const kinds = ['any', 'region', 'city', 'town', 'street', 'building', 'transit', 'park', 'mountain', 'water', 'forest', 'sea', 'fort', 'ruins'];
    let famous = 0, all = 0;
    for (const era of ['wuxia', 'xianxia']) for (const kind of kinds) for (let b = 0; b < 3; b++) {
        const list = api.cacheNames({ ...base, kind, zhPlaceEra: era }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        assert.equal(new Set(list.map(n => n.kor.hanja)).size, 20, `${era} ${kind}`);
        for (const n of list) {
            const k = n.kor;
            all++;
            assert.ok(k.zh && k.place && k.era === era && n.root === 'chinese' && n.cache && !n.pieces, JSON.stringify(n));
            assert.equal(n.name, k.dok);
            assert.equal(n.frags.map(f => f.t).join(''), k.hanja);
            assert.equal(k.dok.length, k.hanja.length);
            assert.match(k.roman, /^[A-Z][a-z']+( [A-Z][a-z']+)?$/, k.roman);
            const fam = api.ZH_WXP_FAMOUS[era].find(f => f.t === k.hanja);
            if (k.famous) { famous++; assert.ok(fam && fam.src === k.famous, k.hanja); continue; }
            assert.ok(!fam, k.hanja);
            assert.ok(![...k.dok].some((c, i) => i && c === k.dok[i - 1]), k.dok);
            assert.ok(!api.ZH_WXP_NOT_KO.has(k.dok.slice(1, 3)), k.dok);
            const end = [...api.ZH_WXP_END[era], ...api.ZH_PLACE_END].find(e => k.hanja.slice(2) === e.t);
            assert.ok(end, k.hanja);
            if (kind !== 'any') assert.ok(end.kinds.includes(kind), `${era} ${kind} ${k.hanja}`);
        }
    }
    assert.ok(famous / all > 0.04 && famous / all < 0.14, `${famous}/${all}`);
    // Screens: Korean shows the reading with the Chinese sound under it, copies the reading alone, looks it up by the reading first.
    const ms = api.cacheNames({ ...base, kind: 'mountain', zhPlaceEra: 'wuxia' }, 20, [], seeded(11));
    const n = ms.find(x => x.kor.hangul !== x.kor.dok);
    assert.ok(api.koAltHtml(n).includes('중국어 소리') && api.koAltHtml(n).includes(n.kor.hanja));
    assert.equal(api.copyName(n), n.kor.dok);
    assert.deepEqual([...api.checkTargets(n, 'ko')].map(t => t.wiki + ':' + t.text), ['ko:' + n.kor.dok, 'en:' + n.kor.roman]);
    assert.match(api.reviewText([{ ...n, form: { ...base, kind: 'mountain', zhPlaceEra: 'wuxia' } }]), /Chinese places: Era: Wuxia/);
    const fe = api.foundEntry(n);
    assert.ok(fe.kor && fe.kor.era === 'wuxia' && fe.kor.dok === n.kor.dok);
    const f1 = api.wxPlace({ ...base, kind: 'mountain' }, 'wuxia', () => 0.01);
    assert.equal(f1.kor.famous, 'real');
    assert.match(api.tagsHtml(f1), /무협 명소/);
    assert.match(api.reviewText([f1]), /famous in wuxia \(real\)/);
    assert.equal(api.foundEntry(f1).kor.famous, 'real');
    const e = en.cacheNames({ ...base, kind: 'building', zhPlaceEra: 'xianxia' }, 5, [], seeded(9))[0];
    assert.equal(e.name, e.kor.roman);
    assert.deepEqual([...en.checkTargets(e, 'en')].map(t => t.wiki), ['en']);
    // Chips: shown on Chinese place boards only, saved apart from the people chip.
    assert.match(api.cacheChipsHtml(base), /id="tbd_zhpera">/);
    assert.match(api.cacheChipsHtml({ ...base, target: 'person' }), /id="tbd_zhpera" hidden/);
    assert.match(api.cacheChipsHtml({ ...base, zhPlaceEra: 'xianxia' }), /data-chip="zhpera" data-v="xianxia" aria-pressed="true"/);
    assert.equal(api.zhPlaceEra({ zhEra: 'wuxia' }), 'now');
    // A wuxia person board doesn't change places.
    const today = JSON.stringify(api.cacheNames({ ...base, kind: 'town' }, 20, [], seeded(4)));
    assert.equal(JSON.stringify(api.cacheNames({ ...base, kind: 'town', zhEra: 'wuxia' }, 20, [], seeded(4))), today);
});

test('v0.2.92: Latin Today gives real Italian names (Archive)', () => {
    const { api } = load({ lang: 'ko' });
    const en = load({ lang: 'en' }).api;
    const D = api.LATIN_NOW.it;
    // Data: enough names, no doubles, every row has a meaning; no family name of a well-known politician.
    assert.ok(D.m.length >= 90 && D.f.length >= 90 && D.family.length >= 100, `${D.m.length} ${D.f.length} ${D.family.length}`);
    for (const list of [D.m, D.f, D.family]) {
        assert.equal(new Set(list.map(x => x.t)).size, list.length);
        for (const x of list) assert.ok(/^(D'|De |Di )?[A-Z][a-zàèéìòù]+$/.test(x.t) && x.en && x.ko && x.from, JSON.stringify(x));
    }
    assert.ok(!D.m.some(x => D.f.some(y => y.t === x.t)));
    assert.ok(!D.family.some(x => x.t === 'Meloni'));
    // Old (default) stays old: no Today names, and the chip value is cleaned.
    const old = api.cacheNames({ target: 'person', method: 'cache', roots: ['latin'], ckinds: ['common'], parts: ['given', 'family'] }, 20, [], seeded(2030));
    assert.ok(old.every(n => !n.latNow));
    assert.equal(api.rootEra({}), 'old');
    assert.equal(api.rootEra({ rootEra: { latin: 'bogus' } }), 'old');
    assert.deepEqual({ ...api.rootEraClean({ rootEra: { latin: 'now', greek: 'now' } }) }, { latin: 'now', germanic: 'now', norman: 'now', oldenglish: 'now', norse: 'now', celtic: 'now', greek: 'now', slavic: 'now' });
    assert.deepEqual({ ...api.rootEraClean({ rootEra: { latin: 'old' } }) }, {});
    // Today boards: real names from the lists, gender fits, no doubles, no famous pairs.
    const base = { target: 'person', method: 'cache', roots: ['latin'], ckinds: ['common'], rootEra: { latin: 'now' } };
    for (const gender of ['any', 'masculine', 'feminine']) for (let b = 0; b < 4; b++) {
        const list = api.cacheNames({ ...base, gender, parts: ['given', 'family'] }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        assert.equal(new Set(list.map(n => n.name)).size, 20);
        assert.equal(new Set(list.map(n => n.pieces.find(p => p.role === 'family').text)).size, 20, 'family names spread');
        assert.ok(new Set(list.map(n => n.pieces[0].text)).size >= 19, 'given names spread');
        for (const n of list) {
            assert.ok(n.latNow === 'it' && n.root === 'latin' && n.cache && n.kind === 'common', JSON.stringify(n));
            const [gv, fm] = n.pieces;
            assert.ok(D[n.gender].some(x => x.t === gv.text), gv.text);
            assert.ok(D.family.some(x => x.t === fm.text), fm.text);
            if (gender === 'masculine') assert.equal(n.gender, 'm');
            if (gender === 'feminine') assert.equal(n.gender, 'f');
            assert.equal(fm.branch, 'now');
            assert.ok(!gv.branch);
            assert.ok(!api.LAT_NOW_NOT.has(n.name.toLowerCase()), n.name);
            assert.notEqual(gv.text, fm.text);
        }
    }
    // Given name only, middle name, kept family name.
    const solo = api.cacheNames({ ...base, parts: ['given'] }, 20, [], seeded(2030));
    for (const n of solo) assert.ok(!n.pieces && n.frags.length === 1 && n.branch === 'now' && n.latNow, JSON.stringify(n));
    const mid = api.cacheNames({ ...base, parts: ['given', 'middle', 'family'] }, 20, [], seeded(2031));
    for (const n of mid) { assert.deepEqual([...n.pieces.map(p => p.role)], ['given', 'middle', 'family']); assert.notEqual(n.pieces[0].text, n.pieces[1].text); }
    const kept = api.cacheNames({ ...base, parts: ['given', 'family'], fixedFamily: 'Moretti' }, 10, [], seeded(2032));
    for (const n of kept) assert.ok(n.pieces[1].fixed && n.pieces[1].text === 'Moretti' && n.pieces[0].branch === 'now', JSON.stringify(n));
    // Famous pairs never come out, even when asked for many names with one family name kept.
    const rossi = api.cacheNames({ ...base, gender: 'masculine', parts: ['given', 'family'], fixedFamily: 'Rossi' }, 30, [], seeded(2033));
    assert.ok(rossi.every(n => !['Mario Rossi', 'Valentino Rossi', 'Paolo Rossi'].includes(n.name)));
    // Other kinds stay old; Merge runs as Split; other roots are unchanged by the chip.
    const mixKinds = api.cacheNames({ ...base, ckinds: ['common', 'royal', 'scholar'], parts: ['given', 'family'] }, 30, [], seeded(2034));
    assert.ok(mixKinds.some(n => n.latNow) && mixKinds.some(n => !n.latNow));
    for (const n of mixKinds) if (!n.latNow) assert.notEqual(n.kind, 'common');
    const mform = { ...base, roots: ['latin', 'slavic'], rootMix: 'merge', parts: ['given', 'family'] };
    assert.equal(api.cacheMerge(mform), false);
    assert.equal(api.latMergeOff(mform), true);
    assert.equal(api.cacheMerge({ ...mform, rootEra: {} }), true);
    const split = api.cacheNames(mform, 20, [], seeded(2035));
    assert.ok(split.every(n => !n.mix));
    assert.ok(split.some(n => n.latNow) && split.some(n => n.root === 'slavic'));
    const norse = { target: 'person', method: 'cache', roots: ['slavic'], ckinds: ['royal'], parts: ['given', 'family'] };
    assert.equal(JSON.stringify(api.cacheNames({ ...norse, rootEra: { latin: 'now' } }, 20, [], seeded(2036))), JSON.stringify(api.cacheNames(norse, 20, [], seeded(2036))));
    // Places don't change.
    const pl = { target: 'place', method: 'cache', roots: ['latin'], kind: 'town' };
    assert.equal(JSON.stringify(api.cacheNames({ ...pl, rootEra: { latin: 'now' } }, 20, [], seeded(2037))), JSON.stringify(api.cacheNames(pl, 20, [], seeded(2037))));
    // 🔄 on one part: same gender, from the lists, the other part kept.
    const src = api.cacheNames({ ...base, gender: 'feminine', parts: ['given', 'family'] }, 1, [], seeded(2038))[0];
    for (let k = 0; k < 2; k++) for (let i = 0; i < 10; i++) {
        const p = api.cachePiece(src, k, base, [], seeded(2040 + i));
        assert.ok(p && p.text !== src.pieces[k].text && p.role === src.pieces[k].role, JSON.stringify(p));
        assert.ok((k ? D.family : D.f).some(x => x.t === p.text), p.text);
        assert.equal(p.branch, src.pieces[k].branch);
    }
    // Screens: fragments show meaning and origin; Today mark once; no word / AI-favorite marks; Copy all line; Found keeps it.
    const luna = api.latinNowOne({ ...base, gender: 'feminine', parts: ['given'] }, () => D.f.findIndex(x => x.t === 'Luna') / D.f.length + 1e-9);
    assert.equal(luna.name, 'Luna');
    assert.equal(api.wordHits(luna, base).length, 0);
    assert.equal(api.clicheHit(luna), false);
    const leo = { ...api.latinNowOne({ ...base, gender: 'masculine', parts: ['given', 'family'], fixedFamily: '' }, seeded(5)), form: { ...base, parts: ['given', 'family'] } };
    leo.pieces[0] = { role: 'given', text: 'Leonardo', frags: [{ t: 'Leonardo', en: 'brave as a lion (Germanic)', ko: '사자처럼 용감한 (게르만어)' }] };
    const fh = api.fragsHtml(leo);
    assert.match(fh, /사자처럼 용감한 \(게르만어\)/);
    assert.equal((fh.match(/요즘 이탈리아/g) || []).length, 1);
    assert.match(fh, /라틴/);
    assert.match(en.fragsHtml(leo), /brave as a lion \(Germanic\)/);
    assert.match(en.fragsHtml(leo), /Italy today/);
    const ferrari = D.family.find(x => x.t === 'Ferrari');
    assert.ok(ferrari.from === 'it' && ferrari.en === 'smith');
    const rv = api.reviewText([leo]);
    assert.match(rv, /Latin names: Era: Today \(Italy, common names\)/);
    assert.match(rv, /real name list: Italy today/);
    assert.match(rv, /· Italy today/);
    const fe = api.foundEntry(leo);
    assert.equal(fe.latNow, 'it');
    assert.equal(fe.pieces[1].branch, 'now');
    const fs = api.foundEntry({ ...luna, form: base });
    assert.ok(fs.latNow === 'it' && fs.branch === 'now');
    // The chip row: only with Latin and people; Old by default, Today pressed when saved.
    const h0 = api.latEraHtml({ target: 'person', method: 'cache', roots: ['latin'] });
    assert.match(h0, /id="tbd_latera"(?! hidden)/);
    assert.match(h0, /data-chip="latera" data-v="old"[^>]*aria-pressed="true"/);
    assert.match(h0, /id="tbd_latera_tip" hidden/);
    assert.match(api.latEraHtml({ target: 'person', method: 'cache', roots: ['korean'] }), /id="tbd_latera" hidden/);
    assert.match(api.latEraHtml({ target: 'place', method: 'cache', roots: ['latin'] }), /id="tbd_latera" hidden/);
    const h1 = api.latEraHtml({ ...base });
    assert.match(h1, /data-chip="latera" data-v="now"[^>]*aria-pressed="true"/);
    assert.match(h1, /어느 나라 이름인지는 fragments 줄에 나와요/);
    const ch = api.cacheChipsHtml(mform);
    assert.match(ch, /id="tbd_lat_mix"(?! hidden)/);
    assert.match(ch, /tbd-mix-off" data-chip="rootmix" data-v="merge"/);
    assert.match(api.cacheChipsHtml({ ...mform, rootEra: {} }), /id="tbd_lat_mix" hidden/);
});

test('v0.2.93: Latin Today lists never give one family name in both numbers; no doubled brackets', () => {
    const { api } = load({ lang: 'en' });
    const key = t => t.toLowerCase().replace(/[aeio]$/, '');
    for (const gender of ['any', 'masculine', 'feminine']) for (let b = 0; b < 5; b++) {
        const list = api.cacheNames({ target: 'person', method: 'cache', roots: ['latin'], ckinds: ['common'], gender, parts: ['given', 'family'], rootEra: { latin: 'now' } }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        assert.equal(new Set(list.map(n => key(n.pieces[1].text))).size, 20, list.map(n => n.name).join(', '));
    }
    const D = api.LATIN_NOW.it;
    for (const x of [...D.m, ...D.f, ...D.family]) assert.ok(!/\(/.test(x.en) || x.from === 'it', x.t);
});

test('v0.2.94: Germanic Today gives real German names; one Era row for the Western roots', () => {
    const { api } = load({ lang: 'ko' });
    const en = load({ lang: 'en' }).api;
    const D = api.GERMAN_NOW.de;
    // Data: enough names, no doubles, every row has a meaning and a known origin.
    assert.ok(D.m.length >= 90 && D.f.length >= 90 && D.family.length >= 100, `${D.m.length} ${D.f.length} ${D.family.length}`);
    for (const list of [D.m, D.f, D.family]) {
        assert.equal(new Set(list.map(x => x.t)).size, list.length);
        for (const x of list) assert.ok(/^[A-ZÄÖÜ][a-zäöüß]+$/.test(x.t) && x.en && x.ko && x.from && !/\(/.test(x.en), JSON.stringify(x));
    }
    assert.ok(!D.m.some(x => D.f.some(y => y.t === x.t)));
    // One switch: Today turns on every root with a list; old saved values still read.
    assert.deepEqual({ ...api.rootEraClean({ rootEra: { latin: 'now' } }) }, { latin: 'now', germanic: 'now', norman: 'now', oldenglish: 'now', norse: 'now', celtic: 'now', greek: 'now', slavic: 'now' });
    assert.deepEqual({ ...api.rootEraClean({ rootEra: { germanic: 'now' } }) }, { latin: 'now', germanic: 'now', norman: 'now', oldenglish: 'now', norse: 'now', celtic: 'now', greek: 'now', slavic: 'now' });
    assert.equal(api.rootEra({ rootEra: { latin: 'now' } }, 'germanic'), 'now');
    assert.equal(api.rootEra({ rootEra: { latin: 'now' } }, 'slavic'), 'now');
    assert.equal(api.rootEra({ rootEra: { latin: 'now' } }, 'korean'), 'old');
    // Old (default) stays old.
    const gform = { target: 'person', method: 'cache', roots: ['germanic'], ckinds: ['common'], parts: ['given', 'family'] };
    assert.ok(api.cacheNames(gform, 20, [], seeded(2030)).every(n => !n.latNow));
    // Today boards: names from the lists, gender fits, no doubles, one spelling of a family name, no famous pairs.
    const base = { ...gform, rootEra: { latin: 'now', germanic: 'now' } };
    for (const gender of ['any', 'masculine', 'feminine']) for (let b = 0; b < 5; b++) {
        const list = api.cacheNames({ ...base, gender }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        assert.equal(new Set(list.map(n => n.name)).size, 20);
        assert.equal(new Set(list.map(n => api.deFamKey(n.pieces[1]))).size, 20, list.map(n => n.name).join(', '));
        assert.ok(new Set(list.map(n => n.pieces[0].text)).size >= 19);
        for (const n of list) {
            assert.ok(n.latNow === 'de' && n.root === 'germanic' && n.cache && n.kind === 'common', JSON.stringify(n));
            const [gv, fm] = n.pieces;
            assert.ok(D[n.gender].some(x => x.t === gv.text), gv.text);
            assert.ok(D.family.some(x => x.t === fm.text), fm.text);
            if (gender === 'masculine') assert.equal(n.gender, 'm');
            if (gender === 'feminine') assert.equal(n.gender, 'f');
            assert.equal(fm.branch, 'nowde');
            assert.ok(!api.DE_NOW_NOT.has(n.name.toLowerCase()), n.name);
            assert.notEqual(gv.text, fm.text);
        }
    }
    for (const [a, b] of [['Meyer', 'Maier'], ['Schmidt', 'Schmid'], ['Schmitt', 'Schmidt'], ['Hoffmann', 'Hofmann'], ['Lang', 'Lange'], ['Kuhn', 'Kühn'], ['Vogt', 'Voigt'], ['Wolf', 'Wolff'], ['Krämer', 'Kramer'], ['Schulz', 'Schulze']])
        assert.equal(api.deFamKey({ text: a }), api.deFamKey({ text: b }), a + b);
    assert.notEqual(api.deFamKey({ text: 'Beck' }), api.deFamKey({ text: 'Becker' }));
    // Given name only and kept family name; famous pairs never come out.
    const solo = api.cacheNames({ ...base, parts: ['given'] }, 20, [], seeded(2030));
    for (const n of solo) assert.ok(!n.pieces && n.branch === 'nowde' && n.latNow === 'de', JSON.stringify(n));
    const kept = api.cacheNames({ ...base, gender: 'masculine', fixedFamily: 'Müller' }, 30, [], seeded(2031));
    assert.ok(kept.every(n => n.pieces[1].fixed && n.name !== 'Thomas Müller'));
    // Latin + Germanic Split: each its own country; Merge runs as Split; roots with no list stay old and the note says so.
    const lg = api.cacheNames({ ...base, roots: ['latin', 'germanic'], rootMix: 'split' }, 20, [], seeded(2032));
    assert.ok(lg.some(n => n.latNow === 'it' && n.root === 'latin') && lg.some(n => n.latNow === 'de' && n.root === 'germanic'));
    const mform = { ...base, roots: ['germanic', 'slavic'], rootMix: 'merge' };
    assert.equal(api.latMergeOff(mform), true);
    assert.equal(api.cacheMerge(mform), false);
    assert.equal(api.cacheMerge({ ...mform, rootEra: {} }), true);
    const gn = api.cacheNames(mform, 20, [], seeded(2033));
    assert.ok(gn.every(n => !n.mix) && gn.some(n => n.latNow === 'de') && gn.some(n => n.root === 'slavic' && n.latNow === 'pl'));
    const norse = { target: 'person', method: 'cache', roots: ['slavic'], ckinds: ['royal'], parts: ['given', 'family'] };
    assert.equal(JSON.stringify(api.cacheNames({ ...norse, rootEra: { latin: 'now', germanic: 'now' } }, 20, [], seeded(2034))), JSON.stringify(api.cacheNames(norse, 20, [], seeded(2034))));
    const pl = { target: 'place', method: 'cache', roots: ['germanic'], kind: 'town' };
    assert.equal(JSON.stringify(api.cacheNames({ ...pl, rootEra: { germanic: 'now' } }, 20, [], seeded(2035))), JSON.stringify(api.cacheNames(pl, 20, [], seeded(2035))));
    // 🔄 on one part: same gender, from the German lists.
    const src = api.cacheNames({ ...base, gender: 'feminine' }, 1, [], seeded(2036))[0];
    for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) {
        const p = api.cachePiece(src, k, base, [], seeded(2040 + i));
        assert.ok(p && p.text !== src.pieces[k].text && (k ? D.family : D.f).some(x => x.t === p.text), JSON.stringify(p));
    }
    // Screens: fragments show meaning and origin (German needs no brackets); Germany today once; Copy all; Found.
    const n = { ...api.nowOne({ ...base, gender: 'masculine' }, 'germanic', seeded(5)), form: base };
    n.pieces[0] = { role: 'given', text: 'Ludwig', frags: [{ t: 'Ludwig', en: 'famous in battle (Germanic)', ko: '싸움에서 이름난 (게르만어)' }] };
    const fh = api.fragsHtml(n);
    assert.match(fh, /싸움에서 이름난 \(게르만어\)/);
    assert.equal((fh.match(/요즘 독일/g) || []).length, 1);
    assert.match(en.fragsHtml(n), /Germany today/);
    assert.ok(D.family.find(x => x.t === 'Müller').from === 'de');
    const rv = api.reviewText([n]);
    assert.match(rv, /Germanic names: Era: Today \(Germany, common names\)/);
    assert.match(rv, /real name list: Germany today/);
    assert.match(api.reviewText([{ ...n, form: { ...base, roots: ['latin', 'germanic'] } }]), /Latin names: Era: Today \(Italy, common names\) · Germanic names: Era: Today \(Germany, common names\)/);
    const fe = api.foundEntry(n);
    assert.ok(fe.latNow === 'de' && fe.pieces[1].branch === 'nowde');
    const fs = api.foundEntry({ ...solo[0], form: base });
    assert.ok(fs.latNow === 'de' && fs.branch === 'nowde');
    // The Era row: any Western root, people only; the note names the roots still old.
    assert.match(api.latEraHtml({ target: 'person', method: 'cache', roots: ['norse'] }), /id="tbd_latera"(?! hidden)/);
    assert.match(api.latEraHtml({ target: 'person', method: 'cache', roots: ['korean', 'chinese'] }), /id="tbd_latera" hidden/);
    assert.match(api.latEraHtml({ target: 'place', method: 'cache', roots: ['germanic'] }), /id="tbd_latera" hidden/);
    const h = api.latEraHtml({ ...base, roots: ['germanic', 'greek', 'slavic'] });
    assert.match(h, /서양 뿌리 시대 느낌/);
    assert.match(h, /data-chip="latera" data-v="now"[^>]*aria-pressed="true"/);
    assert.match(h, /어느 나라 이름인지는 fragments 줄에 나와요/);
    assert.doesNotMatch(h, /아직 요즘 목록이 없어서/);
    assert.doesNotMatch(api.latEraHtml({ ...base, roots: ['latin', 'germanic'] }), /아직 요즘 목록이 없어서/);
    assert.doesNotMatch(en.latEraHtml({ ...base, roots: ['germanic', 'slavic'] }), /No Today list yet/);
    assert.match(api.cacheChipsHtml(mform), /id="tbd_lat_mix"(?! hidden)/);
});

test('v0.2.95: German Today lists give one form of a given name (Sophia or Sophie)', () => {
    const { api } = load({ lang: 'en' });
    const D = api.GERMAN_NOW.de;
    const key = {};
    api.DE_SAME.forEach((g, i) => g.split(' ').forEach(t => { key[t] = i; }));
    for (const t of Object.keys(key)) assert.ok(D.m.some(x => x.t === t) || D.f.some(x => x.t === t), t);
    let pairs = 0;
    for (const gender of ['any', 'masculine', 'feminine']) for (let b = 0; b < 6; b++) {
        const list = api.cacheNames({ target: 'person', method: 'cache', roots: ['germanic'], ckinds: ['common'], gender, parts: ['given', 'family'], rootEra: { germanic: 'now' } }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        const seen = new Set();
        for (const n of list) { const k = key[n.pieces[0].text]; if (k === undefined) continue; if (seen.has(k)) pairs++; seen.add(k); }
    }
    assert.equal(pairs, 0);
});

test('v0.2.96: Norman Today gives real French names (Jean-Pierre, Le Gall, one Lefebvre)', () => {
    const { api } = load({ lang: 'ko' });
    const en = load({ lang: 'en' }).api;
    const D = api.FRENCH_NOW.fr;
    // Data: enough names, no doubles, every row has a meaning and a known origin; French spelling kept.
    assert.ok(D.m.length >= 90 && D.f.length >= 90 && D.family.length >= 100, `${D.m.length} ${D.f.length} ${D.family.length}`);
    const word = /^[A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ]+(?:[- ][A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ]+)?$/;
    for (const list of [D.m, D.f, D.family]) {
        assert.equal(new Set(list.map(x => x.t)).size, list.length);
        for (const x of list) assert.ok(word.test(x.t) && x.en && x.ko && x.from && !/\(/.test(x.en), JSON.stringify(x));
    }
    assert.ok(!D.m.some(x => D.f.some(y => y.t === x.t)));
    assert.ok(D.m.some(x => x.t === 'Jean-Pierre') && D.f.some(x => x.t === 'Anne-Sophie') && D.family.some(x => x.t === 'Le Gall'));
    assert.ok(D.f.some(x => x.t === 'Chloé') && D.family.some(x => x.t === 'Lefèvre'));
    // Every origin has a name on screen.
    for (const x of [...D.m, ...D.f, ...D.family]) assert.ok(x.from === 'fr' || api.LAT_FROM[x.from], x.t + ' ' + x.from);
    // One switch turns Norman on too; old (default) stays old.
    assert.equal(api.rootEra({ rootEra: { latin: 'now' } }, 'norman'), 'now');
    const nform = { target: 'person', method: 'cache', roots: ['norman'], ckinds: ['common'], parts: ['given', 'family'] };
    assert.ok(api.cacheNames(nform, 20, [], seeded(2030)).every(n => !n.latNow));
    // Today boards: names from the lists, gender fits, no doubles, one spelling of a family name and one form of a given name.
    const base = { ...nform, rootEra: { latin: 'now', germanic: 'now', norman: 'now' } };
    const key = {};
    api.FR_SAME.forEach((g, i) => g.split(' ').forEach(t => { key[t] = i; }));
    for (const t of Object.keys(key)) assert.ok(D.m.some(x => x.t === t) || D.f.some(x => x.t === t), t);
    let pairs = 0;
    for (const gender of ['any', 'masculine', 'feminine']) for (let b = 0; b < 5; b++) {
        const list = api.cacheNames({ ...base, gender }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        assert.equal(new Set(list.map(n => n.name)).size, 20);
        assert.equal(new Set(list.map(n => api.frFamKey(n.pieces[n.pieces.length - 1]))).size, 20, list.map(n => n.name).join(', '));
        const seen = new Set();
        for (const n of list) {
            assert.ok(n.latNow === 'fr' && n.root === 'norman' && n.cache && n.kind === 'common', JSON.stringify(n));
            const [gv, fm] = n.pieces;
            assert.ok(D[n.gender].some(x => x.t === gv.text), gv.text);
            assert.ok(D.family.some(x => x.t === fm.text), fm.text);
            if (gender === 'masculine') assert.equal(n.gender, 'm');
            if (gender === 'feminine') assert.equal(n.gender, 'f');
            assert.equal(fm.branch, 'nowfr');
            assert.ok(!api.FR_NOW_NOT.has(n.name.toLowerCase()), n.name);
            assert.notEqual(gv.text, fm.text);
            const k = key[gv.text];
            if (k !== undefined) { if (seen.has(k)) pairs++; seen.add(k); }
        }
    }
    assert.equal(pairs, 0);
    for (const [a, b] of [['Lefèvre', 'Lefebvre'], ['Leroux', 'Le Roux'], ['Roux', 'Le Roux'], ['Leclerc', 'Leclercq'], ['Gautier', 'Gauthier'], ['Renaud', 'Renault'], ['Dupuy', 'Dupuis'], ['Dupont', 'Dupond']])
        assert.equal(api.frFamKey({ text: a }), api.frFamKey({ text: b }), a + b);
    assert.notEqual(api.frFamKey({ text: 'Fabre' }), api.frFamKey({ text: 'Faure' }));
    assert.notEqual(api.frFamKey({ text: 'Lemoine' }), api.frFamKey({ text: 'Lecomte' }));
    // German lists keep their own groups (Sophia / Sophie) and Italian ones none.
    assert.ok(api.DE_SAME.includes('Sophia Sophie') && !api.NOW_SAME.it);
    // Given name only; 🔄 on one part stays French and the same gender.
    const solo = api.cacheNames({ ...base, parts: ['given'] }, 20, [], seeded(2030));
    for (const n of solo) assert.ok(!n.pieces && n.branch === 'nowfr' && n.latNow === 'fr', JSON.stringify(n));
    const src = api.cacheNames({ ...base, gender: 'feminine' }, 1, [], seeded(2036))[0];
    for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) {
        const p = api.cachePiece(src, k, base, [], seeded(2040 + i));
        assert.ok(p && p.text !== src.pieces[k].text && (k ? D.family : D.f).some(x => x.t === p.text), JSON.stringify(p));
    }
    // Merge runs as Split; Latin + Germanic + Norman Split gives each its country.
    const mform = { ...base, roots: ['norman', 'slavic'], rootMix: 'merge' };
    assert.equal(api.latMergeOff(mform), true);
    const three = api.cacheNames({ ...base, roots: ['latin', 'germanic', 'norman'], rootMix: 'split' }, 21, [], seeded(2032));
    for (const c of ['it', 'de', 'fr']) assert.ok(three.some(n => n.latNow === c), c);
    // Places stay as before.
    const pl = { target: 'place', method: 'cache', roots: ['norman'], kind: 'town' };
    assert.equal(JSON.stringify(api.cacheNames({ ...pl, rootEra: { norman: 'now' } }, 20, [], seeded(2035))), JSON.stringify(api.cacheNames(pl, 20, [], seeded(2035))));
    // Screens: France today once; origins in the fragment line; Copy all; Found; the Era note names France.
    const n = { ...api.nowOne({ ...base, gender: 'masculine' }, 'norman', seeded(5)), form: base };
    n.pieces[0] = { role: 'given', text: 'Louis', frags: [{ t: 'Louis', en: 'famous in battle (Germanic)', ko: '싸움에서 이름난 (게르만어)' }] };
    const fh = api.fragsHtml(n);
    assert.equal((fh.match(/요즘 프랑스/g) || []).length, 1);
    assert.match(en.fragsHtml(n), /France today/);
    const rv = api.reviewText([n]);
    assert.match(rv, /Norman \/ French names: Era: Today \(France, common names\)/);
    assert.match(rv, /real name list: France today/);
    const fe = api.foundEntry(n);
    assert.ok(fe.latNow === 'fr' && fe.pieces[1].branch === 'nowfr');
    const fs = api.foundEntry({ ...solo[0], form: base });
    assert.ok(fs.latNow === 'fr' && fs.branch === 'nowfr');
    assert.match(api.latEraHtml({ ...base, roots: ['norman', 'slavic'] }), /어느 나라 이름인지는 fragments 줄에 나와요/);
    assert.doesNotMatch(api.latEraHtml({ ...base, roots: ['norman', 'slavic'] }), /아직 요즘 목록이 없어서/);
    assert.doesNotMatch(api.latEraHtml({ ...base, roots: ['norman'] }), /아직 요즘 목록이 없어서/);
    assert.match(en.latEraHtml({ ...base, roots: ['norman'] }), /the fragments line says which country/);
});

test('v0.2.97: Old English Today gives real British names (Alfie, Jones, one Clark or Clarke)', () => {
    const { api } = load({ lang: 'ko' });
    const en = load({ lang: 'en' }).api;
    const D = api.BRITISH_NOW.gb;
    // Data: enough names, no doubles, every row has a meaning and a known origin.
    assert.ok(D.m.length >= 90 && D.f.length >= 90 && D.family.length >= 100, `${D.m.length} ${D.f.length} ${D.family.length}`);
    const word = /^(?:Mac|Mc)?[A-Z][a-z]+$/;
    for (const list of [D.m, D.f, D.family]) {
        assert.equal(new Set(list.map(x => x.t)).size, list.length);
        for (const x of list) assert.ok(word.test(x.t) && x.en && x.ko && x.from && !/\(/.test(x.en), JSON.stringify(x));
    }
    assert.ok(!D.m.some(x => D.f.some(y => y.t === x.t)));
    assert.ok(D.m.some(x => x.t === 'Alfie') && D.f.some(x => x.t === 'Poppy') && D.family.some(x => x.t === 'Jones') && D.family.some(x => x.t === 'MacDonald'));
    assert.ok(!D.m.some(x => /^Mu?hamm?[ae]d$|^Mohamm?[ae]d$/.test(x.t)) && !D.f.some(x => x.t === 'Karen'));
    for (const x of [...D.m, ...D.f, ...D.family]) assert.ok(x.from === 'gb' || api.LAT_FROM[x.from], x.t + ' ' + x.from);
    // Only the intended spellings share a family-name key.
    const keys = {};
    for (const x of D.family) (keys[api.gbFamKey({ text: x.t })] ||= []).push(x.t);
    const shared = Object.values(keys).filter(v => v.length > 1).map(v => [...v].sort().join('/')).sort();
    assert.deepEqual(shared, ['Clark/Clarke', 'Davies/Davis', 'Thompson/Thomson'].sort());
    for (const [a, b] of [['Smith', 'Smyth'], ['Gray', 'Grey'], ['Reid', 'Reed'], ['Reid', 'Read'], ['Phillips', 'Philips'], ['Stevens', 'Stephens'], ['MacDonald', 'McDonald']])
        assert.equal(api.gbFamKey({ text: a }), api.gbFamKey({ text: b }), a + b);
    assert.notEqual(api.gbFamKey({ text: 'Richards' }), api.gbFamKey({ text: 'Richardson' }));
    // One switch turns Old English on too; old (default) stays old.
    assert.equal(api.rootEra({ rootEra: { latin: 'now' } }, 'oldenglish'), 'now');
    const oform = { target: 'person', method: 'cache', roots: ['oldenglish'], ckinds: ['common'], parts: ['given', 'family'] };
    assert.ok(api.cacheNames(oform, 20, [], seeded(2030)).every(n => !n.latNow));
    const base = { ...oform, rootEra: { latin: 'now', germanic: 'now', norman: 'now', oldenglish: 'now' } };
    const key = {};
    api.GB_SAME.forEach((g, i) => g.split(' ').forEach(t => { key[t] = i; }));
    for (const t of Object.keys(key)) assert.ok(D.m.some(x => x.t === t) || D.f.some(x => x.t === t), t);
    let pairs = 0;
    for (const gender of ['any', 'masculine', 'feminine']) for (let b = 0; b < 5; b++) {
        const list = api.cacheNames({ ...base, gender }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        assert.equal(new Set(list.map(n => n.name)).size, 20);
        assert.equal(new Set(list.map(n => api.gbFamKey(n.pieces[n.pieces.length - 1]))).size, 20, list.map(n => n.name).join(', '));
        const seen = new Set();
        for (const n of list) {
            assert.ok(n.latNow === 'gb' && n.root === 'oldenglish' && n.cache && n.kind === 'common', JSON.stringify(n));
            const [gv, fm] = n.pieces;
            assert.ok(D[n.gender].some(x => x.t === gv.text), gv.text);
            assert.ok(D.family.some(x => x.t === fm.text), fm.text);
            if (gender === 'masculine') assert.equal(n.gender, 'm');
            if (gender === 'feminine') assert.equal(n.gender, 'f');
            assert.equal(fm.branch, 'nowgb');
            assert.ok(!api.GB_NOW_NOT.has(n.name.toLowerCase()), n.name);
            assert.notEqual(gv.text, fm.text);
            const k = key[gv.text];
            if (k !== undefined) { if (seen.has(k)) pairs++; seen.add(k); }
        }
    }
    assert.equal(pairs, 0);
    // Given name only; 🔄 on one part stays British and the same gender.
    const solo = api.cacheNames({ ...base, parts: ['given'] }, 20, [], seeded(2030));
    for (const n of solo) assert.ok(!n.pieces && n.branch === 'nowgb' && n.latNow === 'gb', JSON.stringify(n));
    const src = api.cacheNames({ ...base, gender: 'masculine' }, 1, [], seeded(2036))[0];
    for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) {
        const p = api.cachePiece(src, k, base, [], seeded(2040 + i));
        assert.ok(p && p.text !== src.pieces[k].text && (k ? D.family : D.m).some(x => x.t === p.text), JSON.stringify(p));
    }
    // Merge runs as Split; four Today roots in Split give each its country.
    assert.equal(api.latMergeOff({ ...base, roots: ['oldenglish', 'slavic'], rootMix: 'merge' }), true);
    const four = api.cacheNames({ ...base, roots: ['latin', 'germanic', 'norman', 'oldenglish'], rootMix: 'split' }, 24, [], seeded(2032));
    for (const c of ['it', 'de', 'fr', 'gb']) assert.ok(four.some(n => n.latNow === c), c);
    // Places stay as before.
    const pl = { target: 'place', method: 'cache', roots: ['oldenglish'], kind: 'town' };
    assert.equal(JSON.stringify(api.cacheNames({ ...pl, rootEra: { oldenglish: 'now' } }, 20, [], seeded(2035))), JSON.stringify(api.cacheNames(pl, 20, [], seeded(2035))));
    // Screens: Britain today once; Copy all; Found; the Era note names Britain.
    const n = { ...api.nowOne({ ...base, gender: 'feminine' }, 'oldenglish', seeded(5)), form: base };
    assert.equal((api.fragsHtml(n).match(/요즘 영국/g) || []).length, 1);
    assert.match(en.fragsHtml(n), /Britain today/);
    const rv = api.reviewText([n]);
    assert.match(rv, /Old English names: Era: Today \(Britain, common names\)/);
    assert.match(rv, /real name list: Britain today/);
    assert.doesNotMatch(rv, /English\)/);
    const fe = api.foundEntry(n);
    assert.ok(fe.latNow === 'gb' && fe.pieces[1].branch === 'nowgb');
    assert.match(api.latEraHtml({ ...base, roots: ['oldenglish', 'slavic'] }), /어느 나라 이름인지는 fragments 줄에 나와요/);
    assert.doesNotMatch(api.latEraHtml({ ...base, roots: ['oldenglish', 'slavic'] }), /아직 요즘 목록이 없어서/);
    assert.doesNotMatch(api.latEraHtml({ ...base, roots: ['oldenglish'] }), /아직 요즘 목록이 없어서/);
    assert.match(en.latEraHtml({ ...base, roots: ['oldenglish'] }), /the fragments line says which country/);
});

test('v0.2.98: Norse Today gives real Scandinavian names, one land per person (Sigrid Haugen, one Hansen or Hansson)', () => {
    const { api } = load({ lang: 'ko' });
    const en = load({ lang: 'en' }).api;
    const D = api.SCANDI_NOW.sc;
    // Data: enough names in every land, no doubles, every row has a meaning, lands and a known origin.
    assert.ok(D.m.length >= 100 && D.f.length >= 100 && D.family.length >= 120, `${D.m.length} ${D.f.length} ${D.family.length}`);
    const word = /^[A-ZÅÄÖØÆ][a-zåäöøæé]+$/;
    for (const list of [D.m, D.f, D.family]) {
        assert.equal(new Set(list.map(x => x.t)).size, list.length);
        for (const x of list) assert.ok(word.test(x.t) && x.en && x.ko && /^[nsd]+$/.test(x.lands) && x.from && !/\(/.test(x.en), JSON.stringify(x));
    }
    for (const l of api.SC_LANDS) for (const k of ['m', 'f', 'family']) assert.ok(D[k].filter(x => x.lands.includes(l)).length >= 40, l + k);
    assert.ok(!D.m.some(x => D.f.some(y => y.t === x.t)));
    for (const x of [...D.m, ...D.f, ...D.family]) assert.ok(x.from === 'sc' || api.LAT_FROM[x.from], x.t + ' ' + x.from);
    assert.ok(!D.m.some(x => /^Mu?hamm?[ae]d$|^Liam$/.test(x.t)) && !D.f.some(x => /^(Karen|Luna)$/.test(x.t)));
    // Only the intended spellings share a family-name key.
    const keys = {};
    for (const x of D.family) (keys[api.scFamKey({ text: x.t })] ||= []).push(x.t);
    const shared = Object.values(keys).filter(v => v.length > 1).map(v => [...v].sort().join('/')).sort();
    assert.deepEqual(shared, ["Andersen/Andersson","Andreasen/Andreassen","Christensen/Kristensen","Christiansen/Kristiansen","Eriksen/Eriksson","Hansen/Hansson","Hauge/Haugen","Henriksen/Henriksson","Jacobsen/Jakobsson","Johansen/Johansson","Karlsen/Karlsson","Knudsen/Knutsen","Larsen/Larsson","Lund/Lunde","Madsen/Mattsson","Nielsen/Nilsen/Nilsson","Olsen/Olsson","Pedersen/Petersen/Pettersen/Pettersson","Ström/Strøm","Svendsen/Svensson"]);
    for (const [a, b] of [['Hansen', 'Hansson'], ['Nielsen', 'Nilsson'], ['Knudsen', 'Knutsen'], ['Svendsen', 'Svensson'], ['Karlsson', 'Carlsson'], ['Lindqvist', 'Lindquist'], ['Nygård', 'Nygaard']])
        assert.equal(api.scFamKey({ text: a }), api.scFamKey({ text: b }), a + b);
    for (const [a, b] of [['Jensen', 'Jansson'], ['Persson', 'Pedersen'], ['Johansen', 'Johannessen'], ['Holm', 'Holmberg'], ['Lund', 'Lundin']])
        assert.notEqual(api.scFamKey({ text: a }), api.scFamKey({ text: b }), a + b);
    // One switch turns Norse on too; old (default) stays old.
    assert.equal(api.rootEra({ rootEra: { latin: 'now' } }, 'norse'), 'now');
    const oform = { target: 'person', method: 'cache', roots: ['norse'], ckinds: ['common'], parts: ['given', 'family'] };
    assert.ok(api.cacheNames(oform, 20, [], seeded(2030)).every(n => !n.latNow));
    const base = { ...oform, rootEra: api.rootEraClean({ rootEra: { latin: 'now' } }) };
    const key = {};
    api.SC_SAME.forEach((g, i) => g.split(' ').forEach(t => { key[t] = i; }));
    for (const t of Object.keys(key)) assert.ok(D.m.some(x => x.t === t) || D.f.some(x => x.t === t), t);
    let pairs = 0;
    const lands = { n: 0, s: 0, d: 0 };
    for (const gender of ['any', 'masculine', 'feminine']) for (let b = 0; b < 5; b++) {
        const list = api.cacheNames({ ...base, gender }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        assert.equal(new Set(list.map(n => n.name)).size, 20);
        assert.equal(new Set(list.map(n => api.scFamKey(n.pieces[n.pieces.length - 1]))).size, 20, list.map(n => n.name).join(', '));
        const seen = new Set();
        for (const n of list) {
            assert.ok(n.latNow === 'sc' && api.SC_LANDS.includes(n.latLand) && n.root === 'norse' && n.cache && n.kind === 'common', JSON.stringify(n));
            lands[n.latLand]++;
            const [gv, fm] = n.pieces;
            const g = D[n.gender].find(x => x.t === gv.text), f = D.family.find(x => x.t === fm.text);
            assert.ok(g && g.lands.includes(n.latLand), gv.text + ' ' + n.latLand);
            assert.ok(f && f.lands.includes(n.latLand), fm.text + ' ' + n.latLand);
            if (gender === 'masculine') assert.equal(n.gender, 'm');
            if (gender === 'feminine') assert.equal(n.gender, 'f');
            assert.equal(fm.branch, 'nowsc' + n.latLand);
            assert.ok(!api.SC_NOW_NOT.has(n.name.toLowerCase()), n.name);
            assert.notEqual(gv.text, fm.text);
            const k = key[gv.text];
            if (k !== undefined) { if (seen.has(k)) pairs++; seen.add(k); }
        }
    }
    assert.equal(pairs, 0);
    for (const l of api.SC_LANDS) assert.ok(lands[l] >= 70 && lands[l] <= 130, JSON.stringify(lands));
    // Given name only; 🔄 on one part stays in the same land and the same gender.
    const solo = api.cacheNames({ ...base, parts: ['given'] }, 20, [], seeded(2030));
    for (const n of solo) assert.ok(!n.pieces && n.branch === 'nowsc' + n.latLand && n.latNow === 'sc', JSON.stringify(n));
    for (let s = 0; s < 3; s++) {
        const src = api.cacheNames({ ...base, gender: 'masculine' }, 1, [], seeded(2036 + s))[0];
        for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) {
            const p = api.cachePiece(src, k, base, [], seeded(2040 + i));
            const row = (k ? D.family : D.m).find(x => x.t === p?.text);
            assert.ok(p && p.text !== src.pieces[k].text && row && row.lands.includes(src.latLand), JSON.stringify(p) + src.latLand);
        }
    }
    // Merge runs as Split; five Today roots in Split give each its country.
    assert.equal(api.latMergeOff({ ...base, roots: ['norse', 'slavic'], rootMix: 'merge' }), true);
    const five = api.cacheNames({ ...base, roots: ['latin', 'germanic', 'norman', 'oldenglish', 'norse'], rootMix: 'split' }, 25, [], seeded(2032));
    for (const c of ['it', 'de', 'fr', 'gb', 'sc']) assert.ok(five.some(n => n.latNow === c), c);
    assert.ok(five.filter(n => n.latNow !== 'sc').every(n => !('latLand' in n)));
    // Places and the other kinds of name stay as before.
    const pl = { target: 'place', method: 'cache', roots: ['norse'], kind: 'town' };
    assert.equal(JSON.stringify(api.cacheNames({ ...pl, rootEra: { norse: 'now' } }, 20, [], seeded(2035))), JSON.stringify(api.cacheNames(pl, 20, [], seeded(2035))));
    const roy = { ...oform, ckinds: ['royal'] };
    assert.equal(JSON.stringify(api.cacheNames({ ...roy, rootEra: { norse: 'now' } }, 10, [], seeded(2037))), JSON.stringify(api.cacheNames(roy, 10, [], seeded(2037))));
    // Screens: the land once; Copy all; Found; the Era note names the three lands.
    const n = { ...api.nowOne({ ...base, gender: 'feminine' }, 'norse', seeded(5)), form: base };
    const landKo = { n: '노르웨이', s: '스웨덴', d: '덴마크' }[n.latLand], landEn = { n: 'Norway', s: 'Sweden', d: 'Denmark' }[n.latLand];
    assert.equal((api.fragsHtml(n).match(/요즘 북유럽/g) || []).length, 1);
    assert.match(api.fragsHtml(n), new RegExp(`요즘 북유럽 \\(${landKo}\\)`));
    assert.match(en.fragsHtml(n), new RegExp(`Scandinavia today \\(${landEn}\\)`));
    const rv = api.reviewText([n]);
    assert.match(rv, /Norse names: Era: Today \(Scandinavia, common names\)/);
    assert.match(rv, new RegExp(`real name list: Scandinavia today \\(${landEn}\\)`));
    assert.doesNotMatch(rv, /Scandinavian\)|English\)/);
    const fe = api.foundEntry(n);
    assert.ok(fe.latNow === 'sc' && fe.latLand === n.latLand && fe.pieces[1].branch === 'nowsc' + n.latLand);
    const one = api.cacheNames({ ...base, parts: ['given'] }, 1, [], seeded(9))[0];
    const fo = api.foundEntry(one);
    assert.ok(fo.latLand === one.latLand && fo.branch === 'nowsc' + one.latLand, JSON.stringify(fo));
    assert.match(api.latEraHtml({ ...base, roots: ['norse', 'slavic'] }), /어느 나라 이름인지는 fragments 줄에 나와요/);
    assert.doesNotMatch(api.latEraHtml({ ...base, roots: ['norse', 'slavic'] }), /아직 요즘 목록이 없어서/);
    assert.doesNotMatch(api.latEraHtml({ ...base, roots: ['norse'] }), /아직 요즘 목록이 없어서/);
    assert.match(en.latEraHtml({ ...base, roots: ['norse'] }), /the fragments line says which country/);
});

test('v0.2.99: three more famous Scandinavian pairs, no Dongus, shorter Era note', () => {
    const { api } = load({ lang: 'ko' });
    const en = load({ lang: 'en' }).api;
    for (const n of ['Andreas Christensen', 'Thomas Christiansen', 'Torben Søndergaard']) assert.ok(api.SC_NOW_NOT.has(n.toLowerCase()), n);
    assert.ok(api.CACHE.celtic.notNames.has('dongus'));
    const f = { target: 'person', method: 'cache', roots: ['celtic'], ckinds: ['common'], parts: ['given'], gender: 'masculine' };
    for (let b = 0; b < 40; b++) for (const n of api.cacheNames(f, 20, [], seeded(2030 + b))) assert.notEqual(n.name, 'Dongus');
    const base = { target: 'person', method: 'cache', roots: ['latin', 'slavic'], ckinds: ['common'], parts: ['given', 'family'], rootEra: { latin: 'now' } };
    const ko = api.latEraHtml(base), e = en.latEraHtml(base);
    assert.match(ko, /요즘: 지금 실제로 쓰는 이름과 성이에요\. 어느 나라 이름인지는 fragments 줄에 나와요\./);
    assert.doesNotMatch(ko, /아직 요즘 목록이 없어서/);
    assert.doesNotMatch(api.latEraTipText(base), /이탈리아|노르웨이/);
    assert.match(e, /the fragments line says which country/);
    assert.doesNotMatch(en.latEraTipText(base), /Italy|Norway/);
});

test('v0.2.100: Celtic Today gives real Irish and Welsh names, one land per person (Aoife Gallagher, one Jones)', () => {
    const { api } = load({ lang: 'ko' });
    const en = load({ lang: 'en' }).api;
    const D = api.CELTIC_NOW.ce;
    // Data: enough names in both lands, no doubles, every row has a meaning, lands and a known origin.
    assert.ok(D.m.length >= 70 && D.f.length >= 60 && D.family.length >= 80, `${D.m.length} ${D.f.length} ${D.family.length}`);
    const word = /^(O'|Mc)?[A-ZÁÉÍÓÚ][a-záéíóúâêîôû]+$/;
    for (const list of [D.m, D.f, D.family]) {
        assert.equal(new Set(list.map(x => x.t)).size, list.length);
        for (const x of list) assert.ok(word.test(x.t) && x.en && x.ko && /^[iw]+$/.test(x.lands) && x.from && !/\(/.test(x.en), JSON.stringify(x));
    }
    for (const l of api.CE_LANDS) for (const k of ['m', 'f', 'family']) assert.ok(D[k].filter(x => x.lands.includes(l)).length >= 30, l + k);
    assert.ok(!D.m.some(x => D.f.some(y => y.t === x.t)));
    for (const x of [...D.m, ...D.f, ...D.family]) assert.ok(x.from === 'ce' || api.LAT_FROM[x.from], x.t + ' ' + x.from);
    // Common English names stay in the British list (Jack, Emily); Murphy and Kelly come here.
    assert.ok(!D.m.some(x => /^(Jack|James|Noah)$/.test(x.t)) && !D.f.some(x => /^(Emily|Grace|Sophie)$/.test(x.t)));
    assert.ok(['Murphy', 'Kelly', "O'Brien", 'McCarthy', 'Jones', 'Davies'].every(t => D.family.some(x => x.t === t)));
    // Family names use the British key: inside the list no two share one; a Welsh Jones and a British Jones are one.
    const keys = {};
    for (const x of D.family) (keys[api.nowFamKey('ce', { text: x.t })] ||= []).push(x.t);
    assert.deepEqual(Object.values(keys).filter(v => v.length > 1), []);
    assert.equal(api.nowFamKey('ce', { text: 'Jones' }), api.nowFamKey('gb', { text: 'Jones' }));
    assert.equal(api.nowFamKey('ce', { text: 'Harries' }), api.nowFamKey('gb', { text: 'Harris' }));
    // One switch turns Celtic on too; old (default) stays old; the lands table keeps Scandinavia as it was.
    assert.equal(api.rootEra({ rootEra: { latin: 'now' } }, 'celtic'), 'now');
    assert.deepEqual([...api.NOW_LANDS.sc], ['n', 's', 'd']);
    assert.deepEqual([...api.NOW_LANDS.ce], ['i', 'w']);
    const oform = { target: 'person', method: 'cache', roots: ['celtic'], ckinds: ['common'], parts: ['given', 'family'] };
    assert.ok(api.cacheNames(oform, 20, [], seeded(2030)).every(n => !n.latNow));
    const base = { ...oform, rootEra: api.rootEraClean({ rootEra: { latin: 'now' } }) };
    const key = {};
    api.CE_SAME.forEach((g, i) => g.split(' ').forEach(t => { key[t] = i; }));
    for (const t of Object.keys(key)) assert.ok(D.m.some(x => x.t === t) || D.f.some(x => x.t === t), t);
    let pairs = 0;
    const lands = { i: 0, w: 0 };
    for (const gender of ['any', 'masculine', 'feminine']) for (let b = 0; b < 5; b++) {
        const list = api.cacheNames({ ...base, gender }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        assert.equal(new Set(list.map(n => n.name)).size, 20);
        assert.equal(new Set(list.map(n => api.nowFamKey('ce', n.pieces[n.pieces.length - 1]))).size, 20, list.map(n => n.name).join(', '));
        const seen = new Set();
        for (const n of list) {
            assert.ok(n.latNow === 'ce' && api.CE_LANDS.includes(n.latLand) && n.root === 'celtic' && n.cache && n.kind === 'common', JSON.stringify(n));
            lands[n.latLand]++;
            const [gv, fm] = n.pieces;
            const g = D[n.gender].find(x => x.t === gv.text), f = D.family.find(x => x.t === fm.text);
            assert.ok(g && g.lands.includes(n.latLand), gv.text + ' ' + n.latLand);
            assert.ok(f && f.lands.includes(n.latLand), fm.text + ' ' + n.latLand);
            if (gender === 'masculine') assert.equal(n.gender, 'm');
            if (gender === 'feminine') assert.equal(n.gender, 'f');
            assert.equal(fm.branch, 'nowce' + n.latLand);
            assert.ok(!api.CE_NOW_NOT.has(n.name.toLowerCase()), n.name);
            const k = key[gv.text];
            if (k !== undefined) { if (seen.has(k)) pairs++; seen.add(k); }
        }
    }
    assert.equal(pairs, 0);
    for (const l of api.CE_LANDS) assert.ok(lands[l] >= 110 && lands[l] <= 190, JSON.stringify(lands));
    // Given name only; 🔄 on one part stays in the same land and the same gender.
    const solo = api.cacheNames({ ...base, parts: ['given'] }, 20, [], seeded(2030));
    for (const n of solo) assert.ok(!n.pieces && n.branch === 'nowce' + n.latLand && n.latNow === 'ce', JSON.stringify(n));
    for (let s = 0; s < 3; s++) {
        const src = api.cacheNames({ ...base, gender: 'feminine' }, 1, [], seeded(2036 + s))[0];
        for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) {
            const p = api.cachePiece(src, k, base, [], seeded(2040 + i));
            const row = (k ? D.family : D.f).find(x => x.t === p?.text);
            assert.ok(p && p.text !== src.pieces[k].text && row && row.lands.includes(src.latLand), JSON.stringify(p) + src.latLand);
        }
    }
    // Old English + Celtic in Split: one Jones at most, and one Dylan at most.
    for (let b = 0; b < 10; b++) {
        const list = api.cacheNames({ ...base, roots: ['oldenglish', 'celtic'], rootMix: 'split' }, 20, [], seeded(2050 + b));
        assert.equal(new Set(list.map(n => api.nowFamKey(n.latNow, n.pieces[n.pieces.length - 1]))).size, list.length, list.map(n => n.name).join(', '));
        assert.equal(new Set(list.map(n => n.pieces[0].text.toLowerCase())).size, list.length);
    }
    // Merge runs as Split; six Today roots in Split give each its country.
    assert.equal(api.latMergeOff({ ...base, roots: ['celtic', 'slavic'], rootMix: 'merge' }), true);
    const six = api.cacheNames({ ...base, roots: ['latin', 'germanic', 'norman', 'oldenglish', 'norse', 'celtic'], rootMix: 'split' }, 30, [], seeded(2032));
    for (const c of ['it', 'de', 'fr', 'gb', 'sc', 'ce']) assert.ok(six.some(n => n.latNow === c), c);
    assert.ok(six.filter(n => n.latNow !== 'sc' && n.latNow !== 'ce').every(n => !('latLand' in n)));
    // Places and the other kinds of name stay as before.
    const pl = { target: 'place', method: 'cache', roots: ['celtic'], kind: 'town' };
    assert.equal(JSON.stringify(api.cacheNames({ ...pl, rootEra: { celtic: 'now' } }, 20, [], seeded(2035))), JSON.stringify(api.cacheNames(pl, 20, [], seeded(2035))));
    const roy = { ...oform, ckinds: ['royal'] };
    assert.equal(JSON.stringify(api.cacheNames({ ...roy, rootEra: { celtic: 'now' } }, 10, [], seeded(2037))), JSON.stringify(api.cacheNames(roy, 10, [], seeded(2037))));
    // Screens: the land once; Copy all; Found.
    const n = { ...api.nowOne({ ...base, gender: 'feminine' }, 'celtic', seeded(5)), form: base };
    const landKo = { i: '아일랜드', w: '웨일스' }[n.latLand], landEn = { i: 'Ireland', w: 'Wales' }[n.latLand];
    assert.equal((api.fragsHtml(n).match(/요즘 켈트/g) || []).length, 1);
    assert.match(api.fragsHtml(n), new RegExp(`요즘 켈트 \\(${landKo}\\)`));
    assert.match(en.fragsHtml(n), new RegExp(`Celtic today \\(${landEn}\\)`));
    const rv = api.reviewText([n]);
    assert.match(rv, /Celtic names: Era: Today \(Ireland and Wales, common names\)/);
    assert.match(rv, new RegExp(`real name list: Celtic today \\(${landEn}\\)`));
    assert.doesNotMatch(rv, /Celtic\)|English\)/);
    const fe = api.foundEntry(n);
    assert.ok(fe.latNow === 'ce' && fe.latLand === n.latLand && fe.pieces[1].branch === 'nowce' + n.latLand);
    const one = api.cacheNames({ ...base, parts: ['given'] }, 1, [], seeded(9))[0];
    const fo = api.foundEntry(one);
    assert.ok(fo.latLand === one.latLand && fo.branch === 'nowce' + one.latLand, JSON.stringify(fo));
    assert.ok(!('latLand' in api.foundEntry({ ...one, latLand: 'n' })));
    assert.doesNotMatch(api.latEraHtml({ ...base, roots: ['celtic'] }), /아직 요즘 목록이 없어서/);
    assert.doesNotMatch(api.latEraHtml({ ...base, roots: ['celtic', 'slavic'] }), /아직 요즘 목록이 없어서/);
});

test('v0.2.101: on phones the result buttons sit on the part buttons\' line, so the fragment line is full width', () => {
    const css = readFileSync(join(__dirname, '..', 'style.css'), 'utf8');
    const phone = css.slice(css.indexOf('/* ---------- extras fold (v0.1.9) ---------- */'));
    const block = phone.slice(phone.indexOf('@media (max-width: 600px)'), phone.indexOf('/* v0.2.41'));
    assert.match(block, /\.tbd-row:not\(\.tbd-frow\) > \.tbd-row-main \{ display: contents; \}/);
    assert.match(block, /\.tbd-row:not\(\.tbd-frow\) \.tbd-row-text \{ flex: 1 1 100%; \}/);
    assert.match(block, /\.tbd-row:not\(\.tbd-frow\) > \.tbd-pieces \{ order: 1;/);
    assert.match(block, /\.tbd-row:not\(\.tbd-frow\) \.tbd-row-btns \{ order: 2; display: flex; gap: 4px; margin: 6px 0 0 auto; \}/);
    // Wide screens: the box adds nothing, the buttons stay beside the name.
    assert.match(css, /\n\.tbd-row-btns \{ display: contents; \}/);
    assert.match(css, /\.tbd-row-main \{ display: flex; align-items: center; gap: 6px; \}/);
    // Result rows hold all their buttons in the box; Found rows do not have one.
    const src = readFileSync(join(__dirname, '..', 'index.js'), 'utf8');
    const row = src.slice(src.indexOf('<span class="tbd-row-btns'), src.indexOf('</span>\n                </div>${checkHtml(r)}'));
    for (const c of ['tbd-refine', 'tbd-reroll', 'tbd-copy', 'tbd-star', 'tbd-check-btn']) assert.ok(row.includes(`tbd-icon-btn ${c}`), c);
    assert.equal((src.match(/<span class="tbd-row-btns/g) || []).length, 1);
    // ⋯ (phones only): swap, copy and ⭐ show; refine and search wait behind it unless they are on.
    assert.ok(row.includes('tbd-icon-btn tbd-more-btn'));
    assert.match(css, /\n\.tbd-more-btn \{ display: none; \}/);
    assert.match(block, /\.tbd-row-btns > \.tbd-more-btn \{ display: inline-block; \}/);
    assert.match(block, /\.tbd-row-btns:not\(\.tbd-open\) > :is\(\.tbd-refine, \.tbd-check-btn\):not\(\.tbd-on\) \{ display: none; \}/);
    assert.ok(src.includes("moreBtn: 'More buttons (refine, search)'") && src.includes("moreBtn: '버튼 더 보기 (다듬기·검색)'"));
});

test('v0.2.102: Greek Today gives real Greek names, a woman gets the woman form of the family name (Eleni Papadopoulou)', () => {
    const { api } = load({ lang: 'ko' });
    const en = load({ lang: 'en' }).api;
    const D = api.GREEK_NOW.gr;
    // Data: everyday Latin-letter forms, no accents, no doubles, a known origin, no brackets in the meaning.
    assert.ok(D.m.length >= 80 && D.f.length >= 80 && D.family.length >= 100, `${D.m.length} ${D.f.length} ${D.family.length}`);
    const word = /^[A-Z][a-z]+$/;
    for (const list of [D.m, D.f, D.family]) {
        assert.equal(new Set(list.map(x => x.t)).size, list.length);
        for (const x of list) assert.ok(word.test(x.t) && x.en && x.ko && x.from && !/\(/.test(x.en), JSON.stringify(x));
    }
    assert.ok(!D.m.some(x => D.f.some(y => y.t === x.t)));
    for (const x of [...D.m, ...D.f, ...D.family]) assert.ok(x.from === 'gr' || api.LAT_FROM[x.from], x.t + ' ' + x.from);
    // Formal forms stay out (Giorgos, not Georgios).
    assert.ok(!D.m.some(x => /^(Georgios|Ioannis|Konstantinos|Dimitrios|Nikolaos)$/.test(x.t)));
    // Every family name has a woman's form that follows the rule; the two forms are one family.
    const fem = m => (/ou$/.test(m) ? m : m.replace(/([ai])dis$/, '$1dou').replace(/akis$/, 'aki').replace(/(?<!id|ak)is$/, 'i').replace(/os$/, 'ou').replace(/as$/, 'a'));
    const keys = {};
    for (const x of D.family) {
        assert.ok(word.test(x.tf) && x.tf === fem(x.t), x.t + '/' + x.tf);
        assert.equal(api.grFamKey({ text: x.t }), api.grFamKey({ text: x.tf }));
        (keys[api.nowFamKey('gr', { text: x.t })] ||= []).push(x.t);
    }
    assert.deepEqual(Object.values(keys).filter(v => v.length > 1), []);
    assert.equal(api.nowFamKey('gr', { text: 'Papadopoulou' }), api.nowFamKey('gr', { text: 'Papadopoulos' }));
    assert.deepEqual({ ...api.nowFamForm(D.family.find(x => x.t === 'Makris'), 'f') }.t, 'Makri');
    assert.equal(api.nowFamForm(D.family.find(x => x.t === 'Makris'), 'm').t, 'Makris');
    // Same-name pairs: Giorgos Georgiou and Nikos Nikolaou are kept apart; the kin and same lists name real list names.
    assert.ok(api.grKin('Giorgos', 'Georgiou') && api.grKin('Nikos', 'Papanikolaou') && api.grKin('Ioanna', 'Karagianni') && !api.grKin('Ilias', 'Michailidis'));
    for (const g of api.GR_KIN) for (const t of g.split(' : ')[0].split(' ')) assert.ok(D.m.some(x => x.t === t) || D.f.some(x => x.t === t), t);
    for (const g of api.GR_SAME) for (const t of g.split(' ')) assert.ok(D.m.some(x => x.t === t) || D.f.some(x => x.t === t), t);
    // One switch turns Greek on too; old (default) stays old.
    assert.equal(api.rootEra({ rootEra: { latin: 'now' } }, 'greek'), 'now');
    const oform = { target: 'person', method: 'cache', roots: ['greek'], ckinds: ['common'], parts: ['given', 'family'] };
    assert.ok(api.cacheNames(oform, 20, [], seeded(2030)).every(n => !n.latNow));
    const base = { ...oform, rootEra: api.rootEraClean({ rootEra: { latin: 'now' } }) };
    const same = {};
    api.GR_SAME.forEach((g, i) => g.split(' ').forEach(t => { same[t] = i; }));
    let pairs = 0, women = 0;
    for (const gender of ['any', 'masculine', 'feminine']) for (let b = 0; b < 5; b++) {
        const list = api.cacheNames({ ...base, gender }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        assert.equal(new Set(list.map(n => n.name)).size, 20);
        assert.equal(new Set(list.map(n => api.nowFamKey('gr', n.pieces[1]))).size, 20, list.map(n => n.name).join(', '));
        const seen = new Set();
        for (const n of list) {
            assert.ok(n.latNow === 'gr' && !('latLand' in n) && n.root === 'greek' && n.cache && n.kind === 'common', JSON.stringify(n));
            const [gv, fm] = n.pieces;
            assert.ok(D[n.gender].some(x => x.t === gv.text), gv.text);
            const row = D.family.find(x => x.t === fm.text || x.tf === fm.text);
            assert.ok(row, fm.text);
            assert.equal(fm.text, n.gender === 'f' ? row.tf : row.t, n.name);
            if (n.gender === 'f') women++;
            assert.equal(fm.frags[0].t, fm.text);
            assert.ok(!api.grKin(gv.text, fm.text), n.name);
            if (gender === 'masculine') assert.equal(n.gender, 'm');
            if (gender === 'feminine') assert.equal(n.gender, 'f');
            assert.equal(fm.branch, 'nowgr');
            assert.ok(!api.GR_NOW_NOT.has(n.name.toLowerCase()), n.name);
            const k = same[gv.text];
            if (k !== undefined) { if (seen.has(k)) pairs++; seen.add(k); }
        }
    }
    assert.equal(pairs, 0);
    assert.ok(women >= 100, String(women));
    // Middle names: a second given name of the same gender, not kin to the family name either.
    for (let b = 0; b < 5; b++) for (const n of api.cacheNames({ ...base, parts: ['given', 'middle', 'family'], gender: 'feminine' }, 20, [], seeded(2060 + b))) {
        const [, md, fm] = n.pieces;
        assert.ok(md.role === 'middle' && D.f.some(x => x.t === md.text) && !api.grKin(md.text, fm.text), n.name);
    }
    // A fixed family name stays as written, for women too.
    for (const n of api.cacheNames({ ...base, fixedFamily: 'Papadopoulos', gender: 'feminine' }, 10, [], seeded(2031))) assert.equal(n.pieces[1].text, 'Papadopoulos');
    // Given name only; 🔄 on one part keeps the gender form and never meets its kin.
    const solo = api.cacheNames({ ...base, parts: ['given'] }, 20, [], seeded(2030));
    for (const n of solo) assert.ok(!n.pieces && n.branch === 'nowgr' && n.latNow === 'gr', JSON.stringify(n));
    for (let s = 0; s < 4; s++) {
        const src = api.cacheNames({ ...base, gender: s % 2 ? 'masculine' : 'feminine' }, 1, [], seeded(2036 + s))[0];
        for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) {
            const p = api.cachePiece(src, k, base, [], seeded(2040 + i));
            assert.ok(p && p.text !== src.pieces[k].text, JSON.stringify(p));
            if (k) {
                const row = D.family.find(x => x.t === p.text || x.tf === p.text);
                assert.ok(row && p.text === (src.gender === 'f' ? row.tf : row.t) && !api.grKin(src.pieces[0].text, p.text), p.text);
            } else assert.ok(D[src.gender].some(x => x.t === p.text) && !api.grKin(p.text, src.pieces[1].text), p.text);
        }
    }
    // Merge runs as Split; seven Today roots in Split give each its country.
    assert.equal(api.latMergeOff({ ...base, roots: ['greek', 'slavic'], rootMix: 'merge' }), true);
    const seven = api.cacheNames({ ...base, roots: ['latin', 'germanic', 'norman', 'oldenglish', 'norse', 'celtic', 'greek'], rootMix: 'split' }, 35, [], seeded(2032));
    for (const c of ['it', 'de', 'fr', 'gb', 'sc', 'ce', 'gr']) assert.ok(seven.some(n => n.latNow === c), c);
    // Places and the other kinds of name stay as before.
    const pl = { target: 'place', method: 'cache', roots: ['greek'], kind: 'town' };
    assert.equal(JSON.stringify(api.cacheNames({ ...pl, rootEra: { greek: 'now' } }, 20, [], seeded(2035))), JSON.stringify(api.cacheNames(pl, 20, [], seeded(2035))));
    const roy = { ...oform, ckinds: ['royal'] };
    assert.equal(JSON.stringify(api.cacheNames({ ...roy, rootEra: { greek: 'now' } }, 10, [], seeded(2037))), JSON.stringify(api.cacheNames(roy, 10, [], seeded(2037))));
    // Screens: the country once; Copy all; Found.
    const n = { ...api.nowOne({ ...base, gender: 'feminine' }, 'greek', seeded(5)), form: base };
    assert.equal((api.fragsHtml(n).match(/요즘 그리스/g) || []).length, 1);
    assert.match(en.fragsHtml(n), /Greece today/);
    const rv = api.reviewText([n]);
    assert.match(rv, /Ancient Greek names: Era: Today \(Greece, common names\)/);
    assert.match(rv, /real name list: Greece today/);
    assert.doesNotMatch(rv, /Greek\)/);
    const fe = api.foundEntry(n);
    assert.ok(fe.latNow === 'gr' && !('latLand' in fe) && fe.pieces[1].branch === 'nowgr' && fe.pieces[1].text === n.pieces[1].text);
    assert.doesNotMatch(api.latEraHtml({ ...base, roots: ['greek'] }), /아직 요즘 목록이 없어서/);
    assert.doesNotMatch(api.latEraHtml({ ...base, roots: ['greek', 'slavic'] }), /아직 요즘 목록이 없어서/);
});

test('v0.2.103: a Greek -adis family name is -adou for a woman (Georgiadou, not Georgiadi)', () => {
    const { api } = load({ lang: 'ko' });
    const D = api.GREEK_NOW.gr;
    for (const [m, f] of [['Georgiadis', 'Georgiadou'], ['Antoniadis', 'Antoniadou'], ['Ioannidis', 'Ioannidou'], ['Nikolaidis', 'Nikolaidou'], ['Makris', 'Makri'], ['Manolakis', 'Manolaki']])
        assert.equal(D.family.find(x => x.t === m).tf, f, m);
    assert.ok(!D.family.some(x => /adi$/.test(x.tf)));
    const base = { target: 'person', method: 'cache', roots: ['greek'], ckinds: ['common'], parts: ['given', 'family'], gender: 'feminine', rootEra: { greek: 'now' } };
    for (let b = 0; b < 10; b++) for (const n of api.cacheNames(base, 20, [], seeded(2100 + b))) assert.doesNotMatch(n.pieces[1].text, /adi$/, n.name);
});

test('v0.2.104: Slavic Today gives real Polish names, a woman gets the woman form of an adjective family name (Anna Kowalska, Ewa Nowak)', () => {
    const { api } = load({ lang: 'ko' });
    const en = load({ lang: 'en' }).api;
    const D = api.POLISH_NOW.pl;
    // Data: full forms, Polish letters kept, no doubles, a known origin, no brackets in the meaning.
    assert.ok(D.m.length >= 90 && D.f.length >= 90 && D.family.length >= 120, `${D.m.length} ${D.f.length} ${D.family.length}`);
    const word = /^[A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]+$/;
    for (const list of [D.m, D.f, D.family]) {
        assert.equal(new Set(list.map(x => x.t)).size, list.length);
        for (const x of list) assert.ok(word.test(x.t) && x.en && x.ko && x.from && !/\(/.test(x.en), JSON.stringify(x));
    }
    assert.ok(!D.m.some(x => D.f.some(y => y.t === x.t)));
    for (const x of [...D.m, ...D.f, ...D.family]) assert.ok(api.LAT_FROM[x.from], x.t + ' ' + x.from);
    assert.deepEqual([...api.LAT_FROM.pl], ['Polish', '폴란드어']);
    // Pet forms stay out (Katarzyna, not Kasia); Polish letters stay in.
    assert.ok(!D.m.some(x => /^(Kuba|Tomek|Bartek|Michałek|Jaś|Olek|Wojtek)$/.test(x.t)) && !D.f.some(x => /^(Kasia|Gosia|Basia|Ola|Asia|Zosia|Ania)$/.test(x.t)));
    assert.ok(D.m.some(x => x.t === 'Łukasz') && D.f.some(x => x.t === 'Małgorzata') && D.family.some(x => x.t === 'Wójcik'));
    // Woman forms, checked one ending at a time against real examples (not only against the rule).
    for (const [m, f] of [['Kowalski', 'Kowalska'], ['Wiśniewski', 'Wiśniewska'], ['Zieliński', 'Zielińska'], ['Wysocki', 'Wysocka'],
        ['Czarnecki', 'Czarnecka'], ['Nowacki', 'Nowacka'], ['Zawadzki', 'Zawadzka'], ['Konieczny', 'Konieczna'], ['Biały', 'Biała'], ['Mały', 'Mała']])
        assert.equal(D.family.find(x => x.t === m).tf, f, m);
    for (const t of ['Nowak', 'Wójcik', 'Kowalczyk', 'Mazur', 'Król', 'Zając', 'Duda', 'Sikora', 'Krupa', 'Szulc', 'Kaczmarek'])
        assert.ok(!('tf' in D.family.find(x => x.t === t)), t);
    const fem = m => m.replace(/(sk|ck|dzk)i$/, '$1a').replace(/y$/, 'a');
    const keys = {};
    for (const x of D.family) {
        if (x.tf) assert.ok(word.test(x.tf) && x.tf !== x.t && x.tf === fem(x.t), x.t + '/' + x.tf);
        else assert.ok(!/(ski|cki|dzki|y)$/.test(x.t) && fem(x.t) === x.t, x.t);
        assert.equal(api.plFamKey({ text: x.t }), api.plFamKey({ text: x.tf || x.t }));
        (keys[api.nowFamKey('pl', { text: x.t })] ||= []).push(x.t);
    }
    assert.deepEqual(Object.values(keys).filter(v => v.length > 1), []);
    assert.equal(api.nowFamKey('pl', { text: 'Kowalska' }), api.nowFamKey('pl', { text: 'Kowalski' }));
    assert.equal(api.nowFamForm(D.family.find(x => x.t === 'Kowalski'), 'f').t, 'Kowalska');
    assert.equal(api.nowFamForm(D.family.find(x => x.t === 'Kowalski'), 'm').t, 'Kowalski');
    assert.equal(api.nowFamForm(D.family.find(x => x.t === 'Nowak'), 'f').t, 'Nowak');
    // Same-name pairs: Piotr Piotrowski and Paweł Pawlak are kept apart; the kin and same lists name real list names.
    assert.ok(api.plKin('Piotr', 'Piotrowski') && api.plKin('Paweł', 'Pawlak') && api.plKin('Jan', 'Jankowska') && api.plKin('Kalina', 'Kalinowska')
        && api.plKin('Michalina', 'Michalak') && !api.plKin('Marek', 'Marciniak') && !api.plKin('Zofia', 'Kowalska'));
    for (const g of api.PL_KIN) for (const t of g.split(' : ')[0].split(' ')) assert.ok(D.m.some(x => x.t === t) || D.f.some(x => x.t === t), t);
    for (const g of api.PL_SAME) for (const t of g.split(' ')) assert.ok(D.m.some(x => x.t === t) || D.f.some(x => x.t === t), t);
    for (const n of ['Jan Kowalski', 'Anna Nowak', 'Robert Lewandowski', 'Iga Świątek', 'Anna Lewandowska']) assert.ok(api.PL_NOW_NOT.has(n.toLowerCase()), n);
    // One switch turns Slavic on too; old (default) stays old.
    assert.equal(api.rootEra({ rootEra: { latin: 'now' } }, 'slavic'), 'now');
    const oform = { target: 'person', method: 'cache', roots: ['slavic'], ckinds: ['common'], parts: ['given', 'family'] };
    assert.ok(api.cacheNames(oform, 20, [], seeded(2030)).every(n => !n.latNow));
    const base = { ...oform, rootEra: api.rootEraClean({ rootEra: { latin: 'now' } }) };
    const same = {};
    api.PL_SAME.forEach((g, i) => g.split(' ').forEach(t => { same[t] = i; }));
    let pairs = 0, women = 0, womanForm = 0;
    for (const gender of ['any', 'masculine', 'feminine']) for (let b = 0; b < 5; b++) {
        const list = api.cacheNames({ ...base, gender }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        assert.equal(new Set(list.map(n => n.name)).size, 20);
        assert.equal(new Set(list.map(n => api.nowFamKey('pl', n.pieces[1]))).size, 20, list.map(n => n.name).join(', '));
        const seen = new Set();
        for (const n of list) {
            assert.ok(n.latNow === 'pl' && !('latLand' in n) && n.root === 'slavic' && n.cache && n.kind === 'common', JSON.stringify(n));
            const [gv, fm] = n.pieces;
            assert.ok(D[n.gender].some(x => x.t === gv.text), gv.text);
            const row = D.family.find(x => x.t === fm.text || x.tf === fm.text);
            assert.ok(row, fm.text);
            assert.equal(fm.text, n.gender === 'f' && row.tf ? row.tf : row.t, n.name);
            if (n.gender === 'f') { women++; if (row.tf) womanForm++; }
            assert.equal(fm.frags[0].t, fm.text);
            assert.ok(!api.plKin(gv.text, fm.text), n.name);
            if (gender === 'masculine') assert.equal(n.gender, 'm');
            if (gender === 'feminine') assert.equal(n.gender, 'f');
            assert.equal(fm.branch, 'nowpl');
            assert.ok(!api.PL_NOW_NOT.has(n.name.toLowerCase()), n.name);
            const k = same[gv.text];
            if (k !== undefined) { if (seen.has(k)) pairs++; seen.add(k); }
        }
    }
    assert.equal(pairs, 0);
    assert.ok(women >= 100 && womanForm >= 30, `${women} ${womanForm}`);
    // Middle names: a second given name of the same gender, not kin to the family name either.
    for (let b = 0; b < 5; b++) for (const n of api.cacheNames({ ...base, parts: ['given', 'middle', 'family'], gender: 'masculine' }, 20, [], seeded(2060 + b))) {
        const [, md, fm] = n.pieces;
        assert.ok(md.role === 'middle' && D.m.some(x => x.t === md.text) && !api.plKin(md.text, fm.text), n.name);
    }
    // A fixed family name stays as written, for women too.
    for (const n of api.cacheNames({ ...base, fixedFamily: 'Kowalski', gender: 'feminine' }, 10, [], seeded(2031))) assert.equal(n.pieces[1].text, 'Kowalski');
    // Given name only; 🔄 on one part keeps the gender form and never meets its kin.
    const solo = api.cacheNames({ ...base, parts: ['given'] }, 20, [], seeded(2030));
    for (const n of solo) assert.ok(!n.pieces && n.branch === 'nowpl' && n.latNow === 'pl', JSON.stringify(n));
    for (let s = 0; s < 4; s++) {
        const src = api.cacheNames({ ...base, gender: s % 2 ? 'masculine' : 'feminine' }, 1, [], seeded(2036 + s))[0];
        for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) {
            const p = api.cachePiece(src, k, base, [], seeded(2040 + i));
            assert.ok(p && p.text !== src.pieces[k].text, JSON.stringify(p));
            if (k) {
                const row = D.family.find(x => x.t === p.text || x.tf === p.text);
                assert.ok(row && p.text === (src.gender === 'f' && row.tf ? row.tf : row.t) && !api.plKin(src.pieces[0].text, p.text), p.text);
            } else assert.ok(D[src.gender].some(x => x.t === p.text) && !api.plKin(p.text, src.pieces[1].text), p.text);
        }
    }
    // Merge runs as Split; all eight Western roots in Split give each its country.
    assert.equal(api.latMergeOff({ ...base, roots: ['greek', 'slavic'], rootMix: 'merge' }), true);
    const eight = api.cacheNames({ ...base, roots: ['latin', 'germanic', 'norman', 'oldenglish', 'norse', 'celtic', 'greek', 'slavic'], rootMix: 'split' }, 40, [], seeded(2032));
    for (const c of ['it', 'de', 'fr', 'gb', 'sc', 'ce', 'gr', 'pl']) assert.ok(eight.some(n => n.latNow === c), c);
    // Places and the other kinds of name stay as before.
    const pl = { target: 'place', method: 'cache', roots: ['slavic'], kind: 'town' };
    assert.equal(JSON.stringify(api.cacheNames({ ...pl, rootEra: { slavic: 'now' } }, 20, [], seeded(2035))), JSON.stringify(api.cacheNames(pl, 20, [], seeded(2035))));
    const roy = { ...oform, ckinds: ['royal'] };
    assert.equal(JSON.stringify(api.cacheNames({ ...roy, rootEra: { slavic: 'now' } }, 10, [], seeded(2037))), JSON.stringify(api.cacheNames(roy, 10, [], seeded(2037))));
    // Screens: the country once; Copy all; Found.
    const n = { ...api.nowOne({ ...base, gender: 'feminine' }, 'slavic', seeded(5)), form: base };
    assert.equal((api.fragsHtml(n).match(/요즘 폴란드/g) || []).length, 1);
    assert.match(en.fragsHtml(n), /Poland today/);
    const rv = api.reviewText([n]);
    assert.match(rv, /Slavic names: Era: Today \(Poland, common names\)/);
    assert.match(rv, /real name list: Poland today/);
    assert.doesNotMatch(rv, /Polish\)/);
    const fe = api.foundEntry(n);
    assert.ok(fe.latNow === 'pl' && !('latLand' in fe) && fe.pieces[1].branch === 'nowpl' && fe.pieces[1].text === n.pieces[1].text);
    // Every Western root has a Today list now: the "not yet" note never shows.
    const all = ['latin', 'germanic', 'norman', 'oldenglish', 'norse', 'celtic', 'greek', 'slavic'];
    assert.doesNotMatch(api.latEraHtml({ ...base, roots: all }), /아직 요즘 목록이 없어서/);
    assert.doesNotMatch(en.latEraHtml({ ...base, roots: all }), /No Today list yet/);
    assert.match(api.latEraHtml({ ...base, roots: ['slavic'] }), /어느 나라 이름인지는 fragments 줄에 나와요/);
});

test('v0.2.105: Spain and Portugal Today lists are real names with two family names (Lucia Fernandez Ruiz, Joao Pereira Costa)', () => {
    const { api } = load({ lang: 'ko' });
    const ES = api.SPANISH_NOW.es, PT = api.PORTUGUESE_NOW.pt;
    assert.ok(ES.m.length >= 90 && ES.f.length >= 90 && ES.family.length >= 100, `${ES.m.length} ${ES.f.length} ${ES.family.length}`);
    assert.ok(PT.m.length >= 85 && PT.f.length >= 80 && PT.family.length >= 100, `${PT.m.length} ${PT.f.length} ${PT.family.length}`);
    const word = /^[A-ZÁÉÍÓÚÑÂÊÔÃÕÇ][a-záéíóúñüâêôãõç]+$/;
    for (const D of [ES, PT]) {
        for (const list of [D.m, D.f, D.family]) {
            assert.equal(new Set(list.map(x => x.t)).size, list.length);
            for (const x of list) assert.ok(word.test(x.t) && x.en && x.ko && x.from && !/\(/.test(x.en) && api.LAT_FROM[x.from], JSON.stringify(x));
        }
        assert.ok(!D.m.some(x => D.f.some(y => y.t === x.t)));
        // One list never holds two spellings of one family name (Fernandez / Fernandes are one key).
        const keys = D.family.map(x => api.ibFamKey({ text: x.t }));
        assert.equal(new Set(keys).size, keys.length);
    }
    assert.deepEqual([...api.LAT_FROM.pt], ['Portuguese', '포르투갈어']);
    assert.equal(api.ibFamKey({ text: 'Fernández' }), api.ibFamKey({ text: 'Fernandes' }));
    assert.equal(api.ibFamKey({ text: 'López' }), api.ibFamKey({ text: 'Lopes' }));
    assert.notEqual(api.ibFamKey({ text: 'Sanz' }), api.ibFamKey({ text: 'Sánchez' }));
    // Every name in a same-name group is in a list.
    const given = new Set([...ES.m, ...ES.f, ...PT.m, ...PT.f].map(x => x.t));
    for (const g of api.IB_SAME) for (const t of g.split(' ')) assert.ok(given.has(t), t);
    // Given name and a family name made from it are kept apart.
    for (const [g, f] of [['Fernando', 'Fernández'], ['Gonçalo', 'Gonçalves'], ['Nuno', 'Nunes'], ['Pedro', 'Pires'], ['Diego', 'Díaz'], ['Martim', 'Martins']])
        assert.ok(api.ibKin(g, f), g + ' ' + f);
    assert.ok(!api.ibKin('Lucía', 'Fernández') && !api.ibKin('Mateo', 'Costa'));
});

test('v0.2.105: Latin countries chips pick the country, one per name; only Italy on keeps the old names', () => {
    const { api } = load({ lang: 'ko' });
    const base = { target: 'person', method: 'cache', roots: ['latin'], ckinds: ['common'], rootEra: { latin: 'now' }, parts: ['given', 'family'], gender: 'any' };
    assert.deepEqual([...api.pickedLatLands({})], ['it']);
    assert.deepEqual([...api.pickedLatLands({ latLands: [] })], ['it']);
    assert.deepEqual([...api.pickedLatLands({ latLands: ['pt', 'xx', 'es'] })], ['es', 'pt']);
    assert.equal(JSON.stringify(api.cacheNames({ ...base, latLands: ['it'] }, 10, [], seeded(2030))), JSON.stringify(api.cacheNames(base, 10, [], seeded(2030))));
    for (const c of ['es', 'pt']) {
        const r = api.cacheNames({ ...base, latLands: [c] }, 20, [], seeded(2030));
        assert.ok(r.every(n => n.latNow === c && n.pieces.filter(p => p.role === 'family').length === 2), c);
        const D = c === 'es' ? api.SPANISH_NOW.es : api.PORTUGUESE_NOW.pt;
        for (const n of r) {
            const fams = n.pieces.filter(p => p.role === 'family');
            assert.ok(fams.every(p => D.family.some(x => x.t === p.text)), n.name);
            assert.notEqual(api.ibFamKey(fams[0]), api.ibFamKey(fams[1]), n.name);
            assert.equal(n.pieces[n.pieces.length - 1].branch, c === 'es' ? 'nowes' : 'nowpt');
        }
    }
    let seen = new Set();
    for (let b = 0; b < 30; b++) for (const n of api.cacheNames({ ...base, latLands: ['it', 'es', 'pt'] }, 10, [], seeded(500 + b))) seen.add(n.latNow);
    assert.deepEqual([...seen].sort(), ['es', 'it', 'pt']);
    // A family name typed in is the one people go by: first in Spain, last in Portugal.
    for (const n of api.cacheNames({ ...base, latLands: ['es', 'pt'], fixedFamily: 'Vela' }, 20, [], seeded(2030))) {
        const fams = n.pieces.filter(p => p.role === 'family');
        assert.equal(fams.length, 2);
        assert.equal((n.latNow === 'es' ? fams[0] : fams[1]).text, 'Vela', n.name);
        assert.ok(fams.filter(p => p.fixed).length === 1);
    }
    // Given name only: no family names.
    assert.ok(api.cacheNames({ ...base, parts: ['given'], latLands: ['es'] }, 10, [], seeded(2030)).every(n => !n.pieces && n.latNow === 'es'));
    // Famous pairs, kin pairs and the same family twice stay out over many lists.
    for (let b = 0; b < 40; b++) {
        const r = api.cacheNames({ ...base, latLands: ['es', 'pt'], gender: b % 2 ? 'feminine' : 'masculine' }, 20, [], seeded(4040 + b));
        const keys = [];
        for (const n of r) {
            const g = n.pieces[0].text, fams = n.pieces.filter(p => p.role === 'family');
            const NOT = n.latNow === 'es' ? api.ES_NOW_NOT : api.PT_NOW_NOT;
            assert.ok(!fams.some(f => NOT.has(`${g} ${f.text}`.toLowerCase()) || api.ibKin(g, f.text)), n.name);
            for (const f of fams) keys.push(api.nowFamKey(n.latNow, f));
        }
        assert.equal(new Set(keys).size, keys.length);
    }
});

test('v0.2.105: each of the two family names rerolls on its own, keeping the other and the country', () => {
    const { api } = load({ lang: 'ko' });
    const form = { target: 'person', method: 'cache', roots: ['latin'], ckinds: ['common'], rootEra: { latin: 'now' }, parts: ['given', 'family'], gender: 'feminine', latLands: ['pt'] };
    const [n] = api.cacheNames(form, 1, [], seeded(11));
    for (const k of [1, 2]) {
        const out = api.latinNowPiece(n, k, [], seeded(7));
        assert.ok(out && out.role === 'family' && out.text !== n.pieces[k].text, String(k));
        assert.ok(api.PORTUGUESE_NOW.pt.family.some(x => x.t === out.text));
        const other = n.pieces[3 - k];
        assert.notEqual(api.ibFamKey(out), api.ibFamKey(other));
    }
    const g = api.latinNowPiece(n, 0, [], seeded(7));
    assert.ok(api.PORTUGUESE_NOW.pt.f.some(x => x.t === g.text));
});

test('v0.2.105: Latin countries row shows under the Era row with Latin on Today, and Copy all names the countries', () => {
    const { api } = load({ lang: 'ko' });
    const en = load({ lang: 'en' }).api;
    const form = { target: 'person', method: 'cache', roots: ['latin'], ckinds: ['common'], rootEra: { latin: 'now' }, latLands: ['es', 'pt'], parts: ['given', 'family'] };
    assert.ok(api.latLandShow(form));
    assert.ok(!api.latLandShow({ ...form, rootEra: {} }));
    assert.ok(!api.latLandShow({ ...form, roots: ['germanic'] }));
    assert.ok(!api.latLandShow({ ...form, target: 'place' }));
    const html = api.latEraHtml(form);
    assert.match(html, /id="tbd_latland"/);
    assert.match(html, /라틴 나라 \(요즘\)/);
    assert.match(html, /data-chip="latland" data-v="es" aria-pressed="true">스페인/);
    assert.match(html, /data-chip="latland" data-v="it" aria-pressed="false">이탈리아/);
    assert.match(en.latLandHtml(form), /Latin countries \(Today\)[\s\S]*Portugal[\s\S]*two family names/);
    assert.match(api.latLandHtml({ ...form, rootEra: {} }), /id="tbd_latland" hidden/);
    const r = en.cacheNames(form, 3, [], seeded(2030));
    en.setResults(r);
    const text = en.reviewText();
    assert.match(text, /real name list: (Spain|Portugal) today/);
    assert.ok(r.every(n => /^(Spain|Portugal) today$/.test({ nowes: 'Spain today', nowpt: 'Portugal today' }[n.pieces[n.pieces.length - 1].branch])));
    assert.match(en.reviewFormLine(form), /Latin names: Era: Today \(Spain, Portugal, common names\)/);
    assert.match(en.reviewFormLine({ ...form, latLands: undefined }), /Latin names: Era: Today \(Italy, common names\)/);
});

test('v0.2.106: Czech and Russian Today lists are real names with the woman form of a family name (Tereza Prochazkova, Darya Morozova)', () => {
    const { api } = load({ lang: 'ko' });
    const CZ = api.CZECH_NOW.cz, RU = api.RUSSIAN_NOW.ru;
    assert.ok(CZ.m.length >= 75 && CZ.f.length >= 75 && CZ.family.length >= 95, `${CZ.m.length} ${CZ.f.length} ${CZ.family.length}`);
    assert.ok(RU.m.length >= 75 && RU.f.length >= 70 && RU.family.length >= 110, `${RU.m.length} ${RU.f.length} ${RU.family.length}`);
    const czWord = /^[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ][a-záčďéěíňóřšťúůýž]+$/, ruWord = /^[A-Z][a-z]+$/;
    for (const [D, word] of [[CZ, czWord], [RU, ruWord]]) {
        for (const list of [D.m, D.f, D.family]) {
            assert.equal(new Set(list.map(x => x.t)).size, list.length);
            for (const x of list) assert.ok(word.test(x.t) && (!x.tf || word.test(x.tf)) && x.en && x.ko && x.from && !/\(/.test(x.en) && api.LAT_FROM[x.from], JSON.stringify(x));
        }
        assert.ok(!D.m.some(x => D.f.some(y => y.t === x.t)));
        const keys = D.family.map(x => api.slFamKey({ text: x.t }));
        assert.equal(new Set(keys).size, keys.length);
    }
    assert.deepEqual([...api.LAT_FROM.cz], ['Czech', '체코어']);
    assert.deepEqual([...api.LAT_FROM.ru], ['Russian', '러시아어']);
    // Czech: every family name has a woman form (-ý → -á, -a → -ová, -ek → -ková, -ec → -cová, else + -ová; Kadlecová keeps its e).
    for (const x of CZ.family) {
        const t = x.t;
        const rule = /ý$/.test(t) ? t.replace(/ý$/, 'á') : /a$/.test(t) ? t.replace(/a$/, 'ová') : /něk$/.test(t) ? t.replace(/něk$/, 'ňková')
            : /ek$/.test(t) ? t.replace(/ek$/, 'ková') : /ec$/.test(t) && t !== 'Kadlec' ? t.replace(/ec$/, 'cová') : t + 'ová';
        assert.equal(x.tf, rule, t);
    }
    for (const [m, f] of [['Novák', 'Nováková'], ['Černý', 'Černá'], ['Procházka', 'Procházková'], ['Němec', 'Němcová'], ['Hájek', 'Hájková'], ['Vaněk', 'Vaňková']])
        assert.ok(CZ.family.some(x => x.t === m && x.tf === f), m);
    // Russian: -ov / -ev / -in + a, -sky → -skaya; -ykh / -ikh / -enko stay the same.
    for (const x of RU.family) {
        if (/(ykh|ikh|enko)$/.test(x.t)) assert.ok(!x.tf, x.t);
        else assert.equal(x.tf, /sky$/.test(x.t) ? x.t.replace(/sky$/, 'skaya') : x.t + 'a', x.t);
    }
    // Every man's name gives a father's name for a son and a daughter.
    assert.equal(api.RU_PATRO.m.length, RU.m.length);
    assert.equal(api.RU_PATRO.f.length, RU.m.length);
    for (const [g, pm, pf] of [['Ivan', 'Ivanovich', 'Ivanovna'], ['Ilya', 'Ilyich', 'Ilyinichna'], ['Sergei', 'Sergeyevich', 'Sergeyevna'], ['Lev', 'Lvovich', 'Lvovna'], ['Nikita', 'Nikitich', 'Nikitichna']])
        assert.ok(RU.m.some(x => x.t === g && x.pm === pm && x.pf === pf), g);
    assert.ok(api.RU_PATRO.m.every(x => /(ich)$/.test(x.t) && /\(.+\)/.test(x.en)) && api.RU_PATRO.f.every(x => /(na)$/.test(x.t)));
    // Given name (or the father's name) and a family name made from it are kept apart.
    for (const [g, f] of [['Petr', 'Pešková'], ['Jan', 'Janda'], ['Tomáš', 'Tůma'], ['Jakub', 'Kubát']]) assert.ok(api.czKin(g, f), g + ' ' + f);
    for (const [g, f] of [['Pyotr', 'Petrov'], ['Ivan', 'Ivanova'], ['Ivanovich', 'Ivanov'], ['Sergeyevna', 'Sergeyeva'], ['Ilyich', 'Ilyin']]) assert.ok(api.ruKin(g, f), g + ' ' + f);
    assert.ok(!api.czKin('Tereza', 'Novák') && !api.ruKin('Darya', 'Morozova') && !api.ruKin('Ivanovich', 'Sokolov'));
    // One family across Poland and Czechia; the man's and the woman's form are one family.
    assert.equal(api.slFamKey({ text: 'Novák' }), api.nowFamKey('pl', { text: 'Nowak' }));
    assert.equal(api.slFamKey({ text: 'Nováková' }), api.slFamKey({ text: 'Novák' }));
    assert.equal(api.slFamKey({ text: 'Uspenskaya' }), api.slFamKey({ text: 'Uspensky' }));
    // Same-name lines start with the Polish form; the rest are in the Czech or Russian lists.
    const pl = new Set([...api.POLISH_NOW.pl.m, ...api.POLISH_NOW.pl.f].map(x => x.t));
    const other = new Set([CZ, RU, api.UKRAINIAN_NOW.ua, api.SERBIAN_NOW.rs, api.BULGARIAN_NOW.bg].flatMap(D => [...D.m, ...D.f]).map(x => x.t));
    for (const g of api.SL_SAME) { const [c, ...rest] = g.split(' '); assert.ok(pl.has(c), c); for (const t of rest) assert.ok(other.has(t), t); }
    const head = (c, t) => [...api.latNowHeads({ latNow: c, name: t })][0];
    assert.equal(head('cz', 'Petr'), head('pl', 'Piotr'));
    assert.equal(head('ru', 'Pyotr'), head('pl', 'Piotr'));
    assert.equal(head('cz', 'Hana'), head('pl', 'Anna'));
    assert.notEqual(head('ru', 'Yury'), head('ru', 'Georgy'));
    assert.ok(api.CZ_NOW_NOT.has('jan novák') && api.RU_NOW_NOT.has('ivan ivanov') && api.RU_NOW_NOT.has('vladimir putin'));
});

test('v0.2.106: Slavic countries chips pick Poland, Czechia or Russia, one per name; only Poland on keeps the old names', () => {
    const { api } = load({ lang: 'ko' });
    const base = { target: 'person', method: 'cache', roots: ['slavic'], ckinds: ['common'], rootEra: { slavic: 'now' }, parts: ['given', 'family'], gender: 'any' };
    assert.deepEqual([...api.pickedSlavLands({})], ['pl']);
    assert.deepEqual([...api.pickedSlavLands({ slavLands: ['ru', 'xx', 'cz'] })], ['cz', 'ru']);
    assert.equal(JSON.stringify(api.cacheNames({ ...base, slavLands: ['pl'] }, 10, [], seeded(2030))), JSON.stringify(api.cacheNames(base, 10, [], seeded(2030))));
    for (const c of ['cz', 'ru']) {
        const D = c === 'cz' ? api.CZECH_NOW.cz : api.RUSSIAN_NOW.ru;
        for (const gender of ['masculine', 'feminine']) {
            const r = api.cacheNames({ ...base, slavLands: [c], gender }, 20, [], seeded(2030));
            for (const n of r) {
                assert.equal(n.latNow, c);
                const g = n.pieces[0], f = n.pieces[1];
                assert.ok(D[gender === 'feminine' ? 'f' : 'm'].some(x => x.t === g.text), n.name);
                const row = D.family.find(x => x.t === f.text || x.tf === f.text);
                assert.ok(row, n.name);
                assert.equal(f.text, gender === 'feminine' && row.tf ? row.tf : row.t, n.name);
                assert.equal(f.branch, c === 'cz' ? 'nowcz' : 'nowru');
            }
        }
    }
    // Russian middle name: the father's name, in the son's or the daughter's form.
    for (const gender of ['masculine', 'feminine']) {
        const r = api.cacheNames({ ...base, slavLands: ['ru'], gender, parts: ['given', 'middle', 'family'] }, 20, [], seeded(77));
        for (const n of r) {
            const mid = n.pieces.find(p => p.role === 'middle');
            assert.ok(api.RU_PATRO[gender === 'feminine' ? 'f' : 'm'].some(x => x.t === mid.text), n.name);
            assert.match(mid.frags[0].ko, /^아버지 이름 \(/);
        }
        // 🔄 on the middle name gives another father's name of the same form.
        const out = api.latinNowPiece(r[0], 1, [], seeded(7));
        assert.ok(out && out.text !== r[0].pieces[1].text && api.RU_PATRO[gender === 'feminine' ? 'f' : 'm'].some(x => x.t === out.text));
    }
    // A Czech middle name is a second given name, as before.
    for (const n of api.cacheNames({ ...base, slavLands: ['cz'], parts: ['given', 'middle', 'family'] }, 10, [], seeded(77)))
        assert.ok([...api.CZECH_NOW.cz.m, ...api.CZECH_NOW.cz.f].some(x => x.t === n.pieces[1].text), n.name);
    let seen = new Set();
    for (let b = 0; b < 30; b++) for (const n of api.cacheNames({ ...base, slavLands: ['pl', 'cz', 'ru'] }, 10, [], seeded(500 + b))) seen.add(n.latNow);
    assert.deepEqual([...seen].sort(), ['cz', 'pl', 'ru']);
    // Famous pairs, kin pairs and the same family twice stay out over many lists.
    for (let b = 0; b < 40; b++) {
        const r = api.cacheNames({ ...base, slavLands: ['pl', 'cz', 'ru'], parts: ['given', 'middle', 'family'], gender: b % 2 ? 'feminine' : 'masculine' }, 20, [], seeded(4040 + b));
        const keys = [], heads = [];
        for (const n of r) {
            const g = n.pieces[0].text, m = n.pieces[1].text, f = n.pieces[2];
            const NOT = { pl: api.PL_NOW_NOT, cz: api.CZ_NOW_NOT, ru: api.RU_NOW_NOT }[n.latNow];
            const KIN = { pl: api.plKin, cz: api.czKin, ru: api.ruKin }[n.latNow];
            assert.ok(!NOT.has(`${g} ${f.text}`.toLowerCase()) && !KIN(g, f.text) && !KIN(m, f.text), n.name);
            keys.push(api.nowFamKey(n.latNow, f));
            heads.push(...new Set(api.latNowHeads(n)));
        }
        assert.equal(new Set(keys).size, keys.length);
        assert.equal(new Set(heads).size, heads.length);
    }
    // Given name only.
    assert.ok(api.cacheNames({ ...base, parts: ['given'], slavLands: ['ru'] }, 10, [], seeded(2030)).every(n => !n.pieces && n.latNow === 'ru' && n.branch === 'nowru'));
    // A family name typed in stays as typed.
    assert.ok(api.cacheNames({ ...base, slavLands: ['cz'], fixedFamily: 'Vela', gender: 'feminine' }, 10, [], seeded(2030)).every(n => n.pieces[1].text === 'Vela'));
});

test('v0.2.106: Celtic and Norse country chips keep every land on by default and pick lands when some are off', () => {
    const { api } = load({ lang: 'ko' });
    const base = { target: 'person', method: 'cache', roots: ['norse', 'celtic'], ckinds: ['common'], rootEra: { norse: 'now' }, parts: ['given', 'family'], gender: 'any' };
    assert.deepEqual([...api.pickedLands({}, 'norse')], ['n', 's', 'd']);
    assert.deepEqual([...api.pickedLands({}, 'celtic')], ['i', 'w']);
    assert.equal(JSON.stringify(api.cacheNames({ ...base, scLands: ['n', 's', 'd'], ceLands: ['w', 'i'] }, 20, [], seeded(2030))), JSON.stringify(api.cacheNames(base, 20, [], seeded(2030))));
    for (let b = 0; b < 10; b++) {
        const r = api.cacheNames({ ...base, scLands: ['s'], ceLands: ['w'] }, 20, [], seeded(300 + b));
        for (const n of r) assert.equal(n.latLand, n.latNow === 'sc' ? 's' : 'w', n.name);
    }
    const r2 = api.cacheNames({ ...base, scLands: ['d', 'n'] }, 20, [], seeded(5));
    assert.ok(r2.filter(n => n.latNow === 'sc').every(n => n.latLand === 'd' || n.latLand === 'n'));
});

test('v0.2.106: country rows show under the Era row with their root on Today, and Copy all names the countries', () => {
    const { api } = load({ lang: 'ko' });
    const en = load({ lang: 'en' }).api;
    const form = { target: 'person', method: 'cache', roots: ['slavic', 'norse'], ckinds: ['common'], rootEra: { slavic: 'now' }, slavLands: ['cz', 'ru'], scLands: ['s'], parts: ['given', 'family'] };
    assert.ok(api.landShow(form, 'slavic') && api.landShow(form, 'norse') && !api.landShow(form, 'celtic'));
    assert.ok(!api.landShow({ ...form, rootEra: {} }, 'slavic'));
    assert.ok(!api.landShow({ ...form, target: 'place' }, 'slavic'));
    const html = api.latEraHtml(form);
    assert.match(html, /id="tbd_slavland"/);
    assert.match(html, /슬라브 나라 \(요즘\)/);
    assert.match(html, /data-chip="slavland" data-v="cz" aria-pressed="true">체코/);
    assert.match(html, /data-chip="slavland" data-v="pl" aria-pressed="false">폴란드/);
    assert.match(html, /id="tbd_scland"><div class="tbd-chips-label">북유럽 나라 \(요즘\)/);
    assert.match(html, /data-chip="scland" data-v="s" aria-pressed="true">스웨덴/);
    assert.match(html, /id="tbd_celand" hidden/);
    assert.match(html, /아버지 이름이 들어가요/);
    assert.match(en.landRowHtml(form, 'slavic'), /Slavic countries \(Today\)[\s\S]*Czechia[\s\S]*middle name is the father/);
    assert.match(en.reviewFormLine(form), /Slavic names: Era: Today \(Czechia, Russia, common names\)/);
    assert.match(en.reviewFormLine(form), /Norse names: Era: Today \(Sweden, common names\)/);
    const plain = en.reviewFormLine({ ...form, slavLands: undefined, scLands: undefined });
    assert.match(plain, /Slavic names: Era: Today \(Poland, common names\)/);
    assert.match(plain, /Norse names: Era: Today \(Scandinavia, common names\)/);
    const r = en.cacheNames({ ...form, roots: ['slavic'] }, 3, [], seeded(2030));
    en.setResults(r);
    assert.match(en.reviewText(), /real name list: (Czechia|Russia) today/);
});

test('v0.2.108: Ukrainian, Serbian and Bulgarian Today lists are real names with the right woman form and father\'s name', () => {
    const { api } = load({ lang: 'ko' });
    const UA = api.UKRAINIAN_NOW.ua, RS = api.SERBIAN_NOW.rs, BG = api.BULGARIAN_NOW.bg;
    for (const [D, m, f, fam] of [[UA, 75, 70, 110], [RS, 75, 65, 90], [BG, 70, 70, 100]])
        assert.ok(D.m.length >= m && D.f.length >= f && D.family.length >= fam, `${D.m.length} ${D.f.length} ${D.family.length}`);
    const latin = /^[A-Z][a-z]+$/, rsWord = /^[A-ZČĆĐŠŽ][a-zčćđšž]+$/;
    for (const [D, word] of [[UA, latin], [RS, rsWord], [BG, latin]]) {
        for (const list of [D.m, D.f, D.family]) {
            assert.equal(new Set(list.map(x => x.t)).size, list.length);
            for (const x of list) assert.ok(word.test(x.t) && (!x.tf || word.test(x.tf)) && x.en && x.ko && !/\(/.test(x.en) && api.LAT_FROM[x.from], JSON.stringify(x));
        }
        assert.ok(!D.m.some(x => D.f.some(y => y.t === x.t)));
        const keys = D.family.map(x => api.slFamKey({ text: x.t }));
        assert.equal(new Set(keys).size, keys.length);
    }
    assert.deepEqual([...api.LAT_FROM.ua], ['Ukrainian', '우크라이나어']);
    // Ukraine: -yi → -a (Kovalskyi / Kovalska, Chornyi / Chorna); -enko, -uk, -chuk and the rest stay the same.
    for (const x of UA.family) assert.equal(x.tf, /yi$/.test(x.t) ? x.t.replace(/yi$/, 'a') : undefined, x.t);
    for (const [mf, ff] of [['Kovalskyi', 'Kovalska'], ['Chornyi', 'Chorna']]) assert.ok(UA.family.some(x => x.t === mf && x.tf === ff), mf);
    assert.ok(UA.family.some(x => x.t === 'Shevchenko' && !x.tf) && UA.family.some(x => x.t === 'Kovalchuk' && !x.tf));
    // Serbia: -ić is the same for a man and a woman.
    assert.ok(RS.family.every(x => !x.tf));
    // Bulgaria: -ov / -ev + a.
    for (const x of BG.family) { assert.match(x.t, /(ov|ev)$/); assert.equal(x.tf, x.t + 'a'); }
    // Every Ukrainian and Bulgarian man's name gives a father's name; a Serbian one doesn't.
    for (const [D, P, c] of [[UA, api.UA_PATRO, 'ua'], [BG, api.BG_PATRO, 'bg']]) {
        assert.equal(P.m.length, D.m.length); assert.equal(P.f.length, D.m.length);
        assert.equal(api.PATRO[c], P);
    }
    assert.ok(!api.PATRO.rs && api.PATRO.ru === api.RU_PATRO);
    assert.ok(api.UA_PATRO.m.every(x => /(ych|Illich)$/.test(x.t)) && api.UA_PATRO.f.every(x => /vna$/.test(x.t)));
    assert.ok(api.BG_PATRO.m.every(x => /(ov|ev)$/.test(x.t)) && api.BG_PATRO.f.every(x => /(ova|eva)$/.test(x.t)));
    for (const [g, pm, pf] of [['Oleksandr', 'Oleksandrovych', 'Oleksandrivna'], ['Mykola', 'Mykolaiovych', 'Mykolaivna'], ['Illia', 'Illich', 'Illivna'], ['Hryhorii', 'Hryhorovych', 'Hryhorivna'], ['Lev', 'Lvovych', 'Lvivna']])
        assert.ok(UA.m.some(x => x.t === g && x.pm === pm && x.pf === pf), g);
    for (const [g, pm, pf] of [['Georgi', 'Georgiev', 'Georgieva'], ['Nikolay', 'Nikolaev', 'Nikolaeva'], ['Mihail', 'Mihaylov', 'Mihaylova'], ['Iliya', 'Iliev', 'Ilieva']])
        assert.ok(BG.m.some(x => x.t === g && x.pm === pm && x.pf === pf), g);
    // Kin pairs: given name or father's name with a family name made from it.
    for (const [g, f] of [['Petro', 'Petrenko'], ['Ivan', 'Ivashchenko'], ['Oleksandrivna', 'Oleksiuk'], ['Taras', 'Tarasiuk']]) assert.ok(api.uaKin(g, f), g + ' ' + f);
    for (const [g, f] of [['Jovan', 'Jovanović'], ['Petar', 'Perić'], ['Vuk', 'Vuković'], ['Đorđe', 'Đurić']]) assert.ok(api.rsKin(g, f), g + ' ' + f);
    for (const [g, f] of [['Ivan', 'Yankov'], ['Georgiev', 'Georgieva'], ['Petar', 'Peev'], ['Hristova', 'Hristov']]) assert.ok(api.bgKin(g, f), g + ' ' + f);
    assert.ok(!api.uaKin('Olena', 'Kovalska') && !api.rsKin('Milica', 'Petrović') && !api.bgKin('Gergana', 'Ivanova'));
    // A family name in two lists is one family (Kovalenko: Russia and Ukraine, Ivanov / Ivanova: Russia and Bulgaria).
    assert.equal(api.slFamKey({ text: 'Kovalenko' }), 'ru:kovalenko');
    assert.equal(api.slFamKey({ text: 'Ivanova' }), api.slFamKey({ text: 'Ivanov' }));
    assert.equal(api.slFamKey({ text: 'Novák' }), api.nowFamKey('pl', { text: 'Nowak' }));
    // Same name across the lists: Piotr / Petro / Petar, Dmitry / Dmytro / Dimitar.
    const head = (c, t) => [...api.latNowHeads({ latNow: c, name: t })][0];
    assert.equal(head('ua', 'Petro'), head('pl', 'Piotr'));
    assert.equal(head('rs', 'Petar'), head('pl', 'Piotr'));
    assert.equal(head('bg', 'Petar'), head('ru', 'Pyotr'));
    assert.equal(head('ua', 'Dmytro'), head('ru', 'Dmitry'));
    assert.equal(head('bg', 'Dimitar'), head('rs', 'Dimitrije'));
    assert.equal(head('ua', 'Olena'), head('pl', 'Helena'));
    assert.notEqual(head('ua', 'Yurii'), head('ua', 'Heorhii'));
    // Every form in a same-name line is in some list; no form is in two lines; a new form is never a Polish name.
    const all = new Set([api.POLISH_NOW.pl, api.CZECH_NOW.cz, api.RUSSIAN_NOW.ru, UA, RS, BG].flatMap(D => [...D.m, ...D.f]).map(x => x.t));
    const pl = new Set([...api.POLISH_NOW.pl.m, ...api.POLISH_NOW.pl.f].map(x => x.t));
    const seen = new Set();
    for (const g of [...api.SL_SAME, ...api.SL_SAME_EAST]) {
        const [, ...rest] = g.split(' ');
        for (const t of rest) { assert.ok(all.has(t) && !pl.has(t) && !seen.has(t), t); seen.add(t); }
    }
    assert.ok(api.UA_NOW_NOT.has('volodymyr zelenskyi') && api.RS_NOW_NOT.has('novak đoković') && api.BG_NOW_NOT.has('hristo stoichkov'));
});

test('v0.2.108: Slavic chips add Ukraine, Serbia and Bulgaria; the old picks give the same names as before', () => {
    const { api } = load({ lang: 'ko' });
    const base = { target: 'person', method: 'cache', roots: ['slavic'], ckinds: ['common'], rootEra: { slavic: 'now' }, parts: ['given', 'family'], gender: 'any' };
    assert.deepEqual([...api.SLAV_LANDS].slice(0, 6), ['pl', 'cz', 'ru', 'ua', 'rs', 'bg']); // v0.2.115: Croatia and Slovakia come after
    assert.deepEqual([...api.pickedSlavLands({})], ['pl']);
    assert.deepEqual([...api.pickedSlavLands({ slavLands: ['bg', 'ua', 'xx'] })], ['ua', 'bg']);
    const LISTS = { ua: api.UKRAINIAN_NOW.ua, rs: api.SERBIAN_NOW.rs, bg: api.BULGARIAN_NOW.bg };
    for (const c of ['ua', 'rs', 'bg']) {
        const D = LISTS[c];
        for (const gender of ['masculine', 'feminine']) {
            const r = api.cacheNames({ ...base, slavLands: [c], gender }, 20, [], seeded(2030));
            assert.equal(r.length, 20);
            for (const n of r) {
                assert.equal(n.latNow, c);
                const g = n.pieces[0], f = n.pieces[1];
                assert.ok(D[gender === 'feminine' ? 'f' : 'm'].some(x => x.t === g.text), n.name);
                const row = D.family.find(x => x.t === f.text || x.tf === f.text);
                assert.ok(row, n.name);
                assert.equal(f.text, gender === 'feminine' && row.tf ? row.tf : row.t, n.name);
                assert.equal(f.branch, 'now' + c);
            }
        }
    }
    // Ukrainian and Bulgarian middle name: the father's name; Serbian: a second given name.
    for (const c of ['ua', 'bg']) for (const gender of ['masculine', 'feminine']) {
        const r = api.cacheNames({ ...base, slavLands: [c], gender, parts: ['given', 'middle', 'family'] }, 20, [], seeded(77));
        const P = api.PATRO[c][gender === 'feminine' ? 'f' : 'm'];
        for (const n of r) {
            const mid = n.pieces[1], fam = n.pieces[2];
            assert.ok(P.some(x => x.t === mid.text), n.name);
            assert.notEqual(mid.text.toLowerCase(), fam.text.toLowerCase(), n.name);
            assert.match(mid.frags[0].ko, /^아버지 이름 \(/);
        }
        const out = api.latinNowPiece(r[0], 1, [], seeded(7));
        assert.ok(out && out.text !== r[0].pieces[1].text && P.some(x => x.t === out.text));
    }
    for (const n of api.cacheNames({ ...base, slavLands: ['rs'], parts: ['given', 'middle', 'family'] }, 10, [], seeded(77)))
        assert.ok([...LISTS.rs.m, ...LISTS.rs.f].some(x => x.t === n.pieces[1].text), n.name);
    let seen = new Set();
    for (let b = 0; b < 30; b++) for (const n of api.cacheNames({ ...base, slavLands: ['pl', 'cz', 'ru', 'ua', 'rs', 'bg'] }, 10, [], seeded(600 + b))) seen.add(n.latNow);
    assert.deepEqual([...seen].sort(), ['bg', 'cz', 'pl', 'rs', 'ru', 'ua']);
    // Famous pairs, kin pairs, the same family twice and the same given name twice stay out over many lists.
    const NOTS = { pl: api.PL_NOW_NOT, cz: api.CZ_NOW_NOT, ru: api.RU_NOW_NOT, ua: api.UA_NOW_NOT, rs: api.RS_NOW_NOT, bg: api.BG_NOW_NOT };
    const KINS = { pl: api.plKin, cz: api.czKin, ru: api.ruKin, ua: api.uaKin, rs: api.rsKin, bg: api.bgKin };
    for (let b = 0; b < 40; b++) {
        const lands = b % 3 === 0 ? ['ua', 'ru'] : b % 3 === 1 ? ['rs', 'bg'] : ['pl', 'cz', 'ru', 'ua', 'rs', 'bg'];
        const r = api.cacheNames({ ...base, slavLands: lands, parts: ['given', 'middle', 'family'], gender: b % 2 ? 'feminine' : 'masculine' }, 20, [], seeded(5050 + b));
        const keys = [], heads = [];
        for (const n of r) {
            const g = n.pieces[0].text, m = n.pieces[1].text, f = n.pieces[2];
            assert.ok(!NOTS[n.latNow].has(`${g} ${f.text}`.toLowerCase()) && !KINS[n.latNow](g, f.text) && !KINS[n.latNow](m, f.text), n.name);
            keys.push(api.nowFamKey(n.latNow, f));
            heads.push(...new Set(api.latNowHeads(n)));
        }
        assert.equal(new Set(keys).size, keys.length, r.map(n => n.name).join(', '));
        assert.equal(new Set(heads).size, heads.length, r.map(n => n.name).join(', '));
    }
    // The chip row and the Copy all line.
    const en = load({ lang: 'en' }).api;
    const form = { ...base, slavLands: ['ua', 'bg'] };
    const html = api.latEraHtml(form);
    assert.match(html, /data-chip="slavland" data-v="ua" aria-pressed="true">우크라이나/);
    assert.match(html, /data-chip="slavland" data-v="rs" aria-pressed="false">세르비아/);
    assert.match(html, /러시아·우크라이나·불가리아 이름은 가운데 이름 자리에 아버지 이름/);
    assert.match(en.reviewFormLine(form), /Slavic names: Era: Today \(Ukraine, Bulgaria, common names\)/);
    const r = en.cacheNames(form, 3, [], seeded(2030));
    en.setResults(r);
    assert.match(en.reviewText(), /real name list: (Ukraine|Bulgaria) today/);
});

test('v0.2.109: Japanese names (Archive) — names in use with one reading, Hangul and Hepburn, family ratio, no places, Merge as Split', () => {
    const { api } = load({ lang: 'ko' });
    const R = api.jpRomaji, H = k => api.jpHangul(api.jpRomaji(k));
    // Hepburn without long marks; Hangul as commonly written (타나카, 치바, 마츠모토).
    for (const [k, r, h] of [['たなか', 'tanaka', '타나카'], ['さとう', 'sato', '사토'], ['いのうえ', 'inoue', '이노우에'], ['おおつか', 'otsuka', '오츠카'],
        ['ちば', 'chiba', '치바'], ['まつもと', 'matsumoto', '마츠모토'], ['はると', 'haruto', '하루토'], ['りゅうのすけ', 'ryunosuke', '류노스케'],
        ['しょうた', 'shota', '쇼타'], ['ちなつ', 'chinatsu', '치나츠'], ['かのん', 'kanon', '카논'], ['あんな', 'anna', '안나'], ['けいた', 'keita', '케이타'],
        ['だいち', 'daichi', '다이치'], ['すい', 'sui', '스이'], ['いっせい', 'issei', '잇세이'], ['けんいち', "ken'ichi", '켄이치'], ['きょうこ', 'kyoko', '쿄코'], ['じゅん', 'jun', '준']]) {
        assert.equal(R(k), r, k);
        assert.equal(H(k), h, k);
    }
    // Every name and family name has a reading that turns into Hangul; no name twice; kana-only names are few.
    const names = [...api.JP_NAMES];
    assert.ok(names.filter(n => n.g === 'm').length >= 80 && names.filter(n => n.g === 'f').length >= 80 && names.filter(n => n.g === 'c').length >= 5);
    assert.equal(new Set(names.map(n => n.z)).size, names.length);
    assert.equal(new Set(names.map(n => n.g + n.k)).size, names.length);
    assert.ok(api.JP_FAMILY.length >= 100 && new Set(api.JP_FAMILY.map(f => f.z)).size === api.JP_FAMILY.length);
    for (const x of [...names, ...api.JP_FAMILY]) {
        assert.match(x.k, /^[ぁ-ゖ]+$/, x.z);
        assert.match(H(x.k), /^[가-힣]+$/, x.k);
        assert.ok(x.en && x.ko && !/[()]/.test(x.en), x.z);
    }
    const kanaOnly = names.filter(n => n.z === n.k).length;
    assert.ok(kanaOnly >= 3 && kanaOnly <= names.length / 10, String(kanaOnly));
    const base = { target: 'person', method: 'cache', roots: ['japanese'], parts: ['given', 'family'], ckinds: ['common'] };
    for (let b = 0; b < 10; b++) {
        for (const gender of ['masculine', 'feminine']) {
            const list = api.cacheNames({ ...base, gender }, 20, [], seeded(2030 + b));
            assert.equal(list.length, 20);
            // One list: one family name, one reading of a given name.
            assert.equal(new Set(list.map(n => n.kor.famR)).size, 20);
            assert.equal(new Set(list.map(n => n.kor.givenH)).size, 20);
            for (const n of list) {
                const k = n.kor;
                assert.ok(k.jp && n.root === 'japanese');
                const rec = names.find(x => x.z === k.givenZ);
                assert.ok(rec && (rec.g === 'c' || rec.g === (gender === 'masculine' ? 'm' : 'f')), k.givenZ);
                assert.ok(![...k.famZ].some(c => k.givenZ.includes(c)), k.hanja);
                assert.ok(!api.JP_NOT.has(k.famZ + k.givenZ), k.hanja);
                assert.equal(n.name, k.hangul);
                assert.equal(k.hangul, `${k.famH} ${k.givenH}`);
                assert.equal(k.hanja, `${k.famZ} ${k.givenZ}`);
                assert.match(k.roman, /^[A-Z][a-z']+ [A-Z][a-z']+$/);
                assert.match(k.kana, /^[ぁ-ゖ]+ [ぁ-ゖ]+$/);
                // The reading goes with the whole given name; the meaning is in the fragment.
                const g = n.pieces.find(p => p.role === 'given');
                assert.equal(g.frags.length, 1);
                assert.equal(g.frags[0].t, k.givenZ);
            }
        }
    }
    // Underneath: the characters and the kana; no Korean reading line.
    const one = api.cacheNames(base, 1, [], seeded(5))[0];
    const alt = api.koAltHtml(one);
    assert.ok(alt.includes(`data-v="${one.kor.hanja}"`) && alt.includes(`data-v="${one.kor.kana}"`) && !alt.includes('tbd-kdok'));
    assert.equal(api.copyName(one), one.name);
    assert.ok(api.reviewText([one], base).includes(`${one.kor.hanja} · ${one.kor.kana} · ${one.kor.roman} · ${one.kor.hangul}`));
    assert.deepEqual([...api.checkTargets(one, 'ko')].map(t => t.wiki + ':' + t.text), ['ja:' + one.kor.famZ + one.kor.givenZ]);
    const fe = api.foundEntry(one);
    assert.ok(fe.kor && fe.kor.jp && fe.kor.kana === one.kor.kana && fe.root === 'japanese');
    // English screen: Hepburn, family name first.
    const en = load({ lang: 'en' }).api;
    const e = en.cacheNames(base, 3, [], seeded(9))[0];
    assert.equal(e.name, e.kor.roman);
    assert.equal(e.pieces[0].text, e.kor.famR);
    assert.match(en.reviewFormLine(base), /Japanese names: family names: Balanced/);
    // Given name only.
    const solo = api.cacheNames({ ...base, parts: ['given'] }, 10, [], seeded(5));
    assert.ok(solo.every(n => !n.pieces && n.frags.length === 1 && !n.kor.famZ && n.name === n.kor.givenH));
    // Family ratio: like real life gives the top five more often than even; a typed family name in any writing.
    const top = r => { let k = 0; for (let b = 0; b < 10; b++) for (const n of api.cacheNames({ ...base, jpFamRatio: r }, 20, [], seeded(400 + b))) if (['佐藤', '鈴木', '高橋', '田中', '伊藤'].includes(n.kor.famZ)) k++; return k; };
    assert.ok(top('real') > top('even') + 10, `${top('real')} ${top('even')}`);
    assert.equal(api.jpFamRatio({}), 'mid');
    for (const w of ['田中', 'たなか', 'tanaka', '타나카', '다나카']) assert.equal(api.jpFamily(seeded(1), w).z, '田中', w);
    const fixed = api.cacheNames({ ...base, fixedFamily: '田中' }, 5, [], seeded(3));
    assert.ok(fixed.every(n => n.kor.famZ === '田中'));
    // 🔄 on one part keeps it Japanese and keeps the other part.
    const src = api.cacheNames({ ...base, gender: 'feminine' }, 1, [], seeded(3))[0];
    const piece = api.cachePiece(src, 0, { ...base, gender: 'feminine' }, [], seeded(4));
    assert.ok(piece && piece._kor.jp && piece._kor.givenZ === src.kor.givenZ && piece._kor.famZ !== src.kor.famZ);
    const piece2 = api.cachePiece(src, 1, { ...base, gender: 'feminine' }, [], seeded(4));
    assert.ok(piece2 && piece2._kor.famZ === src.kor.famZ && piece2._kor.givenZ !== src.kor.givenZ);
    // v0.2.117: places now — alone nothing is missing; with another root both make places.
    assert.equal(api.cacheNeed({ ...base, target: 'place' }), '');
    assert.match(api.cacheChipsHtml({ ...base, target: 'place' }), /id="tbd_jp_place" hidden/);
    const mixed = api.cacheNames({ ...base, target: 'place', roots: ['japanese', 'latin'], kind: 'any' }, 10, [], seeded(6));
    assert.ok(mixed.length === 10 && mixed.some(n => n.root === 'latin') && mixed.some(n => n.root === 'japanese'));
    // Merge runs as Split, with a note; the chips show the Japanese family ratio.
    const merge = { ...base, roots: ['japanese', 'latin'], rootMix: 'merge' };
    assert.ok(api.jpMergeOff(merge) && !api.cacheMerge(merge));
    const html = api.cacheChipsHtml(merge);
    assert.match(html, /id="tbd_jp_mix">/);
    assert.match(html, /id="tbd_jpfam">/);
    assert.match(html, /id="tbd_jp_kind">/);
    assert.match(html, /class="tbd-chip tbd-mix-off" data-chip="rootmix" data-v="merge"/);
    assert.match(api.cacheChipsHtml({ ...base, parts: ['given'] }), /id="tbd_jpfam" hidden/);
    assert.match(api.cacheChipsHtml({ ...base, roots: ['latin'] }), /id="tbd_jp_kind" hidden/);
    const both = api.cacheNames({ ...base, roots: ['japanese', 'latin'] }, 10, [], seeded(8));
    assert.ok(both.some(n => n.root === 'japanese') && both.some(n => n.root === 'latin'));
});

test('v0.2.112: Japanese given names keep long vowels in Hangul (유우키, 소우타), family names and Hepburn do not; more famous names skipped; 奏 is a girl, 悠月 either', () => {
    const { api } = load({ lang: 'ko' });
    assert.equal(api.jpRomaji('ゆうき'), 'yuki');
    assert.equal(api.jpRomaji('ゆうき', true), 'yuuki');
    for (const [k, h] of [['ゆうき', '유우키'], ['そうた', '소우타'], ['そう', '소우'], ['しょうま', '쇼우마'], ['りょう', '료우'], ['こうき', '코우키'], ['ふうか', '후우카'], ['えいた', '에이타'], ['はると', '하루토']])
        assert.equal(api.jpHangul(api.jpRomaji(k, true)), h, k);
    assert.ok(!api.JP_NAMES.some(n => n.z === '奏' && n.g === 'm') && api.JP_NAMES.some(n => n.z === '奏' && n.g === 'f'));
    assert.ok(api.JP_NAMES.some(n => n.z === '悠月' && n.g === 'c'));
    for (const z of ['吉田直樹', '松井玲奈', '中村蒼', '佐藤楓', '遠藤さくら']) assert.ok(api.JP_NOT.has(z), z);
    const base = { target: 'person', method: 'cache', roots: ['japanese'], ckinds: ['common'], parts: ['given', 'family'], fixedFamily: '사토' };
    let seenLong = false;
    for (let b = 0; b < 6; b++) {
        for (const n of api.cacheNames(base, 20, [], seeded(7100 + b))) {
            const k = n.kor;
            assert.equal(k.famH, '사토');
            const gk = k.kana.split(' ')[1];
            assert.equal(k.givenH, api.jpHangul(api.jpRomaji(gk, true).replace(/rou$/, gk.endsWith('ろう') ? 'ro' : 'rou')));
            assert.equal(k.roman, `Sato ${k.givenR}`);
            assert.doesNotMatch(k.givenR, /ou|uu|oo/i);
            assert.ok(!api.JP_NOT.has(k.hanja.replace(/ /g, '')));
            if (/(.)우/.test(k.givenH) && /[ou]u/.test(api.jpRomaji(k.kana.split(' ')[1], true))) seenLong = true;
        }
    }
    assert.ok(seenLong);
});

test('v0.2.113: a Japanese given name ending in -ro u is written 코타로, not 코타로우; other long vowels stay', () => {
    const { api } = load({ lang: 'ko' });
    const kotaro = api.JP_NAMES.find(n => n.k === 'こたろう');
    assert.ok(kotaro);
    const hit = [];
    for (let b = 0; b < 40 && !hit.length; b++)
        hit.push(...api.cacheNames({ target: 'person', method: 'cache', roots: ['japanese'], ckinds: ['common'], parts: ['given'], gender: 'masculine' }, 20, [], seeded(7300 + b)).filter(n => n.kor.kana === 'こたろう'));
    assert.ok(hit.length);
    assert.equal(hit[0].kor.givenH, '코타로');
    assert.equal(hit[0].kor.roman, 'Kotaro');
});


test('v0.2.114: Traditional characters chip for Chinese names and places', () => {
    const { api } = load({ lang: 'ko' });
    // The table: one Traditional form each, no character maps to itself, and Simplified comes back.
    const T = [...api.ZH_TRAD];
    assert.ok(T.length >= 220);
    assert.equal(new Set(T.map(([, b]) => b)).size, T.length);
    for (const [a, b] of T) { assert.notEqual(a, b); assert.equal(api.zhSimp(b), a); }
    assert.equal(api.zhTrad('刘子涵'), '劉子涵');
    assert.equal(api.zhTrad('欧阳晓风'), '歐陽曉風');
    assert.equal(api.zhTrad('昆仑山'), '崑崙山');
    assert.equal(api.zhTrad('诸葛云台'), '諸葛雲臺');
    assert.equal(api.zhTrad('碧游宫'), '碧游宮');
    for (const keep of ['余', '于', '范', '岳', '杰', '采', '松', '谷', '里', '沈', '胡', '姜']) assert.equal(api.zhTrad(keep), keep, keep);
    assert.equal(api.zhSimp('崑崙'), '昆仑');
    assert.equal(api.zhScript({}), 'simp');
    assert.equal(api.zhScript({ zhScript: 'trad' }), 'trad');
    assert.equal(api.zhScript({ zhScript: 'x' }), 'simp');
    const simpled = [...api.ZH_TRAD.keys()];
    const forms = [
        { target: 'person', method: 'cache', roots: ['chinese'], ckinds: ['common'], parts: ['given', 'family'] },
        { target: 'person', method: 'cache', roots: ['chinese'], ckinds: ['common'], parts: ['given', 'family'], zhEra: 'wuxia', zhTitle: 'on' },
        { target: 'person', method: 'cache', roots: ['chinese'], ckinds: ['common'], parts: ['given', 'family'], zhEra: 'xianxia', zhTitle: 'only' },
        { target: 'place', method: 'cache', roots: ['chinese'], kind: 'any' },
        { target: 'place', method: 'cache', roots: ['chinese'], kind: 'any', zhPlaceEra: 'xianxia' },
    ];
    let changed = 0;
    for (const [b, form] of forms.entries()) {
        // Simplified (the default) is exactly the old result; Traditional draws the same names.
        const a0 = api.cacheNames(form, 20, [], seeded(7100 + b));
        const a1 = api.cacheNames({ ...form, zhScript: 'simp' }, 20, [], seeded(7100 + b));
        assert.equal(JSON.stringify(a0), JSON.stringify(a1));
        assert.ok(a0.every(r => !r.kor.trad));
        const t = api.cacheNames({ ...form, zhScript: 'trad' }, 20, [], seeded(7100 + b));
        assert.deepEqual(t.map(r => r.name), a0.map(r => r.name));
        for (const r of t) {
            assert.equal(r.kor.trad, true);
            const shown = api.zhShown(r, r.kor.hanja);
            if (shown !== r.kor.hanja) changed++;
            assert.ok(![...shown].some(c => simpled.includes(c)), shown);
            assert.ok(api.koAltHtml(r).includes(shown));
            const fr = api.fragsHtml(r);
            assert.ok(![...fr].some(c => simpled.includes(c)), fr);
            if (r.title && !r.titleOnly) assert.ok(api.titleHtml(r).includes(api.zhTrad(r.title.z)));
            const e = api.foundEntry(r);
            assert.equal(e.kor.trad, true);
            assert.ok(api.koAltHtml(e).includes(shown));
        }
        const txt = api.reviewText(t.map(r => ({ ...r, form: { ...form, zhScript: 'trad' } })));
        assert.match(txt, /Chinese characters: Traditional/);
        assert.ok(![...txt].some(c => simpled.includes(c)), 'copy all has no simplified-only characters');
        assert.doesNotMatch(api.reviewText(a0.map(r => ({ ...r, form }))), /Chinese characters/);
    }
    assert.ok(changed > 40, `characters changed in ${changed} names`);
    // 🔄 on one part keeps Traditional.
    const pf = { target: 'person', method: 'cache', roots: ['chinese'], ckinds: ['common'], parts: ['given', 'family'], zhScript: 'trad' };
    const src = api.cacheNames(pf, 1, [], seeded(7200))[0];
    const next = api.cachePiece(src, src.pieces.findIndex(p => p.role === 'given'), pf, [], seeded(7201));
    assert.ok(next && next._kor.trad);
    const wf = { ...pf, zhEra: 'wuxia', zhTitle: 'only' };
    const ws = api.cacheNames(wf, 1, [], seeded(7202))[0];
    const wn = api.cachePiece(ws, 0, wf, [], seeded(7203));
    assert.ok(wn && wn._kor.trad);
    // The family-name field takes Traditional too.
    assert.equal(api.zhFamily(seeded(1), '劉').z, '刘');
    assert.equal(api.zhFamily(seeded(1), '歐陽').z, '欧阳');
    const fixed = api.cacheNames({ ...pf, fixedFamily: '張' }, 5, [], seeded(7204));
    assert.ok(fixed.every(r => r.kor.famZ === '张' && api.zhShown(r, r.kor.hanja).startsWith('張')));
    // The chip rows: last Chinese row on person boards and place boards, hidden without Chinese.
    const ph = api.cacheChipsHtml(pf);
    assert.match(ph, /<div id="tbd_zhscript">/);
    assert.match(ph, /data-chip="zhscript" data-v="trad" aria-pressed="true"/);
    assert.match(ph, /번체: 타이완/);
    assert.ok(ph.indexOf('tbd_zhscript') > ph.indexOf('tbd_zhfam'));
    assert.match(api.cacheChipsHtml({ ...pf, zhScript: 'simp' }), /class="tbd-note tbd-zhscript-tip" hidden/);
    const plh = api.cacheChipsHtml({ target: 'place', method: 'cache', roots: ['chinese'] });
    assert.match(plh, /<div id="tbd_zhpscript">/);
    assert.match(plh, /data-chip="zhscript" data-v="simp" aria-pressed="true"/);
    assert.match(api.cacheChipsHtml({ target: 'person', method: 'cache', roots: ['latin'], ckinds: ['common'] }), /<div id="tbd_zhscript" hidden>/);
    assert.match(api.cacheChipsHtml({ target: 'place', method: 'cache', roots: ['latin'] }), /<div id="tbd_zhpscript" hidden>/);
    const { api: en } = load({ lang: 'en' });
    assert.match(en.cacheChipsHtml(pf), /Chinese characters[\s\S]*Simplified[\s\S]*Traditional/);
});

test('v0.2.115: Croatian and Slovak Today lists are real names with the right woman form', () => {
    const { api } = load({ lang: 'ko' });
    const HR = api.CROATIAN_NOW.hr, SK = api.SLOVAK_NOW.sk;
    for (const [D, m, f, fam] of [[HR, 85, 75, 90], [SK, 75, 70, 90]])
        assert.ok(D.m.length >= m && D.f.length >= f && D.family.length >= fam, `${D.m.length} ${D.f.length} ${D.family.length}`);
    const hrWord = /^[A-ZČĆĐŠŽ][a-zčćđšž]+$/, skWord = /^[A-ZÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ][a-záäčďéíĺľňóôŕšťúýž]+$/;
    for (const [D, word] of [[HR, hrWord], [SK, skWord]]) {
        for (const list of [D.m, D.f, D.family]) {
            assert.equal(new Set(list.map(x => x.t)).size, list.length);
            for (const x of list) assert.ok(word.test(x.t) && (!x.tf || word.test(x.tf)) && x.en && x.ko && !/\(/.test(x.en) && api.LAT_FROM[x.from], JSON.stringify(x));
        }
        assert.ok(!D.m.some(x => D.f.some(y => y.t === x.t)));
        const keys = D.family.map(x => api.slFamKey({ text: x.t }));
        assert.equal(new Set(keys).size, keys.length);
    }
    assert.deepEqual([...api.LAT_FROM.hr], ['Croatian', '크로아티아어']);
    assert.deepEqual([...api.LAT_FROM.sk], ['Slovak', '슬로바키아어']);
    assert.deepEqual([...api.LAT_FROM.hu], ['Hungarian', '헝가리어']);
    // Croatia: -ić is the same for a man and a woman.
    assert.ok(HR.family.every(x => !x.tf));
    // Slovakia: -ý → -á, Čierny / Biely → -a, -a and -o → -ová, the rest + -ová.
    const fem = t => (t === 'Čierny' || t === 'Biely' ? t.slice(0, -1) + 'a' : /ý$/.test(t) ? t.slice(0, -1) + 'á' : /[ao]$/.test(t) ? t.slice(0, -1) + 'ová' : t + 'ová');
    for (const x of SK.family) assert.equal(x.tf, fem(x.t), x.t);
    for (const [mf, ff] of [['Horváth', 'Horváthová'], ['Hrubý', 'Hrubá'], ['Čierny', 'Čierna'], ['Šimko', 'Šimková'], ['Varga', 'Vargová'], ['Nagy', 'Nagyová'], ['Kráľ', 'Kráľová']])
        assert.ok(SK.family.some(x => x.t === mf && x.tf === ff), mf);
    for (const t of ['Horváth', 'Varga', 'Tóth', 'Nagy', 'Molnár']) assert.equal(SK.family.find(x => x.t === t).from, 'hu', t);
    assert.equal(SK.family.find(x => x.t === 'Kováč').from, 'sk');
    // No father's name: the middle name is a second given name.
    assert.ok(!api.PATRO.hr && !api.PATRO.sk);
    // Kin pairs.
    for (const [g, f] of [['Marko', 'Marković'], ['Ivan', 'Ivančić'], ['Jure', 'Jurišić'], ['Šime', 'Šimunović'], ['Petar', 'Petković'], ['Ante', 'Antić']]) assert.ok(api.hrKin(g, f), g + ' ' + f);
    for (const [g, f] of [['Lukáš', 'Lukáč'], ['Juraj', 'Ďurica'], ['Šimon', 'Šimková'], ['Ján', 'Jančo'], ['Jakub', 'Kubík'], ['Pavol', 'Pavlíková']]) assert.ok(api.skKin(g, f), g + ' ' + f);
    assert.ok(!api.hrKin('Lucija', 'Barišić') && !api.hrKin('Domagoj', 'Jurić') && !api.skKin('Zuzana', 'Molnárová') && !api.skKin('Ľudovít', 'Hudák'));
    for (const n of ['domagoj jurić', 'lucija barišić', 'ľudovít hudák', 'zuzana molnárová']) assert.ok(!api.HR_NOW_NOT.has(n) && !api.SK_NOW_NOT.has(n), n);
    assert.ok(api.HR_NOW_NOT.has('luka modrić') && api.HR_NOW_NOT.has('ivan horvat') && api.SK_NOW_NOT.has('michal kováč') && api.SK_NOW_NOT.has('peter sagan'));
    // One family across lists and spellings.
    const fk = t => api.slFamKey({ text: t });
    assert.equal(fk('Novak'), api.nowFamKey('pl', { text: 'Nowak' }));
    assert.equal(fk('Nováková'), fk('Novak'));
    assert.equal(fk('Horváthová'), fk('Horvat'));
    assert.equal(fk('Kováč'), fk('Kovač'));
    assert.equal(fk('Kráľová'), api.nowFamKey('pl', { text: 'Król' }));
    assert.equal(fk('Kralj'), fk('Kráľ'));
    assert.equal(fk('Kollár'), fk('Kolář'));
    assert.equal(fk('Kolar'), fk('Kolář'));
    assert.equal(fk('Hudecová'), fk('Hudcová'));
    assert.equal(fk('Kovačević'), 'rs:kovačević');
    assert.equal(fk('Mazúr'), api.nowFamKey('pl', { text: 'Mazur' }));
    // The same given name across the lists.
    const head = (c, t) => [...api.latNowHeads({ latNow: c, name: t })][0];
    assert.equal(head('hr', 'Josip'), head('pl', 'Józef'));
    assert.equal(head('sk', 'Jozef'), head('pl', 'Józef'));
    assert.equal(head('sk', 'Ján'), head('pl', 'Jan'));
    assert.equal(head('hr', 'Ivan'), head('pl', 'Jan'));
    assert.equal(head('sk', 'Matúš'), head('pl', 'Mateusz'));
    assert.equal(head('hr', 'Matej'), head('cz', 'Matěj'));
    assert.equal(head('hr', 'Lucija'), head('sk', 'Lucia'));
    assert.equal(head('sk', 'Lucia'), head('cz', 'Lucie'));
    assert.equal(head('hr', 'Luka'), head('rs', 'Luka'));
    assert.equal(head('sk', 'Štefan'), head('hr', 'Stjepan'));
    assert.notEqual(head('hr', 'Mateo'), head('hr', 'Matej'));
    // A new spelling joins a line by its first name; it is only in the new lists and only once.
    const heads = new Set([...api.SL_SAME, ...api.SL_SAME_EAST].map(g => g.split(' ')[0]));
    const inLines = new Set([...api.SL_SAME, ...api.SL_SAME_EAST].flatMap(g => g.split(' ')));
    const oldNames = new Set([api.POLISH_NOW.pl, api.CZECH_NOW.cz, api.RUSSIAN_NOW.ru, api.UKRAINIAN_NOW.ua, api.SERBIAN_NOW.rs, api.BULGARIAN_NOW.bg].flatMap(D => [...D.m, ...D.f]).map(x => x.t));
    const newNames = new Set([HR, SK].flatMap(D => [...D.m, ...D.f]).map(x => x.t));
    const seen = new Set();
    for (const g of api.SL_SAME_MORE) {
        const [canon, ...rest] = g.split(' ');
        assert.ok(heads.has(canon), canon);
        for (const t of rest) { assert.ok(newNames.has(t) && !oldNames.has(t) && !inLines.has(t) && !seen.has(t), t); seen.add(t); }
    }
});

test('v0.2.115: Slavic chips add Croatia and Slovakia after Bulgaria; the old picks give the same names as before', () => {
    const { api } = load({ lang: 'ko' });
    const base = { target: 'person', method: 'cache', roots: ['slavic'], ckinds: ['common'], rootEra: { slavic: 'now' }, parts: ['given', 'family'], gender: 'any' };
    assert.deepEqual([...api.SLAV_LANDS], ['pl', 'cz', 'ru', 'ua', 'rs', 'bg', 'hr', 'sk']);
    assert.deepEqual([...api.pickedSlavLands({})], ['pl']);
    assert.deepEqual([...api.pickedSlavLands({ slavLands: ['sk', 'pl', 'hr'] })], ['pl', 'hr', 'sk']);
    const LISTS = { hr: api.CROATIAN_NOW.hr, sk: api.SLOVAK_NOW.sk };
    for (const c of ['hr', 'sk']) {
        const D = LISTS[c];
        for (const gender of ['masculine', 'feminine']) {
            const r = api.cacheNames({ ...base, slavLands: [c], gender }, 20, [], seeded(2030));
            assert.equal(r.length, 20);
            for (const n of r) {
                assert.equal(n.latNow, c);
                const g = n.pieces[0], f = n.pieces[1];
                assert.ok(D[gender === 'feminine' ? 'f' : 'm'].some(x => x.t === g.text), n.name);
                const row = D.family.find(x => x.t === f.text || x.tf === f.text);
                assert.ok(row, n.name);
                assert.equal(f.text, gender === 'feminine' && row.tf ? row.tf : row.t, n.name);
                assert.equal(f.branch, 'now' + c);
            }
        }
        // The middle name is a second given name of the same gender.
        for (const gender of ['masculine', 'feminine']) {
            const g = gender === 'feminine' ? 'f' : 'm';
            for (const n of api.cacheNames({ ...base, slavLands: [c], gender, parts: ['given', 'middle', 'family'] }, 15, [], seeded(77))) {
                assert.ok(D[g].some(x => x.t === n.pieces[1].text), n.name);
                assert.notEqual(n.pieces[0].text, n.pieces[1].text, n.name);
            }
        }
    }
    // A Hungarian family name of Slovakia says so on the fragments line.
    let hu = 0;
    for (let b = 0; b < 20 && !hu; b++) for (const n of api.cacheNames({ ...base, slavLands: ['sk'] }, 20, [], seeded(900 + b))) {
        const row = LISTS.sk.family.find(x => x.t === n.pieces[1].text || x.tf === n.pieces[1].text);
        if (row.from === 'hu') { assert.match(n.pieces[1].frags[0].ko, /헝가리어/, n.name); hu++; }
    }
    assert.ok(hu > 0);
    const eight = [...api.SLAV_LANDS];
    const seen = new Set();
    for (let b = 0; b < 30; b++) for (const n of api.cacheNames({ ...base, slavLands: eight }, 10, [], seeded(600 + b))) seen.add(n.latNow);
    assert.deepEqual([...seen].sort(), [...eight].sort());
    // Famous pairs, kin pairs, the same family twice and the same given name twice stay out over many lists.
    const NOTS = { pl: api.PL_NOW_NOT, cz: api.CZ_NOW_NOT, ru: api.RU_NOW_NOT, ua: api.UA_NOW_NOT, rs: api.RS_NOW_NOT, bg: api.BG_NOW_NOT, hr: api.HR_NOW_NOT, sk: api.SK_NOW_NOT };
    const KINS = { pl: api.plKin, cz: api.czKin, ru: api.ruKin, ua: api.uaKin, rs: api.rsKin, bg: api.bgKin, hr: api.hrKin, sk: api.skKin };
    for (let b = 0; b < 45; b++) {
        const lands = b % 3 === 0 ? ['hr', 'rs'] : b % 3 === 1 ? ['sk', 'cz', 'pl'] : eight;
        const r = api.cacheNames({ ...base, slavLands: lands, parts: ['given', 'middle', 'family'], gender: b % 2 ? 'feminine' : 'masculine' }, 20, [], seeded(7070 + b));
        const keys = [], heads = [];
        for (const n of r) {
            const g = n.pieces[0].text, m = n.pieces[1].text, f = n.pieces[2];
            assert.ok(!NOTS[n.latNow].has(`${g} ${f.text}`.toLowerCase()) && !KINS[n.latNow](g, f.text) && !KINS[n.latNow](m, f.text), n.name);
            keys.push(api.nowFamKey(n.latNow, f));
            heads.push(...new Set(api.latNowHeads(n)));
        }
        assert.equal(new Set(keys).size, keys.length, r.map(n => n.name).join(', '));
        assert.equal(new Set(heads).size, heads.length, r.map(n => n.name).join(', '));
    }
    // The chip row and the Copy all line.
    const en = load({ lang: 'en' }).api;
    const form = { ...base, slavLands: ['hr', 'sk'] };
    const html = api.latEraHtml(form);
    assert.match(html, /data-chip="slavland" data-v="hr" aria-pressed="true">크로아티아/);
    assert.match(html, /data-chip="slavland" data-v="sk" aria-pressed="true">슬로바키아/);
    assert.match(html, /data-chip="slavland" data-v="bg" aria-pressed="false">불가리아/);
    assert.ok(html.indexOf('data-v="bg"') < html.indexOf('data-v="hr"') && html.indexOf('data-v="hr"') < html.indexOf('data-v="sk"'));
    assert.match(en.latEraHtml(form), /data-v="sk" aria-pressed="true">Slovakia/);
    assert.match(en.reviewFormLine(form), /Slavic names: Era: Today \(Croatia, Slovakia, common names\)/);
    const r = en.cacheNames(form, 3, [], seeded(2030));
    en.setResults(r);
    assert.match(en.reviewText(), /real name list: (Croatia|Slovakia) today/);
});

test('v0.2.116: the result buttons sit on the part buttons\' line with ⋯ on wide screens too', () => {
    const css = readFileSync(join(__dirname, '..', 'style.css'), 'utf8');
    // The row rules are outside any @media block now; the phone block keeps only the foot line.
    const top = css.split('\n').filter(l => l.startsWith('.tbd-row:not(.tbd-frow)'));
    for (const r of [/^\.tbd-row:not\(\.tbd-frow\) \{ display: flex; flex-wrap: wrap;/, /> \.tbd-row-main \{ display: contents; \}/, /\.tbd-row-text \{ flex: 1 1 100%; \}/,
        /\.tbd-row-btns \{ order: 2; display: flex;/, /\.tbd-row-btns > \.tbd-more-btn \{ display: inline-block; \}/,
        /\.tbd-row-btns:not\(\.tbd-open\) > :is\(\.tbd-refine, \.tbd-check-btn\):not\(\.tbd-on\) \{ display: none; \}/])
        assert.ok(top.some(l => r.test(l)), String(r));
    const i = css.indexOf('.tbd-foot .tbd-status:has(~ .tbd-foot-btns #tbd_review)');
    const media = css.slice(css.lastIndexOf('@media', i), css.indexOf('\n}', i));
    assert.ok(!media.includes('.tbd-row'));
    // Found rows keep the plain box (no ⋯).
    assert.match(css, /\n\.tbd-row-btns \{ display: contents; \}/);
    assert.match(css, /\n\.tbd-more-btn \{ display: none; \}/);
});

test('v0.2.117: Japanese places (Archive) — native readings, endings by kind, written apart', () => {
    const { api } = load({ lang: 'ko' });
    const base = { target: 'place', method: 'cache', roots: ['japanese'] };
    const KINDS = ['mountain', 'water', 'sea', 'town', 'city', 'region', 'street', 'building', 'transit', 'park', 'forest', 'fort', 'ruins'];
    const kanaRe = /^[ぁ-ゖ]+$/;
    // The data: characters, kana, meanings; endings for known kinds; no piece twice.
    for (const list of [api.JP_PLACE_MOD, api.JP_PLACE_NAT, api.JP_PLACE_END, api.JP_CITY_TAIL]) {
        for (const c of list) assert.ok(/^[一-鿿々]+[り]?$/.test(c.t) && kanaRe.test(c.k) && c.en && c.ko, c.t);
        assert.equal(new Set(list.map(c => c.t)).size, list.length);
    }
    for (const e of api.JP_PLACE_END) assert.ok(e.kinds.length && e.kinds.every(k => KINDS.includes(k)) && e.w > 0, e.t);
    for (const k of KINDS) assert.ok(api.JP_PLACE_END.some(e => e.kinds.includes(k)), k);
    for (const [z, r] of api.JP_PLACE_READ) assert.ok([...z].length === 2 && r.length === 2 && r.every(x => kanaRe.test(x)), z);
    for (const w of api.JP_PLACE_NOT) assert.ok(!api.JP_PLACE_READ.has(w), w);
    assert.ok(api.JP_PLACE_NOT.has('竹島') && api.JP_PLACE_NOT.has('下水'));
    // Boards: every kind, twenty different names, Hangul big on the Korean screen, kana and Hepburn kept.
    const endOf = n => (n.frags.length > 1 && api.JP_PLACE_END.find(e => e.t === n.frags[n.frags.length - 1].t)) || null;
    let one = 0, all = 0;
    for (const kind of KINDS) for (const seed of [3, 7]) {
        const list = api.cacheNames({ ...base, kind }, 20, [], seeded(seed));
        assert.equal(list.length, 20, kind);
        assert.equal(new Set(list.map(n => n.name)).size, 20, kind);
        for (const n of list) {
            assert.ok(n.root === 'japanese' && n.cache && n.kor.jp && n.kor.place && !n.pieces, n.name);
            assert.equal(n.name, n.kor.hangul);
            assert.match(n.kor.hangul, /^[가-힣]+( [가-힣]+)?$/);
            assert.match(n.kor.roman, /^[A-Z][a-z']+(-[a-z]+)?$/);
            assert.ok(kanaRe.test(n.kor.kana) && n.kor.kana === n.frags.map(f => f.rd).join(''), n.kor.hanja);
            assert.equal(n.kor.hanja, n.frags.map(f => f.t).join(''));
            // A city or region of two parts with no ending (高松, 梅津 — 津 is an ending of ports too).
            const twoPart = (kind === 'city' || kind === 'region') && n.frags.length === 2 && (api.JP_CITY_TAIL.some(c => c.t === n.frags[1].t) || api.JP_PLACE_NAT.some(c => c.t === n.frags[1].t));
            const e = twoPart ? null : endOf(n);
            if (e) assert.ok(e.kinds.includes(kind), `${kind} ${n.kor.hanja}`);
            else assert.ok(kind === 'city' || kind === 'region', `${kind} ${n.kor.hanja}`);
            assert.ok(n.frags.every((f, k) => !k || !api.JP_PLACE_NOT.has(n.frags[k - 1].t + f.t)), n.kor.hanja);
            assert.ok(!api.JP_PLACE_NOT.has(n.kor.hanja) && !/竹島/.test(n.kor.hanja));
            // An ending written apart: Shirahama-eki, 시라하마역 / 시라이시 공원.
            if (e && e.sep) {
                assert.match(n.kor.roman, /-/);
                if (e.kos) assert.ok(n.kor.hangul.endsWith(e.kos), n.kor.hangul);
                if (e.kos && e.kos.length > 1) assert.match(n.kor.hangul, / /);
                assert.ok(n.frags.length === 3 || api.JP_PLACE_NAT.some(c => c.t === n.frags[0].t), n.kor.hanja);
            } else assert.doesNotMatch(n.kor.roman, /-/);
            if (e && /^[市県郡]$/.test(e.t)) assert.equal(n.frags.length, 3);
            if (e) { all++; if (n.frags.length === 2) one++; }
        }
    }
    assert.ok(one / all > 0.3 && one / all < 0.75, `one front ${one}/${all}`);
    // Readings of well-known pairs (宮崎 みやざき, 小川 おがわ, 上野 うえの) win over the pieces' own.
    const many = [];
    for (let b = 0; b < 30; b++) many.push(...api.cacheNames({ ...base, kind: 'any' }, 20, [], seeded(900 + b)));
    let hits = 0;
    // v0.2.118: a piece read by the pair before it keeps that reading (白山川: 白山 wins over 山川).
    for (const n of many) for (let k = 0, held = -1; k + 1 < n.frags.length; k++) {
        const r = k === held ? null : api.JP_PLACE_READ.get(n.frags[k].t + n.frags[k + 1].t);
        if (r) { hits++; held = k + 1; assert.ok(n.frags[k].rd === r[0] && n.frags[k + 1].rd === r[1], n.kor.hanja); }
    }
    assert.ok(hits > 0);
    // English screen: Hepburn big.
    const en = load({ lang: 'en' }).api;
    const enList = en.cacheNames({ ...base, kind: 'transit' }, 10, [], seeded(5));
    assert.ok(enList.every(n => n.name === n.kor.roman));
    // Shown, copied, looked up and kept like Japanese names.
    const n = many[0];
    assert.ok(api.koAltHtml(n).includes(n.kor.hanja) && api.koAltHtml(n).includes(n.kor.kana));
    assert.deepEqual([...api.checkTargets(n, 'ko')].map(t => `${t.wiki}:${t.text}`), [`ja:${n.kor.hanja}`]);
    const fe = api.foundEntry(n);
    assert.ok(fe.kor && fe.kor.jp && fe.kor.kana === n.kor.kana && fe.root === 'japanese');
    // No "no places yet" any more: alone nothing is missing; with Latin both make places; Merge runs as Split.
    assert.equal(api.cacheNeed(base), '');
    assert.match(api.cacheChipsHtml(base), /id="tbd_jp_place" hidden/);
    const mixed = api.cacheNames({ ...base, roots: ['japanese', 'latin'], kind: 'any' }, 10, [], seeded(6));
    assert.ok(mixed.some(x => x.root === 'japanese') && mixed.some(x => x.root === 'latin'));
    const merge = { ...base, roots: ['japanese', 'latin'], rootMix: 'merge' };
    assert.ok(api.jpMergeOff(merge) && !api.cacheMerge(merge));
    assert.match(api.cacheChipsHtml(merge), /id="tbd_jp_mix">[^<]*지명/);
});

test('v0.2.118: a checkpoint is written apart like a station (Fuka-seki, 후카 관문); 鹿市 never', () => {
    const { api } = load({ lang: 'ko' });
    const seki = api.JP_PLACE_END.find(e => e.t === '関');
    assert.ok(seki.sep && seki.kos === '관문');
    assert.ok(api.JP_PLACE_NOT.has('鹿市'));
    let n = 0;
    for (const kind of ['fort', 'transit', 'city']) for (let b = 0; b < 15; b++) {
        for (const x of api.cacheNames({ target: 'place', method: 'cache', roots: ['japanese'], kind }, 20, [], seeded(700 + b))) {
            assert.ok(!x.kor.hanja.includes('鹿市'), x.kor.hanja);
            if (x.kor.hanja.endsWith('関')) { n++; assert.ok(x.kor.hangul.endsWith(' 관문') && /-seki$/.test(x.kor.roman), x.kor.hangul); }
        }
    }
    assert.ok(n > 0);
    // 白山 is はくさん, and the river after it stays がわ.
    const hk = [];
    for (let b = 0; b < 200 && !hk.length; b++) hk.push(...api.cacheNames({ target: 'place', method: 'cache', roots: ['japanese'], kind: 'water' }, 20, [], seeded(3000 + b)).filter(x => x.kor.hanja === '白山川'));
    if (hk.length) assert.equal(hk[0].kor.kana, 'はくさんがわ');
});

test('v0.2.119: a stockade uses the Korean word too (사와 요새, Sawa-toride)', () => {
    const { api } = load({ lang: 'ko' });
    assert.equal(api.JP_PLACE_END.find(e => e.t === '砦').kos, '요새');
    const list = api.cacheNames({ target: 'place', method: 'cache', roots: ['japanese'], kind: 'fort' }, 20, [], seeded(7));
    const forts = list.filter(x => x.kor.hanja.endsWith('砦'));
    assert.ok(forts.length && forts.every(x => x.kor.hangul.endsWith(' 요새') && /-toride$/.test(x.kor.roman)));
});

test('v0.2.120: planet is gone from the place kinds; a saved planet becomes any', () => {
    for (const lang of ['', 'ko']) {
        const { api } = load({ lang });
        assert.ok(!api.KINDS.place.includes('planet'));
        assert.equal(api.normalizeKind('place', 'planet'), 'any');
        assert.ok(!('planet' in api.STRINGS.en.k.place) && !('planet' in api.STRINGS.ko.k.place));
        assert.ok(!/planet/.test(api.STRINGS.en.koNote.place) && !/행성/.test(api.STRINGS.ko.koNote.place));
        assert.ok(!/planet/.test(api.targetText({ target: 'place', kind: 'planet', kindText: '' })));
        const list = api.cacheNames({ target: 'place', method: 'cache', roots: ['korean'], kind: 'planet', koPlaceKinds: ['pure'] }, 20, [], seeded(9));
        assert.equal(list.length, 20);
    }
});

test('v0.2.121: Korean places have an Era chip; Today (default) sounds like today, nature and Old-style stay as before', () => {
    const { api } = load({ lang: 'ko' });
    assert.equal(api.koPlaceEra({}), 'now');
    assert.equal(api.koPlaceEra({ koPlaceEra: 'old' }), 'old');
    assert.equal(api.koPlaceEra({ koPlaceEra: 'zzz' }), 'now');
    const base = { target: 'place', method: 'cache', roots: ['korean'] };
    const nowEnds = new Set(api.KO_NOW_END.map(e => e.rd));
    for (const kind of ['region', 'city', 'town', 'street', 'building', 'transit', 'park', 'fort', 'ruins']) for (let b = 0; b < 3; b++) {
        const list = api.cacheNames({ ...base, kind }, 20, [], seeded(2030 + b));
        assert.equal(list.length, 20);
        assert.equal(new Set(list.map(n => n.kor.hangul)).size, 20, kind);
        for (const n of list) {
            const k = n.kor;
            assert.ok(k.now && k.place && k.hanja && n.root === 'korean' && n.cache, JSON.stringify(n));
            assert.equal(n.name, k.hangul);
            const tail = k.hangul.slice(k.stem.length).trim().replace(/^\d+/, '').replace(/\d+길$/, '');
            const end = api.KO_NOW_END.find(e => e.rd === tail);
            assert.ok(end && end.kinds.includes(kind), `${kind} ${k.hangul}`);
            assert.ok(!api.KO_NOW_NOT.has(k.stem), k.hangul);
            assert.ok(![...k.stem, tail[0]].some((c, i, a) => a.indexOf(c) !== i), k.hangul);
        }
    }
    // Words only before endings that take them (no 평화시청, 중앙입구역).
    for (let b = 0; b < 20; b++) for (const kind of ['building', 'transit']) for (const n of api.cacheNames({ ...base, kind }, 20, [], seeded(300 + b))) {
        assert.ok(!/(시청|입구역|공항|터미널|항)$/.test(n.kor.hangul) || !['중앙', '평화', '문화', '번영', '희망', '시민', '역전', '공원', '시장', '강변', '해안', '대학', '행복', '미래'].includes(n.kor.stem), n.kor.hangul);
    }
    // Nature boards: Today is the same as Old-style.
    for (const kind of ['mountain', 'water', 'forest', 'sea']) for (const kp of [['hanja'], ['pure']]) {
        const a = api.cacheNames({ ...base, kind, koPlaceKinds: kp }, 20, [], seeded(7));
        const o = api.cacheNames({ ...base, kind, koPlaceKinds: kp, koPlaceEra: 'old' }, 20, [], seeded(7));
        assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(o)));
        assert.ok(a.every(n => !n.kor.now));
    }
    // Old-style keeps the old endings (리, 포, 진…), never today's.
    const old = api.cacheNames({ ...base, kind: 'transit', koPlaceEra: 'old' }, 20, [], seeded(5));
    assert.ok(old.every(n => !n.kor.now && /(역|항|진|포)$/.test(n.kor.hangul)));
    // Native fronts on town, park, building, street, transit; hanja on region, city, fort, ruins.
    for (const kind of ['town', 'park', 'building', 'street', 'transit']) {
        const list = api.cacheNames({ ...base, kind, koPlaceKinds: ['pure'] }, 20, [], seeded(11));
        assert.ok(list.every(n => n.kor.native && !n.kor.hanja && n.branch === 'pure' && api.KO_NOW_PURE_FRONT.some(f => f.h === n.kor.stem)), kind);
        assert.ok(list.every(n => !/\d동$/.test(n.kor.hangul)), kind);
    }
    for (const kind of ['region', 'city', 'fort', 'ruins']) {
        const list = api.cacheNames({ ...base, kind, koPlaceKinds: ['pure'] }, 20, [], seeded(11));
        assert.ok(list.every(n => n.kor.hanja && !n.kor.native), kind);
    }
    assert.equal(api.STRINGS.ko.koNote.placeNow, '나라·도시·요새·폐허 판에선 순우리말 지명이 안 어울려서 한자 지명으로 뽑아요.');
    assert.equal(api.STRINGS.ko.koPlaceEra.now, '요즘');
    assert.equal(api.STRINGS.ko.koPlaceEra.old, '옛날');
});

test('v0.2.121: Today names in Latin letters follow road signs', () => {
    const { api } = load({ lang: 'en' });
    const base = { target: 'place', method: 'cache', roots: ['korean'] };
    const seen = { admin: 0, road: 0, word: 0, apart: 0, num: 0 };
    for (const kind of ['town', 'street', 'transit', 'park', 'building', 'ruins']) for (let b = 0; b < 3; b++) for (const n of api.cacheNames({ ...base, kind }, 20, [], seeded(40 + b))) {
        const r = n.kor.roman;
        assert.equal(n.name, r);
        assert.match(r, /^[A-Z][a-z]+(-[a-z]+| \d+-(dong|gil)|-[a-z]+ \d+-gil|( [A-Z][a-z]+)+)?$/, r);
        if (/ \d+-gil$/.test(r)) seen.num++;
        else if (/-(dong|ri|eup|myeon|ro|daero|gil)$/.test(r)) seen.admin++;
        else if (/ Abandoned /.test(r)) seen.apart++;
        else seen.word++;
    }
    assert.ok(seen.num && seen.admin && seen.word && seen.apart, JSON.stringify(seen));
    const ko = load({ lang: 'ko' }).api;
    const r = ko.cacheNames({ ...base, kind: 'ruins' }, 20, [], seeded(3));
    assert.ok(r.every(n => / 폐/.test(n.kor.hangul)), r.map(n => n.kor.hangul).join(' '));
});

test('v0.2.122: fewer native station names with both chips; a fragment whose sound is its own letters shows once', () => {
    const { api } = load({ lang: 'ko' });
    const base = { target: 'place', method: 'cache', roots: ['korean'], koPlaceKinds: ['hanja', 'pure'] };
    let native = 0, all = 0;
    for (let b = 0; b < 20; b++) for (const n of api.cacheNames({ ...base, kind: 'transit' }, 20, [], seeded(500 + b))) { all++; if (n.kor.native) native++; }
    assert.ok(native / all > 0.12 && native / all < 0.38, `${native}/${all}`);
    let parkNative = 0, parkAll = 0;
    for (let b = 0; b < 20; b++) for (const n of api.cacheNames({ ...base, kind: 'park' }, 20, [], seeded(500 + b))) { parkAll++; if (n.kor.native) parkNative++; }
    assert.ok(parkNative / parkAll > 0.38, `${parkNative}/${parkAll}`);
    const f = { ...base, koPlaceKinds: ['hanja'], kind: 'street' };
    const list = api.cacheNames(f, 20, [], seeded(4));
    const text = api.reviewText(list, f);
    assert.ok(/ \+ 길 \(street\)/.test(text) && !/길 길/.test(text), text);
    api.setResults(list);
    const html = api.resultsHtml();
    assert.ok(!/<b>길<\/b> 길/.test(html) && /<b>길<\/b>/.test(html));
    assert.match(text, /路\d*길? 로/);
});

