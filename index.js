// TBD — Name Not Found v0.2.35
// A SillyTavern extension that invents names (people, places, shops, items).
// Randomness is rolled by the extension, not the AI, so results don't all sound the same.
(() => {
    'use strict';

    const MODULE = 'tbd_names';
    const ctx = () => SillyTavern.getContext();

    // ---------- text (English first, Korean second) ----------
    const STRINGS = {
        en: {
            menu: 'TBD: Name generator',
            tagline: "Name Not Found. Let's make one!",
            target: 'Target', vibe: 'Vibe', gender: 'Gender', length: 'Length', sound: 'Sound', mustContain: 'Must contain',
            customVibePh: 'e.g. foggy harbor town', mustContainPh: 'e.g. ren',
            like: 'Like this (optional)', likePh: 'e.g. Elric, Aldous', likeMode: 'Alike in', likeModes: { sound: 'Sound', feel: 'Feel' },
            find: 'Find names', cancel: 'Cancel', again: 'Roll again',
            reviewCopy: 'Copy all', reviewTip: 'Copy every name here as text, with its fragments and the choices it was made with.', reviewCopied: 'Copied all the names.',
            copy: 'Copy', close: 'Close',
            copied: 'Copied', copyFail: "Couldn't copy. Select the text and copy it yourself.",
            tabFind: 'Find names', tabFound: 'Found', starAdd: 'Keep in Found', starRemove: 'Take out of Found',
            tabRoster: 'Roster', rosterLists: 'Lists', rosterUse: 'Use as', rosterUses: { asis: 'As is', vary: 'Vary (AI)' },
            rosterNone: 'No list for this target yet. Make one in the Roster tab: paste names you found, one per line.',
            rosterNeed: { none: 'Make a list in the Roster tab first.', pick: 'Pick at least one list.' },
            rosterJoinHint: 'Pick a given-only list and a family-only list together to join them into full names.',
            rosterJoinOn: 'Given names and family names are joined into full names.',
            rosterVaryNote: 'The AI changes each picked name into a new one. Only the picked names are sent.',
            rosterTag: 'ROSTER', rosterTip: 'Taken as it is from your own list. No AI was used.',
            rosterVariedTag: 'AI varied', rosterVariedTip: 'The AI made this from a name on your list (shown after "was").',
            rosterFrom: 'list', rosterNew: 'New list', rosterEdit: 'Edit', rosterExportOne: 'Export this list (.txt)',
            rosterEmpty: 'No lists yet. A list is names you found yourself (a register of nobles, old place names…), pasted one per line.',
            rosterPrivacy: 'Lists are kept only in your SillyTavern settings. "As is" sends nothing anywhere; "Vary (AI)" sends just the names it picks to the AI.',
            rosterTotal: (l, n, max) => `${l} list${l === 1 ? '' : 's'} · ${n} / ${max} names`,
            rosterExport: 'Export all', rosterImport: 'Import', rosterUndo: t => `Bring back "${t}"`,
            rosterImportTip: 'A Roster file (.json), or a plain text file with one name per line (.txt, .csv) as a new list.',
            rosterTitle: 'List name', rosterUntitled: n => `List ${n}`, rosterKind: 'Kind of list',
            rosterKinds: { full: 'Full names', given: 'Given names only', family: 'Family names only' },
            rosterHelp: 'One name per line. To add a note: name | note (rows pasted from a sheet work too). Lines starting with # are skipped.',
            rosterPh: 'Paste names here, one per line',
            rosterCount: (n, d, b) => `${n} name${n === 1 ? '' : 's'}${d ? ` · ${d} repeated line${d === 1 ? '' : 's'} dropped on save` : ''}${b ? ` · ${b} line${b === 1 ? '' : 's'} skipped` : ''}`,
            rosterSave: 'Save', rosterCancel: 'Cancel', rosterDelete: 'Delete', rosterDeleteSure: 'Delete for real?',
            rosterSaved: 'List saved.', rosterNoNames: 'There are no names to save yet.',
            rosterCut: (n, max) => `Only the first ${n} names were kept (up to ${max} names across all lists).`,
            rosterFull: max => `All lists together are full (${max} names). Delete a list or some names first.`,
            rosterListsFull: max => `You can keep up to ${max} lists.`,
            rosterImported: (l, n) => `Added ${l} list${l === 1 ? '' : 's'} (${n} name${n === 1 ? '' : 's'}).`,
            rosterEmptyErr: 'No new names left in these lists for these choices. Try other lists or conditions.',
            foundRoster: n => `200 OK — ${n} name${n === 1 ? '' : 's'} from your lists`,
            varyFail: '206 — the AI change failed; showing the names from your lists as they are.',
            varySome: (n, all) => `206 — ${n} of ${all} changed by the AI; the rest are from your lists as they are.`,
            foundEmpty: 'Nothing here yet. Tap ☆ next to a name to keep it here.', foundAll: 'All', foundFrom: 'from',
            foundRemove: 'Remove from Found', foundExport: 'Export', foundImport: 'Import',
            foundExportTip: 'Save Found as a file, as a backup or to move it.', foundImportTip: 'Add names from a Found file. Names you already have are skipped.',
            foundImported: n => `Added ${n} name${n === 1 ? '' : 's'} to Found`, foundImportBad: "Couldn't read that file.",
            foundFull: n => `Found is full (${n}). Remove some names first.`,
            foundHint: 'Names in Found are also kept off new results.',
            empty: 'Pick your conditions and press "Find names".',
            parseFail: "The AI's answer couldn't be read. Try again.",
            allFiltered: 'Every name was on the avoid list. Try again.',
            found: n => `200 OK — ${n} name${n === 1 ? '' : 's'} found`,
            foundCut: n => `206 — the answer was cut off; ${n} name${n === 1 ? '' : 's'} saved. Raise "Max response tokens" in settings.`,
            cutFail: 'The answer was cut off. Raise "Max response tokens" in settings and try again.',
            thinkFail: 'The AI only thought and wrote no answer. Set "Thinking effort" to Low in settings, or raise "Max response tokens".',
            emptyFail: 'The AI sent back an empty answer. A thinking model may have spent every token on thinking: set "Thinking effort" to Low or raise "Max response tokens". With a connection profile, also keep "Send the connection profile\'s preset too" off.',
            showRaw: 'See the answer', hideRaw: 'Hide the answer', rawEmpty: '(empty — no thinking and no answer came back)',
            sThink: 'Thinking effort (thinking models)', sThinkOpts: { default: "Default (don't send)", min: 'Minimal', low: 'Low', medium: 'Medium', high: 'High' },
            sThinkHint: 'Naming needs little thinking. If a thinking model answers empty or slowly, pick Low. Leave on Default for other models. On a Custom (OpenAI-compatible) connection, SillyTavern sends this only for OpenAI models: use the service\'s own connection (like NanoGPT), or pick a non-thinking model. Minimal asks the model not to think at all, so models that always think may refuse it: use Low then. If this seems to do nothing, another extension may be changing the request on its way out.',
            sPreset: "Send the connection profile's preset too", sPresetHint: 'Off by default. A roleplay preset can make the AI answer empty or in character. Turn on only if your model needs its preset.',
            err: m => `500 — ${m}`,
            cancelled: '499 — cancelled',
            busy: 'Already searching. Wait or cancel first.',
            noProfileApi: "This SillyTavern version can't send requests with a connection profile.",
            t: { person: 'Person', place: 'Place', shop: 'Shop', item: 'Item', other: 'Other' },
            v: { fantasy: 'Fantasy', medieval: 'Medieval', scifi: 'Sci-fi / cyber', modern: 'Modern', gothic: 'Gothic', cozy: 'Cozy / whimsical', myth: 'Myth & legend', game: 'Fantasy game', cosmic: 'Lovecraftian', weird: 'Weird', custom: 'Custom…' },
            g: { any: 'Any', feminine: 'Feminine', masculine: 'Masculine', neutral: 'Neutral' },
            l: { any: 'Any', short: 'Short', medium: 'Medium', long: 'Long' },
            s: { any: 'Any', soft: 'Soft', hard: 'Hard', sharp: 'Sharp', bright: 'Bright', dark: 'Dark' },
            refineBtn: 'Reshape the sound', refining: 'Reshaping…', refineCancel: 'Cancel',
            moreBtn: 'More buttons (refine, search)', rerollBtn: 'Swap just this name', rerolling: 'Finding another…', rerolled: '200 OK — name swapped',
            r: { soft: 'Softer', hard: 'Harder', sharp: 'Sharper', bright: 'Brighter', dark: 'Darker', shorter: 'Shorter', longer: 'Longer' },
            variants: n => `200 OK — ${n} variant${n === 1 ? '' : 's'} found`,
            kind: 'Kind', detail: 'Details (optional)', otherWhat: 'Name for what?', otherPh: 'e.g. a pirate ship, a guild',
            detailPh: { place: 'e.g. an abandoned subway station', shop: 'e.g. a repair shop open only at night', item: 'e.g. a half-broken military drone' },
            k: {
                place: { any: 'Any', region: 'Country / region', city: 'City', town: 'Town / neighborhood', street: 'Street / district', building: 'Building / facility', transit: 'Station / port / airport', park: 'Park / square', mountain: 'Mountain / hill', water: 'River / lake', forest: 'Forest', sea: 'Sea / island', fort: 'Fort / base', ruins: 'Ruins / abandoned place', custom: 'Custom…' },
                shop: { any: 'Any', restaurant: 'Restaurant', cafe: 'Café / desserts', bakery: 'Bakery', bar: 'Bar / pub', lodging: 'Inn / hotel', store: 'Store / market', clothes: 'Clothing', books: 'Books / stationery', pharmacy: 'Pharmacy / apothecary', repair: 'Repair shop / workshop', electronics: 'Electronics / machines', weapons: 'Weapons / gear', beauty: 'Hair / grooming', florist: 'Florist / plants', antiques: 'Antiques / second-hand', custom: 'Custom…' },
                item: { any: 'Any', wearable: 'Worn / carried', tool: 'Tool / machine', device: 'Electronics / gadget', vehicle: 'Vehicle', food: 'Food / drink', medicine: 'Medicine / chemical', weapon: 'Weapon', records: 'Book / document / record', furniture: 'Furniture / household', collectible: 'Art / collectible', product: 'Product / brand', custom: 'Custom…' },
            },
            parts: 'Name parts', extras: 'Extras', more: 'More options',
            pc: { given: 'Given', middle: 'Middle', family: 'Family' }, tpc: { tfront: 'Title start', tend: 'Title end' },
            ex: { title: 'Title', particle: 'Noble particle', origin: 'Place of origin', patronymic: "Father's-name surname", epithet: 'Nickname / epithet', religious: 'Religious name', codename: 'Codename', alias: 'Alias / stage name' },
            fixedFamily: 'Keep this family name (optional)', fixedFamilyPh: 'e.g. Holloway',
            realNames: 'Real names', realOpts: { invented: 'Invented only', near: 'Close to real names', mix: 'Mix in real names', only: 'Real names only' },
            realPlaces: 'Real places', realPlaceOpts: { invented: 'Invented only', near: 'Close to real places', mix: 'Mix in real places', only: 'Real places only' },
            realPlaceTip: 'The AI says this is a real place name. It can be wrong: check with 🔎.',
            realTag: 'real', realTip: 'The AI says real people use this name. It can be wrong: check with 🔎.',
            wordMode: 'Word names', wordModes: { avoid: 'Avoid', mix: 'Mix in', main: 'Mostly' },
            wordModeTip: { avoid: 'Invented names, not plain words (as before).', mix: 'About one name in three is made from a pretty real word.', main: 'Nearly every name is made from a pretty real word.' },
            wordOff: { like: 'Not used now: the "Like this" words lead.', real: 'Not used now: "Real names only" leads.' },
            wordMeanTag: (m, lang) => `word: ${[m, lang].filter(Boolean).join(' · ')}`, wordMeanTip: "Made from a real word. The meaning and language are the AI's guess.",
            checkBtn: 'Check this name (Wikipedia)', checking: 'Checking Wikipedia…', checkFail: "Couldn't reach Wikipedia.",
            checkNone: '✓ no page', checkMany: 'several pages with this name', checkNamePage: 'a page about the name (people use it)',
            checkFull: 'Full', checkWiki: 'Wikipedia', checkEn: 'English Wikipedia', checkKo: 'Korean Wikipedia', checkJa: 'Japanese Wikipedia',
            checkGoogle: 'Search Google', checkAsk: 'Ask the AI too', checkAsking: 'Asking…', checkAiTag: 'AI guess', checkAiEmpty: '(no answer)',
            clicheTag: 'AI favorite', clicheTip: 'A name AI models hand out very often.',
            canonTag: 'Lovecraft', canonTip: "A name from Lovecraft's own stories.",
            method: 'Made with', methods: { ai: 'AI', cache: 'Archive', polish: 'Archive + AI', roster: 'Roster' }, rootsLabel: 'Roots', ckLabel: 'Kind of name',
            roots: { latin: 'Latin', oldenglish: 'Old English', norman: 'Norman / French', germanic: 'Germanic', celtic: 'Celtic', norse: 'Norse', greek: 'Ancient Greek', slavic: 'Slavic', korean: 'Korean', chinese: 'Chinese', japanese: 'Japanese' },
            rootMix: { split: 'Split', merge: 'Merge' }, rootMixTip: { split: 'Each name from one root, taking turns.', merge: 'Each name mixes two roots: one part from each.' },
            mergeOff: { place: 'Split for now: "Real places only" can\'t give place names that blend two roots.', person: 'Split for now: "Real names only" can\'t give names that blend two roots.' },
            aiRootAny: 'Any', aiRootOff: { like: 'Not used now: the "Like this" words lead.', cosmic: 'Not used now: Lovecraftian invented names stay eldritch.' },
            ck: { common: 'Common name', noble: 'Noble house', religious: 'Monastic / saint', royal: 'Royal / ruler', warrior: 'Warrior / byname', scholar: 'Scholar (Latin)' },
            branch: { patron: "father's name", place: 'home place', dwell: 'where they lived', trade: 'trade', looks: 'looks / nickname', pure: 'native Korean', now: 'Italy today', nowde: 'Germany today', nowfr: 'France today', nowgb: 'Britain today', nowsc: 'Scandinavia today', nowscn: 'Scandinavia today (Norway)', nowscs: 'Scandinavia today (Sweden)', nowscd: 'Scandinavia today (Denmark)', nowce: 'Celtic today', nowcei: 'Celtic today (Ireland)', nowcew: 'Celtic today (Wales)', nowgr: 'Greece today', nowpl: 'Poland today', nowes: 'Spain today', nowpt: 'Portugal today', nowcz: 'Czechia today', nowru: 'Russia today', nowua: 'Ukraine today', nowrs: 'Serbia today', nowbg: 'Bulgaria today', nowhr: 'Croatia today', nowsk: 'Slovakia today', sam: 'Three Kingdoms', joseon: 'Goryeo–Joseon', wuxia: 'Wuxia', xianxia: 'Xianxia', epithet: 'Epithet', daoname: 'Dao name' },
            fragments: 'fragments', cacheTag: 'ARCHIVE', cacheTip: 'Built from name fragments. No AI was used.',
            foundCache: n => `200 OK — ${n} name${n === 1 ? '' : 's'} from the archive`,
            cacheEmpty: 'No new names left in the archive for these choices. Try other roots or conditions.',
            needPick: { roots: 'Pick at least one root.', kinds: 'Pick at least one kind of name.', koreanPlace: 'Korean has no place names yet. Pick another root too.', zhPlace: 'Chinese has no place names yet. Pick another root too.', jpPlace: 'Japanese has no place names yet. Pick another root too.', koKinds: 'Pick at least one kind of Korean name.', koPlaceKinds: 'Pick at least one kind of Korean place name.' },
            koRare: 'rare family name', koRareTip: 'Fewer than 10,000 people have this family name (2015 Korean census).',
            koNote: { mix: 'Using Split for now: Korean names can\'t be blended with another root.', place: 'Native Korean names don\'t fit countries, cities, buildings or forts; those boards use hanja names.', placeNow: 'Native Korean names don\'t fit countries, cities, forts or ruins; those boards use hanja names.', kind: 'The kinds of name above are for the other roots. Korean names are family + given only; middle names and special names aren\'t added.' }, koKindLabel: 'Korean names', koKind: { hanja: 'Hanja names', pure: 'Native Korean names' }, koKindTip: 'Both on: mixed.', koPlaceLabel: 'Korean places', koPlaceKind: { hanja: 'Hanja places', pure: 'Native Korean places' }, koPlaceEra: { now: 'Today', old: 'Old-style' }, koPlaceEraTip: { now: '', old: 'Old-style: names like Baegunsan, Songhak-ri and Byeongmaehang, for fantasy or historical stories.' }, koEraLabel: 'Era', koEra: { now: 'Today', sam: 'Three Kingdoms', joseon: 'Goryeo–Joseon' }, koEraTip: { now: '', sam: 'Three Kingdoms: old family names like Eulji and Heukchi, old endings like -bu and -hui. Famous figures of the time are left out.', joseon: 'Goryeo–Joseon: hanja names like old scholar families; women get old endings like -ok, -hyang, -wol, -rye. Famous figures of the time are left out.' }, koEraPure: 'Old-era names are hanja names only, so native Korean names aren\'t used now.', zhNote: { mix: 'Using Split for now: Chinese names and places can\'t be blended with another root.', place: 'Chinese has no place names yet; place boards use the other roots.', kind: 'The kinds of name above are for the other roots. Chinese names are family + given only.' }, zhDok: 'Korean reading', zhEra: { now: 'Today', wuxia: 'Wuxia', xianxia: 'Xianxia' }, zhEraTip: { now: '', wuxia: 'Wuxia: two-character family names like Murong and Nangong, and martial-story characters for sword, wind and snow. Famous wuxia characters are left out.', xianxia: 'Xianxia: the same two-character family names, with names of immortals and cultivators (玄, 瑶, 璃, 霄). Famous xianxia characters are left out.' }, zhTitleLabel: 'Titles', zhTitle: { off: 'Off', on: 'On', only: 'Titles only' }, zhTitleTip: { wuxia: 'On: an epithet like Iron-Blood Sword above each name. Tap it to copy just the epithet.', xianxia: 'On: a Dao name like Master Clear Void above each name. Tap it to copy just the Dao name.' }, zhTitleOnlyTip: { wuxia: 'Titles only: just epithets like Iron-Blood Sword, no names. Family and given name aren\'t used.', xianxia: 'Titles only: just Dao names like Master Clear Void, no names. Family and given name aren\'t used.' }, titleKind: { wuxia: 'Epithet', xianxia: 'Dao name' }, zhPlaceEraTip: { now: '', wuxia: 'Wuxia places: martial-story names like Qingyun Valley and Luoyan Peak. About one in ten is a famous place of the genre (Mount Hua, Peach Blossom Island), kept and marked. The Korean screen shows the Korean reading.', xianxia: 'Xianxia places: immortal realms, palaces and grotto abodes. About one in ten is a famous place of myth or story (Penglai, Kunlun), kept and marked. The Korean screen shows the Korean reading.' }, famousTag: { wuxia: 'famous in wuxia', xianxia: 'famous in xianxia' }, famousTip: { real: 'A real place, well known from wuxia stories.', story: 'A place from well-known stories of the genre.', myth: 'A place from Chinese myth and legend.' }, latEraLabel: 'Era (Western roots)', latEra: { old: 'Old', now: 'Today' }, latEraTip: { old: '', now: 'Today: real names and family names people have now; the fragments line says which country. Only common names; other kinds of name stay old.' }, latEraOld: 'No Today list yet for {roots}: those stay old.', latLandLabel: 'Latin countries (Today)', latLand: { it: 'Italy', es: 'Spain', pt: 'Portugal' }, latLandTip: 'Several on: mixed. Spanish and Portuguese names have two family names.', landLabel: { celtic: 'Celtic countries (Today)', norse: 'Scandinavian countries (Today)', slavic: 'Slavic countries (Today)' }, land: { i: 'Ireland', w: 'Wales', n: 'Norway', s: 'Sweden', d: 'Denmark', pl: 'Poland', cz: 'Czechia', ru: 'Russia', ua: 'Ukraine', rs: 'Serbia', bg: 'Bulgaria', hr: 'Croatia', sk: 'Slovakia' }, slavLandTip: "Several on: mixed. A Russian, Ukrainian or Bulgarian middle name is the father's name.", latMix: 'Using Split for now: names of today are real names and aren\'t blended with another root.', zhSound: 'Chinese sound', zhSoundTip: 'The Chinese sound written in Hangul.', zhScriptLabel: 'Chinese characters', zhScript: { simp: 'Simplified', trad: 'Traditional' }, zhScriptTip: 'Traditional: the character forms used in Taiwan and Hong Kong. Names, sounds and readings stay the same; only the characters change.', zhDokTip: 'The characters read the Korean way.', jpNote: { mix: 'Using Split for now: Japanese names and places can\'t be blended with another root.', place: 'Japanese has no place names yet; place boards use the other roots.', kind: 'The kinds of name above are for the other roots. Japanese names are family + given only.' }, jpFamLabel: 'Japanese family names', jpFamTip: { real: 'Like real life: Sato, Suzuki, Takahashi, Tanaka and Ito about one in seven.', mid: 'Balanced: Sato, Suzuki, Takahashi, Tanaka and Ito about one in ten; the rest spread out.', even: 'Even: all 104 family names equally.' }, zhFamLabel: 'Chinese family names', zhFamTip: { real: 'Like real life: Wang, Li, Zhang, Liu and Chen about one in three.', mid: 'Balanced: Wang, Li, Zhang, Liu and Chen about one in seven; the rest spread out.', even: 'Even: all 105 family names equally.' }, koFamLabel: 'Family names', koFam: { real: 'Like real life', mid: 'Balanced', even: 'Even' }, koFamTip: { real: 'Like real life: mostly Kim, Lee, Park; rare family names hardly ever.', mid: 'Balanced: common family names like Kim, Lee, Park about one in three; rare ones now and then.', even: 'Even: all 115 family names equally; rare ones come up often.' }, needErr: m => `400 — ${m}`,
            polishTag: 'AI polished', polishTip: 'Built from name fragments, then the AI smoothed the sound a little. The meanings are from the archive, not the AI.',
            keptTip: 'Built from name fragments. The AI read it and left the spelling as it was; the reading and note are from the AI.',
            polishWas: 'was', polishing: 'Polishing…',
            polishFail: '206 — the AI polish failed; showing plain Archive names.',
            polishSome: (n, all) => `206 — ${n} of ${all} polished; the rest are plain Archive names.`,
            nicks: 'Nicknames', nickCopy: 'Copy this nickname',
            copyPiece: 'Copy this part', rerollPiece: 'Swap just this part', rerollingPiece: 'Swapping one part…', pieceRerolled: '200 OK — part swapped',
            gear: 'Settings', back: 'Back',
            // settings
            sTitle: 'TBD — Name Not Found',
            sLang: 'Language', sLangAuto: 'Follow SillyTavern',
            sProfile: 'Connection profile', sProfileCurrent: '(Use current API)', sProfileMissing: '⚠️ Profile not found — pick again',
            sCount: 'Names per search (1–30)',
            sTokens: 'Max response tokens',
            sTokensHint: 'Raised automatically for big batches. Thinking models may need more, but a very high limit can let them think for a long time: set it just high enough that answers aren\'t cut off. Lower it for a very small local model.',
            sTheme: 'Theme', sEffects: 'Moving effects (glitch, flicker, scanlines)',
            sReading: 'Show how to read each name',
            sCheck: 'Check new names automatically (Wikipedia)', sCheckHint: 'Looks each new name up on Wikipedia and shows ⚠ only when a page has the same name. The names are sent to Wikipedia; 🔎 does the same, only when you tap it. This is not a legal trademark check.',
            sNicks: 'Show nicknames (people)', sNicksHint: 'Each person name also comes with 2–3 nicknames. Uses a few more tokens.',
            sWords: 'Names that are plain English words (Wren, Ox)',
            sWordOpts: { mark: 'Mark them', filter: 'Leave them out' },
            wordTag: ws => `word: ${ws.map(w => w.word).join(', ')}`,
            wordTip: 'This is an existing English word. Keep it, or reshape it with ✨.',
            sHistory: 'Avoid names I already got',
            sHistoryClear: 'Forget past names', sHistoryCleared: 'Past names forgotten',
            sHistoryShow: 'See past names ({n})', sHistoryEmpty: 'No past names yet.', sHistoryRemove: 'Forget this one',
            sBan: 'Names to always avoid (comma or new line)',
            sBanHint: 'Common AI picks are already avoided.',
            th: { st: 'Follow SillyTavern', terminal: 'Terminal', bsod: 'Blue screen', panic: 'Kernel panic', glass: 'Glass (dark)', glasslight: 'Glass (clear)', oldwin: 'Old error box', tape: 'Warning tape', neon: 'Neon glitch' },
        },
        ko: {
            menu: 'TBD: 이름 짓기',
            tagline: "Name Not Found. Let's make one!", // kept in English on purpose (part of the 404 look)
            target: '대상', vibe: '분위기', gender: '성별', length: '길이', sound: '소리 느낌', mustContain: '꼭 들어갈 글자',
            customVibePh: '예: 안개 낀 항구 마을', mustContainPh: '예: ren',
            like: '비슷하게 (안 써도 됨)', likePh: '예: Elric, Aldous', likeMode: '어떻게 비슷하게', likeModes: { sound: '소리', feel: '느낌' },
            find: '이름 찾기', cancel: '취소', again: '다시 뽑기',
            reviewCopy: '전부 복사', reviewTip: '지금 보이는 이름 전부를 조각·만든 조건과 함께 글로 복사해요.', reviewCopied: '이름을 전부 복사했어요.',
            copy: '복사', close: '닫기',
            copied: '복사했어요', copyFail: '복사가 안 됐어요. 글자를 직접 골라서 복사해 주세요.',
            tabFind: '이름 찾기', tabFound: 'Found', starAdd: 'Found에 넣기', starRemove: 'Found에서 빼기',
            tabRoster: 'Roster', rosterLists: '명부', rosterUse: '쓰는 법', rosterUses: { asis: '그대로', vary: '변형 (AI)' },
            rosterNone: '이 대상의 명부가 아직 없어요. Roster 탭에서 찾아 둔 이름을 한 줄에 하나씩 붙여넣어 만들어요.',
            rosterNeed: { none: 'Roster 탭에서 명부를 먼저 만들어 주세요.', pick: '명부를 하나 이상 골라 주세요.' },
            rosterJoinHint: '"이름만" 명부와 "성만" 명부를 같이 고르면 이름과 성을 붙여서 줘요.',
            rosterJoinOn: '이름과 성을 붙여서 줘요.',
            rosterVaryNote: '고른 이름을 AI가 새 이름으로 바꿔요. 뽑힌 이름만 AI에게 보내요.',
            rosterTag: 'ROSTER', rosterTip: '내 명부에서 그대로 가져온 이름이에요. AI는 안 썼어요.',
            rosterVariedTag: 'AI 변형', rosterVariedTip: '내 명부의 이름을 AI가 바꾼 거예요("원래" 뒤가 명부 이름).',
            rosterFrom: '명부', rosterNew: '새 명부', rosterEdit: '편집', rosterExportOne: '이 명부 내보내기 (.txt)',
            rosterEmpty: '아직 명부가 없어요. 명부는 직접 찾은 이름(귀족 명부, 옛 지명…)을 한 줄에 하나씩 붙여넣어 만들어요.',
            rosterPrivacy: '명부는 실리태번 설정에만 저장돼요. "그대로"는 아무 데도 보내지 않고, "변형 (AI)"은 뽑힌 이름만 AI에게 보내요.',
            rosterTotal: (l, n, max) => `명부 ${l}개 · 이름 ${n} / ${max}`,
            rosterExport: '전부 내보내기', rosterImport: '불러오기', rosterUndo: t => `"${t}" 되살리기`,
            rosterImportTip: 'Roster 파일(.json), 또는 한 줄에 이름 하나인 글 파일(.txt, .csv)을 새 명부로.',
            rosterTitle: '명부 이름', rosterUntitled: n => `명부 ${n}`, rosterKind: '명부 종류',
            rosterKinds: { full: '전체 이름', given: '이름만', family: '성만' },
            rosterHelp: '한 줄에 이름 하나. 메모를 붙이려면 이름 | 메모 (표에서 복사해 붙여도 돼요). # 로 시작하는 줄은 건너뛰어요.',
            rosterPh: '여기에 이름을 한 줄에 하나씩 붙여넣어요',
            rosterCount: (n, d, b) => `${n}개${d ? ` · 겹친 줄 ${d}개는 저장할 때 빼요` : ''}${b ? ` · 읽지 못한 줄 ${b}개` : ''}`,
            rosterSave: '저장', rosterCancel: '취소', rosterDelete: '지우기', rosterDeleteSure: '정말 지울까요?',
            rosterSaved: '명부를 저장했어요.', rosterNoNames: '저장할 이름이 아직 없어요.',
            rosterCut: (n, max) => `앞에서부터 ${n}개만 저장했어요(명부 전부 합쳐 ${max}개까지).`,
            rosterFull: max => `명부가 꽉 찼어요(전부 합쳐 ${max}개). 명부나 이름을 먼저 지워 주세요.`,
            rosterListsFull: max => `명부는 ${max}개까지 만들 수 있어요.`,
            rosterImported: (l, n) => `명부 ${l}개(이름 ${n}개)를 더했어요.`,
            rosterEmptyErr: '이 조건으론 고른 명부에서 새 이름을 더 못 찾았어요. 명부나 조건을 바꿔 보세요.',
            foundRoster: n => `200 OK — 명부에서 이름 ${n}개 찾음`,
            varyFail: '206 — AI 변형에 실패해서 명부 이름 그대로 보여요.',
            varySome: (n, all) => `206 — ${all}개 중 ${n}개만 AI가 바꿨어요. 나머지는 명부 이름 그대로예요.`,
            foundEmpty: '아직 비어 있어요. 이름 옆 ☆를 누르면 여기 모여요.', foundAll: '전부', foundFrom: '원래 이름',
            foundRemove: 'Found에서 빼기', foundExport: '내보내기', foundImport: '불러오기',
            foundExportTip: 'Found를 파일로 저장해요. 백업하거나 옮길 때 써요.', foundImportTip: 'Found 파일에서 이름을 더해요. 이미 있는 이름은 건너뛰어요.',
            foundImported: n => `Found에 이름 ${n}개를 더했어요`, foundImportBad: '파일을 읽지 못했어요.',
            foundFull: n => `Found가 꽉 찼어요(${n}개). 몇 개 빼고 넣어 주세요.`,
            foundHint: 'Found에 넣은 이름은 새 결과에도 다시 안 나와요.',
            empty: '조건을 고르고 "이름 찾기"를 눌러 보세요.',
            parseFail: 'AI 답을 읽지 못했어요. 다시 해 보세요.',
            allFiltered: '나온 이름이 전부 피할 목록에 있었어요. 다시 해 보세요.',
            found: n => `200 OK — 이름 ${n}개 찾음`,
            foundCut: n => `206 — 답이 중간에 잘려서 ${n}개만 건졌어요. 설정에서 최대 응답 토큰을 늘려 보세요.`,
            cutFail: '답이 중간에 잘렸어요. 설정에서 최대 응답 토큰을 늘리고 다시 해 보세요.',
            thinkFail: 'AI가 생각만 하고 답을 안 썼어요. 설정에서 "생각 정도"를 낮게로 바꾸거나 최대 응답 토큰을 늘려 보세요.',
            emptyFail: 'AI가 빈 답을 보냈어요. 생각하는 모델이 토큰을 생각에 다 썼을 수 있어요. 설정에서 "생각 정도"를 낮게로 바꾸거나 최대 응답 토큰을 늘려 보세요. 연결 프로필을 쓰면 "연결 프로필의 프리셋도 같이 보내기"는 꺼 두세요.',
            showRaw: '받은 답 보기', hideRaw: '받은 답 접기', rawEmpty: '(비어 있음 — 생각도 답도 안 왔어요)',
            sThink: '생각 정도 (생각하는 모델용)', sThinkOpts: { default: '기본 (안 보냄)', min: '최소', low: '낮게', medium: '보통', high: '높게' },
            sThinkHint: '이름 짓기는 길게 생각할 필요가 없어요. 생각하는 모델이 빈 답을 보내거나 느리면 "낮게"로 두세요. 다른 모델은 기본 그대로 두면 돼요. Custom(OpenAI 호환) 연결에선 실리태번이 OpenAI 모델에만 이 값을 보내요. NanoGPT 같은 전용 연결을 쓰거나, 생각 안 하는 모델을 고르세요. "최소"는 생각을 아예 하지 말라는 뜻이라, 항상 생각하는 모델은 거절할 수 있어요. 그럴 땐 "낮게"로 두세요. 설정이 안 먹히는 것 같으면 다른 확장이 요청을 가로채고 있을 수 있어요.',
            sPreset: '연결 프로필의 프리셋도 같이 보내기', sPresetHint: '기본은 꺼짐이에요. 롤플레이 프리셋을 같이 보내면 AI가 빈 답이나 롤플레이로 답할 수 있어요. 모델에 프리셋이 꼭 필요할 때만 켜세요.',
            err: m => `500 — ${m}`,
            cancelled: '499 — 취소함',
            busy: '이미 찾는 중이에요. 기다리거나 먼저 취소해 주세요.',
            noProfileApi: '이 실리태번 버전에선 연결 프로필로 요청할 수 없어요.',
            t: { person: '사람', place: '장소', shop: '가게', item: '아이템', other: '기타' },
            v: { fantasy: '판타지', medieval: '중세', scifi: 'SF / 사이버', modern: '현대', gothic: '고딕', cozy: '포근한', myth: '신화·전설', game: '판타지 게임', cosmic: '러브크래프트풍', weird: '기묘한', custom: '직접 쓰기…' },
            g: { any: '상관없음', feminine: '여성적', masculine: '남성적', neutral: '중성적' },
            l: { any: '상관없음', short: '짧게', medium: '보통', long: '길게' },
            s: { any: '상관없음', soft: '부드럽게', hard: '단단하게', sharp: '날카롭게', bright: '밝게', dark: '어둡게' },
            refineBtn: '소리 다듬기', refining: '다듬는 중…', refineCancel: '취소',
            moreBtn: '버튼 더 보기 (다듬기·검색)', rerollBtn: '이 이름만 다시 뽑기', rerolling: '다른 이름 찾는 중…', rerolled: '200 OK — 이름 바꿈',
            r: { soft: '더 부드럽게', hard: '더 단단하게', sharp: '더 날카롭게', bright: '더 밝게', dark: '더 어둡게', shorter: '더 짧게', longer: '더 길게' },
            variants: n => `200 OK — 변형 ${n}개 찾음`,
            kind: '종류', detail: '자세히 (안 써도 됨)', otherWhat: '무엇의 이름?', otherPh: '예: 해적선, 길드',
            detailPh: { place: '예: 버려진 지하철역', shop: '예: 밤에만 여는 수리점', item: '예: 반쯤 부서진 군용 드론' },
            k: {
                place: { any: '상관없음', region: '나라·지역', city: '도시', town: '동네·마을', street: '거리·구역', building: '건물·시설', transit: '역·항구·공항', park: '공원·광장', mountain: '산·언덕', water: '강·호수', forest: '숲', sea: '바다·섬', fort: '요새·기지', ruins: '폐허·버려진 곳', custom: '직접 쓰기…' },
                shop: { any: '상관없음', restaurant: '식당', cafe: '카페·디저트', bakery: '빵집', bar: '술집·바', lodging: '숙소(여관·호텔)', store: '마트·잡화점', clothes: '옷가게', books: '서점·문구점', pharmacy: '약국·약방', repair: '수리점·공방', electronics: '전자기기·기계 상점', weapons: '무기·장비점', beauty: '미용실·몸단장', florist: '꽃집·식물', antiques: '골동품·중고', custom: '직접 쓰기…' },
                item: { any: '상관없음', wearable: '입는 것·지니는 것', tool: '도구·기계', device: '전자기기·장치', vehicle: '탈것', food: '먹을 것·마실 것', medicine: '약·화학품', weapon: '무기', records: '책·문서·기록', furniture: '가구·집 소품', collectible: '예술품·수집품', product: '상품·브랜드', custom: '직접 쓰기…' },
            },
            parts: '이름 구성', extras: '특수한 이름', more: '조건 더 보기',
            pc: { given: '이름', middle: '미들네임', family: '성' }, tpc: { tfront: '호 앞', tend: '호 끝' },
            ex: { title: '직함·존칭', particle: '귀족 표시', origin: '출신지', patronymic: '아버지 이름 성', epithet: '별명·칭호', religious: '세례명·수도명', codename: '코드네임', alias: '가명·예명' },
            fixedFamily: '성 고정 (안 써도 됨)', fixedFamilyPh: '예: Holloway',
            realNames: '실제 이름', realOpts: { invented: '지어낸 이름만', near: '실제 이름 비슷하게', mix: '실제 이름도 섞기', only: '실제 이름만' },
            realPlaces: '실제 지명', realPlaceOpts: { invented: '지어낸 지명만', near: '실제 지명 비슷하게', mix: '실제 지명도 섞기', only: '실제 지명만' },
            realPlaceTip: 'AI가 실제로 있는 지명이라고 했어요. 틀릴 수 있으니 🔎로 확인해 보세요.',
            realTag: '실제', realTip: 'AI가 실제로 쓰는 이름이라고 했어요. 틀릴 수 있으니 🔎로 확인해 보세요.',
            wordMode: '낱말 이름', wordModes: { avoid: '피하기', mix: '섞기', main: '위주로' },
            wordModeTip: { avoid: '낱말이 아닌 지어낸 이름(지금까지와 같음).', mix: '3개 중 1개쯤은 예쁜 진짜 낱말로 만들어요.', main: '거의 다 예쁜 진짜 낱말로 만들어요.' },
            wordOff: { like: '지금은 안 써요: "비슷하게" 단어를 따라가요.', real: '지금은 안 써요: "실제 이름만"을 따라가요.' },
            wordMeanTag: (m, lang) => `낱말: ${[m, lang].filter(Boolean).join(' · ')}`, wordMeanTip: '진짜 낱말로 만든 이름이에요. 뜻과 언어는 AI 추정이에요.',
            checkBtn: '이름 확인 (위키백과)', checking: '위키백과 찾는 중…', checkFail: '위키백과에 연결하지 못했어요',
            checkNone: '✓ 없음', checkMany: '같은 이름 여러 개', checkNamePage: '이름 문서 (실제로 쓰는 이름)',
            checkFull: '전체', checkWiki: '위키백과', checkEn: '영어 위키', checkKo: '한국어 위키', checkJa: '일본어 위키',
            checkGoogle: '구글에서 보기', checkAsk: 'AI에게도 묻기', checkAsking: '묻는 중…', checkAiTag: 'AI 추정', checkAiEmpty: '(답 없음)',
            clicheTag: 'AI 단골', clicheTip: 'AI가 아주 자주 내는 이름이에요.',
            canonTag: '원작', canonTip: '러브크래프트 원작에 나오는 이름이에요.',
            method: '만드는 방식', methods: { ai: 'AI', cache: 'Archive', polish: 'Archive + AI', roster: 'Roster' }, rootsLabel: '뿌리', ckLabel: '이름 종류',
            roots: { latin: '라틴', oldenglish: '옛 영어', norman: '노르만·프랑스', germanic: '게르만', celtic: '켈트', norse: '북유럽', greek: '고대 그리스', slavic: '슬라브', korean: '한국', chinese: '중국', japanese: '일본' },
            rootMix: { split: 'Split', merge: 'Merge' }, rootMixTip: { split: '이름마다 뿌리 하나씩, 돌아가며.', merge: '이름마다 뿌리 두 개를 섞어요: 조각 하나씩.' },
            mergeOff: { place: '지금은 Split로 뽑아요: "실제 지명만"은 두 뿌리를 섞은 지명을 줄 수 없어요.', person: '지금은 Split로 뽑아요: "실제 이름만"은 두 뿌리를 섞은 이름을 줄 수 없어요.' },
            aiRootAny: '상관없음', aiRootOff: { like: '지금은 안 써요: "비슷하게" 단어를 따라가요.', cosmic: '지금은 안 써요: 러브크래프트풍 지어낸 이름은 이질적인 이름이라서요.' },
            ck: { common: '일반 인명', noble: '귀족 가문', religious: '수도원·성인', royal: '왕족·군주', warrior: '전사·별칭', scholar: '학자 (라틴식)' },
            branch: { patron: '아버지 이름', place: '출신 지명', dwell: '사는 곳', trade: '직업', looks: '생김새·별명', pure: '순우리말', now: '요즘 이탈리아', nowde: '요즘 독일', nowfr: '요즘 프랑스', nowgb: '요즘 영국', nowsc: '요즘 북유럽', nowscn: '요즘 북유럽 (노르웨이)', nowscs: '요즘 북유럽 (스웨덴)', nowscd: '요즘 북유럽 (덴마크)', nowce: '요즘 켈트', nowcei: '요즘 켈트 (아일랜드)', nowcew: '요즘 켈트 (웨일스)', nowgr: '요즘 그리스', nowpl: '요즘 폴란드', nowes: '요즘 스페인', nowpt: '요즘 포르투갈', nowcz: '요즘 체코', nowru: '요즘 러시아', nowua: '요즘 우크라이나', nowrs: '요즘 세르비아', nowbg: '요즘 불가리아', nowhr: '요즘 크로아티아', nowsk: '요즘 슬로바키아', sam: '삼국풍', joseon: '고려·조선풍', wuxia: '무협', xianxia: '선협', epithet: '별호', daoname: '도호' },
            fragments: 'fragments', cacheTag: 'ARCHIVE', cacheTip: '이름 조각으로 만든 이름이에요. AI는 안 썼어요.',
            foundCache: n => `200 OK — 아카이브에서 이름 ${n}개 찾음`,
            cacheEmpty: '이 조건으론 아카이브에서 새 이름을 더 못 찾았어요. 뿌리나 조건을 바꿔 보세요.',
            needPick: { roots: '뿌리를 하나 이상 골라 주세요.', kinds: '이름 종류를 하나 이상 골라 주세요.', koreanPlace: '한국 지명은 아직 없어요. 다른 뿌리도 골라 주세요.', zhPlace: '중국 지명은 아직 없어요. 다른 뿌리도 골라 주세요.', jpPlace: '일본 지명은 아직 없어요. 다른 뿌리도 골라 주세요.', koKinds: '한국 이름 종류를 하나 이상 골라 주세요.', koPlaceKinds: '한국 지명 종류를 하나 이상 골라 주세요.' },
            koRare: '희귀 성', koRareTip: '이 성을 가진 사람이 1만 명이 안 돼요(2015년 인구주택총조사).',
            koNote: { mix: '지금은 Split로 뽑아요: 한국 이름은 다른 뿌리와 섞을 수 없어요.', place: '나라·도시·건물·요새 판에선 순우리말 지명이 안 어울려서 한자 지명으로 뽑아요.', placeNow: '나라·도시·요새·폐허 판에선 순우리말 지명이 안 어울려서 한자 지명으로 뽑아요.', kind: '위 "이름 종류"는 다른 뿌리에만 써요. 한국 이름은 성 + 이름으로만 만들고, 미들네임·특수한 이름은 안 붙어요.' }, koKindLabel: '한국 이름', koKind: { hanja: '한자 이름', pure: '순우리말 이름' }, koKindTip: '둘 다 켜면 섞어서 뽑아요.', koPlaceLabel: '한국 지명', koPlaceKind: { hanja: '한자 지명', pure: '순우리말 지명' }, koPlaceEra: { now: '요즘', old: '옛날' }, koPlaceEraTip: { now: '', old: '옛날: 백운산·송학리·벽매항 같은 옛 지명 느낌. 판타지·사극에 어울려요.' }, koEraLabel: '시대 느낌', koEra: { now: '요즘', sam: '삼국풍', joseon: '고려·조선풍' }, koEraTip: { now: '', sam: '삼국풍: 을지·흑치 같은 옛 성과 -부·-희 같은 옛 이름 끝. 그 시대 유명 인물 이름은 안 나와요.', joseon: '고려·조선풍: 옛 양반 이름 같은 한자 조합, 여자는 -옥·-향·-월·-례 같은 옛 끝. 그 시대 유명 인물 이름은 안 나와요.' }, koEraPure: '옛 시대 느낌은 한자 이름으로만 뽑아요. 지금은 순우리말 이름을 안 써요.', zhNote: { mix: '지금은 Split로 뽑아요: 중국 이름·지명은 다른 뿌리와 섞을 수 없어요.', place: '중국 지명은 아직 없어요. 장소 판에선 다른 뿌리만 써요.', kind: '위 "이름 종류"는 다른 뿌리에만 써요. 중국 이름은 성 + 이름으로만 만들어요.' }, zhDok: '독음', zhEra: { now: '요즘', wuxia: '무협', xianxia: '선협' }, zhEraTip: { now: '', wuxia: '무협: 모용·남궁 같은 복성과 검·풍·설 같은 무협 글자. 한국어 화면에선 한국식 독음으로 크게 보이고, 복사도 독음으로 해요. 유명 무협 인물 이름은 안 나와요.', xianxia: '선협: 무협과 같은 복성에 현·요·리·소 같은 신선·수도자 느낌 이름. 한국어 화면에선 한국식 독음으로 크게 보이고, 복사도 독음으로 해요. 유명 선협 인물 이름은 안 나와요.' }, zhTitleLabel: '호 붙이기', zhTitle: { off: '안 붙임', on: '붙임', only: '호만' }, zhTitleTip: { wuxia: '붙임: 이름 위에 철혈검 같은 별호가 붙어요. 누르면 별호만 복사돼요.', xianxia: '붙임: 이름 위에 청허자 같은 도호가 붙어요. 누르면 도호만 복사돼요.' }, zhTitleOnlyTip: { wuxia: '호만: 이름 없이 철혈검 같은 별호만 뽑아요. 성·이름 칸은 안 써요.', xianxia: '호만: 이름 없이 청허자 같은 도호만 뽑아요. 성·이름 칸은 안 써요.' }, titleKind: { wuxia: '별호', xianxia: '도호' }, zhPlaceEraTip: { now: '', wuxia: '무협 지명: 청운곡·낙안봉 같은 무협풍 이름. 열에 하나쯤은 화산·도화도 같은 유명한 무협 명소가 그대로 나오고 표시가 붙어요. 한국어 화면에선 독음으로 보여요.', xianxia: '선협 지명: 신선 사는 궁·봉우리·동부 같은 이름. 열에 하나쯤은 봉래·곤륜 같은 신화·작품 속 명소가 그대로 나오고 표시가 붙어요. 한국어 화면에선 독음으로 보여요.' }, famousTag: { wuxia: '무협 명소', xianxia: '선협 명소' }, famousTip: { real: '실제 장소예요. 무협에 자주 나와요.', story: '작품 속 장소예요.', myth: '신화·전설 속 장소예요.' }, latEraLabel: '서양 뿌리 시대 느낌', latEra: { old: '옛날', now: '요즘' }, latEraTip: { old: '', now: '요즘: 지금 실제로 쓰는 이름과 성이에요. 어느 나라 이름인지는 fragments 줄에 나와요. 일반 인명만 요즘이고, 다른 이름 종류는 옛날 그대로예요.' }, latEraOld: '{roots}: 아직 요즘 목록이 없어서 옛날로 뽑아요.', latLandLabel: '라틴 나라 (요즘)', latLand: { it: '이탈리아', es: '스페인', pt: '포르투갈' }, latLandTip: '여러 개 켜면 섞어서 뽑아요. 스페인·포르투갈 이름은 성이 둘이에요.', landLabel: { celtic: '켈트 나라 (요즘)', norse: '북유럽 나라 (요즘)', slavic: '슬라브 나라 (요즘)' }, land: { i: '아일랜드', w: '웨일스', n: '노르웨이', s: '스웨덴', d: '덴마크', pl: '폴란드', cz: '체코', ru: '러시아', ua: '우크라이나', rs: '세르비아', bg: '불가리아', hr: '크로아티아', sk: '슬로바키아' }, slavLandTip: '여러 개 켜면 섞어서 뽑아요. 러시아·우크라이나·불가리아 이름은 가운데 이름 자리에 아버지 이름이 들어가요.', latMix: '지금은 Split로 뽑아요: 요즘 이름은 실제 이름이라 다른 뿌리와 섞지 않아요.', zhSound: '중국어 소리', zhSoundTip: '중국어 소리를 한글로 적은 것이에요.', zhScriptLabel: '중국 한자', zhScript: { simp: '간체', trad: '번체' }, zhScriptTip: '번체: 타이완·홍콩에서 쓰는 한자 모양이에요. 이름·소리·독음은 그대로고 한자 글자 모양만 바뀌어요.', zhDokTip: '한자를 한국식으로 읽은 것이에요. 복사하면 이름 뒤 괄호에 같이 들어가요.', jpNote: { mix: '지금은 Split로 뽑아요: 일본 이름·지명은 다른 뿌리와 섞을 수 없어요.', place: '일본 지명은 아직 없어요. 장소 판에선 다른 뿌리만 써요.', kind: '위 "이름 종류"는 다른 뿌리에만 써요. 일본 이름은 성 + 이름으로만 만들어요.' }, jpFamLabel: '일본 성 비율', jpFamTip: { real: '실제처럼: 사토·스즈키·타카하시·타나카·이토가 일곱에 하나쯤 나와요.', mid: '적당히: 사토·스즈키·타카하시·타나카·이토가 열에 하나쯤, 나머지는 고르게.', even: '골고루: 104개 성을 모두 같은 비율로 뽑아요.' }, zhFamLabel: '중국 성 비율', zhFamTip: { real: '실제처럼: 왕·리·장·류·천이 셋에 하나쯤 나와요.', mid: '적당히: 왕·리·장·류·천이 일곱에 하나쯤, 나머지는 고르게.', even: '골고루: 105개 성을 모두 같은 비율로 뽑아요.' }, koFamLabel: '성 비율', koFam: { real: '실제처럼', mid: '적당히', even: '골고루' }, koFamTip: { real: '실제처럼: 김·이·박이 대부분이고, 희귀 성은 거의 안 나와요.', mid: '적당히: 김·이·박 같은 흔한 성이 셋에 하나쯤, 희귀 성은 가끔.', even: '골고루: 115개 성을 모두 같은 비율로 뽑아요. 희귀 성도 자주 나와요.' }, needErr: m => `400 — ${m}`,
            polishTag: 'AI 다듬음', polishTip: '이름 조각으로 만든 뒤 AI가 소리를 살짝 다듬었어요. 뜻은 AI가 아니라 아카이브 자료예요.',
            keptTip: '이름 조각으로 만든 이름이에요. AI가 보고 철자는 그대로 뒀어요. 읽는 법과 설명은 AI가 썼어요.',
            polishWas: '원래', polishing: '다듬는 중…',
            polishFail: '206 — AI 다듬기에 실패해서 조각 이름 그대로 보여요.',
            polishSome: (n, all) => `206 — ${all}개 중 ${n}개만 다듬었어요. 나머지는 조각 이름 그대로예요.`,
            nicks: '애칭', nickCopy: '이 애칭 복사',
            copyPiece: '이 조각 복사', rerollPiece: '이 조각만 다시 뽑기', rerollingPiece: '조각 하나 바꾸는 중…', pieceRerolled: '200 OK — 조각 바꿈',
            gear: '설정', back: '돌아가기',
            sTitle: 'TBD — Name Not Found',
            sLang: '언어', sLangAuto: '실리태번 따라가기',
            sProfile: '연결 프로필', sProfileCurrent: '(현재 연결된 API 사용)', sProfileMissing: '⚠️ 찾을 수 없는 프로필 — 다시 골라 주세요',
            sCount: '한 번에 뽑을 이름 수 (1~30)',
            sTokens: '최대 응답 토큰',
            sTokensHint: '많이 뽑을 땐 자동으로 늘어나요. 생각하는 모델은 더 필요할 수 있지만, 너무 높으면 오래 생각할 수 있어요. 답이 잘리지 않을 만큼만 넉넉히 두세요. 아주 작은 로컬 모델이면 줄이세요.',
            sTheme: '테마', sEffects: '움직이는 효과 (글리치, 깜빡임, 스캔라인)',
            sReading: '이름 읽는 법 보기',
            sCheck: '새 이름 자동으로 확인 (위키백과)', sCheckHint: '이름이 나올 때마다 위키백과에서 찾아, 같은 이름의 문서가 있을 때만 ⚠를 보여 줘요. 이름이 위키백과로 보내져요. 🔎도 누를 때만 똑같이 보내요. 법적인 상표 확인은 아니에요.',
            sNicks: '애칭 보기 (사람 이름)', sNicksHint: '사람 이름마다 애칭 2~3개도 같이 받아요. 토큰을 조금 더 써요.',
            sWords: '평범한 영어 낱말인 이름 (Wren, Ox)',
            sWordOpts: { mark: '표시만 하기', filter: '아예 빼기' },
            wordTag: ws => `낱말: ${ws.map(w => w.ko).join(', ')}`,
            wordTip: '실제 영어 낱말이에요. 그대로 써도 되고, ✨로 바꿔 볼 수도 있어요.',
            sHistory: '이미 나온 이름은 피하기',
            sHistoryClear: '지난 이름 잊기', sHistoryCleared: '지난 이름을 잊었어요',
            sHistoryShow: '지난 이름 보기 ({n}개)', sHistoryEmpty: '아직 지난 이름이 없어요.', sHistoryRemove: '이 이름 잊기',
            sBan: '항상 피할 이름 (쉼표나 줄바꿈으로 구분)',
            sBanHint: 'AI가 자주 내는 뻔한 이름은 이미 피하고 있어요.',
            th: { st: '실리태번 따라가기', terminal: '터미널', bsod: '블루스크린', panic: '커널 패닉', glass: '유리 (어둡게)', glasslight: '유리 (맑게)', oldwin: '옛날 오류창', tape: '경고 테이프', neon: '네온 글리치' },
        },
    };

    // How each theme talks while it works.
    const THEME_TEXT = {
        st:       { code: '404', title: 'TBD', loading: ['404… searching'] },
        terminal: { code: '404', title: 'TBD > name not found_', loading: ['$ find --name', '$ scanning syllables…'] },
        bsod:     { code: ':(', title: 'TBD ran into a missing name', loading: ['Collecting name info… 0% complete', 'Collecting name info… 37% complete', 'Collecting name info… 82% complete'] },
        panic:    { code: 'FATAL 0x404', title: 'KERNEL PANIC — TBD', loading: ['> name == undefined', '> memory dump… OK', '> recovering name from fragments_'] },
        glass:      { code: '404', title: 'TBD // glass fault', loading: ['> refracting…', '> sweeping up shards…', '> name reassembled_'] },
        glasslight: { code: '404', title: 'TBD // glass fault', loading: ['> refracting…', '> sweeping up shards…', '> name reassembled_'] },
        oldwin:     { code: '404', title: 'TBD.exe — Name Not Found', loading: ['Searching for names…', 'Please wait…', 'Almost done…'] },
        tape:       { code: 'SYSTEM FAILURE', title: '404 TBD / SYSTEM FAILURE', loading: ['ERR_NAME_NOT_FOUND', '> retrying…', '> rebuilding name index_'] },
        neon:       { code: '404', title: 'TBD // name not found', loading: ['> signal lost…', '> re-syncing…', '> name found in the static_'] },
    };
    const THEMES = Object.keys(THEME_TEXT);

    // Names AI models reach for again and again. Always avoided.
    const CLICHES = [
        'Elara', 'Lyra', 'Kael', 'Kaelen', 'Seraphina', 'Aria', 'Thorne', 'Vex', 'Zephyr', 'Nyx', 'Aurelia',
        'Lysandra', 'Caelum', 'Elowen', 'Rowan', 'Sable', 'Elysia', 'Isolde', 'Evander', 'Orion', 'Luna',
        'Aelwyn', 'Thalia', 'Seren', 'Liora', 'Kira', 'Zara', 'Eldrin', 'Lucian', 'Cassian', 'Silas',
        'Eldoria', 'Silverwood', 'Ravenshollow', 'Whisperwind', 'Mistvale', 'Shadowmere', 'Starfall',
        'Moonwhisper', 'Ironforge', 'Brightwater', 'Stormhaven',
    ];

    // Everyday English words AI likes to pass off as names (Wren, Ox). Not banned: just marked,
    // or filtered if the user asks. "word=Korean meaning", split by ";".
    const WORD_NAMES = new Map((
        'wren=굴뚝새;robin=울새;finch=되새;sparrow=참새;raven=큰까마귀;rook=떼까마귀;crow=까마귀;jay=어치;lark=종다리;swift=칼새;swallow=제비;' +
        'heron=왜가리;crane=두루미;hawk=매;falcon=송골매;kestrel=황조롱이;merlin=쇠황조롱이;owl=부엉이;dove=비둘기;starling=찌르레기;magpie=까치;' +
        'kite=솔개;osprey=물수리;egret=백로;ibis=따오기;linnet=홍방울새;thrush=지빠귀;plover=물떼새;tern=제비갈매기;gull=갈매기;swan=백조;teal=쇠오리;' +
        'phoenix=불사조;griffin=그리핀;drake=수오리;fox=여우;wolf=늑대;bear=곰;ox=황소;bull=황소;stag=수사슴;hart=수사슴;doe=암사슴;fawn=새끼 사슴;' +
        'elk=엘크;hare=산토끼;lynx=스라소니;otter=수달;badger=오소리;boar=멧돼지;lion=사자;tiger=호랑이;panther=표범;puma=퓨마;jaguar=재규어;' +
        'colt=망아지;mare=암말;pony=조랑말;ram=숫양;lamb=어린 양;mole=두더지;mink=밍크;ermine=흰담비;stoat=담비;weasel=족제비;newt=영원;toad=두꺼비;' +
        'viper=독사;adder=살무사;cobra=코브라;pike=강꼬치고기;trout=송어;moth=나방;wasp=말벌;cricket=귀뚜라미;ash=물푸레나무·재;oak=참나무;elm=느릅나무;' +
        'birch=자작나무;willow=버드나무;hazel=개암나무;alder=오리나무;rowan=마가목;aspen=사시나무;cedar=삼나무;pine=소나무;yew=주목;holly=호랑가시나무;' +
        'ivy=담쟁이;laurel=월계수;myrtle=도금양;olive=올리브;maple=단풍나무;linden=보리수;heather=헤더;fern=고사리;moss=이끼;reed=갈대;sage=세이지;' +
        'basil=바질;thyme=백리향;clover=토끼풀;daisy=데이지;lily=백합;rose=장미;iris=붓꽃;violet=제비꽃;poppy=양귀비;tansy=쑥국화;aster=과꽃;' +
        'dahlia=달리아;jasmine=재스민;lavender=라벤더;lotus=연꽃;orchid=난초;briar=찔레;bramble=가시덤불;thistle=엉겅퀴;nettle=쐐기풀;sorrel=수영;' +
        'saffron=사프란;juniper=노간주나무;hawthorn=산사나무;blossom=꽃;petal=꽃잎;berry=베리;plum=자두;cherry=체리;peach=복숭아;quince=모과;' +
        'amber=호박;jade=옥;jet=흑옥;onyx=오닉스;opal=오팔;pearl=진주;ruby=루비;garnet=석류석;beryl=녹주석;coral=산호;crystal=수정;emerald=에메랄드;' +
        'sapphire=사파이어;topaz=토파즈;jasper=벽옥;agate=마노;flint=부싯돌;slate=점판암;cobalt=코발트;iron=철;steel=강철;silver=은;gold=금;' +
        'copper=구리;storm=폭풍;rain=비;snow=눈;frost=서리;hail=우박;mist=안개;fog=안개;cloud=구름;thunder=천둥;gale=강풍;breeze=산들바람;' +
        'dawn=새벽;dusk=해질녘;night=밤;star=별;sun=해;moon=달;sky=하늘;nova=신성;comet=혜성;aurora=오로라;echo=메아리;ember=불씨;blaze=불길;' +
        'flame=불꽃;spark=불똥;smoke=연기;cinder=타다 남은 재;tide=조수;wave=파도;river=강;brook=시내;lake=호수;marsh=늪;moor=황야;heath=황야;' +
        'glen=골짜기;dale=골짜기;vale=골짜기;ridge=산등성이;cliff=절벽;stone=돌;rock=바위;cove=작은 만;isle=섬;shore=해변;winter=겨울;summer=여름;' +
        'autumn=가을;blue=파랑;red=빨강;grey=회색;gray=회색;scarlet=주홍;crimson=진홍;sable=검은담비·검은색;ivory=상아;indigo=남색;azure=하늘색;' +
        'cyan=청록;umber=암갈색;ochre=황토색;russet=적갈색;hope=희망;faith=믿음;grace=은혜;joy=기쁨;mercy=자비;honor=명예;justice=정의;valor=용맹;' +
        'glory=영광;haven=피난처;bliss=더없는 행복;serenity=평온;harmony=조화;liberty=자유;destiny=운명;fate=운명;rebel=반역자;jinx=징크스;' +
        'vex=성가시게 하다;hex=저주;rune=룬 문자;cipher=암호;glitch=오류;pixel=픽셀;vector=벡터;nexus=연결점;orbit=궤도;zero=영;ace=에이스;blade=칼날;' +
        'arrow=화살;bolt=볼트·번개;'
    ).split(';').filter(Boolean).map(t => { const [w, ko] = t.split('='); return [w, ko]; }));
    // The parts that are meant to be invented (family names, epithets may use real words on purpose).
    const WORD_CHECK_ROLES = ['given', 'middle'];
    function wordHits(r, form = r.form || {}) {
        // v0.2.92: real Italian names (Latin on Today) are real names; Viola or Luna isn't a slip.
        if (r.latNow) return [];
        let texts;
        if (r.pieces) texts = r.pieces.filter(p => WORD_CHECK_ROLES.includes(p.role)).map(p => p.text);
        else if (['person', 'place', 'other'].includes(form.target || 'person')) texts = [r.name];
        else return [];
        return texts.map(t => String(t).trim().toLowerCase()).filter(t => WORD_NAMES.has(t)).map(w => ({ word: w, ko: WORD_NAMES.get(w) }));
    }
    // "Like this" words: up to 5, split on commas or new lines.
    const LIKE_MAX = 60;
    function likeWords(form = {}) {
        return [...new Set(String(form.likeText || '').slice(0, LIKE_MAX).split(/[,，、\n]+/).map(w => w.trim()).filter(Boolean))].slice(0, 5);
    }
    // The typed word itself coming back is no help, so drop exact copies (the whole name, or any invented part).
    function isLikeCopy(n, form) {
        const words = new Set(likeWords(form).map(w => w.toLowerCase()));
        if (!words.size) return false;
        const texts = n.pieces ? n.pieces.filter(p => !p.fixed).map(p => p.text) : [n.name];
        return texts.some(t => words.has(String(t).trim().toLowerCase()));
    }
    // "Real names" (people only): invented only (default) / close to real names / mix in real names / real names only.
    const REAL_MODES = ['invented', 'near', 'mix', 'only'];
    // The parts the choice applies to. Extras (codename, epithet…) stay invented; a kept family name stays as it is.
    const REAL_ROLES = ['given', 'middle', 'family'];
    function realMode(form = {}) {
        if (form.target === 'person') return REAL_MODES.includes(form.realNames) ? form.realNames : 'invented';
        // v0.2.54: places (AI only) have their own choice, kept apart so "real names only" for people
        // doesn't suddenly bring real places when the target changes.
        if (form.target === 'place' && !notAi(form)) return REAL_MODES.includes(form.placeReal) ? form.placeReal : 'invented';
        return 'invented';
    }
    // Whether the AI is asked to say "real" for each name.
    function realAsk(form = {}) {
        return realMode(form) !== 'invented' && (form.target === 'place' || realRoles(form).length > 0);
    }
    // v0.2.19 word names (people, AI only): avoid (as before) / mix (about 1 in 3) / main (nearly all).
    // A pretty real word from any language, as it is or lightly changed; with roots on, from those roots' languages.
    const WORD_MODES = ['avoid', 'mix', 'main'];
    function wordMode(form = {}) {
        return form.target === 'person' && !notAi(form) && WORD_MODES.includes(form.wordMode) ? form.wordMode : 'avoid';
    }
    // Choices that win over word names: the "like" words, and "real names only".
    function wordOff(form = {}) {
        if (wordMode(form) === 'avoid') return '';
        if (likeWords(form).length) return 'like';
        if (realMode(form) === 'only') return 'real';
        return '';
    }
    function wordUsed(form = {}) {
        return wordOff(form) ? 'avoid' : wordMode(form);
    }
    function realRoles(form) {
        if (form.target !== 'person') return [];
        const shape = nameShape(form);
        if (!shape) return ['given'];
        return shape.roles.filter(r => REAL_ROLES.includes(r) && !(r === 'family' && shape.fixed));
    }
    // AI models' favorite names. With "real names only" they aren't banned (Luna is a real name), just marked.
    const CLICHE_SET = new Set(CLICHES.map(c => c.toLowerCase()));
    // Game-style favorites: only marked, never avoided (a twist on one can still be nice).
    const SOFT_CLICHES = ['Shadowfang', 'Bloodthorn', 'Aetherion', 'Dragonsbane', 'Soulreaver', 'Doomblade', 'Darkblade',
        'Netherbane', 'Voidheart', 'Shadowbane', 'Nightfall', 'Dreadmaw', 'Bloodmoon', 'Soulfire'];
    // Names from Lovecraft's own stories: marked so a copy is easy to spot. The cosmic vibe also asks not to reuse them.
    const CANON_NAMES = ['Cthulhu', 'Nyarlathotep', 'Azathoth', 'Yog-Sothoth', 'Shub-Niggurath', 'Dagon', 'Hastur', 'Tsathoggua',
        'Nodens', "R'lyeh", 'Innsmouth', 'Arkham', 'Dunwich', 'Kingsport', 'Miskatonic', 'Kadath', 'Yuggoth', 'Leng',
        'Necronomicon', 'Shoggoth', 'Mi-Go', 'Yith'];
    const SOFT_SET = new Set(SOFT_CLICHES.map(c => c.toLowerCase()));
    const CANON_SET = new Set(CANON_NAMES.map(c => c.toLowerCase()));
    function markTexts(r) {
        return r.pieces ? r.pieces.filter(p => REAL_ROLES.includes(p.role)).map(p => p.text) : [r.name];
    }
    function clicheHit(r) {
        if (r.latNow) return false;
        return markTexts(r).some(t => { const k = String(t).trim().toLowerCase(); return CLICHE_SET.has(k) || SOFT_SET.has(k); });
    }
    function canonHit(r) {
        return markTexts(r).some(t => CANON_SET.has(String(t).trim().toLowerCase()));
    }
    // "nicks" from the answer: a list (or a comma string), a few short name-like bits, not the name itself.
    function cleanNicks(v, name = '') {
        const list = Array.isArray(v) ? v : typeof v === 'string' ? v.split(/[,·/]/) : [];
        // v0.2.11: not the whole name, and not one of its words either (Pell Acerby → "Pell" is no nickname).
        const own = String(name).trim().toLowerCase();
        const words = new Set([own, ...own.split(/[\s-]+/).filter(Boolean)]);
        const out = [];
        for (const x of list) {
            const t = cleanPiece(typeof x === 'string' ? x : '');
            if (!t || t.length > 20 || !looksLikeName(t) || words.has(t.toLowerCase())) continue;
            if (!out.some(o => o.toLowerCase() === t.toLowerCase())) out.push(t);
        }
        return out.slice(0, 3);
    }
    // Avoid list + repeats + copies of the "like this" words, then real words too when the user chose to filter them.
    // In a real-names mode, a name the AI called real stays even then (Rose is both a word and a real name).
    function keepNames(list, avoid, form, st = settings()) {
        const out = filterNames(list, avoid, splitList(st.banList)).filter(n => !isLikeCopy(n, form || {}));
        if (st.wordNames !== 'filter' || wordUsed(form || {}) !== 'avoid') return out;
        const realOk = realMode(form || {}) !== 'invented';
        return out.filter(n => !wordHits(n, form).length || (realOk && n.real));
    }

    // ---------- name check (🔎) ----------
    // Looks the name up on Wikipedia (exact title only, no key needed). Korean Wikipedia is searched
    // with the Korean reading, and only when the panel is in Korean. Parts of a person's name are checked
    // one by one (a kept family name and extras like codenames are left out).
    const CHECK_ROLES = ['given', 'middle', 'family'];
    function checkTargets(r, lang = 'en') {
        // v0.2.88: a title on its own isn't a name to look up.
        if (r.titleOnly) return [];
        // v0.2.58: a Korean name is looked up in Hangul on the Korean Wikipedia.
        // v0.2.75: a Chinese name is looked up in pinyin on the English Wikipedia.
        // v0.2.79: a wuxia name read the Korean way is also looked up on the Korean Wikipedia.
        // v0.2.89: a Chinese place on the Korean screen is looked up by its Chinese sound on the Korean Wikipedia first (바이윈산).
        // v0.2.91: a wuxia / xianxia place on the Korean screen goes by its Korean reading first (화산, 청운곡).
        if (r.kor && r.kor.zh && r.kor.place && isWx(r.kor.era)) return [...(lang === 'ko' ? [{ role: 'full', text: r.kor.dok, wiki: 'ko' }] : []), { role: 'full', text: r.kor.roman, wiki: 'en' }];
        if (r.kor && r.kor.zh && r.kor.place) return [...(lang === 'ko' ? [{ role: 'full', text: r.kor.hangul, wiki: 'ko' }] : []), { role: 'full', text: r.kor.roman, wiki: 'en' }];
        if (r.kor && r.kor.zh) return [...(isWx(r.kor.era) && r.kor.dok && lang === 'ko' ? [{ role: 'full', text: r.kor.dok, wiki: 'ko' }] : []), { role: 'full', text: r.kor.roman, wiki: 'en' }];
        // v0.2.109: a Japanese name is looked up in its characters on the Japanese Wikipedia (田中陽翔).
        if (r.kor && r.kor.jp) return [{ role: 'full', text: String(r.kor.hanja).replace(/ /g, ''), wiki: 'ja' }];
        if (r.kor && r.kor.hangul) return [{ role: 'full', text: r.kor.hangul, wiki: 'ko' }];
        const out = [];
        if (r.pieces) {
            const parts = r.pieces.filter(p => CHECK_ROLES.includes(p.role));
            if (parts.length > 1) out.push({ role: 'full', text: parts.map(p => p.text).join(' '), wiki: 'en' });
            for (const p of parts) if (!p.fixed) out.push({ role: p.role, text: p.text, wiki: 'en' });
            if (!out.length) out.push({ role: 'full', text: r.name, wiki: 'en' });
        } else {
            out.push({ role: 'full', text: r.name, wiki: 'en' });
        }
        const read = String(r.read || '').trim();
        if (lang === 'ko' && read && /[가-힣]/.test(read)) out.push({ role: 'full', text: read, wiki: 'ko' });
        return out.filter(t => String(t.text).trim());
    }
    // A page about the name itself (Rolan: "a given name") just means people really use it.
    const NAME_PAGE = /\b(given name|surname|family name|first name|masculine name|feminine name|unisex name|personal name)\b|(이름이다|성씨|인명|이름의 하나)/i;
    // Turn one api.php answer into title → { kind: 'hit' | 'many' | 'name', title, desc, url }, or null for no page.
    function readWikiAnswer(json, asked) {
        const q = json?.query || {};
        const step = new Map();
        for (const n of q.normalized || []) step.set(n.from, n.to);
        const redir = new Map();
        for (const n of q.redirects || []) redir.set(n.from, n.to);
        const pages = new Map();
        for (const p of q.pages || []) if (p && p.title) pages.set(p.title, p);
        const out = new Map();
        for (const t of asked) {
            let k = step.get(t) || t;
            k = redir.get(k) || k;
            const p = pages.get(k);
            if (!p || p.missing || p.invalid) { out.set(t, null); continue; }
            const props = p.pageprops || {};
            const desc = String(props['wikibase-shortdesc'] || p.extract || '').replace(/\s+/g, ' ').trim().slice(0, 90);
            const kind = 'disambiguation' in props ? 'many' : NAME_PAGE.test(`${desc} ${p.title}`) ? 'name' : 'hit';
            out.set(t, { kind, title: p.title, desc, url: p.fullurl || '' });
        }
        return out;
    }
    const wikiCache = new Map(); // "en:Vistra" → result or null (kept until reload)
    async function wikiLookup(wiki, titles, { signal } = {}) {
        const want = [...new Set(titles.map(t => String(t).trim()).filter(Boolean))];
        const missing = want.filter(t => !wikiCache.has(`${wiki}:${t}`));
        for (let i = 0; i < missing.length; i += 20) {
            const chunk = missing.slice(i, i + 20);
            const url = `https://${wiki}.wikipedia.org/w/api.php?` + new URLSearchParams({
                action: 'query', format: 'json', formatversion: '2', origin: '*', redirects: '1',
                prop: 'pageprops|info|extracts', ppprop: 'disambiguation|wikibase-shortdesc', inprop: 'url',
                exintro: '1', explaintext: '1', exchars: '120', exlimit: '20', titles: chunk.join('|'),
            });
            const res = await fetch(url, { signal });
            if (!res.ok) throw new Error(`Wikipedia ${res.status}`);
            const found = readWikiAnswer(await res.json(), chunk);
            for (const t of chunk) wikiCache.set(`${wiki}:${t}`, found.get(t) ?? null);
        }
        return new Map(want.map(t => [t, wikiCache.get(`${wiki}:${t}`) ?? null]));
    }
    // Check every given result. Results get r.check = { state, items } (items keep their order).
    async function checkNames(list, { quiet = false } = {}) {
        list = list.filter(r => !r.titleOnly);
        if (!list.length) return;
        const lang = detectLang();
        // Each result gets its own check object; a result swapped meanwhile simply drops it.
        const jobs = list.map(r => {
            r.check = { ...(r.check || {}), state: 'busy', quiet, hidden: false };
            return { c: r.check, targets: checkTargets(r, lang) };
        });
        renderResultsOnly();
        const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = setTimeout(() => ctl?.abort(), 12000);
        try {
            const found = {};
            for (const wiki of ['en', 'ko', 'ja']) {
                const titles = jobs.flatMap(j => j.targets.filter(t => t.wiki === wiki).map(t => t.text));
                if (titles.length) found[wiki] = await wikiLookup(wiki, titles, { signal: ctl?.signal });
            }
            for (const { c, targets } of jobs) {
                c.items = targets.map(t => ({ ...t, hit: found[t.wiki]?.get(String(t.text).trim()) ?? null }));
                c.state = 'done';
            }
        } catch {
            for (const { c } of jobs) c.state = 'fail';
        } finally {
            clearTimeout(timer);
            renderResultsOnly();
        }
    }
    // Something worth a ⚠ (another page has this exact name). A name page alone is only "people use it".
    function checkWarns(c) {
        return !!c?.items?.some(i => i.hit && i.hit.kind !== 'name');
    }
    function googleUrl(name) {
        return `https://www.google.com/search?q=${encodeURIComponent(`"${name}"`)}`;
    }
    function checkHtml(r) {
        const c = r.check;
        if (!c || c.hidden) return '';
        // Auto check stays out of sight unless it found something.
        if (c.quiet && !(c.state === 'done' && checkWarns(c))) return '';
        const L = T();
        const many = (c.items || []).filter(i => i.wiki === 'en').length > 1;
        const hasKo = (c.items || []).some(i => i.wiki === 'ko');
        const link = (url, text) => url ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(text)}</a>` : escapeHtml(text);
        let body;
        if (c.state === 'busy') body = `<span>${escapeHtml(L.checking)}</span>`;
        else if (c.state === 'fail') body = `<span class="tbd-check-warn">${escapeHtml(L.checkFail)}</span>`;
        else body = (c.items || []).map(i => {
            const label = i.wiki === 'ko' ? L.checkKo : i.wiki === 'ja' ? L.checkJa : many ? (i.role === 'full' ? L.checkFull : L.pc[i.role]) : hasKo ? L.checkEn : L.checkWiki;
            const head = `<span class="tbd-check-label">${escapeHtml(label)}</span> `;
            const h = i.hit;
            if (!h) return `<span class="tbd-check-item">${head}${escapeHtml(L.checkNone)}</span>`;
            if (h.kind === 'many') return `<span class="tbd-check-item tbd-check-warn">${head}⚠ ${link(h.url, L.checkMany)}</span>`;
            if (h.kind === 'name') return `<span class="tbd-check-item">${head}ℹ ${link(h.url, L.checkNamePage)}</span>`;
            return `<span class="tbd-check-item tbd-check-warn">${head}⚠ ${link(h.url, h.title)}${h.desc ? ` — ${escapeHtml(h.desc)}` : ''}</span>`;
        }).join('<span class="tbd-nick-dot" aria-hidden="true">·</span>');
        const ai = c.ai
            ? `<div class="tbd-check-ai"><span class="tbd-tag tbd-word-tag">${escapeHtml(L.checkAiTag)}</span> ${escapeHtml(c.ai.state === 'busy' ? L.checkAsking : c.ai.text || '')}</div>` : '';
        const askBtn = c.ai?.state === 'busy' ? '' : `<button type="button" class="tbd-check-ask">${escapeHtml(L.checkAsk)}</button>`;
        const full = r.pieces ? r.pieces.filter(p => CHECK_ROLES.includes(p.role)).map(p => p.text).join(' ') || r.name : r.name;
        return `<div class="tbd-check">${body}<span class="tbd-check-links"><a href="${escapeHtml(googleUrl(full))}" target="_blank" rel="noopener noreferrer">${escapeHtml(L.checkGoogle)}</a>${askBtn}</span>${ai}</div>`;
    }
    // v0.2.14: Chinese-trained models slipped Chinese words into Korean notes (세례册, 노인 → 老人).
    // The words mean something, so they are not stripped afterwards; the prompt asks for Korean words instead.
    function noteLang(lang) {
        return lang === 'ko' ? 'Korean (Korean words written in Hangul only, no Chinese characters or Chinese words)' : 'English';
    }
    // Asked only on a tap. A guess, marked as one.
    function buildCheckMessages(name, lang) {
        const out = noteLang(lang);
        return [
            { role: 'system', content: 'You check whether an invented name runs into trouble. Answer briefly and honestly.' },
            { role: 'user', content: `Name: "${name}"\nIn 2 or 3 short sentences, in ${out}: does it match or closely resemble a well-known brand, company, product, fictional character, famous real person or place? Does it mean something rude or embarrassing in a major language? If nothing comes to mind, say so plainly. Don't make up facts; say when you're unsure. Plain text, no list.` },
        ];
    }
    // Runs after the status line is set; the panel redraws once the answer is in.
    function autoCheck(list) {
        if (!settings().autoCheck || !list.length) return;
        setTimeout(() => checkNames(list, { quiet: true }), 0);
    }
    async function askAiCheck(r) {
        if (!r.check || r.check.ai?.state === 'busy') return;
        const st = settings();
        const full = r.pieces ? r.pieces.filter(p => CHECK_ROLES.includes(p.role)).map(p => p.text).join(' ') || r.name : r.name;
        const check = r.check;
        check.ai = { state: 'busy' };
        renderResultsOnly();
        try {
            const raw = await requestLLM(buildCheckMessages(full, detectLang()), { profileId: st.profileId, sendPreset: !!st.sendPreset, reasoning: st.reasoning, maxTokens: tokensFor(1, st) });
            const text = stripThinking(String(raw || '')).replace(/\s+/g, ' ').trim().slice(0, 400);
            check.ai = { state: 'done', text: text || T().checkAiEmpty };
        } catch (e) {
            check.ai = { state: 'done', text: T().err(String(e?.message || e || 'unknown error').slice(0, 120)) };
        }
        if (r.check === check) renderResultsOnly();
    }

    // ---------- random seeds ----------
    const START_LETTERS = 'BCDFGHJKLMNPRSTVWAEIOU'.split('');
    // Endings depend on what is being named: person endings on a place made places sound like people.
    // Person endings follow the setting too: one shared list made sci-fi and modern people sound like fantasy.
    const PERSON_ENDINGS = {
        fantasy: ['-an', '-el', '-ick', '-or', '-wyn', '-ard', '-is', '-et', '-um', '-ow', '-ane', '-ith', '-ock', '-ess', '-ry', '-ay', '-ond', '-ix', '-ler', '-ia'],
        medieval: ['-in', '-et', '-ard', '-ric', '-mund', '-wen', '-ot', '-ild', '-ey', '-is', '-a', '-elle', '-iam', '-er'],
        gothic: ['-ias', '-ine', '-ard', '-ius', '-ora', '-mond', '-ette', '-iel', '-ane', '-ica', '-ault', '-ian'],
        scifi: ['-ek', '-a', '-o', '-ae', '-in', '-iko', '-ra', '-ov', '-is', '-ay', '-en', '-yx', '-i', '-ash'],
        modern: ['-en', '-y', '-ie', '-a', '-on', '-er', '-ia', '-ley', '-son', '-o', '-ah', '-ce'],
        cozy: ['-y', '-ie', '-kin', '-a', '-elle', '-o', '-et', '-ly', '-bee', '-ette', '-ow'],
        myth: ['-os', '-eus', '-a', '-is', '-on', '-ir', '-ra', '-ys', '-und', '-ia', '-ar', '-eth', '-ax', '-ura', '-ne'],
        game: ['-ion', '-ius', '-ra', '-ex', '-yn', '-or', '-ael', '-is', '-ia', '-os', '-iel', '-yx', '-ar', '-en', '-ka'],
        // Invented Lovecraftian names are eldritch, even for people. Real-name modes switch to old-town folk
        // (and get no ending seeds at all), so these only reach invented names.
        cosmic: ['-oth', '-uun', "'th", '-yeh', '-ath', '-ugg', '-ul', '-thua', '-agg', '-ith', '-ogg', '-urr', '-hu', '-aal'],
        weird: ['-ub', '-ix', '-oom', '-ilk', '-eth', '-uzz', '-ip', '-orm', '-ae', '-ogg', '-elm', '-oe', '-umble', '-iv'],
    };
    const ENDINGS = {
        placeOld: ['-holm', '-mere', '-wick', '-ford', '-by', '-thorpe', '-moor', '-crag', '-ley', '-stead', '-gate', '-combe', '-den', '-wold', '-fell', '-bury'],
        placeTech: ['-ex', '-ion', '-ax', '-on', '-ar', '-is', ' Station', ' Array', ' Prime', ' Hub', ' Sector', '-7', '-IX', ' Spire'],
        placeModern: ['-ton', '-field', '-ville', ' Heights', ' Park', ' Bay', ' Point', '-burg', '-dale', ' Junction', ' Cross', '-side'],
        placeMyth: ['-os', '-ia', '-heim', '-gard', '-on', '-ys', '-ara', '-eum', ' Mount', ' Isle', '-ion', '-und', ' Spring', ' Gate'],
        placeGame: [' Keep', ' Hold', '-heim', '-ia', ' Wastes', ' Spire', '-gard', ' Reach', ' Citadel', ' Depths', ' Ruins', '-or', ' Pass', ' Sanctum'],
        // Two kinds: decaying old seaside towns, and alien places that should not exist.
        placeCosmic: ['-mouth', '-wich', '-ham', '-port', '-ton', ' Hollow', ' Marsh', ' Reef', ' Deep', "'th", '-oth', '-uun', '-yeh', '-ath'],
    };
    function endingsFor(target, vibe) {
        // A typed vibe decides the sound itself, so no person ending is pushed on it.
        if (target === 'person') return vibe === 'custom' ? null : (PERSON_ENDINGS[vibe] || PERSON_ENDINGS.fantasy);
        if (target !== 'place') return null;
        if (vibe === 'scifi') return ENDINGS.placeTech;
        if (vibe === 'modern') return ENDINGS.placeModern;
        if (vibe === 'myth') return ENDINGS.placeMyth;
        if (vibe === 'game') return ENDINGS.placeGame;
        if (vibe === 'cosmic') return ENDINGS.placeCosmic;
        // Weird places should be free to be anything, so no ending is pushed.
        if (vibe === 'weird') return null;
        if (vibe === 'custom') return [...ENDINGS.placeOld, ...ENDINGS.placeModern];
        return ENDINGS.placeOld;
    }
    // Shops and items are often phrases, so they get a shape instead of an ending.
    const SHAPES = {
        shop: ['one invented word', 'The + adjective + noun', "an invented owner's name + 's", 'a short pun on the trade', 'noun & noun', 'an invented word + the kind of shop'],
        // "A word for what it is" keeps the name on the thing (bread → loaf, bun), not on a random object.
        item: ['one invented word', 'an invented word + a plain word for what it is', "an invented maker's name + 's + a plain word for what it is", 'a short descriptive phrase'],
        itemOld: ['"the … of …"', 'a title-like epithet'],
        // Game gear sounds like loot: grand, named, a little boastful.
        itemGame: ['a grand invented name for a legendary piece', 'adjective + a plain word for what it is, like named loot'],
        itemTech: ['a model name with letters or numbers', 'a brand-like invented word', 'an invented word + a plain word for what it is'],
        // Real place names often use real words, so places mix invented and real-word shapes.
        place: ['one invented word', 'one invented word', 'two real words joined into one', 'a real word + a place word', 'an invented word + a place word', 'a real word blended with an invented part'],
    };
    function shapesFor(target, vibe) {
        if (target === 'shop') return SHAPES.shop;
        if (target === 'place') return SHAPES.place;
        if (target === 'item') {
            if (vibe === 'scifi') return [...SHAPES.item, ...SHAPES.itemTech];
            // "The … of …" and epithets only suit old-world settings ("The Ease of Loaf" was odd in a modern bakery).
            if (vibe === 'game') return [...SHAPES.item, ...SHAPES.itemOld, ...SHAPES.itemGame];
            if (['fantasy', 'medieval', 'gothic', 'myth', 'cosmic'].includes(vibe)) return [...SHAPES.item, ...SHAPES.itemOld];
            return SHAPES.item;
        }
        return null;
    }
    const TEXTURES = ['soft', 'sharp', 'earthy', 'airy', 'heavy', 'bright', 'old-fashioned', 'clipped', 'rolling', 'rough', 'playful', 'stern'];
    // Old-world textures pulled sci-fi and modern names back toward fantasy.
    const WEIRD_TEXTURES = ['uncanny', 'lopsided', 'dreamlike', 'slippery', 'off-key'];
    function texturesFor(vibe) {
        if (vibe === 'weird') return [...TEXTURES, ...WEIRD_TEXTURES];
        return vibe === 'scifi' || vibe === 'modern' ? TEXTURES.filter(t => t !== 'old-fashioned' && t !== 'earthy') : TEXTURES;
    }
    // Inspiration words per vibe. One shared rural list pulled every vibe toward the countryside.
    const SPARKS = {
        fantasy: ['moonlit spring', 'dragon bone', 'rune stone', 'silver birch', 'wyvern nest', 'enchanted mirror', 'crystal cave', 'elder oak',
            'phoenix ash', 'fairy ring', 'storm crown', 'sunken temple', 'griffin feather', 'spell ink', 'glass tower', 'amber', 'starlit pool',
            'troll bridge', 'sea serpent', 'hollow hill', 'gold leaf', 'mist bell', 'runed shield', 'wild hunt', 'giant\'s stair'],
        medieval: ['moss', 'rusted bell', 'salt', 'lantern', 'thistle', 'flint', 'river ford', 'wool', 'copper', 'chalk', 'hearth', 'bramble',
            'ledger', 'kiln', 'harbor', 'owl', 'rye', 'slate', 'tallow', 'quill', 'cistern', 'orchard', 'marsh', 'loom', 'anvil', 'cider',
            'bell tower', 'ferry', 'wax seal', 'heron', 'nettle', 'millstone', 'pewter', 'sundial', 'barley', 'iron gate'],
        scifi: ['orbital relay', 'neon sign', 'server farm', 'ion drive', 'drone swarm', 'hull plating', 'data vault', 'cryo pod', 'signal static',
            'chrome arm', 'fusion core', 'satellite dish', 'circuit board', 'holo ad', 'acid rain', 'maglev line', 'firewall', 'quantum chip',
            'cargo container', 'radiation badge', 'synth leather', 'laser grid', 'black market', 'dead pixel', 'vending machine', 'airlock'],
        modern: ['subway', 'coffee shop', 'parking garage', 'text message', 'rooftop', 'laundromat', 'skate park', 'office tower', 'food truck',
            'highway', 'vinyl record', 'gym', 'bus stop', 'convenience store', 'billboard', 'suburb', 'taxi', 'farmers market', 'loft', 'arcade',
            'bridge', 'studio', 'stadium', 'radio station', 'campus'],
        gothic: ['crypt', 'raven', 'candle wax', 'iron gate', 'cathedral', 'bell tower', 'mourning veil', 'gargoyle', 'fog', 'graveyard',
            'stained glass', 'old blood', 'thorn', 'organ pipe', 'locket', 'wolf', 'moor', 'chapel', 'bone', 'velvet', 'storm', 'ruin',
            'hunger', 'midnight', 'silver mirror'],
        cozy: ['teapot', 'honey', 'mitten', 'cinnamon', 'acorn', 'button', 'quilt', 'muffin', 'fireplace', 'kitten', 'jam jar', 'pinecone',
            'tea cozy', 'marshmallow', 'bumblebee', 'clover', 'biscuit', 'snail', 'window box', 'yarn', 'pancake', 'meadow', 'pudding', 'mushroom'],
        myth: ['golden fleece', 'oracle smoke', 'world tree', 'thunderbolt', 'labyrinth', 'river of the dead', 'sun chariot', 'sacred grove',
            'sea foam', 'titan bone', 'laurel wreath', 'underworld gate', 'winged sandal', 'serpent coil', 'burning altar', 'nectar',
            'spindle of fate', "giant's hammer", 'star map', 'sacred spring', 'raven messenger', 'mountain throne', 'tidal horn', 'stolen fire'],
        game: ['loot chest', 'boss gate', 'mana potion', 'respawn point', 'skill tree', 'raid banner', 'legendary drop', 'dungeon key',
            'guild hall', 'quest board', 'critical hit', 'dragon egg', 'teleport rune', 'save crystal', 'arena', 'class crest', 'world map',
            'enchant slot', 'summon circle', 'final dungeon', 'hidden ending', 'airship', 'boss theme', 'starter village'],
        cosmic: ['drowned city', 'sunken idol', 'salt marsh', 'fish-eyed stranger', 'old manuscript', 'starless sky', 'fog bell', 'ancient tablet',
            'asylum', 'dead language', 'abyssal trench', 'wrong geometry', 'whispering well', 'eclipse', 'cult chant', 'black stone', 'tidal cave',
            'forbidden library', 'endless sleep', 'pale lamp', 'rotting wharf', 'choir in the deep', 'bone flute', 'static from the stars'],
        weird: ['melting clock', 'door to nowhere', 'teeth in a jar', 'upside-down rain', 'moth with a face', 'talking soup', 'endless hallway',
            'spoon collection', 'humming fog', 'wrong shadow', 'rubber moon', 'stitched doll', 'backwards song', 'bottled whisper', 'eye in the wall',
            'paper bones', 'jelly crown', 'clock with no hands', 'stairs into water', 'glass worm', 'smiling well', 'button eyes', 'inside-out umbrella'],
    };
    const ALL_SPARKS = [...new Set(Object.values(SPARKS).flat())];
    const SYLLABLES = { short: [1, 2], medium: [2, 3], long: [3, 4], any: [1, 4] };

    // Start letters a root (almost) never uses: a Latin name can't start with W.
    // v0.2.21: letters each root's own words (almost) never start with. With one start letter per name and no
    // repeats in a batch, rare letters always came up, and the AI got stuck on them (a Slavic name starting
    // with E looped until the answer ran out; Celtic gave Kerallach and Verlanath).
    const ROOT_NO_START = { latin: 'WK', norse: 'CWP', celtic: 'WJKV', norman: 'K', oldenglish: 'JV', greek: 'WJQFVYU', slavic: 'QXEF' };
    const CELTIC_BRANCHES = ['Welsh', 'Irish', 'Scottish Gaelic'];
    const ROOT_FAMILY_KINDS = ['from a place', "from a father's name", 'from looks or a nickname', 'from a trade'];
    const LIKE_FOCUS = ['its opening sound', 'its vowels', 'its ending', 'its rhythm', 'its consonants'];

    function pick(arr, rnd = Math.random) { return arr[Math.floor(rnd() * arr.length)]; }

    // One seed per name. Each name gets its own nudge so the batch spreads out.
    function rollSeeds(count, opts = {}, rnd = Math.random) {
        const target = opts.target || 'person';
        // v0.2.13: one-syllable names with roots on came out blunt or as plain words (Irk, Jorp, Hark),
        // so "any length" starts at two syllables then. "Short" still allows one.
        const anyLen = !SYLLABLES[opts.length] || opts.length === 'any';
        const [lo, hi] = anyLen && target === 'person' && aiRootsUsed(opts).length ? [2, 4] : (SYLLABLES[opts.length] || SYLLABLES.any);
        // v0.2.57: real places keep their own length, so with "any length" they get no syllable seed.
        // v0.2.56 tried 2 to 4: one syllable had come back as a bare word (Ewe, Gorse), but then three and four
        // were met by tacking a word onto a real place (Kettlewell Ford, Ravenscar Ness: 10 of 20).
        const realPlaceAnyLen = anyLen && target === 'place' && realMode(opts) !== 'invented';
        // No inspiration word when the user typed a vibe or details: their words already set the direction,
        // and a random word ("bus stop") pulled names away from what was typed ("bread").
        const typedDetail = target !== 'person' && String(opts.kindText || '').trim();
        // "Like this" words set the direction too, and they replace the random start, ending and sound nudges
        // (a forced "starts with K" can't sound like "Elric").
        const like = likeWords(opts).length ? (opts.likeMode === 'feel' ? 'feel' : 'sound') : null;
        // Real names come from real use, so the made-up sound nudges (ending, texture, inspiration word) go.
        // The start letter stays: it still spreads the batch over different real names.
        const real = realMode(opts) !== 'invented';
        // v0.2.11: picked roots set the direction too. With an inspiration word the AI put the thing itself
        // into the name (an orchard word → a Latin "orchard keeper" family name, a wool word → "Carderby").
        const rootsOn = aiRootsUsed(opts).length > 0;
        const sparks = opts.vibe === 'custom' || typedDetail || like || real || rootsOn ? null : (SPARKS[opts.vibe] || ALL_SPARKS);
        const textures = texturesFor(opts.vibe);
        const shapes = shapesFor(target, opts.vibe);
        const shape = nameShape(opts);
        const familyKey = opts.vibe === 'cosmic' && real ? 'cosmicFolk' : opts.vibe;
        // Picked roots set the sounds, so the vibe's own endings and family styles would argue with them.
        const roots = aiRootsUsed(opts);
        const endings = roots.length ? null : endingsFor(target, opts.vibe);
        const familyStyles = !roots.length && shape && shape.roles.includes('family') && !shape.fixed ? (FAMILY_STYLES[familyKey] || ALL_FAMILY_STYLES) : null;
        // v0.2.15: with roots on, one batch-wide "mix kinds of family names" line still let them bunch up
        // (-oris, then -onis), so each name gets its own kind in turn. Plain kinds only: no vibe wording to argue with the roots.
        const rootFamily = roots.length && shape && shape.roles.includes('family') && !shape.fixed;
        const familyKindStart = Math.floor(rnd() * ROOT_FAMILY_KINDS.length);
        const rootStart = Math.floor(rnd() * Math.max(1, roots.length));
        // Merge: each name gets two different roots, in turn through every pair.
        const pairs = aiMerge(opts) ? rootPairs(roots, rnd) : null;
        const seeds = [];
        const usedEndings = new Set();
        const usedFamily = new Set();
        const usedSparks = new Set();
        // Sound-alike: each name copies a different part of the typed word, so the batch doesn't all copy its start.
        const focusStart = Math.floor(rnd() * LIKE_FOCUS.length);
        // v0.2.18: with roots on, a batch-wide "vary the sounds" line still left a v in 14 of 20 names
        // (-var- in 7), so about half the names get their own "no v" nudge. Per-name seeds are what the AI follows.
        // The 0,1,1,0 beat keeps it off the Merge pair order, which flips every name.
        const noVStart = Math.floor(rnd() * 2);
        // v0.2.19 word names: "main" marks every name, "mix" about one in three. No extra random draws when off,
        // so the seeds stay exactly as before for everyone else.
        const wm = wordUsed(opts);
        const wordStart = wm === 'mix' && count > 1 ? Math.floor(rnd() * 3) : 0;
        // v0.2.20: "Celtic" is several languages, and the AI filled the gaps with English and Scots
        // (Nailor, Souter, Dunwrinkle) and mixed Irish with Welsh (mac Branwyn). Each Celtic name gets one language.
        const celticStart = roots.includes('celtic') ? Math.floor(rnd() * CELTIC_BRANCHES.length) : 0;
        let celticCount = 0;
        // v0.2.20: start letters were drawn with repeats (four W, four O, four K in one batch of 20).
        const usedStarts = new Set();
        for (let i = 0; i < count; i++) {
            const seed = {};
            // Like Cache, each name takes the picked roots in turn.
            if (pairs) { [seed.root, seed.root2] = pairs[i % pairs.length]; }
            else if (roots.length) seed.root = roots[(rootStart + i) % roots.length];
            // Sound-alike keeps the typed word's rhythm, so no random syllable count then.
            if (like !== 'sound') seed.syllables = lo + Math.floor(rnd() * (hi - lo + 1));
            if (realPlaceAnyLen) delete seed.syllables; // the draw stays, so other seeds don't move
            if (!like && !real) seed.texture = pick(textures, rnd);
            if (like === 'sound') seed.likeFocus = LIKE_FOCUS[(focusStart + i) % LIKE_FOCUS.length];
            // Like endings, no inspiration word twice in one batch (three "neon" names looked samey).
            if (sparks) {
                const fresh = sparks.filter(s => !usedSparks.has(s));
                seed.spark = pick(fresh.length ? fresh : sparks, rnd);
                usedSparks.add(seed.spark);
            }
            // A forced start letter would fight "must contain", so skip it then.
            if (!opts.mustContain && !like) {
                // Merge: the name may open with either root, so skip letters either one never starts with.
                const no = (ROOT_NO_START[seed.root] || '') + (ROOT_NO_START[seed.root2] || '');
                const letters = seed.root ? START_LETTERS.filter(c => !no.includes(c)) : START_LETTERS;
                const fresh = letters.filter(c => !usedStarts.has(c));
                seed.start = pick(fresh.length ? fresh : letters, rnd);
                if (fresh.length) { usedStarts.add(seed.start); seed.newStart = true; }
            }
            // Only nudge the ending about half the time; always forcing it sounds samey too.
            // Don't hand the same ending to two names in one batch (two "… Array" looked samey).
            if (endings && !like && !real && rnd() < 0.5) {
                const fresh = endings.filter(e => !usedEndings.has(e));
                seed.ending = pick(fresh.length ? fresh : endings, rnd);
                usedEndings.add(seed.ending);
            }
            if (shapes && !(real && target === 'place')) seed.shape = pick(shapes, rnd);
            // v0.2.20: no "no v" for Slavic: -slav, Vlad- and -vit are its core parts (0 of 20 names had a v).
            const slavic = seed.root === 'slavic' || seed.root2 === 'slavic';
            if (rootsOn && !like && !slavic && (i + Math.floor(i / 2) + noVStart) % 2 === 0 && !'VW'.includes(seed.start || '')) seed.noV = true;
            // v0.2.20: plain (i + start) % 3 ran in step with three roots taken in turn, so every word name
            // went to one root. The extra i/3 shift spreads them over the roots and still hits one in three.
            if (wm === 'main' || (wm === 'mix' && (count > 1 ? (i + Math.floor(i / 3) + wordStart) % 3 === 0 : rnd() < 1 / 3))) {
                // A real word brings its own length and ending, so those nudges (and "no v") would only argue with it.
                seed.word = true;
                delete seed.syllables; delete seed.ending; delete seed.spark; delete seed.noV;
                // v0.2.21: "a pretty Slavic word starting with W" is often impossible, and the AI searched until
                // the answer ran out. The letter goes back to the pool for the other names.
                if (seed.newStart) usedStarts.delete(seed.start);
                delete seed.start;
            }
            if (rootFamily) {
                seed.family = ROOT_FAMILY_KINDS[(familyKindStart + i) % ROOT_FAMILY_KINDS.length];
                // v0.2.16: a bare English kind ("from a trade") came back as English words (Ropewright, Redwhisker),
                // so the seed names the root too. Merge takes its two roots in turn.
                // Split keeps the name's own root. Merge picks one of its two, shifted each round of kinds,
                // so "trade" isn't always Latin.
                const want = roots[(i + Math.floor(i / ROOT_FAMILY_KINDS.length)) % roots.length];
                seed.familyRoot = seed.root2 && want === seed.root2 ? seed.root2 : seed.root;
            }
            if (seed.root === 'celtic' || seed.root2 === 'celtic') seed.celtic = CELTIC_BRANCHES[(celticStart + celticCount++) % CELTIC_BRANCHES.length];
            if (familyStyles) {
                const fresh = familyStyles.filter(f => !usedFamily.has(f));
                seed.family = pick(fresh.length ? fresh : familyStyles, rnd);
                usedFamily.add(seed.family);
            }
            delete seed.newStart;
            seeds.push(seed);
        }
        return seeds;
    }

    // ---------- person names in parts (given / middle / family + extras) ----------
    const NAME_PARTS = ['given', 'middle', 'family'];
    const NAME_EXTRAS = ['title', 'particle', 'origin', 'patronymic', 'epithet', 'religious', 'codename', 'alias'];
    // How the parts line up in the full name. Codename, religious name and alias trail behind.
    const PIECE_ORDER = ['title', 'given', 'middle', 'particle', 'family', 'patronymic', 'origin', 'epithet', 'codename', 'religious', 'alias'];
    const PIECE_DESC = {
        given: 'given (first) name',
        middle: 'middle name',
        family: 'family name (surname)',
        title: 'title or honorific',
        particle: 'nobility or house particle that sits right before the family name; if there is no family name, include the house name in it',
        origin: 'place of origin, with an invented place',
        patronymic: 'surname made from an invented father\'s name',
        epithet: 'nickname or epithet',
        religious: 'religious or monastic name, with its title',
        codename: 'codename or handle',
        alias: 'alias or stage name (another name they go by)',
    };
    // Examples follow the setting: AI copies the style of examples, and "Sir" or "the Grey" pulled sci-fi names into fantasy.
    const PIECE_EXAMPLES = {
        old: {
            title: 'Sir, Lady, Captain, Doctor', particle: 'von, de, "of House Varn"', origin: '"of Westmere", "da Riva"',
            patronymic: 'Erikson, ap Rhys, MacArran', epithet: '"the Grey", "Ironhand"', religious: '"Brother Anselm", "Sister Maren"', codename: 'Nightjar, Vex-9',
        },
        scifi: {
            title: 'Dr., Commander, Captain, Unit', particle: 'von, de, "of the Ceres line"', origin: '"of Ceres Station", "from Dock 9"',
            patronymic: 'Ivanovich, bint Rahim, Sigurdsdottir', epithet: '"Deadwire", "the Ghost"', religious: '"Brother Kei", "Sister Ofelia"', codename: 'Static, Vex-9, Patchwork',
        },
        modern: {
            title: 'Dr., Ms., Officer, Coach', particle: 'von, de, van der', origin: '"from Leeds", "of Brooklyn"',
            patronymic: 'Petrovich, Jensen, MacArthur', epithet: '"Lucky", "the Kid"', religious: '"Father Tomas", "Sister Grace"', codename: 'Falcon, Zero, Echo-2',
        },
        cozy: {
            title: 'Auntie, Old, Miss, Grandpa', particle: 'de, "of Bramble Lane"', origin: '"of Hollyhill", "from the Mill"',
            patronymic: 'Wrenson, Dillson', epithet: '"Button", "the Baker"', religious: '"Brother Bramble", "Sister Clover"', codename: 'Pip, Biscuit-2',
        },
        game: {
            title: 'Hero, Lord, Archmage, Captain', particle: 'von, de, "of House Varn"', origin: '"of the Frozen North", "from the Ashlands"',
            patronymic: 'Erikson, MacArran', epithet: '"the Undying", "Kingslayer"', religious: '"High Priestess Ione", "Brother Anselm"', codename: 'Reaper, X-01',
        },
        cosmic: {
            title: 'Professor, Dr., Mrs., Captain', particle: 'van der, de', origin: '"of Saltmarsh", "from the old harbor"',
            patronymic: 'Abrahamson, MacKay', epithet: '"the Hermit", "Old"', religious: '"Brother Ezra", "Mother Abigail"', codename: 'Watcher, Mr. Grey',
        },
        weird: {
            title: 'Mister, Old, Auntie, Doctor', particle: 'de, "of the Hum"', origin: '"of Under the Stairs", "from the Wet Room"',
            patronymic: 'Mothson, Spoonsdottir', epithet: '"the Upside-Down", "Twelve Spoons"', religious: '"Brother Static", "Sister Moth"', codename: 'Moth, Static-0',
        },
    };
    function pieceDesc(role, vibe) {
        // A typed vibe gets no examples, so they don't fight what was typed.
        const group = vibe === 'custom' ? null : (PIECE_EXAMPLES[vibe] || PIECE_EXAMPLES.old);
        const ex = group?.[role];
        return ex ? `${PIECE_DESC[role]} (like ${ex})` : PIECE_DESC[role];
    }
    // Parts that are names of their own, so they go on the avoid list. Titles and particles don't.
    const NAME_ROLES = ['given', 'middle', 'family', 'patronymic', 'codename', 'alias'];
    // Family names follow the setting, like place endings do.
    const FAMILY_STYLES = {
        fantasy: ['from an invented place', 'from a trade', 'from a landscape feature', "from an invented ancestor's name", 'an old clan name'],
        medieval: ['from a place (-ford, -wick, -by, -ley…)', 'from a trade', 'from a landscape feature', "from a father's name (-son, Fitz-)"],
        gothic: ['an old noble house', 'from a family estate', 'heavy and old, two or three syllables', 'from a church or relic word'],
        scifi: ['short and clipped, one or two syllables', 'corporate or code-like', 'a blend of two languages', 'a colony- or ship-born name'],
        modern: ['a realistic everyday surname', 'from a place', 'from a trade', "from a father's name"],
        cozy: ['from a plant or food', 'from a craft', 'from a cosy little place', 'soft and homely'],
        myth: ['from an invented hero or ancestor', 'from a sacred place', "a \"son/daughter of\" form", 'from a divine title or gift'],
        game: ['grand and heroic', 'from a clan or guild', 'from an invented kingdom', 'dark and edgy, two syllables'],
        cosmic: ['alien and ancient, hard to say', 'with an apostrophe or a hyphen', 'heavy and wet-sounding', "like a forgotten cult's name"],
        cosmicFolk: ['an old New England-style surname', 'from a decaying family estate', 'plain and old-fashioned, two syllables', 'from a seaport or marsh town'],
        weird: ['from an odd everyday object', 'a sound that is slightly off', 'two mismatched words joined', 'strange but still sayable'],
    };
    const ALL_FAMILY_STYLES = [...new Set(Object.values(FAMILY_STYLES).flat())];

    // What a person's name is made of. null means the plain old single name.
    function nameShape(form = {}) {
        if (form.target !== 'person') return null;
        let parts = (Array.isArray(form.parts) ? form.parts : ['given']).filter(p => NAME_PARTS.includes(p));
        const extras = (Array.isArray(form.extras) ? form.extras : []).filter(p => NAME_EXTRAS.includes(p));
        if (!parts.length && !extras.length) parts = ['given'];
        const roles = PIECE_ORDER.filter(r => parts.includes(r) || extras.includes(r));
        if (roles.length === 1 && roles[0] === 'given') return null;
        let fixed = roles.includes('family') ? cleanPiece(form.fixedFamily) : '';
        if (roles.length === 1) fixed = ''; // nothing else to make
        return { roles, fixed };
    }
    function cleanPiece(v) {
        return String(v ?? '').replace(/^["'“”‘’()\[\]\s]+|["'“”‘’()\[\]\s]+$/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
    }
    function pieceText(p) {
        if (p.role === 'codename') return `"${p.text}"`;
        if (p.role === 'religious' || p.role === 'alias') return `(${p.text})`;
        return p.text;
    }
    function joinPieces(pieces) { return pieces.map(pieceText).join(' '); }
    // Turn {"parts": {...}} answers into pieces in the right order. Plain answers pass through.
    function applyShape(list, form) {
        const shape = nameShape(form);
        if (!shape) return list;
        return list.map(n => {
            if (!n.parts) return n.name ? n : null;
            const pieces = [];
            for (const role of shape.roles) {
                const fixed = role === 'family' && shape.fixed;
                const text = fixed ? shape.fixed : cleanPiece(n.parts[role]);
                if (!text) continue;
                const piece = fixed ? { role, text, fixed: true } : { role, text };
                // "real": true for the whole name marks every real-able part; a list marks just those.
                if (!fixed && n.real && REAL_ROLES.includes(role) && (!n.realParts || n.realParts.includes(role))) piece.real = true;
                pieces.push(piece);
            }
            if (!pieces.length) return null;
            const out = { name: joinPieces(pieces), note: n.note, read: n.read, pieces };
            if (pieces.some(p => p.real)) out.real = true;
            if (n.nicks?.length) out.nicks = n.nicks;
            if (n.seed) out.seed = n.seed;
            if (n.word) out.word = n.word;
            return out;
        }).filter(n => n && n.name.length <= 120);
    }
    // The parts worth remembering and avoiding next time (not "Sir", not a kept family name).
    function memoryNames(r) {
        if (r.kor && r.kor.givenH) return r.kor.givenH === r.name ? [r.name] : [r.name, r.kor.givenH];
        if (!r.pieces) return [r.name];
        return r.pieces.filter(p => NAME_ROLES.includes(p.role) && !p.fixed).map(p => p.text);
    }

    // ---------- Cache (names from built-in fragments, no AI) ----------
    // Each fragment: "Text=English meaning=Korean meaning[=categories]". Only well-known meanings;
    // an empty meaning means "just an ending". Categories tie place fragments to place kinds.
    // Careful: a category with no meaning needs three "=" ("um===town").
    // v0.2.2: meanings checked against Behind the Name, the Wikipedia lists of Germanic and Slavic name
    // elements and of British place-name elements, and German / Slavic / Greek place-name references.
    // v0.2.35: { W: 'Cad wyn …', G: '…' } → { Cad: 'W', wyn: 'W', … }
    function celticBranches(lists) {
        const out = {};
        for (const [b, words] of Object.entries(lists)) for (const w of words.split(/\s+/).filter(Boolean)) out[w] = b;
        return out;
    }
    // Which Celtic language a name's fragments are in ('' when they fit any).
    function celtOf(frags = []) {
        const map = CACHE.celtic.branchOf;
        const tags = frags.map(f => map[f.t] || '');
        return tags.includes('G') ? 'G' : tags.some(t => t === 'W' || t === 'X') ? 'W' : '';
    }
    // Head + tail may share a language: Gaulish endings only after a shared head; a wanted language fits too.
    function celtFits(hb, tb, want) {
        if (tb === 'X' ? !!hb : (hb && tb && hb !== tb)) return false;
        if (want === 'G') return hb !== 'W' && tb !== 'W' && tb !== 'X';
        if (want === 'W') return hb !== 'G' && tb !== 'G';
        return true;
    }
    function celtOnly(list, R, want, tail = false) {
        if (!want || !R.branchOf) return list;
        const ok = list.filter(f => (tail ? celtFits('', R.branchOf[f.t] || '', want) : celtFits(R.branchOf[f.t] || '', '', want)));
        return ok.length ? ok : list;
    }
    function F(s) {
        return s.split(';').map(x => x.trim()).filter(Boolean).map(x => {
            const [t, en = '', ko = '', cats = ''] = x.split('=');
            const f = { t, en, ko };
            if (cats) f.cats = cats.split('/');
            return f;
        });
    }
    // Shared English-style bynames (Ironside, Fairhair, Forkbeard, Erik the Red) and royal epithets.
    const WAR_EN = {
        head: F('Iron=iron=쇠;Strong=strong=억센;Long=long=긴;Red=red=붉은;Fair=fair=고운;Grey=grey=잿빛;Black=black=검은;Blood=blood=피;Storm=storm=폭풍;Wolf=wolf=늑대;Stone=stone=돌;Silver=silver=은;Bright=bright=빛나는;Fork=forked=갈라진'),
        tail: F('hand=hand=손;arm=arm=팔;sword=sword=칼;beard=beard=수염;hair=hair=머리카락;shield=shield=방패;axe=axe=도끼;bow=bow=활;heart=heart=심장;side=side=옆구리;foot=foot=발;tooth=tooth=이빨;spear=spear=창;helm=helmet=투구'),
        whole: F('the Red=the Red=붉은 이;the Bold=the Bold=대담한 이;the Grim=the Grim=사나운 이;the Tall=the Tall=키 큰 이;the Young=the Young=젊은 이;the Old=the Old=늙은 이;the Black=the Black=검은 이;the Fair=the Fair=고운 이;the Wolf=the Wolf=늑대;the Raven=the Raven=큰까마귀;the Fearless=the Fearless=겁 없는 이;the Silent=the Silent=말 없는 이'),
    };
    const ROYAL_EN = F('the Fair=the Fair=고운 이;the Bold=the Bold=대담한 이;the Great=the Great=위대한 이;the Wise=the Wise=현명한 이;the Just=the Just=정의로운 이;the Pious=the Pious=경건한 이;the Young=the Young=젊은 이;the Elder=the Elder=나이 든 이;the Good=the Good=선한 이;the Lion=the Lion=사자;the Peaceful=the Peaceful=평화로운 이;the Learned=the Learned=학식 있는 이;the Conqueror=the Conqueror=정복자;the Brave=the Brave=용감한 이');
    const ORDINALS = F('II=the Second=2세;III=the Third=3세;IV=the Fourth=4세;V=the Fifth=5세;VI=the Sixth=6세;VII=the Seventh=7세;VIII=the Eighth=8세;IX=the Ninth=9세');
    const CACHE = {
        latin: {
            // v0.2.36: plain Latin words, not names (lord, holy, alone, calf, wind, water…).
            notNames: new Set('dominus domina sanctus sancta solus sola bonus bona vitulus vitula novus ventus lucus rubus aqua terra lupa magna paca maxilla benana'.split(' ')),
            head: F('Silv=forest=숲;Luc=light=빛;Aur=gold=금;Sever=stern=엄격한;Clar=clear, bright=맑은;Fort=strong=강한;Flor=flower=꽃;Vit=life=생명;Fel=lucky=행운의;Ver=true=참된;Prim=first=첫째;Val=strong, well=굳센;Dom=lord=주인;Pac=peace=평화;Fid=faith=믿음;Sanct=holy=거룩한;Alb=white=흰;Rub=red=붉은;Nov=new=새로운;Sol=sun=해;Stell=star=별;Ign=fire=불;Vent=wind=바람;Mar=sea=바다;Terr=earth=땅;Aqu=water=물;Noct=night=밤;Cael=sky=하늘;'
                + 'Magn=great=큰;Ferr=iron=쇠;Lup=wolf=늑대;Urs=bear=곰;Aquil=eagle=독수리;Corv=raven=큰까마귀;Columb=dove=비둘기;Ros=rose=장미;Laur=laurel=월계수;Oliv=olive=올리브;Bon=good=좋은;Ben=well=잘;Grat=grace=은총;Iust=just=의로운;Fest=festive=축제의;Hilar=cheerful=쾌활한;Constant=steadfast=한결같은;Vict=victory=승리;August=venerable=존엄한;Max=greatest=가장 큰;Mart=Mars=마르스;Vesper=evening=저녁;Argent=silver=은'),
            masc: F('us==;ius==;ianus=belonging to=~에 속한;inus=like=~ 같은;ian=belonging to=~에 속한;ellus=little=작은;ulus=little=작은;icus=of, belonging to=~의;atus=having=~을 지닌'),
            fem: F('a==;ia==;ina=like=~ 같은;ana=belonging to=~에 속한;illa=little=작은;ella=little=작은;ula=little=작은;ica=of, belonging to=~의;ata=having=~을 지닌;iana=belonging to=~에 속한'),
            placeHead: F('Silv=forest=숲=forest;Aqu=water=물=water;Mar=sea=바다=coast;Terr=earth=땅;Alb=white=흰;Rub=red=붉은;Nov=new=새로운;Sol=sun=해;Luc=light=빛;Aur=gold=금;Fort=strong=강한=fort;Flor=flower=꽃=field;Vent=wind=바람=hill/coast;Petr=rock=바위=hill;Mont=mountain=산=hill;Lac=lake=호수=water;Port=harbor=항구=coast;Prat=meadow=풀밭=field;Castr=fort=요새=fort;Font=spring=샘=water;'
                + 'Aquil=eagle=독수리=hill;Lup=wolf=늑대=forest;Urs=bear=곰=forest;Ferr=iron=쇠=hill;Vin=wine=포도주=field;Oliv=olive=올리브=field;Laur=laurel=월계수=forest;Magn=great=큰;Alt=high=높은=hill/fort;Flumin=river=강=water;Sax=rock=바위=hill;Pin=pine=소나무=forest;Querc=oak=참나무=forest;Fag=beech=너도밤나무=forest;Nemor=grove=작은 숲=forest;Pont=bridge=다리=water/town;Insul=island=섬=coast/water;Camp=field=들판=field;Vic=village=마을=town;Colon=settlement=정착지=town;Hort=garden=정원=field'),
            placeTail: F('ia=land of=~의 땅;ium=place of=~의 터=town/fort;um===town;ana=belonging to=~에 속한;etum=grove of=~나무 숲=forest;arium=place for=~ 두는 곳=town/fort;ona===town/coast;'
                + 'acum=place of=~의 터=town;magus=field, market=들판·장터=town/field;briga=hill fort=언덕 요새=fort/hill;dunum=fort, hill=요새·언덕=fort/hill;castra=army camp=진지=fort;nemetum=sacred grove=성스러운 숲=forest;ritum=ford=여울=water;briva=bridge=다리=water/town;durum=walled town=성벽 마을=fort/town;bona=settlement=정착지=town'),
            // v0.2.43: Latin places are often two words (Aquae Sextiae, Portus Magnus, Forum Iulii, Clara Vallis).
            placeWords: F('Aquae=waters, hot springs=물·온천=water;Fons=spring=샘=water;Lacus=lake=호수=water;Pons=bridge=다리=water/town;Rivus=stream=시내=water;Vadum=ford=여울=water;'
                + 'Silva=forest=숲=forest;Lucus=sacred grove=성스러운 숲=forest;Nemus=grove=작은 숲=forest;Saltus=wooded upland=숲 고원=forest/hill;'
                + 'Mons=mountain=산=hill;Collis=hill=언덕=hill;Rupes=crag=바위산=hill/fort;Vallis=valley=골짜기=hill/field;'
                + 'Portus=harbor=항구=coast;Insula=island=섬=coast/water;Litus=shore=바닷가=coast;Sinus=bay=만=coast;'
                + 'Forum=market=장터=town;Vicus=village, street=마을·거리=town/street;Villa=estate=영지=town/field;Colonia=settlement=정착지=town;'
                + 'Castra=army camp=진지=fort;Castrum=fort=요새=fort;Turris=tower=탑=fort;Campus=field=들판=field;Pratum=meadow=풀밭=field;'
                + 'Via=street, road=길=street;Clivus=sloping street=비탈길=street;Semita=lane=골목길=street'),
            wordGender: { Aquae: 'fp', Fons: 'm', Lacus: 'm', Pons: 'm', Rivus: 'm', Vadum: 'n', Silva: 'f', Lucus: 'm', Nemus: 'n', Saltus: 'm', Mons: 'm', Collis: 'm', Rupes: 'f', Vallis: 'f',
                Portus: 'm', Insula: 'f', Litus: 'n', Sinus: 'm', Forum: 'n', Vicus: 'm', Villa: 'f', Colonia: 'f', Castra: 'np', Castrum: 'n', Turris: 'f', Campus: 'm', Pratum: 'n', Via: 'f', Clivus: 'm', Semita: 'f' },
            placeAdj: F('Alb=white=흰;Nov=new=새로운;Magn=great=큰;Alt=high=높은;Aure=golden=금빛;Long=long=긴;Clar=bright=맑은;Bon=good=좋은;Regi=royal=왕의;Parv=little=작은;Lat=broad=넓은;Quiet=quiet=고요한;Argente=silver=은빛;'
                + 'Calid=hot=뜨거운=water;Frigid=cold=차가운=water/hill;Opac=shady=그늘진=forest;Umbros=shady=그늘진=forest/hill;Ventos=windy=바람 부는=hill/coast;Nivos=snowy=눈 덮인=hill;Saxos=rocky=바위투성이=hill/coast/fort;Tut=safe=안전한=coast/fort;Florid=flowery=꽃 핀=field;'
                + 'Sacr=sacred=거룩한=street;Rect=straight=곧은=street;Iugari=of the yoke-makers=멍에 장인들의=street;Argentari=of the silversmiths=은세공인들의=street;'
                + 'Frumentari=of the grain dealers=곡물상들의=street;Vitrari=of the glassmakers=유리 장인들의=street;Sandaliari=of the sandal-makers=샌들 장인들의=street'),
            placePost: F('Magna=great=큰;Parva=little=작은;Superior=upper=위쪽;Inferior=lower=아래쪽'),
            family: 'nomen', branches: { patron: 4, trade: 2, looks: 3 },
            trade: F('Faber=smith=대장장이;Pictor=painter=화가;Agricola=farmer=농부;Pastor=shepherd=목동;Sutor=shoemaker=구두장이;Nauta=sailor=뱃사람;Scriba=scribe=서기;Medicus=physician=의사;Piscator=fisherman=어부;Molitor=miller=방앗간 주인'),
            looks: F('Rufus=red-haired=빨강 머리;Longus=tall=키 큰;Crassus=stout=뚱뚱한;Paullus=small=작은;Niger=dark=거무스름한;Calvus=bald=대머리;Naso=big-nosed=코 큰;Barbatus=bearded=수염 난;Albinus=pale=하얀;Capito=big-headed=머리 큰'),
            link: 'o',
            noble: 'de', of: 'de', titles: { m: ['Frater', 'Sanctus'], f: ['Soror', 'Sancta'] }, royal: { m: ['Rex', 'Imperator', 'Dux', 'Princeps'], f: ['Regina', 'Imperatrix', 'Ducissa', 'Principissa'] },
            royalEpithets: F('Magnus=the Great=위대한 이;Pius=the Pious=경건한 이;Iustus=the Just=정의로운 이;Felix=the Fortunate=행운의 이;Sapiens=the Wise=현명한 이;Victor=the Victor=승리자;Augustus=the Venerable=존엄한 이'),
            war: F('Ferox=fierce=사나운;Fortis=brave=용감한;Rufus=red-haired=빨강 머리;Audax=bold=대담한;Ferreus=made of iron=쇠 같은;Bellator=warrior=전사;Leo=lion=사자;Lupus=wolf=늑대;Torquatus=wearing a neck-ring=목걸이 두른'),
        },
        oldenglish: {
            head: F('Ethel=noble=고귀한;Ed=wealth, fortune=부·행운;Alf=elf=요정;Os=god=신;God=god=신;Leof=dear=사랑하는;Wulf=wolf=늑대;Sig=victory=승리;Cuth=famous=이름난;Here=army=군대;Hild=battle=전투;Wil=will=의지;Beorn=warrior=전사;Ald=old=오래된;Win=friend=벗;Briht=bright=빛나는;Mild=gentle=온화한;Ceol=ship=배;Wig=battle=싸움;Swith=strong=강한;'
                + 'Cyne=royal=왕다운;Cen=bold, keen=용감한;Deor=dear=소중한;Eorl=warrior, noble=전사·귀족;Frith=peace=평화;Gar=spear=창;Wiht=spirit=정령;Wyn=joy=기쁨;Beald=bold=대담한;Brun=brown=갈색;Blith=happy=즐거운;Heah=high=높은;Eofor=boar=멧돼지;Hroth=fame=명성;Ecg=sword edge=칼날;Noth=courage=용기;Cwic=alive=살아 있는;Frea=lord=주인;Guth=battle=전투'),
            masc: F('win=friend=벗;ric=ruler=통치자;wulf=wolf=늑대;mund=protection=보호;ward=guardian=지킴이;stan=stone=돌;red=counsel=조언;frith=peace=평화;helm=helmet=투구;bert=bright=빛나는;gar=spear=창;'
                + 'here=army=군대;laf=heir=후손;noth=courage=용기;sige=victory=승리;wald=rule=다스림;heard=hardy=굳센;mer=famous=이름난;bald=bold=대담한'),
            fem: F('gyth=battle=전투;wyn=joy=기쁨;flaed=beauty=아름다움;burh=fortress=요새;thryth=strength=힘;hild=battle=전투;gifu=gift=선물;swith=strength=힘;waru=care, protection=보살핌'),
            placeHead: F('Ash=ash tree=물푸레나무=forest;Brad=broad=넓은;Ald=old=오래된;Brom=broom=금작화=field;Thorn=thorn=가시나무=forest/field;Stan=stone=돌=hill/fort;Hart=stag=수사슴=forest;Lang=long=긴;Sut=south=남쪽;Nor=north=북쪽;Wes=west=서쪽;East=east=동쪽;Cran=crane=두루미=water;Brock=badger=오소리=forest;Fox=fox=여우=forest;Ever=wild boar=멧돼지=forest;Elm=elm=느릅나무=forest;Black=black=검은;Whit=white=흰;Hasel=hazel=개암나무=forest;Salt=salt=소금=coast;Kings=king\'s=왕의=town/fort;Chip=market=장터=town;Mil=mill=방앗간=water/town;'
                + 'Ac=oak=참나무=forest;Bex=boxwood=회양목=forest;Ship=sheep=양=field;Swin=swine=돼지=field;Cald=cold=차가운;Clay=clay=점토=field;Craw=crow=까마귀;Bar=barley=보리=field;Apple=apple=사과=field;Ling=heather=헤더=field/hill;Farn=fern=고사리=field/forest;Buck=buck=수사슴=forest;Bever=beaver=비버=water;Wal=foreigners (Britons)=이방인(브리튼인);Mid=middle=가운데;Birch=birch=자작나무=forest'),
            placeTail: F('ton=farmstead=농가 마을=town/field;ham=homestead=마을=town/field;wick=dwelling, trading place=마을·장터=town;ford=river crossing=여울=water;bury=fort=성채=fort/town;ley=woodland clearing=숲속 빈터=forest/field;wood=wood=숲=forest;hurst=wooded hill=숲 언덕=forest/hill;den=valley=골짜기=hill/field;mere=lake=호수=water;well=spring=샘=water/town;stead=place=터=town/field;field=open land=들판=field;combe=valley=골짜기=hill;cliffe=cliff=절벽=hill/coast;don=hill=언덕=hill;worth=enclosure=울타리 친 땅=town/field;bourne=stream=시내=water;holt=wood=숲=forest;mouth=river mouth=하구=coast/water;port=harbor, market town=항구·장터=coast/town;ridge=ridge=산등성이=hill;brook=stream=시내=water;wold=forest upland=숲 고원=forest/hill;hithe=landing place=나루터=water/coast;'
                + 'stoke=outlying farmstead=딸린 농가=field/town;stow=holy meeting place=거룩한 모임터=town;minster=great church=큰 교회·수도원=town;chester=old fort=옛 성채=fort/town;cot=cottage=오두막=town/field;croft=enclosed field=울 친 밭=field;fold=animal pen=가축 우리=field;hope=enclosed valley=막힌 골짜기=hill/field;law=rounded hill=둥근 언덕=hill;shaw=thicket=덤불숲=forest;hay=hedged land=산울타리 땅=field;royd=clearing=개간지=forest/field;moss=bog=늪=water/field;ey=island=섬=water/coast;pool=pool, harbour=웅덩이·항구=water/coast;bridge=bridge=다리=water/town;ness=headland=곶=coast;haven=harbor=항구=coast'),
            placePre: F('Great=great=큰;Little=little=작은;Upper=upper=위쪽;Lower=lower=아래쪽;North=north=북쪽;South=south=남쪽;East=east=동쪽;West=west=서쪽;Long=long=긴;Market=market=장터=town'),
            placePost: F('-on-Sea=by the sea=바닷가=coast;-le-Street=near the Roman road=옛 로마 길가=town;-upon-Avon=on the river (avon = river)=강가 (avon = 강)=water/town;Magna=great (Latin)=큰 (라틴어);Parva=little (Latin)=작은 (라틴어)'),
            saint: { m: "St. {}'s", f: "St. {}'s" },
            family: 'english', branches: { patron: 2, place: 2, dwell: 2, trade: 2, looks: 2 },
            dwellPre: F('At=at=곁에;By=by=옆에;Under=under=아래'),
            dwellWord: F('wood=wood=숲=at/by/under;water=water=물가=at/by;well=spring=샘=at/by;hill=hill=언덕=at/under;field=field=들판=at/by;lee=clearing=숲속 빈터=at;brook=brook=시내=at/by;gate=gate=문=at;down=hill=언덕=under'),
            dwell: F('Nash=at the ash=물푸레나무 곁;Noakes=at the oaks=참나무 곁;Hill=hill=언덕;Brook=brook=시내;Wood=wood=숲;Marsh=marsh=늪;Green=village green=마을 풀밭;Lane=lane=골목;Bridge=bridge=다리;Cross=crossroads=네거리;Banks=hillside=언덕배기;Shaw=thicket=덤불숲;Dale=valley=골짜기;Moore=moor=황야;Ford=ford=여울'),
            trade: F('Smith=smith=대장장이;Thatcher=roof thatcher=지붕 이는 사람;Fletcher=arrow maker=화살 만드는 사람;Cooper=barrel maker=통 만드는 사람;Fisher=fisherman=어부;Baker=baker=빵 굽는 사람;Miller=miller=방앗간 주인;Turner=lathe worker=선반공;Carter=cart driver=짐수레꾼;Mason=stonemason=석공;Wright=craftsman=장인;Webster=weaver=베 짜는 사람;Shepherd=shepherd=양치기;Hunter=hunter=사냥꾼;Ward=watchman=파수꾼;Millward=mill keeper=방앗간지기;Arkwright=chest maker=궤짝 만드는 사람;Chapman=merchant=행상;Cook=cook=요리사;Knight=servant, knight=시종·기사'),
            looks: F('Brown=brown-haired=갈색 머리;White=fair-haired, pale=흰 머리·흰 얼굴;Black=dark-haired=검은 머리;Armstrong=strong in the arm=팔심 센;Young=young=젊은;Little=small=작은;Long=tall=키 큰;Short=short=키 작은;Strong=strong=억센;Read=red-haired=빨강 머리;Grey=grey-haired=잿빛 머리;Blythe=cheerful=명랑한;Fairfax=fair-haired=고운 머리;Swift=quick=빠른;Bold=bold=대담한'),
            noble: 'of', of: 'of', titles: { m: ['Brother', 'Saint'], f: ['Sister', 'Saint'] }, royal: { m: ['King', 'Prince', 'Duke', 'Earl'], f: ['Queen', 'Princess', 'Duchess', 'Countess'] },
        },
        norman: {
            // v0.2.34: Norman names are Germanic names in French mouths (Guillaume, Thibaud, Aubert), plus French
            // pet forms (Clairette, Jolin). Heads that end in a vowel and never joined well (Beau, Roy, Joi, Lou, Gai)
            // are gone, and Grand stays in places and family names only.
            head: F('Guill=will=의지;Bel=fine=고운;Clair=clear=맑은;Fleur=flower=꽃;Douc=sweet=다정한;Blanc=white=흰;Lys=lily=백합;Aim=loved=사랑받는;Ros=rose=장미;Jol=pretty=예쁜;Sauv=wild=야생의;Gent=noble=고귀한;Fid=faithful=믿음직한;'
                + 'Fier=proud=당당한;Franc=free=자유로운;Bon=good=좋은;Esper=hope=희망;Rich=ruler=통치자;Ber=bear=곰;Hu=mind=마음;Lam=land=땅;Ro=fame=명성;Thi=people=백성;Ger=spear=창;Baud=bold=대담한;Gui=wood=숲;Hard=hardy=굳센;'
                + 'Aub=noble=고귀한;Ans=god=신;Main=might=힘;God=god=신;Her=army=군대;Os=god=신;Fouc=people=백성;Ren=counsel=조언;Od=wealth=부;Ermen=whole, great=온전한·큰'),
            masc: F('ard=hardy=굳센;ert=bright=빛나는;ault=rule=다스림;in=little=작은;on=little=작은;ier=one who=~하는 사람;et=little=작은;aume=helmet=투구;aud=rule=다스림;ouin=friend=벗;ric=ruler=통치자;ran=raven=큰까마귀;mond=protection=보호;land=land=땅;'
                + 'bert=bright=빛나는;baud=bold=대담한;ger=spear=창;ri=ruler=통치자'),
            fem: F('ine=little=작은;elle=little=작은;ette=little=작은;ise==;ienne=of=~의;ilde=battle=전투;inde=gentle=부드러운;garde=enclosure=울타리;sende=path=길'),
            // v0.2.34: a plain French word never takes a Germanic name ending (no Blancault, Fleuraud, Rosric,
            // Royinde). The other way round is fine (Guilline), and so is -ard (Blanchard is a real French name).
            frenchWords: new Set('Bel Clair Fleur Douc Blanc Lys Aim Ros Jol Sauv Gent Fid Fier Franc Bon Esper'.split(' ')),
            germanEnds: new Set('ert ault aume aud ouin ric ran mond land bert baud ger ri ilde inde garde sende'.split(' ')),
            // Two vowels at the join (Huaud, Joiet, Thiette, Roelle) don't sound French…
            noHiatus: true,
            // Joins that turn into another French or English word.
            notNames: new Set('beret guise belette rosette lamine thin thine bonnet grandine hardier'.split(' ')),
            placeHead: F('Beau=beautiful=아름다운;Bel=fine=고운;Mont=mountain=산=hill/fort;Roche=rock=바위=hill/coast;Val=valley=골짜기=hill/field;Bois=wood=숲=forest;Font=spring=샘=water;Pont=bridge=다리=water/town;Clair=clear=맑은=water;Blanc=white=흰;Vert=green=푸른=field/forest;Grand=great=큰;Haut=high=높은=hill/fort;Castel=castle=성=fort;Rive=riverbank=강가=water;Mal=bad=나쁜;Neuf=new=새로운=town;Ville=town=마을=town;Bourg=market town=장터 마을=town;Cour=estate=영지=town/field;Brette=Bretons=브르타뉴 사람들=town;Port=harbor=항구=town;'
                + 'Chesne=oak=참나무=forest;Loup=wolf=늑대=forest;Fleur=flower=꽃=field;Vieux=old=오래된;Ros=rose=장미=field;Chastel=castle=성=fort;Gué=ford=여울=water;Mesnil=dwelling=집터=town;Bec=stream=시내=water;Tour=tower=탑=fort;Sable=sand=모래=coast;Ormes=elms=느릅나무들=forest;Lande=heath=황야=field'),
            placeTail: F('ville=town=마을=town;mont=mountain=산=hill/fort;court=estate=영지=town/field;val=valley=골짜기=hill/field;champ=field=들판=field;fort=stronghold=성채=fort;lieu=place=곳;bois=wood=숲=forest;mare=pond=연못=water;fontaine=spring=샘=water/town;roche=rock=바위=hill/coast;pont=bridge=다리=water/town;port=harbor=항구=coast;rive=riverbank=강가=water;mer=sea=바다=coast;pré=meadow=풀밭=field;'
                + 'tot=homestead (Norse)=집터 (노르드어)=town;beuf=hut (Norse)=오두막 (노르드어)=town;fleur=inlet=물굽이=coast/water;bec=stream=시내=water;ay=estate=영지=town;bourg=market town=장터 마을=town;lande=heath=황야=field;tour=tower=탑=fort;chastel=castle=성=fort;mesnil=dwelling=집터=town;bosc=wood (Norman)=숲 (노르만어)=forest;londe=grove (Norse)=작은 숲 (노르드어)=forest;tuit=clearing (Norse)=개간지 (노르드어)=forest/field;essart=clearing=개간지=forest/field;breuil=enclosed wood=울타리 친 숲=forest;haye=hedge, enclosed wood=산울타리·울 친 숲=forest;plessis=fenced enclosure=엮은 울타리 터=forest/fort;hogue=hill, mound (Norse)=언덕 (노르드어)=hill;dalle=valley (Norse)=골짜기 (노르드어)=hill/field;brecque=slope (Norse)=비탈 (노르드어)=hill;falaise=cliff=절벽=hill/coast;ferté=stronghold=요새=fort;motte=castle mound=성 둔덕=fort;fleur=estuary, harbor (Norse)=강어귀 포구 (노르드어)=coast/water;hou=islet (Norse)=작은 섬 (노르드어)=coast;nez=headland (Norse)=곶 (노르드어)=coast;vic=bay (Norse)=만 (노르드어)=coast;havre=harbor=항구=coast'),
            placePre: F('Grand-=great=큰;Petit-=little=작은'),
            placePost: F('-sur-Mer=on the sea=바닷가=coast;-le-Grand=the great=큰;-le-Petit=the little=작은;-la-Forêt=by the forest=숲가=forest'),
            saint: { m: 'Saint-{}', f: 'Sainte-{}' },
            family: 'french', branches: { patron: 1, place: 3, dwell: 2, trade: 2, looks: 2 },
            dwellPre: F('Du=of the=~의;Dela=of the=~의'),
            dwellWord: F('bois=wood=숲=du;pont=bridge=다리=du;mont=hill=언덕=du;val=valley=골짜기=du;pré=meadow=풀밭=du;chesne=oak=참나무=du;moulin=mill=방앗간=du;four=oven=화덕=du;puis=well=우물=du;bourg=market town=장터 마을=du;champ=field=들판=du;mesnil=dwelling=집터=du;'
                + 'croix=cross=십자가=dela;fontaine=spring=샘=dela;rue=street=길=dela;porte=gate=문=dela;haye=hedge=산울타리=dela;motte=mound=둔덕=dela;roche=rock=바위=dela;mare=pond=연못=dela;cour=courtyard=안뜰=dela;fosse=ditch=도랑=dela'),
            trade: F('Lefebvre=smith=대장장이;Boulanger=baker=빵 굽는 사람;Meunier=miller=방앗간 주인;Charpentier=carpenter=목수;Berger=shepherd=양치기;Tisserand=weaver=베 짜는 사람;Mercier=haberdasher=잡화상;Barbier=barber=이발사;Marchand=merchant=상인;Fournier=oven keeper=화덕지기;Chevalier=horseman, knight=기사;Page=page boy=시동;Granger=granary keeper=곳간지기'),
            looksPre: { t: 'Le', en: 'the', ko: '그' },
            looks: F('blanc=white, fair-haired=흰;brun=brown-haired=갈색 머리;roux=red-haired=빨강 머리;petit=small=작은;grand=tall=큰;gros=stout=뚱뚱한;bel=handsome=잘생긴;bon=good=선한;noir=black-haired=검은 머리;sage=wise=현명한;fort=strong=억센;jeune=young=젊은;doux=gentle=다정한;hardi=bold=대담한;court=short=키 작은'),
            noble: 'de', of: 'de', titles: { m: ['Frère', 'Saint'], f: ['Sœur', 'Sainte'] }, royal: { m: ['Roi', 'Duc', 'Prince', 'Comte'], f: ['Reine', 'Duchesse', 'Princesse', 'Comtesse'] },
            royalEpithets: F("le Bel=the Fair=고운 이;le Hardi=the Bold=대담한 이;le Grand=the Great=위대한 이;le Sage=the Wise=현명한 이;le Juste=the Just=정의로운 이;le Pieux=the Pious=경건한 이;le Jeune=the Young=젊은 이;l'Ancien=the Elder=나이 든 이;le Bon=the Good=선한 이;le Lion=the Lion=사자;le Pacifique=the Peaceful=평화로운 이;le Conquérant=the Conqueror=정복자;le Vaillant=the Valiant=용맹한 이"),
            royalEpithetsF: F("la Belle=the Fair=고운 이;la Hardie=the Bold=대담한 이;la Grande=the Great=위대한 이;la Sage=the Wise=현명한 이;la Juste=the Just=정의로운 이;la Pieuse=the Pious=경건한 이;la Jeune=the Young=젊은 이;l'Ancienne=the Elder=나이 든 이;la Bonne=the Good=선한 이;la Pacifique=the Peaceful=평화로운 이;la Vaillante=the Valiant=용맹한 이"),
        },
        germanic: {
            head: F('Adal=noble=고귀한;Bern=bear=곰;Ger=spear=창;Hild=battle=전투;Rad=counsel=조언;Sieg=victory=승리;Wolf=wolf=늑대;Gott=god=신;Kun=bold=대담한;Lud=famous=이름난;Wil=will=의지;Frid=peace=평화;Ans=god=신;Diet=people=백성;Hart=hardy=굳센;Arn=eagle=독수리;Rein=counsel=조언;Eber=boar=멧돼지;Gund=battle=전투;Irm=great=큰;Walt=rule=다스림;Ot=wealth=부;'
                + 'Brun=armour, brown=갑옷·갈색;Erchen=pure=순수한;Erl=warrior, noble=전사·귀족;Folc=people=백성;Fram=spear=창;Frod=wise=지혜로운;Gisel=pledge=서약;Grim=mask, helmet=가면·투구;Heim=home=집;Hug=mind, spirit=마음;Isen=iron=쇠;Land=land=땅;Liut=people=백성;Mein=might=힘;Nord=north=북쪽;Rud=fame=명성;Wid=wood=숲;Ing=the god Ing=잉(신);Helm=helmet=투구;Her=army=군대;Engel=Angles (a tribe)=앵글족'),
            masc: F('bert=bright=빛나는;hard=hardy=굳센;mund=protection=보호;wald=rule=다스림;rich=ruler=통치자;win=friend=벗;fried=peace=평화;helm=helmet=투구;bald=bold=대담한;wig=battle=싸움;olf=wolf=늑대;brand=sword, fire=칼·불길;mar=famous=이름난;'
                + 'ger=spear=창;gast=guest=손님;land=land=땅;man=man=사람;rad=counsel=조언;ram=raven=큰까마귀;grim=mask=가면;gang=path=길;mut=mind, spirit=마음;wart=guardian=지킴이'),
            fem: F('hild=battle=전투;gard=enclosure=울타리;trud=strength=힘;lind=gentle=부드러운;burg=fortress=요새;run=secret=비밀;heid=kind, rank=됨됨이·지위;gund=battle=전투;swind=strength=힘'),
            placeHead: F('Stein=stone=돌=hill/fort/street;Bäcker=bakers=빵 굽는 이들=street;Schmied=smith=대장장이=street;Weber=weavers=베 짜는 이들=street;Gerber=tanners=무두장이=street;Burg=castle=성=street;Ross=horse=말=field/street;Eich=oak=참나무=forest;Lind=linden=보리수=forest/town/street;Wolf=wolf=늑대=forest;Hoh=high=높은=hill/fort;Neu=new=새로운=town/street;Alt=old=오래된;Schwarz=black=검은=forest;Weiß=white=흰;Rot=red=붉은;Grün=green=푸른=field/forest;Tann=fir=전나무=forest;Birk=birch=자작나무=forest;Fels=rock=바위=hill;Mühl=mill=방앗간=water/town/street;Kirch=church=교회=town/street;Hirsch=stag=수사슴=forest;Falk=falcon=매=hill;Sonn=sun=해;Eis=ice=얼음=hill/water;Wald=forest=숲=forest;'
                + 'Esch=ash tree=물푸레나무=forest;Buch=beech=너도밤나무=forest;Salz=salt=소금=water;Kalt=cold=차가운;Lang=long=긴;Breit=broad=넓은;Hasel=hazel=개암나무=forest;Erl=alder=오리나무=forest/water;Kreuz=cross=십자가=town/street;Gold=gold=금;Adler=eagle=독수리=hill;Raben=raven=큰까마귀=forest;Bären=bear=곰=forest;Mittel=middle=가운데;Brunn=spring=샘=water/street;Wies=meadow=풀밭=field;Hasen=hare=토끼=field;Sand=sand=모래=coast;Fisch=fish=물고기=water/coast;Möwen=gull=갈매기=coast;Dünen=dune=모래 언덕=coast'),
            placeTail: F('burg=fortress=성채=fort/town;berg=mountain=산=hill;heim=home=집·마을=town;dorf=village=마을=town/field;feld=field=들판=field;wald=forest=숲=forest;bach=stream=시내=water;stein=stone, rock=돌·바위=hill/fort;furt=ford=여울=water;hof=farmstead=농장=field/town;au=water meadow=물가 풀밭=water/field;hausen=houses=집들=town;see=lake=호수=water;bruck=bridge=다리=water/town;tal=valley=골짜기=hill/field;hafen=harbor=항구=coast;hain=grove=작은 숲=forest;horn=peak=봉우리=hill;gasse=lane=골목길=street;straße=street=거리=street;weg=way=길=street;markt=market=장터=street;graben=moat street=해자 길=street;steig=steep path=비탈길=street;tor=gate=성문=street;'
                + 'ingen=descendants of=~의 후손 (마을)=town;stadt=town, place=도시·터=town;rode=clearing=개간지=forest/field;weiler=hamlet=작은 마을=town/field;wang=meadow=풀밭=field;ach=river=강=water;beck=stream=시내=water;zell=monk\'s cell=수도원 방=town;loh=grove=작은 숲=forest;winkel=corner=구석=town/field;werder=river island=강섬=water;schlag=felled clearing=벌목지=forest;holz=wood=숲=forest;hagen=hedged enclosure=울타리 친 터=forest/town;hardt=mountain forest=산림=forest/hill;horst=thicket knoll=덤불 둔덕=forest;reuth=clearing=개간지=forest/field;busch=thicket=덤불숲=forest;fels=rock=바위=hill/fort;eck=ridge spur, castle site=산모퉁이·성터=hill/fort;bühl=hill=언덕=hill;halde=slope=비탈=hill;münde=river mouth=하구=coast/water;sund=sound, strait=해협=coast;förde=inlet=좁은 만=coast;oog=small island=작은 섬=coast;siel=sluice harbor=수문 포구=coast;deich=dike=둑=coast'),
            placePre: F('Ober=upper=위쪽;Unter=lower=아래쪽;Nieder=lower=아래쪽;Groß=great=큰;Klein=little=작은'),
            // v0.2.39: place names that come out as plain German words (iceberg, rockfall, French horn).
            notPlaces: new Set('eisberg steinschlag waldhorn sandstein sandburg goldfisch goldeich sandeich waldeich lindeich'.split(' ')),
            placePost: F('am See=at the lake=호숫가=water'),
            saint: { m: 'Sankt {}', f: 'Sankt {}' },
            family: 'place', branches: { place: 3, dwell: 3, trade: 3, looks: 2 },
            dwell: F('Bach=by the stream=시냇가;Brunner=by the well=샘가;Steiner=by the rocks=바위 곁;Imhof=at the farmstead=농장 안;Buchner=by the beeches=너도밤나무 곁;Wiesner=by the meadow=풀밭 곁;Waldner=in the forest=숲속;Holzer=in the woods=숲속;Moser=by the bog=늪가;Bühler=on the hill=언덕 위;Lindner=by the lindens=보리수 곁;Imboden=on the valley floor=골짜기 바닥;Thaler=in the valley=골짜기;Auer=by the water meadow=물가 풀밭'),
            trade: F('Müller=miller=방앗간 주인;Schmidt=smith=대장장이;Schneider=tailor=재단사;Fischer=fisherman=어부;Weber=weaver=베 짜는 사람;Bauer=farmer=농부;Becker=baker=빵 굽는 사람;Wagner=wagon maker=수레 만드는 사람;Jäger=hunter=사냥꾼;Zimmermann=carpenter=목수;Koch=cook=요리사;Maurer=wall builder=미장이;Kaufmann=merchant=상인;Schäfer=shepherd=양치기;Böttcher=cooper=통 만드는 사람;Pfeiffer=piper=피리 부는 사람'),
            looks: F('Klein=small=작은;Groß=big=큰;Lang=tall=키 큰;Kurz=short=키 작은;Schwarz=black-haired=검은 머리;Weiss=white-haired=흰 머리;Braun=brown-haired=갈색 머리;Roth=red-haired=빨강 머리;Fuchs=fox (red-haired, sly)=여우 (빨강 머리·꾀);Jung=young=젊은;Kahl=bald=대머리;Stark=strong=억센;Krause=curly-haired=곱슬머리;Neumann=newcomer=새로 온 사람'),
            noble: 'von', of: 'von', titles: { m: ['Bruder', 'Sankt'], f: ['Schwester', 'Sankt'] }, royal: { m: ['König', 'Kaiser', 'Herzog', 'Fürst', 'Graf'], f: ['Königin', 'Kaiserin', 'Herzogin', 'Fürstin', 'Gräfin'] },
            royalEpithets: F('der Große=the Great=위대한 이;der Kühne=the Bold=대담한 이;der Weise=the Wise=현명한 이;der Gerechte=the Just=정의로운 이;der Fromme=the Pious=경건한 이;der Junge=the Young=젊은 이;der Ältere=the Elder=나이 든 이;der Gute=the Good=선한 이;der Schöne=the Fair=고운 이;der Löwe=the Lion=사자;der Friedfertige=the Peaceful=평화로운 이;der Eroberer=the Conqueror=정복자;der Tapfere=the Brave=용감한 이'),
            royalEpithetsF: F('die Große=the Great=위대한 이;die Kühne=the Bold=대담한 이;die Weise=the Wise=현명한 이;die Gerechte=the Just=정의로운 이;die Fromme=the Pious=경건한 이;die Junge=the Young=젊은 이;die Ältere=the Elder=나이 든 이;die Gute=the Good=선한 이;die Schöne=the Fair=고운 이;die Friedfertige=the Peaceful=평화로운 이;die Tapfere=the Brave=용감한 이'),
        },
        celtic: {
            head: F('Bran=raven=큰까마귀;Cad=battle=전투;Gwen=white, blessed=흰·복된;Gwyn=white, fair=흰;Mor=great=큰;Kier=dark=어두운;Finn=fair=흰;Aed=fire=불;Con=hound=사냥개;Duv=black=검은;Bri=hill, high=언덕·높은;Mael=follower=따르는 이;Ard=high=높은;Rua=red=붉은;Teg=fair=고운;Llew=light=빛;Bryn=hill=언덕;Fer=man=사내;'
                + 'Cael=slender=날씬한;Cain=handsome, good=잘생긴;Cam=crooked=굽은;Ken=head=머리;Bleid=wolf=늑대;Art=bear=곰;Blath=flower=꽃;Barr=top=꼭대기;Brig=might=힘;Car=love=사랑;Cian=long, distant=먼;Don=brown=갈색;Gov=smith=대장장이;Cyn=first, chief=으뜸;Arian=silver=은;Rhi=king=왕'),
            masc: F('an=little=작은;in=little=작은;ach==;wyn=white=흰;gal=valor=용맹;fael=prince=왕자;rix=king=왕;mar=great=큰;'
                + 'udd=lord=주인;fan=peak=봉우리;wal=ruler=통치자;og=little=작은;gus=vigour=기운;chad=battle=전투'),
            // v0.2.35: no -finn for women (it made them sound like men: Duvfinn, Ardfinn).
            fem: F('wen=white, blessed=흰·복된;een=little=작은;nat=little=작은;ia==;ait=little=작은;lian=flax=아마;dolen=ring, bow=고리;rhod=wheel=바퀴;laith=princess=공주'),
            // v0.2.35: Celtic is three languages. Every name keeps to one: Welsh (W), Irish / Scottish Gaelic (G),
            // or old Gaulish (X: -rix, -mar, only after a shared head, so Asterix-style names are rare).
            // Fragments not listed belong to all of them.
            branchOf: celticBranches({
                W: 'Cad Gwen Gwyn Teg Llew Bryn Bleid Cain Car Cyn Arian Rhi wyn fael udd fan wal og wen lian dolen rhod '
                    + 'Aber Llan Caer Pen Tre Coed Nant Porth Cwm Blaen Pant Ynys Llwyn Gelli lyn mawr fach goch du hir uchaf newydd llwyd melyn derwen fedw '
                    + 'Lloyd Vaughan Gough Moyle Gethin',
                G: 'Kier Finn Aed Con Duv Mael Ard Rua Fer Cael Ken Blath Barr Brig Cian Don in ach gal gus chad een nat ait laith '
                    + 'Inver Kil Dun Glen Strath Loch Ben Knock Drum Inch Ennis Clon Kin Lis Rath Carrick Tully Kyle Slieve Cashel Tober Derry Auch Moy Shan Bally Scart '
                    + 'more beg duff ard roe fin derry carrick bane boy brack garv gorm lea reagh noe coole sallagh '
                    + 'MacGowan MacIntyre MacNab MacPherson MacTaggart MacClery MacWard Gow Bain Roy Dow Begg More Duff Boyd',
                X: 'rix mar',
            }),
            mascOnly: new Set(['Fer']),
            // v0.2.36: endings that read as English words after another root's head (Chesneboy, Shipmore).
            englishLook: new Set('boy more bane lea roe coole'.split(' ')),
            notNames: new Set(['dongus']), // v0.2.99: reads as English slang
            // Celtic places put the place word first: Aber + glas, Dun + more.
            placeHead: F('Aber=river mouth=하구=coast/water;Inver=river mouth=하구=coast/water;Llan=church enclosure=교회 마을=town;Kil=church=교회=town;Dun=fort=요새=fort/hill;Caer=fort=성=fort/town;Pen=head, top=꼭대기=hill;Tre=homestead=마을=town/field;Bally=town=마을=town;Glen=valley=골짜기=hill/field;Ard=height=높은 곳=hill;Strath=wide valley=넓은 골짜기=field/hill;Loch=lake=호수=water;Ros=headland, wood=곶·숲=coast/forest;Bryn=hill=언덕=hill;Coed=wood=숲=forest;Nant=stream, valley=시냇골=water/hill;Porth=harbor=항구=coast;'
                + 'Ben=mountain=산=hill;Knock=hill=언덕=hill;Drum=ridge=산등성이=hill;Inch=island=섬=water/coast;Ennis=island=섬=water/coast;Clon=meadow=풀밭=field;Kin=head=머리=hill;Lis=small ringfort=작은 원형 요새=fort;Rath=ringfort=원형 요새=fort;Carrick=rock=바위=hill/coast;Tully=hillock=작은 언덕=hill;Cwm=valley=골짜기=hill;Blaen=upland=고지대=hill;Pant=hollow=우묵한 곳=field;Pol=pool=웅덩이=water;Ynys=island=섬=coast;Kyle=narrows=좁은 해협=coast;Slieve=mountain=산=hill;Cashel=stone ringfort=돌 원형 요새=fort;Tober=well=우물=water;Derry=oak grove=참나무 숲=forest;Auch=field=들판=field;Moy=plain=평원=field;Shan=old=오래된;'
                + 'Llwyn=grove=작은 숲=forest;Gelli=grove=작은 숲=forest;Scart=thicket=덤불숲=forest'),
            placeTail: F('more=great=큰;beg=small=작은;glas=blue-green=푸른;wen=white=흰;duff=black=검은;ard=high=높은;roe=red=붉은;fin=fair=흰;derry=oak wood=참나무 숲;carrick=rock=바위;lyn=lake=호수;mawr=great=큰;fach=small=작은;'
                + 'bane=white=흰;boy=yellow=노란;brack=speckled=얼룩덜룩한;garv=rough=거친;gorm=blue, dark=검푸른;lea=light grey=잿빛;reagh=streaked=줄무늬진;noe=new=새로운;coole=nook=구석;sallagh=willows=버드나무;'
                + 'goch=red=붉은;du=black=검은;hir=long=긴;uchaf=upper=위쪽;newydd=new=새로운;llwyd=grey=잿빛;melyn=yellow=노란;derwen=oak tree=참나무=forest;fedw=birch=자작나무=forest'),
            // Kil + a name = "church of" that saint (Kilbride: church of Brigit).
            // …and Llan + a name in Welsh (Llandeilo: church of Teilo).
            saint: { m: 'Kil{}', f: 'Kil{}' }, saintW: 'Llan{}',
            family: 'celtic', branches: { patron: 4, trade: 2, looks: 2 }, branchesW: { patron: 4, looks: 2 },
            trade: F('MacGowan=son of the smith=대장장이의 아들;MacIntyre=son of the carpenter=목수의 아들;MacNab=son of the abbot=수도원장의 아들;MacPherson=son of the parson=교구 사제의 아들;MacTaggart=son of the priest=사제의 아들;MacClery=son of the cleric=성직자의 아들;MacWard=son of the bard=음유시인의 아들;Gow=smith=대장장이'),
            looks: F('Lloyd=grey=잿빛;Vaughan=small=작은;Gough=red=붉은;Gwyn=white, fair=흰;Moyle=bald=대머리;Gethin=dark, swarthy=거무스름한;Bain=fair=흰;Roy=red=붉은;Dow=black=검은;Begg=small=작은;More=big=큰;Duff=black=검은;Boyd=yellow-haired=노란 머리'),
            noble: 'of', of: 'of', titles: { m: ['Brother', 'Saint'], f: ['Sister', 'Saint'] }, royal: { m: ['King', 'High King', 'Prince', 'Chief'], f: ['Queen', 'High Queen', 'Princess'] },
        },
        norse: {
            head: F('Thor=Thor (thunder god)=토르(천둥신);Ulf=wolf=늑대;Arn=eagle=독수리;Bjarn=bear=곰;Sig=victory=승리;Ragn=counsel of the gods=신들의 뜻;Gunn=battle=전투;Hall=rock=바위;As=god=신;Ing=the god Ing=잉(신);Ketil=cauldron=솥;Stein=stone=돌;Rafn=raven=큰까마귀;Frey=lord=주인;Vig=battle=싸움;Grim=mask=가면;Orm=serpent=뱀;Svan=swan=백조;Har=army=군대;'
                + 'Ey=island, luck=섬·행운;Odd=spear point=창끝;Hjalm=helmet=투구;Gang=path=길;Fast=firm=굳은;Thjod=people=백성;Hlif=shield=방패;Rand=shield rim=방패;Raud=red=붉은;Stor=big=큰;Hun=cub=새끼 곰;Hus=house=집;Hreid=nest, home=둥지;Dag=day=낮;Aud=wealth=부;Gaut=Geat (a tribe)=가우트족'),
            masc: F('ulf=wolf=늑대;bjorn=bear=곰;mund=protection=보호;stein=stone=돌;kel=cauldron, helmet=솥·투구;vald=ruler=다스림;geir=spear=창;leif=heir=후손;vard=guardian=지킴이;fast=firm=굳은;vid=wood=나무;'
                + 'grim=mask=가면;orm=serpent=뱀;finn=Finn=핀인;mod=courage=용기;brand=sword=칼;bard=beard=수염;rik=mighty=힘센'),
            fem: F('frid=beautiful=아름다운;hild=battle=전투;dis=goddess=여신;run=secret=비밀;gerd=enclosure=울타리;borg=protection=보호;unn=wave=물결;bjorg=help=도움;ny=new=새로운;heid=honour=명예;thrud=strength=힘'),
            placeHead: F('Kirk=church=교회=town/street;Mickle=great=큰=street;Smed=smith=대장장이=street;Torg=market=장터=street;Stain=stone=돌=hill/street;Ask=ash tree=물푸레나무=forest;Lang=long=긴;Brei=broad=넓은;Sand=sand=모래=coast;Fisk=fish=물고기=water/coast/street;Hval=whale=고래=coast;Myr=bog=늪=water/field;Hest=horse=말=field;Kald=cold=차가운;Skog=forest=숲=forest;Nor=north=북쪽;Aust=east=동쪽;Hvit=white=흰;Ulf=wolf=늑대=forest;Ravn=raven=큰까마귀;Thor=Thor=토르;'
                + 'Birk=birch=자작나무=forest;Alm=elm=느릅나무=forest;Berg=mountain=산=hill;Dal=valley=골짜기=hill/field;Aker=field=밭=field;Fen=marsh=늪=water;Heid=heath=황야=field/hill;Brun=brown=갈색;Blom=flower=꽃=field;Borg=fortress=요새=fort;Hus=house=집=town;Lin=flax=아마=field'),
            placeTail: F('by=farm, village=마을=town/field;thorpe=outlying farm=외딴 농가=field;thwaite=clearing=빈터=forest/field;toft=homestead=집터=town;dale=valley=골짜기=hill/field;fell=mountain=산=hill;beck=stream=시내=water;holm=islet=작은 섬=coast/water;vik=bay=만=coast;ness=headland=곶=coast;kirk=church=교회=town;gate=street=거리=street;gata=street=거리=street;veg=way=길=street;stig=path=오솔길=street;smug=alley=골목=street;brygge=wharf=부두=street;garth=enclosure=울타리=town/field;scar=rock, cliff=바위 절벽=hill/coast;fjord=fjord=피오르=coast;stad=place=터=town;lund=grove=작은 숲=forest;howe=mound=언덕 무덤=hill;'
                + 'keld=spring=샘=water;foss=waterfall=폭포=water/hill;gill=ravine=협곡=hill/water;rigg=ridge=산등성이=hill;tarn=mountain lake=산속 호수=water/hill;ster=farm=농장=field;bost=farm=농장=field;berg=mountain=산=hill;bakke=bank, ridge=둑·언덕=hill;heim=home=집·마을=town;borg=fortress=요새=fort;ey=island=섬=coast/water;skog=forest=숲=forest;holt=wood=숲=forest;with=wood=숲=forest;rud=clearing=개간지=forest/field;mark=woodland, borderland=숲·변경=forest;li=hillside=산비탈=hill/forest;sund=sound, strait=해협=coast;havn=harbor=항구=coast;sker=skerry=암초 섬=coast'),
            placePre: F('Store=big=큰;Lille=little=작은;Ytre=outer=바깥쪽;Indre=inner=안쪽'),
            // v0.2.39: endings from the north of England (the Danelaw). A Norwegian word in front
            // (Ytre, Lille) would mix two lands' spellings, so these never get one.
            danelaw: new Set('thorpe thwaite toft dale fell beck kirk gate garth scar howe keld gill rigg tarn with'.split(' ')),
            family: 'norse', branches: { patron: 6, dwell: 4 },
            dwell: F('Dahl=valley=골짜기;Lund=grove=작은 숲;Berg=mountain=산;Strand=shore=바닷가;Holm=islet=작은 섬;Haugen=the mound=언덕 무덤;Bakke=slope=비탈;Lie=hillside=산비탈;Nes=headland=곶;Vik=bay=만;Moen=the heath=황야;Foss=waterfall=폭포;Hagen=the enclosure=울타리 친 땅;Rud=clearing=개간지;Gard=farm=농장'),
            noble: 'af', of: 'of', titles: { m: ['Brother', 'Saint'], f: ['Sister', 'Saint'] }, royal: { m: ['King', 'Jarl', 'Prince'], f: ['Queen', 'Princess'] },
        },
        greek: {
            head: F('Theo=god=신;Dio=of Zeus=제우스의;Niko=victory=승리;Aristo=best=가장 뛰어난;Demo=the people=백성;Kalli=beautiful=아름다운;Agatho=good=좋은;Eu=good, well=좋은;Xeno=stranger=나그네;Andro=man=사내;Hippo=horse=말;Philo=loving=사랑하는;Lyko=wolf=늑대;Kleo=glory=영광;Strato=army=군대;Neo=new=새로운;Archo=rule=다스림;Hermo=Hermes=헤르메스;Apollo=Apollo=아폴론;Nausi=ship=배;Aglao=splendid=빛나는;Chryso=gold=금;Poly=many=많은;Mega=great=큰;Timo=honour=명예;Pheido=sparing=아끼는;Agano=gentle=온화한;Metro=mother=어머니;Chaire=rejoicing=기뻐하는'),
            masc: F('doros=gift=선물;kles=glory=영광;nikos=victory=승리;machos=battle=전투;stratos=army=군대;genes=born=태어난;phanes=appearing=나타난;philos=friend=벗;krates=power=힘;laos=people=백성;demos=the people=백성;ippos=horse=말;archos=ruler=통치자;menes=might=기운'),
            fem: F('dora=gift=선물;kleia=glory=영광;nike=victory=승리;mache=battle=전투;strate=army=군대;geneia=born=태어난;phila=loved=사랑받는;ippe=horse=말;ia=='),
            placeHead: F('Nea=new=새로운=town;Hiero=holy=거룩한=town;Helio=sun=해;Megalo=great=큰=town;Chryso=gold=금;Kalli=beautiful=아름다운;Leuko=white=흰;Akro=topmost=꼭대기=hill/fort;Petro=rock=바위=hill;Niko=victory=승리=town;Limno=lake=호수=water;Oino=wine=포도주=field;Chalko=copper=구리=hill;Hydro=water=물=water;Dryo=oak=참나무=forest;Pyrgo=tower=탑=fort;Melano=black=검은;Argyro=silver=은;Pityo=pine=소나무=forest;Daphno=laurel=월계수=forest;Elaio=olive=올리브=forest/field;Kyparisso=cypress=사이프러스=forest;Ammo=sand=모래=coast;Thalasso=sea=바다=coast;Oreo=mountain=산=hill'),
            placeTail: F('polis=city=도시=town/fort;limen=harbor=항구=coast;nesos=island=섬=coast/water;kome=village=마을=town/field;pyrgos=tower=탑=fort;akra=cape=곶=coast/hill;oros=mountain=산=hill;potamos=river=강=water;drymos=woodland=숲=forest;ion=place of=~의 터=town;'
                + 'oussa=rich in=~가 많은 곳=coast/water/forest;nape=wooded glen=숲 골짜기=forest;koryphe=peak=봉우리=hill;bounos=mountain=산=hill;pege=spring=샘=water;emporion=trading post=장터 항구=town/coast;ormos=anchorage=정박지=coast;akte=shore=바닷가=coast;krene=spring=샘=water;limne=lake=호수=water;alsos=sacred grove=성스러운 숲=forest;hyle=woodland=숲=forest;kolonos=hill=언덕=hill;lophos=crest, hill=산마루=hill;teichos=wall=성벽=fort/town;chora=land, main town=고을=town/field'),
            // Greek joins drop the vowel where two meet (Aristo + ippos → Aristippos).
            elide: true,
            family: 'greek', branches: { patron: 3, place: 2 },
            noble: 'of', of: 'of', titles: { m: ['Adelphos', 'Hagios'], f: ['Adelphe', 'Hagia'] }, royal: { m: ['Basileus', 'Anax', 'Despotes', 'Archon'], f: ['Basilissa', 'Anassa', 'Despoina'] },
            royalEpithets: F('Soter=the Saviour=구원자;Nikator=the Victor=승리자;Megas=the Great=위대한 이;Euergetes=the Benefactor=은인;Kallinikos=gloriously victorious=빛나는 승리자;Philadelphos=sibling-loving=형제를 아끼는 이'),
            royalEpithetsF: F('Soteira=the Saviour=구원자;Megale=the Great=위대한 이;Euergetis=the Benefactor=은인;Kallinike=gloriously victorious=빛나는 승리자;Philadelphos=sibling-loving=형제를 아끼는 이;Philopator=father-loving=아버지를 아끼는 이'),
            noOrdinals: true,
            war: F('Monophthalmos=one-eyed=애꾸눈;Poliorketes=the Besieger=성을 함락하는 자;Keraunos=thunderbolt=벼락;Nikator=the Victor=승리자;Hoplomachos=armoured fighter=중무장 전사;Leon=the lion=사자;Hierax=the hawk=매;Grypos=hook-nosed=매부리코;Monomachos=the lone fighter=홀로 싸우는 이'),
            warF: F('Leaina=the lioness=암사자;Keraunos=thunderbolt=벼락;Nikephoros=victory-bearing=승리를 가져오는 이;Kallinike=gloriously victorious=빛나는 승리자;Thraseia=the bold=대담한 이'),
        },
        slavic: {
            // v0.2.36: a head + -a that is just a word (sharp, pain, fierce, good, great, "she gave"),
            // or a man's pet name (Voja) on a woman.
            notNames: new Set('ostra bola luta dobra velika dala voja lutka'.split(' ')),
            head: F('Vladi=rule=다스림;Slavo=glory=영광;Miro=peace=평화;Bogo=god=신;Bori=battle=싸움;Dobro=good=좋은;Rado=joy, counsel=기쁨·조언;Jaro=fierce, strong=굳센;Lyubo=love=사랑;Milo=dear=다정한;Bole=great=큰;Voji=warrior=전사;Brani=defend=지킴;Sveto=holy, light=거룩한·빛;Zlato=gold=금;Drago=precious=소중한;Ostro=sharp=날카로운;Luto=fierce=사나운;Stani=to become=되다;Dali=far=먼;Tiho=quiet=고요한;Veli=great=큰;Rati=war=전쟁;Vse=all=모든'),
            masc: F('mir=peace, world=평화·세상;slav=glory=영광;bor=battle=싸움;gost=guest=손님;vit=lord=주인;polk=regiment=군대;volod=ruler=다스림;drag=dear=소중한;dan=given=주어진;gnev=anger=분노;mil=dear=다정한'),
            fem: F('slava=glory=영광;mira=peace=평화;mila=dear=다정한;dana=given=주어진;ka=little=작은;a=='),
            placeHead: F('Bel=white=흰;Novo=new=새로운=town;Cherno=black=검은;Zlato=gold=금;Gor=mountain=산=hill;Dub=oak=참나무=forest;Lip=linden=보리수=forest/town;Brez=birch=자작나무=forest;Kamen=stone=돌=hill/fort;Vod=water=물=water;Bystr=swift=빠른=water;Suh=dry=마른;Mokr=wet=젖은=water/field;Volk=wolf=늑대=forest;Vyshe=upper=위쪽=fort/town;Slav=glory=영광=town;Krasno=red, fair=붉은·고운;Les=forest=숲=forest;Pol=field=들=field;Ozer=lake=호수=water;Rib=fish=물고기=water/coast;Star=old=오래된;Tikh=quiet=고요한;Sine=blue=푸른=coast/water;Pesk=sand=모래=coast;Soli=salt=소금=coast'),
            placeTail: F('grad=town, castle=도시·성=town/fort;gorod=town=도시=town/fort;ovo=belonging to=~의 (마을)=town/field;evo=belonging to=~의 (마을)=town/field;ets=little=작은=town;ica=little=작은=water/town;ovka=small village=작은 마을=field/town;selo=village=마을=town/field;gora=mountain=산=hill;dol=valley=골짜기=hill/field;vrh=peak=봉우리=hill;polje=field=들판=field;reka=river=강=water;voda=water=물=water;ozero=lake=호수=water;'
                + 'brod=ford=여울=water/town;potok=stream=시내=water;brdo=hill=언덕=hill;breg=hill, bank, shore=언덕·기슭·물가=hill/water/coast;more=sea=바다=coast;ostrov=island=섬=coast/water;luka=harbor, meadow=포구·풀밭=coast/field;gradec=small castle=작은 성=fort/town;gradište=old fort=성터=fort;ostrog=stockade=목책 요새=fort;planina=mountain range=산줄기=hill;hrib=hill=언덕=hill;otok=island=섬=coast;zaliv=bay=만=coast;zaton=sheltered bay=후미=coast/water;ustje=river mouth=하구=coast/water'),
            elide: true,
            placePre: F('Gornji=upper=위쪽;Donji=lower=아래쪽;Veliki=great=큰;Mali=little=작은;Stari=old=오래된'),
            saint: { m: 'Sveti {}', f: 'Sveta {}' },
            // v0.2.42: plain words for a current, not places.
            notPlaces: new Set('vodotok bystrotok'.split(' ')),
            family: 'slavic', branches: { patron: 3, place: 2, dwell: 2, trade: 2, looks: 2 },
            dwell: F('Gorski=of the mountains=산 사람;Zagorski=beyond the hills=언덕 너머;Podgorski=below the hill=언덕 아래;Zarecki=beyond the river=강 건너;Zalesski=beyond the forest=숲 너머;Dubrovski=by the oak wood=참나무 숲가;Lipski=by the lindens=보리수 곁'),
            trade: F('Kovač=smith=대장장이;Kuznetsov=smith\'s child=대장장이의 자식;Melnik=miller=방앗간 주인;Kravets=tailor=재단사;Rybak=fisherman=어부;Pekar=baker=빵 굽는 사람;Bondar=cooper=통 만드는 사람;Goncharov=potter\'s child=도공의 자식;Plotnikov=carpenter\'s child=목수의 자식;Kolar=wheelwright=수레바퀴 장인'),
            looks: F('Belov=white=흰;Chernov=black=검은;Ryzhov=red-haired=빨강 머리;Sedov=grey-haired=흰머리;Novak=newcomer=새로 온 사람;Maly=small=작은;Krasnov=red, handsome=붉은·잘생긴;Lysenko=bald=대머리;Kudryashov=curly-haired=곱슬머리'),
            noble: 'ski', of: 'of', link: 'o', titles: { m: ['Brat', 'Sveti'], f: ['Sestra', 'Sveta'] }, royal: { m: ['Knyaz', 'Tsar', 'Voivode'], f: ['Knyaginya', 'Tsaritsa'] },
        },
    };
    const CACHE_ROOTS = Object.keys(CACHE);
    // First parts of names and places (Chryso-, Zlato-), to spread them out in one list.
    const TAIL_TEXTS = new Set(CACHE_ROOTS.flatMap(k => CACHE[k].placeTail.map(f => f.t)));
    const HEAD_TEXTS = new Set(CACHE_ROOTS.flatMap(k => [...CACHE[k].head, ...CACHE[k].placeHead, ...(CACHE[k].placeWords || []).filter(f => !streetOnly(f))].map(f => f.t)));
    const CACHE_KINDS = ['common', 'noble', 'religious', 'royal', 'warrior', 'scholar'];
    const FAMILY_BRANCHES = ['patron', 'place', 'dwell', 'trade', 'looks'];
    // v0.2.58: Archive roots = the built-in ones + Korean (Archive only; the AI roots stay CACHE_ROOTS).
    const ARCHIVE_ROOTS = [...CACHE_ROOTS, 'korean', 'chinese', 'japanese'];
    // ---------- v0.2.75: Chinese (Archive only) ----------
    // A Chinese name: a family name (mostly one character) and a given name of one or two characters
    // taken whole from names people use now. Simplified characters; pinyin with and without tones;
    // the Korean screen writes the sound in Hangul the way Korean writes Chinese names (왕쯔한).
    // Built apart from CACHE like Korean, and results use the same `kor` shape (with zh: true) so the
    // Korean display, Found, review and counting paths carry it.
    const ZH_FAMILY = [
        '王=wáng=101.5', '李=lǐ=100.9', '张=zhāng=95.4', '刘=liú=72.1', '陈=chén=70.2', '杨=yáng=46.2', '黄=huáng=33.7', '赵=zhào=28.6',
        '吴=wú=27.8', '周=zhōu=26.8', '徐=xú=20.2', '孙=sūn=19.4', '马=mǎ=19', '朱=zhū=18', '胡=hú=17.7', '郭=guō=16.8',
        '何=hé=16.3', '林=lín=14.6', '高=gāo=14.6', '罗=luó=14.3', '郑=zhèng=13.5', '梁=liáng=13.2', '谢=xiè=12.9', '宋=sòng=12.7',
        '唐=táng=12.4', '许=xǔ=12.2', '邓=dèng=11.9', '韩=hán=11.7', '冯=féng=11.4', '曹=cáo=11.2', '彭=péng=11.0', '曾=zēng=10.7',
        '萧=xiāo=10.5', '田=tián=10.3', '董=dǒng=10.1', '潘=pān=9.9', '袁=yuán=9.7', '蔡=cài=9.5', '蒋=jiǎng=9.3', '余=yú=9.1',
        '于=yú=8.9', '杜=dù=8.7', '叶=yè=8.5', '程=chéng=8.4', '魏=wèi=8.2', '苏=sū=8.0', '吕=lǚ=7.9', '丁=dīng=7.7',
        '任=rén=7.5', '卢=lú=7.4', '姚=yáo=7.2', '沈=shěn=7.1', '钟=zhōng=6.9', '姜=jiāng=6.8', '崔=cuī=6.7', '谭=tán=6.5',
        '陆=lù=6.4', '范=fàn=6.2', '汪=wāng=6.1', '廖=liào=6.0', '石=shí=5.9', '金=jīn=5.8', '韦=wéi=5.6', '贾=jiǎ=5.5',
        '夏=xià=5.4', '傅=fù=5.3', '方=fāng=5.2', '邹=zōu=5.1', '熊=xióng=5.0', '白=bái=4.9', '孟=mèng=4.8', '秦=qín=4.7',
        '邱=qiū=4.6', '侯=hóu=4.5', '江=jiāng=4.4', '尹=yǐn=4.3', '薛=xuē=4.2', '阎=yán=4.1', '段=duàn=4.0', '雷=léi=4.0',
        '龙=lóng=3.9', '黎=lí=3.8', '史=shǐ=3.7', '陶=táo=3.6', '贺=hè=3.6', '毛=máo=3.5', '郝=hǎo=3.4', '顾=gù=3.3',
        '龚=gōng=3.3', '邵=shào=3.2', '万=wàn=3.1', '武=wǔ=3.1', '钱=qián=3.0', '戴=dài=3.0', '严=yán=2.9', '欧=ōu=2.8',
        '莫=mò=2.8', '孔=kǒng=2.7', '向=xiàng=2.7', '欧阳=ōu yáng=1.1', '司马=sī mǎ=0.3', '司徒=sī tú=0.3', '上官=shàng guān=0.2', '诸葛=zhū gě=0.1',
        '皇甫=huáng fǔ=0.1',
    ].map(s => { const [z, p, n] = s.split('='); return { z, p, n: Number(n) }; });
    // (A one-character name also counts '·', so a list doesn't fill up with them.)
    // Characters used in given names: character = pinyin = English = Korean.
    const ZH_CHARS = new Map([
        '浩=hào=vast=넓은', '然=rán=so, natural=그러한', '宇=yǔ=universe=우주', '轩=xuān=lofty=높은', '子=zǐ=child, sage=아들·스승',
        '梓=zǐ=catalpa tree=가래나무', '奕=yì=radiant=빛나는', '辰=chén=star, time=별·때', '亦=yì=also=또한', '墨=mò=ink=먹',
        '航=háng=sail=배로 건너다', '豪=háo=heroic=호걸스러운', '俊=jùn=talented=뛰어난', '熙=xī=bright=빛나는', '皓=hào=bright white=희고 밝은',
        '博=bó=broad learning=넓게 배운', '文=wén=writing, culture=글', '明=míng=bright=밝은', '思=sī=thought=생각', '远=yuǎn=far=먼',
        '志=zhì=will=뜻', '强=qiáng=strong=강한', '晨=chén=dawn=새벽', '阳=yáng=sun=볕', '天=tiān=sky=하늘',
        '佑=yòu=protect=돕다', '杰=jié=outstanding=뛰어난', '一=yī=one=하나', '鸣=míng=ring out=울리다', '泽=zé=grace=은혜',
        '睿=ruì=wise=슬기로운', '铭=míng=engrave=새기다', '承=chéng=carry on=잇다', '嘉=jiā=fine=아름다운', '飞=fēi=fly=날다',
        '鹏=péng=great bird=붕새', '哲=zhé=wise=지혜로운', '家=jiā=home=집', '逸=yì=at ease=편안한', '宏=hóng=grand=큰',
        '伟=wěi=great=훌륭한', '磊=lěi=open-hearted=떳떳한', '涛=tāo=great waves=큰 물결', '斌=bīn=refined=문무를 갖춘',
        '诺=nuò=promise=약속', '依=yī=rely on=기대다', '欣=xīn=joy=기쁨', '怡=yí=pleasant=즐거운', '涵=hán=embrace=품다',
        '语=yǔ=speech=말', '桐=tóng=paulownia=오동나무', '妍=yán=lovely=고운', '可=kě=lovable=좋은', '汐=xī=evening tide=저녁 조수',
        '雨=yǔ=rain=비', '梦=mèng=dream=꿈', '瑶=yáo=jade=옥', '诗=shī=poem=시', '萱=xuān=daylily=원추리',
        '若=ruò=like=같은', '紫=zǐ=purple=자줏빛', '佳=jiā=good=아름다운', '静=jìng=quiet=고요한', '琪=qí=fine jade=옥',
        '雅=yǎ=elegant=우아한', '晓=xiǎo=daybreak=새벽', '雪=xuě=snow=눈', '婉=wǎn=gentle=순한', '婷=tíng=graceful=예쁜',
        '心=xīn=heart=마음', '曦=xī=sunlight=햇빛', '安=ān=peace=편안', '洁=jié=pure=깨끗한', '慧=huì=wise=슬기',
        '敏=mǐn=quick=민첩한', '美=měi=beautiful=아름다운', '琳=lín=jade=옥', '悦=yuè=delight=기쁨', '彤=tóng=red=붉은',
        '嫣=yān=charming=아리따운', '芷=zhǐ=fragrant herb=향풀', '丽=lì=beautiful=고운', '娜=nà=graceful=아리따운', '芳=fāng=fragrant=향기로운',
        '颖=yǐng=clever=빼어난', '馨=xīn=fragrance=향기', '源=yuán=source=근원', '瑜=yú=fine jade=아름다운 옥', '凡=fán=ordinary=평범한',
        // v0.2.76: for the longer name list.
        '锦=jǐn=brocade=비단', '程=chéng=journey=길', '鑫=xīn=prosperity=넉넉한 재물', '沐=mù=bathe in=입다·적시다', '宸=chén=palace=대궐',
        '骞=qiān=soar=높이 날다', '煜=yù=brilliant=빛나는', '城=chéng=city=성', '东=dōng=east=동녘', '乐=lè=joy=즐거움',
        '景=jǐng=view=경치', '行=xíng=go=가다', '弘=hóng=broad=넓은', '毅=yì=resolute=굳센', '修=xiū=cultivate=닦다',
        '立=lì=stand=서다', '诚=chéng=sincere=정성스러운', '昊=hào=vast sky=넓은 하늘', '凯=kǎi=triumph=개선', '帆=fān=sail=돛',
        '健=jiàn=healthy=굳센', '君=jūn=noble=군자', '致=zhì=reach=이르다', '扬=yáng=raise=날리다', '正=zhèng=upright=바른',
        '树=shù=tree=나무', '星=xīng=star=별', '勇=yǒng=brave=용감한', '超=chāo=surpass=뛰어넘다', '晴=qíng=clear sky=맑은 하늘',
        '清=qīng=clear=맑은', '雯=wén=cloud pattern=구름무늬', '菲=fēi=fragrant plant=향기로운 풀', '艺=yì=art=재주', '舒=shū=relaxed=느긋한',
        '溪=xī=stream=시내', '婧=jìng=slender=날씬한', '云=yún=cloud=구름', '秋=qiū=autumn=가을', '倩=qiàn=pretty=예쁜',
        '玲=líng=tinkling jade=옥 소리', '宁=níng=peaceful=평안한',
    ].map(s => { const [t, p, en, ko] = s.split('='); return [t, { t, p, en, ko }]; }));
    // Given names in use now (two characters; a few one-character ones): m / f / c (either).
    const ZH_NAMES = [
        ...'浩然 浩宇 宇轩 子轩 梓轩 奕辰 宇辰 亦辰 子墨 宇航 梓豪 俊熙 皓轩 博文 明轩 志强 晨阳 天佑 浩轩 子豪 俊杰 文博'.split(' ').map(z => ({ z, g: 'm' })),
        ...'一鸣 泽宇 睿泽 铭泽 子睿 承泽 宇泽 浩辰 嘉豪 宇飞 天宇 俊豪 子航 鹏飞 志远 明哲 家豪 逸飞 宏宇 晨宇 文轩 思远'.split(' ').map(z => ({ z, g: 'm' })),
        ...'伟 磊 强 杰 涛 浩 鹏 斌 睿 轩'.split(' ').map(z => ({ z, g: 'm' })),
        ...'一诺 依诺 欣怡 语桐 欣妍 可欣 语汐 雨桐 梦瑶 诗涵 思涵 雨萱 梓萱 若汐 紫萱 佳怡 静怡 欣然 雨欣 梦琪 雅琪 诗琪 晓雪 婉婷'.split(' ').map(z => ({ z, g: 'f' })),
        ...'雨涵 思琪 佳琪 心怡 嘉怡 晨曦 安琪 梦洁 雅静 慧敏 美琳 欣悦 悦彤 语嫣 子萱 若曦 雅婷 晓琳 佳慧 思雨 梦婷 诗雨 可馨 芷涵'.split(' ').map(z => ({ z, g: 'f' })),
        ...'静 敏 婷 丽 娜 芳 洁 琳 雪 颖'.split(' ').map(z => ({ z, g: 'f' })),
        // v0.2.76: about 80 more, so lists repeat less from one roll to the next.
        ...'锦程 鑫鹏 梓睿 一航 浩铭 沐宸 沐阳 子骞 煜城 皓辰 俊辰 明杰 文杰 晓东 思睿 嘉乐 景行 弘毅 修远'.split(' ').map(z => ({ z, g: 'm' })),
        ...'子安 立诚 文昊 天昊 俊凯 志豪 晨轩 一帆 子健 嘉诚 铭轩 君浩 致远 宏杰 子扬 正阳 嘉树 星辰'.split(' ').map(z => ({ z, g: 'm' })),
        ...'勇 超 鑫'.split(' ').map(z => ({ z, g: 'm' })),
        ...'雨晴 诗婷 语彤 思彤 子琪 若彤 梓琪 欣彤 依然 雨嘉 婉清 清妍 静雯 雨菲 思妍 梦涵 佳欣 子怡'.split(' ').map(z => ({ z, g: 'f' })),
        ...'欣瑶 雅涵 艺涵 舒涵 嘉欣 晓彤 若溪 心悦 婧琪 悦然 雨婷 佳琳 星语 若云 紫琪 秋雨 心妍'.split(' ').map(z => ({ z, g: 'f' })),
        ...'慧 倩 玲'.split(' ').map(z => ({ z, g: 'f' })),
        ...'子涵 梓涵 安然 思源 子瑜 一凡 子晨 一然 嘉宁 子宁 晨熙'.split(' ').map(z => ({ z, g: 'c' })),
    ];
    // Whole names to skip: puns (杨伟 sounds like a word for impotence, 胡丽 like "fox") and very famous people.
    // v0.2.77: the Korean reading of the characters (독음: 王子涵 → 왕자함), shown under the name on the Korean screen.
    // Written in their original sound (李 리, 林 림); the first syllable of the family name and of the given name
    // follows the Korean initial rule (이, 임), the later ones keep it (子龙 자룡).
    const ZH_KO = new Map(('王=왕 李=리 张=장 刘=류 陈=진 杨=양 黄=황 赵=조 吴=오 周=주 徐=서 孙=손 马=마 朱=주 胡=호 郭=곽 何=하 林=림 高=고 罗=라 郑=정 梁=량 谢=사 宋=송 唐=당 许=허 邓=등 韩=한 冯=풍 曹=조 彭=팽 曾=증 萧=소 田=전 董=동 潘=반 袁=원 蔡=채 蒋=장 余=여 于=우 杜=두 叶=엽 程=정 魏=위 苏=소 吕=려 丁=정 任=임 卢=로 姚=요 沈=심 钟=종 姜=강 崔=최 谭=담 陆=륙 范=범 汪=왕 廖=료 石=석 金=김 韦=위 贾=가 夏=하 傅=부 方=방 邹=추 熊=웅 白=백 孟=맹 秦=진 邱=구 侯=후 江=강 尹=윤 薛=설 阎=염 段=단 雷=뢰 龙=룡 黎=려 史=사 陶=도 贺=하 毛=모 郝=학 顾=고 龚=공 邵=소 万=만 武=무 钱=전 戴=대 严=엄 欧=구 莫=막 孔=공 向=향 欧阳=구양 司马=사마 司徒=사도 上官=상관 诸葛=제갈 皇甫=황보 ' +
        '浩=호 然=연 宇=우 轩=헌 子=자 梓=재 奕=혁 辰=진 亦=역 墨=묵 航=항 豪=호 俊=준 熙=희 皓=호 博=박 文=문 明=명 思=사 远=원 志=지 强=강 晨=신 阳=양 天=천 佑=우 杰=걸 一=일 鸣=명 泽=택 睿=예 铭=명 承=승 嘉=가 飞=비 鹏=붕 哲=철 家=가 逸=일 宏=굉 伟=위 磊=뢰 涛=도 斌=빈 诺=낙 依=의 欣=흔 怡=이 涵=함 语=어 桐=동 妍=연 可=가 汐=석 雨=우 梦=몽 瑶=요 诗=시 萱=훤 若=약 紫=자 佳=가 静=정 琪=기 雅=아 晓=효 雪=설 婉=완 婷=정 心=심 曦=희 安=안 洁=결 慧=혜 敏=민 美=미 琳=림 悦=열 彤=동 嫣=언 芷=지 丽=려 娜=나 芳=방 颖=영 馨=형 源=원 瑜=유 凡=범 锦=금 程=정 鑫=흠 沐=목 宸=신 骞=건 煜=욱 城=성 东=동 乐=락 景=경 行=행 弘=홍 毅=의 修=수 立=립 诚=성 昊=호 凯=개 帆=범 健=건 君=군 致=치 扬=양 正=정 树=수 星=성 勇=용 超=초 晴=청 清=청 雯=문 菲=비 艺=예 舒=서 溪=계 婧=정 云=운 秋=추 倩=천 玲=령 宁=녕').split(' ').map(x => x.split('=')));
    // Korean initial rule on one syllable: 리 → 이, 려 → 여, 라 → 나, 녀 → 여.
    function koDueum(syl) {
        const c = syl.charCodeAt(0) - 0xAC00;
        if (c < 0 || c > 11171) return syl;
        const l = Math.floor(c / 588), v = Math.floor((c % 588) / 28), t = c % 28;
        const front = [2, 3, 6, 7, 12, 17, 20].includes(v);
        if (l === 5) return String.fromCharCode(0xAC00 + ((front ? 11 : 2) * 21 + v) * 28 + t) + syl.slice(1);
        if (l === 2 && [6, 7, 12, 17, 20].includes(v)) return String.fromCharCode(0xAC00 + (11 * 21 + v) * 28 + t) + syl.slice(1);
        return syl;
    }
    // A word's reading: the first syllable with the initial rule, the rest as they are.
    function zhKoWord(chars) {
        const list = chars.map(c => ZH_KO.get(c));
        if (!list.length || list.some(x => !x)) return '';
        return koDueum(list[0]) + list.slice(1).join('');
    }
    const ZH_NOT = new Set('杨伟 胡丽 范伟 李娜 刘涛 杨颖 朱婷 李嘉诚 张一鸣 王俊凯 吴磊 张杰 林俊杰 邓超 谢娜'.split(' '));
    // v0.2.114: Traditional characters (Taiwan forms) for Chinese names, titles and places. Names are still drawn
    // in simplified characters (same seed, same name, same checks); a result drawn with Traditional on carries
    // kor.trad and its characters change only where they are shown, copied or kept. Characters that a name or a
    // family name keeps as they are in Traditional (余 于 范 岳 杰 采 松 谷 里 面 游 秘 沈 胡 姜 蒙 斗) aren't in the table.
    const ZH_TRAD = new Map('万萬 东東 严嚴 丽麗 为為 乐樂 乔喬 书書 云雲 仑崙 伟偉 体體 侠俠 儿兒 兰蘭 关關 兴興 军軍 冯馮 冲沖 凤鳳 凯凱 刘劉 刹剎 剑劍 动動 华華 卢盧 卧臥 卫衛 厉厲 县縣 双雙 台臺 叶葉 吕呂 吴吳 听聽 啸嘯 园園 坞塢 处處 夺奪 婵嬋 孙孫 学學 宁寧 宝寶 宾賓 尘塵 屿嶼 岗崗 岚嵐 岛島 岭嶺 峥崢 师師 广廣 庄莊 庙廟 废廢 开開 张張 强強 归歸 当當 彦彥 怀懷 怜憐 恒恆 悦悅 惊驚 扬揚 揽攬 摇搖 断斷 无無 时時 晓曉 晖暉 机機 杨楊 极極 枫楓 树樹 栖棲 桥橋 梦夢 楼樓 欢歡 欧歐 残殘 沧滄 泽澤 洁潔 浅淺 涛濤 润潤 渊淵 温溫 湾灣 滨濱 澜瀾 灵靈 烟煙 点點 独獨 环環 琼瓊 瑶瑤 画畫 盘盤 砚硯 筝箏 红紅 纯純 纱紗 练練 终終 绛絳 绝絕 绯緋 缈緲 缥縹 罗羅 羡羨 艺藝 芦蘆 苍蒼 苏蘇 荣榮 莱萊 莲蓮 莹瑩 莺鶯 营營 萧蕭 萝蘿 蒋蔣 蓝藍 虚虛 见見 观觀 觅覓 许許 设設 试試 诗詩 诚誠 语語 诸諸 诺諾 谊誼 谢謝 谦謙 谨謹 谭譚 贞貞 贤賢 败敗 贺賀 贾賈 赵趙 轩軒 辉輝 辕轅 过過 远遠 迹跡 遗遺 遥遙 邓鄧 邹鄒 郑鄭 钟鍾 钩鉤 钱錢 铁鐵 铭銘 银銀 锋鋒 锦錦 镇鎮 镜鏡 长長 门門 问問 闻聞 阁閣 阎閻 阑闌 阙闕 阳陽 陆陸 陈陳 隐隱 雳靂 霁霽 静靜 韦韋 韩韓 韵韻 顶頂 顾顧 颖穎 颜顏 风風 飘飄 飞飛 马馬 驼駝 骁驍 骞騫 鸢鳶 鸣鳴 鸾鸞 鸿鴻 鹏鵬 鹤鶴 鹫鷲 鹰鷹 黄黃 龙龍 龚龔 宫宮'.split(' ').map(p => [p[0], p[1]]));
    const ZH_TRAD_WORDS = [['昆仑', '崑崙']];
    const ZH_SIMP = new Map([...[...ZH_TRAD].map(([a, b]) => [b, a]), ['崑', '昆']]);
    const zhTrad = s => [...ZH_TRAD_WORDS.reduce((a, [x, y]) => a.split(x).join(y), String(s ?? ''))].map(c => ZH_TRAD.get(c) || c).join('');
    const zhSimp = s => [...String(s ?? '')].map(c => ZH_SIMP.get(c) || c).join('');
    const ZH_SCRIPTS = ['simp', 'trad'];
    const zhScript = (form = {}) => (form && form.zhScript === 'trad' ? 'trad' : 'simp');
    // The characters of a result as shown: Traditional if it was drawn with Traditional on.
    const zhShown = (r, s) => (r && r.kor && r.kor.trad && s ? zhTrad(s) : s);
    // Pinyin (no tones) → Hangul, by the Korean rules for writing Chinese (외래어 표기법): 왕, 쯔한, 샤오, 위안.
    const ZH_INITIALS = { b: 7, p: 17, m: 6, f: 17, d: 3, t: 16, n: 2, l: 5, g: 0, k: 15, h: 18, j: 12, q: 14, x: 9, zh: 12, ch: 14, sh: 9, r: 5, z: 13, c: 14, s: 10 };
    // Final → [vowel index, last consonant index, Hangul syllables after it]. Vowels: ㅏ0 ㅐ1 ㅑ2 ㅓ4 ㅔ5 ㅕ6 ㅖ7 ㅗ8 ㅘ9 ㅛ12 ㅜ13 ㅝ14 ㅞ15 ㅟ16 ㅠ17 ㅡ18 ㅣ20; last: ㄴ4 ㄹ8 ㅇ21.
    const ZH_FINALS = {
        a: [0, 0, ''], o: [8, 0, ''], e: [4, 0, ''], ai: [0, 0, '이'], ei: [5, 0, '이'], ao: [0, 0, '오'], ou: [4, 0, '우'],
        an: [0, 4, ''], en: [4, 4, ''], ang: [0, 21, ''], eng: [4, 21, ''], ong: [13, 21, ''], er: [4, 8, ''],
        i: [20, 0, ''], ia: [2, 0, ''], ie: [7, 0, ''], iao: [2, 0, '오'], iu: [17, 0, ''], ian: [7, 4, ''], in: [20, 4, ''],
        iang: [2, 21, ''], ing: [20, 21, ''], iong: [17, 21, ''],
        u: [13, 0, ''], ua: [9, 0, ''], uo: [14, 0, ''], uai: [9, 0, '이'], ui: [13, 0, '이'], uan: [9, 4, ''], un: [13, 4, ''], uang: [9, 21, ''],
        'ü': [16, 0, ''], 'üe': [15, 0, ''], 'üan': [16, 0, '안'], 'ün': [16, 4, ''],
    };
    // A bare y- or w- syllable: its final (wen, weng and wei are 원, 웡, 웨이).
    const ZH_ZERO = { yi: 'i', ya: 'ia', ye: 'ie', yao: 'iao', you: 'iu', yan: 'ian', yin: 'in', yang: 'iang', ying: 'ing', yong: 'iong',
        yu: 'ü', yue: 'üe', yuan: 'üan', yun: 'ün', wu: 'u', wa: 'ua', wo: 'uo', wai: 'uai', wan: 'uan', wang: 'uang' };
    const ZH_ZERO_SPECIAL = { wei: '웨이', wen: '원', weng: '웡', er: '얼' };
    const zhSyl = (l, v, t = 0) => String.fromCharCode(0xAC00 + (l * 21 + v) * 28 + t);
    function zhHangulSyllable(py) {
        const s = String(py).toLowerCase().replace(/v/g, 'ü');
        if (ZH_ZERO_SPECIAL[s]) return ZH_ZERO_SPECIAL[s];
        let init = '', fin = s;
        if (ZH_ZERO[s]) fin = ZH_ZERO[s];
        else {
            const m = /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])?(.*)$/.exec(s);
            init = m[1] || ''; fin = m[2];
            // u after j q x is ü; i after zh ch sh r z c s is ㅡ.
            if (/^[jqx]$/.test(init) && fin[0] === 'u') fin = 'ü' + fin.slice(1);
            if (/^(zh|ch|sh|r|z|c|s)$/.test(init) && fin === 'i') return zhSyl(ZH_INITIALS[init], 18);
            if (fin === 'o' && /^[bpmf]$/.test(init)) fin = 'o'; // bo 보
        }
        const f = ZH_FINALS[fin];
        if (!f) return '';
        let [v, t, rest] = f;
        const l = init ? ZH_INITIALS[init] : 11;
        // ㅈ and ㅊ swallow the y-glide: jia 자, jie 제, jiu 주, jian 젠 (ㅅ keeps it: 샤, 셰, 슈, 셴).
        if (l === 12 || l === 13 || l === 14) v = { 2: 0, 6: 4, 7: 5, 17: 13, 12: 8 }[v] ?? v;
        return zhSyl(l, v, t) + rest;
    }
    const zhPlain = p => String(p).normalize('NFD').replace(/[̀́̌̄]/g, '').normalize('NFC');
    const zhCap = s => s.charAt(0).toUpperCase() + s.slice(1);
    // Syllables joined into one word, with an apostrophe before a, o or e (Xi'an).
    const zhJoin = list => list.map((p, i) => (i && /^[aoeāáǎàōóǒòēéěè]/.test(p) ? "'" + p : p)).join('');
    function zhFamily(rnd = Math.random, want = '', ratio = 'mid') {
        want = String(want || '').trim().toLowerCase();
        if (want) {
            const f = ZH_FAMILY.find(x => x.z === zhSimp(want) || zhPlain(x.p.replace(/ /g, '')) === want.replace(/[\s']/g, '') || x.p.split(' ').map(p => zhHangulSyllable(zhPlain(p))).join('') === want);
            if (f) return { ...f, fixed: true };
        }
        if (ratio === 'even') return pick(ZH_FAMILY, rnd);
        const w = ZH_FAMILY.map(f => (ratio === 'real' ? f.n : Math.sqrt(f.n)));
        let x = rnd() * w.reduce((a, b) => a + b, 0);
        for (let i = 0; i < ZH_FAMILY.length; i++) { x -= w[i]; if (x < 0) return ZH_FAMILY[i]; }
        return ZH_FAMILY[ZH_FAMILY.length - 1];
    }
    function zhFamRatio(form = {}) {
        return KO_FAM_RATIOS.includes(form.zhFamRatio) ? form.zhFamRatio : 'mid';
    }
    // A given name of the gender; not starting with the family name's sound (林琳, 于雨), not a skipped whole name.
    function zhGiven(g, rnd = Math.random, fam = null) {
        // One-character names are fewer among people named now: about one in ten (decided once, outside the tries).
        const one = rnd() < 0.1;
        const list = ZH_NAMES.filter(n => (n.g === 'c' || n.g === g) && (n.z.length === 1) === one);
        let n;
        for (let i = 0; i < 40; i++) {
            n = pick(list, rnd);
            const chars = [...n.z].map(c => ZH_CHARS.get(c));
            if (fam && zhPlain(fam.p.split(' ').pop()) === zhPlain(chars[0].p)) continue;
            if (fam && (ZH_NOT.has(fam.z + n.z) || [...fam.z].some(c => n.z.includes(c)))) continue;
            return chars;
        }
        return [...n.z].map(c => ZH_CHARS.get(c));
    }
    function zhFinish(fam, given, g, ko, era = 'now') {
        const tone = list => zhCap(zhJoin(list));
        const famP = fam ? fam.p.split(' ') : [];
        const givenZ = given.map(c => c.t).join('');
        const givenT = tone(given.map(c => c.p));
        const givenR = zhPlain(givenT);
        const givenH = given.map(c => zhHangulSyllable(zhPlain(c.p))).join('');
        const dokGiven = zhKoWord(given.map(c => c.t));
        // v0.2.79: a one-character wuxia name counts its character twice instead of sharing '·' (four in ten are one character).
        const kor = { zh: true, givenH, givenZ, givenR, stem: given.length === 1 ? (isWx(era) ? givenZ + givenZ : givenZ + '·') : givenZ, hangul: givenH, hanja: givenZ, roman: givenR, tone: givenT, chars: given.map(c => c.t), ...(dokGiven ? { dok: dokGiven } : {}) };
        const pieces = [];
        if (fam) {
            const famT = tone(famP), famR = zhPlain(famT), famH = famP.map(p => zhHangulSyllable(zhPlain(p))).join('');
            Object.assign(kor, { famH, famZ: fam.z, famR, hangul: famH + givenH, hanja: fam.z + givenZ, roman: `${famR} ${givenR}`, tone: `${famT} ${givenT}` });
            const dokFam = ZH_KO.has(fam.z) ? koDueum(ZH_KO.get(fam.z)) : '';
            if (dokFam && dokGiven) kor.dok = dokFam + dokGiven; else delete kor.dok;
            pieces.push({ role: 'family', text: ko ? famH : famR, frags: [{ t: fam.z, rd: famT.toLowerCase(), en: 'family name', ko: '성씨' }], ...(fam.fixed ? { fixed: true } : {}) });
        }
        pieces.push({ role: 'given', text: ko ? givenH : givenR, frags: given.map(c => ({ t: c.t, rd: c.p, en: c.en, ko: c.ko })) });
        // v0.2.79: wuxia names are read the Korean way on the Korean screen (영호충), as Korean wuxia books write them.
        if (isWx(era)) {
            kor.era = era;
            pieces[pieces.length - 1].branch = era;
            const { f, g: dg } = wxDok(fam, given);
            if (kor.dok) kor.dok = (fam ? f : '') + dg;
            if (ko && kor.dok) {
                if (fam) pieces[0].text = f;
                pieces[pieces.length - 1].text = dg;
                return { name: kor.dok, kor, pieces, root: 'chinese', cache: true, kind: 'common', gender: g };
            }
        }
        return { name: ko ? kor.hangul : kor.roman, kor, pieces, root: 'chinese', cache: true, kind: 'common', gender: g };
    }
    function chineseOne(form, rnd = Math.random) {
        const g = genderOf(form, rnd);
        const parts = Array.isArray(form.parts) ? form.parts : ['given'];
        // v0.2.79: the wuxia era has its own family names and characters; today's names are as before.
        const era = zhEra(form), wx = isWx(era);
        if (wx && zhTitleOnly(form)) { const t = titleOnlyOne(era, g, rnd); if (t) return t; }
        const fam = parts.includes('family') ? (wx ? wxFamily(rnd, form.fixedFamily) : zhFamily(rnd, form.fixedFamily, zhFamRatio(form))) : null;
        const n = wx ? zhFinish(fam, wxGiven(g, rnd, fam, era), g, detectLang() === 'ko', era) : zhFinish(fam, zhGiven(g, rnd, fam), g, detectLang() === 'ko');
        // v0.2.86: an epithet / Dao name, drawn after the name.
        if (wx && zhTitleOn(form)) { const t = wxTitle(era, g, rnd, (fam ? fam.z : '') + (n.kor.chars || []).join('')); if (t) n.title = t; }
        if (n.pieces.length === 1) { n.frags = n.pieces[0].frags; if (n.pieces[0].branch) n.branch = n.pieces[0].branch; delete n.pieces; }
        return n;
    }
    // 🔄 on one part: a new family name (by the ratio) or a new given name of the same gender.
    function chinesePiece(src, p, g, banned, rnd, form) {
        const ko = !/^[A-Za-z]/.test(src.name);
        // v0.2.79: a wuxia name keeps to wuxia family names and characters.
        if (isWx(src.kor.era)) {
            const famNow = src.kor.famZ ? ZH_WX_FAMILY.find(x => x.z === src.kor.famZ) || ZH_FAMILY.find(x => x.z === src.kor.famZ) : null;
            const givenNow = (src.kor.chars || []).map(t => ZH_WX_CHARS.get(t) || ZH_CHARS.get(t)).filter(Boolean);
            for (let i = 0; i < 40; i++) {
                const fam = p.role === 'family' ? wxFamily(rnd) : famNow;
                const given = p.role === 'given' ? wxGiven(g, rnd, famNow, src.kor.era) : givenNow;
                if (!fam || !given.length) return null;
                if (wxBad(fam, given)) continue;
                const n = zhFinish(fam, given, g, ko, src.kor.era);
                const next = n.pieces.find(q => q.role === p.role);
                if (banned.has(next.text.toLowerCase())) continue;
                return { piece: next, kor: src.kor.trad ? { ...n.kor, trad: true } : n.kor, name: n.name };
            }
            return null;
        }
        const famNow = src.kor.famZ ? ZH_FAMILY.find(x => x.z === src.kor.famZ) : null;
        const givenNow = (src.kor.chars || []).map(t => ZH_CHARS.get(t)).filter(Boolean);
        for (let i = 0; i < 40; i++) {
            const fam = p.role === 'family' ? zhFamily(rnd, '', zhFamRatio(form)) : famNow;
            const given = p.role === 'given' ? zhGiven(g, rnd, famNow) : givenNow;
            if (!fam || !given.length) return null;
            if (zhPlain(fam.p.split(' ').pop()) === zhPlain(given[0].p) || ZH_NOT.has(fam.z + given.map(c => c.t).join('')) || given.some(c => fam.z.includes(c.t))) continue;
            const n = zhFinish(fam, given, g, ko);
            const next = n.pieces.find(q => q.role === p.role);
            if (banned.has(next.text.toLowerCase())) continue;
            return { piece: next, kor: src.kor.trad ? { ...n.kor, trad: true } : n.kor, name: n.name };
        }
        return null;
    }
    // ---------- v0.2.109: Japanese (Archive only) ----------
    // A Japanese name: a common family name and a given name taken whole from names given now, each with its one
    // reading (the same characters are read many ways, so the reading is stored, never guessed). Shown family first:
    // the Korean screen writes the sound in Hangul the Korean way (the common spelling: 타나카 하루토, 마츠모토, 치바; long vowels not written),
    // the English screen in Hepburn without long marks (Tanaka Haruto); the characters and the kana sit underneath.
    // Results use the same `kor` shape as Korean and Chinese (with jp: true).
    // Family names: "characters=kana=people (thousands)=English meaning=Korean meaning". The first twenty counts are
    // from 名字由来net (2026); the rest go down by rank and are estimates.
    const JP_FAMILY = [
        '佐藤=さとう=1798=help + wisteria=돕다 + 등나무', '鈴木=すずき=1745=bell + tree=방울 + 나무', '高橋=たかはし=1361=high bridge=높은 다리',
        '田中=たなか=1293=in the rice field=논 가운데', '伊藤=いとう=1037=Ise + wisteria=이세 + 등나무', '渡辺=わたなべ=1028=by the ferry=나루 근처',
        '山本=やまもと=1013=foot of the mountain=산기슭', '中村=なかむら=1011=middle village=가운데 마을', '小林=こばやし=996=small wood=작은 숲',
        '加藤=かとう=861=Kaga + wisteria=가가 + 등나무', '吉田=よしだ=801=good field=좋은 밭', '山田=やまだ=787=mountain field=산 밭',
        '佐々木=ささき=644=little trees=작은 나무들', '山口=やまぐち=622=mouth of the mountain=산 어귀', '松本=まつもと=606=foot of the pine=소나무 밑',
        '井上=いのうえ=595=above the well=우물 위', '木村=きむら=556=tree village=나무 마을', '林=はやし=528=wood=수풀',
        '斎藤=さいとう=524=purify + wisteria=재계 + 등나무', '清水=しみず=516=clear water=맑은 물', '山崎=やまざき=480=mountain cape=산 곶',
        '森=もり=465=forest=숲', '池田=いけだ=440=pond field=못 밭', '橋本=はしもと=438=foot of the bridge=다리 밑',
        '阿部=あべ=437=old clan name=옛 씨족 이름', '石川=いしかわ=410=stony river=돌 강', '山下=やました=405=below the mountain=산 아래',
        '中島=なかじま=380=middle island=가운데 섬', '石井=いしい=370=stone well=돌 우물', '小川=おがわ=365=small river=작은 강',
        '前田=まえだ=360=front field=앞 밭', '岡田=おかだ=355=hill field=언덕 밭', '長谷川=はせがわ=350=long valley river=긴 골짜기 강',
        '藤田=ふじた=348=wisteria field=등나무 밭', '後藤=ごとう=345=later + wisteria=뒤 + 등나무', '近藤=こんどう=340=Omi + wisteria=오미 + 등나무',
        '村上=むらかみ=335=upper village=윗마을', '遠藤=えんどう=325=Totomi + wisteria=도토미 + 등나무', '青木=あおき=320=green tree=푸른 나무',
        '坂本=さかもと=315=foot of the slope=비탈 밑', '福田=ふくだ=305=lucky field=복 밭', '太田=おおた=300=big field=큰 밭',
        '西村=にしむら=298=west village=서쪽 마을', '藤井=ふじい=296=wisteria well=등나무 우물', '金子=かねこ=290=gold + child=금 + 아이',
        '岡本=おかもと=290=foot of the hill=언덕 밑', '藤原=ふじわら=288=wisteria plain=등나무 들', '中野=なかの=285=middle field=가운데 들',
        '三浦=みうら=282=three bays=세 포구', '原田=はらだ=280=plain + field=들 + 밭', '中川=なかがわ=280=middle river=가운데 강',
        '松田=まつだ=278=pine field=소나무 밭', '竹内=たけうち=277=in the bamboo=대숲 안', '小野=おの=269=small field=작은 들',
        '田村=たむら=269=field village=밭 마을', '中山=なかやま=260=middle mountain=가운데 산', '和田=わだ=255=harmony + field=어울림 + 밭',
        '石田=いしだ=254=stony field=돌밭', '森田=もりた=251=forest field=숲 밭', '上田=うえだ=236=upper field=윗밭',
        '原=はら=236=plain=들판', '内田=うちだ=236=inner field=안쪽 밭', '柴田=しばた=233=brushwood field=섶 밭',
        '酒井=さかい=230=sake + well=술 + 우물', '宮崎=みやざき=228=shrine cape=신사 곶', '横山=よこやま=226=side mountain=옆 산',
        '高木=たかぎ=224=tall tree=큰 나무', '安藤=あんどう=222=peace + wisteria=편안 + 등나무', '宮本=みやもと=218=by the shrine=신사 밑',
        '大野=おおの=213=big field=큰 들', '小島=こじま=210=small island=작은 섬', '谷口=たにぐち=208=mouth of the valley=골짜기 어귀',
        '今井=いまい=206=now + well=지금 + 우물', '工藤=くどう=205=craft + wisteria=장인 + 등나무', '高田=たかだ=204=high field=높은 밭',
        '増田=ますだ=202=growing field=느는 밭', '丸山=まるやま=200=round mountain=둥근 산', '杉山=すぎやま=198=cedar mountain=삼나무 산',
        '村田=むらた=198=village field=마을 밭', '大塚=おおつか=196=big mound=큰 둔덕', '新井=あらい=195=new well=새 우물',
        '小山=こやま=193=small mountain=작은 산', '平野=ひらの=192=flat field=평평한 들', '藤本=ふじもと=191=foot of the wisteria=등나무 밑',
        '上野=うえの=189=upper field=윗들', '野口=のぐち=188=edge of the field=들 어귀', '武田=たけだ=187=warrior field=무사 밭',
        '松井=まつい=186=pine well=소나무 우물', '千葉=ちば=185=thousand leaves=천 개의 잎', '岩崎=いわさき=184=rocky cape=바위 곶',
        '菅原=すがわら=183=sedge plain=사초 들', '木下=きのした=182=under the tree=나무 아래', '久保=くぼ=181=hollow=움푹한 땅',
        '佐野=さの=180=help + field=돕다 + 들', '野村=のむら=179=field village=들 마을', '松尾=まつお=178=pine ridge=소나무 등성이',
        '菊地=きくち=177=chrysanthemum land=국화 땅', '杉本=すぎもと=174=foot of the cedar=삼나무 밑', '市川=いちかわ=172=market river=장터 강',
        '古川=ふるかわ=170=old river=옛 강', '水野=みずの=168=water field=물 들', '桜井=さくらい=166=cherry well=벚나무 우물',
        '西田=にしだ=165=west field=서쪽 밭', '北村=きたむら=160=north village=북쪽 마을',
    ].map(s => { const [z, k, n, en, ko] = s.split('='); return { z, k, n: Number(n), en, ko }; });
    // Given names in use now (from the newborn name lists of recent years and common names of young people), each
    // with the one reading it goes by: "characters=kana=English meaning=Korean meaning". A few are written in kana only.
    // Names whose reading is far from their characters (kirakira names) are left out.
    const jpRows = (g, text) => text.trim().split(/\s*\n\s*/).map(s => { const [z, k, en, ko] = s.split('='); return { z, k, g, en, ko }; });
    const JP_NAMES = [
        ...jpRows('m', `湊=みなと=harbor=항구
            碧=あお=blue-green=푸른 옥빛
            蓮=れん=lotus=연꽃
            陽翔=はると=sun + soar=해 + 날다
            蒼=そう=blue=푸름
            樹=いつき=tree=나무
            大和=やまと=great harmony=큰 어울림
            悠真=ゆうま=calm + true=느긋함 + 참
            暖=だん=warmth=따뜻함
            律=りつ=law, rhythm=법·가락
            朝陽=あさひ=morning sun=아침 해
            伊織=いおり=that + weave=저 + 짜다
            結翔=ゆいと=tie + soar=맺다 + 날다
            颯=はやて=gale=거센 바람
            凪=なぎ=calm sea=잔잔한 바다
            新=あらた=new=새로움
            空=そら=sky=하늘
            悠人=ゆうと=calm + person=느긋함 + 사람
            奏太=そうた=play music + big=연주 + 큼
            大翔=ひろと=big + soar=큼 + 날다
            陽太=ようた=sun + big=해 + 큼
            蒼真=そうま=blue + true=푸름 + 참
            晴=はる=clear sky=갠 하늘
            瑛太=えいた=crystal + big=수정 + 큼
            陸=りく=land=뭍
            海斗=かいと=sea + Big Dipper=바다 + 북두
            悠=ゆう=calm, far=느긋함
            光=ひかる=light=빛
            翔=しょう=soar=날다
            健太=けんた=healthy + big=튼튼함 + 큼
            拓海=たくみ=open up + sea=개척 + 바다
            蒼介=そうすけ=blue + help=푸름 + 돕다
            大輝=だいき=big + shine=큼 + 빛남
            悠希=ゆうき=calm + hope=느긋함 + 바람
            春樹=はるき=spring + tree=봄 + 나무
            一輝=かずき=one + shine=하나 + 빛남
            直人=なおと=honest + person=곧음 + 사람
            翔太=しょうた=soar + big=날다 + 큼
            健=けん=healthy=튼튼함
            誠=まこと=sincerity=정성
            琉生=るい=lapis + life=유리 + 삶
            理人=りひと=reason + person=이치 + 사람
            朔=さく=new moon=초하루
            善=ぜん=goodness=착함
            岳=がく=high peak=큰 산
            航=わたる=voyage=항해
            遼=りょう=far away=아득함
            冬馬=とうま=winter + horse=겨울 + 말
            柊=しゅう=holly=호랑가시나무
            和真=かずま=harmony + true=어울림 + 참
            大雅=たいが=big + elegant=큼 + 우아함
            虎太郎=こたろう=tiger + big + son=범 + 큼 + 사내
            陽大=はるた=sun + big=해 + 큼
            玲央=れお=jade sound + center=옥 소리 + 가운데
            碧斗=あおと=blue-green + Big Dipper=푸른 옥빛 + 북두
            隼人=はやと=falcon + person=매 + 사람
            大地=だいち=great earth=큰 땅
            龍之介=りゅうのすけ=dragon + help=용 + 돕다
            陽介=ようすけ=sun + help=해 + 돕다
            啓太=けいた=open + big=열다 + 큼
            悠生=ゆうせい=calm + life=느긋함 + 삶
            晃=あきら=bright=밝음
            伊吹=いぶき=breath=숨결
            慶=けい=joy=경사
            光希=こうき=light + hope=빛 + 바람
            航太=こうた=voyage + big=항해 + 큼
            蓮斗=れんと=lotus + Big Dipper=연꽃 + 북두
            健人=けんと=healthy + person=튼튼함 + 사람
            悠雅=ゆうが=calm + elegant=느긋함 + 우아함
            奏斗=かなと=play music + Big Dipper=연주 + 북두
            雄大=ゆうだい=grand=웅대함
            敦=あつし=earnest=도타움
            翼=つばさ=wing=날개
            誠也=せいや=sincerity + also=정성 + 또한
            拓真=たくま=open up + true=개척 + 참
            櫂=かい=oar=노
            悠也=ゆうや=calm + also=느긋함 + 또한
            慎=しん=prudence=삼감
            歩=あゆむ=walk=걷다
            直樹=なおき=honest + tree=곧음 + 나무
            裕太=ゆうた=plenty + big=넉넉함 + 큼
            亮太=りょうた=bright + big=밝음 + 큼
            智也=ともや=wisdom + also=슬기 + 또한
            翔真=しょうま=soar + true=날다 + 참
            晴臣=はるおみ=clear + retainer=갬 + 신하`),
        ...jpRows('f', `翠=すい=kingfisher green=물총새 초록
            陽葵=ひまり=sun + hollyhock=해 + 접시꽃
            紬=つむぎ=pongee silk=명주
            凛=りん=dignified=늠름함
            詩=うた=poem=시
            澪=みお=waterway=물길
            結菜=ゆいな=tie + greens=맺다 + 나물
            杏=あん=apricot=살구
            芽依=めい=sprout + rely=싹 + 기대다
            結愛=ゆあ=tie + love=맺다 + 사랑
            陽菜=ひな=sun + greens=해 + 나물
            さくら=さくら=cherry blossom=벚꽃
            花=はな=flower=꽃
            咲良=さら=bloom + good=피다 + 좋음
            莉子=りこ=jasmine + child=말리꽃 + 아이
            美月=みつき=beautiful + moon=아름다움 + 달
            結衣=ゆい=tie + robe=맺다 + 옷
            心春=こはる=heart + spring=마음 + 봄
            琴=こと=koto harp=거문고
            蘭=らん=orchid=난초
            茉白=ましろ=jasmine + white=말리꽃 + 흼
            栞=しおり=bookmark=책갈피
            菫=すみれ=violet=제비꽃
            彩葉=いろは=color + leaf=빛깔 + 잎
            美咲=みさき=beautiful + bloom=아름다움 + 피다
            愛=あい=love=사랑
            柚葉=ゆずは=yuzu + leaf=유자 + 잎
            朱莉=あかり=vermilion + jasmine=붉은빛 + 말리꽃
            恵茉=えま=blessing + jasmine=은혜 + 말리꽃
            花音=かのん=flower + sound=꽃 + 소리
            心=こころ=heart=마음
            七海=ななみ=seven seas=일곱 바다
            彩=あや=color=빛깔
            優奈=ゆうな=gentle + crab apple=상냥함 + 능금
            奈々=なな=crab apple=능금
            ひかり=ひかり=light=빛
            すず=すず=bell=방울
            ひより=ひより=fair weather=맑은 날
            めぐみ=めぐみ=blessing=은혜
            なずな=なずな=shepherd's purse=냉이
            ほのか=ほのか=faint glow=은은함
            里奈=りな=village + crab apple=마을 + 능금
            美羽=みう=beautiful + feather=아름다움 + 깃
            彩花=あやか=color + flower=빛깔 + 꽃
            晴香=はるか=clear + fragrance=갬 + 향기
            菜々子=ななこ=greens + child=나물 + 아이
            千夏=ちなつ=thousand + summer=천 + 여름
            紗希=さき=silk + hope=비단 + 바람
            真由=まゆ=true + reason=참 + 까닭
            愛莉=あいり=love + jasmine=사랑 + 말리꽃
            優花=ゆうか=gentle + flower=상냥함 + 꽃
            夏帆=かほ=summer + sail=여름 + 돛
            日菜子=ひなこ=sun + greens + child=해 + 나물 + 아이
            楓花=ふうか=maple + flower=단풍 + 꽃
            一花=いちか=one + flower=하나 + 꽃
            円香=まどか=round + fragrance=둥긂 + 향기
            美琴=みこと=beautiful + koto harp=아름다움 + 거문고
            桃子=ももこ=peach + child=복숭아 + 아이
            涼葉=すずは=cool + leaf=시원함 + 잎
            彩乃=あやの=color + of=빛깔 + 어조사
            菜月=なつき=greens + moon=나물 + 달
            明日香=あすか=tomorrow + fragrance=내일 + 향기
            雫=しずく=waterdrop=물방울
            天音=あまね=heaven + sound=하늘 + 소리
            希=のぞみ=hope=바람
            萌=もえ=sprouting=싹틈
            舞=まい=dance=춤
            葉月=はづき=leaf + moon=잎 + 달
            小雪=こゆき=light snow=잔눈
            美優=みゆ=beautiful + gentle=아름다움 + 상냥함
            柚希=ゆずき=yuzu + hope=유자 + 바람
            和奏=わかな=harmony + play music=어울림 + 연주
            文香=ふみか=letters + fragrance=글 + 향기
            杏奈=あんな=apricot + crab apple=살구 + 능금
            瑞穂=みずほ=fresh ears of rice=싱그러운 이삭
            絵里=えり=picture + village=그림 + 마을
            玲奈=れな=jade sound + crab apple=옥 소리 + 능금
            香澄=かすみ=fragrance + clear=향기 + 맑음
            志保=しほ=will + keep=뜻 + 지키다
            千晴=ちはる=thousand + clear=천 + 갬
            美紀=みき=beautiful + record=아름다움 + 기록
            夢=ゆめ=dream=꿈
            奏=かなで=play music=연주`),
        ...jpRows('c', `陽向=ひなた=toward the sun=볕을 향함
            葵=あおい=hollyhock=접시꽃
            楓=かえで=maple=단풍나무
            怜=れい=wise=영리함
            理央=りお=reason + center=이치 + 가운데
            瑞樹=みずき=auspicious + tree=상서로움 + 나무
            司=つかさ=govern=맡다
            悠月=ゆづき=calm + moon=느긋함 + 달`),
    ];
    // Whole names to skip: well-known people and characters (family name + given name, no space).
    const JP_NOT = new Set(('佐藤健 佐々木希 伊藤蘭 中島健人 山本美月 清水翔太 遠藤航 村上春樹 宮崎葵 松田翔太 石川遼 田中碧 千葉雄大 中野一花 藤原拓海 佐藤和真 渡辺翔太 ' +
        '鈴木大地 今井翼 杉山愛 高橋愛 石田ひかり 大塚愛 水野美紀 桜井翔 杉本彩 太田光 金子大地 ' +
        // v0.2.112: more well-known people the lists can make (a game producer, actors, idols).
        '吉田直樹 松井玲奈 中村蒼 橋本愛 田中樹 小島健 山本彩 原田葵 松田里奈 清水理央 山下美月 遠藤さくら 小川彩 佐藤楓').split(' '));
    // Kana → Hepburn: a table of one kana each; small ゃゅょ join the kana before; っ doubles the next consonant.
    const JP_KANA = new Map(('あ=a い=i う=u え=e お=o か=ka き=ki く=ku け=ke こ=ko さ=sa し=shi す=su せ=se そ=so た=ta ち=chi つ=tsu て=te と=to ' +
        'な=na に=ni ぬ=nu ね=ne の=no は=ha ひ=hi ふ=fu へ=he ほ=ho ま=ma み=mi む=mu め=me も=mo や=ya ゆ=yu よ=yo ら=ra り=ri る=ru れ=re ろ=ro ' +
        'わ=wa を=o ん=n が=ga ぎ=gi ぐ=gu げ=ge ご=go ざ=za じ=ji ず=zu ぜ=ze ぞ=zo だ=da ぢ=ji づ=zu で=de ど=do ば=ba び=bi ぶ=bu べ=be ぼ=bo ' +
        'ぱ=pa ぴ=pi ぷ=pu ぺ=pe ぽ=po').split(' ').map(x => x.split('=')));
    // Where a long-vowel rule would be wrong (井上 is i-no-ue, not a long o).
    const JP_ROMAJI_FIX = { 'いのうえ': 'inoue' };
    // long = true keeps the long vowels as written (ゆうき yuuki) — only for the Hangul of given names (v0.2.112: 유우키,
    // 소우타); Hepburn on screen and family names stay without them (Yuki, 사토).
    function jpRomaji(kana, long = false) {
        const k = String(kana);
        if (JP_ROMAJI_FIX[k]) return JP_ROMAJI_FIX[k];
        const morae = [];
        for (let i = 0; i < k.length; i++) {
            const c = k[i], small = { 'ゃ': 'a', 'ゅ': 'u', 'ょ': 'o' }[k[i + 1]];
            if (c === 'っ') { morae.push('Q'); continue; }
            let r = JP_KANA.get(c);
            if (r === undefined) return '';
            if (small) { r = /^(shi|chi|ji)$/.test(r) ? r.slice(0, -1) + small : r.slice(0, -1) + 'y' + small; i++; }
            morae.push(r);
        }
        let out = '';
        for (let i = 0; i < morae.length; i++) {
            const m = morae[i], last = out.slice(-1);
            // Long vowels aren't written: おう, おお → o; うう → u (さとう Sato, ゆうと Yuto, おおた Ota).
            if (!long && ((m === 'u' && /[ou]/.test(last)) || (m === 'o' && last === 'o'))) continue;
            if (m === 'Q') { const nx = morae[i + 1] || ''; out += nx.startsWith('ch') ? 't' : nx.charAt(0); continue; }
            if (m === 'n' && /^[aiueoy]/.test(morae[i + 1] || '')) { out += "n'"; continue; }
            out += m;
        }
        return out;
    }
    const jpCap = s => s.charAt(0).toUpperCase() + s.slice(1);
    // Hepburn (no long marks) → Hangul the way it is commonly written (not the official 외래어 표기법): ka, ta, chi, kya
    // are 카 타 치 캬 everywhere (타나카, 치바), tsu is 츠 (마츠모토); plain = true gives the official 다나카 at the start
    // (still accepted when a family name is typed). ん is ㄴ under the syllable before, っ is ㅅ under it (홋카이도).
    const JP_ONSETS = [['ch', [12, 14]], ['sh', 9], ['ts', 14], ['ky', [0, 15]], ['gy', 0], ['ny', 2], ['hy', 18], ['by', 7], ['py', 17], ['my', 6], ['ry', 5],
        ['k', [0, 15]], ['g', 0], ['s', 9], ['z', 12], ['j', 12], ['t', [3, 16]], ['d', 3], ['n', 2], ['h', 18], ['f', 18], ['b', 7], ['p', 17], ['m', 6], ['y', 11], ['r', 5], ['w', 11]];
    function jpHangul(romaji, plain = false) {
        const w = String(romaji).toLowerCase().replace(/'/g, '|');
        const out = [];
        const sylOf = (l, v, t = 0) => String.fromCharCode(0xAC00 + (l * 21 + v) * 28 + t);
        const addLast = t => { if (!out.length) return; const c = out[out.length - 1].charCodeAt(0) - 0xAC00; if (c % 28 === 0) out[out.length - 1] = String.fromCharCode(0xAC00 + c + t); };
        let i = 0;
        while (i < w.length) {
            const ch = w[i];
            if (ch === '|') { i++; continue; }
            if (ch === 'n' && !/[aiueoy]/.test(w[i + 1] || '')) { addLast(4); i++; continue; }
            if (!/[aiueo]/.test(ch) && (w[i + 1] === ch || (ch === 't' && w[i + 1] === 'c'))) { addLast(19); i++; continue; }
            let on = '', lead = 11;
            if (!/[aiueo]/.test(ch)) {
                const hit = JP_ONSETS.find(([s]) => w.startsWith(s, i));
                if (!hit) return '';
                on = hit[0]; lead = Array.isArray(hit[1]) ? hit[1][plain && !out.length ? 0 : 1] : hit[1];
                i += on.length;
            }
            const v = w[i];
            if (!/[aiueo]/.test(v || '')) return '';
            i++;
            const glide = /y$/.test(on) || on === 'sh' || (on === 'y');
            let vi = { a: 0, i: 20, u: 13, e: 5, o: 8 }[v];
            if (glide && v !== 'i') vi = { a: 2, u: 17, o: 12, e: 7 }[v];
            if (/^(su|zu|tsu)$/.test(on + v)) vi = 18;
            if (on === 'w' && v === 'a') vi = 9;
            out.push(sylOf(lead, vi));
        }
        return out.join('');
    }
    function jpFamRatio(form = {}) {
        return KO_FAM_RATIOS.includes(form.jpFamRatio) ? form.jpFamRatio : 'mid';
    }
    function jpFamily(rnd = Math.random, want = '', ratio = 'mid') {
        want = String(want || '').trim().toLowerCase();
        if (want) {
            const f = JP_FAMILY.find(x => x.z === want || x.k === want || jpRomaji(x.k) === want || jpHangul(jpRomaji(x.k)) === want || jpHangul(jpRomaji(x.k), true) === want);
            if (f) return { ...f, fixed: true };
        }
        if (ratio === 'even') return pick(JP_FAMILY, rnd);
        const w = JP_FAMILY.map(f => (ratio === 'real' ? f.n : Math.sqrt(f.n)));
        let x = rnd() * w.reduce((a, b) => a + b, 0);
        for (let i = 0; i < JP_FAMILY.length; i++) { x -= w[i]; if (x < 0) return JP_FAMILY[i]; }
        return JP_FAMILY[JP_FAMILY.length - 1];
    }
    // A given name of the gender; not sharing a character with the family name, not a skipped whole name.
    function jpGiven(g, rnd = Math.random, fam = null) {
        const list = JP_NAMES.filter(n => n.g === 'c' || n.g === g);
        let n;
        for (let i = 0; i < 40; i++) {
            n = pick(list, rnd);
            if (fam && (JP_NOT.has(fam.z + n.z) || [...fam.z].some(c => n.z.includes(c)))) continue;
            return n;
        }
        return n;
    }
    function jpFinish(fam, given, g, ko) {
        // v0.2.113: a name ending in -ろう keeps the familiar short end (코타로, like 이치로), not 코타로우.
        const longR = jpRomaji(given.k, true).replace(/(?<=r)ou$/, given.k.endsWith('ろう') ? 'o' : 'ou');
        const givenR = jpCap(jpRomaji(given.k)), givenH = jpHangul(longR);
        const kor = { jp: true, givenH, givenZ: given.z, givenR, stem: given.z, hangul: givenH, hanja: given.z, kana: given.k, roman: givenR, chars: [given.z] };
        const pieces = [];
        if (fam) {
            const famR = jpCap(jpRomaji(fam.k)), famH = jpHangul(famR);
            Object.assign(kor, { famH, famZ: fam.z, famR, hangul: `${famH} ${givenH}`, hanja: `${fam.z} ${given.z}`, kana: `${fam.k} ${given.k}`, roman: `${famR} ${givenR}` });
            pieces.push({ role: 'family', text: ko ? famH : famR, frags: [{ t: fam.z, rd: fam.k, en: fam.en, ko: fam.ko }], ...(fam.fixed ? { fixed: true } : {}) });
        }
        // The reading goes with the whole name (陽翔 はると); the meaning goes character by character.
        pieces.push({ role: 'given', text: ko ? givenH : givenR, frags: [{ t: given.z, rd: given.z === given.k ? '' : given.k, en: given.en, ko: given.ko }] });
        return { name: ko ? kor.hangul : kor.roman, kor, pieces, root: 'japanese', cache: true, kind: 'common', gender: g };
    }
    function japaneseOne(form, rnd = Math.random) {
        const g = genderOf(form, rnd);
        const parts = Array.isArray(form.parts) ? form.parts : ['given'];
        const fam = parts.includes('family') ? jpFamily(rnd, form.fixedFamily, jpFamRatio(form)) : null;
        const n = jpFinish(fam, jpGiven(g, rnd, fam), g, detectLang() === 'ko');
        if (n.pieces.length === 1) { n.frags = n.pieces[0].frags; delete n.pieces; }
        return n;
    }
    // 🔄 on one part: a new family name (by the ratio) or a new given name of the same gender.
    function japanesePiece(src, p, g, banned, rnd, form) {
        const ko = !/^[A-Za-z]/.test(src.name);
        const famNow = src.kor.famZ ? JP_FAMILY.find(x => x.z === src.kor.famZ) : null;
        const givenNow = JP_NAMES.find(x => x.z === src.kor.givenZ && (x.g === 'c' || x.g === g)) || JP_NAMES.find(x => x.z === src.kor.givenZ);
        for (let i = 0; i < 40; i++) {
            const fam = p.role === 'family' ? jpFamily(rnd, '', jpFamRatio(form)) : famNow;
            const given = p.role === 'given' ? jpGiven(g, rnd, famNow) : givenNow;
            if (!fam || !given) return null;
            if (JP_NOT.has(fam.z + given.z) || [...fam.z].some(c => given.z.includes(c))) continue;
            const n = jpFinish(fam, given, g, ko);
            const next = n.pieces.find(q => q.role === p.role);
            if (banned.has(next.text.toLowerCase())) continue;
            return { piece: next, kor: n.kor, name: n.name };
        }
        return null;
    }
    // ---------- v0.2.79: Wuxia era for Chinese names ----------
    // Family names wuxia stories like: two-character ones (慕容, 南宫, 令狐) and one-character ones.
    // "characters=pinyin=Korean reading". Picked evenly; one list doesn't repeat a family name.
    const ZH_WX_FAMILY = [
        '慕容=mù róng=모용', '南宫=nán gōng=남궁', '独孤=dú gū=독고', '东方=dōng fāng=동방', '令狐=líng hú=령호', '西门=xī mén=서문',
        '欧阳=ōu yáng=구양', '司马=sī mǎ=사마', '上官=shàng guān=상관', '诸葛=zhū gě=제갈', '皇甫=huáng fǔ=황보', '公孙=gōng sūn=공손',
        '端木=duān mù=단목', '宇文=yǔ wén=우문', '轩辕=xuān yuán=헌원', '百里=bǎi lǐ=백리', '夏侯=xià hóu=하후', '呼延=hū yán=호연',
        '司空=sī kōng=사공', '闻人=wén rén=문인',
        '萧=xiāo=소', '叶=yè=엽', '楚=chǔ=초', '白=bái=백', '沈=shěn=심', '顾=gù=고', '燕=yān=연', '段=duàn=단', '江=jiāng=강',
        '柳=liǔ=류', '陆=lù=륙', '谢=xiè=사', '林=lín=림', '唐=táng=당', '秦=qín=진', '韩=hán=한', '凌=líng=릉', '冷=lěng=랭',
        '花=huā=화', '岳=yuè=악', '方=fāng=방', '卓=zhuō=탁', '傅=fù=부', '雷=léi=뢰', '孟=mèng=맹', '薛=xuē=설', '温=wēn=온',
        '宋=sòng=송', '霍=huò=곽', '风=fēng=풍',
    ].map(s => { const [z, p, ko] = s.split('='); return { z, p, ko, n: 1 }; });
    // v0.2.80: wuxia given names are taken whole from a list (like today's names), not put together from
    // characters: the free mix read like a random-name generator (剑海, 天雷, 秋雄). Wuxia heroes have quiet,
    // name-like names; strong words (sword, thunder, hawk) belong to an epithet, not the name.
    // Characters: "character=pinyin=Korean reading=English=Korean".
    const ZH_WX_GIVEN = [
        '怀=huái=회=cherish=품다', '瑾=jǐn=근=fine jade=아름다운 옥', '远=yuǎn=원=far=멀다', '安=ān=안=peace=편안', '行=xíng=행=go=가다',
        '之=zhī=지=(name ending)=(어조사)', '知=zhī=지=know=알다', '白=bái=백=white=희다', '景=jǐng=경=view=경치', '渊=yuān=연=deep water=못',
        '澄=chéng=징=clear water=맑다', '慕=mù=모=admire=그리다', '言=yán=언=word=말', '川=chuān=천=river=내', '书=shū=서=book=글',
        '恒=héng=항=constant=늘', '君=jūn=군=noble=군자', '衡=héng=형=balance=저울', '子=zǐ=자=child, sage=아들·스승', '谦=qiān=겸=modest=겸손',
        '昭=zhāo=소=bright=밝다', '修=xiū=수=cultivate=닦다', '文=wén=문=writing=글', '然=rán=연=so=그러하다', '竹=zhú=죽=bamboo=대나무',
        '守=shǒu=수=keep=지키다', '拙=zhuō=졸=plain=소박하다', '一=yī=일=one=하나', '承=chéng=승=carry on=잇다', '德=dé=덕=virtue=덕',
        '明=míng=명=bright=밝다', '彦=yàn=언=gifted man=선비', '少=shào=소=young=젊다', '卿=qīng=경=noble=벼슬', '长=cháng=장=long=길다',
        '庚=gēng=경=seventh stem=일곱째 천간', '青=qīng=청=blue-green=푸르다', '崖=yá=애=cliff=벼랑', '云=yún=운=cloud=구름', '舟=zhōu=주=boat=배',
        '峥=zhēng=쟁=towering=가파르다', '越=yuè=월=cross over=넘다', '允=yǔn=윤=true=진실로', '中=zhōng=중=middle=가운데', '清=qīng=청=clear=맑다',
        '晏=yàn=안=calm=편안하다', '谨=jǐn=근=careful=삼가다', '寒=hán=한=cold=차다', '惟=wéi=유=only=오직', '默=mò=묵=silent=잠잠하다',
        '观=guān=관=watch=보다', '澜=lán=란=great wave=물결', '听=tīng=청=listen=듣다', '叔=shū=숙=third brother=셋째', '仲=zhòng=중=second brother=둘째',
        '季=jì=계=youngest=막내', '孟=mèng=맹=eldest=맏', '鹤=hè=학=crane=학', '鸿=hóng=홍=wild goose=기러기', '归=guī=귀=return=돌아가다',
        '剑=jiàn=검=sword=칼', '秋=qiū=추=autumn=가을', '平=píng=평=level=평평하다', '惊=jīng=경=startle=놀라다', '澈=chè=철=clear=맑다',
        '珩=héng=형=jade pendant=패옥', '骁=xiāo=효=valiant=날래다', '朔=shuò=삭=north=북녘', '衍=yǎn=연=spread=넘치다', '砚=yàn=연=inkstone=벼루',
        '晚=wǎn=만=evening=저녁', '晴=qíng=청=clear sky=개다', '疏=shū=소=sparse=성기다', '影=yǐng=영=shadow=그림자', '映=yìng=영=reflect=비치다',
        '雪=xuě=설=snow=눈', '月=yuè=월=moon=달', '梦=mèng=몽=dream=꿈', '蝶=dié=접=butterfly=나비', '采=cǎi=채=gather=캐다',
        '薇=wēi=미=wild pea=고비', '如=rú=여=like=같다', '霜=shuāng=상=frost=서리', '烟=yān=연=mist=안개', '凌=líng=릉=rise above=업신여기다',
        '惜=xī=석=cherish=아끼다', '暮=mù=모=dusk=저물다', '雨=yǔ=우=rain=비', '华=huá=화=splendor=빛나다', '琴=qín=금=zither=거문고',
        '心=xīn=심=heart=마음', '鸾=luán=란=phoenix=난새', '音=yīn=음=sound=소리', '芷=zhǐ=지=fragrant herb=구릿대', '兰=lán=란=orchid=난초',
        '静=jìng=정=quiet=고요하다', '姝=shū=주=beautiful=예쁘다', '婉=wǎn=완=gentle=순하다', '宁=níng=녕=peaceful=편안하다', '歌=gē=가=song=노래',
        '念=niàn=념=think of=생각', '岚=lán=람=mountain mist=남기', '沐=mù=목=bathe=머리 감다', '棠=táng=당=crabapple=팥배나무', '玉=yù=옥=jade=옥',
        '笙=shēng=생=reed pipe=생황', '凝=níng=응=still=엉기다', '香=xiāng=향=fragrance=향기', '莲=lián=련=lotus=연꽃', '素=sù=소=plain white=희다',
        '衣=yī=의=clothes=옷', '若=ruò=약=like=같다', '鸢=yuān=연=kite (bird)=솔개', '紫=zǐ=자=purple=자줏빛', '苏=sū=소=revive=깨어나다',
        '碧=bì=벽=jade green=푸르다', '桐=tóng=동=paulownia=오동나무', '落=luò=락=fall=떨어지다', '兮=xī=혜=(poem sigh)=(어조사)', '漪=yī=의=ripple=잔물결',
        '霁=jì=제=clearing sky=개다', '汐=xī=석=evening tide=저녁 조수', '芸=yún=운=rue=향풀', '英=yīng=영=flower=꽃부리', '萝=luó=라=vine=덩굴',
        '杏=xìng=행=apricot=살구', '桃=táo=도=peach=복숭아', '夭=yāo=요=young and lovely=아리땁다', '琼=qióng=경=fine jade=옥', '微=wēi=미=slight=작다',
        '灵=líng=령=spirit=신령', '犀=xī=서=rhinoceros=무소', '珂=kē=가=white jade=흰 옥', '筝=zhēng=쟁=zither=쟁', '苓=líng=령=herb=도꼬마리',
        '菀=wǎn=완=lush=무성하다', '婵=chán=선=graceful=곱다', '黛=dài=대=dark eyebrow=눈썹먹', '绯=fēi=비=crimson=붉은빛', '蓁=zhēn=진=luxuriant=우거지다',
        '霓=ní=예=rainbow=무지개', '衿=jīn=금=collar=옷깃', '欢=huān=환=joy=기쁨', '墨=mò=묵=ink=먹', '予=yǔ=여=give=주다',
        '阑=lán=란=late, railing=난간', '梧=wú=오=parasol tree=벽오동', '南=nán=남=south=남녘', '乔=qiáo=교=tall=높다', '无=wú=무=without=없다',
        '尘=chén=진=dust=티끌', '吟=yín=음=chant=읊다', '星=xīng=성=star=별',
        // v0.2.83: xianxia characters
        '真=zhēn=진=true=참', '夜=yè=야=night=밤', '璇=xuán=선=fine jade=아름다운 옥', '泽=zé=택=marsh, grace=못·은혜', '晖=huī=휘=sunlight=햇빛', '曜=yào=요=shine=빛나다', '宸=chén=신=palace=대궐', '曦=xī=희=morning sun=아침 햇빛', '黎=lí=려=dawn=동틀 녘', '煜=yù=욱=blaze=빛나다', '璃=lí=리=glass=유리', '绛=jiàng=강=crimson=진홍', '幽=yōu=유=secluded=그윽하다', '莹=yíng=영=lustrous=밝다', '冰=bīng=빙=ice=얼음',
        '飞=fēi=비=fly=날다', '羽=yǔ=우=feather=깃', '天=tiān=천=sky=하늘', '佑=yòu=우=protect=돕다', '啸=xiào=소=roar=휘파람·울부짖다', '野=yě=야=wild field=들', '霄=xiāo=소=sky=하늘', '朗=lǎng=랑=bright=밝다', '瑶=yáo=요=jade=아름다운 옥', '画=huà=화=painting=그림', '眉=méi=미=eyebrow=눈썹', '玄=xuán=현=dark, deep=그윽하다', '弦=xián=현=string=줄', '时=shí=시=time=때', '舒=shū=서=ease=펴다', '辰=chén=진=star, time=별·때', '以=yǐ=이=by=써', '隐=yǐn=은=hidden=숨다', '洁=jié=결=pure=깨끗하다', '曙=shǔ=서=dawn=새벽', '辉=huī=휘=radiance=빛나다', '振=zhèn=진=rouse=떨치다', '赫=hè=혁=glorious=빛나다', '泰=tài=태=great, peaceful=크다', '河=hé=하=river=강', '湖=hú=호=lake=호수', '霖=lín=림=long rain=장마비',
    ].map(s => { const [t, p, dk, en, ko] = s.split('='); return { t, p, dk, en, ko }; });
    // Whole names: m / f / c (either). v0.2.81: names whose Korean reading is a word (잠지, 세안, 유서, 소동) are out.
    const ZH_WX_NAMES = [
        ...'怀瑾 怀远 怀安 行之 知行 知远 知白 景澄 慕言 慕远 慕川 书恒 君衡 君远'.split(' ').map(z => ({ z, g: 'm' })),
        ...'子谦 子昭 修然 修竹 承远 明远 明渊 文渊 文昭 文彦 长卿 长庚'.split(' ').map(z => ({ z, g: 'm' })),
        ...'青衡 青崖 云舟 云峥 越之 彦卿 允之 允中 清晏 晏之 谨言 寒舟 惟中 安之 默之 观澜'.split(' ').map(z => ({ z, g: 'm' })),
        ...'听澜 云崖 鹤川 鹤归 鸿远 剑秋 剑平 惊鸿 景言 君安 慕安'.split(' ').map(z => ({ z, g: 'm' })),
        ...'安澜'.split(' ').map(z => ({ z, g: 'm' })),
        // v0.2.82: livelier names that sound pretty in their Korean reading
        ...'云飞 无影 白羽 天佑 啸天 慕云 星野 霄云 白川 天野 天朗 玄羽 无弦 时雨 舒辰 以安 隐洁 曙辉 振赫 衍辉 隐玄 振云 泰允 河辰 云洁 允羽 知云 隐湖 辉云 静玄 玄辰 云霖'.split(' ').map(z => ({ z, g: 'm' })),
        ...'衡 峥 澈 恒 昭 珩 骁 朔 渊 衍 晏 砚 越'.split(' ').map(z => ({ z, g: 'm' })),
        ...'雪笙 疏影 映雪 梦蝶 采薇 如霜 如烟 凌霜 惜月 暮雪 暮云 听雪 听雨 霜华 琴心 青鸾'.split(' ').map(z => ({ z, g: 'f' })),
        ...'鸾音 芷兰 婉宁 清歌 念雪 晴岚 沐雪 月棠 玉笙 凝霜 凝香 秋棠 采莲 素衣 若烟 若云'.split(' ').map(z => ({ z, g: 'f' })),
        ...'雪鸢 紫苏 碧桐 碧落 素婉 婉兮 清漪 霁月 兰心 兰汐 芸香 落英 疏雨 烟萝 云萝 杏雨'.split(' ').map(z => ({ z, g: 'f' })),
        ...'桃夭 月吟 姝影 微澜 灵犀 素言 雪棠 晚棠 清棠 月笙 婉音 兰音 晚吟 清婉 映棠'.split(' ').map(z => ({ z, g: 'f' })),
        ...'若笙 雪吟 月漪 兰漪 凝烟 暮棠 霜吟 月婵 惜棠 若漪'.split(' ').map(z => ({ z, g: 'f' })),
        ...'月华 清月 雪烟 寒烟 云瑶 寒月 晴雪 月影 烟雨 采月 画眉 雪瑶'.split(' ').map(z => ({ z, g: 'f' })),
        ...'漪 琼 鸢 筝 澜 苓 菀 婵 姝 黛 绯 瑾 蓁 霓'.split(' ').map(z => ({ z, g: 'f' })),
        ...'清欢 云笙 墨白 归鸿 予安 言川 晏清 星阑 青梧 南乔 知微 静渊 惜之 无尘 云衿 清言 以然'.split(' ').map(z => ({ z, g: 'c' })),
    ];
    // Names to skip, by their Korean reading: Korean words the reading spells (무기 "weapon", 고기 "meat",
    // 소설 "novel", 야설, 자지), wuxia terms (경공, 운기, 소협) and well-known characters (청명, 소봉).
    // Checked on the given name, on the family name's last syllable + the given name's first, and on the whole name.
    const ZH_WX_NOT_KO = new Set(`
        검도 검소 검진 검성 풍한 풍악 풍해 풍진 풍상 풍비 풍우 풍랑 풍기 풍성 풍운 천한 천룡 천도 천공 천진 천상 천기 천연 천명 천성 천운
        무기 무협 무뢰 무명 무성 무한 무소 무비 무도 무풍 철도 철기 철봉 철천 한도 한영 한기 오한 오도 오해 오공 오비 오기 오명 오백 오진 오천 오랑 오호 오악
        광풍 광기 광명 광우 광해 광영 광진 광양 용호 용도 용해 용공 용상 용비 용기 전한 전소 전봉 전도 전해 전공 전진 전우 전랑 전기 전성 전운
        파도 파악 파해 파상 파랑 파기 파천 파양 경풍 경호 경도 경악 경공 경상 경비 경우 경기 경연 경영 경성 경운
        고풍 고소 고룡 고봉 고도 고해 고공 고상 고비 고랑 고기 고명 고양 고성 고백 고운 창검 창호 창해 창공 창상 창비 창랑 창기 창연 창백
        소풍 소한 소룡 소봉 소도 소공 소진 소상 소비 소협 소명 소양 소설 소령 소월 소용 소지 소란 소기 소금 소요 소련 소심 소백
        청풍 청소 청룡 청도 청해 청진 청상 청천 청명 청양 청성 청백 청운 청련 청심
        영풍 영한 영웅 영호 영도 영악 영해 영공 영상 영랑 영기 영천 영명 영양 영성 영월 영령 영지 영란 영옥 영향 영접 영심 영영
        추풍 추한 추호 추도 추악 추해 추진 추상 추비 추천 추운 추월 추향 추접 추심
        야한 야웅 야호 야도 야해 야상 야비 야랑 야기 야영 야성 야설 야앵 야금 야심
        운해 운공 운우 운기 운명 운영 운용 운지 설상 설령 설빙 설기 설백
        자상 자연 자지 자란 자청 자기 자금 자성 자백 홍옥 홍기 홍련 홍성 홍백 옥상 옥란 빙설 빙상 빙심 벽상 벽지 벽란 벽옥
        만월 만용 만연 만지 만청 만기 만심 만성 응용 응기 응접 유상 유월 유령 유용 유연 유지 유빙 유청 유기 유심 유영 유성
        화풍 용한 원한 호소 사소 인용 양호 연호 양봉 연봉 양도 연도 인도 유도 사도 사악 양해 연해 유해 사해 화해 송해 사진 송진 방비 관비 연비 사비 설비 한우 원기 연기 인기 연연 인연 사연 원천 인천 온천 방명 호명 문명 인명 사명 송영 양성 백성 화성 사백 광도 고파 소파 한파 소경 관창 사창 고전 백전 화전 연설 연월 용지 궁지 고지 방지 보지 연지 인지 백지 단지 사지 진지 연옥 연금 송금 인심 방만 원만 소만 사만 풍만 연유 소유
        단군 풍수 백수 원수 화학 화대 화류 소주 용서 유령 화석 용의 사주 송사 사정 인후 한의 양주 호주 소비 설비 방비 사비 고비 목사 소란 풍경화
        유난 뇌낭 호령 원령 연령 사령 문란 방랑 호랑 관련 목련 공룡 공란 백련 심란 단련 강령 유랑 육룡 사랑 화랑 악령 부랑 맹랑 곽란 마련 고령 당랑 능란 화룡 보령 능지 백도 사마천
        육신 악운 악성 풍경 고자 사기 백설 당기 단기 진기 고기 강도 강기 방기 탁기 송기 진상 설사 온기 맹기 화상 화기 소장 엽기
        방귀 풍선 임의 연예 맹주 사월리
    `.trim().split(/\s+/));
    // Whole names and given names to skip, in characters: famous wuxia characters (沈浪, 欧阳锋, 傅红雪, 风清扬),
    // and given names that read as plain Chinese words (天空, 风云, 清明, 云霄).
    // v0.2.85: 傅恒, a well-known Qing-era figure (from dramas).
    const ZH_WX_NOT = new Set('柳如烟 傅恒 沈浪 欧阳锋 傅红雪 风清扬 清扬 红雪 天空 天龙 风云 风尘 风浪 风寒 风雷 清明 清白 清空 清风 清心 青海 清海 云霄 云烟 云海 冰霜 玉兰 碧玉 红玉 青霜 清霜 剑刀 剑锋 天鹰 夜莺 秋香 红心 海风'.split(' '));
    const ZH_WX_CHARS = new Map(ZH_WX_GIVEN.map(c => [c.t, c]));
    // Their Korean readings join ZH_KO (characters it already has keep their reading).
    for (const f of ZH_WX_FAMILY) if (!ZH_KO.has(f.z)) ZH_KO.set(f.z, f.ko);
    for (const c of ZH_WX_GIVEN) if (!ZH_KO.has(c.t)) ZH_KO.set(c.t, c.dk);
    const ZH_ERAS = ['now', 'wuxia', 'xianxia'];
    // v0.2.83: xianxia (선협) given names, taken whole like the wuxia ones: names of immortals and cultivators
    // (玄, 瑶, 璃, 霄) that sound pretty in their Korean reading. None is also a wuxia name.
    const ZH_XX_NAMES = [
        ...'清玄 云真 昭玄 玄夜 星衍 玄一 天璇 辰玄 清夜 清泽 清晖 云夜 云衍 云一 云璇 云澈 云晖 云珩 云泽 云玄 昭夜 玄衍 玄曜 玄晖 玄隐 玄云 星真 星曜 星舟 辰夜 辰霄 辰晖 辰衍 天隐 天澄 景玄 景夜 景曜 明真 墨玄 墨霄 墨真 慕玄 宸玄 宸夜 宸晖 宸衍 曦玄 黎玄'.split(' ').map(z => ({ z, g: 'm' })),
        ...'清瑶 雪鸾 青璃 月璃 瑶华 绛雪 素霓 清璇 月灵 寒璃 幽兰 若璃 灵烟 灵瑶 青鸢 灵雪 清莹 清汐 雪曦 雪霓 雪月 雪云 雪莹 瑶曦 瑶月 瑶云 瑶莹 瑶璇 绛月 绛鸾 素岚 灵云 寒雪 幽云 若璇 云霓 云灵 冰霓 冰月 冰烟 冰华 紫雪 芷霓 芷雪 兰曦 兰莹 梦鸾 梦烟'.split(' ').map(z => ({ z, g: 'f' })),
        ...'昭隐 云隐 曦真 曦衍'.split(' ').map(z => ({ z, g: 'c' })),
        ...'玄 曜 宸 辰 煜 晖 墨'.split(' ').map(z => ({ z, g: 'm' })),
        ...'瑶 汐 鸾 璇 曦'.split(' ').map(z => ({ z, g: 'f' })),
    ];
    // Famous xianxia characters, whole names and given names (魏无羡, 花千骨, 白浅, 李逍遥); skipped in both eras.
    for (const z of '魏无羡 无羡 蓝忘机 忘机 江澄 温宁 蓝曦臣 曦臣 金光瑶 光瑶 薛洋 晓星尘 星尘 宋岚 谢怜 花城 君吾 风信 慕情 师青玄 青玄 贺玄 楚晚宁 晚宁 墨燃 师昧 薛蒙 沈清秋 清秋 洛冰河 冰河 岳清源 清源 花千骨 千骨 白子画 子画 东方彧卿 彧卿 白浅 夜华 墨渊 东华 凤九 折颜 锦觅 旭凤 润玉 张小凡 小凡 碧瑶 陆雪琪 雪琪 鬼厉 李逍遥 逍遥 赵灵儿 灵儿 林月如 月如 景天 雪见 龙葵 紫萱 徐长卿 云天河 天河 韩菱纱 菱纱 柳梦璃 梦璃 慕容紫英 紫英 玄霄 夙瑶 韩立 萧炎 叶凡 石昊 白小纯 小纯 林动 唐三 霍雨浩 雨浩 萧薰儿 薰儿 小舞 紫霞 至尊宝 白素贞 小青 云韵'.split(' ')) ZH_WX_NOT.add(z);
    // Wuxia and xianxia names are both read the Korean way, with the wuxia family names.
    const isWx = era => era === 'wuxia' || era === 'xianxia';
    function zhEra(form = {}) {
        return ZH_ERAS.includes(form.zhEra) ? form.zhEra : 'now';
    }
    // A kept family name: the wuxia list first, then the everyday one.
    function wxFamily(rnd = Math.random, want = '') {
        const w = String(want || '').trim().toLowerCase();
        if (w) {
            const f = ZH_WX_FAMILY.find(x => x.z === zhSimp(w) || zhPlain(x.p.replace(/ /g, '')) === w.replace(/[\s']/g, '') || x.ko === w || koDueum(x.ko) === w
                || x.p.split(' ').map(p => zhHangulSyllable(zhPlain(p))).join('') === w);
            if (f) return { ...f, fixed: true };
            const g = zhFamily(rnd, w);
            if (g.fixed) return g;
        }
        // v0.2.84: 雷 (뇌) comes up a third as often; in Korean it reads like "brain" and stood out.
        let f = pick(ZH_WX_FAMILY, rnd);
        if (f.z === '雷' && rnd() < 2 / 3) f = pick(ZH_WX_FAMILY, rnd);
        return f;
    }
    // The Korean reading of the family name and of the given name (first syllables by the initial rule).
    // After a family name the given name keeps its original sound, as Korean wuxia books write 초류향 (楚留香).
    function wxDok(fam, given) {
        const list = given.map(c => ZH_KO.get(c.t));
        const g = list.some(x => !x) ? '' : fam ? list.join('') : zhKoWord(given.map(c => c.t));
        return { f: fam && ZH_KO.has(fam.z) ? koDueum(ZH_KO.get(fam.z)) : '', g };
    }
    function wxBad(fam, given) {
        const gz = given.map(c => c.t).join('');
        if (ZH_WX_NOT.has(gz) || (fam && (ZH_WX_NOT.has(fam.z + gz) || ZH_NOT.has(fam.z + gz)))) return true;
        if (given.length === 2 && (given[0].t === given[1].t || ZH_KO.get(given[0].t) === ZH_KO.get(given[1].t))) return true;
        const { f, g } = wxDok(fam, given);
        if (!g || (g.length > 1 && ZH_WX_NOT_KO.has(g))) return true;
        if (!fam) return false;
        if ([...fam.z].some(c => gz.includes(c)) || zhPlain(fam.p.split(' ').pop()) === zhPlain(given[0].p)) return true;
        // No family syllable again in the given name (백리천백), no word across the two or in the whole name (사마천).
        return !f || [...g].some(x => f.includes(x)) || ZH_WX_NOT_KO.has(f.slice(-1) + g[0]) || ZH_WX_NOT_KO.has(f + g);
    }
    // ---------- v0.2.86: epithets (wuxia 별호) and Dao names (xianxia 도호) ----------
    // A title is a two-character front with a meaning of its own, then an ending: 철혈 + 검 = 철혈검 (铁血剑).
    // Fronts were picked one by one; 'f' and 'm' fronts go only with that gender. Readings are written as said on their own.
    // Format: characters=pinyin=Korean reading=English=gender.
    const zhTitleParse = s => s.trim().split(/\s+/).map(x => { const [z, p, ko, en, g] = x.split('='); return { z, p, ko, en: en.replace(/_/g, ' '), g }; });
    const ZH_TITLE_FRONT = {
        wuxia: zhTitleParse(`
            铁血=Tiěxuè=철혈=Iron-Blood=c 无影=Wúyǐng=무영=Shadowless=c 飞雪=Fēixuě=비설=Flying_Snow=c 断魂=Duànhún=단혼=Soul-Severing=c
            惊雷=Jīngléi=경뢰=Thunderclap=c 寒霜=Hánshuāng=한상=Cold_Frost=c 落花=Luòhuā=낙화=Falling_Petal=f 流云=Liúyún=유운=Drifting_Cloud=c
            孤鸿=Gūhóng=고홍=Lone_Swan=c 血影=Xuèyǐng=혈영=Blood_Shadow=c 玉面=Yùmiàn=옥면=Jade-Faced=c 白衣=Báiyī=백의=White-Robed=c
            黑风=Hēifēng=흑풍=Black_Wind=c 赤焰=Chìyàn=적염=Crimson_Flame=c 冷月=Lěngyuè=냉월=Cold_Moon=c 青锋=Qīngfēng=청봉=Blue_Edge=c
            疾风=Jífēng=질풍=Gale=c 破军=Pòjūn=파군=Army-Breaking=m 夜雨=Yèyǔ=야우=Night_Rain=c 踏雪=Tàxuě=답설=Snow-Treading=c
            万里=Wànlǐ=만리=Thousand-Mile=c 千面=Qiānmiàn=천면=Thousand-Faced=c 烈火=Lièhuǒ=열화=Blazing_Fire=c 鬼影=Guǐyǐng=귀영=Ghost_Shadow=c
            残阳=Cányáng=잔양=Setting_Sun=c 天外=Tiānwài=천외=Beyond-Heaven=c 冰魄=Bīngpò=빙백=Ice-Soul=c 逐月=Zhúyuè=축월=Moon-Chasing=c
            听雪=Tīngxuě=청설=Snow-Listening=c 醉月=Zuìyuè=취월=Moon-Drunk=c 凌波=Língbō=능파=Wave-Treading=f 游龙=Yóulóng=유룡=Roaming_Dragon=m
            飞燕=Fēiyàn=비연=Flying_Swallow=f 修罗=Xiūluó=수라=Asura=c 无双=Wúshuāng=무쌍=Peerless=c 天涯=Tiānyá=천애=Far-Horizon=c
            银钩=Yíngōu=은구=Silver-Hook=c 夺魄=Duópò=탈백=Soul-Snatching=c 碎玉=Suìyù=쇄옥=Jade-Shattering=c 雪衣=Xuěyī=설의=Snow-Robed=f
            青衫=Qīngshān=청삼=Blue-Robed=m 落日=Luòrì=낙일=Sunset=c 孤影=Gūyǐng=고영=Lone_Shadow=c 一叶=Yīyè=일엽=Single-Leaf=c
            长空=Chángkōng=장공=Endless_Sky=c 天罡=Tiāngāng=천강=Heaven-Star=m 暗香=Ànxiāng=암향=Hidden_Fragrance=f 霹雳=Pīlì=벽력=Thunderbolt=c
            夜叉=Yèchā=야차=Yaksha=c 霜华=Shuānghuá=상화=Frost-Bloom=f 回风=Huífēng=회풍=Whirlwind=c 飘雪=Piāoxuě=표설=Drifting_Snow=f
            魅影=Mèiyǐng=매영=Phantom=f`),
        xianxia: zhTitleParse(`
            清虚=Qīngxū=청허=Clear_Void=c 灵虚=Língxū=영허=Spirit_Void=c 太素=Tàisù=태소=Primal_White=c 归元=Guīyuán=귀원=Origin=c
            凌云=Língyún=능운=Cloudsoar=c 碧落=Bìluò=벽락=Azure_Sky=c 观澜=Guānlán=관란=Wavewatch=c 栖霞=Qīxiá=서하=Mistdwell=c
            紫霄=Zǐxiāo=자소=Purple_Heaven=c 太微=Tàiwēi=태미=Grand_Subtlety=c 玉衡=Yùhéng=옥형=Jade_Balance=c 明镜=Míngjìng=명경=Bright_Mirror=c
            无极=Wújí=무극=Boundless=c 太虚=Tàixū=태허=Great_Void=c 澄心=Chéngxīn=징심=Clear_Heart=c 静虚=Jìngxū=정허=Still_Void=c
            冲和=Chōnghé=충화=Gentle_Harmony=c 云鹤=Yúnhè=운학=Cloud_Crane=c 清微=Qīngwēi=청미=Clear_Subtlety=c 妙音=Miàoyīn=묘음=Wondrous_Sound=f
            流霞=Liúxiá=유하=Flowing_Mist=c 瑶光=Yáoguāng=요광=Jade_Radiance=f 紫微=Zǐwēi=자미=Purple_Star=c 九华=Jiǔhuá=구화=Nine_Splendors=c
            蓬莱=Pénglái=봉래=Penglai=c 昆仑=Kūnlún=곤륜=Kunlun=c 凝霜=Níngshuāng=응상=Gathered_Frost=f 问心=Wènxīn=문심=Heart-Asking=c
            忘尘=Wàngchén=망진=Dust-Forgetting=c 归墟=Guīxū=귀허=Abyss=c 碧虚=Bìxū=벽허=Azure_Void=c 映雪=Yìngxuě=영설=Snowlight=f
            无为=Wúwéi=무위=Wuwei=c 抱一=Bàoyī=포일=Embraced_One=c 凌虚=Língxū=능허=Void-Treading=c 云渺=Yúnmiǎo=운묘=Faraway_Cloud=c
            霁云=Jìyún=제운=Clearing_Cloud=c 鸿蒙=Hóngméng=홍몽=Primordial_Chaos=c 清寂=Qīngjì=청적=Clear_Stillness=c 紫云=Zǐyún=자운=Purple_Cloud=f`),
    };
    // Endings: the English is a pattern ({x} = the front). A few appear twice, so they come up more often.
    const ZH_TITLE_END = {
        wuxia: zhTitleParse(`
            剑=Jiàn=검={x}_Sword=c 剑=Jiàn=검={x}_Sword=c 剑=Jiàn=검={x}_Sword=c 刀=Dāo=도={x}_Blade=c 刀=Dāo=도={x}_Blade=c
            客=Kè=객={x}_Wanderer=c 客=Kè=객={x}_Wanderer=c 神剑=Shénjiàn=신검={x}_Divine_Sword=c
            侠=Xiá=협={x}_Hero=m 侠=Xiá=협={x}_Hero=m 郎=Láng=랑={x}_Gallant=m 魔=Mó=마={x}_Demon=m 王=Wáng=왕={x}_King=m
            剑客=Jiànkè=검객={x}_Swordsman=m 公子=Gōngzǐ=공자={x}_Young_Master=m 魔君=Mójūn=마군={x}_Demon_Lord=m
            仙子=Xiānzǐ=선자={x}_Fairy=f 仙子=Xiānzǐ=선자={x}_Fairy=f 女侠=Nǚxiá=여협={x}_Heroine=f 魔女=Mónǚ=마녀={x}_Witch=f 罗刹=Luóchà=나찰={x}_Rakshasa=f`),
        xianxia: zhTitleParse(`
            子=Zǐ=자=Master_{x}=c 子=Zǐ=자=Master_{x}=c 子=Zǐ=자=Master_{x}=c 子=Zǐ=자=Master_{x}=c
            真人=Zhēnrén=진인=Perfected_{x}=c 真人=Zhēnrén=진인=Perfected_{x}=c 道人=Dàorén=도인=Daoist_{x}=m 散人=Sǎnrén=산인=Hermit_{x}=m
            仙子=Xiānzǐ=선자=Fairy_{x}=f 仙子=Xiānzǐ=선자=Fairy_{x}=f 元君=Yuánjūn=원군=Lady_{x}=f`),
    };
    // Titles that are famous already (凌波仙子 is a name for the narcissus, 抱一子 a real Daoist's name).
    // v0.2.87: and two that read as Korean words for a horse (만리마, 탈 백마).
    const ZH_TITLE_NOT = new Set('凌波仙子 抱一子 东方不败 独孤求败 天山童姥 赤练仙子 玉面郎君 万里魔 夺魄魔'.split(' '));
    // One title for a name: the ending fits the gender, no character from the name again, and no Korean word in the reading.
    function wxTitle(era, g, rnd = Math.random, used = '') {
        const e0 = era === 'xianxia' ? 'xianxia' : 'wuxia';
        const fronts = ZH_TITLE_FRONT[e0].filter(f => f.g === 'c' || f.g === g);
        const ends = ZH_TITLE_END[e0].filter(f => f.g === 'c' || f.g === g);
        for (let i = 0; i < 30; i++) {
            const f = pick(fronts, rnd), e = pick(ends, rnd);
            const z = f.z + e.z;
            if ([...z].some(c => used.includes(c)) || !titleFits(f, e)) continue;
            return { z, p: `${f.p} ${e.p}`, ko: f.ko + e.ko, en: e.en.replace('{x}', f.en), era: e0 };
        }
        return null;
    }
    // A front and an ending that go together: no shared character, not famous, no Korean word in the reading.
    function titleFits(f, e) {
        const z = f.z + e.z, ko = f.ko + e.ko;
        if ([...e.z].some(c => f.z.includes(c))) return false;
        return !(ZH_TITLE_NOT.has(z) || ZH_WX_NOT_KO.has(ko) || ZH_WX_NOT_KO.has(f.ko.slice(-1) + e.ko[0]) || f.ko.slice(-1) === e.ko[0]);
    }
    const zhTitleOn = form => isWx(zhEra(form)) && form.zhTitle === 'on';
    const ZH_TITLE_MODES = ['off', 'on', 'only'];
    // v0.2.88: "Titles only" — an epithet / Dao name with no name.
    const zhTitleOnly = form => isWx(zhEra(form)) && form.zhTitle === 'only';
    // The big text is the Korean reading (Korean screen) or the English (other screens); the front and
    // the ending are its two parts. kor carries the characters and pinyin for the line under it.
    function titleOnlyFinish(f, e, era, g, ko) {
        const end = e.en.replace('{x}', '').replace(/_/g, ' ').trim();
        const t = { z: f.z + e.z, p: `${f.p} ${e.p}`, ko: f.ko + e.ko, en: e.en.replace('{x}', f.en), era };
        const pieces = [
            { role: 'tfront', text: ko ? f.ko : f.en, frags: [{ t: f.z, rd: f.p.toLowerCase(), en: f.en, ko: f.ko }] },
            { role: 'tend', text: ko ? e.ko : end, frags: [{ t: e.z, rd: e.p.toLowerCase(), en: end, ko: e.ko }], branch: era === 'xianxia' ? 'daoname' : 'epithet' },
        ];
        const kor = { zh: true, era, hangul: t.ko, hanja: t.z, tone: t.p, roman: t.en, givenZ: t.z, givenR: t.en, stem: '' };
        return { name: ko ? t.ko : t.en, title: t, titleOnly: true, kor, pieces, root: 'chinese', cache: true, kind: 'common', gender: g };
    }
    function titlePartsOf(t) {
        const e0 = t.era === 'xianxia' ? 'xianxia' : 'wuxia';
        const f = ZH_TITLE_FRONT[e0].find(x => t.z.startsWith(x.z));
        const e = f && ZH_TITLE_END[e0].find(x => x.z === t.z.slice(f.z.length));
        return f && e ? { f, e, era: e0 } : null;
    }
    function titleOnlyOne(era, g, rnd = Math.random) {
        const t = wxTitle(era, g, rnd, '');
        const pr = t && titlePartsOf(t);
        return pr ? titleOnlyFinish(pr.f, pr.e, pr.era, g, detectLang() === 'ko') : null;
    }
    // 🔄 on the front or the ending of a title-only result.
    function titlePiece(src, k, avoid = [], rnd = Math.random) {
        const p = src.pieces?.[k];
        const pr = src.title && titlePartsOf(src.title);
        if (!p || !pr) return null;
        const g = src.gender === 'm' || src.gender === 'f' ? src.gender : 'm';
        const fits = x => x.g === 'c' || x.g === g;
        const banned = new Set(avoid.map(a => String(a).toLowerCase()));
        for (let i = 0; i < 40; i++) {
            const f = p.role === 'tfront' ? pick(ZH_TITLE_FRONT[pr.era].filter(fits), rnd) : pr.f;
            const e = p.role === 'tend' ? pick(ZH_TITLE_END[pr.era].filter(fits), rnd) : pr.e;
            if (f.z + e.z === src.title.z || !titleFits(f, e)) continue;
            const n = titleOnlyFinish(f, e, pr.era, g, !/^[A-Za-z]/.test(src.name));
            if (banned.has(n.name.toLowerCase())) continue;
            return { piece: n.pieces[k], kor: src.kor?.trad ? { ...n.kor, trad: true } : n.kor, name: n.name, title: n.title };
        }
        return null;
    }
    // A wuxia given name from the list: one character about one time in four (decided once, outside the tries), else two.
    function wxGiven(g, rnd = Math.random, fam = null, era = 'wuxia') {
        const one = rnd() < 0.25;
        const list = (era === 'xianxia' ? ZH_XX_NAMES : ZH_WX_NAMES).filter(n => (n.g === 'c' || n.g === g) && (n.z.length === 1) === one);
        let given;
        for (let i = 0; i < 40; i++) {
            given = [...pick(list, rnd).z].map(c => ZH_WX_CHARS.get(c));
            if (!wxBad(fam, given)) return given;
        }
        return given;
    }
    // ---------- v0.2.58: Korean (Archive only) ----------
    // A Korean name is a family name of one hanja and a given name of two, each hanja with its sound.
    // It is not built like the other roots (no joining of letters), so it lives apart from CACHE:
    // the AI roots and everything that walks CACHE stay as they were.
    // Family: "hanja=hangul=usual romanization=people in the 2015 census". All picked equally (v0.2.59);
    // fewer than 10,000 people is marked as a rare family name.
    const KO_FAMILY = '金=김=Kim=9959154;李=이=Lee=7306828;朴=박=Park=4192074;崔=최=Choi=2333927;鄭=정=Jung=2151879;姜=강=Kang=1176847;趙=조=Cho=1055567;尹=윤=Yoon=1020547;張=장=Jang=992721;林=임=Lim=823921;韓=한=Han=773404;吳=오=Oh=763281;徐=서=Seo=751704;申=신=Shin=741081;權=권=Kwon=705941;黃=황=Hwang=697171;安=안=Ahn=685639;宋=송=Song=683494;全=전=Jeon=559110;洪=홍=Hong=558853;柳=유=Yoo=478990;高=고=Ko=471396;文=문=Moon=464040;梁=양=Yang=460600;孫=손=Son=457303;裵=배=Bae=400641;白=백=Baek=381986;許=허=Heo=326770;南=남=Nam=275648;沈=심=Shim=271749;盧=노=Noh=256229;河=하=Ha=230481;郭=곽=Kwak=203188;成=성=Sung=199124;車=차=Cha=194782;朱=주=Joo=194766;禹=우=Woo=194713;具=구=Koo=193080;閔=민=Min=171740;陳=진=Jin=157599;池=지=Ji=153491;嚴=엄=Eom=144425;蔡=채=Chae=131557;元=원=Won=129522;千=천=Chun=121780;方=방=Bang=94831;孔=공=Kong=91869;玄=현=Hyun=88824;咸=함=Ham=80659;卞=변=Byun=78156;廉=염=Yeom=69387;呂=여=Yeo=60522;秋=추=Choo=60483;都=도=Do=56850;蘇=소=So=52427;石=석=Seok=49203;宣=선=Sun=42733;薛=설=Seol=42646;馬=마=Ma=38949;吉=길=Gil=38173;延=연=Yeon=34766;魏=위=Wi=31342;表=표=Pyo=30743;明=명=Myung=29110;奇=기=Ki=28829;潘=반=Ban=28062;王=왕=Wang=25565;琴=금=Keum=25432;玉=옥=Ok=25107;陸=육=Yook=23455;印=인=In=22363;孟=맹=Maeng=22028;諸=제=Je=21976;牟=모=Mo=21534;南宮=남궁=Namgung=21308;卓=탁=Tak=21099;鞠=국=Kook=20547;魚=어=Eo=18849;殷=은=Eun=16894;片=편=Pyeon=16689;龍=용=Yong=15276;芮=예=Ye=13568;慶=경=Kyung=13012;奉=봉=Bong=12927;史=사=Sa=10730;夫=부=Bu=10536;皇甫=황보=Hwangbo=10383;賈=가=Ka=9936;卜=복=Bok=9538;太=태=Tae=9063;睦=목=Mok=8848;邢=형=Hyung=7239;桂=계=Kye=6636;皮=피=Pi=6578;杜=두=Doo=6428;甘=감=Kam=6024;諸葛=제갈=Jegal=5655;陰=음=Eum=5604;賓=빈=Bin=5593;董=동=Dong=5462;溫=온=On=5418;司空=사공=Sagong=4476;扈=호=Ho=4340;范=범=Bum=3826;鮮于=선우=Sunwoo=3588;左=좌=Jwa=3378;彭=팽=Paeng=2935;承=승=Seung=2619;簡=간=Kan=2520;尙=상=Sang=2376;葛=갈=Kal=2086;西門=서문=Seomun=2028;段=단=Dan=1612;獨孤=독고=Dokgo=502;東方=동방=Dongbang=180'
        .split(';').map(x => { const [z, h, r, n] = x.split('='); return { z, h, r, n: Number(n), rare: Number(n) < 10000 }; });
    // Given-name hanja: "hanja=sound=place=gender=English meaning=Korean meaning".
    // place: 1 first syllable only, 2 second only, b either. gender: m, f, or c (either).
    const KO_GIVEN = [
        // either
        '瑞=서=b=c=auspicious=상서로운', '書=서=b=c=writing=글', '允=윤=2=c=sincere=진실한', '潤=윤=2=c=lustrous=윤택한', '夏=하=1=c=summer=여름',
        '河=하=1=c=river=강', '恩=은=b=c=grace=은혜', '旻=민=1=c=autumn sky=가을 하늘', '敏=민=b=c=quick-witted=민첩한', '珉=민=b=c=jade stone=옥돌',
        '秀=수=b=c=outstanding=빼어난', '智=지=b=c=wisdom=슬기', '志=지=1=c=will=뜻', '眞=진=b=c=true=참', '英=영=b=c=blossom, hero=꽃부리',
        '永=영=1=c=everlasting=영원한', '榮=영=2=c=glory=영예', '炫=현=b=c=dazzling=눈부신', '賢=현=2=c=wise=어진', '仁=인=b=c=benevolent=너그러운',
        '和=화=2=c=harmony=화목', '海=해=1=c=sea=바다', '裕=유=b=c=abundant=넉넉한', '慶=경=b=c=celebration=경사', '景=경=2=c=scenery=경치',
        '敬=경=1=c=respect=공경', '雨=우=2=c=rain=비', '優=우=1=c=excellent=뛰어난', '明=명=1=c=bright=밝은', '星=성=2=c=star=별',
        '誠=성=2=c=sincerity=정성', '律=율=2=c=rhythm=가락', '源=원=2=c=source=근원', '善=선=b=c=good=착한', '熙=희=2=c=glorious=빛나는',
        // more for men
        '道=도=1=m=way=길', '載=재=2=m=to carry=싣는', '泰=태=1=m=great=큰', '宇=우=2=m=universe=우주', '俊=준=b=m=talented=준수한',
        '峻=준=2=m=lofty=높은', '浩=호=b=m=vast=넓은', '昊=호=2=m=sky=하늘', '成=성=1=m=to achieve=이루는', '東=동=1=m=east=동녘',
        '勳=훈=2=m=merit=공적', '碩=석=b=m=eminent=훌륭한', '哲=철=b=m=sagacious=사리에 밝은', '鎭=진=2=m=to guard=지키는', '赫=혁=2=m=radiant=붉게 빛나는',
        '憲=헌=2=m=law=법', '勇=용=b=m=brave=날랜', '雄=웅=2=m=mighty=굳센', '基=기=b=m=foundation=터', '傑=걸=2=m=hero=뛰어난 사람',
        '建=건=1=m=to build=세우는', '健=건=2=m=healthy=굳건한', '範=범=2=m=model=본보기', '植=식=2=m=to plant=심는', '煥=환=2=m=shining=환한',
        '燦=찬=b=m=brilliant=찬란한', '承=승=1=m=to inherit=잇는', '昇=승=2=m=to rise=오르는', '正=정=b=m=upright=바른', '柱=주=2=m=pillar=기둥',
        '佑=우=2=m=to help=돕는', '元=원=1=m=first=으뜸', '樹=수=2=m=tree=나무', '壽=수=2=m=long life=오래 사는',
        // more for women
        '雅=아=2=f=graceful=우아한', '彩=채=1=f=hue=빛깔', '媛=원=2=f=fair lady=아름다운 여인', '珍=진=2=f=treasure=보배', '妍=연=2=f=lovely=고운',
        '惠=혜=b=f=kindness=베풂', '慧=혜=1=f=bright-minded=슬기로운', '美=미=b=f=beautiful=아름다운', '娜=나=2=f=lithe=아리따운', '銀=은=1=f=silver=은빛',
        '貞=정=2=f=faithful=곧은', '晶=정=2=f=crystal=맑은', '靜=정=2=f=calm=고요한', '素=소=1=f=pure, plain=꾸밈없는', '昭=소=1=f=luminous=또렷한',
        '柔=유=2=f=gentle=부드러운', '瑜=유=2=f=fine jade=고운 옥', '芝=지=2=f=fragrant herb=지초', '珠=주=2=f=pearl=구슬', '潾=린=2=f=clear water=맑은 물',
        '玲=령=2=f=jade chime=옥 소리', '苑=원=2=f=garden=동산', '華=화=2=f=splendid=화려한', '喜=희=1=f=joy=기쁨', '蓮=연=1=f=lotus=연꽃',
        '多=다=1=f=many=많은', '藝=예=1=f=art=재주', '嘉=가=1=f=fine=좋은',
        // v0.2.59: more, either
        '世=세=1=c=world=세상', '時=시=1=c=time=때', '詩=시=1=c=poem=시', '周=주=1=c=all around=두루', '淵=연=2=c=deep pool=못',
        '然=연=2=c=natural=그러한', '延=연=1=c=to extend=늘이는', '聖=성=1=c=holy=거룩한', '輝=휘=2=c=brilliance=빛남', '希=희=1=c=hope=바람',
        '玹=현=2=c=jade glow=옥빛', '修=수=1=c=to cultivate=닦는', '才=재=2=c=talent=재능', '容=용=2=c=to embrace=받아들이는', '孝=효=1=c=devoted=효성스러운',
        '曉=효=2=c=dawn=새벽', '謙=겸=2=c=humble=겸손한', '均=균=2=c=even=고른', '彬=빈=2=c=refined=문채 나는', '松=송=1=c=pine=소나무',
        '淳=순=2=c=simple-hearted=순박한', '安=안=1=c=peace=평안', '映=영=2=c=to reflect=비추는', '雲=운=2=c=cloud=구름', '泉=천=2=c=spring=샘',
        '瑾=근=2=c=fine jade=아름다운 옥', '璟=경=2=c=jade gleam=옥 광채', '睿=예=1=c=far-seeing=깊이 아는', '辰=진=2=c=star sign=별자리', '晨=신=2=c=early morning=이른 아침',
        '旼=민=2=c=gentle=온화한', '溫=온=1=c=warm=따뜻한', '靑=청=1=c=blue=푸른', '晴=청=2=c=clear sky=갠 하늘', '平=평=2=c=calm=평평한',
        '文=문=1=c=letters=글월',
        // v0.2.59: more for men
        '胤=윤=2=m=heir=이을 자손', '晟=성=2=m=bright=환히 밝은', '光=광=b=m=light=빛', '昌=창=b=m=flourishing=번창하는', '洙=수=2=m=riverside=물가',
        '晋=진=2=m=to advance=나아가는', '宰=재=2=m=to govern=다스리는', '鍾=종=1=m=bell=쇠북', '漢=한=1=m=great river=큰 강', '亨=형=2=m=prosperous=형통한',
        '弘=홍=1=m=broad=드넓은', '薰=훈=2=m=fragrant herb=향풀', '康=강=2=m=at ease=편안한', '剛=강=2=m=firm=꿋꿋한', '圭=규=2=m=jade tablet=서옥',
        '南=남=1=m=south=남녘', '達=달=2=m=to master=통달한', '德=덕=2=m=virtue=덕', '斗=두=1=m=the Dipper=북두', '茂=무=2=m=thriving=무성한',
        '武=무=1=m=martial=무예', '秉=병=1=m=to hold=쥐는', '鳳=봉=2=m=phoenix=봉황', '尙=상=1=m=to esteem=높이는', '錫=석=2=m=to bestow=내리는',
        '燮=섭=2=m=harmonious=조화로운', '陽=양=2=m=sunlight=햇볕', '彦=언=2=m=scholar=선비', '旭=욱=2=m=rising sun=아침 해', '義=의=2=m=righteous=옳은',
        '炳=병=2=m=blazing=불꽃처럼 밝은', '虎=호=2=m=tiger=범', '豪=호=2=m=heroic=호걸', '燁=엽=2=m=blaze=빛나는 불', '翰=한=2=m=writing brush=붓',
        // v0.2.59: more for women
        '姬=희=2=f=lady=아가씨', '馨=형=2=f=fragrance=향기', '丹=단=1=f=red=붉은', '蘭=란=2=f=orchid=난초', '梅=매=2=f=plum blossom=매화',
        '愛=애=2=f=love=사랑', '娥=아=2=f=pretty=예쁜', '佳=가=1=f=fine=빼어나게 고운', '鈴=령=2=f=bell=방울', '淑=숙=2=f=virtuous=맑은 마음',
        '仙=선=2=f=immortal=신선', '雪=설=2=f=snow=눈', '香=향=2=f=scent=향', '純=순=2=f=pure=순수한', '瑤=요=2=f=jade bead=옥 구슬',
        '娟=연=2=f=graceful=얌전한', '藍=람=2=f=indigo=쪽빛', '琴=금=2=f=zither=거문고', '燕=연=2=f=swallow=제비',
        // v0.2.61: sounds the name list needs
        '厚=후=2=c=generous=두터운', '理=이=1=c=reason=이치', '完=완=2=c=complete=완전한', '斐=비=2=c=elegant=아름다운 무늬',
    ].map(x => { const [t, rd, pos, g, en, ko] = x.split('='); return { t, rd, pos, g, en, ko }; });
    // Given names that are everyday words (adult, case, the city of Suwon, victory, film…).
    const KO_NOT_NAMES = new Set('성인 경우 수원 기우 해명 우승 영화 경기 정기 은혜 선수 수재 명성 원수 미수 성우 하지 우유 인연 성명 민원 우주 준수 서민 지기 해서 은화 서기 영원 우선 진정 선진 유기 유도 소유 동기 유지 다수 가령 소령 가정 미인 영양 태양 수양 해양 안양 정의 수의 주의 동의 경의 성의 도덕 미덕 도달 소매 연애 성애 소란 정석 해석 주석 명언 수호 지휘 세균 기운 성운 수평 수용 미용 인재 영재 해설 수선 세금 연기 연인 성지 송진 안정 안경 안주 문화 청원 광주 한우 한강 건강 무용 시민 시인 세인 시선 세수 세기 주연 연주 시주 시정 성화 성경 문인 문명 효도 송편 안부 온정 평정 청정 세정 시운 인용 세무 주문 세무 고정 동경 동정 동해 남한 남해 남용 무예 무정 상호 상한 상주 상정 광고 광명 홍수 종이 종소 종주 한파 한복 한수 가신 가지 가수 가요 가재 가설 가성 건달 건성 경매 경범 경유 경호 광신 광기 기수 기병 기호 남은 남의 단신 단지 단서 단순 단원 도주 도청 도의 도용 동성 동서 동지 동양 동화 두유 두건 명기 명의 명수 명주 명령 무식 무인 무지 무선 문란 문신 문의 문서 미아 미숙 민주 민의 병기 병석 상인 상병 상의 상기 상원 서양 석유 석기 성미 성향 성금 성형 소금 소요 소인 소지 소재 소화 송금 수건 수기 수유 수은 수준 수령 승인 승진 시기 시청 시설 시의 시한 시범 안달 연금 연설 연수 연유 연령 연민 영웅 영향 예금 예수 예식 예언 예의 예정 예민 온수 온천 용기 용병 용서 용의 용인 용지 우환 원주 원한 원인 유령 유린 유인 은신 은근 인기 인수 인식 인원 인정 인천 정신 종기 종신 종양 주기 주민 주식 주인 주한 주유 지식 지병 찬성 찬양 채식 철강 철근 청주 하수 하인 하천 하숙 하청 하의 한식 한의 해병 해수 해운 현금 현기 현재 호수 호주 희석 안건 연봉 주화 남근 성기 남창 성병 성범 시신 단수 소주 주정 성교 남성 여성 중성 성별 시체 병신 창녀 남녀 성병 창설 창원 창주 창의 창용 병원 병사 봉사 선봉 주봉 미선 정선 유선 수선 도선 해선 사선 은사 신용 시용 지선 진선 성선 지연 지원서 무한 무수 무기 덕수 지달 달관'.split(' ').filter(w => w.length === 2));
    // Revised Romanization of one syllable. Names keep each syllable as written (no sound changes).
    const KO_INI = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
    const KO_MED = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
    const KO_FIN = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
    function koParts(ch) {
        const c = ch.charCodeAt(0) - 0xAC00;
        if (c < 0 || c > 11171) return null;
        return { i: Math.floor(c / 588), m: Math.floor((c % 588) / 28), f: c % 28 };
    }
    function koRoman(word) {
        const syl = [...String(word)].map(ch => { const p = koParts(ch); return p ? KO_INI[p.i] + KO_MED[p.m] + KO_FIN[p.f] : ch; });
        const s = syl.join('-');
        return s ? s[0].toUpperCase() + s.slice(1) : s;
    }
    // Sound feel for Hangul, by the letters of each syllable (the Latin letter counts don't work here).
    const KO_SOUND = {
        soft: { i: [2, 5, 6, 11], f: [4, 8, 16, 21] },
        hard: { i: [0, 1, 3, 4, 7, 8, 15, 16, 17], f: [1, 7, 17] },
        sharp: { i: [9, 10, 12, 13, 14] },
        bright: { m: [1, 3, 5, 7, 16, 20] },
        dark: { m: [4, 8, 9, 13, 14, 18] },
    };
    function koSoundScore(text, sound) {
        const set = KO_SOUND[sound];
        if (!set) return 0;
        let hit = 0, all = 0;
        for (const ch of String(text)) {
            const p = koParts(ch);
            if (!p) continue;
            all += p.f ? 3 : 2;
            if (set.i && set.i.includes(p.i)) hit++;
            if (set.m && set.m.includes(p.m)) hit += 2;
            if (set.f && p.f && set.f.includes(p.f)) hit++;
        }
        return all ? hit / all : 0;
    }
    function koEndsOpen(rd) {
        const p = koParts(rd.slice(-1));
        return !!p && (p.f === 0 || p.f === 4);
    }
    function koFamily(rnd, fixed = '', ratio = 'mid') {
        const want = String(fixed || '').trim().toLowerCase();
        if (want) {
            const f = KO_FAMILY.find(x => x.h === want || x.z === want || x.r.toLowerCase() === want);
            if (f) return { ...f, fixed: true };
        }
        // v0.2.61: like real life (by people), balanced (by the square root) or even.
        if (ratio === 'even') return pick(KO_FAMILY, rnd);
        const w = KO_FAMILY.map(f => (ratio === 'real' ? f.n : Math.sqrt(f.n)));
        let x = rnd() * w.reduce((a, b) => a + b, 0);
        for (let i = 0; i < KO_FAMILY.length; i++) { x -= w[i]; if (x < 0) return KO_FAMILY[i]; }
        return KO_FAMILY[KO_FAMILY.length - 1];
    }
    const KO_FAM_RATIOS = ['real', 'mid', 'even'];
    function koFamRatio(form = {}) {
        return KO_FAM_RATIOS.includes(form.koFamRatio) ? form.koFamRatio : 'mid';
    }
    // v0.2.61: given names people really use now (서윤, 하준, 지우…); free pairs of hanja made
    // names nobody has (온람, 주수) or ones that sound old. Each sound then gets one of KO_GIVEN's hanja.
    const KO_NAMES = [
        ...'민준 서준 도윤 예준 시우 하준 주원 지호 지후 준우 준서 건우 도현 현우 지훈 우진'.split(' ').map(h => ({ h, g: 'm' })),
        ...'선우 서진 민재 현준 유준 정우 승우 승현 준혁 은우 지환 승민 유찬 윤우 민성 준영'.split(' ').map(h => ({ h, g: 'm' })),
        ...'시후 진우 수호 재윤 시현 동현 태윤 민우 재원 은찬 윤호 이준 민호 성민 지성 재민'.split(' ').map(h => ({ h, g: 'm' })),
        ...'태민 승준 우빈 은호 이안 도하 태현 성현 민혁 준호 영민 재현 준수 성훈 지완 경민'.split(' ').map(h => ({ h, g: 'm' })),
        ...'상우 현수 정훈 도영 태호 은성 준희 성준 민규 도경 한서 주안'.split(' ').map(h => ({ h, g: 'm' })),
        ...'서윤 서연 서현 민서 하은 하윤 윤서 지유 채원 수아 지아 지윤 다은 은서 예은 수빈'.split(' ').map(h => ({ h, g: 'f' })),
        ...'소율 예린 하린 시은 유나 채은 가은 윤아 소윤 예서 서아 다인 수민 예나 아린 나연'.split(' ').map(h => ({ h, g: 'f' })),
        ...'지현 혜원 유진 민지 수연 은지 지은 서영 채윤 지수 이서 아윤 하연 서은 유주 시아'.split(' ').map(h => ({ h, g: 'f' })),
        ...'나윤 다윤 예지 수진 소연 은채 세은 혜린 주아 채아 연서 서하 유빈 다현 수현 지혜'.split(' ').map(h => ({ h, g: 'f' })),
        ...'예원 하영 소희 가윤 나은 서율 지나 혜인 수지 예진 다연 채린 은비 하진'.split(' ').map(h => ({ h, g: 'f' })),
        ...'지우 지원 현서 지민 정민 하율 지안 연우 시윤 유하 은수 서우 해인 도이'.split(' ').map(h => ({ h, g: 'c' })),
    ].filter(n => !KO_NOT_NAMES.has(n.h));
    function koHanja(sound, slot, g, rnd) {
        const all = KO_GIVEN.filter(c => c.rd === sound);
        const fit = all.filter(c => c.pos !== (slot === 1 ? '2' : '1') && (c.g === 'c' || c.g === g));
        return pick(fit.length ? fit : all, rnd);
    }
    function koGiven(g, rnd, famH = '') {
        const list = KO_NAMES.filter(n => n.g === 'c' || n.g === g);
        let a, b;
        for (let i = 0; i < 40; i++) {
            const n = pick(list, rnd).h;
            // 유유하, 하하윤: the family syllable again at once.
            if (famH && famH.slice(-1) === n[0]) continue;
            a = koHanja(n[0], 1, g, rnd);
            b = koHanja(n[1], 2, g, rnd);
            if (!a || !b || a.t === b.t) continue;
            return [a, b];
        }
        return [a, b];
    }
    // The three ways of writing it, and the parts, from the chosen hanja.
    function koFinish(fam, given, g, ko) {
        const givenH = given.map(c => c.rd).join('');
        const givenZ = given.map(c => c.t).join('');
        const givenR = koRoman(givenH);
        const kor = { givenH, givenZ, givenR, hangul: givenH, hanja: givenZ, roman: givenR };
        const pieces = [];
        if (fam) {
            Object.assign(kor, { famH: fam.h, famZ: fam.z, famR: fam.r, ...(fam.rare ? { rare: true } : {}), hangul: fam.h + givenH, hanja: fam.z + givenZ, roman: `${fam.r} ${givenR}` });
            pieces.push({ role: 'family', text: ko ? fam.h : fam.r, frags: [{ t: fam.z, rd: fam.h, en: 'family name', ko: '성씨' }], ...(fam.fixed ? { fixed: true } : {}) });
        }
        pieces.push({ role: 'given', text: ko ? givenH : givenR, frags: given.map(c => ({ t: c.t, rd: c.rd, en: c.en, ko: c.ko })) });
        const name = ko ? kor.hangul : kor.roman;
        // Kept for 🔄 on one part.
        kor.chars = given.map(c => c.t);
        return { name, kor, pieces, root: 'korean', cache: true, kind: 'common', gender: g };
    }
    function koreanOne(form, rnd = Math.random) {
        const g = genderOf(form, rnd);
        const parts = Array.isArray(form.parts) ? form.parts : ['given'];
        if (koEra(form) === 'sam') {
            const n = samOne(form, rnd, g, parts, detectLang() === 'ko');
            if (n.pieces.length === 1) { n.frags = n.pieces[0].frags; n.branch = n.pieces[0].branch; delete n.pieces; }
            return n;
        }
        const fam = parts.includes('family') ? koFamily(rnd, form.fixedFamily, koFamRatio(form)) : null;
        const ko = detectLang() === 'ko';
        // v0.2.73: Goryeo–Joseon names — today's family names, old given names, hanja only.
        if (koEra(form) === 'joseon') {
            const n = joFinish(fam, joGiven(g, rnd, fam ? fam.h : '', fam ? fam.z : ''), g, ko);
            if (n.pieces.length === 1) { n.frags = n.pieces[0].frags; n.branch = n.pieces[0].branch; delete n.pieces; }
            return n;
        }
        const kinds = koKinds(form);
        const pure = kinds.includes('pure') && (!kinds.includes('hanja') || rnd() < 0.5);
        const n = pure ? koFinishPure(fam, koPure(g, rnd, fam ? fam.h : ''), g, ko) : koFinish(fam, koGiven(g, rnd, fam ? fam.h : ''), g, ko);
        if (n.pieces.length === 1) { n.frags = n.pieces[0].frags; delete n.pieces; }
        return n;
    }
    // 🔄 on one part of a Korean name: a new family name, or a new given name of the same gender.
    function koreanPiece(src, k, form, avoid = [], rnd = Math.random) {
        const p = src.pieces?.[k];
        if (!p || p.fixed || !src.kor) return null;
        const ko = !/^[A-Za-z]/.test(src.name);
        const g = src.gender === 'm' || src.gender === 'f' ? src.gender : genderOf(form, rnd);
        const banned = new Set([p.text, ...avoid].map(a => String(a).toLowerCase()));
        if (src.kor.zh) return chinesePiece(src, p, g, banned, rnd, form);
        if (src.kor.jp) return japanesePiece(src, p, g, banned, rnd, form);
        if (src.kor.era === 'sam') return samPiece(src, p, g, banned, rnd);
        if (src.kor.era === 'joseon') return joPiece(src, p, g, banned, rnd, form);
        const famNow = KO_FAMILY.find(x => x.z === src.kor.famZ);
        const givenNow = (src.kor.chars || []).map(t => KO_GIVEN.find(c => c.t === t)).filter(Boolean);
        const pureNow = src.kor.pure ? KO_PURE.find(c => c.h === src.kor.pure) : null;
        for (let i = 0; i < 40; i++) {
            const fam = p.role === 'family' ? koFamily(rnd, '', koFamRatio(form)) : famNow;
            if (src.kor.pure) {
                const pn = p.role === 'given' ? koPure(g, rnd, famNow ? famNow.h : '') : pureNow;
                if (!fam || !pn) return null;
                if (fam.h.slice(-1) === pn.h[0] || KO_PURE_NOT.has(fam.h + pn.h)) continue;
                const n = koFinishPure(fam, pn, g, ko);
                const next = n.pieces.find(q => q.role === p.role);
                if (banned.has(next.text.toLowerCase())) continue;
                return { piece: next, kor: n.kor, name: n.name };
            }
            const given = p.role === 'given' ? koGiven(g, rnd, famNow ? famNow.h : '') : givenNow;
            if (fam && given.length === 2 && fam.h.slice(-1) === given[0].rd) continue;
            if (!fam || given.length !== 2) return null;
            const n = koFinish(fam, given, g, ko);
            const next = n.pieces.find(q => q.role === p.role);
            if (banned.has(next.text.toLowerCase())) continue;
            return { piece: next, kor: n.kor, name: n.name };
        }
        return null;
    }
    // ---------- v0.2.71: Three Kingdoms era names (삼국풍) — 을지온부, 해무달, 목소희 ----------
    // Family names of that time (Goguryeo, Baekje, Silla): "hanja=hangul=Latin". Picked evenly.
    const KO_SAM_FAMILY = '高=고=Go;乙支=을지=Eulji;淵=연=Yeon;明臨=명림=Myeongnim;乙=을=Eul;解=해=Hae;扶餘=부여=Buyeo;沙=사=Sa;眞=진=Jin;木=목=Mok;國=국=Guk;劦=협=Hyeop;苩=백=Baek;黑齒=흑치=Heukchi;沙宅=사택=Sataek;金=김=Kim;朴=박=Park;昔=석=Seok;薛=설=Seol;崔=최=Choi;裵=배=Bae;孫=손=Son'
        .split(';').map(x => { const [z, h, r] = x.split('='); return { z, h, r }; });
    // Given-name syllables with an old feel: "hanja=sound=place=gender=English=Korean".
    // place 1 = first, 2 = last, m = middle of three, b = first or middle.
    const KO_SAM_GIVEN = [
        // first
        '乙=을=1=c=second=둘째', '居=거=b=m=dwell=살다', '溫=온=1=c=warm=따뜻한', '階=계=1=m=step=섬돌', '黑=흑=1=m=black=검은',
        '異=이=1=m=different=남다른', '斯=사=b=c=this=이', '比=비=b=c=match=견주다', '官=관=1=m=office=벼슬', '素=소=1=c=plain white=흰 바탕',
        '豆=두=1=c=bean=콩', '阿=아=1=c=hill=언덕', '加=가=1=c=add=더하다', '武=무=1=m=martial=굳센', '天=천=1=c=heaven=하늘',
        '智=지=1=c=wisdom=슬기', '寶=보=1=f=treasure=보배', '明=명=1=c=bright=밝은',
        '春=춘=1=c=spring=봄', '好=호=1=c=fine=좋은', '于=우=1=m=go=가다', '伊=이=1=c=that one=저',
        '仁=인=1=c=kindness=어짊', '弓=궁=1=m=bow=활', '舍=사=1=c=house=집', '貴=귀=1=c=noble=귀한', '芳=방=1=f=fragrant=꽃다운',
        // middle of three
        '多=다=m=c=many=많은', '柒=칠=m=m=lacquer=옻', '支=지=m=c=branch=가지', '令=령=m=c=command=명령', '西=서=m=c=west=서녘', '羅=라=m=c=spread=벌이다',
        // last
        '夫=부=2=m=man=사내', '文=문=2=m=writing=글월', '德=덕=2=c=virtue=큰 덕', '忠=충=2=m=loyal=충성', '達=달=2=m=reach=통하다',
        '宗=종=2=m=root=마루', '含=함=2=m=hold=머금다', '昌=창=2=m=thrive=창성하다', '信=신=2=m=trust=믿음', '首=수=2=m=head=머리',
        '知=지=2=c=know=알다', '興=흥=2=m=rise=일어나다', '伯=백=2=m=eldest=맏이', '虎=호=2=m=tiger=범', '勿=물=2=m=do not=말다',
        '姬=희=2=f=lady=여인', '花=화=2=f=flower=꽃', '明=명=2=f=bright=밝은', '曼=만=2=f=graceful=고운', '蘇=소=2=f=revive=되살아나다',
    ].map(x => { const [t, rd, pos, g, en, ko] = x.split('='); return { t, rd, pos, g, en, ko }; });
    // Given names of famous people of that time (and a few later), left out so a name doesn't read as them.
    // Also words. Checked on each two-syllable stretch of the given name.
    const KO_SAM_NOT = new Set([
        '가라 지물 사만 지만 계백 온달 관창 을지 거칠 소서 무령 천명 보희 지소 선덕 문희 비담 알천 우로 답부 춘추 유신 문덕 사다 이사 연수 가부 가수 가신 가지 가창 가호 가문 가물 거부 거수 거지 거물 거창 거문 계부 계수 관문 관부',
        '관수 관종 궁수 궁지 궁문 귀문 귀부 귀신 귀지 두부 두문 두창 두충 두달 명문 명물 명백 명부 명수 명종 명지 명창 명함 무수 무신 무지 무함 비문 비수 비지 비창 비호 사달 사문 사물 사백 사부 사수 사신 사지',
        '사창 소문 소수 소신 소지 아물 아부 아지 아함 아호 온수 온종 우문 우물 우수 우호 이달 이문 이물 이백 이부 이수 이종 이지 인덕 인문 인물 인부 인수 인신 인종 인지 지달 지덕 지문 지부 지수 지신 천덕 천문',
        '천부 천수 천신 천지 천창 춘호 춘수 춘부 호수 호신 흑백 다수 다신 다지 다함 다만 다소 칠백 라지 서문 서부 서수 서신 서지 서창 서함 서호 서화 서명 서희 가희 가명 가만 가소 귀화 귀소 두만 명희 명화 명소',
        '방화 방명 방만 방지 보화 보지 비화 비명 비만 비소 사화 사명 사소 소희 소화 소명 소만 아명 온화 이화 이명 이만 인희 인화 인명 지희 지명 천만 춘희 춘화 호화 호명 호소 가사 가령 가이 가다 귀가 귀사 두령',
        '두서 명가 명령 명사 명이 방가 방비 방사 방아 보다 보라 보아 보이 비가 비라 비사 비서 사가 사라 사령 사비 사서 사이 소다 소라 소비 소사 소령 소아 소이 아가 아다 아령 아비 아사 아서 아이 온다 을사 이가',
        '이다 이라 이비 이서 인가 인다 인사 지가 지다 지라 지령 지사 지서 천사 천이 호가 호령 호사 호서 거라 거사 계비 계사 관가 관비 관사 관서 관아 관이 궁사 궁서 궁이 귀비 무가 무거 무비 무사 무서 무아 사거',
        '우거 우라 우비 우사 우아 우이 이거 지칠 천거 흑사 박사 석사 목사 진사 국사 고사 해이 고지 백지 국지 해지 진지 배아 연아 고아 설비 설사 고가 진가 연가 국가 해가 연비 고비 연지 사아',
    ].join(' ').split(' '));
    // ---------- v0.2.73: Goryeo–Joseon era names (고려·조선풍) — 정학수, 윤옥란, 송월향 ----------
    // Given-name syllables with an old scholar-family feel (men) and the old endings of women's names
    // (-옥, -향, -월, -례: left out of the Three Kingdoms list as too late for it). "hanja=sound=place=gender=English=Korean",
    // place 1 = first, 2 = last, b = either. Family names are today's (KO_FAMILY), with the family-name ratio chip.
    const KO_JO_GIVEN = [
        // men, first
        '學=학=1=m=learning=배우다', '致=치=1=m=achieve=이루다', '應=응=1=m=answer=응하다', '尙=상=1=m=esteem=숭상하다', '在=재=1=m=be present=있다',
        '聖=성=1=m=sage=성인', '弘=홍=1=m=broad=넓다', '得=득=1=m=gain=얻다', '啓=계=1=m=open=열다', '光=광=1=m=light=빛',
        '宗=종=1=m=root=마루', '命=명=1=m=fate=목숨', '泰=태=1=m=great=크다', '義=의=1=m=right=옳다', '秉=병=1=m=hold=잡다',
        '時=시=1=m=time=때', '元=원=1=m=origin=으뜸', '世=세=1=m=world=세상', '萬=만=1=m=ten thousand=일만', '大=대=1=m=great=크다',
        '龍=용=1=m=dragon=용', '孝=효=1=c=filial piety=효도', '允=윤=1=c=sincere=진실로', '英=영=1=c=flower=꽃부리',
        // men, last
        '洙=수=2=m=riverside=물가', '植=식=2=m=plant=심다', '奎=규=2=m=star=별', '煥=환=2=m=shine=빛나다', '錫=석=2=m=bestow=주다',
        '謙=겸=2=m=humble=겸손하다', '默=묵=2=m=silent=잠잠하다', '淳=순=2=m=simple=순박하다', '根=근=2=m=root=뿌리', '源=원=2=m=source=근원',
        '鎬=호=2=m=bright=빛나다', '濟=제=2=m=help=건지다', '道=도=2=m=way=길', '基=기=2=m=foundation=터', '彦=언=2=m=scholar=선비',
        '甫=보=2=m=man=사내', '翼=익=2=m=wing=날개', '漢=한=2=m=great river=한수', '赫=혁=2=m=bright=빛나다', '章=장=2=m=writing=글',
        '厚=후=2=m=generous=두텁다', '龍=룡=2=m=dragon=용', '萬=만=2=m=ten thousand=일만',
        // either, both
        '德=덕=b=c=virtue=큰 덕', '福=복=b=c=fortune=복', '吉=길=b=c=lucky=길하다', '敬=경=b=c=respect=공경', '仁=인=b=c=kindness=어짊',
        // women, first
        '銀=은=1=f=silver=은', '美=미=1=f=beautiful=아름답다', '善=선=1=f=good=착하다', '春=춘=1=f=spring=봄', '淑=숙=1=f=graceful=맑다',
        '金=금=1=f=gold=쇠', '彩=채=1=f=color=채색', '鳳=봉=1=f=phoenix=봉황', '桂=계=1=f=cinnamon tree=계수나무', '愛=애=1=f=love=사랑',
        '小=소=1=f=small=작다', '明=명=1=f=bright=밝다', '蓮=연=1=f=lotus=연꽃',
        // women, last
        '香=향=2=f=fragrance=향기', '珠=주=2=f=pearl=구슬', '月=월=2=f=moon=달', '娘=낭=2=f=maiden=아가씨', '禮=례=2=f=courtesy=예도',
        '蘭=란=2=f=orchid=난초', '粉=분=2=f=powder=가루', '丹=단=2=f=red=붉다', '姬=희=2=f=lady=여인', '花=화=2=f=flower=꽃',
        '仙=선=2=f=immortal=신선', '心=심=2=f=heart=마음', '蓮=련=2=f=lotus=연꽃',
        // women, both
        '玉=옥=b=f=jade=구슬', '梅=매=b=f=plum blossom=매화', '貞=정=b=f=upright=곧다', '順=순=b=f=gentle=순하다',
    ].map(x => { const [t, rd, pos, g, en, ko] = x.split('='); return { t, rd, pos, g, en, ko }; });
    // Words and famous people's given names (and a few family + first syllable words: 김치, 박복), left out.
    const KO_JO_NOT = new Set([
        '학식 학원 학제 학도 학보 학장 학기 학익 치수 치석 치환 치근 치한 치장 치원 치기 응수 응원 응석 응보 상식 상제 상기 상한 상장 상복 상경 상인 상순',
        '재수 재규 재석 재원 재기 재인 성원 성도 성기 성장 성룡 성덕 성경 성인 홍수 홍도 홍보 홍익 홍만 득도 계수 계원 계제 계도 계기 계보 계장',
        '광석 광원 광도 광기 광언 광장 광복 광경 광인 종식 종제 종기 종언 종장 종복 명석 명제 명도 명기 명언 명장 명복 명인 태도 태기 태장 태후 태만',
        '의수 의식 의석 의원 의제 의도 의기 의장 의복 의경 의인 병환 병석 병원 병기 병장 병후 병만 병인 시식 시원 시호 시제 시도 시기 시보 시한 시장 시경 시인',
        '원수 원석 원근 원제 원기 원한 원장 원만 원복 원인 세수 세제 세도 세기 세후 만원 만도 만기 만한 만장 만인 대수 대식 대원 대제 대도 대기 대한 대장 대만 대덕 대인',
        '용제 용도 용기 용언 용한 용인 효수 효석 효도 효심 윤석 윤기 윤복 영원 영한 영장 덕후 덕만 덕분 복수 복식 복근 복원 복제 복도 복기 복장 복덕 복분 복선',
        '경호 경제 경도 경기 경보 경장 경복 경인 경향 경례 경단 경선 경련 경매 인수 인식 인근 인원 인도 인기 인장 인후 인주 인분 인단 인선 인심 인정',
        '영향 영화 영매 영정 은덕 은인 은단 은화 미덕 미복 미인 미분 미심 미련 선덕 선인 선례 선분 선단 선화 선심 선매 선정 춘향 춘분 춘화 춘정',
        '숙덕 숙주 숙련 금주 금단 금화 봉길 봉인 봉분 봉화 봉선 계주 계월 계란 계분 계단 계정 애인 애화 애매 애정 소복 소경 소인 소주 소월 소란 소분 소화 소심 소련 소매',
        '명월 명란 명분 명단 명심 명주 연인 연월 연례 연분 연단 연옥 옥정 매복 매인 매주 매분 매정 정복 정경 정인 정향 정월 정낭 정례 정분 정희 정련 순경 순례 순정',
        '김치 박복 주인 고기 노인 장인 장기',
    ].join(' ').split(' '));
    function joBad(h) {
        for (let i = 0; i + 2 <= h.length; i++) if (KO_JO_NOT.has(h.slice(i, i + 2)) || KO_NOT_NAMES.has(h.slice(i, i + 2))) return true;
        return false;
    }
    function joGiven(g, rnd, famH = '', famZ = '') {
        const fit = c => c.g === 'c' || c.g === g;
        const firsts = KO_JO_GIVEN.filter(c => (c.pos === '1' || c.pos === 'b') && fit(c));
        const lasts = KO_JO_GIVEN.filter(c => (c.pos === '2' || c.pos === 'b') && fit(c));
        let out = [];
        for (let i = 0; i < 40; i++) {
            out = [pick(firsts, rnd), pick(lasts, rnd)];
            if (out[0].rd === out[1].rd || out[0].t === out[1].t) continue;
            const h = out[0].rd + out[1].rd;
            if (famH && famH.slice(-1) === out[0].rd) continue;
            // 金金仙: not the family name's own hanja again.
            if (famZ && out.some(c => famZ.includes(c.t))) continue;
            if (joBad(h) || (famH && KO_JO_NOT.has(famH.slice(-1) + out[0].rd))) continue;
            return out;
        }
        return out;
    }
    // Same shape as today's names (Jeong Hak-su), marked with the era.
    function joFinish(fam, given, g, ko) {
        const n = koFinish(fam, given, g, ko);
        n.kor.era = 'joseon';
        n.pieces.find(q => q.role === 'given').branch = 'joseon';
        return n;
    }
    function joPiece(src, p, g, banned, rnd, form) {
        const famNow = src.kor.famZ ? KO_FAMILY.find(x => x.z === src.kor.famZ) || { z: src.kor.famZ, h: src.kor.famH, r: src.kor.famR } : null;
        const givenNow = src.pieces.find(q => q.role === 'given').frags.map(f => ({ t: f.t, rd: f.rd, en: f.en, ko: f.ko }));
        const ko = !/^[A-Za-z]/.test(src.name);
        for (let i = 0; i < 40; i++) {
            const fam = p.role === 'family' ? koFamily(rnd, '', koFamRatio(form)) : famNow;
            const given = p.role === 'given' ? joGiven(g, rnd, famNow ? famNow.h : '', famNow ? famNow.z : '') : givenNow;
            if (!fam || given.length !== 2) return null;
            if (fam.h.slice(-1) === given[0].rd || KO_JO_NOT.has(fam.h.slice(-1) + given[0].rd) || given.some(c => fam.z.includes(c.t))) continue;
            const n = joFinish(fam, given, g, ko);
            const next = n.pieces.find(q => q.role === p.role);
            if (banned.has(next.text.toLowerCase())) continue;
            return { piece: next, kor: n.kor, name: n.name };
        }
        return null;
    }
    const KO_ERAS = ['now', 'sam', 'joseon'];
    function koEra(form = {}) {
        return KO_ERAS.includes(form.koEra) ? form.koEra : 'now';
    }
    function samBad(h) {
        for (let i = 0; i + 2 <= h.length; i++) if (KO_SAM_NOT.has(h.slice(i, i + 2)) || KO_NOT_NAMES.has(h.slice(i, i + 2))) return true;
        return KO_SAM_NOT.has(h);
    }
    function samFamily(rnd, fixed = '') {
        const want = String(fixed || '').trim().toLowerCase();
        if (want) {
            const f = KO_SAM_FAMILY.find(x => x.h === want || x.z === want || x.r.toLowerCase() === want)
                || KO_FAMILY.find(x => x.h === want || x.z === want || x.r.toLowerCase() === want);
            if (f) return { z: f.z, h: f.h, r: f.r, fixed: true };
        }
        return pick(KO_SAM_FAMILY, rnd);
    }
    function samGiven(g, rnd, famH = '') {
        const fit = c => c.g === 'c' || c.g === g;
        const firsts = KO_SAM_GIVEN.filter(c => (c.pos === '1' || c.pos === 'b') && fit(c));
        const mids = KO_SAM_GIVEN.filter(c => (c.pos === 'm' || c.pos === 'b') && fit(c));
        const lasts = KO_SAM_GIVEN.filter(c => c.pos === '2' && fit(c));
        let out = [];
        // About one in four has three syllables (사다함, 소서노 shape), but not after a two-syllable family name.
        const three = famH.length < 2 && rnd() < 0.25;
        for (let i = 0; i < 40; i++) {
            out = three ? [pick(firsts, rnd), pick(mids, rnd), pick(lasts, rnd)] : [pick(firsts, rnd), pick(lasts, rnd)];
            const h = out.map(c => c.rd).join('');
            if (new Set(out.map(c => c.rd)).size < out.length) continue;
            // 을지을부, 고고덕: no family syllable again in the given name.
            if (famH && [...h].some(ch => famH.includes(ch))) continue;
            if (samBad(h) || (famH && samBad(famH.slice(-1) + h[0]))) continue;
            return out;
        }
        return out;
    }
    // Old names are written whole in Latin letters, as history books do: Eulji Mundeok, Yeon Gaesomun.
    function samRoman(word) {
        const s = [...String(word)].map(ch => { const p = koParts(ch); return p ? KO_INI[p.i] + KO_MED[p.m] + KO_FIN[p.f] : ch; }).join('');
        return s ? s[0].toUpperCase() + s.slice(1) : s;
    }
    function samFinish(fam, given, g, ko) {
        const givenH = given.map(c => c.rd).join('');
        const givenZ = given.map(c => c.t).join('');
        const givenR = samRoman(givenH);
        const kor = { givenH, givenZ, givenR, hangul: givenH, hanja: givenZ, roman: givenR, era: 'sam' };
        const pieces = [];
        if (fam) {
            Object.assign(kor, { famH: fam.h, famZ: fam.z, famR: fam.r, hangul: fam.h + givenH, hanja: fam.z + givenZ, roman: `${fam.r} ${givenR}` });
            pieces.push({ role: 'family', text: ko ? fam.h : fam.r, frags: [{ t: fam.z, rd: fam.h, en: 'family name', ko: '성씨' }], ...(fam.fixed ? { fixed: true } : {}) });
        }
        pieces.push({ role: 'given', text: ko ? givenH : givenR, frags: given.map(c => ({ t: c.t, rd: c.rd, en: c.en, ko: c.ko })), branch: 'sam' });
        kor.chars = given.map(c => c.t);
        return { name: ko ? kor.hangul : kor.roman, kor, pieces, root: 'korean', cache: true, kind: 'common', gender: g };
    }
    function samOne(form, rnd, g, parts, ko) {
        const fam = parts.includes('family') ? samFamily(rnd, form.fixedFamily) : null;
        return samFinish(fam, samGiven(g, rnd, fam ? fam.h : ''), g, ko);
    }
    // 🔄 on one part of a Three Kingdoms name.
    function samPiece(src, p, g, banned, rnd) {
        const famNow = src.kor.famZ ? { z: src.kor.famZ, h: src.kor.famH, r: src.kor.famR } : null;
        const givenNow = src.pieces.find(q => q.role === 'given').frags.map(f => ({ t: f.t, rd: f.rd, en: f.en, ko: f.ko }));
        const ko = !/^[A-Za-z]/.test(src.name);
        for (let i = 0; i < 40; i++) {
            const fam = p.role === 'family' ? pick(KO_SAM_FAMILY, rnd) : famNow;
            const given = p.role === 'given' ? samGiven(g, rnd, famNow ? famNow.h : '') : givenNow;
            if (!fam || !given.length) return null;
            if (given.some(c => fam.h.includes(c.rd)) || samBad(fam.h.slice(-1) + given[0].rd)) continue;
            const n = samFinish(fam, given, g, ko);
            const next = n.pieces.find(q => q.role === p.role);
            if (banned.has(next.text.toLowerCase())) continue;
            return { piece: next, kor: n.kor, name: n.name };
        }
        return null;
    }
    // v0.2.60: native Korean (순우리말) given names, whole words: "hangul=gender=English meaning=Korean meaning".
    // No hanja, so they are written in Hangul and Latin letters only.
    const KO_PURE = [
        '하늘=c=sky=하늘',
        '가온=c=the middle=가운데, 중심',
        '한결=c=always the same=한결같은',
        '누리=c=the world=세상',
        '다솜=f=love (old word)=사랑(옛말)',
        '나래=f=wings=날개',
        '보람=c=a worthwhile result=보람',
        '슬기=f=wisdom=슬기',
        '새봄=f=new spring=새봄',
        '한빛=c=great light=큰 빛',
        '가람=c=river (old word)=강(옛말)',
        '솔=c=pine=소나무',
        '별=c=star=별',
        '아라=f=sea (old word)=바다(옛말)',
        '단비=f=welcome rain=꼭 필요할 때 오는 비',
        '바다=c=sea=바다',
        '노을=c=evening glow=노을',
        '다온=c=all good things come=좋은 일이 다 오는',
        '라온=c=joyful (old word)=즐거운(옛말)',
        '한울=c=great fence; the universe=큰 울타리, 온 세상',
        '해솔=c=sun and pine=해와 소나무',
        '늘봄=f=always spring=늘 봄',
        '여울=f=shallow rapids=여울',
        '샛별=f=morning star=새벽 별',
        '한솔=c=great pine=큰 소나무',
        '푸름=c=greenness=푸름',
        '푸른=c=blue-green=푸른',
        '새벽=c=dawn=새벽',
        '아침=c=morning=아침',
        '해든=c=sunlit=해가 드는',
        '해밀=c=clear sky after rain=비 갠 뒤 맑은 하늘',
        '윤슬=f=sparkling ripples=반짝이는 잔물결',
        '미리내=f=the Milky Way=은하수',
        '온새미=c=whole, unbroken=가르지 않은 온전한',
        '도담=c=sturdy and healthy=야무지고 탐스러운',
        '나무=c=tree=나무',
        '구름=c=cloud=구름',
        '바람=c=wind; a wish=바람',
        '결=c=grain, texture=나뭇결',
        '한별=c=great star=큰 별',
        '마루=c=ridge, summit=꼭대기',
        '미르=m=dragon (old word)=용(옛말)',
        '한길=m=great road=큰길',
        '힘찬=m=strong, full of strength=힘찬',
        '굳센=m=firm and strong=굳센',
        '우람=m=grand, mighty=우람한',
        '바름=m=rightness=바름',
        '이든=m=kind and wise (old word)=착하고 어진(옛말)',
        '한가람=m=great river=큰 강',
        '찬솔=m=full-grown pine=가득 자란 소나무',
        '든솔=m=sturdy pine=든든한 소나무',
        '한뫼=m=great mountain=큰 산',
        '뫼=m=mountain (old word)=산(옛말)',
        '벼리=m=the main rope; the gist=그물 벼리, 으뜸',
        '한얼=m=great spirit=큰 얼',
        '알찬=m=full, solid=알찬',
        '이슬=f=dew=이슬',
        '아름=f=beauty=아름다움',
        '초롱=f=bright-eyed; lantern=초롱초롱한',
        '고운=f=lovely=고운',
        '소담=f=plump and pleasing=소담스러운',
        '빛나=f=shining=빛나는',
        '새롬=f=newness=새로움',
        '잎새=f=leaf=잎',
        '버들=f=willow=버드나무',
        '보라=f=purple=보라',
        '나리=f=lily=나리꽃',
        '다래=f=hardy kiwi=다래',
        '산들=f=gentle (of a breeze)=산들바람처럼',
        '봄=f=spring=봄',
        '하나=f=one; only one=하나',
        '가을=f=autumn=가을',
        '예슬=f=pretty and wise=예쁘고 슬기로운',
        '아롱=f=shimmering=아롱아롱한',
        '방울=f=little bell=방울',
    ].map(x => { const [h, g, en, ko] = x.split('='); return { h, g, en, ko }; });
    const KO_PURE_NOT = new Set('감나무 소나무 배나무 피바다 피구름 신바람 강바람 은방울 금방울'.split(' '));
    const KO_KINDS = ['hanja', 'pure'];
    function pickedKoKinds(form = {}) {
        return Array.isArray(form.koKinds) ? form.koKinds.filter(x => KO_KINDS.includes(x)) : ['hanja'];
    }
    function koKinds(form = {}) {
        const k = pickedKoKinds(form);
        return k.length ? k : ['hanja'];
    }
    function koPure(g, rnd, famH = '') {
        const list = KO_PURE.filter(c => c.g === 'c' || c.g === g);
        let p;
        for (let i = 0; i < 40; i++) {
            p = pick(list, rnd);
            // 한한결, 노노을: the family syllable again at once.
            if (famH && famH.slice(-1) === p.h[0]) continue;
            // Family + name that make an everyday word (소나무 pine tree, 피바다 sea of blood).
            if (famH && KO_PURE_NOT.has(famH + p.h)) continue;
            return p;
        }
        return p;
    }
    function koFinishPure(fam, p, g, ko) {
        const givenH = p.h, givenR = koRoman(p.h);
        const kor = { givenH, givenR, hangul: givenH, roman: givenR, pure: p.h };
        const pieces = [];
        if (fam) {
            Object.assign(kor, { famH: fam.h, famZ: fam.z, famR: fam.r, ...(fam.rare ? { rare: true } : {}), hangul: fam.h + givenH, roman: `${fam.r} ${givenR}` });
            pieces.push({ role: 'family', text: ko ? fam.h : fam.r, frags: [{ t: fam.z, rd: fam.h, en: 'family name', ko: '성씨' }], ...(fam.fixed ? { fixed: true } : {}) });
        }
        pieces.push({ role: 'given', text: ko ? givenH : givenR, frags: [{ t: p.h, en: p.en, ko: p.ko }], branch: 'pure' });
        return { name: ko ? kor.hangul : kor.roman, kor, pieces, root: 'korean', cache: true, kind: 'common', gender: g };
    }
    // ---------- v0.2.63: Korean places (hanja): [describing syllable] + [thing in nature] + [ending] ----------
    // 白 + 雲 + 山 → 백운산. "hanja=sound=English=Korean". The ending says what kind of place it is.
    const KO_PLACE_MOD = [
        '靑=청=blue=푸른', '白=백=white=흰', '金=금=gold=금', '銀=은=silver=은', '黃=황=yellow=누런', '碧=벽=jade-green=푸른 옥빛',
        '南=남=south=남녘', '北=북=north=북녘', '東=동=east=동녘', '西=서=west=서녘', '上=상=upper=위', '下=하=lower=아래', '中=중=middle=가운데',
        '大=대=great=큰', '小=소=small=작은', '新=신=new=새', '古=고=old=옛', '長=장=long=긴', '安=안=peaceful=편안한', '平=평=level=평평한',
        '永=영=lasting=오랜', '光=광=bright=빛나는', '華=화=splendid=빛나는', '明=명=clear=밝은', '玉=옥=jade=옥', '仙=선=immortal=신선',
        '雙=쌍=twin=쌍', '三=삼=three=셋', '五=오=five=다섯', '九=구=nine=아홉', '千=천=thousand=천', '萬=만=ten thousand=만',
    ].map(x => { const [t, rd, en, ko] = x.split('='); return { t, rd, en, ko }; });
    const KO_PLACE_NAT = [
        '雲=운=cloud=구름', '松=송=pine=소나무', '石=석=stone=돌', '月=월=moon=달', '巖=암=rock=바위', '鶴=학=crane=학', '龍=룡=dragon=용',
        '鳳=봉=phoenix=봉황', '梅=매=plum blossom=매화', '竹=죽=bamboo=대나무', '花=화=flower=꽃', '水=수=water=물', '泉=천=spring=샘',
        '陽=양=sunlight=볕', '珠=주=pearl=구슬', '星=성=star=별', '日=일=sun=해', '風=풍=wind=바람', '田=전=field=밭', '源=원=source=근원',
        '蓮=련=lotus=연꽃', '鹿=록=deer=사슴', '桃=도=peach=복숭아', '柳=류=willow=버들', '菊=국=chrysanthemum=국화', '霞=하=mist=노을',
        '波=파=wave=물결', '沙=사=sand=모래', '露=로=dew=이슬', '溪=계=brook=시내',
    ].map(x => { const [t, rd, en, ko] = x.split('='); return { t, rd, en, ko }; });
    // Endings: "hanja=sound=English=Korean=place kinds=weight[=admin]". An admin unit (里, 洞, 邑) gets a
    // hyphen in Latin letters (Bukson-ri), as on road signs.
    const KO_PLACE_END = [
        '山=산=mountain=산=mountain=4', '峰=봉=peak=봉우리=mountain=1', '嶺=령=mountain pass=고개=mountain=1', '岳=악=crag=큰 산=mountain=1',
        '江=강=river=강=water=3', '川=천=stream=내=water=2', '湖=호=lake=호수=water=2', '池=지=pond=못=water=1', '溪=계=brook=시내=water/forest=1', '淵=연=deep pool=소=water=1',
        '島=도=island=섬=sea=3', '海=해=sea=바다=sea=3', '灣=만=bay=물굽이=sea=1', '浦=포=inlet=포구=sea/transit/town=2', '串=곶=cape=곶=sea=1', '臺=대=cliff terrace=높은 터=sea/park=1',
        '里=리=village=마을=town=3=admin', '洞=동=neighbourhood=동네=town=2=admin', '村=촌=hamlet=마을=town=1', '邑=읍=town=고을=town/city=1=admin', '谷=곡=valley=골짜기=town/forest=1', '坪=평=plain=들=town/park=1',
        '州=주=province=고을=city/region=3', '城=성=walled town=성=city/fort=2', '原=원=plain=벌판=city/region=1', '國=국=country=나라=region=1',
        // v0.2.65: street names as road-name addresses today (중앙로, 평화대로, 매화길), written Jungang-ro.
        '路=로=road=길=street=3=road', '大路=대로=boulevard=큰길=street=1=road', '길=길=street=길=street=2=road',
        '寺=사=temple=절=building=2', '館=관=hall=집=building=1', '堂=당=hall=집=building=1', '閣=각=pavilion=누각=building=1', '樓=루=tower=다락집=building=1', '亭=정=pavilion=정자=building/park=1', '宮=궁=palace=궁궐=building=1',
        '驛=역=station=역=transit=2', '港=항=port=항구=transit=2', '津=진=ferry=나루=transit=1',
        '園=원=garden=동산=park=2',
        '林=림=forest=숲=forest=2',
        '鎭=진=garrison=진영=fort=1', '堡=보=fort=작은 성=fort=1', '營=영=camp=군영=fort=1',
        '寺址=사지=temple site=절터=ruins=2', '城址=성지=fortress site=성터=ruins=1',
        // v0.2.65: abandoned places, so ruins aren't only heritage sites.
        '廢村=폐촌=abandoned village=버려진 마을=ruins=1', '廢城=폐성=abandoned fortress=버려진 성=ruins=1', '廢鑛=폐광=abandoned mine=버려진 광산=ruins=1',
    ].map(x => { const [t, rd, en, ko, kinds, w, flag] = x.split('='); return { t, rd, en, ko, kinds: kinds.split('/'), w: Number(w), ...(flag === 'admin' ? { admin: true } : {}), ...(flag === 'road' ? { road: true } : {}) }; });
    // v0.2.65: two-syllable words common in today's road names; on a street board about half the names use one.
    const KO_STREET_WORD = [
        '中央=중앙=center=가운데', '平和=평화=peace=평화', '文化=문화=culture=문화', '繁榮=번영=prosperity=번영', '希望=희망=hope=희망',
        '市民=시민=citizens=시민', '驛前=역전=station front=역 앞', '公園=공원=park=공원', '市場=시장=market=시장', '江邊=강변=riverside=강가',
        '海岸=해안=coast=바닷가', '大學=대학=university=대학', '幸福=행복=happiness=행복', '未來=미래=future=미래',
    ].map(x => { const [t, rd, en, ko] = x.split('='); return { t, rd, en, ko, word: true }; });
    // Stems and names that are everyday words (전산 computing, 소주 soju, 남매 siblings…), filled from a full listing.
    const KO_PLACE_NOT = new Set([
        '하림 청원 청국 청하 청사 청일 백화 백수 백주 백성 백일 백전 백원 백로 금월 금화 금수 금주 금성 금일 금전 은화 은전 은사 황송 황천 황국 황하 황사 벽화 남매',
        '남성 남하 남파 북송 북파 동학 동화 동양 동성 동일 동전 동원 동류 동파 동사 동계 서운 서학 서화 서수 서양 서성 서류 서사 서로 상봉 상수 상주 상전 상원',
        '상도 상류 상하 상사 하수 하천 하양 하원 하도 하류 하사 하계 중학 중매 중화 중주 중성 중일 중풍 중전 중도 중류 중국 중사 중계 대학 대화 대수 대양 대주',
        '대성 대일 대전 대원 대련 대도 대류 대국 대하 대파 대사 대로 소송 소학 소매 소화 소수 소주 소일 소풍 소원 소련 소파 소로 소계 신학 신봉 신화 신수 신성',
        '신전 신원 신도 신하 신파 신사 고운 고매 고수 고양 고성 고전 고원 고도 고국 고파 고사 고로 장송 장학 장화 장수 장성 장전 장원 장류 장국 장하 장사 장로',
        '안수 안주 안일 안전 안도 평화 평수 평일 평전 평원 영매 영화 영수 영양 영성 영전 영원 영국 영하 영사 영계 광석 광학 광원 광파 화석 화학 화성 화풍 화전',
        '화원 화류 화사 화로 명석 명암 명화 명수 명주 명성 명사 명계 옥수 옥사 선봉 선수 선천 선주 선풍 선전 선원 선도 선사 선로 쌍수 삼월 삼매 삼수 삼천 삼주',
        '삼성 삼일 삼류 삼국 오월 오죽 오수 오천 오일 오전 오도 오류 구운 구석 구월 구매 구수 구천 구성 구전 구원 구도 구류 구하 구사 천주 천성 천일 천원 천국',
        '천하 천사 만화 만주 만성 만일 만원 만류 만국 만사 운동 운영 운항 송해 송가 송사 송진 송영 석연 석가 석사 석관 석궁 석영 월동 월가 월보 암산 암호 암만',
        '학령 학계 학연 학도 학대 학동 학원 학사 학당 학보 용지 용도 용해 용사 용역 봉지 봉사 매연 매도 매해 매대 매주 매국 매사 매각 매정 매진 죽도 죽사 화산',
        '화강 화해 화포 화대 화평 화가 화보 수산 수령 수강 수천 수호 수지 수도 수해 수만 수포 수리 수동 수평 수주 수성 수국 수로 수사 수당 수정 수역 수영 천연',
        '천만 천대 천당 천정 천진 양산 양봉 양호 양계 양도 양해 양곡 양주 양성 양국 양궁 양보 주지 주연 주도 주해 주로 주가 주사 주관 주당 주정 주역 성령 성악',
        '성호 성지 성도 성대 성원 성가 성사 성당 성역 일호 일지 일만 일대 일리 일동 일촌 일주 일원 일가 일관 일당 일각 일정 일진 일보 풍악 풍만 풍성 풍로 풍진',
        '전산 전령 전지 전도 전해 전동 전성 전원 전국 전사 전역 전진 전보 원령 원천 원만 원리 원동 원곡 원로 원가 원정 연산 연봉 연령 연호 연지 연계 연연 연도',
        '연대 연동 연주 연원 연로 연가 연사 연관 연루 연정 연역 연보 녹봉 녹지 녹각 도산 도령 도강 도포 도대 도리 도읍 도주 도로 도가 도사 도루 도보 유산 유령',
        '유지 유연 유도 유해 유포 유대 유리 유동 유성 유원 유로 유가 유사 유관 유당 유정 유역 유림 유보 유영 국산 국악 국호 국지 국도 국대 국가 국사 국정 국궁',
        '국보 국영 하산 하악 하강 하지 하대 하관 하루 하역 파산 파악 파도 파리 파동 파국 파당 사산 사령 사악 사지 사계 사연 사도 사포 사리 사촌 사주 사원 사관',
        '사당 사각 사정 사역 사항 사진 노령 노천 노포 노동 노성 노사 노각 노루 노역 노림 계산 계도 계곡 계주 계가 계정 계보',
        // v0.2.68: 露營 is the word for camping out; with more 海, words ending in 해 (사해 Dead Sea, 연해 coastal, 풍해 wind damage).
        '노영 사해 연해 풍해 도해 계해',
        // v0.2.70: 평양 is too well known to read as made up; 日海 is a former president's pen name.
        '평양 일해',
    ].join(' ').split(' '));
    // Initial-sound rule: a place can't start with ㄹ (룡산 → 용산, 류천 → 유천).
    const KO_DUEUM = { 룡: '용', 련: '연', 록: '녹', 류: '유', 로: '노', 림: '임', 령: '영' };
    // Latin letters for a place: Revised Romanization with the sound changes it writes down
    // (한라산 Hallasan, 백마 Baengma, 백암 Baegam), but not across the hyphen before 리/동/읍.
    const KO_INI_SOUND = { 0: 'g', 2: 'n', 3: 'd', 5: 'r', 6: 'm', 7: 'b', 9: 's', 12: 'j', 14: 'ch', 15: 'k', 16: 't', 17: 'p', 18: 'h' };
    function koFinClass(f) {
        if (!f) return '';
        if ([1, 2, 3, 9, 24].includes(f)) return 'k';
        if ([4, 5, 6].includes(f)) return 'n';
        if (f === 8 || (f >= 10 && f <= 15)) return 'l';
        if (f === 16) return 'm';
        if ([17, 18, 26].includes(f)) return 'p';
        if (f === 21) return 'ng';
        return 't';
    }
    const KO_FIN_OPEN = { 1: 'g', 4: 'n', 7: 'd', 8: 'r', 16: 'm', 17: 'b', 19: 's', 22: 'j', 23: 'ch', 25: 't', 26: 'p' };
    function koRomanPlace(word, hyphenAt = -1) {
        const syl = [...String(word)].map(koParts);
        if (syl.some(p => !p)) return koRoman(word).replace(/-/g, '');
        const ini = syl.map(p => KO_INI[p.i]);
        const fin = syl.map(p => KO_FIN[p.f]);
        for (let k = 0; k < syl.length - 1; k++) {
            if (k === hyphenAt) continue;
            const F = koFinClass(syl[k].f), I = syl[k + 1].i;
            if (!F) continue;
            if (I === 11) {
                if (F !== 'ng') { ini[k + 1] = KO_FIN_OPEN[syl[k].f] || fin[k]; fin[k] = ''; }
            } else if (I === 5) {
                if (F === 'l' || F === 'n') { fin[k] = 'l'; ini[k + 1] = 'l'; }
                else { fin[k] = { k: 'ng', p: 'm', t: 'n' }[F] || fin[k]; ini[k + 1] = 'n'; }
            } else if (I === 2 && F === 'l') {
                ini[k + 1] = 'l';
            } else if (I === 2 || I === 6) {
                fin[k] = { k: 'ng', p: 'm', t: 'n' }[F] || fin[k];
            }
        }
        const parts = syl.map((p, k) => ini[k] + KO_MED[p.m] + fin[k]);
        // v0.2.68: a final t/k/p before the same tense sound is written once (숯뜰 Sutteul, not Suttteul).
        const s = parts.map((x, k) => (k === hyphenAt + 1 && hyphenAt >= 0 ? '-' : '') + x).join('').replace(/([ktp])\1\1/g, '$1$1');
        return s[0].toUpperCase() + s.slice(1);
    }
    function koPlaceEnds(form) {
        const kind = normalizeKind('place', form.kind);
        const fit = KO_PLACE_END.filter(e => e.kinds.includes(kind));
        return fit.length ? fit : KO_PLACE_END;
    }
    function koreanPlace(form, rnd = Math.random) {
        // v0.2.66: native Korean places when picked (half and half with both on), except kinds they don't fit.
        // v0.2.121: Today (the default) makes today's names, except on nature boards (mountain, river, forest, sea).
        if (koPlaceEra(form) === 'now' && !KO_NATURE_KINDS.includes(normalizeKind('place', form.kind))) return koreanNowPlace(form, rnd);
        const pk = koPlaceKinds(form);
        if (pk.includes('pure') && !KO_PURE_NOT_KINDS.includes(normalizeKind('place', form.kind)) && (!pk.includes('hanja') || rnd() < 0.5)) return koreanPurePlace(form, rnd);
        const ko = detectLang() === 'ko';
        const ends = koPlaceEnds(form);
        let last = null;
        for (let i = 0; i < 40; i++) {
            const end = pickBy(ends, e => e.w, rnd);
            const nat = pick(KO_PLACE_NAT, rnd);
            // One syllable before a road or 廢 ending reads as a word (양로, 노폐), so those always get two.
            const mod = rnd() < 0.75 || end.road || end.rd[0] === '폐' ? pick(KO_PLACE_MOD, rnd) : null;
            const word = end.road && normalizeKind('place', form.kind) === 'street' && rnd() < 0.5 ? pick(KO_STREET_WORD, rnd) : null;
            const stem = word ? [word] : mod ? [mod, nat] : [{ ...nat, rd: KO_DUEUM[nat.rd] || nat.rd }];
            const stemH = stem.map(c => c.rd).join('');
            const hangul = stemH + end.rd;
            const sounds = [...stem.map(c => c.rd), end.rd[0]];
            if (new Set(sounds).size < sounds.length) continue;
            const hanja = stem.map(c => c.t).join('') + end.t;
            // 리/동/읍 and road endings (로, 대로, 길) go after a hyphen with no sound change across it.
            const roman = koRomanPlace(hangul, end.admin || end.road ? stemH.length - 1 : -1);
            last = {
                name: ko ? hangul : roman,
                kor: { hangul, hanja, roman, givenH: hangul, stem: stemH, place: true },
                frags: [...stem, end].map(c => ({ t: c.t, rd: c.rd, en: c.en, ko: c.ko })),
                root: 'korean', cache: true,
            };
            // Every two syllables in a row, except inside a two-syllable ending (사지 is "limbs" alone).
            const inEnd = hangul.length - end.rd.length;
            // A road-name word (평화, 대학) is a word on purpose, and so is word + 로.
            if (word) { if (KO_PLACE_NOT.has(hangul)) continue; return last; }
            if (KO_PLACE_NOT.has(hangul) || [...hangul].some((_, k) => k < hangul.length - 1 && k < Math.max(inEnd, 1) && KO_PLACE_NOT.has(hangul.slice(k, k + 2)))) continue;
            return last;
        }
        return last;
    }
    // ---------- v0.2.89: Chinese places (today): [describing] + [thing in nature] + [ending] ----------
    // 青 + 石 + 镇 → 青石镇 Qingshi Zhen (칭스전, Korean reading 청석진). Simplified characters,
    // "character=pinyin=Korean reading=English=Korean". The Korean screen shows the Chinese sound
    // (as Korean writes 베이징), with the Korean reading on the line under it.
    const ZH_PLACE_MOD = [
        '青=qīng=청=blue-green=푸른', '白=bái=백=white=흰', '金=jīn=금=gold=금', '银=yín=은=silver=은', '黄=huáng=황=yellow=누런',
        '碧=bì=벽=jade-green=푸른 옥빛', '红=hóng=홍=red=붉은', '紫=zǐ=자=purple=자줏빛', '南=nán=남=south=남녘', '北=běi=북=north=북녘',
        '东=dōng=동=east=동녘', '西=xī=서=west=서녘', '上=shàng=상=upper=위', '下=xià=하=lower=아래', '中=zhōng=중=middle=가운데',
        '大=dà=대=great=큰', '小=xiǎo=소=small=작은', '新=xīn=신=new=새', '古=gǔ=고=old=옛', '长=cháng=장=long=긴',
        '安=ān=안=peaceful=편안한', '平=píng=평=level=평평한', '永=yǒng=영=lasting=오랜', '明=míng=명=bright=밝은', '玉=yù=옥=jade=옥',
        '双=shuāng=쌍=twin=쌍', '三=sān=삼=three=셋', '九=jiǔ=구=nine=아홉', '千=qiān=천=thousand=천', '万=wàn=만=ten thousand=만',
        '清=qīng=청=clear=맑은', '春=chūn=춘=spring=봄',
    ].map(x => { const [t, p, ko, en, kom] = x.split('='); return { t, p, dk: ko, en, ko: kom }; });
    const ZH_PLACE_NAT = [
        '云=yún=운=cloud=구름', '松=sōng=송=pine=소나무', '石=shí=석=stone=돌', '月=yuè=월=moon=달', '岩=yán=암=rock=바위',
        '鹤=hè=학=crane=학', '龙=lóng=룡=dragon=용', '凤=fèng=봉=phoenix=봉황', '梅=méi=매=plum blossom=매화', '竹=zhú=죽=bamboo=대나무',
        '花=huā=화=flower=꽃', '水=shuǐ=수=water=물', '泉=quán=천=spring=샘', '阳=yáng=양=sunlight=볕', '珠=zhū=주=pearl=구슬',
        '星=xīng=성=star=별', '风=fēng=풍=wind=바람', '田=tián=전=field=밭', '莲=lián=련=lotus=연꽃', '鹿=lù=록=deer=사슴',
        '桃=táo=도=peach=복숭아', '柳=liǔ=류=willow=버들', '霞=xiá=하=rosy cloud=노을', '沙=shā=사=sand=모래', '溪=xī=계=brook=시내',
        '枫=fēng=풍=maple=단풍나무', '芦=lú=로=reed=갈대', '雁=yàn=안=wild goose=기러기', '兰=lán=란=orchid=난초', '雪=xuě=설=snow=눈',
        '牛=niú=우=ox=소', '马=mǎ=마=horse=말',
    ].map(x => { const [t, p, ko, en, kom] = x.split('='); return { t, p, dk: ko, en, ko: kom }; });
    // Endings: "characters=pinyin=Korean reading=English=Korean=place kinds=weight[=road]".
    const ZH_PLACE_END = [
        '山=shān=산=mountain=산=mountain=4', '峰=fēng=봉=peak=봉우리=mountain=1', '岭=lǐng=령=ridge=고개=mountain=2', '岗=gǎng=강=hillock=언덕=mountain=1',
        '江=jiāng=강=river=강=water=3', '河=hé=하=river=강=water=3', '湖=hú=호=lake=호수=water=2', '溪=xī=계=brook=시내=water/forest=1', '潭=tán=담=deep pool=소=water=1',
        '岛=dǎo=도=island=섬=sea=3', '湾=wān=만=bay=물굽이=sea=1', '港=gǎng=항=port=항구=sea/transit=2', '屿=yǔ=서=islet=작은 섬=sea=1', '海=hǎi=해=sea=바다=sea=1',
        '村=cūn=촌=village=마을=town=3', '镇=zhèn=진=town=읍내=town=3', '庄=zhuāng=장=village=마을=town=2', '屯=tún=둔=hamlet=작은 마을=town=1',
        '坪=píng=평=flat=들=town/park=1',
        '城=chéng=성=walled city=성=city/fort=2', '州=zhōu=주=prefecture=고을=city/region=3', '县=xiàn=현=county=고을=city/region=2', '原=yuán=원=plain=벌판=region=1',
        '路=lù=로=road=길=street=3=road', '街=jiē=가=street=거리=street=2=road', '巷=xiàng=항=lane=골목=street=1=road',
        '寺=sì=사=temple=절=building=2', '庙=miào=묘=shrine=사당=building=1', '观=guàn=관=Daoist temple=도관=building=1', '楼=lóu=루=tower=다락집=building=1',
        '阁=gé=각=pavilion=누각=building=1', '亭=tíng=정=pavilion=정자=building/park=1', '宫=gōng=궁=palace=궁궐=building=1', '院=yuàn=원=courtyard house=집=building=1',
        '站=zhàn=참=station=역=transit=2', '渡=dù=도=ferry=나루=transit=1', '口=kǒu=구=mouth, pass=어귀=transit/water=1', '桥=qiáo=교=bridge=다리=transit=2',
        '园=yuán=원=garden=동산=park=2', '苑=yuàn=원=park=뜰=park=1', '台=tái=대=terrace=높은 터=park=1',
        '林=lín=림=forest=숲=forest=2', '谷=gǔ=곡=valley=골짜기=forest/town=1', '坡=pō=파=slope=비탈=forest/mountain=1',
        '关=guān=관=pass=관문=fort=2', '寨=zhài=채=stockade=울짱 마을=fort=2', '堡=bǎo=보=fort=작은 성=fort/town=1', '营=yíng=영=camp=군영=fort=1', '卫=wèi=위=garrison=위소=fort=1',
        '遗址=yí zhǐ=유지=ruins=옛터=ruins=2', '故城=gù chéng=고성=old city=옛 성=ruins=1', '废村=fèi cūn=폐촌=abandoned village=버려진 마을=ruins=1',
    ].map(x => { const [t, p, dk, en, ko, kinds, w, flag] = x.split('='); return { t, p, dk, en, ko, kinds: kinds.split('/'), w: Number(w), ...(flag === 'road' ? { road: true } : {}) }; });
    // City and region boards: half are two-character names with no ending, like 洛阳, 安平, 南昌.
    const ZH_CITY_TAIL = [
        '阳=yáng=양=sunny side=볕 드는 쪽', '安=ān=안=peace=평안', '宁=níng=녕=calm=편안', '平=píng=평=level=평평한', '昌=chāng=창=thriving=번성한', '兴=xīng=흥=rising=일어나는',
    ].map(x => { const [t, p, dk, en, ko] = x.split('='); return { t, p, dk, en, ko }; });
    // Street boards: about two in five (v0.2.90; half before) use a word common in today's road names (和平路, 文化街, 新华路).
    const ZH_STREET_WORD = [
        '和平=hé píng=화평=peace=평화', '文化=wén huà=문화=culture=문화', '建设=jiàn shè=건설=building up=건설', '新华=xīn huá=신화=new China=새 중국',
        '青年=qīng nián=청년=youth=청년', '光明=guāng míng=광명=bright=광명', '幸福=xìng fú=행복=happiness=행복', '友谊=yǒu yì=우의=friendship=우정',
        '滨江=bīn jiāng=빈강=riverside=강가', '迎宾=yíng bīn=영빈=welcome=손님맞이', '学府=xué fǔ=학부=academy=학교', '朝阳=zhāo yáng=조양=morning sun=아침 해',
        // v0.2.90: eight more, so one street board doesn't show the same dozen words every time.
        '花园=huā yuán=화원=garden=정원', '体育=tǐ yù=체육=sports=체육', '太平=tài píng=태평=great peace=태평', '吉祥=jí xiáng=길상=good fortune=상서로움',
        '繁荣=fán róng=번영=prosperity=번영', '中心=zhōng xīn=중심=center=가운데', '公园=gōng yuán=공원=park=공원', '环城=huán chéng=환성=ring road=도시를 도는 길',
    ].map(x => { const [t, p, dk, en, ko] = x.split('='); return { t, p, dk, en, ko, word: true }; });
    // Characters together that are everyday Chinese words, not names (金星 Venus, 明星 film star, 下水 sewer, 红牛 Red Bull).
    const ZH_PLACE_NOT = new Set('金星 明星 新星 火星 水星 红星 下水 下雪 下马 上马 小雪 金石 玉石 红鹤 红牛 平安 安宁 新兴 中兴 马路 月台 阳台'.split(' '));
    // Korean readings that spell a Korean word, beyond the Korean lists already in use (자매 sisters, 학교 school, 화폐 money),
    // found by listing every pair of syllables these names can make.
    const ZH_PLACE_NOT_KO = new Set(('자매 대마 하마 하하 은하 대우 자수 자석 자전 자사 우산 운하 수하 마하 설계 마담 도서 마진 사장 주장 화장 매장 도장 안장 수장 전장 '
        + '천장 주둔 수집 운집 마루 우정 도구 마구 학교 사교 설교 주교 도교 양파 화채 사채 사위 사유 사고 화폐 신흥 안녕 평안 중흥 사양 화창 학파 '
        + '연장 노둔 주위 안마').split(' '));
    const zhPlaceKind = form => normalizeKind('place', form.kind);
    function zhPlaceEnds(form) {
        const fit = ZH_PLACE_END.filter(e => e.kinds.includes(zhPlaceKind(form)));
        return fit.length ? fit : ZH_PLACE_END;
    }
    // A Korean reading that spells a Korean word (화산 volcano, 대학, 소주) is skipped like a Korean place.
    const zhDokWord = s => ZH_PLACE_NOT_KO.has(s) || KO_PLACE_NOT.has(s) || KO_NOT_NAMES.has(s) || ZH_WX_NOT_KO.has(s);
    function chinesePlace(form, rnd = Math.random) {
        // v0.2.91: Wuxia and Xianxia on the place Era chip; Today is as before.
        const pera = zhPlaceEra(form);
        if (isWx(pera)) return wxPlace(form, pera, rnd);
        const ko = detectLang() === 'ko';
        const kind = zhPlaceKind(form);
        const ends = zhPlaceEnds(form);
        let last = null;
        for (let i = 0; i < 40; i++) {
            const city = (kind === 'city' || kind === 'region') && rnd() < 0.5;
            const end = city ? null : pickBy(ends, e => e.w, rnd);
            const word = end && end.road && kind === 'street' && rnd() < 0.3 ? pick(ZH_STREET_WORD, rnd) : null;
            let spec;
            if (city) spec = [pick([...ZH_PLACE_MOD, ...ZH_PLACE_NAT], rnd), pick(ZH_CITY_TAIL, rnd)];
            else if (word) spec = [word];
            // A road or a two-character ending (遗址, 故城) always gets a two-character name before it (月遗址 reads oddly).
            else spec = rnd() < 0.75 || end.road || end.t.length > 1 ? [pick(ZH_PLACE_MOD, rnd), pick(ZH_PLACE_NAT, rnd)] : [pick(ZH_PLACE_NAT, rnd)];
            const all = end ? [...spec, end] : spec;
            const syl = all.flatMap(c => c.p.split(' '));
            const plain = syl.map(zhPlain);
            if (new Set(plain).size < plain.length) continue;
            const specZ = spec.map(c => c.t).join('');
            const hanja = specZ + (end ? end.t : '');
            const specP = spec.flatMap(c => c.p.split(' '));
            const endP = end ? end.p.split(' ') : [];
            // Pinyin as Chinese place names are spelled: the name and its ending apart (Qingshi Zhen),
            // joined when the name is one syllable (Songjiang).
            const spell = list => (specP.length === 1 || !end ? zhCap(zhJoin(list)) : `${zhCap(zhJoin(specP.map((p, k) => list[k])))} ${zhCap(zhJoin(list.slice(specP.length)))}`);
            const tone = spell(syl);
            const roman = zhPlain(tone);
            const hangul = plain.map(zhHangulSyllable).join('');
            const dkList = all.flatMap(c => (c.dk.length === c.t.length ? [...c.dk] : [c.dk]));
            const dok = koDueum(dkList[0]) + dkList.slice(1).join('');
            last = {
                name: ko ? hangul : roman,
                // v0.2.90: a one-character name also counts one of five shared marks (①–⑤), so one-character names
                // don't win the least-used turn (12 in 20 before); about one in five now.
                kor: { zh: true, place: true, hangul, hanja, roman, tone, dok, givenH: hangul, givenZ: hanja, givenR: roman.replace(/[\s']/g, ''), stem: spec.length === 1 && specZ.length === 1 ? specZ + String.fromCharCode(0x2460 + specZ.charCodeAt(0) % 5) : specZ },
                frags: all.map(c => ({ t: c.t, rd: c.p.replace(/ /g, ''), en: c.en, ko: c.ko })),
                root: 'chinese', cache: true,
            };
            // Nor the same Korean syllable twice in a row (雁安 안안).
            if ([...dok].some((c, k) => k && c === dok[k - 1])) continue;
            if (ZH_PLACE_NOT.has(specZ) || [...hanja].some((_, k) => k < hanja.length - 1 && ZH_PLACE_NOT.has(hanja.slice(k, k + 2)))) continue;
            // Korean reading: every two syllables in a row, except inside a two-syllable ending (유지, 고성).
            const inEnd = dok.length - (end ? end.dk.length : 0);
            if (word) { if (zhDokWord(dok)) continue; return last; }
            if (zhDokWord(dok) || [...dok].some((_, k) => k < dok.length - 1 && k < Math.max(inEnd, 1) && zhDokWord(dok.slice(k, k + 2)))) continue;
            return last;
        }
        return last;
    }
    // ---------- v0.2.117: Japanese places (today): [describing] + [thing in nature] + [ending] ----------
    // 白 + 石 + 川 → 白石川 しらいしがわ Shiraishigawa (시라이시가와). Native (kun) readings only, each piece with the one
    // reading it takes in a place name; an ending keeps the sound it has after a name (川 がわ, 橋 ばし, 林 ばやし).
    // Station, castle, park and the like are written apart (Shirahama-eki), and on the Korean screen take the word
    // Korean uses for them (시라하마역, 마츠야마성, 시라이시 공원). Shown like Japanese names: Hangul / Hepburn big,
    // the characters and the kana under it. "characters=kana=English=Korean".
    const jpPlaceRow = x => { const [t, k, en, ko] = x.split('='); return { t, k, en, ko }; };
    const JP_PLACE_MOD = [
        '白=しら=white=흰', '黒=くろ=black=검은', '赤=あか=red=붉은', '青=あお=blue=푸른', '高=たか=high=높은', '大=おお=great=큰',
        '小=こ=small=작은', '長=なが=long=긴', '広=ひろ=wide=넓은', '深=ふか=deep=깊은', '古=ふる=old=옛', '若=わか=young=어린',
        '清=きよ=clear=맑은', '北=きた=north=북녘', '南=みなみ=south=남녘', '東=ひがし=east=동녘', '西=にし=west=서녘', '上=かみ=upper=위',
        '下=しも=lower=아래', '中=なか=middle=가운데', '奥=おく=inner=안쪽', '三=み=three=셋', '八=や=eight=여덟', '千=ち=thousand=천',
        '宮=みや=shrine=신사', '早=はや=early=이른',
    ].map(jpPlaceRow);
    const JP_PLACE_NAT = [
        '山=やま=mountain=산', '川=かわ=river=강', '石=いし=stone=돌', '岩=いわ=rock=바위', '松=まつ=pine=소나무', '杉=すぎ=cedar=삼나무',
        '竹=たけ=bamboo=대나무', '桜=さくら=cherry blossom=벚꽃', '梅=うめ=plum blossom=매화', '桃=もも=peach=복숭아', '柳=やなぎ=willow=버들',
        '藤=ふじ=wisteria=등나무', '菊=きく=chrysanthemum=국화', '花=はな=flower=꽃', '森=もり=forest=숲', '浜=はま=beach=바닷가',
        '島=しま=island=섬', '沢=さわ=mountain stream=골짜기 물', '星=ほし=star=별', '月=つき=moon=달', '雪=ゆき=snow=눈', '霧=きり=mist=안개',
        '水=みず=water=물', '泉=いずみ=spring=샘', '鳥=とり=bird=새', '鶴=つる=crane=학', '亀=かめ=turtle=거북', '鹿=しか=deer=사슴',
        '熊=くま=bear=곰', '稲=いな=rice plant=벼', '栗=くり=chestnut=밤', '椿=つばき=camellia=동백', '萩=はぎ=bush clover=싸리',
        '楓=かえで=maple=단풍나무', '蛍=ほたる=firefly=반딧불이', '波=なみ=wave=물결', '風=かぜ=wind=바람', '葦=あし=reed=갈대',
    ].map(jpPlaceRow);
    // Endings: "characters=kana after a name=English=Korean=place kinds=weight[=h[:Korean word]]". h: written apart
    // (Shirahama-eki); the Korean word, if any, stands for it on the Korean screen (역, 성, 공원), else its sound is kept (도리).
    const JP_PLACE_END = [
        '山=やま=mountain=산=mountain=3', '岳=だけ=peak=봉우리=mountain=2', '峰=みね=summit=산봉우리=mountain=1',
        '峠=とうげ=mountain pass=고개=mountain/transit=2', '丘=がおか=hill=언덕=mountain/park=1', '台=だい=heights=높은 터=town/park=1',
        '川=がわ=river=강=water=3', '沢=さわ=mountain stream=골짜기 물=water/forest=2', '滝=たき=waterfall=폭포=water=2',
        '池=いけ=pond=못=water/park=2', '瀬=せ=rapids=여울=water=1', '淵=ぶち=deep pool=소=water=1',
        '島=しま=island=섬=sea=3', '浜=はま=beach=바닷가=sea=2', '浦=うら=inlet=포구=sea=1', '崎=さき=cape=곶=sea=2',
        '磯=いそ=rocky shore=갯바위=sea=1', '湾=わん=bay=만=sea=1=h:만',
        '村=むら=village=마을=town=3', '里=さと=hamlet=마을=town=2', '町=まち=town=동네=town/city/street=3',
        '原=はら=plain=들판=town/region/park=2', '野=の=fields=들=town/region/forest=2', '田=だ=rice field=논=town=2',
        '市=し=city=시=city=3=h:시', '県=けん=prefecture=현=region=2=h:현', '郡=ぐん=county=군=region=1=h:군',
        '通り=どおり=street=거리=street=3=h', '坂=さか=slope=비탈길=street=2', '横丁=よこちょう=alley=골목=street=1=h',
        '寺=でら=temple=절=building=1', '宮=みや=shrine=신사=building=2', '神社=じんじゃ=shrine=신사=building=2=h:신사',
        '屋敷=やしき=mansion=저택=building=1=h', '御殿=ごてん=palace=궁전=building/park=1=h', '蔵=ぐら=storehouse=곳간=building=1',
        '駅=えき=station=역=transit=3=h:역', '橋=ばし=bridge=다리=transit=2', '港=こう=port=항구=transit/sea=2=h:항', '津=つ=harbor=나루=transit/sea=1',
        '公園=こうえん=park=공원=park=3=h:공원', '庭=にわ=garden=뜰=park=1',
        '森=もり=forest=숲=forest=3', '林=ばやし=wood=수풀=forest=2', '谷=たに=valley=골짜기=forest/mountain=2',
        '城=じょう=castle=성=fort=3=h:성', '砦=とりで=stockade=요새=fort=2=h:요새', '関=せき=checkpoint=관문=fort/transit=1=h:관문',
        '城跡=じょうあと=castle ruins=성터=ruins=2=h:성터', '遺跡=いせき=ruins=유적=ruins=2=h:유적', '古墳=こふん=burial mound=고분=ruins=1=h:고분',
        '廃村=はいそん=abandoned village=버려진 마을=ruins=1=h:폐촌',
    ].map(x => { const [t, k, en, ko, kinds, w, sep] = x.split('='); const [h, kos] = (sep || '').split(':'); return { t, k, en, ko, kinds: kinds.split('/'), w: Number(w), ...(h === 'h' ? { sep: true } : {}), ...(kos ? { kos } : {}) }; });
    // City and region boards: half are two-part names with no ending, like 高松, 松本, 長岡, 大津.
    const JP_CITY_TAIL = [
        '本=もと=base=밑', '岡=おか=hill=언덕', '津=つ=harbor=나루', '戸=と=gate=어귀', '尾=お=foot of a ridge=산자락', '江=え=inlet=물굽이',
    ].map(jpPlaceRow);
    // Pairs a real place reads another way: "characters=kana|kana" (宮崎 is みやざき, 上野 うえの).
    const JP_PLACE_READ = new Map([
        '白山=はく|さん', '白川=しら|かわ', '白菊=しら|ぎく', '青柳=あお|やぎ', '赤星=あか|ぼし', '黒川=くろ|かわ', '高橋=たか|はし', '大川=おお|かわ',
        '大田=おお|た', '大蔵=おお|くら', '大橋=おお|はし', '大庭=おお|ば', '小川=お|がわ', '小桜=こ|ざくら', '小浜=お|ばま', '小島=こ|じま',
        '小沢=お|ざわ', '小栗=お|ぐり', '小野=お|の', '小田=お|だ', '小原=お|はら', '小津=お|づ', '長田=なが|た', '広田=ひろ|た',
        '深川=ふか|がわ', '深谷=ふか|や', '古川=ふる|かわ', '古田=ふる|た', '古谷=ふる|や', '古橋=ふる|はし', '若田=わか|た', '北川=きた|がわ',
        '西宮=にしの|みや', '西川=にし|かわ', '上杉=うえ|すぎ', '上野=うえ|の', '上田=うえ|だ', '上原=うえ|はら', '上川=かみ|かわ', '下関=しもの|せき',
        '下川=しも|かわ', '中川=なか|がわ', '中島=なか|じま', '中沢=なか|ざわ', '中田=なか|た', '三田=み|た', '三橋=みつ|はし', '三峰=みつ|みね',
        '三石=みつ|いし', '八田=はっ|た', '八橋=やつ|はし', '八森=はち|もり', '千田=せん|だ', '宮崎=みや|ざき', '宮島=みや|じま', '宮沢=みや|ざわ',
        '宮川=みや|がわ', '早川=はや|かわ', '山崎=やま|ざき', '山川=やま|かわ', '石川=いし|かわ', '松原=まつ|ばら', '桜島=さくら|じま', '桜庭=さくら|ば',
        '柳川=やな|がわ', '菊池=きく|ち', '月山=がっ|さん', '鹿島=か|しま', '熊谷=くま|がや', '萩原=はぎ|わら', '水戸=み|と', '松戸=まつ|ど',
    ].map(x => { const [z, r] = x.split('='); return [z, r.split('|')]; }));
    // Pairs that are everyday Japanese words, not names (雪山 snowy mountain, 松林 pine wood, 下水 sewer).
    // v0.2.118: 鹿市 reads しかし ("but"), as in 中鹿市.
    const JP_PLACE_NOT = new Set(('白雪 白波 白桃 白熊 白鹿 白鶴 白星 白花 黒星 黒鳥 青竹 高波 高台 高原 大雪 大波 大水 大風 大霧 大関 大本 小石 小鳥 小雪 '
        + '小波 小鹿 小熊 小花 小菊 小水 長月 長波 長谷 長江 深山 深雪 深淵 深林 古風 古里 古池 古本 若桜 若鳥 北風 南波 南風 東風 '
        + '東寺 東宮 西鶴 西風 上水 上戸 下水 下町 下戸 中庭 奥月 三月 三水 三星 三岩 三宮 三蔵 三本 三戸 八月 八岳 八戸 八本 千鳥 '
        + '千鶴 千石 千波 千里 千本 早稲 赤本 山林 山岳 川原 石庭 岩山 松林 杉林 竹島 竹林 竹岳 梅林 森林 雪山 雪原 水田 沢山 亀戸 鹿市').split(' ').filter(Boolean));
    // Hangul spellings that read as Korean words (하나만 "just one").
    const JP_PLACE_NOT_KO = new Set('하나만 하나다 하나에'.split(' '));
    function jpPlaceEnds(form) {
        const fit = JP_PLACE_END.filter(e => e.kinds.includes(normalizeKind('place', form.kind)));
        return fit.length ? fit : JP_PLACE_END;
    }
    // Kana meeting at a seam: the same kana twice (くま + まち) or the same vowel twice, a long vowel made by the seam
    // (あお + おか, かえで + え), reads badly.
    function jpSeamBad(a, b) {
        const la = a.slice(-1), fb = b.charAt(0);
        if (la === fb) return true;
        const va = jpRomaji(la).slice(-1);
        const vb = { 'あ': 'a', 'い': 'i', 'う': 'u', 'え': 'e', 'お': 'o' }[fb];
        return !!vb && (vb === va || (va === 'o' && vb === 'u'));
    }
    function japanesePlace(form, rnd = Math.random) {
        const ko = detectLang() === 'ko';
        const kind = normalizeKind('place', form.kind);
        const ends = jpPlaceEnds(form);
        let last = null;
        for (let i = 0; i < 40; i++) {
            const city = (kind === 'city' || kind === 'region') && rnd() < 0.5;
            let spec, end = null;
            if (city) spec = rnd() < 0.5 ? [pick(JP_PLACE_MOD, rnd), pick(JP_PLACE_NAT, rnd)] : [pick([...JP_PLACE_MOD, ...JP_PLACE_NAT], rnd), pick(JP_CITY_TAIL, rnd)];
            else {
                end = pickBy(ends, e => e.w, rnd);
                const r = rnd();
                spec = r < 0.35 ? [pick(JP_PLACE_MOD, rnd), pick(JP_PLACE_NAT, rnd)] : r < 0.7 ? [pick(JP_PLACE_NAT, rnd)] : [pick(JP_PLACE_MOD, rnd)];
            }
            // A describing word alone goes only before an ending written together (高山, 白浜 — not 白公園); a city,
            // prefecture or county (市, 県, 郡) takes a name of two characters (高松市, not 桜県).
            if (end && end.sep && spec.length === 1 && JP_PLACE_MOD.includes(spec[0])) continue;
            if (end && /^[市県郡]$/.test(end.t) && spec.length === 1) continue;
            const all = (end ? [...spec, end] : spec).map(c => ({ ...c }));
            // v0.2.118: a piece already read by the pair before it keeps that reading (白山川 はくさんがわ, not 山川 やまかわ).
            for (let k = 0, held = -1; k + 1 < all.length; k++) {
                const o = k === held ? null : JP_PLACE_READ.get(all[k].t + all[k + 1].t);
                if (o) { all[k].k = o[0]; all[k + 1].k = o[1]; held = k + 1; }
            }
            const hanja = all.map(c => c.t).join('');
            if (new Set(hanja).size < [...hanja].length) continue;
            if (all.some((c, k) => k && jpSeamBad(all[k - 1].k, c.k))) continue;
            if (JP_PLACE_NOT.has(hanja) || all.some((c, k) => k && JP_PLACE_NOT.has(all[k - 1].t + c.t))) continue;
            const front = end ? all.slice(0, -1) : all;
            const endK = end ? all[all.length - 1].k : '';
            const frontK = front.map(c => c.k).join('');
            const frontR = jpRomaji(frontK);
            let roman, hangul;
            if (end && end.sep) {
                roman = `${jpCap(frontR)}-${jpRomaji(endK)}`;
                hangul = end.kos ? jpHangul(frontR) + (end.kos.length > 1 ? ' ' : '') + end.kos : jpHangul(frontR + jpRomaji(endK));
            } else {
                roman = jpCap(jpRomaji(frontK + endK));
                hangul = jpHangul(roman);
            }
            if (!frontR || !hangul || /^ /.test(hangul)) continue;
            // Not too long: up to five kana before the ending, seven with an ending written together (みなみかえでしま is too long).
            if (frontK.length > 5 || (end && !end.sep && frontK.length + endK.length > 7)) continue;
            const stemZ = front.map(c => c.t).join('');
            last = {
                name: ko ? hangul : roman,
                // A one-character name counts one of thirteen shared marks too (Chinese places use five, v0.2.90), so names
                // of one character before the ending don't win the least-used turn; about half the names have one.
                kor: { jp: true, place: true, hangul, hanja, kana: all.map(c => c.k).join(''), roman, givenH: hangul.replace(/ /g, ''), givenZ: hanja, givenR: roman.replace(/[-\s']/g, ''),
                    stem: stemZ.length === 1 ? stemZ + String.fromCharCode(0x2460 + stemZ.charCodeAt(0) % 13) : stemZ },
                // The ending is counted like a street word (free for its first few uses in one list, then it counts),
                // so one list doesn't give 川 thirteen times in 20.
                frags: all.map((c, k) => ({ t: c.t, rd: c.k, en: c.en, ko: c.ko, ...(end && k === all.length - 1 ? { street: true } : {}) })),
                root: 'japanese', cache: true,
            };
            // Nor a Hangul spelling that is a Korean word.
            const h = hangul.replace(/ /g, '');
            if (JP_PLACE_NOT_KO.has(h) || KO_PLACE_NOT.has(h) || KO_NOT_NAMES.has(h) || ZH_PLACE_NOT_KO.has(h) || ZH_WX_NOT_KO.has(h)) continue;
            return last;
        }
        return last;
    }
    // ---------- v0.2.91: wuxia and xianxia places (무협·선협 지명): [two-character name] + [ending] ----------
    // 青云 + 谷 → 青云谷 청운곡. Shown like wuxia names: the Korean reading big on the Korean screen, copied alone.
    // "characters=pinyin syllables=Korean reading=English=Korean". The reading already has 두음법칙 (낙안, not 락안).
    const zhWxpParse = list => list.map(x => { const [t, p, dk, en, ko] = x.split('='); return { t, p, dk, en: en.replace(/_/g, ' '), ko }; });
    const ZH_WXP_FRONT = {
        wuxia: zhWxpParse([
        '青云=qīng yún=청운=Blue_Cloud=푸른 구름',
        '流云=liú yún=유운=Drifting_Cloud=흐르는 구름',
        '白云=bái yún=백운=White_Cloud=흰 구름',
        '紫云=zǐ yún=자운=Purple_Cloud=자줏빛 구름',
        '凌云=líng yún=능운=Cloud-Piercing=구름을 넘는',
        '暮云=mù yún=모운=Evening_Cloud=저녁 구름',
        '归云=guī yún=귀운=Returning_Cloud=돌아오는 구름',
        '寒烟=hán yān=한연=Cold_Mist=찬 안개',
        '落雁=luò yàn=낙안=Landing_Geese=내려앉는 기러기',
        '回雁=huí yàn=회안=Returning_Geese=돌아오는 기러기',
        '栖霞=qī xiá=서하=Resting_Glow=노을이 머무는',
        '惊鸿=jīng hóng=경홍=Startled_Swan=놀란 고니',
        '苍松=cāng sōng=창송=Green_Pine=푸른 소나무',
        '紫竹=zǐ zhú=자죽=Purple_Bamboo=자줏빛 대나무',
        '冷月=lěng yuè=냉월=Cold_Moon=차가운 달',
        '残阳=cán yáng=잔양=Last_Sun=지는 해',
        '苍鹰=cāng yīng=창응=Grey_Hawk=잿빛 매',
        '卧龙=wò lóng=와룡=Sleeping_Dragon=누운 용',
        '盘龙=pán lóng=반룡=Coiled_Dragon=서린 용',
        '伏虎=fú hǔ=복호=Crouching_Tiger=엎드린 범',
        '试剑=shì jiàn=시검=Sword-Testing=칼을 시험하는',
        '洗剑=xǐ jiàn=세검=Sword-Washing=칼을 씻는',
        '藏锋=cáng fēng=장봉=Hidden_Edge=숨은 칼날',
        '听雨=tīng yǔ=청우=Rain-Listening=비 소리 듣는',
        '观澜=guān lán=관란=Wave-Watching=물결 보는',
        '望月=wàng yuè=망월=Moon-Gazing=달 바라보는',
        '揽月=lǎn yuè=남월=Moon-Grasping=달을 잡는',
        '落英=luò yīng=낙영=Fallen_Petals=떨어진 꽃잎',
        '黑风=hēi fēng=흑풍=Black_Wind=검은 바람',
        '赤焰=chì yàn=적염=Red_Flame=붉은 불꽃',
        '雷霆=léi tíng=뇌정=Thunder=천둥',
        '惊雷=jīng léi=경뢰=Thunderclap=놀란 우레',
        '天龙=tiān lóng=천룡=Heavenly_Dragon=하늘 용',
        '凤鸣=fèng míng=봉명=Phoenix_Call=봉황 우는',
        '飞鹤=fēi hè=비학=Flying_Crane=나는 학',
        '白鹤=bái hè=백학=White_Crane=흰 학',
        '桃源=táo yuán=도원=Peach_Spring=복숭아 물가',
        '柳岸=liǔ àn=유안=Willow_Bank=버들 언덕',
        '沧浪=cāng làng=창랑=Blue_Waves=푸른 물결',
        '碧波=bì bō=벽파=Jade_Waves=푸른 물결',
        '烟波=yān bō=연파=Misty_Waves=안개 물결',
        '九曲=jiǔ qū=구곡=Nine-Bend=아홉 굽이',
        '落凤=luò fèng=낙봉=Fallen_Phoenix=떨어진 봉황',
        '清风=qīng fēng=청풍=Clear_Wind=맑은 바람',
        '明月=míng yuè=명월=Bright_Moon=밝은 달',
        '金顶=jīn dǐng=금정=Golden_Summit=금빛 꼭대기',
        '龙门=lóng mén=용문=Dragon_Gate=용의 문',
        '凌霄=líng xiāo=능소=Sky-Scaling=하늘을 넘는',
        '栖凤=qī fèng=서봉=Phoenix_Rest=봉황 깃드는',
        '寒月=hán yuè=한월=Cold_Moon=찬 달',
        '霜叶=shuāng yè=상엽=Frosted_Leaf=서리 잎',
        '红叶=hóng yè=홍엽=Red_Leaf=붉은 잎',
        '大漠=dà mò=대막=Great_Desert=큰 사막',
        '铁血=tiě xuè=철혈=Iron-Blood=쇠와 피',
        '孤鸿=gū hóng=고홍=Lone_Swan=외로운 고니',
        '夜雨=yè yǔ=야우=Night_Rain=밤비',
        '飞雪=fēi xuě=비설=Flying_Snow=날리는 눈',
        '风雷=fēng léi=풍뢰=Wind_and_Thunder=바람과 우레',
        '血枫=xuè fēng=혈풍=Blood_Maple=피빛 단풍',
        '青锋=qīng fēng=청봉=Blue_Edge=푸른 칼날'
        ]),
        xianxia: zhWxpParse([
        '太虚=tài xū=태허=Great_Void=크게 빈',
        '紫霄=zǐ xiāo=자소=Purple_Sky=자줏빛 하늘',
        '玄天=xuán tiān=현천=Dark_Heaven=검은 하늘',
        '瑶光=yáo guāng=요광=Jade_Light=옥빛',
        '九霄=jiǔ xiāo=구소=Ninth_Heaven=아홉 하늘',
        '碧落=bì luò=벽락=Blue_Sky=푸른 하늘',
        '太清=tài qīng=태청=Great_Clarity=크게 맑은',
        '上清=shàng qīng=상청=Upper_Clarity=위의 맑음',
        '玉清=yù qīng=옥청=Jade_Clarity=옥처럼 맑은',
        '灵虚=líng xū=영허=Spirit_Void=신령한 빔',
        '星罗=xīng luó=성라=Starlit=별이 늘어선',
        '浮玉=fú yù=부옥=Floating_Jade=뜬 옥',
        '浮云=fú yún=부운=Floating_Cloud=뜬구름',
        '万象=wàn xiàng=만상=Myriad_Forms=온갖 모습',
        '无涯=wú yá=무애=Boundless=끝없는',
        '丹霞=dān xiá=단하=Red_Glow=붉은 노을',
        '青鸾=qīng luán=청란=Blue_Luan=푸른 난새',
        '玄冰=xuán bīng=현빙=Dark_Ice=검은 얼음',
        '清虚=qīng xū=청허=Clear_Void=맑은 빔',
        '冲虚=chōng xū=충허=Rising_Void=텅 빈',
        '霁月=jì yuè=제월=Clear_Moon=비 갠 달',
        '映雪=yìng xuě=영설=Snowlit=눈빛 비치는',
        '沧溟=cāng míng=창명=Deep_Sea=넓은 바다',
        '鸿蒙=hóng méng=홍몽=Primordial=태초의 기운',
        '混元=hùn yuán=혼원=Primal_Unity=뒤섞인 근원',
        '云霓=yún ní=운예=Cloud_Rainbow=구름과 무지개',
        '洞玄=dòng xuán=동현=Mystery-Seeing=깊은 이치 꿰뚫는',
        '明霞=míng xiá=명하=Bright_Glow=밝은 노을',
        '凌虚=líng xū=능허=Void-Treading=허공을 넘는',
        '望仙=wàng xiān=망선=Immortal-Watching=신선 바라보는',
        '迎仙=yíng xiān=영선=Immortal-Greeting=신선 맞는',
        '栖仙=qī xiān=서선=Immortal_Rest=신선 깃드는',
        '扶摇=fú yáo=부요=Whirlwind=회오리바람',
        '碧霄=bì xiāo=벽소=Jade_Sky=푸른 하늘',
        '琅琊=láng yá=낭야=Langya=옥돌',
        '玉京=yù jīng=옥경=Jade_Capital=옥 서울',
        '金阙=jīn què=금궐=Golden_Gate=금빛 궁문',
        '白鹿=bái lù=백록=White_Deer=흰 사슴',
        '星辰=xīng chén=성신=Stars=별',
        '紫微=zǐ wēi=자미=Purple_Star=북극성',
        '琼霄=qióng xiāo=경소=Jade_Heaven=옥 하늘',
        '云渺=yún miǎo=운묘=Faraway_Cloud=아득한 구름',
        '栖梧=qī wú=서오=Parasol_Rest=오동에 깃드는',
        '幻月=huàn yuè=환월=Illusory_Moon=꿈속 달',
        '太和=tài hé=태화=Great_Harmony=큰 어울림',
        '寒璃=hán lí=한리=Cold_Glass=찬 유리',
        '玉衡=yù héng=옥형=Jade_Balance=옥 저울',
        '天璇=tiān xuán=천선=Heavenly_Jade=하늘 옥',
        '归元=guī yuán=귀원=Return_to_Origin=근원으로 돌아가는',
        '云台=yún tái=운대=Cloud_Terrace=구름 대'
        ]),
    };
    // Endings as in ZH_PLACE_END: "characters=pinyin=Korean reading=English=Korean=place kinds=weight".
    // A kind with no ending here (street, station, park) uses today's endings for that kind.
    const zhWxpEnds = list => list.map(x => { const [t, p, dk, en, ko, kinds, w] = x.split('='); return { t, p, dk, en, ko, kinds: kinds.split('/'), w: Number(w) }; });
    const ZH_WXP_END = {
        wuxia: zhWxpEnds([
            '山=shān=산=mountain=산=mountain=3', '峰=fēng=봉=peak=봉우리=mountain=2', '岭=lǐng=령=ridge=고개=mountain=1', '崖=yá=애=cliff=벼랑=mountain=1',
            '谷=gǔ=곡=valley=골짜기=forest/mountain=2', '林=lín=림=forest=숲=forest=2', '坡=pō=파=slope=비탈=forest=1',
            '江=jiāng=강=river=강=water=2', '湖=hú=호=lake=호수=water=2', '溪=xī=계=brook=시내=water=1', '潭=tán=담=deep pool=소=water=1', '渡=dù=도=ferry=나루=water/transit=1',
            '岛=dǎo=도=island=섬=sea=3', '湾=wān=만=bay=물굽이=sea=1', '屿=yǔ=서=islet=작은 섬=sea=1',
            '山庄=shān zhuāng=산장=manor=산장=town/building=3', '镇=zhèn=진=town=읍내=town=2', '坞=wù=오=walled hamlet=둑 마을=town=1', '村=cūn=촌=village=마을=town=1',
            '城=chéng=성=walled city=성=city/fort=2', '州=zhōu=주=prefecture=고을=city/region=2', '府=fǔ=부=prefecture seat=고을=city=1', '原=yuán=원=plain=벌판=region=1',
            '关=guān=관=pass=관문=fort=2', '堡=bǎo=보=fort=작은 성=fort=2', '寨=zhài=채=stronghold=산채=fort/town=2',
            '宫=gōng=궁=palace=궁=building=2', '阁=gé=각=pavilion=누각=building=2', '楼=lóu=루=tower=다락집=building=2', '殿=diàn=전=hall=전각=building=1',
            '寺=sì=사=temple=절=building=1', '观=guàn=관=Daoist temple=도관=building=1', '庵=ān=암=hermitage=암자=building=1',
            '故城=gù chéng=고성=old city=옛 성=ruins=1', '废寺=fèi sì=폐사=ruined temple=버려진 절=ruins=1', '荒村=huāng cūn=황촌=deserted village=버려진 마을=ruins=1', '古墓=gǔ mù=고묘=old tomb=옛 무덤=ruins=1',
        ]),
        xianxia: zhWxpEnds([
            '峰=fēng=봉=peak=봉우리=mountain=3', '山=shān=산=mountain=산=mountain=2', '崖=yá=애=cliff=벼랑=mountain=1', '洞府=dòng fǔ=동부=grotto abode=동굴 거처=mountain/building=2',
            '宫=gōng=궁=palace=궁=building=3', '殿=diàn=전=hall=전각=building=2', '阁=gé=각=pavilion=누각=building=1', '观=guàn=관=Daoist temple=도관=building=1', '台=tái=대=terrace=높은 터=building/park=1',
            '谷=gǔ=곡=valley=골짜기=forest=2', '林=lín=림=forest=숲=forest=1', '秘境=mì jìng=비경=secret realm=숨은 땅=forest/ruins/region=2',
            '池=chí=지=pool=못=water=2', '渊=yuān=연=abyss=깊은 못=water=2', '泉=quán=천=spring=샘=water=1', '湖=hú=호=lake=호수=water=1',
            '岛=dǎo=도=island=섬=sea=2', '洲=zhōu=주=isle=물 가운데 땅=sea/region=2', '海=hǎi=해=sea=바다=sea=1',
            '墟=xū=허=ruins=옛터=ruins=2', '遗迹=yí jì=유적=remains=유적=ruins=1',
            '境=jìng=경=realm=경계 안의 땅=region=2', '界=jiè=계=world=세계=region/planet=2', '天=tiān=천=heaven=하늘=planet/region=2', '域=yù=역=domain=땅=region/planet=1',
            '城=chéng=성=walled city=성=city=2', '京=jīng=경=capital=서울=city=1', '镇=zhèn=진=town=읍내=town=2', '坊=fāng=방=quarter=동네=town=1',
            '关=guān=관=pass=관문=fort=2', '门=mén=문=gate=문=fort/building=1',
        ]),
    };
    // Famous places of the genre, kept and marked (무협 명소 / 선협 명소), never filtered out.
    // "characters=pinyin syllables=Korean reading=English=place kinds=real|story|myth=syllables before the ending (0 = none)".
    const zhWxpFamous = list => list.map(x => { const [t, p, dk, en, kinds, src, cut] = x.split('='); return { t, p, dk, en, kinds: kinds.split('/'), src, cut: Number(cut) }; });
    const ZH_WXP_FAMOUS = {
        wuxia: zhWxpFamous([
            '华山=huà shān=화산=Mount Hua=mountain=real=1', '武当山=wǔ dāng shān=무당산=Mount Wudang=mountain=real=2', '少林寺=shào lín sì=소림사=Shaolin Temple=building=real=2',
            '峨眉山=é méi shān=아미산=Mount Emei=mountain=real=2', '昆仑山=kūn lún shān=곤륜산=Kunlun Mountains=mountain=real=2', '青城山=qīng chéng shān=청성산=Mount Qingcheng=mountain=real=2',
            '崆峒山=kōng tóng shān=공동산=Mount Kongtong=mountain=real=2', '嵩山=sōng shān=숭산=Mount Song=mountain=real=1', '泰山=tài shān=태산=Mount Tai=mountain=real=1',
            '衡山=héng shān=형산=Mount Heng=mountain=real=1', '终南山=zhōng nán shān=종남산=Zhongnan Mountains=mountain=real=2', '天山=tiān shān=천산=Tian Shan=mountain=real=1',
            '点苍山=diǎn cāng shān=점창산=Diancang Mountain=mountain=real=2', '雁门关=yàn mén guān=안문관=Yanmen Pass=fort=real=2', '天龙寺=tiān lóng sì=천룡사=Tianlong Temple=building=real=2',
            '洛阳=luò yáng=낙양=Luoyang=city=real=0', '襄阳=xiāng yáng=양양=Xiangyang=city/fort=real=0', '开封=kāi fēng=개봉=Kaifeng=city=real=0',
            '大理=dà lǐ=대리=Dali=city/region=real=0', '姑苏=gū sū=고소=Gusu=city=real=0', '扬州=yáng zhōu=양주=Yangzhou=city=real=1', '长安=cháng ān=장안=Chang\'an=city=real=0',
            '桃花岛=táo huā dǎo=도화도=Peach Blossom Island=sea=story=2', '黑木崖=hēi mù yá=흑목애=Blackwood Cliff=mountain=story=2', '光明顶=guāng míng dǐng=광명정=Bright Summit=mountain=story=2',
            '绝情谷=jué qíng gǔ=절정곡=Heartless Valley=forest/mountain=story=2', '侠客岛=xiá kè dǎo=협객도=Island of Heroes=sea=story=2', '白驼山=bái tuó shān=백타산=White Camel Mountain=mountain=story=2',
            '冰火岛=bīng huǒ dǎo=빙화도=Ice and Fire Island=sea=story=2', '灵鹫宫=líng jiù gōng=영취궁=Vulture Palace=building=story=2', '缥缈峰=piāo miǎo fēng=표묘봉=Piaomiao Peak=mountain=story=2',
            '聚贤庄=jù xián zhuāng=취현장=Gathering Heroes Manor=town/building=story=2', '万劫谷=wàn jié gǔ=만겁곡=Valley of Myriad Calamities=forest=story=2', '燕子坞=yàn zi wù=연자오=Swallow Dock=town/water=story=2',
            '思过崖=sī guò yá=사과애=Repentance Cliff=mountain=story=2', '活死人墓=huó sǐ rén mù=활사인묘=Tomb of the Living Dead=ruins=story=3',
        ]),
        xianxia: zhWxpFamous([
            '昆仑=kūn lún=곤륜=Kunlun=mountain/region=myth=0', '蓬莱=péng lái=봉래=Penglai=sea=myth=0', '瀛洲=yíng zhōu=영주=Yingzhou=sea=myth=1', '方丈=fāng zhàng=방장=Fangzhang=sea=myth=0',
            '瑶池=yáo chí=요지=Jade Pool=water=myth=1', '不周山=bù zhōu shān=부주산=Mount Buzhou=mountain=myth=2', '青丘=qīng qiū=청구=Qingqiu=region/forest=myth=0', '归墟=guī xū=귀허=Guixu=sea=myth=0',
            '南天门=nán tiān mén=남천문=South Gate of Heaven=building/fort=myth=2', '广寒宫=guǎng hán gōng=광한궁=Moon Palace=building=myth=2', '兜率宫=dōu shuài gōng=도솔궁=Tushita Palace=building=myth=2',
            '凌霄宝殿=líng xiāo bǎo diàn=능소보전=Hall of Divine Mists=building=myth=2', '花果山=huā guǒ shān=화과산=Flower-Fruit Mountain=mountain=myth=2', '九幽=jiǔ yōu=구유=Nine Netherworlds=region=myth=0',
            '天庭=tiān tíng=천정=Heavenly Court=region/planet=myth=0', '碧游宫=bì yóu gōng=벽유궁=Biyou Palace=building=myth=2', '玉虚宫=yù xū gōng=옥허궁=Jade Void Palace=building=myth=2',
            '蜀山=shǔ shān=촉산=Shushan=mountain=story=1', '长留=cháng liú=장류=Changliu=mountain=story=0', '青云山=qīng yún shān=청운산=Mount Qingyun=mountain=story=2', '小竹峰=xiǎo zhú fēng=소죽봉=Little Bamboo Peak=mountain=story=2',
            '云深不知处=yún shēn bù zhī chù=운심부지처=Cloud Recesses=building=story=2', '莲花坞=lián huā wù=연화오=Lotus Pier=town/water=story=2', '不夜天=bù yè tiān=불야천=Nightless City=city=story=2',
        ]),
    };
    // Korean readings across the name and its ending that spell a Korean word (안전 safety, 소문 rumor, 오전 morning),
    // found by listing every pair these names can make.
    const ZH_WXP_NOT_KO = new Set(('검도 검사 검산 검진 경계 경관 경도 경비 경연 경전 경주 광각 광경 광대 광산 광역 대동 대문 대비 대역 대전 대지 막강 막부 막사 명곡 명도 명부 명사 명암 '
        + '묘비 묘역 묘연 묘지 문전 문진 문호 미각 미곡 미대 미비 미성 미역 미연 미주 미천 봉황 상경 상관 상대 상봉 상전 상해 선곡 선동 선비 선산 선전 선주 선지 '
        + '선천 선호 설령 설문 설비 설사 설전 설파 소각 소경 소계 소관 소대 소동 소문 소방 소비 소원 소진 소파 송사 송전 신경 신곡 신도 신문 신봉 신호 안도 안보 '
        + '안전 안채 애도 애비 애호 야동 야비 야유 야해 양계 양궁 양도 양봉 양산 양서 양성 양주 양호 연계 연고 연관 연도 연루 연사 연산 염도 염산 염원 염전 염주 '
        + '엽서 엽전 영계 영사 영전 예각 예방 예비 예산 예전 오산 오역 오전 오진 오해 요도 요동 요지 우사 우호 우황 운동 운전 원곡 원만 원문 원사 원서 원성 원유 '
        + '원전 원천 원해 월경 월부 응고 응원 정각 정계 정곡 정관 정도 정보 정부 정사 정산 정서 정성 정오 정전 정파 정황 천대 천성 천연 천주 청각 청도 청동 청문 '
        + '파산 파전 파채 풍만 풍부 풍성 풍채 하강 하대 하루 하부 하사 학계 학도 학령 학보 학부 학사 학원 허비 허연 허전 현관 현대 현역 현지 혈관 혈도 혈서 혈전 '
        + '형성 호령 호봉 호전 홍보 화대 화산 화성 화전 화해').split(' '));
    const ZH_WXP_FAMOUS_MAP = { wuxia: new Map(ZH_WXP_FAMOUS.wuxia.map(f => [f.t, f])), xianxia: new Map(ZH_WXP_FAMOUS.xianxia.map(f => [f.t, f])) };
    // v0.2.91: the Era chip for places, saved apart from the one for people.
    function zhPlaceEra(form = {}) {
        return ZH_ERAS.includes(form.zhPlaceEra) ? form.zhPlaceEra : 'now';
    }
    function wxpEnds(form, era) {
        const kind = zhPlaceKind(form);
        const own = ZH_WXP_END[era].filter(e => e.kinds.includes(kind));
        if (own.length) return own;
        const today = ZH_PLACE_END.filter(e => e.kinds.includes(kind));
        return today.length ? today : ZH_WXP_END[era];
    }
    // Spelled as Chinese place names are: the name and its ending apart, joined when the name is one syllable.
    function wxpSpell(syl, cut) {
        if (!cut || cut === 1 || cut >= syl.length) return zhCap(zhJoin(syl));
        return `${zhCap(zhJoin(syl.slice(0, cut)))} ${zhCap(zhJoin(syl.slice(cut)))}`;
    }
    function wxpResult(era, hanja, syl, cut, dok, frags, stem, famous) {
        const ko = detectLang() === 'ko';
        const tone = wxpSpell(syl, cut);
        const roman = zhPlain(tone);
        const hangul = syl.map(s => zhHangulSyllable(zhPlain(s))).join('');
        const kor = { zh: true, place: true, era, hangul, hanja, roman, tone, dok, givenH: hangul, givenZ: hanja, givenR: roman.replace(/[\s']/g, ''), stem };
        if (famous) kor.famous = famous;
        return { name: ko ? dok : roman, kor, frags, root: 'chinese', cache: true, branch: era };
    }
    function wxpFamousOne(f, era) {
        const syl = f.p.split(' ');
        return wxpResult(era, f.t, syl, f.cut, f.dk, [{ t: f.t, rd: syl.join(''), en: f.en, ko: f.dk }], f.t, f.src);
    }
    // A wuxia or xianxia place: about one in ten is a famous place of that kind; the rest are made.
    function wxPlace(form, era, rnd = Math.random) {
        const kind = zhPlaceKind(form);
        const famous = ZH_WXP_FAMOUS[era].filter(f => kind === 'any' || f.kinds.includes(kind));
        if (famous.length && rnd() < 0.1) return wxpFamousOne(pick(famous, rnd), era);
        const ends = wxpEnds(form, era);
        let last = null;
        for (let i = 0; i < 40; i++) {
            const front = pick(ZH_WXP_FRONT[era], rnd);
            const end = pickBy(ends, e => e.w, rnd);
            const fs = front.p.split(' '), es = end.p.split(' ');
            const syl = [...fs, ...es];
            const plain = syl.map(zhPlain);
            if (new Set(plain).size < plain.length) continue;
            if ([...end.t].some(c => front.t.includes(c))) continue;
            const hanja = front.t + end.t;
            const dok = front.dk + end.dk;
            const hit = ZH_WXP_FAMOUS_MAP[era].get(hanja);
            last = wxpResult(era, hanja, syl, fs.length, dok,
                [{ t: front.t, rd: fs.join(''), en: front.en, ko: front.ko }, { t: end.t, rd: es.join(''), en: end.en, ko: end.ko }], front.t, hit ? hit.src : '');
            if (hit) return last;
            if ([...dok].some((c, k) => k && c === dok[k - 1])) continue;
            if ([...hanja].some((_, k) => k < hanja.length - 1 && ZH_PLACE_NOT.has(hanja.slice(k, k + 2)))) continue;
            // Every two syllables in a row, except inside a two-syllable ending; the name itself is from a checked list.
            const inEnd = dok.length - end.dk.length;
            if (zhDokWord(dok) || ZH_WXP_NOT_KO.has(dok) || [...dok].some((_, k) => k >= 1 && k < dok.length - 1 && k < inEnd && (zhDokWord(dok.slice(k, k + 2)) || ZH_WXP_NOT_KO.has(dok.slice(k, k + 2))))) continue;
            return last;
        }
        return last;
    }
    // ---------- v0.2.66: native Korean places (순우리말 지명): [front] + [ending] — 밤골, 솔내, 돌모루 ----------
    // "word=English=Korean". No hanja, so they show Hangul and Latin letters only.
    const KO_PURE_FRONT = [
        '새=new=새', '밤=chestnut=밤나무', '감=persimmon=감나무', '솔=pine=소나무', '돌=stone=돌', '숯=charcoal=숯', '샘=spring=샘',
        '달=moon=달', '배=pear=배나무', '참=true; oak=참나무', '큰=big=큰', '잔=small=자잘한', '윗=upper=위쪽', '아랫=lower=아래쪽',
        '안=inner=안쪽', '한=great=큰', '너븐=wide=넓은', '버들=willow=버드나무', '느티=zelkova=느티나무', '노루=roe deer=노루',
        '까치=magpie=까치', '여우=fox=여우', '가람=river=강', '바람=wind=바람', '해=sun=해', '별=star=별', '물=water=물',
        '꽃=flower=꽃', '매=hawk=매', '갈=reed=갈대', '모래=sand=모래', '범=tiger=범', '곰=bear=곰', '앞=front=앞쪽', '뒷=back=뒤쪽',
    ].map(x => { const [h, en, ko] = x.split('='); return { h, en, ko }; });
    // "word=English=Korean=place kinds=weight[=road]". Kinds as in KO_PLACE_END; a road ending gets a hyphen (Sol-gil).
    const KO_PURE_END = [
        '뫼=mountain=산=mountain=2', '재=mountain pass=고개=mountain=2', '고개=hill pass=고개=mountain=1', '바위=rock=바위=mountain=1', '마루=ridge=산마루=mountain=1',
        '내=stream=시내=water=3', '여울=rapids=여울=water=2', '개울=brook=개울=water=1', '못=pond=못=water=1',
        '개=inlet=갯가=sea=2', '섬=island=섬=sea=3', '나루=ferry=나루=sea/transit/water=2', '여=reef=암초=sea=1',
        '골=valley village=골짜기 마을=town/forest=3', '실=village=마을=town=2', '터=site=터=town=2', '말=village=마을=town=1', '뜸=hamlet=작은 마을=town=1',
        '모루=hill corner=산모퉁이=town/mountain=1', '벌=plain=벌판=town/park=1', '마을=village=마을=town=1',
        '숲=forest=숲=forest=3', '덤불=thicket=덤불=forest=1',
        '들=field=들판=park=2', '뜰=garden=뜰=park=1', '마당=yard=마당=park=1',
        '길=street=길=street=3=road', '골목=alley=골목=street=1',
        '목=narrow pass=길목=transit=1',
        '옛터=old site=옛터=ruins=2', '빈터=empty site=빈터=ruins=1',
    ].map(x => { const [h, en, ko, kinds, w, flag] = x.split('='); return { h, en, ko, kinds: kinds.split('/'), w: Number(w), ...(flag === 'road' ? { road: true } : {}) }; });
    // Kinds a native name doesn't fit: those boards stay hanja even with native names on.
    const KO_PURE_NOT_KINDS = ['region', 'city', 'building', 'fort'];
    // Front + ending that make an everyday word or read badly (안개 fog, 해골 skull, 샘내 jealousy…), from a full listing.
    const KO_PURE_PLACE_NOT = new Set(('새마을 새들 새옛터 밤길 밤말 감내 감개 감실 솔개 돌개 돌들 샘내 배터 배골 배들 배개 참개 참말 참여 참내 큰개 '
        + '잔재 잔여 잔말 윗목 아랫목 안개 안내 안실 안목 한말 한마당 한개 한목 버들들 해골 해내 해실 해못 별말 별개 별들 별실 '
        + '물개 물들 물말 꽃말 꽃들 매실 매개 매여 갈길 곰들 앞말 뒷말 뒷목 뒷골'
        // v0.2.67: plain words rather than street names.
        + ' 물길 꽃길 새길 큰길 돌길 앞길 뒷길 한길 뒷골목'
        // v0.2.68: front yard.
        + ' 앞마당'
        // v0.2.69: noun + 들 reads as a plural (foxes, magpies), not a field.
        + ' 밤들 감들 숯들 샘들 달들 노루들 까치들 여우들 가람들 바람들 해들 매들 모래들 범들'
        // v0.2.70: 벌 reads as the insect.
        + ' 꽃벌').split(' '));
    // ㄴ added before 여/옛… after a closed syllable, as said and as written in Latin letters (학여울 Hangnyeoul).
    function koNInsert(front, end) {
        const a = koParts(front.slice(-1)), b = koParts(end[0]);
        if (!a || !b || !a.f || b.i !== 11 || ![2, 3, 6, 7, 12, 17, 20].includes(b.m)) return front + end;
        return front + String.fromCharCode(0xAC00 + (2 * 21 + b.m) * 28 + b.f) + end.slice(1);
    }
    function koreanPurePlace(form, rnd = Math.random) {
        const ko = detectLang() === 'ko';
        const kind = normalizeKind('place', form.kind);
        const fit = KO_PURE_END.filter(e => e.kinds.includes(kind));
        const ends = fit.length ? fit : KO_PURE_END;
        let last = null;
        for (let i = 0; i < 40; i++) {
            const end = pickBy(ends, e => e.w, rnd);
            const front = pick(KO_PURE_FRONT, rnd);
            if (front.h.slice(-1) === end.h[0]) continue;
            const hangul = front.h + end.h;
            const roman = koRomanPlace(koNInsert(front.h, end.h), end.road ? front.h.length - 1 : -1);
            last = {
                name: ko ? hangul : roman,
                kor: { hangul, roman, givenH: hangul, stem: front.h, place: true, native: true },
                frags: [front, end].map(c => ({ t: c.h, en: c.en, ko: c.ko })),
                branch: 'pure', root: 'korean', cache: true,
            };
            if (KO_PURE_PLACE_NOT.has(hangul)) continue;
            return last;
        }
        return last;
    }
    const KO_PLACE_KINDS = ['hanja', 'pure'];
    function pickedKoPlaceKinds(form = {}) {
        return Array.isArray(form.koPlaceKinds) ? form.koPlaceKinds.filter(x => KO_PLACE_KINDS.includes(x)) : ['hanja'];
    }
    function koPlaceKinds(form = {}) {
        const k = pickedKoPlaceKinds(form);
        return k.length ? k : ['hanja'];
    }
    // ---------- v0.2.121: Korean places, today (요즘) — 송정역, 한솔동, 죽전로12길, 가양호수공원 ----------
    // Era chips for Korean places: Today (the default) or Old-style (the names from v0.2.63–0.2.70).
    // Mountains, rivers, forests and seas keep the old-style names on Today too: real ones are old names (북한산, 한강).
    const KO_PLACE_ERAS = ['now', 'old'];
    function koPlaceEra(form = {}) { return KO_PLACE_ERAS.includes(form.koPlaceEra) ? form.koPlaceEra : 'now'; }
    const KO_NATURE_KINDS = ['mountain', 'water', 'forest', 'sea'];
    // Plain syllables of today's place names (서현, 죽전, 가양, 상암), "hanja=sound=English=Korean".
    const KO_NOW_A = [
        '東=동=east=동녘', '西=서=west=서녘', '南=남=south=남녘', '北=북=north=북녘', '上=상=upper=위', '中=중=middle=가운데', '下=하=lower=아래',
        '大=대=great=큰', '新=신=new=새', '長=장=long=긴', '安=안=peaceful=편안한', '平=평=level=평평한', '光=광=bright=빛나는', '明=명=clear=밝은',
        '靑=청=blue=푸른', '白=백=white=흰', '金=금=gold=금', '松=송=pine=소나무', '竹=죽=bamboo=대나무', '梅=매=plum blossom=매화',
        '石=석=stone=돌', '花=화=flower=꽃', '月=월=moon=달', '文=문=letters=글월', '德=덕=virtue=덕', '佳=가=fine=아름다운',
        '美=미=beautiful=아름다운', '杏=행=ginkgo=은행나무',
    ].map(x => { const [t, rd, en, ko] = x.split('='); return { t, rd, en, ko }; });
    const KO_NOW_B = [
        '川=천=stream=내', '井=정=well=우물', '田=전=field=밭', '谷=곡=valley=골짜기', '林=림=woods=숲', '峴=현=hill pass=고개',
        '岩=암=rock=바위', '浦=포=inlet=포구', '山=산=mountain=산', '石=석=stone=돌', '松=송=pine=소나무', '陽=양=sunlight=볕',
        '源=원=source=근원', '溪=계=brook=시내', '坪=평=plain=들', '橋=교=bridge=다리', '陵=릉=hill=언덕', '塘=당=pond=못',
        '村=촌=village=마을', '湖=호=lake=호수', '興=흥=thriving=흥한', '堤=제=embankment=둑',
    ].map(x => { const [t, rd, en, ko] = x.split('='); return { t, rd, en, ko }; });
    // Endings: "hanja or Hangul=sound=English=Korean=kinds=weight=form[=Latin word]". Forms: admin (Songjeong-dong),
    // road (Songjeong-ro), word (Songjeong Station, the English word as on signs), apart (송정 폐교, written apart).
    // p = also after a native front (한솔동, 햇살공원).
    const KO_NOW_END = [
        '道=도=province=도=region=2=admin', '郡=군=county=군=region=2=admin', '區=구=district=구=region/city=1=admin',
        '市=시=city=시=city=3=admin', '新都市=신도시=new town=신도시=city=1=word=New Town',
        '洞=동=neighborhood=동=town=4=admin=p', '邑=읍=town=읍=town=1=admin', '面=면=township=면=town=1=admin', '里=리=village=리=town=1=admin',
        '마을=마을=village=마을=town=1=word=Maeul=p',
        '路=로=road=로=street=3=road=p', '大路=대로=boulevard=대로=street=1=road=p', '길=길=street=길=street=2=road=p',
        '센터=센터=center=센터=building=2=word=Center=p', '타워=타워=tower=타워=building=1=word=Tower', '빌딩=빌딩=building=빌딩=building=1=word=Building',
        '病院=병원=hospital=병원=building=1=word=Hospital', '圖書館=도서관=library=도서관=building=1=word=Library=p',
        '體育館=체육관=gym=체육관=building=1=word=Gymnasium=p', '會館=회관=hall=회관=building=1=word=Hall',
        '初等學校=초등학교=elementary school=초등학교=building=1=word=Elementary School=p', '中學校=중학교=middle school=중학교=building=1=word=Middle School',
        '아파트=아파트=apartments=아파트=building=1=word=Apartments=p', '市廳=시청=city hall=시청=building=1=word=City Hall',
        '驛=역=station=역=transit=4=word=Station=p', '入口驛=입구역=entrance station=입구역=transit=1=word=Entrance Station',
        '터미널=터미널=bus terminal=터미널=transit=1=word=Terminal', '港=항=port=항구=transit=1=word=Port', '空港=공항=airport=공항=transit=1=word=Airport',
        '公園=공원=park=공원=park=4=word=Park=p', '近隣公園=근린공원=neighborhood park=근린공원=park=1=word=Neighborhood Park',
        '湖水公園=호수공원=lake park=호수공원=park=1=word=Lake Park', '體育公園=체육공원=sports park=체육공원=park=1=word=Sports Park',
        '廣場=광장=plaza=광장=park=1=word=Plaza=p', '숲=숲=forest park=숲=park=1=word=Forest=p',
        '基地=기지=base=기지=fort=2=word=Base', '部隊=부대=army unit=부대=fort=1=word=Army Unit', '要塞=요새=fortress=요새=fort=1=word=Fortress',
        '哨所=초소=guard post=초소=fort=1=word=Outpost', '訓鍊所=훈련소=training camp=훈련소=fort=1=word=Training Camp',
        '廢校=폐교=closed school=폐교=ruins=2=apart=Abandoned School', '廢驛=폐역=closed station=폐역=ruins=1=apart=Abandoned Station',
        '廢工場=폐공장=abandoned factory=폐공장=ruins=1=apart=Abandoned Factory', '廢病院=폐병원=abandoned hospital=폐병원=ruins=1=apart=Abandoned Hospital',
        '廢鑛=폐광=abandoned mine=폐광=ruins=1=apart=Abandoned Mine', '廢터널=폐터널=abandoned tunnel=폐터널=ruins=1=apart=Abandoned Tunnel',
        '廢遊園地=폐유원지=abandoned amusement park=폐유원지=ruins=1=apart=Abandoned Amusement Park',
    ].map(x => {
        const [t, rd, en, ko, kinds, w, form, a, b] = x.split('=');
        const la = a && a !== 'p' ? a : '';
        return { t, rd, en, ko, kinds: kinds.split('/'), w: Number(w), form, la, pure: a === 'p' || b === 'p' };
    });
    // Road-name words as a whole front on some boards (중앙공원, 시민회관, 강변역).
    const KO_NOW_WORDS = { street: null, park: ['중앙', '평화', '문화', '시민', '행복', '미래', '강변', '해안', '희망'],
        building: ['중앙', '시민', '문화', '미래', '희망', '행복', '평화'], transit: ['중앙', '강변'] };
    const KO_NOW_WORD_RATE = { street: 0.4, park: 0.25, building: 0.25, transit: 0.15 };
    // …and only before these endings (no 평화시청, 중앙입구역, 강변공항).
    const KO_NOW_WORD_ENDS = new Set(['로', '대로', '길', '공원', '근린공원', '호수공원', '체육공원', '광장', '센터', '도서관', '체육관', '회관', '초등학교', '중학교', '병원', '빌딩', '타워', '역']);
    // Native fronts of today's new towns and parks (세종 한솔동·새롬동·도담동, 하늘공원), "word=English=Korean".
    const KO_NOW_PURE_FRONT = [
        '한솔=big pine=큰 소나무', '새롬=newness=새로움', '도담=growing well=탈 없이 잘 자라는', '아름=beauty=아름다움', '보람=worth=보람',
        '소담=plentiful=소담스러운', '해밀=clear sky after rain=비 갠 하늘', '가온=the middle=가운데', '한빛=great light=큰 빛', '햇살=sunlight=햇살',
        '푸른=green=푸른', '별빛=starlight=별빛', '새빛=new light=새 빛', '누리=world=세상', '하늘=sky=하늘', '한별=great star=큰 별',
        '늘봄=always spring=늘 봄', '나래=wings=날개', '미르=dragon=용', '단비=welcome rain=단비', '고운=fine=고운',
        '은빛=silver light=은빛', '들꽃=wildflower=들꽃', '다솜=love=사랑', '라온=joyful=즐거운', '아라=sea=바다', '한울=great fence=큰 울타리',
        '미리내=Milky Way=은하수', '달빛=moonlight=달빛', '노을=sunset glow=노을', '이슬=dew=이슬', '솔빛=pine green=솔빛', '새솔=young pine=어린 소나무',
        '늘푸른=evergreen=늘 푸른', '이음=link=이음',
    ].map(x => { const [h, en, ko] = x.split('='); return { h, en, ko }; });
    // Kinds a native front doesn't fit on Today: those boards stay hanja.
    const KO_NOW_PURE_NOT_KINDS = ['region', 'city', 'fort', 'ruins'];
    // Stems that are everyday words or read oddly (동정 sympathy, 가정 home, 문제 problem…), from a full listing.
    const KO_NOW_NOT = new Set(('동정 동산 동포 동석 동호 서정 서곡 서원 서평 서당 남정 남송 상정 상석 상당 상호 상제 중천 중정 중산 중석 중원 중흥 하교 대포 대교 대제 대당 신곡 신교 신호 신흥 장정 장교 장제 안정 평정 광포 광산 명곡 명산 명당 명제 청정 청산 청교 백정 백호 백제 금제 송전 매석 매제 석양 화교 화제 문전 문양 문교 문호 문제 가정 가전 가곡 가계 가교 가당 가호 가제 미천 미정 미곡 미림 미원 미제 행정 행원 푸른역 푸른동 푸른길 푸른숲 고운역 고운길 하늘길').split(' '));
    function koNowEnds(form, pure) {
        const kind = normalizeKind('place', form.kind);
        const now = KO_NOW_END.filter(e => !pure || e.pure);
        const fit = now.filter(e => e.kinds.includes(kind));
        if (fit.length) return fit;
        // Any (or a typed kind): today's endings plus the old nature ones.
        const nature = pure ? KO_PURE_END.filter(e => e.kinds.every(k => KO_NATURE_KINDS.includes(k))).map(e => ({ t: e.h, rd: e.h, en: e.en, ko: e.ko, kinds: e.kinds, w: e.w, form: 'old', la: '' }))
            : KO_PLACE_END.filter(e => e.kinds.every(k => KO_NATURE_KINDS.includes(k))).map(e => ({ ...e, form: 'old', la: '' }));
        return [...now, ...nature];
    }
    // One name on Today. stem = [{t, rd, en, ko}…] (hanja) or a native front; end from koNowEnds.
    function koNowBuild(stem, end, num, native, ko) {
        const stemH = stem.map(c => c.rd).join('');
        const tail = end.form === 'admin' && num ? `${num}${end.rd}` : end.form === 'road' && num ? `${end.rd}${num}길` : end.rd;
        const hangul = stemH + (end.form === 'apart' ? ' ' : '') + tail;
        const hanja = native ? null : stem.map(c => c.t).join('') + (end.form === 'admin' && num ? `${num}${end.t}` : end.form === 'road' && num ? `${end.t}${num}길` : end.t);
        let roman;
        if (end.form === 'admin') roman = num ? `${koRomanPlace(stemH)} ${num}-${koRomanPlace(end.rd).toLowerCase()}` : koRomanPlace(stemH + end.rd, stemH.length - 1);
        else if (end.form === 'road') roman = koRomanPlace(stemH + end.rd, stemH.length - 1) + (num ? ` ${num}-gil` : '');
        else if (end.form === 'word' || end.form === 'apart') roman = `${koRomanPlace(stemH)} ${end.la}`;
        else roman = koRomanPlace(stemH + end.rd);
        const endFrag = { t: end.t, rd: end.rd, en: end.en, ko: end.ko };
        if (num) endFrag.t = hanja ? hanja.slice(stem.map(c => c.t).join('').length) : tail;
        if (num) endFrag.rd = tail;
        const frags = native ? [{ t: stem[0].rd, en: stem[0].en, ko: stem[0].ko }, { t: tail, en: endFrag.en, ko: end.ko }]
            : [...stem.map(c => ({ t: c.t, rd: c.rd, en: c.en, ko: c.ko })), endFrag];
        return {
            name: ko ? hangul : roman,
            kor: { hangul, ...(native ? {} : { hanja }), roman, givenH: hangul, stem: stemH, place: true, now: true, ...(native ? { native: true } : {}) },
            frags, ...(native ? { branch: 'pure' } : {}), root: 'korean', cache: true,
        };
    }
    function koNowNum(end, rnd, native) {
        if (end.form === 'admin' && end.rd === '동' && !native && rnd() < 0.2) return 1 + Math.floor(rnd() * 3);
        if (end.form === 'road' && end.rd !== '길' && rnd() < 0.25) return 2 + Math.floor(rnd() * 39);
        return 0;
    }
    function koreanNowPlace(form, rnd = Math.random) {
        const ko = detectLang() === 'ko';
        const kind = normalizeKind('place', form.kind);
        const pk = koPlaceKinds(form);
        // v0.2.122: native station names are rare in real life, so with both chips on a station board takes one in four.
        const pure = pk.includes('pure') && !KO_NOW_PURE_NOT_KINDS.includes(kind) && (!pk.includes('hanja') || rnd() < (kind === 'transit' ? 0.25 : 0.5));
        const ends = koNowEnds(form, pure);
        let last = null;
        for (let i = 0; i < 40; i++) {
            const end = pickBy(ends, e => e.w, rnd);
            if (pure) {
                const front = pick(KO_NOW_PURE_FRONT, rnd);
                if (front.h.slice(-1) === end.rd[0]) continue;
                last = koNowBuild([{ rd: front.h, en: front.en, ko: front.ko }], end, koNowNum(end, rnd, true), true, ko);
                const plain = front.h + end.rd;
                if (KO_PURE_PLACE_NOT.has(plain) || KO_NOW_NOT.has(plain)) continue;
                return last;
            }
            const words = KO_NOW_WORDS[kind] === null ? KO_STREET_WORD : (KO_NOW_WORDS[kind] || []).map(h => KO_STREET_WORD.find(w => w.rd === h));
            const useWord = words.length && KO_NOW_WORD_ENDS.has(end.rd) && rnd() < (KO_NOW_WORD_RATE[kind] || 0);
            const stem = useWord ? [pick(words, rnd)] : [pick(KO_NOW_A, rnd), pick(KO_NOW_B, rnd)];
            const sounds = [...stem.map(c => c.rd).join(''), end.rd[0]];
            if (new Set(sounds).size < sounds.length) continue;
            const stemH = stem.map(c => c.rd).join('');
            last = koNowBuild(stem, end, koNowNum(end, rnd), false, ko);
            const plain = stemH + end.rd;
            if (KO_NOW_NOT.has(plain) || KO_PLACE_NOT.has(plain)) continue;
            if (!useWord && (KO_NOW_NOT.has(stemH) || KO_PLACE_NOT.has(stemH) || KO_PLACE_NOT.has(stemH[1] + end.rd[0]))) continue;
            return last;
        }
        return last;
    }
    // Place kinds → which place fragments fit (none listed = any fragment).
    const PLACE_CATS = {
        city: ['town', 'fort'], town: ['town', 'field'], street: ['town'], building: ['town', 'fort'], transit: ['water', 'coast', 'town'],
        park: ['field', 'town'], mountain: ['hill'], water: ['water'], forest: ['forest'], sea: ['coast', 'water'], fort: ['fort', 'hill'],
    };
    // v0.2.42: a sea or island name wants a sea fragment; water ones (spring, lake) may sit beside it but not alone.
    PLACE_CATS.sea.must = ['coast'];
    // v0.2.45: a street board tries a street first (Rue du Moulin, Mühlgasse, Nova ulica); the rest are districts.
    PLACE_CATS.street.street = true;
    const STREET = ['street'];
    // Street-only fragments (Via, -gasse, Bäcker-) stay out of every other place, family name and "of" place.
    function streetOnly(f) { return !!(f.cats && f.cats.every(c => c === 'street')); }
    function noStreet(list) { return list.filter(f => !streetOnly(f)); }
    // "Cache + AI" (polish) is a Cache name first, so it counts as Cache everywhere the form is concerned.
    const METHODS = ['ai', 'cache', 'polish', 'roster'];
    function isCache(form = {}) {
        return (form.method === 'cache' || form.method === 'polish') && (form.target === 'person' || form.target === 'place');
    }
    function isPolish(form = {}) {
        return form.method === 'polish' && isCache(form);
    }
    // v0.2.10: the chips can all be off (to switch from one to another in any order). The raw picks are
    // what the chips show; cacheRoots / cacheKinds still fall back to a default wherever a name is made.
    function pickedRoots(form = {}) {
        return Array.isArray(form.roots) ? form.roots.filter(x => ARCHIVE_ROOTS.includes(x)) : ['oldenglish'];
    }
    function pickedKinds(form = {}) {
        return Array.isArray(form.ckinds) ? form.ckinds.filter(x => CACHE_KINDS.includes(x)) : ['common'];
    }
    // What's missing before a Cache name can be made ('' when nothing is).
    function cacheNeed(form = {}) {
        if (!isCache(form)) return '';
        if (!pickedRoots(form).length) return 'roots';
        if (form.target === 'person' && !pickedKinds(form).length) return 'kinds';
        if (form.target === 'person' && pickedRoots(form).includes('korean') && !pickedKoKinds(form).length) return 'koKinds';
        if (form.target === 'place' && pickedRoots(form).includes('korean') && !pickedKoPlaceKinds(form).length) return 'koPlaceKinds';
        return '';
    }
    function cacheRoots(form = {}) {
        // v0.2.89: Chinese has places too (before, place boards left it out).
        // v0.2.117: Japanese has places too (v0.2.109 to v0.2.116 left it out of place boards).
        const r = (Array.isArray(form.roots) ? form.roots : []).filter(x => ARCHIVE_ROOTS.includes(x));
        return r.length ? r : ['oldenglish'];
    }
    function cacheKinds(form = {}) {
        const k = (Array.isArray(form.ckinds) ? form.ckinds : []).filter(x => CACHE_KINDS.includes(x));
        return k.length ? k : ['common'];
    }
    // v0.2.8: Split (one root per name, in turn) or Merge (two different roots in each name).
    // Cache and AI keep their own choice. Only matters with two or more roots.
    const ROOT_MIXES = ['split', 'merge'];
    function cacheMerge(form = {}) {
        return isCache(form) && form.rootMix === 'merge' && cacheRoots(form).length > 1 && !koMergeOff(form) && !zhMergeOff(form) && !jpMergeOff(form) && !latMergeOff(form);
    }
    // v0.2.58: a Korean name can't blend with another root, so Merge runs as Split while Korean is on.
    function koMergeOff(form = {}) {
        return isCache(form) && form.rootMix === 'merge' && cacheRoots(form).length > 1 && cacheRoots(form).includes('korean');
    }
    // v0.2.75: the same for Chinese.
    function zhMergeOff(form = {}) {
        return isCache(form) && form.rootMix === 'merge' && cacheRoots(form).length > 1 && cacheRoots(form).includes('chinese');
    }
    // v0.2.109: and for Japanese.
    function jpMergeOff(form = {}) {
        return isCache(form) && form.rootMix === 'merge' && cacheRoots(form).length > 1 && cacheRoots(form).includes('japanese');
    }
    // Every ordered pair of two different roots, shuffled: names take them in turn.
    function rootPairs(roots, rnd = Math.random) {
        const pairs = [];
        for (const a of roots) for (const b of roots) if (a !== b) pairs.push([a, b]);
        for (let i = pairs.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pairs[i], pairs[j]] = [pairs[j], pairs[i]]; }
        return pairs;
    }
    // v0.2.1: the AI can follow the same roots. Kept apart from the Cache roots (form.aiRoots),
    // and empty means "any", so nothing changes until a root is picked.
    function aiRoots(form = {}) {
        if (notAi(form) || (form.target !== 'person' && form.target !== 'place')) return [];
        return (Array.isArray(form.aiRoots) ? form.aiRoots : []).filter(x => CACHE_ROOTS.includes(x));
    }
    // When another choice says the opposite, only one goes to the AI:
    // typed "Like this" words lead, and Lovecraftian invented people stay eldritch.
    function aiRootsOff(form = {}) {
        if (!aiRoots(form).length) return '';
        if (likeWords(form).length) return 'like';
        if (form.vibe === 'cosmic' && form.target === 'person' && realMode(form) === 'invented') return 'cosmic';
        return '';
    }
    function aiRootsUsed(form = {}) {
        return aiRootsOff(form) ? [] : aiRoots(form);
    }
    function aiMerge(form = {}) {
        return form.aiRootMix === 'merge' && aiRootsUsed(form).length > 1 && !mergeBlocked(form);
    }
    // v0.2.55: "real names / places only" can't come back blended from two roots, so Merge goes out as Split
    // (the row says so; the saved choice stays Merge for when the real choice changes).
    function mergeBlocked(form = {}) {
        return form.aiRootMix === 'merge' && aiRootsUsed(form).length > 1 && realMode(form) === 'only';
    }
    function mixNoteHtml(form) {
        const on = mergeBlocked(form);
        return `<div class="tbd-note" id="tbd_mix_note"${on ? '' : ' hidden'}>${on ? escapeHtml(T().mergeOff[form.target === 'place' ? 'place' : 'person']) : ''}</div>`;
    }
    // "built from Latin or Celtic" / "blending Latin and Celtic" for the short ✨ and part lines.
    function rootsPhrase(form, roots, verb) {
        return aiMerge(form) ? `${verb === 'keep' ? 'Keep it blending' : 'Blend'} ${rootNames(roots, 'and')} name roots in one name.`
            : `${verb === 'keep' ? 'Keep it built from' : 'Build it from'} ${rootNames(roots)} name roots.`;
    }
    function rootNames(roots, join = 'or') {
        const n = roots.map(r => STRINGS.en.roots[r]);
        return n.length > 1 ? `${n.slice(0, -1).join(', ')} ${join} ${n[n.length - 1]}` : (n[0] || '');
    }
    const VOWEL = /[aeiouyæœ]/i;
    // Glue two fragments: one letter where they'd double up (Wulf + frith → Wulfrith).
    // With elide (Greek, Slavic) a vowel meeting a vowel drops the first one (Aristo + ippos → Aristippos).
    function glue(a, b, elide = false, link = '') {
        if (!a) return b;
        if (!b) return a;
        const last = a[a.length - 1].toLowerCase();
        const first = b[0].toLowerCase();
        if (elide && VOWEL.test(last) && VOWEL.test(first) && a.length > 2) return a.slice(0, -1) + b;
        // Latin and Slavic place names join two consonants with -o- (Noviomagus, Belozersk).
        if (link && /[a-z]/.test(last) && /[a-z]/.test(first) && !VOWEL.test(last) && !VOWEL.test(first)) return a + link + b;
        if (last === first) return a + b.slice(1);
        return a + b;
    }
    function capFirst(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }
    // Hard to say: four consonants in a row, or the same letter three times.
    function sayable(s) {
        // v0.2.36: accents count as their plain letter (Grünfeld is not "grnfeld").
        const w = String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/[^a-zæœ]/g, '');
        // v0.2.33: qu always takes a, e, i or o after it (no Aqudunum, Aqus, Aquwulf).
        return !/[^aeiouyæœ]{4,}/.test(w) && !/[aeiouy]{4,}/.test(w) && !/(.)\1\1/.test(w) && !/qu(?![aeio])/.test(String(s).toLowerCase());
    }
    function syllableCount(s) {
        return (String(s).toLowerCase().match(/[aeiouyæœ]+/g) || []).length;
    }
    function fitCats(list, cats) {
        if (!cats) return list;
        const ok = list.filter(f => !f.cats || f.cats.some(c => cats.includes(c)));
        return ok.length ? ok : list;
    }
    // Only fragments that fit, and nothing when none do (for the optional extras).
    function strictCats(list = [], cats) {
        if (!cats) return list;
        return list.filter(f => !f.cats || f.cats.some(c => cats.includes(c)));
    }
    function genderOf(form, rnd) {
        if (form.gender === 'feminine') return 'f';
        if (form.gender === 'masculine') return 'm';
        return rnd() < 0.5 ? 'm' : 'f';
    }
    function pickWeighted(weights, rnd) {
        const keys = Object.keys(weights).filter(k => weights[k] > 0);
        let r = rnd() * keys.reduce((s, k) => s + weights[k], 0);
        for (const k of keys) { r -= weights[k]; if (r < 0) return k; }
        return keys[keys.length - 1];
    }
    // Archo + archos, Slav + slava: the same word twice.
    function sameStem(a, b) {
        const x = dropVowel(a).toLowerCase(), y = b.toLowerCase();
        return x.length >= 3 && y.startsWith(x.slice(0, 4));
    }
    // v0.2.25: the head and the ending sound the same at the join (Gor + gorod, Stell + ella, Gwyn + wyn, Iust + ius).
    function soundKey(t) { return String(t).toLowerCase().replace(/ch/g, 'k').replace(/c/g, 'k'); }
    function sameSound(a, b) {
        const x = soundKey(a), y = soundKey(b);
        if (x.length < 3 || y.length < 3) return false;
        return x.slice(0, 3) === y.slice(0, 3) || y.startsWith(x) || x.endsWith(y.slice(0, 3));
    }
    // v0.2.25: two place fragments that say the same thing (Castro + dunum = fort + fort, Bec + mare = stream + pond).
    const MEANING_SKIP = new Set(['of', 'the', 'by', 'on', 'at', 'a', 'an', 'to', 'for', 'in', 'near', 'place', 'land', 'belonging', 'having', 'like', 's', 'child']);
    const MEANING_KIN = {
        great: 'big', big: 'big', large: 'big', little: 'small', small: 'small',
        water: 'water', lake: 'water', river: 'water', stream: 'water', sea: 'water', pool: 'water', spring: 'water', pond: 'water', marsh: 'water', well: 'water', brook: 'water',
        wood: 'wood', woods: 'wood', forest: 'wood', grove: 'wood', woodland: 'wood',
        hill: 'hill', mountain: 'hill', height: 'hill', ridge: 'hill', peak: 'hill', top: 'hill', topmost: 'hill', upland: 'hill', hillock: 'hill',
        fort: 'fort', stronghold: 'fort', castle: 'fort', ringfort: 'fort', fortress: 'fort', tower: 'fort', camp: 'fort',
        town: 'town', city: 'town', village: 'town', homestead: 'town', settlement: 'town', farmstead: 'town', farm: 'town', dwelling: 'town',
        valley: 'vale', dale: 'vale', glen: 'vale', field: 'field', fields: 'field', meadow: 'field', plain: 'field', island: 'isle',
    };
    function meaningKeys(f) {
        return new Set(((f && f.en) || '').toLowerCase().match(/[a-z]+/g)?.filter(w => !MEANING_SKIP.has(w)).map(w => MEANING_KIN[w] || w) || []);
    }
    function meaningClash(a, b) {
        const x = meaningKeys(a);
        for (const k of meaningKeys(b)) if (x.has(k)) return true;
        return false;
    }
    // v0.2.30: an extra word may not say the opposite of the name either (Grand-Pontfach = great … small,
    // Magnocot Parva = great … little).
    const OPPOSITES = [['big', 'small'], ['upper', 'lower'], ['old', 'new']];
    function oppositeClash(a, b) {
        const x = meaningKeys(a), y = meaningKeys(b);
        return OPPOSITES.some(([p, q]) => (x.has(p) && y.has(q)) || (x.has(q) && y.has(p)));
    }
    // v0.2.25: a place of two describing words and no thing (Shan + boy = old + yellow). Slavic -ica / -ets
    // ("little") make real place names out of one describing word (Belica, Starets), so they don't count.
    const ADJ_WORDS = new Set(['great', 'big', 'small', 'little', 'white', 'black', 'red', 'blue', 'blue-green', 'green', 'high', 'old', 'new', 'long', 'fair', 'dark', 'grey', 'light grey', 'yellow', 'speckled', 'rough', 'streaked', 'broad', 'cold', 'brown', 'swift', 'dry', 'wet', 'quiet', 'upper', 'lower', 'beautiful', 'fine', 'holy', 'bad']);
    function isAdj(f) { return ADJ_WORDS.has(((f && f.en) || '').split(',')[0].trim().toLowerCase()); }
    // v0.2.26: …but never "great" + "little" (Megalets).
    function twoAdjectives(h, t) { return isAdj(h) && isAdj(t) && (!(t.en === 'little' && t.t.length <= 3) || /^(great|big)\b/.test(h.en)); }
    // v0.2.26: dropping a vowel left the same vowel twice (Nea + evo → Neevo, Dio + ippe → Diippe).
    function newDoubleVowel(text, h, t) {
        const d = /(aa|ee|ii|oo|uu)/i;
        return d.test(text) && !d.test(h) && !d.test(t);
    }
    // v0.2.25: Slavic "upper / lower / great / little / old" agree with the place (Velika Reka, Gornje Selo, Stari Grad).
    const SLAVIC_ADJ = { Gornji: 'Gornj', Donji: 'Donj', Veliki: 'Velik', Mali: 'Mal', Stari: 'Star' };
    function slavicAgree(word, place) {
        const stem = SLAVIC_ADJ[word];
        if (!stem) return word;
        if (/a$/i.test(place)) return `${stem}a`;
        if (/[oe]$/i.test(place)) return stem + (/j$/.test(stem) ? 'e' : 'o');
        return word;
    }
    // Merge: each fragment keeps the root it came from, for the fragments line.
    function tagRoot(f, r, on) { return on ? { ...f, r } : f; }
    // One given name: head + ending. The two parts never mean the same thing (Wulf + wulf).
    // Merge: the head from one root, the ending from another (root2). Joins follow whichever has the rule.
    // v0.2.29: a t or l, a vowel, the same t or l again sounds like a stutter (Mart + ata → Martata,
    // Fel + ella → Felella). Only t and l, and only endings that close on a vowel or -us, so real shapes
    // like Steinunn, Kenin or Adalolf stay.
    function echoSyllable(h, t) {
        const c = String(h).slice(-1).toLowerCase();
        return /[tl]/.test(c) && /^[aeiouy]/i.test(t) && String(t).charAt(1).toLowerCase() === c && /([aeiouy]|us)$/i.test(t);
    }
    function cacheGiven(root, g, rnd, root2 = '', want = '') {
        const R = CACHE[root];
        const mix = !!root2 && root2 !== root;
        const E = mix ? CACHE[root2] : R;
        const elide = R.elide || E.elide;
        const heads = celtOnly(R.head, R, want).filter(f => !(g === 'f' && R.mascOnly && R.mascOnly.has(f.t)));
        const tails = celtOnly(g === 'f' ? E.fem : E.masc, E, want, true);
        // v0.2.50: Slavic -ka drops the linking vowel before it (Slavka, Zlatka, not Slavoka).
        const kaJoin = (h, t) => (E === CACHE.slavic && t.t === 'ka' ? h.t.replace(/[aeiouy]$/i, '') + 'ka' : glue(h.t, t.t, elide));
        const make = (h, t) => ({ text: kaJoin(h, t), frags: [tagRoot(h, root, mix), tagRoot(t, root2, mix)], root });
        for (let i = 0; i < 20; i++) {
            const h = pick(heads, rnd);
            const t = pick(tails, rnd);
            if (t.en && h.en === t.en) continue;
            if (sameStem(h.t, t.t) || sameSound(h.t, t.t)) continue;
            // …but not after two consonants or g, k, h (Dobrka, Bogka, Tihka).
            if (E === CACHE.slavic && t.t === 'ka' && /([^aeiouy]{2}|[gkh])$/i.test(h.t.replace(/[aeiouy]$/i, ''))) continue;
            const text = kaJoin(h, t);
            if (!sayable(text)) continue;
            // v0.2.26: the ending must still be there (Mega + a → Mega) and not leave a doubled vowel.
            if (text.toLowerCase() === h.t.toLowerCase() || newDoubleVowel(text, h.t, t.t)) continue;
            if (echoSyllable(h.t, t.t)) continue;
            if (R.frenchWords && R.frenchWords.has(h.t) && E.germanEnds && E.germanEnds.has(t.t)) continue;
            // v0.2.35: a Celtic name keeps to one language (no Kierwyn, Cynrix, Gwynait); Fer means "man".
            if ((R.branchOf || E.branchOf) && !celtFits((R.branchOf || {})[h.t] || '', (E.branchOf || {})[t.t] || '', want)) continue;
            if (g === 'f' && R.mascOnly && R.mascOnly.has(h.t)) continue;
            if ((R.noHiatus || E.noHiatus) && !elide) {
                if (VOWEL.test(h.t.slice(-1)) && VOWEL.test(t.t[0])) continue;
                // …nor three consonants (Baudgarde, Lamsende): Ermengarde and Hersende stay.
                if (((h.t.match(/[^aeiouy]+$/i) || [''])[0] + (t.t.match(/^[^aeiouy]+/i) || [''])[0]).length >= 3) continue;
            }
            if ((R.notNames && R.notNames.has(text.toLowerCase())) || (E.notNames && E.notNames.has(text.toLowerCase()))) continue;
            return make(h, t);
        }
        return make(heads[0], tails[0]);
    }
    // v0.2.29: Slavic -ovo after a hard sound, -evo after a soft one (Krasnovo, Tikhovo; Kovačevo).
    function slavicOvo(head, t, E) {
        if (!/^[oe]vo$/.test(t.t) || E !== CACHE.slavic) return t;
        const stem = String(head).replace(/[aeiouy]+$/i, '');
        const want = /(j|c|č|ć|š|ž|đ|ch|sh|zh|ts)$/i.test(stem) ? 'evo' : 'ovo';
        return t.t === want ? t : (E.placeTail.find(f => f.t === want) || t);
    }
    // v0.2.43: a two-word Latin place: a place word + an adjective that agrees with it (Aquae Albae,
    // Portus Magnus, Clara Vallis), or + a man's name (Forum Aureliani, like Forum Iulii).
    const LATIN_AGREE = { m: 'us', f: 'a', n: 'um', fp: 'ae', np: 'a' };
    const STREET_WEIGHT = { Via: 3, Vicus: 3, Semita: 2, Clivus: 1 };
    const STREET_FREE = 4;
    function pickBy(list, weight, rnd) {
        let r = rnd() * list.reduce((a, f) => a + weight(f), 0);
        for (const f of list) { r -= weight(f); if (r < 0) return f; }
        return list[list.length - 1];
    }
    function twoWordPlace(R, root, cats, rnd) {
        const need = (cats && cats.must) || cats;
        const nouns = need ? R.placeWords.filter(f => f.cats.some(c => need.includes(c))) : noStreet(R.placeWords);
        if (!nouns.length) return null;
        // v0.2.47: in a Roman town most streets were a vicus or a via, few a clivus (a sloping street).
        // (A street word like Vicus comes back on purpose, so it isn't counted as a first part then.)
        const noun = need === STREET ? { ...pickBy(nouns, f => STREET_WEIGHT[f.t] || 1, rnd), street: true } : pick(nouns, rnd);
        if (rnd() < 0.25) {
            const who = cacheGiven(root, 'm', rnd);
            // v0.2.45: a Roman road takes the man's name as an adjective (Via Appia, Via Flaminia).
            if (noun.t === 'Via' && /ius$/.test(who.text)) {
                const adj = who.text.replace(/us$/, 'a');
                if (!sameSound(noun.t, adj)) return { text: `Via ${adj}`, frags: [noun, { t: adj, en: `of ${who.text} (a man's name)`, ko: `${who.text}의 (사람 이름)` }], root };
            }
            const gen = /ius$/.test(who.text) ? who.text.replace(/us$/, 'i') : /us$/.test(who.text) ? who.text.replace(/us$/, 'i') : /ian$/.test(who.text) ? `${who.text}i` : '';
            // Not the same sound twice (Collis Columbici, Vicus Victini).
            // v0.2.48: but a via never takes the genitive (Via Laurelli); it gets an adjective then.
            if (gen && noun.t !== 'Via' && !sameSound(noun.t, gen)) return { text: `${noun.t} ${gen}`, frags: [noun, { t: gen, en: `of ${who.text} (a man's name)`, ko: `${who.text}의 (사람 이름)` }], root };
        }
        const adjs = R.placeAdj.filter(a => (!a.cats || a.cats.some(c => noun.cats.includes(c) && (!need || need.includes(c)))) && !meaningClash(noun, a) && !sameSound(noun.t, a.t));
        const a = pick(adjs, rnd);
        // v0.2.48: a stem like Sacr- takes -er, not -us, for a masculine word (Clivus Sacer, not Sacrus).
        const end = LATIN_AGREE[R.wordGender[noun.t]];
        const word = { ...a, t: end === 'us' && /[^aeiou]r$/.test(a.t) ? a.t.slice(0, -1) + 'er' : a.t + end, use: a.t.toLowerCase() };
        delete word.cats;
        const first = rnd() < 0.25;
        return { text: first ? `${word.t} ${noun.t}` : `${noun.t} ${word.t}`, frags: first ? [word, noun] : [noun, word], root };
    }
    // A place: head + tail, now and then with "Great …" / "…-on-Sea", or named for a saint (St. Edwin's, Kilbran).
    // Merge: the head from one root and the tail from another (root2); no saint's name then.
    // v0.2.44: Latin -etum is "a grove of" a tree or plant (Pinetum, Quercetum, Lauretum), never of a wolf or of gold.
    const PLANT_WORDS = /\b(oak|beech|pine|ash tree|birch|elm|linden|fir|laurel|olive|alder|hazel|cypress|wine|vine|flower|apple|yew|willow|thorn|broom|reed|rush)\b/;
    // v0.2.44: Latin Magna / Parva agree with the place before them (Albetum Magnum, Campus Parvus, Aquilia Magna).
    function latinPost(word, place) {
        if (!/^(Magn|Parv)a$/.test(word)) return word;
        const end = /um$/.test(place) ? 'um' : /us$/.test(place) ? 'us' : 'a';
        return word.slice(0, -1) + end;
    }

    // v0.2.45: streets. Each root names them its own way: Rue du Moulin, Mühlgasse, Kirkgata, Mill Lane,
    // Nova ulica, Hiera Hodos, Stryd Fawr, Via Lata. A road can also be named for the town it leads to
    // (Rue de Caen, Hamburger Straße, Krasnogorska ulica, Via Ostiensis, Heol Caerdydd).
    const SF = (t, en, ko, extra = {}) => ({ t, en, ko, ...extra });
    const STREET_NOUNS = {
        norman: [SF('Rue', 'street', '거리', { g: 'f' }), SF('Ruelle', 'alley', '골목', { g: 'f' }), SF('Venelle', 'alley', '골목', { g: 'f' }), SF('Chemin', 'way', '길', { g: 'm' })],
        oldenglish: [SF('Street', 'street', '거리'), SF('Lane', 'lane', '골목길'), SF('Row', 'row of houses', '집들이 늘어선 길')],
        slavic: [SF('ulica', 'street', '거리')],
        greek: [SF('Hodos', 'road', '길'), SF('Agyia', 'street', '거리'), SF('Stoa', 'colonnade', '주랑')],
        W: [SF('Stryd', 'street', '거리'), SF('Heol', 'road', '길')],
        G: [SF('Sráid', 'street', '거리', { g: 'f' }), SF('Bóthar', 'road', '길', { g: 'm' })],
    };
    const STREET_ADJ = {
        // [feminine, masculine, en, ko]
        norman: [['Neuve', 'Neuf', 'new', '새'], ['Haute', 'Haut', 'upper', '윗'], ['Basse', 'Bas', 'lower', '아랫'], ['Verte', 'Vert', 'green', '푸른'], ['Grande', 'Grand', 'great', '큰']],
        oldenglish: 'High=high=큰;Mill=mill=방앗간;Church=church=교회;Bridge=bridge=다리;Market=market=장터;Fish=fish=물고기;Bread=bread=빵;Wood=wood=숲;Water=water=물;Castle=castle=성;Silver=silver=은;Milk=milk=우유;Friar=friar=수도사;Sheep=sheep=양;Cross=cross=십자가;Well=well=우물',
        slavic: 'Nova=new=새;Stara=old=옛;Gornja=upper=윗;Donja=lower=아랫;Velika=great=큰;Mala=little=작은;Kamena=stone=돌;Crkvena=church=교회;Mlinska=mill=방앗간;Kovačka=smiths=대장장이들의;Kožarska=tanners=무두장이들의;Mesnička=butchers=푸줏간의;Ribarska=fishers=어부들의;Lončarska=potters=옹기장이들의;Zlatarska=goldsmiths=금세공인들의',
        greek: 'Mese=middle=가운뎃;Stene=narrow=좁은;Kerameike=of the potters=옹기장이들의;Kale=fair=고운;Hiera=sacred=거룩한;Makra=long=긴;Nea=new=새;Palaia=old=옛;Megale=great=큰;Plateia=broad=넓은;Leuke=white=흰;Chryse=golden=금빛;Basilike=royal=왕의',
        W: 'Fawr=great=큰;Fach=small=작은;Goch=red=붉은;Ddu=black=검은;Wen=white=흰;Newydd=new=새;Hir=long=긴;Uchaf=upper=윗;Isaf=lower=아랫;Las=blue-green=푸른;Lwyd=grey=잿빛;Felen=yellow=노란',
        // [after a feminine noun (lenited), after a masculine one, en, ko]
        G: [['Mhór', 'Mór', 'great', '큰'], ['Bheag', 'Beag', 'small', '작은'], ['Nua', 'Nua', 'new', '새'], ['Dhubh', 'Dubh', 'black', '검은'], ['Bhán', 'Bán', 'white', '흰'], ['Ghlas', 'Glas', 'green', '푸른'], ['Ard', 'Ard', 'high', '높은']],
    };
    for (const k of ['oldenglish', 'slavic', 'greek', 'W']) STREET_ADJ[k] = F(STREET_ADJ[k]);
    // A street word + a word for it (counted as its "ending" so one list doesn't repeat it).
    function streetTwo(nounKey, adjKey, rnd, first = false, root = '') {
        const noun = pick(STREET_NOUNS[nounKey], rnd);
        let a = pick(STREET_ADJ[adjKey], rnd);
        if (Array.isArray(a)) a = SF(noun.g === 'm' ? a[1] : a[0], a[2], a[3]);
        const word = { ...a, use: a.t.toLowerCase() };
        if (sameSound(noun.t, word.t)) return null;
        const text = first ? `${word.t} ${noun.t}` : `${noun.t} ${word.t}`;
        return { text, frags: first ? [word, noun] : [noun, word], root };
    }
    // One word: a head + a street ending (Mühlgasse, Kirkgata, Mickle + gate). Each half is checked
    // on its own, since such words join whole words (Kirchgasse, Fischmarkt).
    function streetWord(root, root2, rnd) {
        const R = CACHE[root], E = CACHE[root2 || root];
        const mix = !!root2 && root2 !== root;
        const heads = fitCats(R.placeHead, STREET);
        const tails = E.placeTail.filter(streetOnly);
        if (!tails.length) return null;
        for (let i = 0; i < 30; i++) {
            const h = pick(heads, rnd), t = pick(tails, rnd);
            if (h.en === t.en || sameSound(h.t, t.t) || meaningClash(h, t)) continue;
            const text = capFirst(h.t + t.t);
            if (!sayable(h.t) || !sayable(t.t) || /(.)\1\1/i.test(text)) continue;
            return { text, frags: [tagRoot(h, root, mix), tagRoot(t, root2, mix)], root };
        }
        return null;
    }
    const STREET_TO = {
        latin: p => {
            const base = dropVowel(noAccents(p.text).replace(/(is|us|um|ia|os)$/i, ''));
            return { text: `Via ${base}ensis`, frags: [SF('Via', 'road', '길', { street: true }), ...p.frags, SF('ensis', '(road) to', '~로 가는')] };
        },
        norman: p => {
            const de = /^[aeiouyh]/i.test(noAccents(p.text)) ? "d'" : 'de ';
            return { text: `Rue ${de}${p.text}`, frags: [SF('Rue', 'street', '거리'), SF(de.trim(), 'to', '~로 가는'), ...p.frags] };
        },
        germanic: p => (/[aiouy]$/i.test(p.text) ? null : { text: `${p.text}${/e$/.test(p.text) ? 'r' : 'er'} Straße`, frags: [...p.frags, SF('er Straße', 'road to', '~로 가는 길')] }),
        slavic: p => {
            const adj = slavicFem(slavicSki(p.text));
            return sayable(adj) ? { text: `${adj} ulica`, frags: [...p.frags, SF('ska ulica', 'road to', '~로 가는 길')] } : null;
        },
        celtic: p => ({ text: `Heol ${p.text}`, frags: [SF('Heol', 'road (to)', '~로 가는 길'), ...p.frags] }),
        oldenglish: p => ({ text: `${p.text} Lane`, frags: [...p.frags, SF('Lane', 'lane (to)', '~로 가는 길')] }),
    };
    const STREETS = {
        latin: (rnd, want, town) => (rnd() < 0.2 ? STREET_TO.latin(town()) : twoWordPlace(CACHE.latin, 'latin', STREET, rnd)),
        norman: (rnd, want, town) => {
            const r = rnd();
            if (r < 0.2) return STREET_TO.norman(town());
            if (r < 0.75) {
                const noun = pick(STREET_NOUNS.norman, rnd);
                const w = pick(CACHE.norman.dwellWord.filter(d => d.t !== 'rue'), rnd);
                const art = w.cats && w.cats.includes('dela') ? 'de la ' : 'du ';
                return { text: `${noun.t} ${art}${capFirst(w.t)}`, frags: [noun, SF(`${art}${capFirst(w.t)}`, `of the ${w.en}`, w.ko, { use: w.t })] };
            }
            const two = streetTwo('norman', 'norman', rnd);
            // The great street goes first and joins up: Grande-Rue, Grand-Chemin.
            if (two && /^Grand/.test(two.frags[1].t)) return { text: `${two.frags[1].t}-${two.frags[0].t}`, frags: [two.frags[1], two.frags[0]] };
            return two;
        },
        oldenglish: (rnd, want, town) => (rnd() < 0.2 ? STREET_TO.oldenglish(town()) : streetTwo('oldenglish', 'oldenglish', rnd, true)),
        germanic: (rnd, want, town) => (rnd() < 0.2 ? STREET_TO.germanic(town()) : streetWord('germanic', '', rnd)),
        norse: rnd => streetWord('norse', '', rnd),
        slavic: (rnd, want, town) => (rnd() < 0.3 ? STREET_TO.slavic(town()) : streetTwo('slavic', 'slavic', rnd, true)),
        greek: rnd => streetTwo('greek', 'greek', rnd, true),
        celtic: (rnd, want, town) => {
            const lang = want || (rnd() < 0.5 ? 'W' : 'G');
            if (lang === 'W' && rnd() < 0.2) return STREET_TO.celtic(town('W'));
            return streetTwo(lang, lang, rnd);
        },
    };
    // A road is named for a town of a few syllables, not a long one (no Via Rubosteadensis).
    function shortTown(make) {
        let p;
        for (let i = 0; i < 4; i++) { p = make(); if (p.text.length <= 9) break; }
        return p;
    }
    function streetPlace(root, root2, rnd, want = '') {
        if (rnd() >= 0.7) return null;
        const mix = !!root2 && root2 !== root;
        let st = null;
        if (!mix) {
            const town = (w = want) => shortTown(() => cachePlace(root, ['town'], rnd, true, '', w));
            st = STREETS[root] ? STREETS[root](rnd, want, town) : null;
            return st ? { ...st, root } : null;
        }
        // Merge: a road to a merged town, in one root's way (Rue de Llanville), or one root's head
        // and the other's street ending (Pontgasse).
        // Merge: one root's head and the other's street ending (Pontgasse, Hvitbrygge), a road to a merged
        // town in one root's way (Rue de Llanbourg, Heol Courgarv), or now and then one root's own street.
        const tail = CACHE[root2].placeTail.some(streetOnly);
        // v0.2.46: a Slavic "road to" (-ska ulica) only for a town with a Slavic ending (Llanecka, not Chernototska).
        const to = [root, root2].filter(r => STREET_TO[r]);
        const r0 = rnd();
        if (tail && r0 < 0.5) st = streetWord(root, root2, rnd);
        // v0.2.47: without one-word street endings, a road to a town only now and then (no Rue de ten times).
        else if (to.length && r0 < (tail ? 0.8 : 0.35)) {
            const r = pick(to, rnd);
            // (Otherwise one root's own street below, so Rue de doesn't take its turn.)
            const p = r !== 'slavic' || root2 === 'slavic' ? shortTown(() => cachePlace(root, ['town'], rnd, true, root2)) : null;
            st = p && STREET_TO[r](p);
            if (st) st = { ...st, frags: st.frags.map(f => (f.r ? f : tagRoot(f, r, true))) };
        }
        if (!st) {
            const r = pick([root, root2].filter(x => STREETS[x]), rnd);
            const town = (w = want) => shortTown(() => cachePlace(r, ['town'], rnd, true, '', w));
            st = r ? STREETS[r](rnd, want, town) : null;
            if (st) st = { ...st, frags: st.frags.map(f => tagRoot(f, r, true)) };
        }
        return st ? { ...st, root } : null;
    }
    function cachePlace(root, cats, rnd, plain = false, root2 = '', want = '') {
        const R = CACHE[root];
        const mix = !!root2 && root2 !== root;
        const E = mix ? CACHE[root2] : R;
        const elide = R.elide || E.elide, link = R.link || E.link;
        if (cats && cats.street && !plain) {
            const st = streetPlace(root, root2, rnd, want);
            if (st) return st;
        }
        if (!mix && !plain && R.saint && (!cats || cats.includes('town')) && rnd() < 0.07) {
            const g = rnd() < 0.5 ? 'm' : 'f';
            // v0.2.35: Welsh saints' places are Llan + the name, Gaelic ones Kil + the name.
            const lang = R.saintW ? (want || (rnd() < 0.5 ? 'G' : 'W')) : '';
            const who = cacheGiven(root, g, rnd, '', lang);
            const pattern = lang === 'W' ? R.saintW : R.saint[g];
            const name = /^(Kil|Llan)/.test(pattern) ? who.text.toLowerCase() : who.text;
            const text = pattern.replace('{}', name);
            const lead = pattern.split('{}')[0].trim().replace(/-$/, '');
            const frag = lead === 'Kil' || lead === 'Llan' ? { t: lead, en: 'church of', ko: '~의 교회' } : { t: lead, en: 'saint', ko: '성인' };
            if (sayable(text)) return { text, frags: [frag, ...who.frags], root, saint: true };
        }
        if (!mix && !plain && R.placeWords && rnd() < (cats ? 0.5 : 0.3)) {
            const two = twoWordPlace(R, root, cats, rnd);
            if (two) return two;
        }
        // v0.2.35: with a wanted Celtic language, only its words (and shared ones) to begin with.
        const heads = celtOnly(cats ? fitCats(R.placeHead, cats) : noStreet(R.placeHead), R, want);
        let tails = celtOnly(cats ? fitCats(E.placeTail, cats) : noStreet(E.placeTail), E, want, true);
        // v0.2.36: in a Merge, a Celtic ending that reads as English (boy, more) only after a Celtic head.
        if (mix && E.englishLook) {
            const kept = tails.filter(f => !E.englishLook.has(f.t));
            if (kept.length) tails = kept;
        }
        // v0.2.25: a picked place kind wants one fragment of that kind (no "forest" called Magnana),
        // unless the root has too few to find one in time.
        const need = (cats && cats.must) || cats;
        const ofKind = f => !!(f.cats && need && f.cats.some(c => need.includes(c)));
        // v0.2.25: an Old English word + a short Latin ending sounds like a joke (Kingsetum, Birchona).
        const shortLatin = mix && root === 'oldenglish' && root2 === 'latin';
        // v0.2.29: and few Latin endings are left after an English word (mostly -magus), so this pair
        // goes the natural way round most of the time: a Latin head and an Old English tail (Aurostead).
        if (shortLatin && rnd() < 0.7) return cachePlace('latin', cats, rnd, plain, 'oldenglish');
        let base = null;
        for (let i = 0; i < 40; i++) {
            const h = pick(heads, rnd);
            const t = slavicOvo(h.t, pick(tails, rnd), E);
            if (t.en && h.en === t.en) continue;
            if (h.t.toLowerCase() === t.t.toLowerCase()) continue;
            // Not the same word twice (Castr + castra), nor the same sound (Gor + gorod).
            if (t.t.length > 3 && h.t.length > 3 && (t.t.toLowerCase().startsWith(h.t.toLowerCase()) || h.t.toLowerCase().startsWith(t.t.toLowerCase()))) continue;
            if (sameSound(h.t, t.t)) continue;
            if (meaningClash(h, t) || twoAdjectives(h, t)) continue;
            if (t.t === 'etum' && !PLANT_WORDS.test(h.en || '')) continue;
            if (cats && i < 30 && !ofKind(h) && !ofKind(t)) continue;
            // v0.2.42: and its ending is not a lake or a stream (no sea called Möwensee, Ammolimne).
            if (need !== cats && i < 30 && t.cats && !ofKind(t)) continue;
            // v0.2.35: Welsh and Gaelic place words don't mix (no Llanderry, Slievemawr, Brynboy).
            if ((R.branchOf || E.branchOf) && !celtFits((R.branchOf || {})[h.t] || '', (E.branchOf || {})[t.t] || '', want)) continue;
            // v0.2.29: -arium too (Whitarium, Midarium).
            if (shortLatin && (t.t.length <= 4 || t.t === 'arium')) continue;
            // v0.2.36: a Norman head drops its last e before a vowel (Chesne + ay → Chesnay, not Chesneay).
            // v0.2.47: dropping a vowel would split au / eu (Beau + ovo → Beaovo).
            if (elide && /(au|eu)$/i.test(h.t) && VOWEL.test(t.t[0])) continue;
            const hh = (R.noHiatus || E.noHiatus) && !elide && /e$/.test(h.t) && VOWEL.test(t.t[0]) ? h.t.slice(0, -1) : h.t;
            // v0.2.38: a ch keeps the next word's h in a place name (Buchholz, Eichhagen — not Bucholz, Eichagen).
            const keepH = !elide && /ch$/i.test(hh) && /^h/i.test(t.t);
            // v0.2.42: a plain c before an h would read as "ch" (Blanc + hou → Blanchou).
            if (!keepH && /c$/i.test(hh) && /^h/i.test(t.t)) continue;
            const text = capFirst(keepH ? hh + t.t : glue(hh, t.t, elide, link));
            if (!sayable(text) || newDoubleVowel(text, hh, t.t)) continue;
            if ((R.notPlaces && R.notPlaces.has(text.toLowerCase())) || (E.notPlaces && E.notPlaces.has(text.toLowerCase()))) continue;
            // r + vowel + r at the join (Akro + oros → Akroros).
            if (/ror/i.test(text) && !/ror/i.test(h.t) && !/ror/i.test(t.t)) continue;
            base = { text, frags: [tagRoot(h, root, mix), tagRoot(t, root2, mix)], root };
            break;
        }
        if (!base) base = { text: capFirst(glue(heads[0].t, tails[0].t, elide, link)), frags: [tagRoot(heads[0], root, mix), tagRoot(tails[0], root2, mix)], root };
        if (plain || rnd() >= 0.12) return base;
        // Now and then an extra word: before (Great, Ober, Lille) or after (-on-Sea, Magna, am See).
        // The extra word before comes from the head's root, the one after from the tail's.
        // Never an extra word that says what the name already says (Grandroche-le-Grand, Magnona Magna).
        const fresh = f => f.en !== base.frags[0].en && !base.frags.some(b => meaningClash(f, b) || oppositeClash(f, b));
        const dane = R.danelaw && E.danelaw && E.danelaw.has(base.frags[base.frags.length - 1].t);
        const pre = dane ? [] : strictCats(R.placePre, need).filter(fresh).map(f => tagRoot(f, root, mix));
        const post = strictCats(E.placePost, need).filter(fresh).map(f => tagRoot(f, root2, mix));
        const usePre = pre.length && (!post.length || rnd() < 0.5);
        const list = usePre ? pre : post;
        if (!list.length) return base;
        let a = pick(list, rnd);
        if (SLAVIC_ADJ[a.t]) a = { ...a, t: slavicAgree(a.t, base.text) };
        if (E === CACHE.latin) a = { ...a, t: latinPost(a.t, base.text) };
        let text;
        if (usePre) text = a.t.endsWith('-') ? a.t + base.text : `${a.t} ${base.text}`;
        else text = a.t.startsWith('-') ? base.text + a.t : `${base.text} ${a.t}`;
        // Ashwell + -le-Street runs three l's together: keep the plain name then.
        if (!sayable(text)) return base;
        // v0.2.49: marked, so one list doesn't give both Norstad and Ytre Norstad.
        a = { ...a, addon: true };
        return { text, frags: usePre ? [a, ...base.frags] : [...base.frags, a], root };
    }
    const SON = { t: 'son', en: 'son', ko: '아들' };
    const LATIN_END = (t) => ({ t, en: 'Latin ending', ko: '라틴식 끝' });
    // Slavic family names change for women: -ov → -ova, -ski → -ska, Maly → Mala.
    function slavicFem(text) {
        if (/([sc])k[iy]$/.test(text)) return text.replace(/([sc])k[iy]$/, '$1ka');
        if (/(ov|ev|in)$/.test(text)) return `${text}a`;
        if (/y$/.test(text)) return text.replace(/y$/, 'a');
        return text;
    }
    function dropVowel(text) { return text.replace(/[aeiouy]+$/i, ''); }
    // Place + -ski the way Slavic names really do it: Novica → Novicki, Chernets → Chernecki,
    // Slavovka → Slavovski, Les → Leski (never "-cski" or "-kski").
    // v0.2.27: -ski can make a place hard to say (Krasnovrh → Krasnovrhska): try another place then.
    const SKI_MAX = 11;
    function skiPlace(makePlace) {
        // v0.2.50: and a short one if it can (Zalesski, not Bystrozalivski): the first sayable one of
        // SKI_MAX letters or fewer, else the shortest sayable one.
        let best = null, last = null;
        for (let i = 0; i < 8; i++) {
            const pl = makePlace();
            const text = slavicSki(pl.text);
            last = { pl, text };
            if (!sayable(slavicFem(text))) continue;
            if (text.length <= SKI_MAX) return last;
            if (!best || text.length < best.text.length) best = last;
        }
        return best || last;
    }
    function slavicSki(place) {
        const b = dropVowel(place);
        if (/ts$/.test(b)) return `${b.slice(0, -2)}cki`;
        if (/[cs]$/.test(b)) return `${b}ki`;
        // v0.2.26: a vowel + k (reka) softens: Polorecki, Zarecki. After a consonant (Polovka) the k just drops: Polovski.
        if (/[aeiouy]k$/.test(b)) return `${b.slice(0, -1)}cki`;
        if (/k$/.test(b)) return `${b.slice(0, -1)}ski`;
        return `${b}ski`;
    }
    // One family name of a given kind (branch): father's name, home place, where they lived, trade, or looks.
    function cacheFamilyBranch(root, branch, g, rnd, want = '') {
        const R = CACHE[root];
        const place = () => cachePlace(root, null, rnd, true, '', want);
        const fem = s => (root === 'slavic' && g === 'f' ? slavicFem(s) : s);
        // Roman women took the feminine family name (Silvia) and never a trade name.
        const latinF = R.family === 'nomen' && g === 'f';
        if (latinF && branch === 'trade') branch = 'looks';
        if (branch === 'patron') {
            switch (R.family) {
                case 'nomen': { // Roman family name: head + -ius (Silvius)
                    const h = pick(R.head, rnd);
                    const end = latinF ? 'ia' : 'ius';
                    return { text: glue(h.t, end), frags: [h, { t: end, en: 'family of', ko: '~ 집안' }] };
                }
                case 'english': { // father's name + s / son
                    const f = cacheGiven(root, 'm', rnd);
                    const end = rnd() < 0.5 ? { t: 's', en: "'s (child of)", ko: '~의 (자식)' } : SON;
                    return { text: f.text + end.t, frags: [...f.frags, end] };
                }
                case 'french': { // Fitz + father's name (FitzGerald)
                    const f = cacheGiven(root, 'm', rnd);
                    return { text: `Fitz${f.text}`, frags: [{ t: 'Fitz', en: 'son of', ko: '~의 아들' }, ...f.frags] };
                }
                case 'celtic': { // Mac / O' + a given name
                    // v0.2.35: Welsh says ap / ab (before a vowel) + the father's name, and ferch for a daughter.
                    if (want === 'W') {
                        const f = cacheGiven(root, 'm', rnd, '', 'W');
                        const pre = g === 'f' ? { t: 'ferch', en: 'daughter of', ko: '~의 딸' }
                            : /^[aeiouy]/i.test(f.text) ? { t: 'ab', en: 'son of', ko: '~의 아들' } : { t: 'ap', en: 'son of', ko: '~의 아들' };
                        return { text: `${pre.t} ${f.text}`, frags: [pre, ...f.frags] };
                    }
                    const f = cacheGiven(root, 'm', rnd, '', want);
                    const pre = rnd() < 0.6 ? { t: 'Mac', en: 'son of', ko: '~의 아들' } : { t: "O'", en: 'descendant of', ko: '~의 후손' };
                    return { text: `${pre.t}${f.text}`, frags: [pre, ...f.frags] };
                }
                case 'norse': { // father's name + son (or dottir for a daughter)
                    const f = cacheGiven(root, 'm', rnd);
                    const end = g === 'f' ? { t: 'dottir', en: 'daughter', ko: '딸' } : SON;
                    const s = /s$/i.test(f.text) ? '' : 's';
                    return { text: f.text + s + end.t, frags: [...f.frags, end] };
                }
                case 'greek': { // father's name + -ides (Theodorides)
                    const f = cacheGiven(root, 'm', rnd);
                    let base = dropVowel(f.text.replace(/(os|es|as|is|on)$/, '')), frags = f.frags;
                    // v0.2.26: a long father's name keeps only its first part (Aristostratides → Aristides).
                    if ((base + 'ides').length > 12 && f.frags[0]) { base = dropVowel(f.frags[0].t); frags = [f.frags[0]]; }
                    return { text: `${base}ides`, frags: [...frags, { t: 'ides', en: 'son of', ko: '~의 아들' }] };
                }
                case 'slavic': { // father's name + -ov / -ović
                    const f = cacheGiven(root, 'm', rnd);
                    const end = rnd() < 0.6 ? { t: 'ov', en: "'s (child of)", ko: '~의 (자식)' } : { t: 'ović', en: 'son of', ko: '~의 아들' };
                    // v0.2.25: a long father's name keeps only its first part (Dragovolodović → Dragović),
                    // as short forms did (Radović, Vladov).
                    let base = dropVowel(f.text), frags = f.frags;
                    if ((base + end.t).length > 11 && f.frags[0]) { base = dropVowel(f.frags[0].t); frags = [f.frags[0]]; }
                    const text = end.t === 'ov' ? fem(base + 'ov') : base + end.t;
                    return { text, frags: [...frags, end] };
                }
                default: return place();
            }
        }
        if (branch === 'place') {
            if (R.family === 'slavic') { const { pl, text } = skiPlace(place); return { text: fem(text), frags: [...pl.frags, { t: 'ski', en: 'of, from', ko: '~의·~ 출신' }] }; }
            const pl = place();
            if (R.family === 'greek') return { text: `of ${pl.text}`, frags: pl.frags }; // Thales of Miletus
            return pl;
        }
        if (branch === 'dwell') {
            if (R.dwellPre && (!R.dwell || rnd() < 0.6)) {
                const pre = pick(R.dwellPre, rnd);
                const word = pick(R.dwellWord.filter(w => !w.cats || w.cats.includes(pre.t.toLowerCase())), rnd);
                return { text: pre.t + word.t, frags: [pre, word] };
            }
            const w = pick(R.dwell, rnd);
            return { text: fem(w.t), frags: [w] };
        }
        // v0.2.35: Celtic trade and looks names keep to the name's language (Gethin, Vaughan for Welsh; Duff, MacIntyre for Gaelic).
        const own = list => (R.branchOf && want ? list.filter(w => celtFits('', R.branchOf[w.t] || '', want)) : list);
        if (branch === 'trade') { const w = pick(own(R.trade), rnd); return { text: fem(w.t), frags: [w] }; }
        if (branch === 'looks') {
            if (latinF) {
                // Bynames agree: Longus → Longa, Niger → Nigra. Nouns like Naso stay with men.
                const w = pick(R.looks.filter(x => /(us|er)$/.test(x.t)), rnd);
                return { text: w.t.replace(/us$/, 'a').replace(/er$/, 'ra'), frags: [w] };
            }
            const w = pick(own(R.looks), rnd);
            if (R.looksPre) return { text: R.looksPre.t + w.t, frags: [R.looksPre, w] }; // Le + blanc → Leblanc
            return { text: fem(w.t), frags: [w] };
        }
        return place();
    }
    // A family name the way each root makes one, from its five kinds (branches) in turn.
    function cacheFamily(root, g, rnd, want = '') {
        const R = CACHE[root];
        if (R.branchOf && !want) want = rnd() < 0.5 ? 'G' : 'W';
        let branch = pickWeighted((want === 'W' && R.branchesW) || R.branches || { place: 1 }, rnd);
        if (R.family === 'greek' && g === 'f') branch = 'place'; // -ides means "son of")
        if (R.family === 'nomen' && g === 'f' && branch === 'trade') branch = 'looks'; // v0.2.11: show what she really got
        return { ...cacheFamilyBranch(root, branch, g, rnd, want), root, branch };
    }
    // "de" + a vowel → d'Aubeval.
    function withParticle(p, place) {
        if (p === 'de' && /^[aeiouy]/i.test(place)) return { joined: `d'${place}`, particle: '' };
        return { joined: `${p} ${place}`, particle: p };
    }
    // Latin bynames agree with a woman: Magnus → Magna, Rufus → Rufa.
    function latinAgree(f, root, g) {
        const LATIN_F = { Victor: 'Victrix', Bellator: 'Bellatrix', Leo: 'Leaena' };
        if (root === 'latin' && g === 'f' && LATIN_F[f.t]) return { ...f, t: LATIN_F[f.t] };
        if (root !== 'latin' || g !== 'f' || !/us$/.test(f.t)) return f;
        return { ...f, t: f.t.replace(/us$/, 'a') };
    }
    // v0.2.11: small ordinals are the usual ones (II, III); VII and up stay rare.
    const ORDINAL_WEIGHTS = [30, 22, 14, 10, 8, 4, 3, 2];
    const ORDINAL_TEXTS = new Set(ORDINALS.map(o => o.t));
    function pickOrdinal(rnd) {
        return ORDINALS[Number(pickWeighted(Object.fromEntries(ORDINAL_WEIGHTS.map((w, i) => [i, w])), rnd))];
    }
    // Kings and queens: an ordinal (II) or an epithet (the Fair, Magnus, Soter).
    function royalEpithet(root, rnd, g = 'm') {
        const R = CACHE[root];
        const words = (g === 'f' && R.royalEpithetsF) || R.royalEpithets || ROYAL_EN;
        const f = latinAgree((!R.noOrdinals && rnd() < 0.5) ? pickOrdinal(rnd) : pick(words, rnd), root, g);
        return { text: f.t, frags: [f] };
    }
    // The first title (king, queen) half the time; the others (duke, prince…) share the rest.
    function royalTitle(root, g, rnd) {
        const list = CACHE[root].royal[g] || CACHE[root].royal.m;
        return list.length > 1 && rnd() >= 0.5 ? pick(list.slice(1), rnd) : list[0];
    }
    // Warriors: Ironhand, Fairhair, the Red (or a Latin / Greek byname).
    function warEpithet(root, rnd, g = 'm') {
        const R = CACHE[root];
        if (R.war) { const f = latinAgree(pick((g === 'f' && R.warF) || R.war, rnd), root, g); return { text: f.t, frags: [f] }; }
        if (rnd() < 0.35) { const f = pick(WAR_EN.whole, rnd); return { text: f.t, frags: [f] }; }
        for (let i = 0; i < 20; i++) {
            const h = pick(WAR_EN.head, rnd), t = pick(WAR_EN.tail, rnd);
            if (h.en === t.en) continue;
            return { text: h.t + t.t, frags: [h, t] };
        }
        return { text: 'Ironhand', frags: [WAR_EN.head[0], WAR_EN.tail[0]] };
    }
    // Scholars wrote their names in Latin: Ethelwin → Ethelwinus, Ashford → Ashfordensis (from Ashford).
    // v0.2.25: Latin has no accents (Guévalensis → Guevalensis).
    function noAccents(t) { return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u00df/g, 'ss'); }
    function latinGiven(given, g) {
        const t = noAccents(given.text);
        if (t !== given.text) given = { ...given, text: t };
        if (g === 'f') {
            if (/a$/.test(t)) return given;
            // -ienne → -iana (Clairienne → Clairiana, not Clairienna).
            if (/ienne$/.test(t)) return { ...given, text: t.replace(/ienne$/, 'iana'), frags: [...given.frags, LATIN_END('a')] };
            return { ...given, text: `${t.replace(/[eiouy]+$/, '')}a`, frags: [...given.frags, LATIN_END('a')] };
        }
        if (/us$/.test(t)) return given;
        // Greek names keep -es and -as (Sophocles, Aeneas); -laos → -laus, -os → -us.
        if (/(es|as)$/.test(t)) return given;
        if (/os$/.test(t)) return { ...given, text: t.replace(/os$/, 'us'), frags: [...given.frags, LATIN_END('us')] };
        return { ...given, text: `${dropVowel(t)}us`, frags: [...given.frags, LATIN_END('us')] };
    }
    // Holloway → Hollow-, Moore → Moor-, Nauta → Naut-: drop a last y, then e, o or a before -ius.
    function latinStem(t) { return t.replace(/y$/i, '').replace(/[eoa]$/i, ''); }
    function scholarFamily(root, g, rnd, fixed = '', want = '') {
        if (fixed) return { text: `${latinStem(fixed.replace(/\s+/g, ''))}ius`, fixed: true };
        if (rnd() < 0.5) {
            // Latinized from the man's form (Kudryashov, not Kudryashova).
            const f = cacheFamily(root, 'm', rnd, want);
            // v0.2.29: a Latin word stays as it is for a man (Agricola, Naso — not Agricolius, Nasius).
            // Roman women had no trade or nickname surname, so a woman gets a place name then.
            const latinWord = root === 'latin' && ['trade', 'looks'].includes(f.branch) && /^[A-Z][a-z]+[ao]$/.test(f.text);
            if (latinWord && g !== 'f') return { text: f.text, frags: f.frags, branch: f.branch };
            // v0.2.32: a Latin -or trade word (Pictor, Pastor) stays as it is for a man about half the time,
            // -orius the other half. A woman keeps -orius (a Latinized family name, like Pastorius).
            const orWord = root === 'latin' && ['trade', 'looks'].includes(f.branch) && /^[A-Z][a-z]+or$/.test(f.text);
            if (orWord && g !== 'f' && rnd() < 0.5) return { text: f.text, frags: f.frags, branch: f.branch };
            if (!latinWord && ['dwell', 'trade', 'looks'].includes(f.branch) && !/[\s']/.test(f.text) && !/(us|ius|[sc]k[aiy]|er)$/.test(f.text)) return { text: noAccents(`${latinStem(f.text)}ius`), frags: [...f.frags, LATIN_END('ius')], branch: f.branch };
        }
        const pl = cachePlace(root, null, rnd, true, '', want);
        const base = noAccents(pl.text).replace(/(is|us|um|ia|os)$/i, '');
        return { text: `${dropVowel(base)}ensis`, frags: [...pl.frags, { t: 'ensis', en: 'from', ko: '~ 출신' }], branch: 'place' };
    }
    // One whole Cache name. Merge (mix = [A, B]): given names take A's head and B's ending,
    // places A's head and B's tail; the family name, title and bynames follow `root`, one of the two.
    // v0.2.10: the family name (or "of a place") never reuses a part of the given or middle name
    // (Veria Veria, Tihomira Mirodragović). Parts compare by stem, 3 letters or more, so endings
    // like -an or -ia that many names share don't count.
    function fragStems(frags = []) {
        // v0.2.11: Greek-style endings go too (nikos ~ Niko-), the way the -ides family name drops them.
        return frags.map(f => {
            const t = String(f.t || '').toLowerCase().replace(/[^a-zà-ÿœæ]/g, '');
            const bare = t.replace(/(os|es|as|us)$/, '');
            return dropVowel(bare.length >= 3 ? bare : t);
        }).filter(x => x.length >= 3);
    }
    const NAME_SIDE = ['given', 'middle'];
    const HOME_SIDE = ['family', 'origin'];
    function sharedStems(a = [], b = []) {
        const x = new Set(fragStems(a));
        return fragStems(b).some(t => x.has(t));
    }
    function piecesClash(pieces = []) {
        const names = pieces.filter(p => NAME_SIDE.includes(p.role)).flatMap(p => p.frags || []);
        return pieces.some(p => HOME_SIDE.includes(p.role) && !p.fixed && sharedStems(names, p.frags || []));
    }
    function cacheOne(form, root, kind, rnd = Math.random, mix = null) {
        let n;
        for (let i = 0; i < 12; i++) {
            n = cacheOneRaw(form, root, kind, rnd, mix);
            if (!n.pieces || !piecesClash(n.pieces)) return n;
        }
        return n;
    }
    // ---------- v0.2.92: Latin "Today" — real Italian names ----------
    // Archive names from the Latin root sound like ancient Rome (Constantius Rufus). With the Latin Era chip on Today,
    // a common name is taken whole from lists of names Italians really have (newborn names of recent years and
    // grown-ups' names) with a real Italian family name: no joining of parts. Kept by country (it) so Spain or
    // Portugal can come later as their own chip. Only common names; other kinds of name stay old.
    // "Name|meaning|Korean meaning|where the name comes from" (the origin shows in the fragment line).
    const LAT_ERAS = ['old', 'now'];
    const LAT_FROM = {
        la: ['Latin', '라틴어'], gr: ['Greek', '그리스어'], he: ['Hebrew', '히브리어'], ge: ['Germanic', '게르만어'], it: ['Italian', '이탈리아어'],
        ar: ['Aramaic', '아람어'], ce: ['Celtic', '켈트어'], pe: ['Persian', '페르시아어'], sa: ['Sardinian', '사르데냐어'],
        de: ['German', '독일어'], no: ['Norse', '북유럽어'], sl: ['Slavic', '슬라브어'],
        fr: ['French', '프랑스어'], es: ['Spanish', '스페인어'], eu: ['Basque', '바스크어'], ab: ['Arabic', '아랍어'], en: ['English', '영어'], pl: ['Polish', '폴란드어'], pt: ['Portuguese', '포르투갈어'],
        cz: ['Czech', '체코어'], ru: ['Russian', '러시아어'], tu: ['Turkic', '튀르크어'],
        ua: ['Ukrainian', '우크라이나어'], rs: ['Serbian', '세르비아어'], bg: ['Bulgarian', '불가리아어'],
        hr: ['Croatian', '크로아티아어'], sk: ['Slovak', '슬로바키아어'], hu: ['Hungarian', '헝가리어'],
    };
    const latNowRow = s => { const [t, en, ko, from = 'it'] = s.split('|'); return { t, en, ko, from }; };
    const LATIN_NOW = {
        it: {
            m: [
                'Leonardo|brave as a lion|사자처럼 용감한|ge', 'Edoardo|guardian of wealth|재산의 수호자|ge', 'Tommaso|twin|쌍둥이|ar',
                'Francesco|Frankish, free|프랑크 사람·자유로운|la', 'Alessandro|defender of men|사람들을 지키는 이|gr', 'Mattia|gift of God|하느님의 선물|he',
                'Lorenzo|from Laurentum|라우렌툼 출신|la', 'Gabriele|God is my strength|하느님은 나의 힘|he', 'Riccardo|strong ruler|강한 통치자|ge',
                'Andrea|manly, brave|사내다운·용감한|gr', 'Giuseppe|God will add|하느님이 더하시리라|he', 'Matteo|gift of God|하느님의 선물|he',
                'Enea|praised|칭송받는|gr', 'Nicolò|victory of the people|백성의 승리|gr', 'Antonio|Roman family name|로마 가문 이름|la',
                'Federico|peaceful ruler|평화로운 통치자|ge', 'Giovanni|God is gracious|하느님은 자비로우시다|he', 'Filippo|lover of horses|말을 사랑하는 이|gr',
                'Samuele|heard by God|하느님이 들으신|he', 'Pietro|rock|바위|gr', 'Giulio|Roman family name, Julius|로마 가문 이름(율리우스)|la',
                'Gioele|the Lord is God|주님은 하느님|he', 'Davide|beloved|사랑받는|he', 'Michele|who is like God?|누가 하느님과 같은가|he',
                'Elia|my God is the Lord|나의 하느님은 주님|he', 'Marco|of Mars|마르스의|la', 'Salvatore|saviour|구원자|la',
                'Luca|from Lucania|루카니아 출신|gr', 'Vincenzo|conquering|이기는|la', 'Emanuele|God with us|하느님이 우리와 함께|he',
                'Alessio|defender|지키는 이|gr', 'Giorgio|farmer|농부|gr', 'Jacopo|held by the heel|발꿈치를 잡은|he',
                'Giacomo|held by the heel|발꿈치를 잡은|he', 'Ettore|steadfast|굳건히 지키는|gr', 'Raffaele|God heals|하느님이 고치신다|he',
                'Daniele|God is my judge|하느님은 나의 심판관|he', 'Simone|he has heard|그분이 들으셨다|he', 'Luigi|famous warrior|이름난 전사|ge',
                'Damiano|to tame|길들이는|gr', 'Domenico|of the Lord|주님의|la', 'Paolo|small|작은|la',
                'Roberto|bright fame|빛나는 명성|ge', 'Stefano|crown|왕관|gr', 'Massimo|greatest|가장 큰|la',
                'Fabio|Roman family name, from bean|로마 가문 이름(콩)|la', 'Alberto|noble and bright|고귀하고 빛나는|ge', 'Carlo|free man|자유인|ge',
                'Claudio|Roman family name|로마 가문 이름|la', 'Sergio|Roman family name|로마 가문 이름|la', 'Mario|Roman family name, Marius|로마 가문 이름(마리우스)|la',
                'Franco|free, Frankish|자유로운·프랑크 사람|ge', 'Bruno|brown|갈색|ge', 'Maurizio|Moorish, dark|무어인의·검은|la',
                'Fabrizio|craftsman|장인|la', 'Enrico|ruler of the home|집안의 통치자|ge', 'Emilio|eager, rival|열심인·겨루는|la',
                'Guido|wood, wide|숲·넓은|ge', 'Nicola|victory of the people|백성의 승리|gr', 'Valerio|to be strong|굳세다|la',
                'Cesare|Roman family name, Caesar|로마 가문 이름(카이사르)|la', 'Ugo|mind, spirit|마음·정신|ge', 'Dario|holder of good|좋은 것을 지닌 이|pe',
                'Vittorio|victor|승리자|la', 'Umberto|bright warrior|빛나는 전사|ge', 'Arturo|bear|곰|ce',
                'Aldo|old, wise|나이 든·지혜로운|ge', 'Angelo|messenger, angel|전령·천사|gr', 'Pasquale|of Easter|부활절의|he',
                'Cristiano|follower of Christ|그리스도를 따르는 이|gr', 'Tiziano|Roman family name|로마 가문 이름|la', 'Ludovico|famous warrior|이름난 전사|ge',
                'Achille|hero of the Iliad|일리아스의 영웅|gr', 'Leone|lion|사자|la', 'Giordano|flowing down, the Jordan|흘러내리는(요르단강)|he',
                'Valentino|strong, healthy|굳세고 건강한|la', 'Ernesto|earnest|진지한|ge', 'Lucio|light|빛|la',
                'Ottavio|eighth|여덟째|la', 'Gregorio|watchful|깨어 있는|gr', 'Amedeo|lover of God|하느님을 사랑하는|la',
                'Adriano|from Adria|아드리아 출신|la', 'Marcello|little Marco|작은 마르코|la', 'Silvio|of the forest|숲의|la',
                'Renato|born again|다시 태어난|la', 'Ruggero|famous spear|이름난 창|ge', 'Corrado|bold counsel|대담한 조언|ge',
                'Teodoro|gift of God|하느님의 선물|gr', 'Raimondo|wise protector|지혜로운 수호자|ge', 'Beniamino|son of the right hand|오른손의 아들|he',
                'Orlando|famous land|이름난 땅|ge', 'Elio|sun|해|gr', 'Manfredi|man of peace|평화의 사람|ge',
                'Gianni|God is gracious|하느님은 자비로우시다|he', 'Livio|Roman family name|로마 가문 이름|la', 'Ignazio|fiery|불같은|la',
            ].map(latNowRow),
            f: [
                'Sofia|wisdom|지혜|gr', 'Aurora|dawn|새벽|la', 'Ginevra|fair, white|하얗고 고운|ce',
                'Vittoria|victory|승리|la', 'Giulia|Roman family name, Julia|로마 가문 이름(율리아)|la', 'Beatrice|she who brings joy|기쁨을 주는 이|la',
                'Ludovica|famous in battle|싸움에서 이름난|ge', 'Alice|noble|고귀한|ge', 'Emma|whole, great|온전한·큰|ge',
                'Matilde|mighty in battle|싸움에서 강한|ge', 'Anna|grace|은총|he', 'Camilla|helper at the rites|제사를 돕는 소녀|la',
                'Bianca|white|흰|ge', 'Azzurra|sky blue|하늘색|it', 'Chiara|clear, bright|맑고 밝은|la',
                'Giorgia|farmer|농부|gr', 'Greta|pearl|진주|gr', 'Noemi|my delight|나의 기쁨|he',
                'Martina|of Mars|마르스의|la', 'Arianna|most holy|가장 거룩한|gr', 'Gaia|glad|기쁜|la',
                'Sara|princess|공주|he', 'Rebecca|to bind|묶다|he', 'Viola|violet|제비꽃|la',
                'Elena|torch, bright|횃불·빛나는|gr', 'Ambra|amber|호박(보석)|it', 'Diana|divine|신성한|la',
                'Adele|noble|고귀한|ge', 'Mia|mine|나의|it', 'Margherita|pearl, daisy|진주·데이지|gr',
                'Sole|sun|해|it', 'Francesca|Frankish, free|프랑크 사람·자유로운|la', 'Cecilia|Roman family name|로마 가문 이름|la',
                'Gioia|joy|기쁨|it', 'Marta|lady|안주인|ar', 'Elisa|God is my oath|하느님은 나의 맹세|he',
                'Lavinia|from Lavinium|라비니움 출신|la', 'Anita|grace|은총|he', 'Amelia|work|일|ge',
                'Carlotta|free woman|자유로운 여인|ge', 'Maria|from Miriam|미리암에서 온|he', 'Celeste|heavenly|하늘의|la',
                'Eva|life|생명|he', 'Giada|jade|비취|it', 'Valentina|strong, healthy|굳세고 건강한|la',
                'Silvia|of the forest|숲의|la', 'Federica|peaceful ruler|평화로운 통치자|ge', 'Laura|laurel|월계수|la',
                'Paola|small|작은|la', 'Alessandra|defender of men|사람들을 지키는 이|gr', 'Roberta|bright fame|빛나는 명성|ge',
                'Serena|calm, clear|고요하고 맑은|la', 'Claudia|Roman family name|로마 가문 이름|la', 'Simona|she has heard|그분이 들으셨다|he',
                'Barbara|foreign|이방의|gr', 'Michela|who is like God?|누가 하느님과 같은가|he', 'Ilaria|cheerful|명랑한|la',
                'Valeria|to be strong|굳세다|la', 'Giovanna|God is gracious|하느님은 자비로우시다|he', 'Cristina|follower of Christ|그리스도를 따르는 이|gr',
                'Stefania|crown|왕관|gr', 'Daniela|God is my judge|하느님은 나의 심판관|he', 'Lucia|light|빛|la',
                'Rosa|rose|장미|la', 'Angela|messenger, angel|전령·천사|gr', 'Antonella|Roman family name|로마 가문 이름|la',
                'Manuela|God with us|하느님이 우리와 함께|he', 'Nicoletta|victory of the people|백성의 승리|gr', 'Raffaella|God heals|하느님이 고치신다|he',
                'Patrizia|noble, patrician|귀족의|la', 'Irene|peace|평화|gr', 'Caterina|pure|순수한|gr',
                'Veronica|bringer of victory|승리를 가져오는 이|gr', 'Elisabetta|God is my oath|하느님은 나의 맹세|he', 'Benedetta|blessed|축복받은|la',
                'Agnese|pure, holy|순결한|gr', 'Livia|Roman family name|로마 가문 이름|la', 'Flavia|golden-haired|금발의|la',
                'Ottavia|eighth|여덟째|la', 'Emilia|eager, rival|열심인·겨루는|la', 'Ester|star|별|pe',
                'Debora|bee|꿀벌|he', 'Letizia|joy|기쁨|la', 'Allegra|cheerful|명랑한|it',
                'Costanza|steadfast|한결같은|la', 'Stella|star|별|la', 'Luna|moon|달|la',
                'Marina|of the sea|바다의|la', 'Ornella|flowering ash|꽃물푸레나무|it', 'Rachele|ewe|암양|he',
                'Susanna|lily|백합|he', 'Tiziana|Roman family name|로마 가문 이름|la', 'Alba|dawn|새벽|la',
                'Penelope|heroine of the Odyssey|오디세이아의 여주인공|gr', 'Lisa|God is my oath|하느님은 나의 맹세|he', 'Gemma|gem|보석|la',
                'Olivia|olive|올리브|la', 'Erica|ever ruler|영원한 통치자|ge', 'Clelia|Roman family name|로마 가문 이름|la',
            ].map(latNowRow),
            family: [
                'Rossi|red-haired|붉은 머리', 'Russo|red-haired|붉은 머리', 'Ferrari|smith|대장장이', 'Esposito|foundling|맡겨진 아이',
                'Bianchi|fair, white|하얀 사람', 'Romano|Roman|로마 사람', 'Colombo|dove|비둘기', 'Bruno|brown|갈색',
                'Ricci|curly-haired|곱슬머리', 'Marino|of the sea|바다의', 'Greco|Greek|그리스 사람', 'Gallo|rooster|수탉',
                'De Luca|son of Luca|루카의 아들', 'Conti|the count\'s|백작의', 'Costa|hillside, coast|비탈·해안', 'Mancini|left-handed|왼손잡이',
                'Giordano|son of Giordano|조르다노의 자손', 'Rizzo|curly-haired|곱슬머리', 'Lombardi|from Lombardy|롬바르디아 출신', 'Barbieri|barbers|이발사들',
                'Moretti|dark-haired|검은 머리', 'Fontana|spring, fountain|샘', 'Caruso|close-cropped boy|머리를 짧게 깎은 소년', 'Mariani|of Mario|마리오의 자손',
                'Ferrara|from Ferrara|페라라 출신', 'Santoro|All Saints\' Day|모든 성인의 날', 'Rinaldi|of Rinaldo|리날도의 자손', 'Leone|lion|사자',
                'D\'Angelo|son of Angelo|안젤로의 아들', 'Longo|tall|키 큰', 'Galli|roosters|수탉들', 'Martini|of Martino|마르티노의 자손',
                'Martinelli|little Martino|작은 마르티노', 'Serra|mountain ridge|산등성이', 'Conte|count|백작', 'Vitale|lively|생기 있는',
                'De Santis|of the saints|성인들의', 'Marchetti|little Marco|작은 마르코', 'Messina|from Messina|메시나 출신', 'Gentile|noble, kind|고귀하고 친절한',
                'Villa|country estate|시골 저택', 'Marini|of the sea|바다의', 'Lombardo|Lombard|롬바르드 사람', 'Coppola|cap|모자',
                'Ferri|iron, smith|쇠·대장장이', 'De Angelis|of the angels|천사들의', 'Bianco|white|흰', 'Amato|beloved|사랑받는',
                'Fabbri|smiths|대장장이들', 'Gatti|cats|고양이들', 'Sala|hall|큰 집', 'Morelli|dark|검은',
                'Grasso|stout|통통한', 'Pellegrini|pilgrims|순례자들', 'Ferraro|smith|대장장이', 'Monti|mountains|산들',
                'Palumbo|wood pigeon|산비둘기', 'Grassi|stout|통통한', 'Testa|head|머리', 'Valentini|of Valentino|발렌티노의 자손',
                'Carbone|charcoal|숯', 'Benedetti|blessed|축복받은', 'Silvestri|of the woods|숲의', 'Farina|flour|밀가루',
                'D\'Amico|son of Amico (friend)|아미코(친구)의 아들', 'Bernardi|of Bernardo|베르나르도의 자손', 'Caputo|big-headed|머리가 큰', 'Mazza|club, mace|곤봉',
                'Sanna|tooth, tusk|이빨|sa', 'Fiore|flower|꽃', 'De Rosa|of Rosa|로사의', 'Pellegrino|pilgrim|순례자',
                'Giuliani|of Giuliano|줄리아노의 자손', 'Rizzi|curly-haired|곱슬머리', 'Di Stefano|son of Stefano|스테파노의 아들', 'Cattaneo|captain|우두머리',
                'Rossetti|little red one|작은 빨강이', 'Orlando|of Orlando|오를란도의 자손', 'Basile|kingly|왕다운|gr', 'Neri|dark|검은',
                'Barone|baron|남작', 'Palmieri|palm-bearing pilgrims|종려 순례자들', 'Riva|shore|물가', 'Romeo|pilgrim to Rome|로마 순례자',
                'Franco|free|자유로운', 'Pagano|villager|시골 사람', 'D\'Agostino|son of Agostino|아고스티노의 아들', 'Piras|pear trees|배나무들|sa',
                'Montanari|mountain folk|산사람들', 'Battaglia|battle|싸움', 'Bellini|pretty|예쁜', 'Castelli|castles|성들',
                'Guerra|war|전쟁', 'Poli|of Paolo|파올로의 자손', 'Valente|valiant|용감한', 'Ferretti|little smith|작은 대장장이',
                'Costantini|of Costantino|코스탄티노의 자손', 'De Simone|son of Simone|시모네의 아들', 'Vitali|lively|생기 있는', 'Donati|given by God|하느님이 주신',
                'Catalano|Catalan|카탈루냐 사람', 'Ferro|iron|쇠', 'Milani|from Milan|밀라노 출신', 'Calabrese|from Calabria|칼라브리아 사람',
                'Olivieri|olive growers|올리브 기르는 사람들', 'Santini|little saint|작은 성인', 'Bruni|brown|갈색', 'Ventura|good fortune|행운',
                'Mantovani|from Mantua|만토바 출신', 'Pace|peace|평화', 'Piazza|square|광장', 'Fusco|dark|검은',
                'Moro|dark, Moor|검은·무어인', 'Sartori|tailors|재단사들', 'Giorgi|of Giorgio|조르조의 자손', 'Spinelli|little thorn|작은 가시',
                'Negri|black|검은', 'Volpe|fox|여우', 'Molinari|millers|방앗간 주인들', 'Pinna|feather, pen|깃털·펜|sa',
                'Grimaldi|helmet + rule|투구 + 다스림|ge', 'Basso|short|키 작은', 'Monaco|monk|수도사', 'Baldi|bold|대담한|ge',
                'Leonardi|of Leonardo|레오나르도의 자손', 'Marchi|of Marco|마르코의 자손', 'Garofalo|carnation|카네이션', 'Angelini|little angels|작은 천사들',
                'Guidi|of Guido|귀도의 자손', 'Arena|sand|모래',
            ].map(latNowRow),
        },
    };
    // Names of well-known people (and the stock "Mario Rossi"), given + family, so a list doesn't hand them out.
    const LAT_NOW_NOT = new Set(['Mario Rossi', 'Valentino Rossi', 'Paolo Rossi', 'Antonio Conte', 'Giuseppe Conte', 'Paolo Conte', 'Carlo Conti',
        'Roberto Mancini', 'Federica Pellegrini', 'Sergio Leone', 'Aldo Moro', 'Paolo Sorrentino', 'Elena Ferrante', 'Mario Monti', 'Lorenzo Fontana',
        'Giovanni Gentile', 'Vincenzo Bellini', 'Giovanni Bellini', 'Jacopo Bellini', 'Simone Martini', 'Giordano Bruno', 'Bruno Giordano',
        'Mia Martini', 'Tiziano Ferro', 'Ignazio Marino', 'Matteo Messina', 'Matteo Ricci'].map(s => s.toLowerCase()));
    // ---------- v0.2.94: Germanic "Today" — real German names
    // The same way as Italy: newborn names of recent years (GfdS / city lists) and grown-ups' names, taken whole,
    // with a real German family name (the most common family names in Germany). A row's origin defaults to German
    // (no brackets); a given name from old Germanic roots says so ("brave as a lion (Germanic)").
    const deNowRow = s => { const [t, en, ko, from = 'de'] = s.split('|'); return { t, en, ko, from }; };
    const GERMAN_NOW = {
        de: {
            m: [
                'Noah|rest, comfort|쉼·위로|he', 'Elias|my God is the Lord|나의 하느님은 주님|he', 'Leon|lion|사자|gr', 'Paul|small|작은|la',
                'Emil|eager, rival|열심인·맞수|la', 'Ben|son|아들|he', 'Theo|god|신|gr', 'Felix|lucky|행운의|la', 'Jonas|dove|비둘기|he',
                'Luis|famous in battle|싸움에서 이름난|ge', 'Anton|Roman family name|로마 가문 이름|la', 'Jakob|held by the heel|발꿈치를 잡은 이|he',
                'Maximilian|greatest|가장 큰|la', 'Moritz|Moor, dark-skinned|무어인·피부가 검은|la', 'Leo|lion|사자|la', 'Karl|free man|자유민|ge',
                'Max|greatest|가장 큰|la', 'Julian|Roman family name, Julius|로마 가문 이름(율리우스)|la', 'Alexander|defender of men|사람들을 지키는 이|gr',
                'David|beloved|사랑받는|he', 'Jonathan|God has given|하느님이 주신|he', 'Lukas|from Lucania|루카니아 출신|gr',
                'Niklas|victory of the people|백성의 승리|gr', 'Tim|honouring God|하느님을 공경하는|gr', 'Tom|twin|쌍둥이|ar', 'Erik|ever ruler|영원한 통치자|no',
                'Mats|gift of God|하느님의 선물|he', 'Ole|heir of the forefathers|조상의 상속자|no', 'Jannik|God is gracious|하느님은 은혜로우시다|he',
                'Fabian|Roman family name, Fabius|로마 가문 이름(파비우스)|la', 'Philipp|lover of horses|말을 사랑하는 이|gr', 'Simon|he has heard|그분이 들으셨다|he',
                'Johannes|God is gracious|하느님은 은혜로우시다|he', 'Samuel|heard by God|하느님이 들으신|he', 'Finn|fair, white|흰·고운|ce',
                'Linus|flax|아마(삼)|gr', 'Lennard|brave as a lion|사자처럼 용감한|ge', 'Vincent|conquering|이기는|la', 'Valentin|strong, healthy|굳센·건강한|la',
                'Benjamin|son of the right hand|오른손의 아들|he', 'Raphael|God heals|하느님이 고치신다|he', 'Adrian|from Adria|아드리아 출신|la',
                'Milan|dear, gracious|다정한·자애로운|sl', 'Konstantin|steadfast|한결같은|la', 'Benedikt|blessed|복받은|la', 'Friedrich|peaceful ruler|평화로운 통치자|ge',
                'Ludwig|famous in battle|싸움에서 이름난|ge', 'Heinrich|ruler of the home|집안의 주인|ge', 'Hannes|God is gracious|하느님은 은혜로우시다|he',
                'Jan|God is gracious|하느님은 은혜로우시다|he', 'Kilian|little church|작은 교회|ce', 'Lorenz|from Laurentum|라우렌툼 출신|la',
                'Matthias|gift of God|하느님의 선물|he', 'Richard|strong ruler|강한 통치자|ge', 'Robert|bright fame|빛나는 명성|ge', 'Rudolf|famous wolf|이름난 늑대|ge',
                'Bruno|brown|갈색|ge', 'Albert|noble and bright|고귀하고 빛나는|ge', 'Nils|victory of the people|백성의 승리|gr', 'Hendrik|ruler of the home|집안의 주인|ge',
                'Levi|joined|이어진|he', 'Daniel|God is my judge|하느님은 나의 심판자|he',
                'Peter|rock|바위|gr', 'Wolfgang|path of the wolf|늑대의 길|ge', 'Michael|who is like God|누가 하느님 같으랴|he', 'Werner|guard of the army|군대를 지키는 이|ge',
                'Klaus|victory of the people|백성의 승리|gr', 'Thomas|twin|쌍둥이|ar', 'Jürgen|farmer|농부|gr', 'Dieter|ruler of the people|백성의 통치자|ge',
                'Hans|God is gracious|하느님은 은혜로우시다|he', 'Günter|battle army|싸움의 군대|ge', 'Andreas|manly, brave|남자다운·용감한|gr', 'Stefan|crown|왕관|gr',
                'Frank|a Frank, free|프랑크 사람·자유로운|ge', 'Bernd|strong as a bear|곰처럼 굳센|ge', 'Horst|thicket, nest|덤불·둥지', 'Helmut|helmet, brave mind|투구·용감한 마음|ge',
                'Manfred|man of peace|평화의 사람|ge', 'Joachim|God will raise|하느님이 일으키신다|he', 'Gerhard|strong spear|굳센 창|ge', 'Heinz|ruler of the home|집안의 주인|ge',
                'Rainer|wise army|지혜로운 군대|ge', 'Ralf|wolf counsel|늑대의 지혜|ge', 'Markus|of Mars|마르스의|la', 'Sven|young man|젊은이|no', 'Torsten|stone of Thor|토르의 돌|no',
                'Jörg|farmer|농부|gr', 'Dirk|ruler of the people|백성의 통치자|ge', 'Holger|island spear|섬의 창|no', 'Martin|of Mars|마르스의|la', 'Christian|Christian|그리스도인|gr',
                'Sebastian|venerable|존경받는|gr', 'Tobias|God is good|하느님은 좋으시다|he', 'Florian|flowering|꽃피는|la', 'Patrick|nobleman|귀족|la',
                'Jens|God is gracious|하느님은 은혜로우시다|he', 'Lars|from Laurentum|라우렌툼 출신|la', 'Björn|bear|곰|no', 'Volker|army of the people|백성의 군대|ge',
                'Ulrich|heritage and power|유산과 힘|ge', 'Hartmut|hard and brave|단단하고 용감한|ge', 'Dietmar|famous among the people|백성 가운데 이름난|ge',
                'Siegfried|victory and peace|승리와 평화|ge', 'Kurt|bold counsel|대담한 조언|ge', 'Konrad|bold counsel|대담한 조언|ge', 'Otto|wealth|재산|ge',
                'Fritz|peaceful ruler|평화로운 통치자|ge', 'Harald|ruler of the army|군대의 통치자|no', 'Erwin|friend of the army|군대의 벗|ge', 'Norbert|bright north|빛나는 북쪽|ge',
                'Rolf|famous wolf|이름난 늑대|ge', 'Lothar|famous army|이름난 군대|ge', 'Detlef|heir of the people|백성의 상속자|ge', 'Wilhelm|will and helmet|의지와 투구|ge',
                'Hermann|army man|군대의 사람|ge', 'Walter|ruler of the army|군대의 통치자|ge', 'Ernst|earnest|진지한|ge', 'Georg|farmer|농부|gr',
            ].map(deNowRow),
            f: [
                'Emilia|eager, rival|열심인·맞수|la', 'Sophia|wisdom|지혜|gr', 'Emma|whole, great|온전한·큰|ge', 'Hanna|grace|은총|he', 'Mia|beloved|사랑받는|he',
                'Lina|short for names ending in -lina|-리나로 끝나는 이름의 줄임', 'Ella|all, whole|모든·온전한|ge', 'Clara|clear, bright|맑고 밝은|la',
                'Mila|dear, gracious|다정한·자애로운|sl', 'Lia|weary|지친|he', 'Leni|torch, bright|횃불·빛나는|gr', 'Marie|beloved|사랑받는|he', 'Ida|work|일·수고|ge',
                'Frieda|peace|평화|ge', 'Mathilda|mighty in battle|싸움에서 강한|ge', 'Charlotte|free woman|자유민 여인|ge', 'Luisa|famous in battle|싸움에서 이름난|ge',
                'Lea|weary|지친|he', 'Amelie|work|일·수고|ge', 'Johanna|God is gracious|하느님은 은혜로우시다|he', 'Greta|pearl|진주|gr', 'Lotta|free woman|자유민 여인|ge',
                'Paula|small|작은|la', 'Anna|grace|은총|he', 'Lena|torch, bright|횃불·빛나는|gr', 'Laura|laurel|월계수|la',
                'Nele|Roman family name, Cornelius|로마 가문 이름(코르넬리우스)|la', 'Elisa|God is my oath|하느님은 나의 맹세|he', 'Helena|torch, bright|횃불·빛나는|gr',
                'Sophie|wisdom|지혜|gr', 'Thea|goddess|여신|gr', 'Leonie|lion|사자|la', 'Luna|moon|달|la', 'Pia|devout|경건한|la', 'Carla|free woman|자유민 여인|ge',
                'Jana|God is gracious|하느님은 은혜로우시다|he', 'Fiona|fair, white|흰·고운|ce', 'Victoria|victory|승리|la', 'Annika|grace|은총|he',
                'Antonia|Roman family name|로마 가문 이름|la', 'Martha|lady|여주인|ar', 'Rosa|rose|장미|la', 'Zoe|life|생명|gr', 'Marlene|beloved, of Magdala|사랑받는·막달라 출신|he',
                'Lisa|God is my oath|하느님은 나의 맹세|he', 'Eva|life|생명|he', 'Theresa|harvester|추수하는 이|gr', 'Magdalena|of Magdala|막달라 출신|he',
                'Elisabeth|God is my oath|하느님은 나의 맹세|he', 'Luise|famous in battle|싸움에서 이름난|ge', 'Margarete|pearl|진주|gr', 'Hildegard|battle protection|싸움의 보호|ge',
                'Hedwig|battle|싸움|ge', 'Gertrud|spear and strength|창과 힘|ge', 'Edith|wealth and war|재산과 싸움|ge', 'Irmgard|whole enclosure|온전한 울타리|ge',
                'Elfriede|elf and peace|요정과 평화|ge', 'Gerda|enclosure|울타리|no', 'Waltraud|ruling strength|다스리는 힘|ge', 'Sarah|princess|공주|he',
                'Julia|Roman family name, Julia|로마 가문 이름(율리아)|la', 'Katharina|pure|깨끗한|gr', 'Franziska|Frankish, free|프랑크 사람·자유로운|la',
                'Stefanie|crown|왕관|gr', 'Christina|Christian|그리스도인|gr', 'Nicole|victory of the people|백성의 승리|gr', 'Sandra|defender of men|사람들을 지키는 이|gr',
                'Petra|rock|바위|gr', 'Sabine|Sabine woman|사비니 여인|la', 'Ursula|little bear|작은 곰|la', 'Renate|born again|다시 태어난|la', 'Helga|holy|거룩한|no',
                'Karin|pure|깨끗한|gr', 'Brigitte|exalted|높은|ce', 'Ingrid|beautiful, of the god Ing|잉 신의 아름다운 이|no', 'Gabriele|God is my strength|하느님은 나의 힘|he',
                'Andrea|brave|용감한|gr', 'Claudia|Roman family name, Claudius|로마 가문 이름(클라우디우스)|la', 'Susanne|lily|백합|he', 'Katrin|pure|깨끗한|gr',
                'Birgit|exalted|높은|ce', 'Anja|grace|은총|he', 'Kerstin|Christian|그리스도인|gr', 'Silke|Roman family name, Caecilius|로마 가문 이름(카이킬리우스)|la',
                'Heike|ruler of the home|집안의 주인|ge', 'Ute|wealth, heritage|재산·유산|ge', 'Jutta|woman of Judea|유다 여인|he', 'Elke|noble|고귀한|ge',
                'Martina|of Mars|마르스의|la', 'Simone|he has heard|그분이 들으셨다|he', 'Melanie|dark|검은·어두운|gr', 'Christine|Christian|그리스도인|gr',
                'Barbara|foreign|이방의|gr', 'Bettina|God is my oath|하느님은 나의 맹세|he', 'Daniela|God is my judge|하느님은 나의 심판자|he', 'Doris|Dorian woman|도리스 여인|gr',
                'Gisela|pledge|서약|ge', 'Inge|of the god Ing|잉 신의|no', 'Erika|ever ruler|영원한 통치자|no', 'Anke|grace|은총|he', 'Ines|pure|깨끗한|gr',
            ].map(deNowRow),
            family: [
                'Müller|miller|방앗간 주인', 'Schmidt|smith|대장장이', 'Schneider|tailor|재단사', 'Fischer|fisherman|어부', 'Weber|weaver|직조공',
                'Meyer|steward of a manor|장원 관리인', 'Wagner|wainwright|수레 장인', 'Becker|baker|제빵사', 'Schulz|village mayor|마을 이장', 'Hoffmann|farm steward|농장 관리인',
                'Schäfer|shepherd|양치기', 'Koch|cook|요리사', 'Bauer|farmer|농부', 'Richter|judge|재판관', 'Klein|small|작은', 'Wolf|wolf|늑대', 'Schröder|tailor|재단사',
                'Neumann|newcomer|새로 온 사람', 'Schwarz|black-haired|머리가 검은', 'Zimmermann|carpenter|목수', 'Braun|brown-haired|머리가 갈색인', 'Krüger|innkeeper|여관 주인',
                'Hofmann|farm steward|농장 관리인', 'Hartmann|strong man|굳센 사람', 'Lange|tall|키가 큰', 'Schmitt|smith|대장장이', 'Werner|from the name Werner|베르너라는 이름에서',
                'Schmitz|smith|대장장이', 'Krause|curly-haired|곱슬머리', 'Meier|steward of a manor|장원 관리인', 'Lehmann|vassal|봉신', 'Schmid|smith|대장장이',
                'Schulze|village mayor|마을 이장', 'Maier|steward of a manor|장원 관리인', 'Köhler|charcoal burner|숯 굽는 이', 'Herrmann|from the name Hermann|헤르만이라는 이름에서',
                'König|king|왕', 'Walter|from the name Walter|발터라는 이름에서', 'Mayer|steward of a manor|장원 관리인', 'Huber|farmer|농부', 'Kaiser|emperor|황제',
                'Fuchs|fox|여우', 'Peters|son of Peter|페터의 아들', 'Lang|tall|키가 큰', 'Scholz|village mayor|마을 이장', 'Möller|miller|방앗간 주인',
                'Weiß|white-haired|머리가 흰', 'Jung|young|젊은', 'Hahn|rooster|수탉', 'Schubert|shoemaker|구두장이', 'Vogel|bird|새',
                'Friedrich|from the name Friedrich|프리드리히라는 이름에서', 'Keller|cellar master|술 창고지기', 'Günther|from the name Günther|귄터라는 이름에서',
                'Frank|a Frank|프랑크 사람', 'Berger|of the mountain|산에 사는', 'Winkler|shopkeeper|가게 주인', 'Roth|red-haired|머리가 붉은', 'Beck|baker|제빵사',
                'Lorenz|from the name Lorenz|로렌츠라는 이름에서', 'Baumann|farmer|농부', 'Franke|a Frank|프랑크 사람', 'Albrecht|from the name Albrecht|알브레히트라는 이름에서',
                'Schuster|shoemaker|구두장이', 'Simon|from the name Simon|지몬이라는 이름에서', 'Ludwig|from the name Ludwig|루트비히라는 이름에서', 'Böhm|Bohemian|보헤미아 사람',
                'Winter|winter|겨울', 'Kraus|curly-haired|곱슬머리', 'Martin|from the name Martin|마르틴이라는 이름에서', 'Schumacher|shoemaker|구두장이',
                'Krämer|shopkeeper|가게 주인', 'Vogt|bailiff|영주의 대리인', 'Stein|stone|돌', 'Jäger|hunter|사냥꾼', 'Otto|from the name Otto|오토라는 이름에서',
                'Sommer|summer|여름', 'Groß|big|큰', 'Seidel|from the name Siegfried|지크프리트라는 이름에서', 'Heinrich|from the name Heinrich|하인리히라는 이름에서',
                'Brandt|burnt clearing|불탄 숲 터', 'Haas|hare|토끼', 'Schreiber|scribe|서기', 'Graf|count|백작', 'Schulte|village mayor|마을 이장',
                'Dietrich|from the name Dietrich|디트리히라는 이름에서', 'Ziegler|brickmaker|벽돌장이', 'Kuhn|from the name Konrad|콘라트라는 이름에서', 'Kühn|brave|용감한',
                'Pohl|Pole|폴란드 사람', 'Engel|angel|천사', 'Horn|horn|뿔', 'Busch|bush|덤불', 'Bergmann|miner|광부', 'Thomas|from the name Thomas|토마스라는 이름에서',
                'Voigt|bailiff|영주의 대리인', 'Sauer|grim|무뚝뚝한', 'Arnold|from the name Arnold|아르놀트라는 이름에서', 'Wolff|wolf|늑대', 'Bender|cooper|통 만드는 이',
                'Beyer|Bavarian|바이에른 사람', 'Seifert|from the name Siegfried|지크프리트라는 이름에서', 'Lindner|of the linden tree|보리수 곁에 사는', 'Ernst|earnest|진지한',
                'Götz|from the name Gottfried|고트프리트라는 이름에서', 'Kramer|shopkeeper|가게 주인', 'Jahn|from the name Johannes|요하네스라는 이름에서',
                'Böttcher|cooper|통 만드는 이', 'Bock|billy goat|숫염소', 'Ritter|knight|기사', 'Schumann|shoemaker|구두장이', 'Fiedler|fiddler|바이올린 켜는 이',
            ].map(deNowRow),
        },
    };
    // Names of well-known people, given + family, so a list doesn't hand them out.
    const DE_NOW_NOT = new Set(['Thomas Müller', 'Heiner Müller', 'Werner Braun', 'Helmut Schmidt', 'Harald Schmidt', 'Michael Schumacher', 'Ralf Schumacher', 'Harald Schumacher',
        'Max Weber', 'Manfred Weber', 'Richard Wagner', 'Robert Koch', 'Helene Fischer', 'Boris Becker', 'Martin Schulz', 'Olaf Scholz', 'Christian Wolff',
        'Gerhard Richter', 'Franz Schubert', 'Otto Hahn', 'Stefanie Graf', 'Wilhelm Busch', 'Gerhard Schröder', 'Timo Werner', 'Romy Schneider', 'Jens Lehmann',
        'Fritz Lang', 'Heinrich Hoffmann', 'Robert Schumann', 'Clara Schumann', 'Albrecht Dürer', 'Martin Luther', 'Karl Lehmann', 'Michael Ende',
        'Peter Schmidt', 'Ernst Jünger', 'Friedrich Engel', 'Hans Fischer', 'Max Becker', 'Hannah Arendt', 'Sophie Scholl', 'Otto Wagner', 'Ludwig Richter'].map(s => s.toLowerCase()));
    // ---------- v0.2.96: Norman "Today" — real French names
    // The same way as Italy and Germany: newborn names of recent years (INSEE) and grown-ups' names, taken whole,
    // with a real French family name (the most common family names in France). A row's origin defaults to French
    // (no brackets). Some grown-ups' names are joined with a hyphen (Jean-Pierre, Marie-Claire), and a few family
    // names keep their article apart (Le Gall, Le Roux), as French people write them.
    const frNowRow = s => { const [t, en, ko, from = 'fr'] = s.split('|'); return { t, en, ko, from }; };
    const FRENCH_NOW = {
        fr: {
            m: [
                'Gabriel|God is my strength|하느님은 나의 힘|he', 'Raphaël|God heals|하느님이 고치신다|he', 'Léo|lion|사자|la', 'Louis|famous in battle|싸움에서 이름난|ge',
                'Maël|chief, prince|우두머리·왕자|ce', 'Noah|rest, comfort|쉼·위로|he', 'Jules|Roman family name, Julius|로마 가문 이름(율리우스)|la', 'Adam|man, of the earth|사람·흙에서 난|he',
                'Arthur|bear|곰|ce', 'Isaac|he will laugh|그가 웃으리라|he', 'Sacha|defender of men|사람들을 지키는 이|gr', 'Lucas|from Lucania|루카니아 출신|gr',
                'Gabin|from Gabii|가비이 출신|la', 'Léon|lion|사자|gr', 'Hugo|mind, spirit|마음·정신|ge', 'Noé|rest, comfort|쉼·위로|he',
                'Paul|small|작은|la', 'Nathan|he gave|그분이 주셨다|he', 'Tom|twin|쌍둥이|ar', 'Théo|god|신|gr', 'Aaron|exalted|높여진|he',
                'Timothée|honouring God|하느님을 공경하는|gr', 'Victor|winner|이긴 이|la', 'Martin|of Mars|마르스의|la', 'Marius|of Mars|마르스의|la',
                'Valentin|strong, healthy|굳센·건강한|la', 'Mathis|gift of God|하느님의 선물|he', 'Mathéo|gift of God|하느님의 선물|he', 'Axel|father of peace|평화의 아버지|he',
                'Antoine|Roman family name|로마 가문 이름|la', 'Baptiste|baptizer|세례를 주는 이|gr', 'Clément|gentle, merciful|온화한·자비로운|la', 'Côme|order, ornament|질서·꾸밈|gr',
                'Augustin|venerable|존엄한|la', 'Marceau|of Mars|마르스의|la', 'Simon|he has heard|그분이 들으셨다|he', 'Samuel|heard by God|하느님이 들으신|he',
                'Robin|bright fame|빛나는 명성|ge', 'Malo|bright hostage|빛나는 볼모|ce', 'Émile|eager, rival|열심인·맞수|la', 'Maxime|greatest|가장 큰|la',
                'Thomas|twin|쌍둥이|ar', 'Alexandre|defender of men|사람들을 지키는 이|gr', 'Romain|Roman|로마 사람|la', 'Quentin|fifth|다섯째|la',
                'Florian|flowering|꽃피는|la', 'Sébastien|venerable|존경받는|gr', 'Bastien|venerable|존경받는|gr', 'Benjamin|son of the right hand|오른손의 아들|he', 'Tristan|tumult, noise|소란|ce',
                'Gaspard|treasurer|보물을 지키는 이|pe', 'Joseph|God will add|하느님이 더하시리라|he', 'Achille|name of a Greek hero|그리스 영웅의 이름|gr', 'Lucien|light|빛|la',
                'Basile|kingly|왕다운|gr', 'Elias|my God is the Lord|나의 하느님은 주님|he', 'Octave|eighth|여덟째|la', 'Félix|lucky|행운의|la',
                'Jean|God is gracious|하느님은 은혜로우시다|he', 'Pierre|rock|바위|gr', 'Michel|who is like God|누가 하느님 같으랴|he', 'Philippe|lover of horses|말을 사랑하는 이|gr',
                'Alain|handsome, rock|잘생긴·바위|ce', 'Patrick|nobleman|귀족|la', 'Nicolas|victory of the people|백성의 승리|gr', 'Christophe|bearer of Christ|그리스도를 업은 이|gr',
                'Daniel|God is my judge|하느님은 나의 심판자|he', 'Bernard|strong as a bear|곰처럼 굳센|ge', 'Éric|ever ruler|영원한 통치자|no', 'Frédéric|peaceful ruler|평화로운 통치자|ge',
                'Laurent|from Laurentum|라우렌툼 출신|la', 'Stéphane|crown|왕관|gr', 'Étienne|crown|왕관|gr', 'David|beloved|사랑받는|he', 'Olivier|olive tree|올리브나무|la',
                'Julien|Roman family name, Julius|로마 가문 이름(율리우스)|la', 'Jérôme|holy name|거룩한 이름|gr', 'Thierry|ruler of the people|백성의 통치자|ge',
                'Pascal|of Easter|부활절의|la', 'Didier|longed for|그리던|la', 'Gérard|strong spear|굳센 창|ge', 'Jacques|held by the heel|발꿈치를 잡은 이|he',
                'Dominique|of the Lord|주님의|la', 'Bruno|brown|갈색|ge', 'Vincent|conquering|이기는|la', 'François|Frankish, free|프랑크 사람·자유로운|la',
                'Guillaume|will and helmet|의지와 투구|ge', 'Cédric|kindly, loved|다정한·사랑받는|ce', 'Fabrice|craftsman|장인|la', 'Yves|yew tree|주목나무|ge',
                'Serge|servant|섬기는 이|la', 'Claude|lame|다리를 저는|la', 'André|manly, brave|남자다운·용감한|gr', 'René|born again|다시 태어난|la',
                'Marcel|little Mars|작은 마르스|la', 'Henri|ruler of the home|집안의 주인|ge', 'Georges|farmer|농부|gr', 'Benoît|blessed|복받은|la',
                'Arnaud|eagle power|독수리의 힘|ge', 'Damien|to tame|길들이다|gr', 'Xavier|new house|새 집|eu', 'Gilles|young goat|어린 염소|gr',
                'Hervé|battle worthy|싸움에 걸맞은|ce', 'Lionel|little lion|작은 사자|la', 'Ludovic|famous in battle|싸움에서 이름난|ge', 'Mathieu|gift of God|하느님의 선물|he',
                'Loïc|famous in battle|싸움에서 이름난|ge', 'Yann|God is gracious|하느님은 은혜로우시다|he', 'Gaëtan|from Gaeta|가에타 출신|la', 'Raymond|wise protector|지혜로운 보호자|ge',
                'Roger|famous spear|이름난 창|ge', 'Jean-Pierre|John and Peter|장과 피에르', 'Jean-Luc|John and Luke|장과 뤼크', 'Jean-Marc|John and Mark|장과 마르크',
                'Jean-François|John and Francis|장과 프랑수아', 'Jean-Claude|John and Claude|장과 클로드', 'Pierre-Louis|Peter and Louis|피에르와 루이',
            ].map(frNowRow),
            f: [
                'Louise|famous in battle|싸움에서 이름난|ge', 'Ambre|amber|호박(보석)|ab', 'Alba|dawn, white|새벽·흰|la', 'Jade|jade stone|옥|es',
                'Emma|whole, great|온전한·큰|ge', 'Rose|rose|장미|la', 'Alma|nourishing, soul|기르는·영혼|la', 'Alice|noble kind|고귀한 모습|ge',
                'Romy|short for Rosemarie|로즈마리의 줄임', 'Anna|grace|은총|he', 'Eva|life|생명|he', 'Lina|short for names ending in -lina|-리나로 끝나는 이름의 줄임',
                'Mia|beloved|사랑받는|he', 'Agathe|good|선한|gr', 'Lou|short for Louise|루이즈의 줄임', 'Julia|Roman family name, Julius|로마 가문 이름(율리우스)|la',
                'Iris|rainbow|무지개|gr', 'Léna|torch, bright|횃불·빛나는|gr', 'Chloé|green shoot|새싹|gr', 'Léa|weary|지친|he', 'Manon|short for Marie|마리의 줄임',
                'Camille|helper at rites|제사를 돕는 이|la', 'Juliette|Roman family name, Julius|로마 가문 이름(율리우스)|la', 'Inès|pure, holy|순결한·거룩한|gr', 'Zoé|life|생명|gr',
                'Lucie|light|빛|la', 'Adèle|noble|고귀한|ge', 'Esmée|loved, esteemed|사랑받는·존중받는', 'Margaux|pearl|진주|gr', 'Mila|dear, gracious|다정한·자애로운|sl',
                'Victoire|victory|승리|la', 'Héloïse|healthy, whole|건강한·온전한|ge', 'Capucine|nasturtium flower|한련화', 'Clémence|mercy|자비|la',
                'Céleste|heavenly|하늘의|la', 'Charlotte|free woman|자유민 여인|ge', 'Jeanne|God is gracious|하느님은 은혜로우시다|he', 'Clara|clear, bright|맑고 밝은|la',
                'Sarah|princess|공주|he', 'Mathilde|mighty in battle|싸움에서 강한|ge', 'Apolline|of Apollo|아폴론의|gr', 'Anaïs|grace|은총|he',
                'Margot|pearl|진주|gr', 'Nina|little girl|어린 소녀|es', 'Elsa|God is my oath|하느님은 나의 맹세|he', 'Gabrielle|God is my strength|하느님은 나의 힘|he',
                'Constance|steadfast|한결같은|la', 'Joséphine|God will add|하느님이 더하시리라|he', 'Ninon|grace|은총|he', 'Suzanne|lily|백합|he',
                'Marie|beloved|사랑받는|he', 'Nathalie|birthday of the Lord|주님의 탄생일|la', 'Isabelle|God is my oath|하느님은 나의 맹세|he', 'Sylvie|of the forest|숲의|la',
                'Catherine|pure|순수한|gr', 'Françoise|Frankish, free|프랑크 사람·자유로운|la', 'Martine|of Mars|마르스의|la', 'Christine|follower of Christ|그리스도를 따르는 이|gr',
                'Sandrine|defender of men|사람들을 지키는 이|gr', 'Véronique|true image|참된 모습|la', 'Valérie|strong, healthy|굳센·건강한|la', 'Sophie|wisdom|지혜|gr',
                'Céline|heavenly|하늘의|la', 'Stéphanie|crown|왕관|gr', 'Aurélie|golden|금빛의|la', 'Émilie|eager, rival|열심인·맞수|la', 'Julie|Roman family name, Julius|로마 가문 이름(율리우스)|la',
                'Caroline|free woman|자유민 여인|ge', 'Hélène|torch, bright|횃불·빛나는|gr', 'Brigitte|exalted one|높으신 이|ce', 'Monique|alone, advisor|홀로·조언하는 이|gr',
                'Nicole|victory of the people|백성의 승리|gr', 'Chantal|stone, stony place|돌·돌밭', 'Jacqueline|held by the heel|발꿈치를 잡은 이|he', 'Michèle|who is like God|누가 하느님 같으랴|he',
                'Patricia|noblewoman|귀족 여인|la', 'Corinne|maiden|처녀|gr', 'Virginie|maiden|처녀|la', 'Laetitia|joy|기쁨|la', 'Delphine|from Delphi|델포이 출신|gr',
                'Élodie|foreign riches|낯선 재물|ge', 'Audrey|noble strength|고귀한 힘|ge', 'Mélanie|dark|검은|gr', 'Laure|laurel|월계수|la', 'Anne|grace|은총|he',
                'Claire|clear, bright|맑고 밝은|la', 'Agnès|pure, holy|순결한·거룩한|gr', 'Béatrice|she who brings joy|기쁨을 주는 이|la', 'Florence|flowering|꽃피는|la',
                'Geneviève|kin woman|겨레의 여인|ce', 'Odile|wealth|재산|ge', 'Colette|victory of the people|백성의 승리|gr', 'Simone|he has heard|그분이 들으셨다|he',
                'Denise|of Dionysus|디오니소스의|gr', 'Mireille|to admire|감탄하다', 'Solène|solemn|엄숙한|la', 'Marine|of the sea|바다의|la', 'Justine|just|올바른|la',
                'Pauline|small|작은|la', 'Morgane|sea-born|바다에서 난|ce', 'Gwenaëlle|white and generous|희고 너그러운|ce', 'Marie-Claire|Mary and Claire|마리와 클레르',
                'Anne-Sophie|Anne and Sophie|안과 소피', 'Marie-Christine|Mary and Christine|마리와 크리스틴', 'Anne-Laure|Anne and Laure|안과 로르', 'Marie-Hélène|Mary and Helen|마리와 엘렌',
            ].map(frNowRow),
            family: [
                'Martin|from the name Martin|마르탱이라는 이름에서', 'Bernard|from the name Bernard|베르나르라는 이름에서', 'Thomas|from the name Thomas|토마라는 이름에서',
                'Petit|small|작은', 'Robert|from the name Robert|로베르라는 이름에서', 'Richard|from the name Richard|리샤르라는 이름에서', 'Durand|lasting, steadfast|오래가는·꿋꿋한',
                'Dubois|of the wood|숲에서 사는', 'Moreau|dark-haired|머리가 검은', 'Laurent|from the name Laurent|로랑이라는 이름에서', 'Simon|from the name Simon|시몽이라는 이름에서',
                'Michel|from the name Michel|미셸이라는 이름에서', 'Lefebvre|smith|대장장이', 'Leroy|the king|임금', 'Roux|red-haired|머리가 붉은', 'David|from the name David|다비드라는 이름에서',
                'Bertrand|from the name Bertrand|베르트랑이라는 이름에서', 'Morel|dark-haired|머리가 검은', 'Fournier|baker|빵 굽는 이', 'Girard|from the name Girard|지라르라는 이름에서',
                'Bonnet|bonnet maker|모자 만드는 이', 'Dupont|of the bridge|다리 곁에 사는', 'Lambert|from the name Lambert|랑베르라는 이름에서', 'Fontaine|spring, fountain|샘',
                'Rousseau|red-haired|머리가 붉은', 'Vincent|from the name Vincent|뱅상이라는 이름에서', 'Lefèvre|smith|대장장이', 'Faure|smith|대장장이',
                'André|from the name André|앙드레라는 이름에서', 'Mercier|cloth merchant|옷감 장수', 'Blanc|white, fair|흰·고운', 'Guérin|guard|지키는 이',
                'Boyer|cowherd|소치기', 'Garnier|granary keeper|곡식 창고지기', 'Chevalier|knight|기사', 'François|from the name François|프랑수아라는 이름에서',
                'Legrand|the tall one|키 큰 이', 'Gauthier|from the name Gauthier|고티에라는 이름에서', 'Perrin|little Pierre|작은 피에르', 'Robin|little Robert|작은 로베르',
                'Clément|from the name Clément|클레망이라는 이름에서', 'Morin|dark-haired|머리가 검은', 'Nicolas|from the name Nicolas|니콜라라는 이름에서',
                'Henry|from the name Henri|앙리라는 이름에서', 'Roussel|red-haired|머리가 붉은', 'Mathieu|from the name Mathieu|마티외라는 이름에서', 'Masson|stonemason|석수',
                'Marchand|merchant|장사꾼', 'Duval|of the valley|골짜기에 사는', 'Denis|from the name Denis|드니라는 이름에서', 'Dumont|of the hill|언덕에 사는',
                'Lemaire|the mayor|마을 우두머리', 'Noël|born at Christmas|성탄절에 태어난', 'Dufour|of the oven|화덕 곁에 사는', 'Meunier|miller|방앗간 주인',
                'Brun|brown-haired|머리가 갈색인', 'Blanchard|whitish, fair|희끄무레한', 'Giraud|from the name Giraud|지로라는 이름에서', 'Joly|pretty, cheerful|예쁜·쾌활한',
                'Rivière|river|강', 'Lucas|from the name Lucas|뤼카라는 이름에서', 'Brunet|brown-haired|머리가 갈색인', 'Gaillard|strong, merry|씩씩한·명랑한',
                'Barbier|barber|이발사', 'Arnaud|from the name Arnaud|아르노라는 이름에서', 'Roche|rock|바위', 'Renard|fox|여우', 'Colin|little Nicolas|작은 니콜라',
                'Vidal|life|생명', 'Caron|cart maker|수레 만드는 이', 'Picard|from Picardy|피카르디 출신', 'Roger|from the name Roger|로제라는 이름에서',
                'Fabre|smith|대장장이', 'Aubert|from the name Aubert|오베르라는 이름에서', 'Lemoine|the monk|수도사', 'Renaud|from the name Renaud|르노라는 이름에서',
                'Dumas|of the farmhouse|농가에 사는', 'Lacroix|of the cross|십자가 곁에 사는', 'Olivier|olive grower|올리브 기르는 이', 'Philippe|from the name Philippe|필리프라는 이름에서',
                'Bourgeois|townsman|성안 사람', 'Benoît|from the name Benoît|브누아라는 이름에서', 'Rey|king|임금', 'Leclerc|the clerk|서기',
                'Payet|peace|평화', 'Rolland|from the name Roland|롤랑이라는 이름에서', 'Guillaume|from the name Guillaume|기욤이라는 이름에서', 'Lecomte|the count|백작',
                'Dupuy|of the well|우물 곁에 사는', 'Guillot|little Guillaume|작은 기욤', 'Hubert|from the name Hubert|위베르라는 이름에서', 'Berger|shepherd|양치기',
                'Carpentier|carpenter|목수', 'Moulin|mill|방앗간', 'Deschamps|of the fields|들판에 사는', 'Huet|little Hugues|작은 위그', 'Vasseur|vassal|봉신',
                'Boucher|butcher|푸줏간 주인', 'Fleury|flowery|꽃이 핀', 'Royer|wheelwright|바퀴 만드는 이', 'Jacquet|little Jacques|작은 자크', 'Poirier|pear tree|배나무',
                'Marty|from the name Martin|마르탱이라는 이름에서', 'Aubry|from the name Aubry|오브리라는 이름에서', 'Guyot|little Guy|작은 기', 'Carré|square, sturdy|네모진·다부진',
                'Charpentier|carpenter|목수', 'Ménard|from the name Ménard|메나르라는 이름에서', 'Maillard|mallet|나무망치', 'Baron|baron|남작', 'Bertin|little Bertrand|작은 베르트랑',
                'Bailly|bailiff|집행관', 'Hervé|from the name Hervé|에르베라는 이름에서', 'Le Gall|the Frenchman|프랑스 사람|ce', 'Collet|little Nicolas|작은 니콜라',
                'Léger|from the name Léger|레제라는 이름에서', 'Bouvier|cowherd|소치기', 'Julien|from the name Julien|쥘리앵이라는 이름에서', 'Prévost|provost|관리',
                'Millet|millet grower|기장 기르는 이', 'Perrot|little Pierre|작은 피에르', 'Le Roux|the red-haired|머리가 붉은 이', 'Cousin|cousin|사촌',
                'Germain|from the name Germain|제르맹이라는 이름에서', 'Le Goff|the smith|대장장이|ce',
            ].map(frNowRow),
        },
    };
    // Names of well-known people, given + family, so a list doesn't hand them out.
    const FR_NOW_NOT = new Set(['Jacques Martin', 'Paul Martin', 'Pierre Richard', 'Michel Simon', 'Claude Simon', 'Claude François', 'Jean Moulin', 'Thierry Henry',
        'Michel Legrand', 'Michel Blanc', 'Laurent Blanc', 'Louis Blanc', 'Gérard Blanc', 'Philippe Leclerc', 'Henri Rousseau', 'Alain Robert', 'Jean Perrin',
        'Jean-Luc Picard', 'Christophe Lambert', 'Alain Bernard', 'Claude Bernard', 'Didier Deschamps', 'Antoine Dupont', 'Patrick Dupond', 'Mireille Mathieu',
        'Louise Bourgeois', 'Jeanne Moreau', 'Martine Aubry', 'Michel Robin', 'Yves Robert', 'Jean Fontaine', 'Gérard Philippe', 'Jean Gabin', 'Alexandre Dumas',
        'Marcel Dupont', 'Pierre Dupont', 'Jean Rolland', 'Jean Lefèvre', 'Paul Fort', 'Jean Renoir', 'Claude Rey', 'Jean Rey', 'Nicolas Roche', 'Jean Durand',
        'Marie Laurent', 'Jacques Moulin', 'Louis Lumière', 'Jean Mercier', 'Lucien Petit', 'Philippe Petit', 'Jean Petit', 'Gaston Durand', 'Simone Martin',
        'Hugo Lloris', 'Julien Clerc', 'Michel Roux', 'Jean Robin', 'Pierre Vidal', 'Alain Girard', 'Jean Giraud', 'Brigitte Fontaine', 'Paul Bert',
        'Jean Barbier', 'Pierre Bonnet', 'Isabelle Morel', 'Paul Morel', 'Hervé Renard', 'Jules Renard', 'Charles Petit', 'Jacques Rivière'].map(s => s.toLowerCase()));
    // ---------- v0.2.97: Old English "Today" — real British names (recent newborn names and grown-ups' names) ----------
    // Given names: ONS top names for England and Wales 2024 (recent foreign names such as Muhammad and Luca left out),
    // plus grown-ups' names. Family names: the most common family names in Britain (Smith, Jones, Williams…).
    // Rows are 'name|English meaning|Korean meaning|origin' (origin left out = gb, English — shown without brackets).
    const gbNowRow = s => { const [t, en, ko, from = 'gb'] = s.split('|'); return { t, en, ko, from }; };
    const BRITISH_NOW = {
        gb: {
            m: [
                'Noah|rest, comfort|쉼·위로|he', 'Oliver|olive tree|올리브나무|la', 'Arthur|bear|곰|ce', 'Leo|lion|사자|la', 'George|farmer|농부|gr',
                'Theodore|gift of God|하느님의 선물|gr', 'Oscar|friend of deer|사슴의 벗|ce', 'Archie|truly bold, from Archibald|참으로 대담한(아치볼드)|ge',
                'Jude|praised|찬양받는|he', 'Theo|god|신|gr', 'Freddie|peaceful ruler, from Frederick|평화로운 통치자(프레더릭)|ge',
                'Henry|ruler of the home|집안의 주인|ge', 'Arlo|fortified hill|요새 언덕', 'Alfie|elf counsel, from Alfred|요정의 지혜(앨프리드)',
                'Charlie|free man, from Charles|자유인(찰스)|ge', 'Finley|fair warrior|하얀 전사|ce', 'Albie|noble and bright, from Albert|고귀하고 빛나는(앨버트)|ge',
                'Harry|ruler of the home|집안의 주인|ge', 'Jack|God is gracious, from John|하느님은 자비로우시다(존)|he', 'Elijah|my God is the Lord|나의 하느님은 주님|he',
                'Rory|red king|붉은 왕|ce', 'Lucas|from Lucania|루카니아 출신|gr', 'Thomas|twin|쌍둥이|ar', 'William|resolute protector|굳센 수호자|ge',
                'Louie|famous in battle|싸움에서 이름난|ge', 'Teddy|wealthy guardian, from Edward|부유한 수호자(에드워드)', 'Jacob|he who holds the heel|발꿈치를 잡은 이|he',
                'Edward|wealthy guardian|부유한 수호자', 'Roman|of Rome|로마의|la', 'Reuben|behold, a son|보라, 아들이다|he', 'Oakley|oak clearing|떡갈나무 빈터',
                'Adam|man, of the earth|사람·흙에서 난|he', 'Alexander|defender of men|사람들을 지키는 이|gr', 'Isaac|he will laugh|그가 웃으리라|he',
                'Ezra|help|도움|he', 'Tommy|twin|쌍둥이|ar', 'James|he who holds the heel|발꿈치를 잡은 이|he', 'Rowan|little red one|작고 붉은 이|ce',
                'Hudson|son of Hugh|휴의 아들', 'Reggie|wise rule, from Reginald|지혜로운 다스림(레지널드)|ge', 'Max|greatest|가장 큰|la',
                'Sebastian|venerable|존엄한|gr', 'Hugo|mind, spirit|마음·정신|ge', 'Louis|famous in battle|싸움에서 이름난|ge', 'Ethan|strong, firm|굳센|he',
                'Ronnie|wise rule, from Ronald|지혜로운 다스림(로널드)|no', 'Joshua|God is salvation|하느님은 구원이시다|he',
                'Harrison|son of Harry|해리의 아들', 'Joseph|God will add|하느님이 더하시리라|he', 'Samuel|heard by God|하느님이 들으신|he',
                'Daniel|God is my judge|하느님은 나의 재판관|he', 'Benjamin|son of the right hand|오른손의 아들|he', 'Toby|God is good|하느님은 선하시다|he',
                'Bobby|bright fame, from Robert|빛나는 명성(로버트)|ge', 'Ollie|olive tree|올리브나무|la', 'Jenson|son of Jens|옌스의 아들',
                'Dylan|son of the sea|바다의 아들|ce', 'Harvey|worthy of battle|싸움에 걸맞은|ce', 'Stanley|stony clearing|돌밭 빈터', 'Jasper|treasurer|보물지기|pe',
                'Felix|lucky|행운의|la', 'Ralph|wolf counsel|늑대의 지혜|no', 'Austin|venerable, from Augustine|존엄한(오거스틴)|la', 'Nathan|he gave|그분이 주셨다|he',
                'Riley|rye clearing|호밀밭 빈터', 'Elliot|the Lord is my God|주님은 나의 하느님|he', 'Zachary|God remembered|하느님이 기억하셨다|he',
                'Callum|dove|비둘기|la', 'Ryan|little king|작은 왕|ce', 'Luke|from Lucania|루카니아 출신|gr',
                'David|beloved|사랑받는 이|he', 'John|God is gracious|하느님은 자비로우시다|he', 'Michael|who is like God?|누가 하느님 같으랴|he',
                'Paul|small|작은|la', 'Andrew|manly, brave|사내다운·용감한|gr', 'Peter|rock|바위|gr', 'Robert|bright fame|빛나는 명성|ge',
                'Richard|strong ruler|강한 통치자|ge', 'Mark|of Mars|마르스의|la', 'Stephen|crown|왕관|gr', 'Christopher|bearer of Christ|그리스도를 업은 이|gr',
                'Simon|he has heard|그분이 들으셨다|he', 'Gary|spear|창|ge', 'Ian|God is gracious, Scottish John|하느님은 자비로우시다(스코틀랜드식 존)|he',
                'Nigel|champion, from Neil|챔피언(닐)|ce', 'Keith|wood|숲|ce', 'Kevin|gentle birth|곱게 태어난|ce', 'Neil|champion|챔피언|ce',
                'Matthew|gift of God|하느님의 선물|he', 'Anthony|Roman family name|로마 가문 이름|la', 'Philip|lover of horses|말을 사랑하는 이|gr',
                'Stuart|steward|집사', 'Colin|victory of the people, from Nicholas|백성의 승리(니컬러스)|gr', 'Barry|fair-haired|금발의|ce',
                'Trevor|great homestead|큰 농가|ce', 'Craig|rock|바위|ce', 'Wayne|wagon maker|수레 만드는 이', 'Dean|valley|골짜기', 'Gavin|white hawk|흰 매|ce',
                'Jonathan|God has given|하느님이 주셨다|he', 'Nicholas|victory of the people|백성의 승리|gr', 'Timothy|honouring God|하느님을 공경하는|gr',
                'Kenneth|handsome|잘생긴|ce', 'Alan|handsome, little rock|잘생긴·작은 바위|ce', 'Roger|famous spear|이름난 창|ge', 'Brian|high, noble|높은·고귀한|ce',
                'Malcolm|follower of Saint Columba|성 콜룸바를 따르는 이|ce', 'Derek|ruler of the people|백성의 통치자|ge', 'Geoffrey|peace|평화|ge',
                'Raymond|wise protector|지혜로운 수호자|ge', 'Dennis|of Dionysus|디오니소스의|gr', 'Clive|cliff|절벽',
            ].map(gbNowRow),
            f: [
                'Olivia|olive tree|올리브나무|la', 'Amelia|work, effort|일·노력|ge', 'Lily|lily flower|백합', 'Isla|island, from Islay|섬(아일레이섬)|ce',
                'Ivy|ivy plant|담쟁이덩굴', 'Florence|flourishing|꽃피는|la', 'Freya|lady|귀부인|no', 'Poppy|poppy flower|양귀비꽃', 'Ava|bird|새|la',
                'Elsie|God is my oath, from Elizabeth|하느님은 나의 맹세(엘리자베스)|he', 'Isabella|God is my oath|하느님은 나의 맹세|he', 'Sophia|wisdom|지혜|gr',
                'Mia|mine, short for Maria|내 것(마리아의 줄임)|it', 'Bonnie|pretty|예쁜|fr', 'Phoebe|bright, shining|빛나는|gr', 'Daisy|day\'s eye, the daisy|데이지꽃',
                'Sienna|from Siena, reddish brown|시에나·붉은 갈색|it', 'Evelyn|from an old family name|옛 집안 이름에서', 'Willow|willow tree|버드나무',
                'Harper|harp player|하프 타는 이', 'Charlotte|free, from Charles|자유로운(찰스)|ge', 'Rosie|rose|장미|la', 'Grace|grace|은총|la',
                'Maeve|she who intoxicates|취하게 하는 이|ce', 'Millie|gentle strength, from Mildred|부드러운 힘(밀드러드)', 'Margot|pearl|진주|gr',
                'Evie|life|생명|he', 'Arabella|yielding to prayer|기도에 응하는|la', 'Matilda|mighty in battle|싸움에 강한|ge', 'Delilah|delicate|가냘픈|he',
                'Emily|eager, rival|열심인·맞수|la', 'Aria|melody|가락|it', 'Penelope|weaver|베 짜는 이|gr', 'Mabel|lovable|사랑스러운|la',
                'Lottie|free, from Charlotte|자유로운(샬럿)|ge', 'Ella|all, whole|온전한|ge', 'Ada|noble|고귀한|ge', 'Ruby|ruby|루비|la', 'Violet|violet flower|제비꽃|la',
                'Aurora|dawn|새벽|la', 'Maisie|pearl, from Margaret|진주(마거릿)|gr', 'Emilia|eager, rival|열심인·맞수|la', 'Mila|gracious, dear|다정한·사랑스러운|sl',
                'Luna|moon|달|la', 'Alice|noble kind|고귀한 사람|ge', 'Sophie|wisdom|지혜|gr',
                'Eliza|God is my oath|하느님은 나의 맹세|he', 'Hannah|grace|은총|he', 'Jessica|God beholds|하느님이 보신다|he', 'Lucy|light|빛|la',
                'Ellie|shining light, from Eleanor|빛나는 빛(엘리너)|gr', 'Eleanor|shining light|빛나는 빛|gr', 'Molly|wished-for child, from Mary|바라던 아이(메리)|he',
                'Imogen|maiden|처녀|ce', 'Esme|esteemed|존경받는|fr', 'Beatrice|she who brings joy|기쁨을 주는 이|la', 'Rose|rose|장미|la', 'Holly|holly tree|호랑가시나무',
                'Erin|Ireland|아일랜드|ce', 'Chloe|green shoot|새싹|gr', 'Megan|pearl, Welsh Margaret|진주(웨일스식 마거릿)|ce', 'Lauren|laurel|월계수|la',
                'Amber|amber|호박(보석)|ab', 'Abigail|my father\'s joy|아버지의 기쁨|he', 'Orla|golden princess|황금 공주|ce', 'Nancy|grace, from Anne|은총(앤)|he',
                'Edith|prosperous in war|싸움에서 번성하는', 'Iris|rainbow|무지개|gr', 'Hazel|hazel tree|개암나무', 'Rebecca|to bind|묶다|he', 'Katie|pure, from Katherine|순수한(캐서린)|gr',
                'Margaret|pearl|진주|gr', 'Susan|lily|백합|he', 'Sarah|princess|공주|he', 'Elizabeth|God is my oath|하느님은 나의 맹세|he', 'Patricia|noble|귀족의|la',
                'Helen|torch, light|횃불·빛|gr', 'Julie|youthful, from Julius|젊은(율리우스)|la', 'Jane|God is gracious|하느님은 자비로우시다|he', 'Claire|clear, bright|맑은·밝은|la',
                'Emma|whole, universal|온전한|ge', 'Laura|laurel|월계수|la', 'Rachel|ewe|암양|he', 'Nicola|victory of the people|백성의 승리|gr',
                'Joanne|God is gracious|하느님은 자비로우시다|he', 'Lisa|God is my oath|하느님은 나의 맹세|he', 'Michelle|who is like God?|누가 하느님 같으랴|he',
                'Amanda|worthy of love|사랑받을 만한|la', 'Deborah|bee|꿀벌|he', 'Tracey|from Tracy, a place in Normandy|트라시(노르망디 지명)|fr', 'Sharon|plain|평야|he',
                'Gillian|youthful, from Juliana|젊은(율리아나)|la', 'Alison|noble kind, from Alice|고귀한 사람(앨리스)|ge', 'Catherine|pure|순수한|gr',
                'Jennifer|white wave, Cornish Guinevere|흰 물결(콘월식 귀네비어)|ce', 'Victoria|victory|승리|la', 'Gemma|gem|보석|it', 'Natalie|birthday, Christmas|탄생일·성탄|la',
                'Hayley|hay clearing|건초밭 빈터', 'Amy|beloved|사랑받는|fr', 'Lynne|lake|호수|ce', 'Pauline|small|작은|la', 'Janet|God is gracious|하느님은 자비로우시다|he',
                'Carol|free woman, from Caroline|자유로운 여인(캐럴라인)|ge', 'Linda|soft, tender|부드러운|ge', 'Joan|God is gracious|하느님은 자비로우시다|he',
                'Dorothy|gift of God|하느님의 선물|gr', 'Angela|messenger|전령|gr', 'Diane|divine|신성한|la', 'Fiona|white, fair|하얀·고운|ce', 'Heather|heather plant|헤더꽃',
                'Kirsty|follower of Christ|그리스도를 따르는 이|gr', 'Valerie|strong, healthy|굳센·건강한|la', 'Anne|grace|은총|he', 'Ruth|friend|벗|he',
                'Jacqueline|he who holds the heel|발꿈치를 잡은 이|he', 'Shirley|bright clearing|밝은 빈터',
            ].map(gbNowRow),
            family: [
                'Smith|metalworker|대장장이', 'Jones|son of John|존의 아들', 'Williams|son of William|윌리엄의 아들', 'Brown|brown-haired|갈색 머리',
                'Taylor|tailor|재단사', 'Davies|son of David|데이비드의 아들', 'Wilson|son of Will|윌의 아들', 'Evans|son of Evan, Welsh John|에번(웨일스식 존)의 아들|ce',
                'Thomas|twin|쌍둥이|ar', 'Johnson|son of John|존의 아들', 'Roberts|son of Robert|로버트의 아들', 'Walker|cloth fuller|천을 밟아 다지는 이',
                'Wright|craftsman|목수·장인', 'Robinson|son of Robin|로빈의 아들', 'Thompson|son of Thomas|토머스의 아들', 'White|fair-haired|흰 머리·흰 얼굴',
                'Green|lives by the village green|마을 풀밭 곁에 사는 이', 'Lewis|famous in battle|싸움에서 이름난|ge', 'Edwards|son of Edward|에드워드의 아들',
                'Hughes|son of Hugh|휴의 아들', 'Harris|son of Harry|해리의 아들', 'Hall|works at the hall|저택에서 일하는 이', 'Wood|lives by the wood|숲가에 사는 이',
                'Jackson|son of Jack|잭의 아들', 'Turner|woodturner|선반공', 'Clarke|clerk|서기', 'Martin|of Mars|마르스의|la', 'Hill|lives on a hill|언덕에 사는 이',
                'Clark|clerk|서기', 'Morris|dark-skinned, Moorish|거무스름한|la', 'Scott|a Scot|스코틀랜드 사람', 'Cooper|barrel maker|통 만드는 이',
                'Moore|lives by the moor|황무지 곁에 사는 이', 'King|king|왕', 'Ward|guard|파수꾼', 'James|he who holds the heel|발꿈치를 잡은 이|he',
                'Harrison|son of Harry|해리의 아들', 'Young|the younger|젊은 쪽', 'Lee|meadow, clearing|풀밭·빈터', 'Morgan|sea-born|바다에서 난|ce',
                'Watson|son of Walter|월터의 아들', 'Baker|baker|빵 굽는 이', 'Anderson|son of Andrew|앤드루의 아들', 'Allen|little rock, handsome|작은 바위·잘생긴|ce',
                'Bell|lives by the bell|종 곁에 사는 이', 'Phillips|son of Philip|필립의 아들', 'Parker|park keeper|사냥터지기', 'Mitchell|who is like God?|누가 하느님 같으랴|he',
                'Davis|son of David|데이비드의 아들', 'Bennett|blessed, from Benedict|복받은(베네딕트)|la', 'Miller|miller|방앗간 주인', 'Campbell|crooked mouth|비뚤어진 입|ce',
                'Simpson|son of Simon|사이먼의 아들', 'Collins|son of Colin|콜린의 아들', 'Griffiths|son of Griffith|그리피스의 아들|ce', 'Shaw|small wood|작은 숲',
                'Price|son of Rhys|리스의 아들|ce', 'Marshall|horse keeper|말 관리인|fr', 'Richardson|son of Richard|리처드의 아들', 'Cook|cook|요리사',
                'Carter|carter|짐수레꾼', 'Gray|grey-haired|회색 머리', 'Bailey|bailiff|집행관|fr', 'Stewart|steward|집사', 'Adams|son of Adam|아담의 아들|he',
                'Murray|from Moray|머리(모레이) 출신|ce', 'Richards|son of Richard|리처드의 아들', 'Ellis|son of Elias|엘리아스의 아들|he', 'Wilkinson|son of little Will|꼬마 윌의 아들',
                'Cox|cock, a young lad|수탉·젊은이', 'Foster|forester|숲지기', 'Powell|son of Hywel|하월의 아들|ce', 'Graham|gravelly homestead|자갈밭 농가',
                'Robertson|son of Robert|로버트의 아들', 'Mason|stoneworker|석공|fr', 'Chapman|merchant|장사꾼', 'Russell|little red one|작고 붉은 이|fr',
                'Palmer|pilgrim|순례자', 'Rogers|son of Roger|로저의 아들', 'Matthews|son of Matthew|매슈의 아들', 'Owen|well-born|좋은 집안에서 난|ce', 'Mills|lives by the mills|방앗간 곁에 사는 이',
                'Lloyd|grey|회색|ce', 'Fisher|fisherman|어부', 'Webb|weaver|베 짜는 이', 'Thomson|son of Thomas|토머스의 아들', 'Hunt|hunter|사냥꾼', 'Holmes|river island|강 섬|no',
                'Pearson|son of Piers|피어스의 아들', 'Gibson|son of Gilbert|길버트의 아들', 'Harvey|worthy of battle|싸움에 걸맞은|ce',
                'Barnes|lives by the barns|헛간 곁에 사는 이', 'Knight|knight|기사', 'Butler|wine steward|술 시중드는 이|fr', 'Fox|fox|여우', 'Stevens|son of Steven|스티븐의 아들',
                'Dixon|son of Dick|딕의 아들', 'Ford|lives by the ford|여울 곁에 사는 이', 'Hunter|hunter|사냥꾼', 'Reynolds|son of Reynold|레이널드의 아들',
                'Grant|tall, great|큰|fr', 'Hamilton|bare hill|민둥 언덕', 'Wells|lives by the springs|샘가에 사는 이', 'Lane|lives by the lane|골목에 사는 이',
                'Andrews|son of Andrew|앤드루의 아들', 'Elliott|son of Elias|엘리아스의 아들|he', 'Fletcher|arrow maker|화살 만드는 이|fr', 'Lawrence|from Laurentum|라우렌툼 출신|la',
                'Jenkins|son of little John|꼬마 존의 아들', 'Reid|red-haired|붉은 머리', 'Spencer|steward, dispenser|곳간지기|fr', 'Gardner|gardener|정원사',
                'Barker|tanner|무두장이', 'Chambers|chamberlain|시종|fr', 'Pearce|son of Piers|피어스의 아들', 'Hart|stag|수사슴', 'Day|dairy worker|낙농 일꾼',
                'MacDonald|son of Donald|도널드의 아들|ce', 'Mackenzie|son of Coinneach|케네스의 아들|ce',
            ].map(gbNowRow),
        },
    };
    // Names of well-known people, given + family, so a list doesn't hand them out (and the stock "John Smith").
    const GB_NOW_NOT = new Set(['John Smith', 'Will Smith', 'Sam Smith', 'Matt Smith', 'Delia Smith', 'Adam Smith', 'Maggie Smith', 'Paul Smith', 'Robert Smith', 'Zadie Smith',
        'Tom Jones', 'David Jones', 'Vinnie Jones', 'Grace Jones', 'Bridget Jones', 'Indiana Jones', 'Aled Jones', 'Ruth Jones', 'Davy Jones',
        'Robbie Williams', 'Serena Williams', 'Rowan Williams', 'Kenneth Williams', 'Shirley Williams', 'Michelle Williams', 'Gordon Brown', 'James Brown',
        'Derren Brown', 'Charlie Brown', 'Chris Brown', 'Elizabeth Taylor', 'Roger Taylor', 'James Taylor', 'Phil Taylor', 'Graham Taylor', 'Ray Davies',
        'Laura Davies', 'Harold Wilson', 'Brian Wilson', 'Jacqueline Wilson', 'Chris Evans', 'Lee Evans', 'Dylan Thomas', 'Samuel Johnson', 'Amy Johnson',
        'Ben Johnson', 'Michael Johnson', 'Julia Roberts', 'Alice Walker', 'Ian Wright', 'Billy Wright', 'Anne Robinson', 'Tony Robinson', 'Emma Thompson',
        'Daley Thompson', 'Robson Green', 'Philip Green', 'Leona Lewis', 'Damian Lewis', 'Carl Lewis', 'Jonathan Edwards', 'Huw Edwards', 'Gareth Edwards',
        'Ted Hughes', 'Emlyn Hughes', 'Mark Hughes', 'Richard Harris', 'Rolf Harris', 'Jerry Hall', 'Stuart Hall', 'Victoria Wood', 'Ronnie Wood',
        'Michael Jackson', 'Peter Jackson', 'Glenda Jackson', 'Alex Turner', 'Sophie Turner', 'Chris Martin', 'George Martin', 'Steve Martin', 'Dean Martin',
        'Emilia Clarke', 'Kenneth Clarke', 'Petula Clark', 'Walter Scott', 'Ridley Scott', 'Robert Scott', 'Henry Cooper', 'Tommy Cooper', 'Alice Cooper',
        'Roger Moore', 'Bobby Moore', 'Patrick Moore', 'Henry Moore', 'Dudley Moore', 'Stephen King', 'Will Young', 'Neil Young', 'Paul Young',
        'Christopher Lee', 'Laurie Lee', 'Harper Lee', 'Piers Morgan', 'Emma Watson', 'James Watson', 'Tom Baker', 'Danny Baker', 'Gillian Anderson',
        'Charlie Parker', 'Peter Parker', 'David Mitchell', 'Alan Bennett', 'Sienna Miller', 'Naomi Campbell', 'Alastair Campbell', 'Sol Campbell',
        'Phil Collins', 'Joan Collins', 'Michael Collins', 'James Cook', 'Peter Cook', 'Thomas Cook', 'Howard Carter', 'Rod Stewart', 'Patrick Stewart',
        'Jackie Stewart', 'Douglas Adams', 'Tony Adams', 'Andy Murray', 'Jamie Murray', 'Ruth Ellis', 'Norman Foster', 'Michael Owen', 'Clive Owen',
        'Wilfred Owen', 'Sherlock Holmes', 'Kelly Holmes', 'Tom Ford', 'Harrison Ford', 'Henry Ford', 'Samantha Fox', 'Lewis Hamilton', 'Tom Hardy',
        'Lily Allen', 'Clive Lloyd', 'Carrie Fisher', 'Robert Palmer', 'Arnold Palmer', 'Jodie Foster', 'Andy Bell', 'Graham Hill', 'Damon Hill', 'Harry Kane',
        'Oliver Reed', 'Stanley Matthews', 'Florence Welch', 'Joseph Fiennes', 'Hugh Grant', 'Elizabeth Bennett', 'Emma Bunton', 'Jack Wilshere', 'John Hughes', 'Jacqueline Smith', 'William Turner', 'John Lewis', 'Paul Walker',
        'Alan Walker', 'David Gray', 'Jack Johnson', 'Luke Evans', 'Amy Adams', 'Ryan Adams', 'Emily Watson', 'Mark Wright', 'James Hunt', 'Helen Hunt', 'Ethan Hunt',
        'Holly Hunter', 'Rachel Hunter', 'Ian Hunter'].map(s => s.toLowerCase()));
    // ---------- v0.2.98: Norse "Today" — real Scandinavian names (Norway, Sweden and Denmark mixed) ----------
    // Given names: SSB top 50 for Norway 2025, Skatteverket top lists for Sweden 2024–2025, DST top 50 for Denmark 2024
    // (recent foreign names such as Liam and Luna left out), plus grown-ups' names. Family names: SSB top 100 for Norway,
    // the most common family names in Sweden and Denmark (-son / -sen names and nature names like Lindberg, Berg, Møller).
    // Rows are 'name|English meaning|Korean meaning|lands|origin': lands n Norway, s Sweden, d Denmark; one person is from one
    // land (given and family name both). Origin left out = sc, Scandinavian — shown without brackets.
    const scNowRow = s => { const [t, en, ko, lands, from = 'sc'] = s.split('|'); return { t, en, ko, lands, from }; };
    const SC_LANDS = ['n', 's', 'd'];
    const SCANDI_NOW = {
        sc: {
            m: [
                'Noah|rest, comfort|쉼·위로|nsd|he', 'Jakob|he who holds the heel|발꿈치를 잡은 이|nsd|he', 'Lucas|from Lucania|루카니아 출신|nsd|gr',
                'Emil|eager, rival|열심인 이·겨루는 이|nsd|la', 'Oskar|friend of deer|사슴의 벗|ns|ce', 'Oscar|friend of deer|사슴의 벗|d|ce',
                'William|resolute protector|굳센 수호자|nsd|ge', 'Elias|my God is the Lord|나의 하느님은 주님|nsd|he', 'Isak|he will laugh|그가 웃으리라|ns|he',
                'Oliver|olive tree|올리브나무|nsd|la', 'Ludvig|famous in battle|싸움에서 이름난|ns|ge', 'Theodor|gift of God|하느님의 선물|nd|gr',
                'Kasper|keeper of treasure|보물지기|nd|pe', 'Filip|lover of horses|말을 사랑하는 이|ns|gr', 'Johannes|God is gracious|하느님은 자비로우시다|n|he',
                'Olav|heir of the forefathers|조상의 상속자|n', 'Aksel|father of peace|평화의 아버지|nd|he', 'Axel|father of peace|평화의 아버지|s|he',
                'Theo|gift of God, from Theodor|하느님의 선물(테오도르)|nsd|gr', 'Ulrik|rich ruler|부유한 통치자|nd|ge', 'Tobias|God is good|하느님은 선하시다|nd|he',
                'Henrik|ruler of the home|집안의 주인|nsd|ge', 'Magnus|great|큰|nsd|la', 'Birk|birch|자작나무|nd', 'Gustav|staff of the Goths|고트족의 지팡이|ns',
                'Herman|army man|군대의 사람|n|ge', 'Alfred|elf counsel|요정의 지혜|nsd|en', 'Mathias|gift of God|하느님의 선물|nd|he', 'Håkon|high son|높은 아들|n',
                'Håkan|high son|높은 아들|s', 'Leo|lion|사자|nsd|la', 'Adam|man, of the earth|사람·흙에서 난|nsd|he',
                'Jens|God is gracious, from Johannes|하느님은 자비로우시다(요하네스)|nd|he', 'Odin|fury, inspiration|격정·영감|n', 'Vetle|winter traveller|겨울 나그네|n',
                'Sverre|wild, swinging|거칠게 휘두르는 이|n', 'Iver|yew-bow warrior|주목 활 전사|n', 'Mikkel|who is like God|누가 하느님과 같으랴|nd|he',
                'Mikael|who is like God|누가 하느님과 같으랴|s|he', 'Viktor|winner|이긴 이|ns|la', 'Victor|winner|이긴 이|d|la',
                'Sander|defender of men, from Alexander|사람들을 지키는 이(알렉산데르)|n|gr', 'Johan|God is gracious|하느님은 자비로우시다|nsd|he',
                'Edvin|rich friend|부유한 벗|ns|en', 'Felix|lucky|운이 좋은|nsd|la', 'Even|island wind, from Eyvind|섬바람(에위빈)|n', 'Brage|chief, foremost|으뜸|n',
                'Sigurd|victory guardian|승리의 수호자|nd', 'Benjamin|son of the right hand|오른손의 아들|nsd|he', 'Hugo|mind, spirit|마음·정신|sd|ge',
                'Nils|victory of the people, from Nicholas|백성의 승리(니콜라스)|ns|gr', 'Niels|victory of the people, from Nicholas|백성의 승리(니콜라스)|d|gr',
                'August|venerable|존엄한|sd|la', 'Otto|wealth|재산|sd|ge', 'Frans|free, Frankish|자유로운·프랑크 사람|s|la',
                'Ted|gift of God, from Theodor|하느님의 선물(테오도르)|s|gr', 'Leon|lion|사자|s|gr', 'Olle|heir of the forefathers, from Olof|조상의 상속자(올로프)|s',
                'Björn|bear|곰|s', 'Bjørn|bear|곰|nd', 'Tage|one who receives|받는 이|s', 'Arvid|eagle tree|독수리 나무|s', 'Sixten|victory stone|승리의 돌|s',
                'Sigge|victory, from Sigurd|승리(시구르드)|s', 'Alvin|elf friend|요정의 벗|s|en', 'Albin|white|흰|s|la', 'Carl|free man|자유인|d|ge',
                'Karl|free man|자유인|ns|ge', 'Valdemar|famous ruler|이름난 통치자|d|sl', 'Holger|island spear|섬의 창|d', 'Ebbe|wild boar|멧돼지|sd',
                'Asger|god spear|신의 창|d', 'Storm|storm|폭풍|d', 'Viggo|battle|싸움|sd', 'Alexander|defender of men|사람들을 지키는 이|nsd|gr',
                'Anton|Roman family name, Antonius|로마 가문 이름(안토니우스)|nsd|la', 'Albert|noble and bright|고귀하고 빛나는|d|ge',
                'Frederik|peaceful ruler|평화로운 통치자|d|ge', 'Fredrik|peaceful ruler|평화로운 통치자|ns|ge', 'Vilhelm|resolute protector|굳센 수호자|sd|ge',
                'Marius|Roman family name, Marius|로마 가문 이름(마리우스)|nd|la', 'Erik|ever ruler|영원한 통치자|nsd', 'Pelle|rock, from Per|바위(페르)|sd|gr',
                'Kalle|free man, from Karl|자유인(칼)|sd|ge', 'Walter|army ruler|군대를 다스리는 이|d|ge', 'Valter|army ruler|군대를 다스리는 이|s|ge',
                'Ole|heir of the forefathers|조상의 상속자|nd', 'Per|rock|바위|ns|gr', 'Peter|rock|바위|d|gr', 'Jan|God is gracious|하느님은 자비로우시다|nsd|he',
                'Lars|from Laurentum|라우렌툼 출신|nsd|la', 'Anders|manly|사내다운|nsd|gr', 'Kjell|cauldron, helmet|솥·투구|ns', 'Tor|thunder|천둥|ns',
                'Arne|eagle|독수리|nsd', 'Trond|thriving, growing|무성한|n', 'Odd|point of a weapon|칼끝|n', 'Øyvind|island wind|섬바람|n', 'Espen|god bear|신의 곰|n',
                'Leif|heir|상속자|ns', 'Lennart|brave as a lion|사자처럼 용감한|s|ge', 'Sven|young man|젊은이|s', 'Svend|young man|젊은이|d', 'Svein|young man|젊은이|n',
                'Jørgen|farmer, from George|농부(게오르그)|nd|gr', 'Göran|farmer, from George|농부(게오르그)|s|gr',
                'Henning|ruler of the home, from Henrik|집안의 주인(헨리크)|d|ge', 'Flemming|man from Flanders|플랑드르 사람|d|ge', 'Finn|Finn, wanderer|핀족 사람·나그네|nd',
                'Torben|bear of Thor|토르의 곰|d', 'Torbjørn|bear of Thor|토르의 곰|n', 'Steen|stone|돌|d', 'Einar|lone warrior|홀로 싸우는 전사|n',
                'Gunnar|bold warrior|대담한 전사|ns', 'Bengt|blessed, from Benedict|복받은(베네딕트)|s|la', 'Mats|gift of God, from Matthias|하느님의 선물(마티아스)|s|he',
                'Mads|gift of God, from Matthias|하느님의 선물(마티아스)|d|he', 'Ulf|wolf|늑대|s', 'Bo|dweller|사는 이|sd', 'Stig|wanderer|길손|sd', 'Knut|knot|매듭|ns',
                'Rune|secret lore|비밀의 글|nsd', 'Terje|spear of Thor|토르의 창|n', 'Geir|spear|창|n', 'Søren|stern, from Severinus|엄한(세베리누스)|d|la',
                'Rasmus|beloved, from Erasmus|사랑받는(에라스뮈스)|sd|gr', 'Morten|of Mars, from Martin|마르스의(마르틴)|nd|la', 'Jesper|keeper of treasure|보물지기|sd|pe',
                'Niklas|victory of the people|백성의 승리|s|gr', 'Poul|small|작은|d|la', 'Bent|blessed|복받은|d|la', 'Thomas|twin|쌍둥이|nd|ar', 'Tomas|twin|쌍둥이|s|ar',
                'Michael|who is like God|누가 하느님과 같으랴|d|he', 'Martin|of Mars|마르스의|nsd|la', 'Jonas|dove|비둘기|nsd|he', 'Daniel|God is my judge|하느님은 나의 심판관|nsd|he',
                'Andreas|manly|사내다운|nsd|gr', 'Kristian|follower of Christ|그리스도를 따르는 이|ns|gr', 'Christian|follower of Christ|그리스도를 따르는 이|d|gr',
                'Kristoffer|bearer of Christ|그리스도를 지닌 이|n|gr', 'Christoffer|bearer of Christ|그리스도를 지닌 이|sd|gr', 'Stefan|crown|왕관|s|gr', 'Steffen|crown|왕관|nd|gr',
                'Hans|God is gracious, from Johannes|하느님은 자비로우시다(요하네스)|nd|he', 'Erling|descendant of a jarl|귀족의 후손|n', 'Halvard|rock guardian|바위의 수호자|n',
                'Sindre|sparkling|반짝이는|n', 'Truls|arrow of Thor|토르의 화살|ns',
            ].map(scNowRow),
            f: [
                'Emma|whole, universal|온전한|nsd|ge', 'Olivia|olive tree|올리브나무|nsd|la', 'Nora|light, from Eleonora|빛(엘레오노라)|nsd|gr', 'Sofie|wisdom|지혜|nd|gr',
                'Sofia|wisdom|지혜|nsd|gr', 'Leah|weary|지친 이|n|he', 'Ella|all, entirely|모두·온전한|nsd|ge', 'Frida|peace|평화|nsd', 'Ellinor|light, from Eleanor|빛(엘리너)|ns|gr',
                'Astrid|god-beautiful|신처럼 아름다운|nsd', 'Alma|nourishing|길러 주는|nsd|la', 'Hedda|battle, from Hedvig|싸움(헤드비그)|ns|ge', 'Selma|helmet of God|신의 투구|ns|ge',
                'Maja|from Maria|마리아에서|nsd|he', 'Ingrid|Ing is beautiful|잉 신처럼 아름다운|nsd', 'Aurora|dawn|새벽|n|la', 'Emilie|eager, rival|열심인 이|nd|la',
                'Hedvig|battle of strife|다툼의 싸움|ns|ge', 'Iben|my God is an oath, from Isabel|하느님은 나의 맹세(이사벨)|nd|he', 'Ada|noble|고귀한|n|ge',
                'Mathilde|mighty in battle|싸움에 강한|nd|ge', 'Josefine|God will add|하느님이 더하시리라|nd|he', 'Jenny|God is gracious, from Johanna|하느님은 자비로우시다(요한나)|ns|he',
                'Eva|living|살아 있는|nsd|he', 'Anna|grace|은총|nsd|he', 'Sara|princess|공주|nsd|he', 'Amalie|work|일|nd|ge', 'Solveig|strength of the sun|해의 힘|n',
                'Solvej|strength of the sun|해의 힘|d', 'Linnea|twinflower|린네풀(꽃)|ns|la', 'Hanna|grace|은총|ns|he', 'Tuva|beauty of Thor|토르의 아름다움|ns',
                'Vilde|wished for|바라던 이|n', 'Sonja|wisdom, from Sofia|지혜(소피야)|n|gr', 'Saga|story, saga|이야기|nsd', 'Ida|work|일|nsd|ge', 'Live|life|삶|n',
                'Sigrid|beautiful victory|아름다운 승리|nsd', 'Signe|new victory|새 승리|nsd', 'Eira|mercy|자비|n', 'Marie|from Maria|마리아에서|nd|he', 'Ylva|she-wolf|암늑대|ns',
                'Johanne|God is gracious|하느님은 자비로우시다|nd|he', 'Agnes|pure|정결한|nsd|gr', 'Alice|noble kind|고귀한 품성|s|ge',
                'Elsa|my God is an oath, from Elisabeth|하느님은 나의 맹세(엘리사베트)|sd|he', 'Vera|faith|믿음|sd|sl', 'Freja|lady|귀부인|sd', 'Stella|star|별|s|la',
                'Alva|elf|요정|s', 'Iris|rainbow|무지개|sd|gr', 'Ebba|wild boar|멧돼지|s|ge', 'Lykke|luck, happiness|행운·행복|sd', 'Wilma|resolute protector|굳센 수호자|s|ge',
                'Vilma|resolute protector|굳센 수호자|d|ge', 'Karla|free woman|자유로운 여인|d|ge', 'Clara|bright|밝은|d|la', 'Klara|bright|밝은|s|la',
                'Asta|god-beautiful, from Astrid|신처럼 아름다운(아스트리드)|d', 'Alberte|noble and bright|고귀하고 빛나는|d|ge', 'Esther|star|별|d|pe',
                'Ellen|light, from Helena|빛(헬레나)|sd|gr', 'Isabella|my God is an oath|하느님은 나의 맹세|d|he', 'Leonora|light, from Eleonora|빛(엘레오노라)|d|gr',
                'Lærke|lark|종다리|d', 'Laura|laurel|월계수|d|la', 'Mille|eager, from Emilie|열심인 이(에밀리에)|d|la', 'Liva|life|삶|d', 'Liv|life|삶|nsd',
                'Merle|blackbird|검은지빠귀|d|fr', 'Molly|from Mary|마리아에서|sd|en', 'Kaja|pure, from Katarina|정결한(카타리나)|nd|gr', 'Gry|dawn|새벽|nd', 'Søs|sister|누이|d',
                'Elin|light, from Helena|빛(헬레나)|s|gr', 'Anne|grace|은총|nd|he', 'Kari|pure, from Katarina|정결한(카타리나)|n|gr', 'Hilde|battle|싸움|n|ge',
                'Berit|the exalted one, from Birgitta|높은 이(비르기타)|n|ce', 'Randi|shield-beautiful|방패처럼 아름다운|n', 'Gro|to grow|자라다|n',
                'Marit|pearl, from Margareta|진주(마르가레타)|n|gr', 'Kirsten|follower of Christ|그리스도를 따르는 이|d|gr', 'Mette|pearl, from Margrethe|진주(마르그레테)|nd|gr',
                'Hanne|grace, from Johanne|은총(요한네)|nd|he', 'Susanne|lily|백합|d|he', 'Pia|pious|경건한|d|la', 'Birgitte|the exalted one|높은 이|d|ce',
                'Lene|light, from Helene|빛(헬레네)|d|gr', 'Kristina|follower of Christ|그리스도를 따르는 이|s|gr', 'Birgitta|the exalted one|높은 이|s|ce', 'Margareta|pearl|진주|s|gr',
                'Karin|pure, from Katarina|정결한(카타리나)|s|gr', 'Elisabeth|my God is an oath|하느님은 나의 맹세|nsd|he', 'Ulla|rich ruler, from Ulrika|부유한 통치자(울리카)|sd|ge',
                'Gunilla|battle|싸움|s', 'Lena|light, from Helena|빛(헬레나)|s|gr', 'Annika|grace, from Anna|은총(안나)|s|he', 'Åsa|god|신|s',
                'Malin|from Magdalena|막달라 여인(마그달레나)|s|he', 'Ulrika|rich ruler|부유한 통치자|s|ge', 'Camilla|helper at the rites|제사를 돕는 이|nsd|la',
                'Maria|from Miriam|미리암에서|nsd|he', 'Kerstin|follower of Christ|그리스도를 따르는 이|s|gr', 'Inger|of the god Ing|잉 신의|nsd',
                'Britt|the exalted one, from Birgitta|높은 이(비르기타)|ns|ce', 'Ragnhild|battle of the gods|신들의 싸움|n', 'Turid|beauty of Thor|토르의 아름다움|n',
                'Siri|beautiful victory, from Sigrid|아름다운 승리(시그리드)|n', 'Silje|from Cecilia|체칠리아에서|n|la', 'Ingeborg|protection of Ing|잉 신의 보호|nd',
                'Tove|beauty of Thor|토르의 아름다움|nd', 'Helle|holy|거룩한|d', 'Lotte|free woman, from Charlotte|자유로운 여인(샤를로테)|d|ge',
                'Rikke|ruler, from Frederikke|통치자(프레데리케)|d|ge', 'Trine|pure, from Katrine|정결한(카트리네)|d|gr', 'Katrine|pure|정결한|nd|gr',
            ].map(scNowRow),
            family: [
                // Norway
                'Haugen|the hill|언덕|n', 'Hagen|the enclosed pasture|울타리 친 목초지|n', 'Johannessen|son of Johannes|요하네스의 아들|n', 'Andreassen|son of Andreas|안드레아스의 아들|n',
                'Halvorsen|son of Halvor|할보르의 아들|n', 'Gundersen|son of Gunder|군데르의 아들|n', 'Moen|the plain|들판|n', 'Solberg|sunny hill|해 드는 언덕|n',
                'Martinsen|son of Martin|마르틴의 아들|n', 'Knutsen|son of Knut|크누트의 아들|n', 'Eide|isthmus|지협|n', 'Bakken|the slope|비탈|n', 'Kristoffersen|son of Kristoffer|크리스토페르의 아들|n',
                'Lie|hillside|산비탈|n', 'Amundsen|son of Amund|아문의 아들|n', 'Lunde|grove|작은 숲|n', 'Nygård|new farm|새 농장|n', 'Solheim|sunny home|해 드는 집|n',
                'Hauge|hill|언덕|n', 'Myhre|bog|늪|n', 'Haugland|hill land|언덕 땅|n', 'Sæther|summer farm|여름 목장|n', 'Næss|headland|곶|n', 'Sandvik|sand bay|모래 만|n',
                'Rønning|clearing|개간지|n', 'Vik|bay|만|n', 'Strøm|stream|물살|n', 'Ødegård|deserted farm|버려진 농장|n', 'Tangen|the spit of land|곶 끝|n', 'Brekke|slope|비탈|n',
                'Tveit|clearing|빈터|n', 'Engen|the meadow|풀밭|n', 'Ruud|clearing|개간지|n', 'Karlsen|son of Karl|칼의 아들|n', 'Johnsen|son of Jon|욘의 아들|n',
                'Pettersen|son of Petter|페테르의 아들|n', 'Nilsen|son of Nils|닐스의 아들|n', 'Fredriksen|son of Fredrik|프레드리크의 아들|n',
                // Norway and Denmark
                'Hansen|son of Hans|한스의 아들|nd', 'Johansen|son of Johan|요한의 아들|nd', 'Olsen|son of Ole|올레의 아들|nd', 'Larsen|son of Lars|라르스의 아들|nd',
                'Andersen|son of Anders|안데르스의 아들|nd', 'Pedersen|son of Peder|페데르의 아들|nd', 'Jensen|son of Jens|옌스의 아들|nd', 'Eriksen|son of Erik|에리크의 아들|nd',
                'Kristiansen|son of Kristian|크리스티안의 아들|nd', 'Jørgensen|son of Jørgen|예르겐의 아들|nd', 'Henriksen|son of Henrik|헨리크의 아들|nd',
                'Sørensen|son of Søren|쇠렌의 아들|nd', 'Iversen|son of Iver|이베르의 아들|nd', 'Svendsen|son of Svend|스벤의 아들|nd', 'Jacobsen|son of Jacob|야코브의 아들|nd',
                'Dahl|valley|골짜기|nd', 'Kristensen|son of Kristen|크리스텐의 아들|nd', 'Christensen|son of Christen|크리스텐의 아들|nd', 'Rasmussen|son of Rasmus|라스무스의 아들|nd',
                'Madsen|son of Mads|마스의 아들|nd', 'Knudsen|son of Knud|크누의 아들|nd', 'Mikkelsen|son of Mikkel|미켈의 아들|nd',
                // Denmark
                'Nielsen|son of Niels|닐스의 아들|d', 'Petersen|son of Peter|페터의 아들|d', 'Thomsen|son of Thomas|토마스의 아들|d', 'Christiansen|son of Christian|크리스티안의 아들|d',
                'Poulsen|son of Poul|포울의 아들|d', 'Møller|miller|방앗간 주인|d', 'Mortensen|son of Morten|모르텐의 아들|d', 'Olesen|son of Ole|올레의 아들|d',
                'Frederiksen|son of Frederik|프레데리크의 아들|d', 'Laursen|son of Laurs|라우르스의 아들|d', 'Schmidt|smith|대장장이|d|de', 'Clausen|son of Claus|클라우스의 아들|d',
                'Simonsen|son of Simon|시몬의 아들|d', 'Andreasen|son of Andreas|안드레아스의 아들|d', 'Jeppesen|son of Jeppe|예페의 아들|d', 'Mogensen|son of Mogens|모엔스의 아들|d',
                'Jespersen|son of Jesper|예스페르의 아들|d', 'Nissen|son of Nis|니스의 아들|d', 'Lauridsen|son of Laurids|라우리스의 아들|d', 'Frandsen|son of Frands|프란스의 아들|d',
                'Østergaard|east farm|동쪽 농장|d', 'Kjær|marsh|습지|d', 'Vestergaard|west farm|서쪽 농장|d', 'Nørgaard|north farm|북쪽 농장|d', 'Skov|forest|숲|d',
                'Søndergaard|south farm|남쪽 농장|d', 'Bertelsen|son of Bertel|베르텔의 아들|d', 'Bruun|brown|갈색|d', 'Lassen|son of Lasse|라세의 아들|d', 'Bach|brook|시내|d|de',
                'Friis|Frisian|프리지아 사람|d', 'Toft|homestead plot|집터|d', 'Krogh|bend, corner|굽이·모퉁이|d', 'Winther|winter|겨울|d', 'Juhl|Yule|율(한겨울 명절)|d',
                'Ravn|raven|큰까마귀|d', 'Dam|pond, dam|못·둑|d', 'Brandt|fire|불|d|de', 'Holst|from Holstein|홀슈타인 사람|d|de',
                // Norway, Sweden and Denmark / two of them
                'Berg|mountain|산|ns', 'Strand|shore|바닷가|ns', 'Lund|grove|작은 숲|nsd', 'Holm|islet|작은 섬|nsd',
                // Sweden
                'Andersson|son of Anders|안데르스의 아들|s', 'Johansson|son of Johan|유한의 아들|s', 'Karlsson|son of Karl|칼의 아들|s', 'Nilsson|son of Nils|닐스의 아들|s',
                'Eriksson|son of Erik|에리크의 아들|s', 'Larsson|son of Lars|라르스의 아들|s', 'Olsson|son of Ola|올라의 아들|s', 'Persson|son of Per|페르의 아들|s',
                'Svensson|son of Sven|스벤의 아들|s', 'Gustafsson|son of Gustaf|구스타브의 아들|s', 'Pettersson|son of Petter|페테르의 아들|s', 'Jonsson|son of Jon|욘의 아들|s',
                'Jansson|son of Jan|얀의 아들|s', 'Hansson|son of Hans|한스의 아들|s', 'Bengtsson|son of Bengt|벵트의 아들|s', 'Lindberg|linden mountain|보리수 산|s',
                'Jakobsson|son of Jakob|야코브의 아들|s', 'Magnusson|son of Magnus|망누스의 아들|s', 'Olofsson|son of Olof|올로프의 아들|s', 'Lindström|linden stream|보리수 시내|s',
                'Lindqvist|linden twig|보리수 잔가지|s', 'Lindgren|linden branch|보리수 가지|s', 'Axelsson|son of Axel|악셀의 아들|s', 'Bergström|mountain stream|산골 시내|s',
                'Lundberg|grove mountain|숲 산|s', 'Lind|linden|보리수|s', 'Lundgren|grove branch|숲 가지|s', 'Mattsson|son of Matts|마츠의 아들|s', 'Berglund|mountain grove|산 숲|s',
                'Sandberg|sand hill|모래 언덕|s', 'Henriksson|son of Henrik|헨리크의 아들|s', 'Forsberg|waterfall mountain|폭포 산|s', 'Sjöberg|lake mountain|호수 산|s',
                'Wallin|from the meadow|풀밭의|s', 'Engström|meadow stream|풀밭 시내|s', 'Eklund|oak grove|떡갈나무 숲|s', 'Danielsson|son of Daniel|다니엘의 아들|s',
                'Lundin|from the grove|숲의|s', 'Björk|birch|자작나무|s', 'Bergman|mountain man|산사람|s', 'Gunnarsson|son of Gunnar|군나르의 아들|s',
                'Wikström|bay stream|만 시내|s', 'Isaksson|son of Isak|이사크의 아들|s', 'Nyström|new stream|새 시내|s', 'Holmberg|islet hill|섬 언덕|s',
                'Söderberg|southern mountain|남쪽 산|s', 'Nyberg|new mountain|새 산|s', 'Blomqvist|flower twig|꽃 잔가지|s', 'Nordström|northern stream|북쪽 시내|s',
                'Björklund|birch grove|자작나무 숲|s', 'Eliasson|son of Elias|엘리아스의 아들|s', 'Ström|stream|물살|s', 'Åberg|river mountain|강 산|s', 'Ekström|oak stream|떡갈나무 시내|s',
                'Hedlund|heath grove|황야 숲|s', 'Sjögren|lake branch|호수 가지|s', 'Falk|falcon|매|s', 'Öberg|island mountain|섬 산|s', 'Blom|flower|꽃|s', 'Ek|oak|떡갈나무|s',
            ].map(scNowRow),
        },
    };
    const SC_NOW_NOT = new Set(['Sven Svensson', 'Anders Andersson', 'Jens Jensen', 'Ola Nordmann', 'Kari Nordmann', 'Ingrid Bergman', 'Ingmar Bergman', 'Astrid Lindgren',
        'Henrik Larsson', 'Henrik Lundqvist', 'Peter Forsberg', 'Carl Larsson', 'Göran Persson', 'Magdalena Andersson', 'Tove Jansson', 'Erna Solberg', 'Mette Frederiksen',
        'Hans Andersen', 'Christian Andersen', 'Lars Larsen', 'Kim Larsen', 'Mads Mikkelsen', 'Viggo Mortensen', 'Christian Eriksen', 'Mikkel Hansen', 'Arne Jacobsen',
        'Anders Rasmussen', 'Lars Rasmussen', 'Poul Rasmussen', 'Magnus Carlsen', 'Magnus Karlsen', 'Martin Ødegaard', 'Martin Ødegård', 'Roald Amundsen', 'Niels Bohr',
        'Benny Andersson', 'Björn Ulvaeus', 'Stefan Löfven', 'Olof Palme', 'Ulf Kristersson', 'Jonas Gardell', 'Zlatan Ibrahimović', 'Thomas Ravelli', 'Anders Celsius',
        'Peter Schmeichel', 'Kasper Schmeichel', 'Michael Laudrup', 'Brian Laudrup', 'Lars Ulrich', 'Jens Stoltenberg', 'Kjell Bondevik', 'Liv Ullmann', 'Marit Bjørgen',
        'Ole Solskjær', 'Erling Haaland', 'Petter Northug', 'Morten Harket', 'Jo Nesbø', 'Thor Heyerdahl', 'Edvard Grieg', 'Henrik Ibsen', 'Edvard Munch', 'Knut Hamsun',
        'Søren Kierkegaard', 'Karen Blixen', 'Helle Schmidt', 'Hans Christensen', 'Anders Holm', 'Lars Olsen', 'Jesper Olsen', 'Morten Olsen', 'Peter Madsen', 'Ole Olsen',
        'Johan Olsson', 'Erik Johansson', 'Scarlett Johansson', 'Anna Lindh', 'Annika Sörenstam', 'Mats Sundin', 'Mats Wilander', 'Stefan Edberg', 'Björn Borg', 'Greta Thunberg',
        'Ingrid Bjørnstad', 'Kristian Eriksen', 'Peter Larsen', 'Jakob Ingebrigtsen', 'Viktor Axelsen', 'Caroline Wozniacki', 'Martin Jørgensen', 'Nils Holgersson', 'Karl Lindberg',
        'Charles Lindbergh', 'Erik Lindberg', 'Andreas Christensen', 'Thomas Christiansen', 'Torben Søndergaard', 'Thomas Bach', 'Johann Bach', 'Jan Holm', 'Ian Holm', 'Katie Holmes', 'Morten Holm', 'Freja Beha'].map(s => s.toLowerCase()));
    // ---------- v0.2.100: Celtic "Today" — real Irish and Welsh names
    // Rows are 'name|English meaning|Korean meaning|lands|origin': lands i Ireland, w Wales; one person is from one land
    // (given and family name both). Origin left out = ce, Irish or Welsh — shown without brackets.
    const ceNowRow = s => { const [t, en, ko, lands, from = 'ce'] = s.split('|'); return { t, en, ko, lands, from }; };
    const CE_LANDS = ['i', 'w'];
    const CELTIC_NOW = {
        ce: {
            m: [
                'Rían|little king|작은 왕|i', 'Cillian|little church|작은 교회|i', 'Oisín|little deer|어린 사슴|i', 'Fionn|fair, bright|희고 밝은|i',
                'Darragh|oak|떡갈나무|i', 'Dara|oak|떡갈나무|i', 'Tadhg|poet|시인|i', 'Conor|lover of hounds|사냥개를 사랑하는 이|i',
                'Seán|God is gracious|하느님은 자비로우시다|i|he', 'Cian|ancient, enduring|오래된·오래가는|i', 'Ciarán|little dark one|작고 검은 이|i',
                'Liam|resolute protector, from William|굳센 수호자(윌리엄)|i|ge', 'Pádraig|nobleman|귀족|i|la', 'Eoin|God is gracious|하느님은 자비로우시다|i|he',
                'Senan|little wise one|작은 현자|i', 'Odhrán|little pale green one|작은 연둣빛 이|i', 'Donnacha|brown warrior|갈색 전사|i',
                'Ruairí|red king|붉은 왕|i', 'Lorcan|little fierce one|작고 사나운 이|i', 'Diarmuid|without envy|시기 없는|i', 'Colm|dove|비둘기|i|la',
                'Niall|champion|투사|i', 'Aodhán|little fire|작은 불|i', 'Fiachra|raven|큰까마귀|i', 'Cathal|strong in battle|싸움에 강한|i',
                'Rónán|little seal|작은 물범|i', 'Declan|full of goodness|선함이 가득한|i', 'Brendan|prince|왕자|i', 'Caoimhín|gentle birth|곱게 태어난|i',
                'Dónal|world ruler|세상의 통치자|i', 'Fergal|man of valour|용맹한 사람|i', 'Éamon|wealthy protector|부유한 수호자|i|en',
                'Shane|God is gracious|하느님은 자비로우시다|i|he', 'Tomás|twin|쌍둥이|i|ar', 'Séamus|held by the heel|발꿈치를 잡은 이|i|he',
                'Mícheál|who is like God|누가 하느님과 같으랴|i|he', 'Cormac|charioteer|전차 모는 이|i', 'Conall|strong wolf|강한 늑대|i',
                'Peadar|rock|바위|i|gr', 'Daithí|swift, nimble|날랜|i', 'Tiernan|little lord|작은 영주|i', 'Ultan|man of Ulster|얼스터 사람|i',
                'Osian|little deer|어린 사슴|w', 'Elis|my God is the Lord, from Elias|나의 하느님은 주님(엘리아스)|w|he', 'Macsen|greatest, from Maximus|가장 큰(막시무스)|w|la',
                'Harri|ruler of the home, from Henry|집안의 주인(헨리)|w|ge', 'Jac|God is gracious, from John|하느님은 자비로우시다(존)|w|he',
                'Dylan|great tide|큰 물결|w', 'Rhys|ardour|열정|w', 'Gethin|dusky, swarthy|가무잡잡한|w', 'Iwan|God is gracious|하느님은 자비로우시다|w|he',
                'Ioan|God is gracious|하느님은 자비로우시다|w|he', 'Ieuan|God is gracious|하느님은 자비로우시다|w|he', 'Tomos|twin|쌍둥이|w|ar',
                'Cai|rejoice, from Gaius|기뻐하는(가이우스)|w|la', 'Llew|lion, light|사자·빛|w', 'Aled|offspring|자손|w', 'Gruffydd|strong lord|강한 군주|w',
                'Dafydd|beloved|사랑받는|w|he', 'Deio|beloved, from Dafydd|사랑받는(다피드)|w|he', 'Huw|heart, mind|마음|w|ge', 'Gareth|gentle|온화한|w',
                'Owain|well-born|좋은 집안에 태어난|w', 'Emyr|ruler|통치자|w|la', 'Geraint|old|늙은|w|gr', 'Bryn|hill|언덕|w',
                'Gwilym|resolute protector, from William|굳센 수호자(윌리엄)|w|ge', 'Rhodri|wheel ruler|바퀴의 통치자|w', 'Hywel|eminent|뛰어난|w',
                'Idris|ardent lord|열정의 군주|w', 'Iestyn|just, from Justin|올바른(유스티누스)|w|la', 'Siôn|God is gracious|하느님은 자비로우시다|w|he',
                'Steffan|crown|왕관|w|gr', 'Ianto|God is gracious|하느님은 자비로우시다|w|he', 'Gwyn|white, blessed|하얀·복받은|w', 'Wyn|white, blessed|하얀·복받은|w',
                'Lewys|famous in battle, from Louis|싸움에서 이름난(루이)|w|ge', 'Ifor|lord|군주|w', 'Emrys|immortal|죽지 않는|w|gr',
            ].map(ceNowRow),
            f: [
                'Éabha|life|생명|i|he', 'Fiadh|wild, deer|야생·사슴|i', 'Saoirse|freedom|자유|i', 'Aoife|beauty, radiance|아름다움·빛남|i',
                'Caoimhe|gentle, beautiful|부드럽고 고운|i', 'Clodagh|after the river Clodagh|클로다 강 이름에서|i', 'Niamh|bright, radiant|밝고 빛나는|i',
                'Róisín|little rose|작은 장미|i|la', 'Siobhán|God is gracious|하느님은 자비로우시다|i|he', 'Sinéad|God is gracious|하느님은 자비로우시다|i|he',
                'Ciara|dark one|검은 머리의 이|i', 'Orla|golden princess|황금 공주|i', 'Aisling|dream, vision|꿈·환상|i', 'Méabh|she who intoxicates|취하게 하는 이|i',
                'Sadhbh|sweet, good|다정한|i', 'Síofra|elf, changeling|요정|i', 'Bláthnaid|little flower|작은 꽃|i', 'Ailbhe|white|하얀|i',
                'Muireann|sea white|바다처럼 흰|i', 'Fionnuala|fair shoulder|흰 어깨|i', 'Nuala|fair shoulder, from Fionnuala|흰 어깨(피누알라)|i',
                'Sorcha|bright|밝은|i', 'Ríona|queenly|여왕다운|i', 'Áine|radiance|광채|i', 'Mairéad|pearl|진주|i|gr', 'Bríd|exalted one|높은 이|i',
                'Laoise|radiant|빛나는|i', 'Caragh|friend, beloved|벗·사랑하는 이|i', 'Clíona|shapely|맵시 있는|i', 'Gráinne|grain|곡식|i', 'Eimear|swift|날랜|i',
                'Mali|Welsh form of Mary|메리의 웨일스식|w|he', 'Mabli|lovable, from Mabel|사랑스러운(메이벨)|w|la', 'Seren|star|별|w', 'Cadi|pure, from Catherine|순결한(캐서린)|w|gr',
                'Catrin|pure|순결한|w|gr', 'Alys|noble, from Alice|고귀한(앨리스)|w|ge', 'Ffion|foxglove|디기탈리스 꽃|w', 'Cerys|love|사랑|w', 'Carys|love|사랑|w',
                'Lowri|laurel, from Laura|월계수(로라)|w|la', 'Nia|radiance|빛남|w', 'Eira|snow|눈|w', 'Elin|light, from Helen|빛(헬렌)|w|gr', 'Elen|light|빛|w|gr',
                'Gwen|white, blessed|하얀·복받은|w', 'Angharad|much loved|많이 사랑받는|w', 'Bethan|God is my oath, from Elizabeth|하느님은 나의 맹세(엘리자베스)|w|he',
                'Rhiannon|great queen|위대한 여왕|w', 'Siân|God is gracious|하느님은 자비로우시다|w|he', 'Sioned|God is gracious|하느님은 자비로우시다|w|he',
                'Tegan|fair, lovely|고운|w', 'Delyth|pretty, neat|예쁜|w', 'Lleucu|light|빛|w', 'Branwen|white raven|흰 까마귀|w', 'Olwen|white footprint|흰 발자국|w',
                'Enfys|rainbow|무지개|w', 'Heulwen|sunshine|햇살|w', 'Efa|life, from Eve|생명(이브)|w|he', 'Awen|muse, inspiration|영감|w', 'Alaw|melody|가락|w',
                'Nest|pure, from Agnes|순결한(아그네스)|w|gr', 'Gwenllian|fair flood|흰 물결|w', 'Manon|queen|여왕|w',
            ].map(ceNowRow),
            family: [
                'Murphy|descendant of the sea warrior|바다 전사의 후손|i', 'Kelly|descendant of the warrior|싸우는 이의 후손|i', 'Byrne|descendant of the raven|큰까마귀의 후손|i',
                "O'Sullivan|descendant of the dark-eyed one|검은 눈의 후손|i", 'Walsh|Welshman|웨일스 사람|i|en', "O'Brien|descendant of Brian|브라이언의 후손|i",
                "O'Connor|descendant of the hound-lover|사냥개를 사랑하는 이의 후손|i", "O'Neill|descendant of the champion|투사의 후손|i", 'McCarthy|son of the loving one|다정한 이의 아들|i',
                'Doyle|dark stranger|검은 이방인|i', 'Lynch|descendant of the mariner|뱃사람의 후손|i', 'Quinn|descendant of the chief|우두머리의 후손|i',
                'McLoughlin|son of the Norseman|노르드 사람의 아들|i', "O'Reilly|descendant of Raghallach|라할라흐의 후손|i", 'Dunne|brown-haired|갈색 머리의|i',
                'Burke|fortified place|성채|i|fr', 'Collins|descendant of the whelp|강아지의 후손|i', "O'Donnell|descendant of the world ruler|세상 통치자의 후손|i",
                'Fitzgerald|son of Gerald|제럴드의 아들|i|fr', 'Maguire|son of the pale one|창백한 이의 아들|i', 'Flynn|descendant of the ruddy one|불그레한 이의 후손|i',
                "O'Mahony|descendant of the bear|곰의 후손|i", 'Kennedy|helmet-headed|투구 쓴 머리|i', 'Daly|descendant of the assembly-goer|모임에 나가는 이의 후손|i',
                'Gallagher|descendant of the foreign helper|이방인 조력자의 후손|i', 'Carroll|descendant of the fierce fighter|사나운 싸움꾼의 후손|i',
                'Duffy|descendant of the dark one|검은 이의 후손|i', 'Keane|descendant of the ancient one|오래된 이의 후손|i', 'Kavanagh|follower of Saint Caoimhín|성 케빈을 따르는 이|i',
                'Farrell|descendant of the man of valour|용맹한 사람의 후손|i', 'Sheehan|descendant of the peaceful one|평화로운 이의 후손|i', 'Whelan|descendant of the wolf|늑대의 후손|i',
                'Connolly|descendant of the hound-fierce one|사냥개처럼 사나운 이의 후손|i', 'Moran|descendant of the great one|큰 이의 후손|i',
                'Donnelly|descendant of the brown warrior|갈색 용사의 후손|i', 'McGrath|son of grace|은총의 아들|i', 'Brady|descendant of the spirited one|씩씩한 이의 후손|i',
                "O'Shea|descendant of the hawk-like one|매 같은 이의 후손|i", "O'Dwyer|descendant of the dark grey one|검회색 이의 후손|i", 'Tierney|descendant of the lord|영주의 후손|i',
                'Hennessy|descendant of Aonghus|앵거스의 후손|i', 'Cullen|holly|호랑가시나무|i', 'Egan|descendant of the little fire|작은 불의 후손|i', 'Keogh|son of the horseman|말 탄 이의 아들|i',
                'Moloney|servant of the church|교회의 종|i', 'Hogan|descendant of the youth|젊은이의 후손|i', "O'Leary|descendant of the calf-keeper|송아지지기의 후손|i",
                'Cassidy|descendant of the curly-haired one|곱슬머리의 후손|i', 'Power|poor|가난한 이|i|fr', 'Lenihan|descendant of the little mantle|작은 망토의 후손|i',
                'Jones|son of John|존의 아들|w', 'Davies|son of David|데이비드의 아들|w', 'Williams|son of William|윌리엄의 아들|w', 'Evans|son of Evan|에반의 아들|w',
                'Thomas|twin|쌍둥이|w|ar', 'Roberts|son of Robert|로버트의 아들|w', 'Hughes|son of Hugh|휴의 아들|w', 'Lewis|son of Llywelyn|흘러웰린의 아들|w',
                'Griffiths|son of Gruffudd|그리피스의 아들|w', 'Edwards|son of Edward|에드워드의 아들|w', 'Owen|well-born|좋은 집안에 태어난|w', 'Jenkins|son of little John|작은 존의 아들|w',
                'Price|son of Rhys|리스의 아들|w', 'Powell|son of Hywel|하웰의 아들|w', 'Parry|son of Harry|해리의 아들|w', 'Pugh|son of Hugh, ap Huw|휴의 아들(아프 휴)|w',
                'Rees|ardour|열정|w', 'Bowen|son of Owen|오언의 아들|w', 'Probert|son of Robert, ap Robert|로버트의 아들(아프 로버트)|w', 'Pritchard|son of Richard|리처드의 아들|w',
                'Prosser|son of Roger|로저의 아들|w', 'Vaughan|small|작은|w', 'Lloyd|grey|회색|w', 'Llewellyn|after Llywelyn|흘러웰린에게서|w', 'Meredith|great lord|위대한 군주|w',
                'Howells|son of Hywel, Howell|하웰의 아들|w', 'Watkins|son of little Walter|작은 월터의 아들|w', 'Bevan|son of Evan|에반의 아들(아프 에반)|w', 'Gwynne|white, blessed|하얀·복받은|w',
                'Rowlands|son of Roland|롤런드의 아들|w', 'Harries|son of Harry|해리의 아들|w', 'Beynon|son of Einion|에이니온의 아들|w', 'Ellis|son of Elisedd|엘리세드의 아들|w',
                'Morgan|sea-born|바다에서 태어난|w', 'Phillips|son of Philip|필립의 아들|w', 'James|son of James|제임스의 아들|w', 'Morris|son of Maurice|모리스의 아들|w',
            ].map(ceNowRow),
        },
    };
    const CE_NOW_NOT = new Set(['Saoirse Ronan', 'Cillian Murphy', 'Liam Neeson', 'Conor McGregor', 'Roy Keane', 'Robbie Keane', 'Niall Horan', 'Ronan Keating', 'Rónán Keating',
        'Brendan Gleeson', 'Pádraig Harrington', 'Padraig Harrington', 'Rory McIlroy', 'Shane Lowry', 'Seamus Heaney', 'Séamus Heaney', 'Sinéad O\'Connor', 'Sinead O\'Connor',
        'Mícheál Martin', 'Micheál Martin', 'Éamon de Valera', 'Michael Collins', 'Seán Kelly', 'Sean Kelly', 'Ciarán Hinds', 'Aisling Bea', 'Niamh Cusack', 'Fionn Whitehead',
        'Seán Lemass', 'Shane MacGowan', 'Dónal Lunny', 'Brendan Behan', 'Declan Rice', 'Declan Donnelly', 'Conor Murray', 'Seán O\'Brien', 'Brian O\'Driscoll', 'Pádraig Pearse',
        'Tom Jones', 'Gareth Bale', 'Gareth Thomas', 'Gareth Edwards', 'Dylan Thomas', 'Aled Jones', 'Ryan Giggs', 'Ioan Gruffudd', 'Rhys Ifans', 'Rhodri Morgan',
        'Cerys Matthews', 'Huw Edwards', 'Shane Williams', 'Siân Phillips', 'Siân Lloyd', 'Owain Glyndŵr', 'Dafydd Iwan', 'Gwyn Thomas', 'Rhys Williams', 'Ieuan Evans',
        'Alun Wyn Jones', 'Iwan Rheon', 'Emrys Jones', 'Harri Jones', 'Elin Jones', 'Bryn Terfel', 'Geraint Thomas', 'Jac Morgan', 'Gruffydd Jones', 'Dafydd Jones'].map(s => s.toLowerCase()));
    // v0.2.100: Irish and Welsh given names that are one name in another form or another land count as one
    // (Seán / Eoin / Iwan / Siôn, Oisín / Osian, Siobhán / Siân, Éabha / Efa).
    const CE_SAME = ['Seán Shane Eoin Iwan Ioan Ieuan Siôn Ianto Jac', 'Oisín Osian', 'Darragh Dara', 'Tomás Tomos', 'Dafydd Deio', 'Gwyn Wyn', 'Liam Gwilym',
        'Siobhán Sinéad Siân Sioned', 'Cerys Carys', 'Elin Elen', 'Cadi Catrin', 'Fionnuala Nuala', 'Éabha Efa', 'Niamh Nia'];
    // ---------- v0.2.102: Ancient Greek "Today" — real Greek names
    // Rows are 'name|English meaning|Korean meaning|origin' in Latin letters, the everyday form (Giorgos, Dimitris,
    // Katerina), no accents. Origin left out = gr, Greek — shown without brackets. Family names give the man's and the
    // woman's form, 'Papadopoulos/Papadopoulou': a woman gets the second one.
    // v0.2.103: -adis turns into -adou for a woman (Georgiadou), like -idis into -idou; it was -adi by mistake.
    const grNowRow = s => { const [t0, en, ko, from = 'gr'] = s.split('|'); const [t, tf] = t0.split('/'); return tf ? { t, tf, en, ko, from } : { t, en, ko, from }; };
    const GREEK_NOW = {
        gr: {
            m: [
                'Giorgos|farmer|농부', 'Giannis|God is gracious|하느님은 자비로우시다|he', 'Kostas|steadfast, from Konstantinos|굳건한(콘스탄티노스)|la', 'Dimitris|of Demeter|데메테르의',
                'Nikos|victory of the people|백성의 승리', 'Panagiotis|all-holy|지극히 거룩한', 'Panos|all-holy, from Panagiotis|지극히 거룩한(파나요티스)',
                'Christos|the anointed one|기름 부음 받은 이', 'Vasilis|royal|왕다운', 'Alexandros|defender of men|사람들을 지키는 이', 'Alexis|defender|지키는 이', 'Thanasis|immortal|죽지 않는',
                'Michalis|who is like God|누가 하느님과 같으랴|he', 'Manolis|God is with us|하느님이 우리와 함께|he', 'Stelios|pillar|기둥',
                'Antonis|priceless, from Antonius|값을 매길 수 없는(안토니우스)|la', 'Pavlos|small|작은|la', 'Petros|rock|바위', 'Andreas|manly|사내다운', 'Stavros|cross|십자가',
                'Charalampos|shining with joy|기쁨으로 빛나는', 'Ilias|my God is the Lord|나의 하느님은 주님|he', 'Tasos|resurrection, from Anastasios|부활(아나스타시오스)',
                'Vangelis|good news|기쁜 소식', 'Thodoris|gift of God|하느님의 선물', 'Sotiris|saviour|구원하는 이', 'Lefteris|free|자유로운', 'Fotis|light|빛',
                'Apostolos|apostle, messenger|사도', 'Angelos|messenger, angel|전령·천사', 'Gerasimos|venerable|존경받는', 'Marios|male, from Marius|사내다운(마리우스)|la',
                'Markos|of Mars, from Marcus|마르스의(마르쿠스)|la', 'Lambros|bright|밝은', 'Prodromos|forerunner|앞서 달리는 이', 'Stratos|army, from Efstratios|군대(에프스트라티오스)',
                'Thomas|twin|쌍둥이|ar', 'Grigoris|watchful|깨어 있는', 'Iasonas|healer|치유하는 이', 'Achilleas|after the hero Achilles|영웅 아킬레우스에게서',
                'Odysseas|after the hero Odysseus|영웅 오디세우스에게서', 'Aris|after Ares, warlike|아레스에게서·싸움에 능한', 'Orestis|of the mountains|산의', 'Periklis|far-famed|멀리까지 이름난',
                'Leonidas|son of the lion|사자의 아들', 'Aristotelis|the best purpose|가장 좋은 목적', 'Sokratis|whole power|온전한 힘', 'Iraklis|glory of Hera|헤라의 영광',
                'Kyriakos|of the Lord|주님의', 'Filippos|lover of horses|말을 사랑하는 이', 'Christoforos|bearing Christ|그리스도를 짊어진 이', 'Stefanos|crown|왕관',
                'Nektarios|nectar|신들의 음료', 'Rafail|God has healed|하느님이 고치셨다|he', 'Gavriil|God is my strength|하느님은 나의 힘|he', 'Dionysis|of Dionysus|디오니소스의',
                'Ektoras|holder, steadfast|붙드는 이', 'Pantelis|all-merciful|모두를 불쌍히 여기는', 'Savvas|old man, elder|어른|ar', 'Paraskevas|preparation, Friday|준비·금요일',
                'Nestoras|homecoming|귀향', 'Alkis|strength|힘', 'Lazaros|God has helped|하느님이 도우셨다|he', 'Zacharias|God remembers|하느님이 기억하신다|he',
                'Iosif|he will add|그가 더하시리라|he', 'Matthaios|gift of God|하느님의 선물|he', 'Loukas|man from Lucania|루카니아 사람|la', 'Kleanthis|glory flower|영광의 꽃',
                'Timotheos|honouring God|하느님을 공경하는', 'Damianos|to tame|길들이는', 'Kosmas|order, world|질서·세상', 'Efthymis|cheerful|마음이 즐거운',
                'Spyros|basket, from Spyridon|바구니(스피리돈)', 'Ioakeim|God will raise|하느님이 일으키시리라|he', 'Platonas|broad|넓은', 'Miltiadis|red earth|붉은 흙',
                'Themistoklis|glory of the law|법의 영광', 'Agisilaos|leader of the people|백성을 이끄는 이', 'Avraam|father of many|많은 이의 아버지|he',
                'Lysandros|freer of men|사람을 풀어 주는 이', 'Ermis|after Hermes|헤르메스에게서', 'Xenofon|foreign voice|낯선 목소리', 'Nikiforos|bringing victory|승리를 가져오는',
                'Theofilos|friend of God|하느님의 벗', 'Chrysanthos|golden flower|금빛 꽃', 'Zisis|may he live|살아라', 'Evgenios|well-born|좋은 집안에 태어난',
                'Kyprianos|from Cyprus|키프로스 사람',
            ].map(grNowRow),
            f: [
                'Maria|beloved, wished-for child|사랑받는·바라던 아이|he', 'Eleni|torch, light|횃불·빛', 'Katerina|pure|순결한', 'Vasiliki|royal|왕다운', 'Sofia|wisdom|지혜',
                'Angeliki|angelic|천사 같은', 'Georgia|farmer|농부', 'Dimitra|of Demeter|데메테르의', 'Konstantina|steadfast|굳건한|la', 'Ioanna|God is gracious|하느님은 자비로우시다|he',
                'Christina|Christian|그리스도인', 'Anastasia|resurrection|부활', 'Panagiota|all-holy|지극히 거룩한', 'Eirini|peace|평화', 'Despoina|lady, mistress|여주인',
                'Evangelia|good news|기쁜 소식', 'Athina|after Athena|아테나에게서', 'Paraskevi|preparation, Friday|준비·금요일', 'Kyriaki|of the Lord, Sunday|주님의·일요일',
                'Foteini|bright|빛나는', 'Chrysa|golden|금빛', 'Alexandra|defender of men|사람들을 지키는 이', 'Nikoleta|victory of the people|백성의 승리', 'Stella|star|별|la',
                'Theodora|gift of God|하느님의 선물', 'Zoi|life|생명', 'Ariadni|most holy|가장 거룩한', 'Pinelopi|after Penelope|페넬로페에게서', 'Danai|after Danae|다나에에게서',
                'Myrto|myrtle|도금양', 'Ourania|heavenly|하늘의', 'Kalliopi|beautiful voice|아름다운 목소리', 'Thaleia|blooming|꽃피는', 'Melina|honey|꿀', 'Marina|of the sea|바다의|la',
                'Elpida|hope|희망', 'Agapi|love|사랑', 'Antonia|priceless, from Antonius|값을 매길 수 없는(안토니우스)|la', 'Stavroula|cross|십자가', 'Argyro|silver|은',
                'Smaragda|emerald|에메랄드', 'Margarita|pearl|진주', 'Varvara|foreign|이방의', 'Evdokia|good will|선한 뜻', 'Afroditi|after Aphrodite|아프로디테에게서',
                'Artemis|after Artemis|아르테미스에게서', 'Dafni|laurel|월계수', 'Ismini|after Ismene|이스메네에게서', 'Antigoni|after Antigone|안티고네에게서', 'Ifigeneia|strong-born|강하게 태어난',
                'Ilektra|amber, shining|호박·빛나는', 'Rodanthi|rose flower|장미꽃', 'Anthi|flower|꽃', 'Ioulia|of Julius|율리우스의|la', 'Lydia|woman from Lydia|리디아 여인',
                'Magdalini|woman of Magdala|막달라 여인|he', 'Evgenia|well-born|좋은 집안에 태어난', 'Polyxeni|very hospitable|손님을 잘 맞는', 'Efthymia|cheerful|마음이 즐거운',
                'Niki|victory|승리', 'Areti|virtue|덕', 'Sotiria|salvation|구원', 'Lambrini|bright|밝은', 'Eleftheria|freedom|자유', 'Xanthi|golden-haired|금발의',
                'Athanasia|immortal|죽지 않는', 'Alexia|defender|지키는 이', 'Natalia|Christmas, birthday|성탄·태어난 날|la', 'Nefeli|cloud|구름', 'Chara|joy|기쁨',
                'Kassiani|after Kassia the hymn writer|성가 작가 카시아에게서', 'Theano|goddess|여신', 'Eftychia|good fortune|행운', 'Chrysoula|golden|금빛', 'Melpomeni|singing|노래하는',
                'Kleio|glory|영광', 'Erato|lovely|사랑스러운', 'Anna|grace|은총|he', 'Olympia|of Olympus|올림포스의', 'Thomais|twin|쌍둥이|ar', 'Persefoni|after Persephone|페르세포네에게서',
                'Kalliroi|beautiful flow|아름다운 흐름', 'Thekla|glory of God|하느님의 영광', 'Sevasti|venerable|존경받는', 'Evanthia|beautiful flower|아름다운 꽃', 'Aspasia|welcome|반가운',
                'Nektaria|nectar|신들의 음료',
            ].map(grNowRow),
            family: [
                'Papadopoulos/Papadopoulou|son of the priest|사제의 아들', 'Papageorgiou/Papageorgiou|son of priest George|게오르기오스 신부의 아들',
                'Oikonomou/Oikonomou|son of the steward|집사의 아들', 'Papadimitriou/Papadimitriou|son of priest Dimitrios|디미트리오스 신부의 아들',
                'Georgiou/Georgiou|son of George|게오르기오스의 아들', 'Papaioannou/Papaioannou|son of priest John|요안니스 신부의 아들', 'Pappas/Pappa|priest|사제',
                'Vasileiou/Vasileiou|son of Vasileios|바실리오스의 아들', 'Nikolaou/Nikolaou|son of Nikolaos|니콜라오스의 아들', 'Karagiannis/Karagianni|dark John|검은 요안니스',
                'Vlachos/Vlachou|Vlach, shepherd|블라크 사람·목동', 'Antoniou/Antoniou|son of Antonios|안토니오스의 아들', 'Makris/Makri|tall|키 큰',
                'Papanikolaou/Papanikolaou|son of priest Nikolaos|니콜라오스 신부의 아들', 'Dimitriou/Dimitriou|son of Dimitrios|디미트리오스의 아들',
                'Ioannidis/Ioannidou|son of Ioannis|요안니스의 아들', 'Georgiadis/Georgiadou|son of George|게오르기오스의 아들', 'Triantafyllou/Triantafyllou|son of the rose|장미의 아들',
                'Papadakis/Papadaki|little priest\'s son|사제의 작은 아들', 'Athanasiou/Athanasiou|son of Athanasios|아타나시오스의 아들',
                'Konstantinidis/Konstantinidou|son of Konstantinos|콘스탄티노스의 아들', 'Ioannou/Ioannou|son of Ioannis|요안니스의 아들', 'Alexiou/Alexiou|son of Alexios|알렉시오스의 아들',
                'Christodoulou/Christodoulou|son of Christ\'s servant|그리스도의 종의 아들', 'Theodorou/Theodorou|son of Theodoros|테오도로스의 아들',
                'Giannopoulos/Giannopoulou|son of Giannis|야니스의 아들', 'Nikolaidis/Nikolaidou|son of Nikolaos|니콜라오스의 아들',
                'Konstantinou/Konstantinou|son of Konstantinos|콘스탄티노스의 아들', 'Michailidis/Michailidou|son of Michail|미하일의 아들',
                'Panagiotopoulos/Panagiotopoulou|son of Panagiotis|파나요티스의 아들', 'Papakonstantinou/Papakonstantinou|son of priest Konstantinos|콘스탄티노스 신부의 아들',
                'Papathanasiou/Papathanasiou|son of priest Athanasios|아타나시오스 신부의 아들', 'Antonopoulos/Antonopoulou|son of Antonis|안토니스의 아들',
                'Dimopoulos/Dimopoulou|son of Dimos|디모스의 아들', 'Anastasiou/Anastasiou|son of Anastasios|아나스타시오스의 아들',
                'Dimitriadis/Dimitriadou|son of Dimitrios|디미트리오스의 아들', 'Vasileiadis/Vasileiadou|son of Vasileios|바실리오스의 아들',
                'Giannakopoulos/Giannakopoulou|son of little Giannis|작은 야니스의 아들', 'Angelopoulos/Angelopoulou|son of Angelos|앙겔로스의 아들',
                'Dimou/Dimou|son of Dimos|디모스의 아들', 'Nikolopoulos/Nikolopoulou|son of Nikolaos|니콜라오스의 아들', 'Mylonas/Mylona|miller|방앗간 주인',
                'Stergiou/Stergiou|son of Stergios|스테르기오스의 아들', 'Apostolou/Apostolou|son of Apostolos|아포스톨로스의 아들', 'Petropoulos/Petropoulou|son of Petros|페트로스의 아들',
                'Lamprou/Lamprou|son of Lambros|람브로스의 아들', 'Christou/Christou|son of Christos|흐리스토스의 아들', 'Panagiotou/Panagiotou|son of Panagiotis|파나요티스의 아들',
                'Anagnostou/Anagnostou|son of the reader|독경사의 아들', 'Samaras/Samara|saddler|안장 만드는 이', 'Raptis/Rapti|tailor|재단사',
                'Athanasopoulos/Athanasopoulou|son of Athanasios|아타나시오스의 아들', 'Alexopoulos/Alexopoulou|son of Alexios|알렉시오스의 아들',
                'Christopoulos/Christopoulou|son of Christos|흐리스토스의 아들', 'Stavropoulos/Stavropoulou|son of Stavros|스타브로스의 아들',
                'Anagnostopoulos/Anagnostopoulou|son of the reader|독경사의 아들', 'Markou/Markou|son of Markos|마르코스의 아들', 'Spanos/Spanou|beardless|수염 없는',
                'Sidiropoulos/Sidiropoulou|son of the ironsmith|대장장이의 아들', 'Antoniadis/Antoniadou|son of Antonios|안토니오스의 아들',
                'Panagopoulos/Panagopoulou|son of Panagis|파나기스의 아들', 'Efthymiou/Efthymiou|son of Efthymios|에프티미오스의 아들', 'Spyropoulos/Spyropoulou|son of Spyros|스피로스의 아들',
                'Theodoropoulos/Theodoropoulou|son of Theodoros|테오도로스의 아들', 'Pavlidis/Pavlidou|son of Pavlos|파블로스의 아들',
                'Athanasiadis/Athanasiadou|son of Athanasios|아타나시오스의 아들', 'Apostolopoulos/Apostolopoulou|son of Apostolos|아포스톨로스의 아들',
                'Petrou/Petrou|son of Petros|페트로스의 아들', 'Michalopoulos/Michalopoulou|son of Michalis|미할리스의 아들', 'Arvanitis/Arvaniti|Arvanite|아르바니테스 사람',
                'Lazaridis/Lazaridou|son of Lazaros|라자로스의 아들', 'Kontos/Kontou|short|키 작은', 'Georgopoulos/Georgopoulou|son of George|게오르기오스의 아들',
                'Panagiotidis/Panagiotidou|son of Panagiotis|파나요티스의 아들', 'Theodoridis/Theodoridou|son of Theodoros|테오도로스의 아들', 'Chatzis/Chatzi|pilgrim|순례자',
                'Anastasiadis/Anastasiadou|son of Anastasios|아나스타시오스의 아들', 'Papavasileiou/Papavasileiou|son of priest Vasileios|바실리오스 신부의 아들',
                'Papazoglou/Papazoglou|son of the priest|사제의 아들', 'Vasilopoulos/Vasilopoulou|son of Vasilis|바실리스의 아들', 'Iliopoulos/Iliopoulou|son of Ilias|일리아스의 아들',
                'Kostopoulos/Kostopoulou|son of Kostas|코스타스의 아들', 'Politis/Politi|from the City, Constantinople|도시(콘스탄티노플) 사람', 'Galanis/Galani|blue-eyed|푸른 눈의',
                'Stavrou/Stavrou|son of Stavros|스타브로스의 아들', 'Paraskevopoulos/Paraskevopoulou|son of Paraskevas|파라스케바스의 아들',
                'Apostolidis/Apostolidou|son of Apostolos|아포스톨로스의 아들', 'Diamantis/Diamanti|diamond|다이아몬드', 'Pantazis/Pantazi|all-living|늘 사는',
                'Andreou/Andreou|son of Andreas|안드레아스의 아들', 'Kritikos/Kritikou|Cretan|크레타 사람', 'Daskalakis/Daskalaki|teacher\'s little son|교사의 작은 아들',
                'Psaras/Psara|fisherman|어부', 'Zervas/Zerva|left-handed|왼손잡이', 'Kalogeropoulos/Kalogeropoulou|son of the monk|수도사의 아들',
                'Moraitis/Moraiti|from the Morea|모레아 사람', 'Katsaros/Katsarou|curly-haired|곱슬머리의', 'Kokkinos/Kokkinou|red|붉은',
                'Mavridis/Mavridou|son of the dark one|검은 이의 아들', 'Tsakalos/Tsakalou|jackal|자칼', 'Manolakis/Manolaki|son of little Manolis|작은 마놀리스의 아들',
                'Lekkas/Lekka|lean, slim|마른', 'Sarris/Sarri|fair-haired|금발의', 'Kyriakidis/Kyriakidou|son of Kyriakos|키리아코스의 아들',
                'Frangos/Frangou|Frank, westerner|프랑크 사람·서양인', 'Doukas/Douka|duke, leader|공작·지도자|la',
            ].map(grNowRow),
        },
    };
    const GR_NOW_NOT = new Set(['Giorgos Papadopoulos', 'Giorgos Papandreou', 'Andreas Papandreou', 'Kyriakos Mitsotakis', 'Alexis Tsipras', 'Antonis Samaras',
        'Giorgos Samaras', 'Kostas Karamanlis', 'Konstantinos Karamanlis', 'Kostas Simitis', 'Maria Callas', 'Maria Kalogeropoulou', 'Nana Mouskouri',
        'Stefanos Tsitsipas', 'Giannis Antetokounmpo', 'Giannis Varoufakis', 'Mikis Theodorakis', 'Melina Mercouri', 'Vangelis Papathanasiou',
        'Nikos Kazantzakis', 'Giorgos Seferis', 'Odysseas Elytis', 'Lefteris Papadopoulos', 'Nikos Anastasiadis', 'Thodoris Angelopoulos',
        'Maria Sakkari', 'Anna Vissi', 'Eleni Foureira', 'Despoina Vandi', 'Ioannis Metaxas', 'Giannis Ritsos', 'Katerina Sakellaropoulou',
        'Prokopis Pavlopoulos', 'Giorgos Dalaras', 'Angelos Charisteas', 'Alexandros Papagos', 'Kostas Mitroglou', 'Nikos Gatsos', 'Eleni Karaindrou',
        'Christos Papadopoulos', 'Dimitris Papadopoulos', 'Giannis Papadopoulos', 'Maria Papadopoulou'].map(n => n.toLowerCase()));
    // A given name and a family name from the same name read like a joke (Giorgos Georgiou, Nikos Nikolaou): kept apart.
    const GR_KIN = ['Giorgos Georgia : georg', 'Giannis Ioanna : ioann giann', 'Kostas Konstantina : konstant kost', 'Dimitris Dimitra : dimitr dimo',
        'Nikos Nikoleta Niki : nikol', 'Panagiotis Panos Panagiota : panag', 'Christos Christina Christoforos : christo', 'Vasilis Vasiliki : vasil',
        'Alexandros Alexis Alexandra Alexia : alex', 'Thanasis Athanasia : athanas', 'Antonis Antonia : anton', 'Michalis : michal michail',
        'Thodoris Theodora : theodor', 'Andreas : andre', 'Stavros Stavroula : stavr', 'Petros : petr', 'Markos : mark', 'Apostolos : apostol',
        'Angelos Angeliki : angel', 'Tasos Anastasia : anastas', 'Ilias : ilio', 'Lazaros : lazar', 'Lambros Lambrini : lampr', 'Efthymis Efthymia : efthym',
        'Paraskevas Paraskevi : paraskev', 'Spyros : spyr', 'Kyriakos Kyriaki : kyriak', 'Manolis : manol', 'Pavlos : pavl'];
    const GR_KIN_STEMS = {};
    for (const g of GR_KIN) { const [names, stems] = g.split(' : '); for (const n of names.split(' ')) GR_KIN_STEMS[n.toLowerCase()] = stems.split(' '); }
    const grKin = (given, fam) => (GR_KIN_STEMS[String(given).toLowerCase()] || []).some(s => String(fam).toLowerCase().includes(s));
    // One family in a list: the man's and the woman's form are one name (Papadopoulos / Papadopoulou).
    const GR_FAM_KEY = {};
    for (const x of GREEK_NOW.gr.family) for (const t of [x.t, x.tf]) if (t) GR_FAM_KEY[t.toLowerCase()] = x.t.toLowerCase();
    const grFamKey = p => { const s = String(p.text || '').toLowerCase(); return 'gr:' + (GR_FAM_KEY[s] || s); };
    // Panagiotis / Panos, Alexandros / Alexis, Chrysa / Chrysoula are one name.
    const GR_SAME = ['Panagiotis Panos', 'Alexandros Alexis', 'Rodanthi Anthi', 'Chrysa Chrysoula'];
    // ---------- v0.2.104: Slavic "Today" — real Polish names ----------
    // Given names from the newborn lists of recent years (Zofia, Zuzanna, Nikodem, Antoni) and grown-ups' names
    // (Agnieszka, Krzysztof), in the full form people write (Katarzyna, not Kasia). Polish letters kept (Łukasz, Wójcik).
    // A family name that is an adjective has a woman's form, written on the same line: Kowalski/Kowalska,
    // Zawadzki/Zawadzka, Konieczny/Konieczna. The others are the same for a woman (Nowak, Wójcik, Mazur, Duda).
    const plNowRow = s => { const [t0, en, ko, from = 'pl'] = s.split('|'); const [t, tf] = t0.split('/'); return tf ? { t, tf, en, ko, from } : { t, en, ko, from }; };
    const POLISH_NOW = {
        pl: {
            m: [
                'Nikodem|victory of the people|백성의 승리|gr', 'Antoni|Roman family name|로마 가문 이름|la', 'Jan|God is gracious|하느님은 자비로우시다|he',
                'Leon|lion|사자|gr', 'Aleksander|defender of men|사람들을 지키는 이|gr', 'Franciszek|Frankish, free|프랑크 사람·자유로운|la',
                'Ignacy|fiery|불 같은|la', 'Stanisław|becoming glorious|영광스러워지는|sl', 'Jakub|held by the heel|발꿈치를 잡은 이|he',
                'Mikołaj|victory of the people|백성의 승리|gr', 'Szymon|he has heard|그가 들으셨다|he', 'Filip|lover of horses|말을 사랑하는 이|gr',
                'Wojciech|joy of the army|군대의 기쁨|sl', 'Tymon|honour|명예|gr', 'Adam|man, earth|사람·흙|he', 'Marcel|little Mars|작은 마르스|la',
                'Kacper|keeper of treasure|보물을 지키는 이|pe', 'Ksawery|new house|새 집|eu', 'Tadeusz|big-hearted|마음이 넓은|ar',
                'Józef|God will add|하느님이 더하시리라|he', 'Henryk|ruler of the home|집안의 주인|ge', 'Wiktor|winner|이긴 이|la',
                'Maksymilian|greatest|가장 큰|la', 'Igor|guarded warrior|지켜 주는 전사|no', 'Oskar|friend of deer|사슴의 벗|ce', 'Bruno|brown|갈색의|ge',
                'Michał|who is like God|누가 하느님과 같으랴|he', 'Kazimierz|one who breaks peace, a warrior name|평화를 깨는 이·전사 이름|sl',
                'Feliks|lucky|운 좋은|la', 'Teodor|gift of God|하느님의 선물|gr', 'Leonard|brave as a lion|사자처럼 용감한|ge',
                'Gustaw|staff of the Goths|고트족의 지팡이|no', 'Natan|he gave|그가 주셨다|he', 'Borys|fighter|싸우는 이|sl', 'Dawid|beloved|사랑받는|he',
                'Mateusz|gift of God|하느님의 선물|he', 'Krzysztof|bearing Christ|그리스도를 짊어진 이|gr', 'Andrzej|manly|사내다운|gr',
                'Tomasz|twin|쌍둥이|ar', 'Paweł|small|작은|la', 'Piotr|rock|바위|gr', 'Marcin|of Mars|마르스의|la', 'Łukasz|man from Lucania|루카니아 사람|la',
                'Grzegorz|watchful|깨어 있는|gr', 'Marek|of Mars, from Marcus|마르스의(마르쿠스)|la', 'Kamil|helper at the rites|제사를 돕는 이|la',
                'Rafał|God has healed|하느님이 고치셨다|he', 'Robert|bright fame|빛나는 명성|ge', 'Dariusz|holding firm to good|좋은 것을 굳게 지키는 이|pe',
                'Mariusz|manly, from Marius|사내다운(마리우스)|la', 'Sebastian|venerable|존경받는|gr', 'Daniel|God is my judge|하느님은 나의 심판관|he',
                'Damian|to tame|길들이는|gr', 'Patryk|nobleman|귀족|la', 'Bartosz|son of Talmai, from Bartholomew|탈마이의 아들(바르톨로메오)|ar',
                'Bartłomiej|son of Talmai|탈마이의 아들|ar', 'Ryszard|strong ruler|강한 통치자|ge', 'Zbigniew|one who drives away anger|노여움을 쫓는 이|sl',
                'Jerzy|farmer|농부|gr', 'Janusz|God is gracious, from Jan|하느님은 자비로우시다(얀)|he', 'Ireneusz|peaceful|평화로운|gr',
                'Zdzisław|one who makes glory|영광을 이루는 이|sl', 'Władysław|ruler of glory|영광으로 다스리는 이|sl', 'Mirosław|peace and glory|평화와 영광|sl',
                'Bogdan|given by God|하느님이 주신|sl', 'Bogusław|glory of God|하느님의 영광|sl', 'Jarosław|fierce glory|거센 영광|sl',
                'Radosław|glad of glory|영광을 기뻐하는|sl', 'Przemysław|wise glory|지혜로운 영광|sl', 'Sławomir|glory and peace|영광과 평화|sl',
                'Lech|after the forefather Lech|조상 레흐에게서|sl', 'Mieczysław|glory of the sword|칼의 영광|sl', 'Czesław|honour and glory|명예와 영광|sl',
                'Wiesław|more glory|더 큰 영광|sl', 'Waldemar|famous ruler|이름난 통치자|ge', 'Leszek|after an old prince|옛 공후 이름에서|sl',
                'Zenon|of Zeus|제우스의|gr', 'Edward|guardian of wealth|재산의 수호자|en', 'Arkadiusz|from Arcadia|아르카디아 사람|gr',
                'Hubert|bright mind|빛나는 마음|ge', 'Dominik|of the Lord|주님의|la', 'Konrad|bold counsel|대담한 조언|ge', 'Karol|free man|자유로운 사람|ge',
                'Emil|eager|애쓰는 이|la', 'Julian|of the Julii|율리우스 가문의|la', 'Fabian|bean grower|콩을 기르는 이|la', 'Ludwik|famous in battle|싸움에서 이름난|ge',
                'Albert|noble and bright|고귀하고 빛나는|ge', 'Kornel|horn|뿔|la', 'Cyprian|from Cyprus|키프로스 사람|gr',
                'Gabriel|God is my strength|하느님은 나의 힘|he', 'Maciej|gift of God|하느님의 선물|he', 'Wincenty|conquering|이기는|la',
                'Seweryn|stern|엄한|la', 'Miłosz|kind, dear|다정한·사랑스러운|sl', 'Hugo|mind, spirit|마음·정신|ge', 'Stefan|crown|왕관|gr',
                'Szczepan|crown, Polish form of Stephen|왕관(스테파노)|gr', 'Roman|Roman|로마 사람|la', 'Edmund|wealthy protector|부유한 보호자|en',
                'Tymoteusz|honouring God|하느님을 공경하는|gr', 'Leopold|bold people|용감한 백성|ge',
            ].map(plNowRow),
            f: [
                'Zofia|wisdom|지혜|gr', 'Zuzanna|lily|백합|he', 'Maja|after the goddess Maia|여신 마이아에게서|la', 'Laura|laurel|월계수|la',
                'Hanna|grace|은총|he', 'Julia|of the Julii|율리우스 가문의|la', 'Oliwia|olive tree|올리브나무|la', 'Pola|small, from Paula|작은(파울라)|la',
                'Alicja|noble kind|고귀한 모습|ge', 'Amelia|work, effort|일·애씀|ge', 'Lena|torch, from Helena|횃불(헬레나)|gr', 'Helena|torch, light|횃불·빛|gr',
                'Antonina|Roman family name|로마 가문 이름|la', 'Maria|beloved, wished-for child|사랑받는·바라던 아이|he', 'Liliana|lily|백합|la',
                'Nadia|hope|희망|sl', 'Iga|battle, from Jadwiga|싸움(야드비가)|ge', 'Rozalia|rose|장미|la', 'Michalina|who is like God|누가 하느님과 같으랴|he',
                'Łucja|light|빛|la', 'Wiktoria|victory|승리|la', 'Natalia|born at Christmas|성탄에 태어난|la', 'Gabriela|God is my strength|하느님은 나의 힘|he',
                'Jagoda|berry|산딸기 같은 열매', 'Kalina|viburnum|백당나무', 'Emilia|eager|애쓰는 이|la', 'Marianna|Mary and Anna|마리아와 안나|he',
                'Anna|grace|은총|he', 'Katarzyna|pure|순결한|gr', 'Małgorzata|pearl|진주|gr', 'Agnieszka|pure, holy|순결한·거룩한|gr',
                'Barbara|foreign woman|낯선 여인|gr', 'Ewa|life|생명|he', 'Krystyna|Christian|그리스도인|gr', 'Elżbieta|God is my oath|하느님은 나의 맹세|he',
                'Joanna|God is gracious|하느님은 자비로우시다|he', 'Magdalena|from Magdala|막달라 사람|he', 'Monika|adviser|조언하는 이|la',
                'Dorota|gift of God|하느님의 선물|gr', 'Beata|blessed|복 받은|la', 'Jolanta|violet flower|제비꽃|gr', 'Irena|peace|평화|gr',
                'Teresa|harvester|거두는 이|gr', 'Urszula|little bear|작은 곰|la', 'Renata|born again|다시 태어난|la', 'Aleksandra|defender of men|사람들을 지키는 이|gr',
                'Karolina|free woman|자유로운 여인|ge', 'Kinga|brave in war, from Kunigunde|싸움에 용감한(쿠니군데)|ge', 'Paulina|small|작은|la',
                'Weronika|bringing victory|승리를 가져오는|gr', 'Sylwia|of the forest|숲의|la', 'Justyna|just|올바른|la', 'Patrycja|noblewoman|귀족 여인|la',
                'Edyta|rich in war|싸움에서 넉넉한|en', 'Izabela|God is my oath|하느님은 나의 맹세|he', 'Kamila|helper at the rites|제사를 돕는 이|la',
                'Marta|lady|여주인|ar', 'Wanda|after the legendary princess Wanda|전설 속 공주 반다에게서|sl', 'Bożena|divine|하느님의|sl',
                'Mirosława|peace and glory|평화와 영광|sl', 'Bogumiła|dear to God|하느님께 사랑받는|sl', 'Dobromiła|good and dear|착하고 사랑스러운|sl',
                'Ludmiła|dear to the people|백성에게 사랑받는|sl', 'Stanisława|becoming glorious|영광스러워지는|sl', 'Jadwiga|battle|싸움|ge',
                'Klara|bright|밝은|la', 'Blanka|white|흰|ge', 'Ida|work|일|ge', 'Ada|noble|고귀한|ge', 'Kornelia|horn|뿔|la', 'Apolonia|of Apollo|아폴론의|gr',
                'Celina|heavenly|하늘의|la', 'Eliza|God is my oath|하느님은 나의 맹세|he', 'Matylda|mighty in battle|싸움에 힘센|ge', 'Melania|dark|검은|gr',
                'Felicja|lucky|운 좋은|la', 'Daria|holding firm to good|좋은 것을 굳게 지키는|pe', 'Dominika|of the Lord|주님의|la',
                'Marcelina|little Mars|작은 마르스|la', 'Iwona|yew|주목나무|ge', 'Agata|good|착한|gr', 'Aniela|angel|천사|gr', 'Róża|rose|장미|la',
                'Tamara|date palm|대추야자|he', 'Nikola|victory of the people|백성의 승리|gr', 'Lucyna|light|빛|la', 'Martyna|of Mars|마르스의|la',
                'Klaudia|of the Claudii|클라우디우스 가문의|la', 'Sara|princess|공주|he', 'Milena|dear|사랑스러운|sl', 'Aurelia|golden|금빛|la',
                'Anastazja|resurrection|부활|gr', 'Ksenia|welcoming guests|손님을 반기는|gr',
            ].map(plNowRow),
            family: [
                'Nowak|newcomer|새로 온 사람', 'Kowalski/Kowalska|son of the smith|대장장이의 아들', 'Wiśniewski/Wiśniewska|from a cherry-tree village|벚나무 마을 사람',
                'Wójcik|son of the village head|마을 우두머리의 아들', 'Kowalczyk|the smith\'s boy|대장장이의 아이', 'Kamiński/Kamińska|from a stone village|돌 마을 사람',
                'Lewandowski/Lewandowska|from a lavender village|라벤더 마을 사람', 'Zieliński/Zielińska|from a green village|푸른 마을 사람',
                'Szymański/Szymańska|son of Szymon|시몬의 아들', 'Woźniak|son of the carter|짐수레꾼의 아들', 'Dąbrowski/Dąbrowska|from the oak grove|참나무 숲 사람',
                'Kozłowski/Kozłowska|from a goat village|염소 마을 사람', 'Jankowski/Jankowska|from Jan\'s village|얀의 마을 사람', 'Mazur|man from Mazovia|마조프셰 사람',
                'Wojciechowski/Wojciechowska|from Wojciech\'s village|보이치에흐의 마을 사람', 'Kwiatkowski/Kwiatkowska|from a flower village|꽃 마을 사람',
                'Krawczyk|son of the tailor|재단사의 아들', 'Kaczmarek|son of the innkeeper|여관 주인의 아들', 'Piotrowski/Piotrowska|from Piotr\'s village|피오트르의 마을 사람',
                'Grabowski/Grabowska|from the hornbeam wood|서어나무 숲 사람', 'Zając|hare|산토끼', 'Pawłowski/Pawłowska|from Paweł\'s village|파베우의 마을 사람',
                'Michalski/Michalska|son of Michał|미하우의 아들', 'Król|king|왕', 'Nowakowski/Nowakowska|from a new village|새 마을 사람', 'Wieczorek|little evening|작은 저녁',
                'Wróbel|sparrow|참새', 'Jabłoński/Jabłońska|from the apple orchard|사과 과수원 사람', 'Wróblewski/Wróblewska|from a sparrow village|참새 마을 사람',
                'Majewski/Majewska|from a May village|오월 마을 사람', 'Olszewski/Olszewska|from the alder wood|오리나무 숲 사람',
                'Jaworski/Jaworska|from the sycamore wood|단풍나무 숲 사람', 'Malinowski/Malinowska|from a raspberry village|산딸기 마을 사람',
                'Adamczyk|son of Adam|아담의 아들', 'Dudek|hoopoe|후투티', 'Nowicki/Nowicka|from a new settlement|새 정착지 사람', 'Pawlak|son of Paweł|파베우의 아들',
                'Górski/Górska|from the hills|언덕 사람', 'Witkowski/Witkowska|from Wit\'s village|비트의 마을 사람', 'Walczak|the fighter\'s son|싸움꾼의 아들',
                'Sikora|tit, a small bird|박새', 'Baran|ram|숫양', 'Rutkowski/Rutkowska|from a rue village|운향 마을 사람', 'Michalak|son of Michał|미하우의 아들',
                'Szewczyk|son of the shoemaker|구두장이의 아들', 'Ostrowski/Ostrowska|from the river island|강섬 사람',
                'Tomaszewski/Tomaszewska|from Tomasz\'s village|토마시의 마을 사람', 'Pietrzak|son of Piotr|피오트르의 아들', 'Duda|bagpiper|백파이프 부는 이',
                'Zalewski/Zalewska|from the flooded land|물에 잠긴 땅 사람', 'Jasiński/Jasińska|from an ash-tree village|물푸레나무 마을 사람',
                'Marciniak|son of Marcin|마르친의 아들', 'Zawadzki/Zawadzka|from Zawada, a place behind the barrier|자바다(둑 너머) 사람',
                'Bąk|bittern, a marsh bird|알락해오라기', 'Jakubowski/Jakubowska|from Jakub\'s village|야쿠프의 마을 사람', 'Sadowski/Sadowska|from the orchards|과수원 사람',
                'Włodarczyk|son of the steward|집사의 아들', 'Wilk|wolf|늑대', 'Chmielewski/Chmielewska|from the hop fields|홉 밭 사람',
                'Borkowski/Borkowska|from the little woods|작은 숲 사람', 'Sokołowski/Sokołowska|from a falcon village|매 마을 사람',
                'Szczepański/Szczepańska|son of Szczepan|슈체판의 아들', 'Sawicki/Sawicka|from Sawice|사비체 마을 사람', 'Lis|fox|여우',
                'Kucharski/Kucharska|son of the cook|요리사의 아들', 'Mazurek|little man from Mazovia|작은 마조프셰 사람', 'Kubiak|son of Kuba, Jakub|쿠바(야쿠프)의 아들',
                'Kalinowski/Kalinowska|from a viburnum village|백당나무 마을 사람', 'Wysocki/Wysocka|from the high place|높은 땅 사람',
                'Maciejewski/Maciejewska|from Maciej\'s village|마치에이의 마을 사람', 'Czarnecki/Czarnecka|from a black village|검은 마을 사람',
                'Kołodziej|wheelwright|수레바퀴 장인', 'Urbański/Urbańska|son of Urban|우르반의 아들', 'Kaźmierczak|son of Kazimierz|카지미에시의 아들',
                'Sobczak|son of Sobiesław|소비에스와프의 아들', 'Konieczny/Konieczna|one who lives at the end|끝에 사는 이', 'Głowacki/Głowacka|big-headed|머리가 큰',
                'Zakrzewski/Zakrzewska|from behind the bushes|덤불 너머 사람', 'Krupa|groats|거칠게 빻은 곡식', 'Wasilewski/Wasilewska|from Wasyl\'s village|바실의 마을 사람',
                'Krajewski/Krajewska|from the borderland|변두리 사람', 'Adamski/Adamska|son of Adam|아담의 아들', 'Sikorski/Sikorska|from a tit village|박새 마을 사람',
                'Mróz|frost|서리', 'Laskowski/Laskowska|from a hazel village|개암나무 마을 사람', 'Ziółkowski/Ziółkowska|from a herb village|약초 마을 사람',
                'Gajewski/Gajewska|from the grove|작은 숲 사람', 'Szulc|village head|마을 우두머리|de', 'Makowski/Makowska|from a poppy village|양귀비 마을 사람',
                'Baranowski/Baranowska|from a ram village|숫양 마을 사람', 'Przybylski/Przybylska|the newcomer\'s son|새로 온 이의 아들',
                'Brzeziński/Brzezińska|from the birch wood|자작나무 숲 사람', 'Szymczak|son of Szymon|시몬의 아들', 'Kaczmarczyk|the innkeeper\'s boy|여관 주인의 아이',
                'Borowski/Borowska|from the pine forest|소나무 숲 사람', 'Czerwiński/Czerwińska|from a red village|붉은 마을 사람',
                'Kowalewski/Kowalewska|from a smiths\' village|대장장이 마을 사람', 'Szczepaniak|son of Szczepan|슈체판의 아들', 'Leśniak|the forester\'s son|숲지기의 아들',
                'Kozak|Cossack, free rider|코사크·자유로운 기병', 'Górecki/Górecka|from the little hill|작은 언덕 사람', 'Biały/Biała|white|흰',
                'Wesoły/Wesoła|cheerful|쾌활한', 'Mały/Mała|small|작은', 'Siwy/Siwa|grey-haired|흰머리의', 'Pająk|spider|거미', 'Kos|blackbird|지빠귀',
                'Kowal|smith|대장장이', 'Rybak|fisherman|어부', 'Kmieć|farmer|농부', 'Kaczor|drake|수오리', 'Gołębiowski/Gołębiowska|from a dove village|비둘기 마을 사람',
                'Bielecki/Bielecka|from a white village|흰 마을 사람', 'Cieślak|son of the carpenter|목수의 아들', 'Pietrzyk|son of Piotr|피오트르의 아들',
                'Lipiński/Lipińska|from a lime-tree village|보리수 마을 사람', 'Sowa|owl|올빼미', 'Kurek|little cockerel|작은 수탉',
                'Nowacki/Nowacka|of the newcomer\'s family|새로 온 이의 집안', 'Dziedzic|heir, landowner|상속자·땅 주인',
            ].map(plNowRow),
        },
    };
    // Real people (and the Polish "John Doe", Jan Kowalski) are left out.
    const PL_NOW_NOT = new Set(['Jan Kowalski', 'Anna Kowalska', 'Anna Nowak', 'Robert Lewandowski', 'Anna Lewandowska', 'Iga Świątek', 'Lech Wałęsa',
        'Danuta Wałęsa', 'Donald Tusk', 'Andrzej Duda', 'Agata Duda', 'Jarosław Kaczyński', 'Lech Kaczyński', 'Maria Kaczyńska', 'Mateusz Morawiecki',
        'Beata Szydło', 'Karol Nawrocki', 'Rafał Trzaskowski', 'Szymon Hołownia', 'Bronisław Komorowski', 'Aleksander Kwaśniewski', 'Radosław Sikorski',
        'Olga Tokarczuk', 'Wisława Szymborska', 'Czesław Miłosz', 'Andrzej Sapkowski', 'Wojciech Szczęsny', 'Kamil Stoch', 'Adam Małysz', 'Robert Kubica',
        'Agnieszka Radwańska', 'Urszula Radwańska', 'Hubert Hurkacz', 'Arkadiusz Milik', 'Jakub Błaszczykowski', 'Łukasz Piszczek', 'Kamil Glik',
        'Zbigniew Boniek', 'Grzegorz Lato', 'Krzysztof Penderecki', 'Henryk Górecki', 'Witold Lutosławski', 'Andrzej Wajda', 'Krzysztof Kieślowski',
        'Roman Polański', 'Agnieszka Holland', 'Paweł Pawlikowski', 'Joanna Kulig', 'Maryla Rodowicz', 'Krzysztof Krawczyk', 'Edyta Górniak',
        'Dawid Podsiadło', 'Tomasz Adamek', 'Justyna Kowalczyk', 'Marcin Gortat', 'Jerzy Buzek', 'Tadeusz Mazowiecki', 'Wojciech Jaruzelski',
        'Józef Piłsudski', 'Karol Wojtyła', 'Maria Skłodowska', 'Mikołaj Kopernik', 'Fryderyk Chopin', 'Stanisław Lem', 'Jan Kochanowski',
        'Adam Mickiewicz', 'Juliusz Słowacki', 'Henryk Sienkiewicz', 'Jan Matejko', 'Tadeusz Kościuszko', 'Witold Pilecki', 'Jan Karski',
        'Piotr Żyła', 'Dawid Kubacki', 'Anita Włodarczyk', 'Kamil Grosicki', 'Jan Błachowicz', 'Krzysztof Zanussi', 'Jerzy Owsiak', 'Leszek Balcerowicz',
        'Robert Makłowicz', 'Magda Gessler', 'Grzegorz Krychowiak', 'Piotr Zieliński', 'Jakub Kiwior', 'Paweł Kowalski', 'Ewa Kopacz'].map(n => n.toLowerCase()));
    // A given name and a family name from the same name read like a joke (Piotr Piotrowski, Paweł Pawlak): kept apart.
    const PL_KIN = ['Piotr : piotr pietr', 'Paweł Paulina : pawł pawl', 'Michał Michalina : michal', 'Jan Janusz : jank jasi', 'Adam : adam',
        'Jakub : jakub kubi', 'Tomasz : tomasz', 'Maciej : maciej', 'Szymon : szym', 'Marcin : marcin', 'Kazimierz : kaźmier kazimier',
        'Szczepan Stefan : szczepa', 'Wojciech : wojciech', 'Kalina : kalin', 'Wiktor Wiktoria : wiktor', 'Bartosz Bartłomiej : bartos bartł'];
    const PL_KIN_STEMS = {};
    for (const g of PL_KIN) { const [names, stems] = g.split(' : '); for (const n of names.split(' ')) PL_KIN_STEMS[n.toLowerCase()] = stems.split(' '); }
    const plKin = (given, fam) => (PL_KIN_STEMS[String(given).toLowerCase()] || []).some(s => String(fam).toLowerCase().includes(s));
    // One family in a list: the man's and the woman's form are one name (Kowalski / Kowalska).
    const PL_FAM_KEY = {};
    for (const x of POLISH_NOW.pl.family) for (const t of [x.t, x.tf]) if (t) PL_FAM_KEY[t.toLowerCase()] = x.t.toLowerCase();
    const plFamKey = p => { const s = String(p.text || '').toLowerCase(); return 'pl:' + (PL_FAM_KEY[s] || s); };
    // Bartosz / Bartłomiej, Jan / Janusz, Anna / Hanna are one name in another form.
    const PL_SAME = ['Bartosz Bartłomiej', 'Jan Janusz', 'Stefan Szczepan', 'Anna Hanna', 'Maria Marianna', 'Helena Lena', 'Elżbieta Eliza Izabela',
        'Róża Rozalia', 'Łucja Lucyna'];
    // ---------- v0.2.105: Latin "Today" — Spain and Portugal, as chips beside Italy ----------
    // With Latin on Today, a "Latin countries" chip row picks Italy, Spain and/or Portugal (several on: one person,
    // one country). Spanish and Portuguese names are taken whole from names people have now (INE / IRN newborn
    // lists of recent years and grown-ups' names) and carry two family names, as on their papers: in Spain the
    // father's then the mother's (Lucía García López), in Portugal the mother's then the father's (João Silva Costa).
    const LAT_LANDS = ['it', 'es', 'pt'];
    const pickedLatLands = (form = {}) => {
        const a = Array.isArray(form.latLands) ? LAT_LANDS.filter(x => form.latLands.includes(x)) : [];
        return a.length ? a : ['it'];
    };
    const ibNowRow = c => s => { const [t, en, ko, from = c] = s.split('|'); return { t, en, ko, from }; };
    const SPANISH_NOW = {
        es: {
            m: [
                'Hugo|mind, spirit|마음·정신|ge', 'Mateo|gift of God|하느님의 선물|he', 'Martín|of Mars|마르스의|la', 'Leo|lion|사자|la',
                'Manuel|God with us|하느님이 우리와 함께|he', 'Lucas|from Lucania|루카니아 출신|gr', 'Daniel|God is my judge|하느님은 나의 심판관|he',
                'Alejandro|defender of men|사람들을 지키는 이|gr', 'Pablo|small|작은|la', 'Álvaro|guardian of all|모두를 지키는 이|ge',
                'Mario|of Mars, manly|마르스의·사내다운|la', 'Miguel|who is like God?|누가 하느님과 같은가|he', 'Adrián|from Hadria|하드리아 출신|la',
                'Diego|held by the heel|발꿈치를 잡은|he', 'David|beloved|사랑받는|he', 'Marcos|of Mars|마르스의|la', 'Santiago|Saint James|성 야고보',
                'Bruno|brown|갈색|ge', 'Javier|new house|새 집|eu', 'Gonzalo|battle|싸움|ge', 'Antonio|Roman family name|로마 가문 이름|la',
                'Marco|of Mars|마르스의|la', 'Gael|Gael, Irish|게일 사람|ce', 'Carlos|free man|자유민|ge', 'Juan|God is gracious|하느님은 자비로우시다|he',
                'Ángel|messenger, angel|사자(使者)·천사|gr', 'Nicolás|victory of the people|백성의 승리|gr', 'José|God will add|하느님이 더하시리라|he',
                'Sergio|Roman family name|로마 가문 이름|la', 'Gabriel|God is my strength|하느님은 나의 힘|he', 'Jorge|farmer|농부|gr',
                'Darío|holding the good|선을 지닌 이|pe', 'Samuel|heard by God|하느님이 들으신|he', 'Héctor|steadfast|굳건히 지키는|gr',
                'Francisco|Frankish, free|프랑크 사람·자유로운|la', 'Rodrigo|famous ruler|이름난 통치자|ge', 'Jesús|God saves|하느님이 구원하신다|he',
                'Jaime|held by the heel|발꿈치를 잡은|he', 'Rubén|behold, a son|보라, 아들이다|he', 'Iván|God is gracious|하느님은 자비로우시다|he',
                'Víctor|winner|이긴 이|la', 'Guillermo|resolute protector|굳센 수호자|ge', 'Luis|famous in battle|싸움에서 이름난|ge',
                'Pedro|rock|바위|gr', 'Rafael|God heals|하느님이 고치신다|he', 'Saúl|asked for|구해 얻은|he', 'Alberto|noble and bright|고귀하고 빛나는|ge',
                'Raúl|wolf counsel|늑대의 지혜|ge', 'Matías|gift of God|하느님의 선물|he', 'Fernando|bold journey|대담한 여정|ge',
                'Andrés|manly, brave|사내다운·용감한|gr', 'Alonso|noble and ready|고귀하고 준비된|ge', 'Ismael|God hears|하느님이 들으신다|he',
                'Joel|the Lord is God|주님은 하느님|he', 'Unai|cowherd|소치기|eu', 'Teo|god|신|gr', 'Eric|ever ruler|영원한 통치자|no',
                'Pau|small|작은|la', 'Marc|of Mars|마르스의|la', 'Jordi|farmer|농부|gr', 'Pol|small|작은|la', 'Biel|God is my strength|하느님은 나의 힘|he',
                'Óscar|spear of God|신의 창|no', 'Enrique|ruler of the home|집안의 주인|ge', 'Ramón|wise protector|지혜로운 수호자|ge',
                'Vicente|conquering|이기는|la', 'Joaquín|raised by God|하느님이 세우신|he', 'Eduardo|guardian of wealth|재산의 수호자|ge',
                'Roberto|bright fame|빛나는 명성|ge', 'Ignacio|fiery|불같은|la', 'Alfonso|noble and ready|고귀하고 준비된|ge',
                'Ricardo|strong ruler|강한 통치자|ge', 'Salvador|saviour|구원자|la', 'Emilio|eager, rival|열심인·맞수|la',
                'Julio|Roman family name, Julius|로마 가문 이름(율리우스)|la', 'Julián|Roman family name, Julius|로마 가문 이름(율리우스)|la',
                'Tomás|twin|쌍둥이|ar', 'Agustín|venerable|존엄한|la', 'Felipe|lover of horses|말을 사랑하는 이|gr', 'Sebastián|revered|존경받는|gr',
                'Esteban|crown|왕관|gr', 'Lorenzo|from Laurentum|라우렌툼 출신|la', 'Marcelo|little Marcus|작은 마르쿠스|la',
                'Ernesto|earnest|진지한|ge', 'Arturo|bear|곰|ce', 'Gregorio|watchful|깨어 있는|gr', 'Benjamín|son of the right hand|오른손의 아들|he',
                'Cristian|follower of Christ|그리스도를 따르는 이|gr', 'Alfredo|elf counsel|요정의 지혜|en', 'Mariano|of Marius|마리우스의|la',
                'Domingo|of the Lord|주님의|la', 'Gerardo|brave spear|용감한 창|ge', 'Leandro|lion man|사자 같은 사람|gr',
                'Bernardo|brave as a bear|곰처럼 용감한|ge', 'Valentín|strong, healthy|굳센·건강한|la', 'Cristóbal|bearer of Christ|그리스도를 나르는 이|gr',
                'Emiliano|of Aemilius|아이밀리우스의|la', 'Simón|he has heard|그분이 들으셨다|he', 'Elías|my God is the Lord|나의 하느님은 주님|he',
            ].map(ibNowRow('es')),
            f: [
                'Sofía|wisdom|지혜|gr', 'Lucía|light|빛|la', 'Martina|of Mars|마르스의|la', 'María|Mary, Miriam|마리아(미리암)|he',
                'Vega|meadow|초원', 'Julia|Roman family name, Julius|로마 가문 이름(율리우스)|la', 'Olivia|olive|올리브|la',
                'Valeria|strong, healthy|굳센·건강한|la', 'Mía|mine|나의', 'Emma|whole, universal|온전한·온 세상의|ge', 'Paula|small|작은|la',
                'Daniela|God is my judge|하느님은 나의 심판관|he', 'Carla|free woman|자유민|ge', 'Alba|dawn|새벽|la', 'Noa|movement|움직임|he',
                'Alma|soul|영혼', 'Sara|princess|공주|he', 'Carmen|garden, Mount Carmel|정원·갈멜산|he', 'Valentina|strong, healthy|굳센·건강한|la',
                'Claudia|Roman family name|로마 가문 이름|la', 'Jimena|old Spanish name, Ximena|옛 스페인 이름(시메나)', 'Lola|sorrows, Dolores|슬픔(돌로레스)',
                'Aitana|a mountain in Alicante|알리칸테의 산 이름', 'Abril|April|4월|la', 'Ana|grace|은총|he', 'Triana|a quarter of Seville|세비야의 동네 이름',
                'Elena|torch, bright|횃불·빛나는|gr', 'Adriana|from Hadria|하드리아 출신|la', 'Candela|candle|촛불|la', 'Vera|true|참된|la',
                'Laura|laurel|월계수|la', 'Irene|peace|평화|gr', 'Alejandra|defender of men|사람들을 지키는 이|gr', 'Marina|of the sea|바다의|la',
                'Manuela|God with us|하느님이 우리와 함께|he', 'Ainhoa|a Basque village of Our Lady|성모 마을 이름(바스크)|eu', 'Zoe|life|생명|gr',
                'Victoria|victory|승리|la', 'Elsa|God is my oath|하느님은 나의 맹세|he', 'Nora|honour|명예|la', 'Ariadna|most holy|가장 거룩한|gr',
                'Carlota|free woman|자유민|ge', 'Inés|pure, holy|순결한·거룩한|gr', 'Rocío|dew|이슬', 'Leire|a Basque abbey of Our Lady|성모 수도원 이름(바스크)|eu',
                'Blanca|white|흰|ge', 'Natalia|Christmas, birth|성탄·탄생|la', 'Luna|moon|달|la', 'Andrea|brave|용감한|gr', 'Nerea|sea nymph|바다 요정|gr',
                'Aurora|dawn|새벽|la', 'Isabel|God is my oath|하느님은 나의 맹세|he', 'Teresa|harvester|수확하는 이|gr',
                'Cristina|follower of Christ|그리스도를 따르는 이|gr', 'Marta|lady|여주인|ar', 'Pilar|pillar, Our Lady of the Pillar|기둥(필라르 성모)|la',
                'Dolores|sorrows|슬픔|la', 'Raquel|ewe|암양|he', 'Rosa|rose|장미|la', 'Beatriz|she who blesses|축복하는 이|la', 'Silvia|of the forest|숲의|la',
                'Nuria|a shrine in the Pyrenees|피레네 성지 이름', 'Patricia|noble|귀족의|la', 'Montserrat|serrated mountain|톱니 모양 산',
                'Alicia|noble kind|고귀한|ge', 'Sonia|wisdom|지혜|gr', 'Sandra|defender of men|사람들을 지키는 이|gr', 'Ángela|messenger, angel|사자(使者)·천사|gr',
                'Susana|lily|백합|he', 'Margarita|pearl|진주|gr', 'Eva|life|생명|he', 'Esther|star|별|pe', 'Noelia|Christmas|성탄|la',
                'Verónica|bringer of victory|승리를 가져오는 이|gr', 'Lorena|from Lorraine|로렌 출신|fr', 'Catalina|pure|순수한|gr',
                'Mercedes|mercies|자비', 'Amparo|shelter|보살핌', 'Inmaculada|immaculate|티 없는', 'Concepción|conception|잉태(성모)',
                'Gloria|glory|영광|la', 'Celia|heavenly|하늘의|la', 'Clara|bright, clear|맑은·밝은|la', 'Elisa|God is my oath|하느님은 나의 맹세|he',
                'Lidia|from Lydia|리디아 출신|gr', 'Ruth|friend|벗|he', 'Rebeca|to tie|묶는|he', 'Iria|a Galician town|갈리시아 마을 이름',
                'Olga|holy|거룩한|no', 'Ainara|swallow|제비|eu', 'Gala|from Gaul|갈리아 출신|la', 'Estrella|star|별', 'Paloma|dove|비둘기',
            ].map(ibNowRow('es')),
            // Most common family names in Spain (INE); a name says where it comes from when it isn't Spanish.
            family: [
                'García|from the old name García|옛 이름 가르시아에서|eu', 'Rodríguez|son of Rodrigo|로드리고의 아들', 'González|son of Gonzalo|곤살로의 아들',
                'Fernández|son of Fernando|페르난도의 아들', 'López|son of Lope, wolf|로페(늑대)의 아들', 'Martínez|son of Martín|마르틴의 아들',
                'Sánchez|son of Sancho|산초의 아들', 'Pérez|son of Pedro|페드로의 아들', 'Gómez|son of Gome|고메의 아들', 'Martín|Martin|마르틴',
                'Jiménez|son of Jimeno|히메노의 아들', 'Hernández|son of Hernando|에르난도의 아들', 'Ruiz|son of Ruy|루이의 아들', 'Díaz|son of Diego|디에고의 아들',
                'Moreno|dark-haired|거무스름한', 'Muñoz|son of Muño|무뇨의 아들', 'Álvarez|son of Álvaro|알바로의 아들', 'Romero|pilgrim to Rome|로마 순례자',
                'Gutiérrez|son of Gutierre|구티에레의 아들', 'Alonso|noble and ready|고귀하고 준비된', 'Navarro|from Navarre|나바라 출신', 'Torres|towers|탑들',
                'Domínguez|son of Domingo|도밍고의 아들', 'Ramos|branches|나뭇가지들', 'Vázquez|son of Vasco|바스코의 아들', 'Ramírez|son of Ramiro|라미로의 아들',
                'Gil|Giles|힐(옛 이름)', 'Serrano|from the hills|산골 사람', 'Morales|mulberry trees|뽕나무들', 'Molina|mill|방앗간', 'Blanco|white|흰',
                'Suárez|son of Suero|수에로의 아들', 'Castro|fort|성채', 'Delgado|slender|마른', 'Ortiz|son of Orti|오르티의 아들', 'Marín|of the sea|바다의',
                'Rubio|blond|금발', 'Núñez|son of Nuño|누뇨의 아들', 'Medina|town|도시|ab', 'Sanz|son of Sancho|산초의 아들', 'Castillo|castle|성',
                'Iglesias|churches|교회들', 'Cortés|courteous|예의 바른', 'Garrido|handsome|멋진', 'Santos|saints|성인들', 'Guerrero|warrior|전사',
                'Lozano|lively, proud|씩씩한', 'Cano|grey-haired|흰머리의', 'Cruz|cross|십자가', 'Méndez|son of Mendo|멘도의 아들', 'Flores|flowers|꽃들',
                'Prieto|dark|검은', 'Herrera|ironworks|대장간', 'Peña|crag|바위 벼랑', 'León|lion, from León|사자·레온 출신', 'Márquez|son of Marcos|마르코스의 아들',
                'Cabrera|goat pasture|염소 치는 곳', 'Gallego|from Galicia|갈리시아 사람', 'Calvo|bald|대머리', 'Vidal|of life|생명의', 'Campos|fields|들판',
                'Vega|meadow|초원', 'Fuentes|springs|샘들', 'Carrasco|holm oak|떡갈나무', 'Reyes|kings|왕들', 'Caballero|knight|기사', 'Nieto|grandson|손자',
                'Aguilar|eagle place|독수리 사는 곳', 'Pascual|of Easter|부활절의', 'Herrero|smith|대장장이', 'Hidalgo|nobleman|하급 귀족',
                'Montero|huntsman|사냥꾼', 'Ibáñez|son of Ibán|이반의 아들', 'Ferrer|smith|대장장이', 'Durán|enduring|오래가는', 'Vicente|conquering|이기는|la',
                'Benítez|son of Benito|베니토의 아들', 'Mora|blackberry|오디', 'Arias|from the old name Arias|옛 이름 아리아스에서', 'Vargas|sloping meadows|비탈 풀밭',
                'Carmona|from Carmona|카르모나 출신', 'Crespo|curly-haired|곱슬머리', 'Román|Roman|로마 사람', 'Pastor|shepherd|목자', 'Soto|grove|작은 숲',
                'Velasco|little crow|작은 까마귀|eu', 'Soler|sunny place|볕 드는 곳', 'Parra|grapevine|포도덩굴', 'Esteban|crown|왕관|gr', 'Bravo|fierce|용맹한',
                'Gallardo|gallant|늠름한', 'Rojas|red lands|붉은 땅', 'Figueroa|fig tree|무화과나무', 'Salazar|old hall|옛 저택|eu', 'Mendoza|cold mountain|차가운 산|eu',
                'Aguirre|open place|탁 트인 곳|eu', 'Robles|oaks|떡갈나무들', 'Ríos|rivers|강들', 'Paredes|walls|담벼락들', 'Escobar|broom thicket|금작화 덤불',
                'Rivera|riverbank|강가', 'Valle|valley|골짜기', 'Miranda|viewpoint|전망 좋은 곳', 'Bermúdez|son of Bermudo|베르무도의 아들', 'Pardo|grey-brown|잿빛 갈색',
                'Quintero|tenant farmer|소작농', 'Cuesta|slope|비탈', 'Toledo|from Toledo|톨레도 출신', 'Bueno|good|착한', 'Lara|from Lara|라라 출신',
                'Salinas|salt pans|소금밭', 'Rincón|corner|모퉁이',
            ].map(ibNowRow('es')),
        },
    };
    const PORTUGUESE_NOW = {
        pt: {
            m: [
                'Francisco|Frankish, free|프랑크 사람·자유로운|la', 'Lourenço|from Laurentum|라우렌툼 출신|la', 'Tomás|twin|쌍둥이|ar', 'Vicente|conquering|이기는|la',
                'João|God is gracious|하느님은 자비로우시다|he', 'Duarte|guardian of wealth|재산의 수호자|en', 'Afonso|noble and ready|고귀하고 준비된|ge',
                'Gabriel|God is my strength|하느님은 나의 힘|he', 'Miguel|who is like God?|누가 하느님과 같은가|he', 'Santiago|Saint James|성 야고보',
                'Martim|of Mars|마르스의|la', 'Salvador|saviour|구원자|la', 'Rodrigo|famous ruler|이름난 통치자|ge', 'Gustavo|staff of the gods|신들의 지팡이|no',
                'Guilherme|resolute protector|굳센 수호자|ge', 'Lucas|from Lucania|루카니아 출신|gr', 'Rafael|God heals|하느님이 고치신다|he', 'Gonçalo|battle|싸움|ge',
                'Pedro|rock|바위|gr', 'Diogo|held by the heel|발꿈치를 잡은|he', 'Simão|he has heard|그분이 들으셨다|he', 'Manuel|God with us|하느님이 우리와 함께|he',
                'Henrique|ruler of the home|집안의 주인|ge', 'Leonardo|brave as a lion|사자처럼 용감한|ge', 'Dinis|of Dionysus|디오니소스의|gr',
                'Tiago|held by the heel|발꿈치를 잡은|he', 'Benjamim|son of the right hand|오른손의 아들|he', 'Mateus|gift of God|하느님의 선물|he',
                'David|beloved|사랑받는|he', 'Bernardo|brave as a bear|곰처럼 용감한|ge', 'Isaac|he laughs|웃는 이|he', 'Samuel|heard by God|하느님이 들으신|he',
                'Matias|gift of God|하느님의 선물|he', 'António|Roman family name|로마 가문 이름|la', 'José|God will add|하느님이 더하시리라|he',
                'Luís|famous in battle|싸움에서 이름난|ge', 'Carlos|free man|자유민|ge', 'Paulo|small|작은|la', 'Jorge|farmer|농부|gr',
                'Rui|famous ruler, Rodrigo|이름난 통치자(로드리구)|ge', 'Nuno|old Iberian name Nuno|옛 이베리아 이름 누누', 'Ricardo|strong ruler|강한 통치자|ge',
                'Fernando|bold journey|대담한 여정|ge', 'Joaquim|raised by God|하느님이 세우신|he', 'Mário|of Mars, manly|마르스의·사내다운|la',
                'Bruno|brown|갈색|ge', 'André|manly, brave|사내다운·용감한|gr', 'Vítor|winner|이긴 이|la', 'Daniel|God is my judge|하느님은 나의 심판관|he',
                'Sérgio|Roman family name|로마 가문 이름|la', 'Hugo|mind, spirit|마음·정신|ge', 'Fábio|bean grower, Fabius|콩 농사꾼(파비우스)|la',
                'Filipe|lover of horses|말을 사랑하는 이|gr', 'Marco|of Mars|마르스의|la', 'Alexandre|defender of men|사람들을 지키는 이|gr',
                'Armando|army man|군대의 사람|ge', 'Artur|bear|곰|ce', 'Álvaro|guardian of all|모두를 지키는 이|ge', 'Eduardo|guardian of wealth|재산의 수호자|ge',
                'Jaime|held by the heel|발꿈치를 잡은|he', 'Raul|wolf counsel|늑대의 지혜|ge', 'Xavier|new house|새 집|eu', 'Domingos|of the Lord|주님의|la',
                'Augusto|venerable|존엄한|la', 'Abel|breath|숨결|he', 'Valter|ruler of the army|군대의 통치자|ge', 'Leonel|little lion|작은 사자|la',
                'Renato|reborn|다시 태어난|la', 'Sebastião|revered|존경받는|gr', 'Gil|Giles|질(옛 이름)|gr', 'Emanuel|God with us|하느님이 우리와 함께|he',
                'Caetano|from Gaeta|가에타 출신|la', 'Óscar|spear of God|신의 창|no', 'Vasco|Basque|바스크 사람|eu', 'Amadeu|loves God|하느님을 사랑하는|la',
                'Teodoro|gift of God|하느님의 선물|gr', 'Gaspar|treasurer|보물 관리인|pe', 'Adriano|from Hadria|하드리아 출신|la',
                'Júlio|Roman family name, Julius|로마 가문 이름(율리우스)|la', 'Ivo|yew|주목나무|ge', 'César|Caesar|카이사르|la', 'Rúben|behold, a son|보라, 아들이다|he',
                'Fausto|lucky|행운의|la', 'Luciano|light|빛|la', 'Hélio|sun|태양|gr', 'Valentim|strong, healthy|굳센·건강한|la', 'Ângelo|messenger, angel|사자(使者)·천사|gr',
                'Germano|brother|형제|la', 'Inácio|fiery|불같은|la', 'Leandro|lion man|사자 같은 사람|gr', 'Emílio|eager, rival|열심인·맞수|la', 'Patrício|noble|귀족의|la',
            ].map(ibNowRow('pt')),
            f: [
                'Maria|Mary, Miriam|마리아(미리암)|he', 'Alice|noble kind|고귀한|ge', 'Benedita|blessed|축복받은|la', 'Matilde|mighty in battle|싸움에 강한|ge',
                'Leonor|old royal name, Eleanor|옛 왕비 이름(엘레오노르)', 'Carolina|free woman|자유민|ge', 'Aurora|dawn|새벽|la',
                'Camila|helper at the rites|제사를 돕는 아이|la', 'Margarida|pearl|진주|gr', 'Beatriz|she who blesses|축복하는 이|la',
                'Francisca|Frankish, free|프랑크 사람·자유로운|la', 'Constança|steadfast|한결같은|la', 'Madalena|from Magdala|막달라 출신|he',
                'Clara|bright, clear|맑은·밝은|la', 'Inês|pure, holy|순결한·거룩한|gr', 'Ana|grace|은총|he', 'Laura|laurel|월계수|la', 'Sofia|wisdom|지혜|gr',
                'Helena|torch, bright|횃불·빛나는|gr', 'Íris|rainbow|무지개|gr', 'Joana|God is gracious|하느님은 자비로우시다|he',
                'Mafalda|mighty in battle|싸움에 강한|ge', 'Pilar|pillar|기둥|la', 'Eva|life|생명|he', 'Rita|pearl, Margarita|진주(마르가리타)|gr',
                'Teresa|harvester|수확하는 이|gr', 'Vitória|victory|승리|la', 'Júlia|Roman family name, Julius|로마 가문 이름(율리우스)|la', 'Diana|divine|신성한|la',
                'Mia|mine|나의', 'Olívia|olive|올리브|la', 'Gabriela|God is my strength|하느님은 나의 힘|he', 'Isabel|God is my oath|하느님은 나의 맹세|he',
                'Fernanda|bold journey|대담한 여정|ge', 'Rosa|rose|장미|la', 'Cristina|follower of Christ|그리스도를 따르는 이|gr',
                'Sandra|defender of men|사람들을 지키는 이|gr', 'Paula|small|작은|la', 'Sónia|wisdom|지혜|gr', 'Patrícia|noble|귀족의|la', 'Susana|lily|백합|he',
                'Marta|lady|여주인|ar', 'Catarina|pure|순수한|gr', 'Sara|princess|공주|he', 'Filipa|lover of horses|말을 사랑하는 이|gr', 'Andreia|brave|용감한|gr',
                'Cláudia|Roman family name|로마 가문 이름|la', 'Daniela|God is my judge|하느님은 나의 심판관|he', 'Vanessa|a name made by a poet|시인이 지은 이름|en',
                'Raquel|ewe|암양|he', 'Lúcia|light|빛|la', 'Fátima|Our Lady of Fátima|파티마(성모 발현지)|ab', 'Conceição|conception|잉태(성모)',
                'Graça|grace|은총', 'Manuela|God with us|하느님이 우리와 함께|he', 'Luísa|famous in battle|싸움에서 이름난|ge', 'Carla|free woman|자유민|ge',
                'Célia|heavenly|하늘의|la', 'Elisa|God is my oath|하느님은 나의 맹세|he', 'Glória|glory|영광|la', 'Irene|peace|평화|gr',
                'Lurdes|Our Lady of Lourdes|루르드 성모|fr', 'Natália|Christmas, birth|성탄·탄생|la', 'Rosário|rosary|묵주', 'Sílvia|of the forest|숲의|la',
                'Vera|true|참된|la', 'Alexandra|defender of men|사람들을 지키는 이|gr', 'Bárbara|foreign|이방인|gr', 'Adriana|from Hadria|하드리아 출신|la',
                'Mariana|of Marius|마리우스의|la', 'Amélia|work|일|ge', 'Cecília|Roman family name|로마 가문 이름|la', 'Luz|light|빛', 'Estela|star|별|la',
                'Lívia|Roman family name|로마 가문 이름|la', 'Noémia|pleasant|상냥한|he', 'Odete|wealth|재산|ge', 'Violeta|violet|제비꽃|la',
                'Ema|whole, universal|온전한·온 세상의|ge', 'Carmo|Mount Carmel|갈멜산(성모)|he', 'Dulce|sweet|달콤한|la', 'Elsa|God is my oath|하느님은 나의 맹세|he',
                'Judite|woman of Judea|유다 여인|he', 'Ester|star|별|pe', 'Salomé|peace|평화|he', 'Branca|white|흰|ge', 'Leonilde|lion battle|사자의 싸움|ge',
            ].map(ibNowRow('pt')),
            // Most common family names in Portugal.
            family: [
                'Silva|forest|숲|la', 'Santos|saints|성인들', 'Ferreira|ironworks|대장간', 'Pereira|pear tree|배나무', 'Oliveira|olive tree|올리브나무',
                'Costa|coast|해안', 'Rodrigues|son of Rodrigo|로드리구의 아들', 'Martins|son of Martim|마르팅의 아들', 'Jesus|Jesus|예수',
                'Sousa|from the river Sousa|소자강 출신', 'Fernandes|son of Fernando|페르난두의 아들', 'Gonçalves|son of Gonçalo|곤살루의 아들',
                'Gomes|son of Gome|고메의 아들', 'Lopes|son of Lopo, wolf|로푸(늑대)의 아들', 'Marques|son of Marcos|마르쿠스의 아들', 'Alves|son of Álvaro|알바루의 아들',
                'Almeida|the plateau|평평한 땅|ab', 'Ribeiro|stream|시냇가', 'Pinto|chick|병아리', 'Carvalho|oak|떡갈나무', 'Teixeira|yew grove|주목 숲',
                'Moreira|mulberry tree|뽕나무', 'Correia|leather strap|가죽끈', 'Mendes|son of Mendo|멘두의 아들', 'Nunes|son of Nuno|누누의 아들',
                'Soares|son of Soeiro|소에이루의 아들', 'Vieira|scallop|가리비', 'Monteiro|huntsman|사냥꾼', 'Cardoso|thistle field|엉겅퀴 밭', 'Rocha|rock|바위',
                'Neves|snows, Our Lady of the Snows|눈(설지 성모)', 'Coelho|rabbit|토끼', 'Cruz|cross|십자가', 'Cunha|wedge|쐐기', 'Pires|son of Pedro|페드루의 아들',
                'Ramos|branches|나뭇가지들', 'Reis|kings|왕들', 'Simões|son of Simão|시망의 아들', 'Antunes|son of António|안토니우의 아들', 'Matos|thickets|덤불들',
                'Fonseca|dry spring|마른 샘', 'Machado|axe|도끼', 'Araújo|from Araújo|아라우주 출신', 'Tavares|from Tavares|타바르스 출신',
                'Lourenço|from Laurentum|라우렌툼 출신|la', 'Castro|fort|성채', 'Figueiredo|fig grove|무화과 숲', 'Azevedo|holly grove|호랑가시나무 숲',
                'Freitas|broken stones|부서진 돌들', 'Batista|baptist|세례자|gr', 'Henriques|son of Henrique|엔히크의 아들', 'Barros|clay|진흙',
                'Brito|from Brito|브리투 출신', 'Paiva|from the river Paiva|파이바강 출신', 'Dias|son of Diogo|디오구의 아들', 'Faria|from Faria|파리아 출신',
                'Morais|mulberry trees|뽕나무들', 'Nascimento|birth, Christmas|탄생(성탄)', 'Garcia|from the old name García|옛 이름 가르시아에서|eu',
                'Domingues|son of Domingos|도밍구스의 아들', 'Abreu|from Abreu|아브레우 출신', 'Leite|milk|우유', 'Valente|brave|용감한', 'Torres|towers|탑들',
                'Campos|fields|들판', 'Pinheiro|pine tree|소나무', 'Moura|from Moura|모라 출신', 'Cabral|goat pasture|염소 치는 곳', 'Vaz|son of Vasco|바스쿠의 아들',
                'Guerreiro|warrior|전사', 'Andrade|from Andrade|안드라드 출신', 'Duarte|guardian of wealth|재산의 수호자|en', 'Esteves|son of Estêvão|에스테방의 아들',
                'Magalhães|from Magalhães|마갈량이스 출신', 'Miranda|viewpoint|전망 좋은 곳', 'Sá|hall|저택', 'Branco|white|흰', 'Leal|loyal|충직한',
                'Melo|from Melo|멜루 출신', 'Bastos|thick, dense|빽빽한', 'Viana|from Viana|비아나 출신', 'Freire|friar|수도사', 'Brandão|torch|횃불',
                'Loureiro|laurel tree|월계수', 'Medeiros|from Medeiros|메데이루스 출신', 'Lima|from the river Lima|리마강 출신', 'Macedo|from Macedo|마세두 출신',
                'Jorge|farmer|농부|gr', 'Sequeira|dry land|메마른 땅', 'Mota|mound|흙둔덕', 'Couto|enclosed land|울타리 친 땅',
                'Vasconcelos|from Vasconcelos|바스콘셀루스 출신', 'Rebelo|rebel|반항아', 'Gaspar|treasurer|보물 관리인|pe', 'Carneiro|ram|숫양',
                'Borges|townsman|읍내 사람', 'Pinho|pine|소나무', 'Calado|silent|과묵한', 'Guimarães|from Guimarães|기마랑이스 출신',
                'Coutinho|little enclosure|작은 울타리 땅', 'Peixoto|little fish|작은 물고기', 'Seixas|pebbles|조약돌들', 'Rosa|rose|장미|la', 'Salgado|salty|짠',
                'Quaresma|Lent|사순절', 'Assunção|Assumption|성모 승천', 'Frade|friar|수도사', 'Fragoso|rocky|바위투성이',
            ].map(ibNowRow('pt')),
        },
    };
    // Real people (and the stock "Juan Pérez", "José da Silva") are left out: a given name with either family name, or both.
    const ES_NOW_NOT = new Set(['Juan Pérez', 'Penélope Cruz', 'Antonio Banderas', 'Rafael Nadal', 'Fernando Alonso', 'Pablo Picasso', 'Salvador Dalí',
        'Enrique Iglesias', 'Julio Iglesias', 'Andrés Iniesta', 'Sergio Ramos', 'Fernando Torres', 'Carlos Alcaraz', 'Pedro Sánchez', 'Mariano Rajoy',
        'Pedro Almodóvar', 'Javier Bardem', 'Carlos Sainz', 'Pau Gasol', 'Marc Gasol', 'Iker Casillas', 'David Villa', 'Alejandro Sanz', 'Pablo Alborán',
        'Lola Flores', 'Rocío Jurado', 'Francisco Franco', 'Felipe González', 'Miguel Indurain', 'Alberto Contador', 'Carolina Marín', 'Arantxa Sánchez',
        'Sergio García', 'Raúl González', 'Fernando Hierro', 'Xavi Hernández', 'Jordi Alba', 'David Silva', 'Álvaro Morata', 'Diego Velázquez',
        'Federico García', 'Plácido Domingo', 'José Carreras', 'Montserrat Caballé', 'Paz Vega', 'Mario Casas', 'Belén Rueda', 'Pedro Pérez',
        'Antonio Machado', 'Miguel Hernández', 'Isabel Díaz', 'Santiago Abascal', 'Pablo Iglesias', 'Albert Rivera'].map(n => n.toLowerCase()));
    const PT_NOW_NOT = new Set(['José Silva', 'João Silva', 'José Mourinho', 'Luís Figo', 'Rui Costa', 'João Félix', 'Bernardo Silva', 'Bruno Fernandes',
        'Rúben Dias', 'Fernando Pessoa', 'José Saramago', 'Amália Rodrigues', 'António Costa', 'Marcelo Rebelo', 'Ana Moura', 'Nuno Gomes', 'Ricardo Quaresma',
        'João Moutinho', 'Gonçalo Ramos', 'António Guterres', 'Mário Soares', 'Vasco Gama', 'Fernão Magalhães', 'João Cancelo', 'Rui Patrício',
        'Ricardo Carvalho', 'André Silva', 'Paulo Futre', 'Jorge Jesus', 'Fernando Santos', 'Rosa Mota', 'Carlos Lopes', 'Fernanda Ribeiro',
        'Telma Monteiro', 'Daniela Ruah', 'Joaquim Almeida', 'Salvador Sobral', 'Dulce Pontes', 'Luís Camões', 'Manoel Oliveira', 'Marcelo Caetano',
        'José Sócrates', 'Pedro Passos', 'Aníbal Silva', 'Pedro Cabral', 'Nuno Mendes', 'Diogo Dalot', 'Rafael Leão', 'Pedro Neto'].map(n => n.toLowerCase()));
    // Spanish and Portuguese spellings of one family name are one name in a list (Fernández / Fernandes, López / Lopes).
    const ibPlain = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const ibFamKey = p => 'ib:' + ibPlain(p.text).replace(/z$/, 's');
    // A given name and a family name made from it read like a joke (Fernando Fernández, Nuno Nunes): kept apart.
    const IB_KIN = ['Fernando Fernanda : fernand', 'Rodrigo Rui : rodrig', 'Gonzalo Gonçalo : gonzal goncal', 'Martín Martim Martina : martin',
        'Pedro : perez pires', 'Diego Diogo : diaz dias', 'Álvaro : alvarez alves', 'Domingo Domingos : doming', 'Marcos Marco : marquez marques',
        'Enrique Henrique : henriqu', 'Nuno : nunes nunez', 'Lorenzo Lourenço : lorenz louren', 'Esteban : esteban esteves', 'Antonio António : antunes',
        'Vicente : vicente', 'Jorge : jorge', 'Simão Simón : simoes', 'Iván : ibanez', 'Santiago : santiago', 'Jesús : jesus', 'Gil : gil',
        'Vasco : vaz vazquez', 'Duarte : duarte', 'Gaspar : gaspar', 'Rosa : rosa', 'Alonso : alonso'];
    const IB_KIN_STEMS = {};
    for (const g of IB_KIN) { const [names, stems] = g.split(' : '); for (const n of names.split(' ')) IB_KIN_STEMS[ibPlain(n)] = stems.split(' '); }
    const ibKin = (given, fam) => (IB_KIN_STEMS[ibPlain(given)] || []).some(s => ibPlain(fam).includes(s));
    // Spanish and Portuguese forms of one given name count as one in a list (Juan / João, Lucía / Lúcia).
    const IB_SAME = ['Juan João', 'Mateo Mateus', 'Matías Matias', 'Martín Martim', 'Lucía Lúcia', 'Inés Inês', 'Sofía Sofia Sonia Sónia',
        'Diego Diogo', 'Santiago Tiago', 'Alfonso Alonso Afonso', 'Pablo Paulo Pau Pol', 'Jorge Jordi', 'Marc Marco Marcos', 'Gabriel Biel', 'Luis Luís',
        'Julia Júlia', 'Olivia Olívia', 'Victoria Vitória', 'Víctor Vítor', 'Antonio António', 'Simón Simão', 'Benjamín Benjamim', 'Joaquín Joaquim',
        'Ignacio Inácio', 'Sebastián Sebastião', 'Valentín Valentim', 'Felipe Filipe', 'Raúl Raul', 'Natalia Natália', 'Patricia Patrícia',
        'Claudia Cláudia', 'Rubén Rúben', 'Margarita Margarida Rita', 'Mario Mário', 'Julio Júlio', 'Emilio Emílio', 'Ángel Ángela Ângelo', 'Silvia Sílvia',
        'Gloria Glória', 'Andrea Andreia', 'Mía Mia', 'Carla Carlota Carolina', 'Emma Ema', 'Esther Ester', 'Celia Célia', 'Elena Helena',
        'Lucas Luciano', 'Matilde Mafalda', 'Isabel Elisa Elsa', 'Leo Leonardo Leandro Leonel'];
    // ---------- v0.2.106: Slavic "Today" — Czechia and Russia, as chips beside Poland ----------
    // With Slavic on Today, a "Slavic countries" chip row picks Poland, Czechia and/or Russia (several on: one person,
    // one country). Names are taken whole from names people have now (ČSÚ newborn lists and grown-ups' names for
    // Czechia, ZAGS / Social Fund lists for Russia), in the full form people write (Kateřina, Yekaterina — no Katka,
    // no Katya). Czech letters are kept (Jiří, Dvořák). Russian names are written in Latin letters the way English
    // news usually writes them (Dmitry, Sergei, Aleksandr, Yekaterina, Natalia), one spelling per name.
    // A woman takes the woman's form of a family name: Czech Novák / Nováková, Černý / Černá; Russian Ivanov / Ivanova,
    // Uspensky / Uspenskaya (Chernykh, Kovalenko stay the same). A Russian middle name is the father's name
    // (Ivanovich / Ivanovna), written on the man's given-name line: "Ivan>Ivanovich>Ivanovna|…".
    const SLAV_LANDS = ['pl', 'cz', 'ru', 'ua', 'rs', 'bg', 'hr', 'sk']; // v0.2.108: + Ukraine, Serbia, Bulgaria; v0.2.115: + Croatia, Slovakia
    const slNowRow = c => s => {
        const [t0, en, ko, from = c] = s.split('|');
        if (t0.includes('>')) { const [t, pm, pf] = t0.split('>'); return { t, pm, pf, en, ko, from }; }
        const [t, tf] = t0.split('/');
        return tf ? { t, tf, en, ko, from } : { t, en, ko, from };
    };
    const CZECH_NOW = {
        cz: {
            m: [
                'Jakub|held by the heel|발꿈치를 잡은 이|he', 'Matyáš|gift of God|하느님의 선물|he', 'Jan|God is gracious|하느님은 자비로우시다|he',
                'Adam|man, earth|사람·흙|he', 'Matěj|gift of God|하느님의 선물|he', 'David|beloved|사랑받는|he', 'Tomáš|twin|쌍둥이|ar',
                'Vojtěch|joy of the army|군대의 기쁨|sl', 'Filip|lover of horses|말을 사랑하는 이|gr', 'Lukáš|man from Lucania|루카니아 사람|la',
                'Ondřej|manly|사내다운|gr', 'Šimon|he has heard|그가 들으셨다|he', 'Daniel|God is my judge|하느님은 나의 심판관|he',
                'Antonín|Roman family name|로마 가문 이름|la', 'František|Frankish, free|프랑크 사람·자유로운|la', 'Kryštof|bearing Christ|그리스도를 짊어진 이|gr',
                'Martin|of Mars|마르스의|la', 'Petr|rock|바위|gr', 'Michal|who is like God|누가 하느님과 같으랴|he', 'Josef|God will add|하느님이 더하시리라|he',
                'Jiří|farmer|농부|gr', 'Pavel|small|작은|la', 'Jaroslav|fierce glory|거센 영광|sl', 'Miroslav|peace and glory|평화와 영광|sl',
                'Zdeněk|glory that stays here|여기 머무는 영광|sl', 'Václav|more glory|더 큰 영광|sl', 'Karel|free man|자유로운 사람|ge',
                'Milan|dear, gracious|다정한·사랑스러운|sl', 'Vladimír|rule of the world|세상을 다스리는|sl', 'Ladislav|rule of glory|영광으로 다스리는 이|sl',
                'Stanislav|becoming glorious|영광스러워지는|sl', 'Roman|Roman|로마 사람|la', 'Marek|of Mars, from Marcus|마르스의(마르쿠스)|la',
                'Radek|glad|기쁜|sl', 'Luboš|love|사랑|sl', 'Lubomír|love and peace|사랑과 평화|sl', 'Bohumil|dear to God|하느님께 사랑받는|sl',
                'Bohuslav|glory of God|하느님의 영광|sl', 'Zbyněk|one who drives away anger|노여움을 쫓는 이|sl', 'Vít|life, from Vitus|생명(비투스)|la',
                'Štěpán|crown|왕관|gr', 'Mikuláš|victory of the people|백성의 승리|gr', 'Tadeáš|big-hearted|마음이 넓은|ar', 'Viktor|winner|이긴 이|la',
                'Dominik|of the Lord|주님의|la', 'Teodor|gift of God|하느님의 선물|gr', 'Kamil|helper at the rites|제사를 돕는 이|la',
                'Vilém|will and helmet|뜻과 투구|ge', 'Ludvík|famous in battle|싸움에서 이름난|ge', 'Jindřich|ruler of the home|집안의 주인|ge',
                'Hynek|ruler of the home, from Jindřich|집안의 주인(인드르지흐)|ge', 'Oldřich|rich ruler|부유한 통치자|ge', 'Bořivoj|fighting warrior|싸우는 전사|sl',
                'Přemysl|thoughtful|생각 깊은|sl', 'Dalibor|fighter from afar|멀리서 온 싸움꾼|sl', 'Rostislav|growing glory|자라는 영광|sl',
                'Vratislav|glory that returns|돌아오는 영광|sl', 'Kristián|Christian|그리스도인|gr', 'Sebastián|venerable|존경받는|gr',
                'Patrik|nobleman|귀족|la', 'Robert|bright fame|빛나는 명성|ge', 'Richard|strong ruler|강한 통치자|ge', 'Igor|guarded warrior|지켜 주는 전사|no',
                'Ivo|yew tree|주목나무|ge', 'Matouš|gift of God|하느님의 선물|he', 'Vavřinec|from Laurentum|라우렌툼 출신|la', 'Benedikt|blessed|복받은|la',
                'Blažej|lisping|혀짤배기|la', 'Ignác|fiery|불 같은|la', 'Augustin|venerable|존엄한|la', 'Alois|famous warrior|이름난 전사|ge',
                'Emil|eager|애쓰는 이|la', 'Jonáš|dove|비둘기|he', 'Eliáš|my God is the Lord|나의 하느님은 주님|he', 'Samuel|name of God|하느님의 이름|he',
                'Tobiáš|God is good|하느님은 선하시다|he', 'Albert|noble and bright|고귀하고 빛나는|ge', 'Leoš|lion|사자|gr', 'Čeněk|conquering, from Vincenc|이기는(빈첸츠)|la',
                'Bartoloměj|son of Talmai|탈마이의 아들|ar', 'Erik|ruler forever|영원한 통치자|no',
            ].map(slNowRow('cz')),
            f: [
                'Eliška|God is my oath, from Alžběta|하느님은 나의 맹세(알주베타)|he', 'Viktorie|victory|승리|la', 'Anna|grace|은총|he', 'Sofie|wisdom|지혜|gr',
                'Ema|whole, universal|온전한|ge', 'Adéla|noble|고귀한|ge', 'Natálie|Christmas, birthday|성탄·생일|la', 'Julie|of the Julii|율리우스 가문의|la',
                'Rozálie|rose|장미|la', 'Karolína|free woman|자유로운 여인|ge', 'Barbora|foreign|이방의|gr', 'Sára|princess|공주|he', 'Stella|star|별|la',
                'Anežka|pure, holy|순결한·거룩한|gr', 'Kristýna|Christian|그리스도인|gr', 'Tereza|harvester|수확하는 이|gr', 'Klára|bright, clear|밝은·맑은|la',
                'Lucie|light|빛|la', 'Kateřina|pure|순결한|gr', 'Veronika|bringing victory|승리를 가져오는|gr', 'Markéta|pearl|진주|gr',
                'Hana|grace|은총|he', 'Jana|God is gracious|하느님은 자비로우시다|he', 'Marie|Mary, Miriam|마리아·미리암|he', 'Petra|rock|바위|gr',
                'Lenka|woman of Magdala, from Magdalena|막달라 여인(막달레나)|he', 'Martina|of Mars|마르스의|la', 'Michaela|who is like God|누가 하느님과 같으랴|he',
                'Zuzana|lily|백합|he', 'Monika|counsellor|조언자|la', 'Eva|life|생명|he', 'Ivana|God is gracious|하느님은 자비로우시다|he', 'Věra|faith|믿음|sl',
                'Jaroslava|fierce glory|거센 영광|sl', 'Libuše|beloved|사랑받는', 'Ludmila|dear to the people|사람들에게 사랑받는|sl', 'Dagmar|day maiden|낮의 처녀|no',
                'Božena|blessed by God|하느님께 복받은|sl', 'Vlasta|homeland, power|고향·힘|sl', 'Zdeňka|glory that stays here|여기 머무는 영광|sl',
                'Jiřina|farmer|농부|gr', 'Alena|torch, from Helena|횃불(헬레나)|gr', 'Helena|torch, light|횃불·빛|gr', 'Irena|peace|평화|gr',
                'Jitka|praised, from Judita|찬양받는(유디타)|he', 'Blanka|white|흰|ge', 'Dana|God is my judge, from Daniela|하느님은 나의 심판관(다니엘라)|he',
                'Romana|Roman|로마 여인|la', 'Šárka|after a maiden of old tales|옛이야기 속 처녀에게서', 'Simona|she has heard|그가 들으셨다|he',
                'Gabriela|God is my strength|하느님은 나의 힘|he', 'Alžběta|God is my oath|하느님은 나의 맹세|he', 'Magdaléna|woman of Magdala|막달라 여인|he',
                'Johana|God is gracious|하느님은 자비로우시다|he', 'Valerie|strong|강한|la', 'Amálie|work|일|ge', 'Nikola|victory of the people|백성의 승리|gr',
                'Marta|lady|안주인|ar', 'Agáta|good|선한|gr', 'Bohumila|dear to God|하느님께 사랑받는|sl', 'Miroslava|peace and glory|평화와 영광|sl',
                'Radka|glad|기쁜|sl', 'Milada|young, gracious|젊고 다정한|sl', 'Olga|holy|거룩한|no', 'Kamila|helper at the rites|제사를 돕는 이|la',
                'Denisa|of Dionysus|디오니소스의|gr', 'Pavla|small|작은|la', 'Dominika|of the Lord|주님의|la', 'Emílie|eager|애쓰는 이|la',
                'Sabina|Sabine woman|사비니 여인|la', 'Antonie|Roman family name|로마 가문 이름|la', 'Josefína|God will add|하느님이 더하시리라|he',
                'Stanislava|becoming glorious|영광스러워지는|sl', 'Radmila|glad and dear|기쁘고 다정한|sl', 'Drahomíra|precious peace|귀한 평화|sl',
                'Nela|horn, from Kornelie|뿔(코르넬리에)|la', 'Daniela|God is my judge|하느님은 나의 심판관|he', 'Lada|harmony, dear|조화·다정한|sl',
            ].map(slNowRow('cz')),
            family: [
                'Novák/Nováková|newcomer|새로 온 사람', 'Svoboda/Svobodová|free man|자유로운 사람', 'Novotný/Novotná|newly settled farmer|새로 자리 잡은 농부',
                'Dvořák/Dvořáková|manor farmer|장원 농부', 'Černý/Černá|black|검은', 'Procházka/Procházková|walker|산책하는 사람', 'Kučera/Kučerová|curly-haired|곱슬머리',
                'Veselý/Veselá|cheerful|쾌활한', 'Horák/Horáková|highlander|산사람', 'Němec/Němcová|German|독일 사람', 'Pokorný/Pokorná|humble|겸손한',
                'Marek/Marková|son of Marek|마레크의 아들', 'Pospíšil/Pospíšilová|one who hurried|서두른 사람', 'Hájek/Hájková|little grove|작은 숲',
                'Jelínek/Jelínková|little deer|작은 사슴', 'Král/Králová|king|왕', 'Růžička/Růžičková|little rose|작은 장미', 'Beneš/Benešová|son of Benedikt|베네딕트의 아들',
                'Fiala/Fialová|violet|제비꽃', 'Sedláček/Sedláčková|little farmer|작은 농부', 'Doležal/Doležalová|one who lay down, idler|드러누운 사람·게으름뱅이',
                'Zeman/Zemanová|squire|시골 지주', 'Kolář/Kolářová|wheelwright|수레바퀴 장인', 'Navrátil/Navrátilová|one who came back|돌아온 사람',
                'Čermák/Čermáková|redstart|딱새', 'Urban/Urbanová|of the city, from Urban|도시의(우르반)', 'Vaněk/Vaňková|little Jan|작은 얀',
                'Blažek/Blažková|son of Blažej|블라제이의 아들', 'Kříž/Křížová|cross|십자가', 'Kovář/Kovářová|smith|대장장이', 'Bartoš/Bartošová|son of Bartoloměj|바르톨로메이의 아들',
                'Vlček/Vlčková|little wolf|작은 늑대', 'Polák/Poláková|Pole|폴란드 사람', 'Musil/Musilová|one who had to|해야만 했던 사람', 'Kopecký/Kopecká|from the hill|언덕 사람',
                'Šimek/Šimková|son of Šimon|시몬의 아들', 'Konečný/Konečná|at the end of the village|마을 끝에 사는 사람', 'Malý/Malá|small|작은',
                'Holub/Holubová|dove|비둘기', 'Štěpánek/Štěpánková|son of Štěpán|슈테판의 아들', 'Kadlec/Kadlecová|weaver|베 짜는 사람', 'Staněk/Staňková|son of Stanislav|스타니슬라프의 아들',
                'Dostál/Dostálová|one who got his share|제 몫을 받은 사람', 'Soukup/Soukupová|co-buyer|함께 산 사람', 'Šťastný/Šťastná|lucky|운 좋은',
                'Mareš/Marešová|son of Marek|마레크의 아들', 'Moravec/Moravcová|Moravian|모라비아 사람', 'Sýkora/Sýkorová|titmouse|박새', 'Tichý/Tichá|quiet|조용한',
                'Valenta/Valentová|son of Valentin|발렌틴의 아들', 'Vávra/Vávrová|son of Vavřinec|바브르지네츠의 아들', 'Matoušek/Matoušková|son of Matouš|마토우시의 아들',
                'Bláha/Bláhová|blessed, happy|복된·행복한', 'Říha/Říhová|son of Řehoř|르제호르시의 아들', 'Ševčík/Ševčíková|little shoemaker|작은 구두장이',
                'Bureš/Burešová|son of Burian|부리안의 아들', 'Hruška/Hrušková|pear|배', 'Mašek/Mašková|son of Tomáš|토마시의 아들', 'Pavlík/Pavlíková|little Pavel|작은 파벨',
                'Dušek/Dušková|little soul|작은 영혼', 'Janda/Jandová|son of Jan|얀의 아들', 'Hrubý/Hrubá|rough, big|거친·큰', 'Kratochvíl/Kratochvílová|pastime|심심풀이',
                'Vacek/Vacková|son of Václav|바츨라프의 아들', 'Sokol/Sokolová|falcon|매', 'Tůma/Tůmová|son of Tomáš|토마시의 아들', 'Kubát/Kubátová|son of Jakub|야쿠브의 아들',
                'Havlíček/Havlíčková|little Havel|작은 하벨', 'Skála/Skálová|rock|바위', 'Liška/Lišková|fox|여우', 'Bednář/Bednářová|cooper|통 만드는 사람',
                'Hanák/Hanáková|from the Haná|하나 지방 사람', 'Mach/Machová|son of Matěj|마테이의 아들', 'Kos/Kosová|blackbird|지빠귀', 'Vrba/Vrbová|willow|버드나무',
                'Zedník/Zedníková|mason|벽돌공', 'Sládek/Sládková|brewer|양조장이', 'Mlynář/Mlynářová|miller|방앗간 주인', 'Kozák/Kozáková|Cossack|코사크',
                'Krupa/Krupová|groats|곡식 낟알', 'Chalupa/Chalupová|cottage|오두막', 'Brabec/Brabcová|sparrow|참새', 'Šebek/Šebková|son of Šebestián|셰베스티안의 아들',
                'Kalina/Kalinová|guelder rose|백당나무', 'Toman/Tomanová|son of Tomáš|토마시의 아들', 'Paleček/Palečková|little thumb|작은 엄지',
                'Barták/Bartáková|son of Bartoloměj|바르톨로메이의 아들', 'Pešek/Pešková|son of Petr|페트르의 아들', 'Hudec/Hudcová|fiddler|바이올린 켜는 사람',
                'Zelenka/Zelenková|green one|푸른 것', 'Rybář/Rybářová|fisherman|어부', 'Šindelář/Šindelářová|shingle maker|지붕널 만드는 사람',
                'Kubíček/Kubíčková|little Jakub|작은 야쿠브', 'Jireš/Jirešová|son of Jiří|이르지의 아들', 'Hora/Horová|mountain|산', 'Vojtek/Vojtková|son of Vojtěch|보이테흐의 아들',
                'Mráz/Mrázová|frost|서리', 'Zíka/Zíková|siskin|검은머리방울새', 'Kopal/Kopalová|digger|땅 파는 사람', 'Klíma/Klímová|son of Kliment|클리멘트의 아들',
            ].map(slNowRow('cz')),
        },
    };
    // Real people (and the Czech "John Doe", Jan Novák) are left out.
    const CZ_NOW_NOT = new Set(['Jan Novák', 'Jana Nováková', 'Josef Novák', 'Jiří Novák', 'Václav Havel', 'Václav Klaus', 'Miloš Zeman', 'Petr Pavel',
        'Petr Fiala', 'Bohuslav Sobotka', 'Ludvík Svoboda', 'Edvard Beneš', 'Eduard Beneš', 'Jan Masaryk', 'Tomáš Masaryk', 'Jan Hus', 'Jan Palach',
        'Jaromír Jágr', 'Pavel Nedvěd', 'Petr Čech', 'Tomáš Rosický', 'Patrik Schick', 'Tomáš Souček', 'Dominik Hašek', 'David Pastrňák', 'Jakub Voráček',
        'Karel Gott', 'Lucie Bílá', 'Helena Vondráčková', 'Lucie Vondráčková', 'Marta Kubišová', 'Karel Kryl', 'Ester Ledecká', 'Petra Kvitová',
        'Karolína Plíšková', 'Kristýna Plíšková', 'Barbora Krejčíková', 'Markéta Vondroušová', 'Martina Navrátilová', 'Ivan Lendl', 'Tomáš Berdych',
        'Radek Štěpánek', 'Martina Sáblíková', 'Roman Šebrle', 'Jan Železný', 'Emil Zátopek', 'Dana Zátopková', 'Věra Čáslavská', 'Kateřina Neumannová',
        'Antonín Dvořák', 'Bedřich Smetana', 'Leoš Janáček', 'Bohuslav Martinů', 'Milan Kundera', 'Bohumil Hrabal', 'Karel Čapek', 'Josef Čapek',
        'Jaroslav Hašek', 'Jaroslav Seifert', 'Jan Neruda', 'Božena Němcová', 'Alfons Mucha', 'Miloš Forman', 'Jiří Menzel', 'Jan Švankmajer',
        'Zdeněk Svěrák', 'Jan Svěrák', 'Jan Werich', 'Libuše Šafránková', 'Jiřina Bohdalová', 'Vladimír Remek', 'Alexander Dubček', 'Klement Gottwald',
        'Emil Hácha', 'Ondřej Sokol', 'Petr Kolář', 'Michal David', 'Tereza Maxová', 'Otto Wichterle', 'Jaroslav Heyrovský', 'Pavel Kohout',
        'Josef Škvorecký', 'Václav Neckář', 'Andrej Babiš', 'Jiří Trnka', 'Alois Jirásek', 'Karel Havlíček', 'Ema Destinnová'].map(n => n.toLowerCase()));
    // A given name and a family name from the same name read like a joke (Petr Pešek, Jan Janda): kept apart.
    const CZ_KIN = ['Jan Jana Johana : jan vaněk vaňk', 'Petr Petra : petr pešek pešk', 'Pavel Pavla : pavl', 'Tomáš : tomá tůma tům toman mašek mašk',
        'Šimon Simona : šim', 'Jakub : jakub kub', 'Marek : mare mark', 'Matouš : matou', 'Matěj Matyáš : mach mate', 'Štěpán : štěpán', 'Stanislav Stanislava : stan',
        'Václav : vac', 'Benedikt : beneš', 'Blažej : blaž', 'Bartoloměj : bart', 'Vavřinec : vávr', 'Jiří Jiřina : jire', 'Vojtěch : vojt', 'Sebastián : šeb',
        'Kamil Kamila : kamil', 'Martin Martina : martin', 'Roman Romana : roman', 'Kalina : kalin', 'Urban : urban'];
    const CZ_KIN_STEMS = {};
    for (const g of CZ_KIN) { const [names, stems] = g.split(' : '); for (const n of names.split(' ')) CZ_KIN_STEMS[n.toLowerCase()] = stems.split(' '); }
    const czKin = (given, fam) => (CZ_KIN_STEMS[String(given).toLowerCase()] || []).some(s => String(fam).toLowerCase().includes(s));
    const RUSSIAN_NOW = {
        ru: {
            m: [
                'Mikhail>Mikhailovich>Mikhailovna|who is like God|누가 하느님과 같으랴|he', 'Aleksandr>Aleksandrovich>Aleksandrovna|defender of men|사람들을 지키는 이|gr',
                'Artyom>Artyomovich>Artyomovna|healthy, whole|건강한·온전한|gr', 'Matvei>Matveyevich>Matveyevna|gift of God|하느님의 선물|he',
                'Maksim>Maksimovich>Maksimovna|greatest|가장 큰|la', 'Timofei>Timofeyevich>Timofeyevna|honouring God|하느님을 공경하는|gr',
                'Ivan>Ivanovich>Ivanovna|God is gracious|하느님은 자비로우시다|he', 'Lev>Lvovich>Lvovna|lion|사자|gr', 'Mark>Markovich>Markovna|of Mars|마르스의|la',
                'Dmitry>Dmitriyevich>Dmitriyevna|of Demeter|데메테르의|gr', 'Daniil>Daniilovich>Daniilovna|God is my judge|하느님은 나의 심판관|he',
                'Kirill>Kirillovich>Kirillovna|lord|주인|gr', 'Yegor>Yegorovich>Yegorovna|farmer|농부|gr', 'Fyodor>Fyodorovich>Fyodorovna|gift of God|하느님의 선물|gr',
                'Roman>Romanovich>Romanovna|Roman|로마 사람|la', 'Nikita>Nikitich>Nikitichna|winner|이긴 이|gr', 'Arseny>Arsenyevich>Arsenyevna|manly|사내다운|gr',
                'Platon>Platonovich>Platonovna|broad|넓은|gr', 'Makar>Makarovich>Makarovna|blessed|복받은|gr', 'Gleb>Glebovich>Glebovna|heir of God|신의 상속자|no',
                'Zakhar>Zakharovich>Zakharovna|God has remembered|하느님이 기억하셨다|he', 'Ilya>Ilyich>Ilyinichna|my God is the Lord|나의 하느님은 주님|he',
                'Stepan>Stepanovich>Stepanovna|crown|왕관|gr', 'Miron>Mironovich>Mironovna|myrrh, fragrant oil|몰약·향유|gr',
                'Savely>Savelyevich>Savelyevna|asked for|간구한|he', 'Semyon>Semyonovich>Semyonovna|he has heard|그가 들으셨다|he',
                'Yakov>Yakovlevich>Yakovlevna|held by the heel|발꿈치를 잡은 이|he', 'Vladimir>Vladimirovich>Vladimirovna|rule of the world|세상을 다스리는|sl',
                'Sergei>Sergeyevich>Sergeyevna|Roman family name|로마 가문 이름|la', 'Nikolai>Nikolayevich>Nikolayevna|victory of the people|백성의 승리|gr',
                'Viktor>Viktorovich>Viktorovna|winner|이긴 이|la', 'Andrei>Andreyevich>Andreyevna|manly|사내다운|gr', 'Aleksei>Alekseyevich>Alekseyevna|defender|지키는 이|gr',
                'Yury>Yuryevich>Yuryevna|farmer|농부|gr', 'Anatoly>Anatolyevich>Anatolyevna|sunrise, the east|해돋이·동쪽|gr',
                'Valery>Valeryevich>Valeryevna|strong|강한|la', 'Gennady>Gennadyevich>Gennadyevna|noble|고귀한|gr', 'Vitaly>Vitalyevich>Vitalyevna|of life|생명의|la',
                'Yevgeny>Yevgenyevich>Yevgenyevna|well-born|좋은 집안에서 난|gr', 'Vasily>Vasilyevich>Vasilyevna|royal|왕다운|gr',
                'Grigory>Grigoryevich>Grigoryevna|watchful|깨어 있는|gr', 'Georgy>Georgiyevich>Georgiyevna|farmer|농부|gr', 'Arkady>Arkadyevich>Arkadyevna|from Arcadia|아르카디아 사람|gr',
                'Pavel>Pavlovich>Pavlovna|small|작은|la', 'Pyotr>Petrovich>Petrovna|rock|바위|gr', 'Oleg>Olegovich>Olegovna|holy|거룩한|no', 'Igor>Igorevich>Igorevna|guarded warrior|지켜 주는 전사|no',
                'Boris>Borisovich>Borisovna|fighter|싸우는 이|sl', 'Konstantin>Konstantinovich>Konstantinovna|steadfast|변함없는|la', 'Leonid>Leonidovich>Leonidovna|son of a lion|사자의 아들|gr',
                'Vadim>Vadimovich>Vadimovna|one who stirs up|부추기는 이|sl', 'Valentin>Valentinovich>Valentinovna|strong, healthy|강하고 건강한|la',
                'Denis>Denisovich>Denisovna|of Dionysus|디오니소스의|gr', 'Anton>Antonovich>Antonovna|Roman family name|로마 가문 이름|la',
                'Ruslan>Ruslanovich>Ruslanovna|lion|사자|tu', 'Timur>Timurovich>Timurovna|iron|쇠|tu', 'Vladislav>Vladislavovich>Vladislavovna|rule of glory|영광으로 다스리는 이|sl',
                'Yaroslav>Yaroslavovich>Yaroslavovna|fierce glory|거센 영광|sl', 'Svyatoslav>Svyatoslavovich>Svyatoslavovna|holy glory|거룩한 영광|sl',
                'Stanislav>Stanislavovich>Stanislavovna|becoming glorious|영광스러워지는|sl', 'Vyacheslav>Vyacheslavovich>Vyacheslavovna|more glory|더 큰 영광|sl',
                'Rostislav>Rostislavovich>Rostislavovna|growing glory|자라는 영광|sl', 'Bogdan>Bogdanovich>Bogdanovna|given by God|하느님이 주신|sl',
                'Filipp>Filippovich>Filippovna|lover of horses|말을 사랑하는 이|gr', 'Prokhor>Prokhorovich>Prokhorovna|leader of the dance|춤을 이끄는 이|gr',
                'David>Davidovich>Davidovna|beloved|사랑받는|he', 'Rodion>Rodionovich>Rodionovna|hero, from Herodion|영웅(헤로디온)|gr',
                'Afanasy>Afanasyevich>Afanasyevna|immortal|죽지 않는|gr', 'Yefim>Yefimovich>Yefimovna|kindly|상냥한|gr', 'Taras>Tarasovich>Tarasovna|restless|들썩이는|gr',
                'Ignat>Ignatyevich>Ignatyevna|fiery|불 같은|la', 'Gavriil>Gavriilovich>Gavriilovna|God is my strength|하느님은 나의 힘|he',
                'Kuzma>Kuzmich>Kuzminichna|order, beauty|질서·아름다움|gr', 'Foma>Fomich>Fominichna|twin|쌍둥이|ar', 'Nazar>Nazarovich>Nazarovna|set apart|구별된|he',
                'Demyan>Demyanovich>Demyanovna|to tame|길들이는|gr', 'Elisei>Eliseyevich>Eliseyevna|God is salvation|하느님은 구원|he',
                'Tikhon>Tikhonovich>Tikhonovna|lucky|운 좋은|gr', 'Vsevolod>Vsevolodovich>Vsevolodovna|lord of all|모든 것을 다스리는|sl',
            ].map(slNowRow('ru')),
            f: [
                'Sofia|wisdom|지혜|gr', 'Eva|life|생명|he', 'Anna|grace|은총|he', 'Maria|Mary, Miriam|마리아·미리암|he', 'Viktoria|victory|승리|la',
                'Varvara|foreign|이방의|gr', 'Vasilisa|royal|왕다운|gr', 'Alisa|noble kind|고귀한 집안|ge', 'Polina|of Apollo|아폴론의|gr',
                'Miroslava|peace and glory|평화와 영광|sl', 'Yekaterina|pure|순결한|gr', 'Anastasia|resurrection|부활|gr', 'Darya|holding firm to good|좋은 것을 굳게 지키는 이|pe',
                'Ksenia|hospitality|손님 대접|gr', 'Arina|peace, from Irina|평화(이리나)|gr', 'Ulyana|of the Julii|율리우스 가문의|la', 'Taisia|of Isis|이시스의|gr',
                'Veronika|bringing victory|승리를 가져오는|gr', 'Yelena|torch, light|횃불·빛|gr', 'Olga|holy|거룩한|no', 'Tatiana|from Tatius|타티우스에게서|la',
                'Natalia|Christmas, birthday|성탄·생일|la', 'Svetlana|light|빛|sl', 'Lyudmila|dear to the people|사람들에게 사랑받는|sl', 'Irina|peace|평화|gr',
                'Marina|of the sea|바다의|la', 'Galina|calm|고요한|gr', 'Valentina|strong, healthy|강하고 건강한|la', 'Nadezhda|hope|희망', 'Lyubov|love|사랑',
                'Vera|faith|믿음', 'Lidia|woman of Lydia|리디아 여인|gr', 'Yulia|of the Julii|율리우스 가문의|la', 'Aleksandra|defender of men|사람들을 지키는 이|gr',
                'Margarita|pearl|진주|gr', 'Elizaveta|God is my oath|하느님은 나의 맹세|he', 'Kristina|Christian|그리스도인|gr', 'Tamara|date palm|대추야자|he',
                'Nina|grace, little one|은총·작은 아이|he', 'Larisa|seagull|갈매기|gr', 'Diana|divine|신성한|la', 'Yana|God is gracious|하느님은 자비로우시다|he',
                'Milana|dear|사랑스러운|sl', 'Zlata|golden|금빛|sl', 'Kira|lady|안주인|gr', 'Valeria|strong|강한|la', 'Angelina|messenger, angel|전령·천사|gr',
                'Yevgenia|well-born|좋은 집안에서 난|gr', 'Raisa|easy-going|느긋한|gr', 'Zoya|life|생명|gr', 'Antonina|Roman family name|로마 가문 이름|la',
                'Klavdia|Roman family name|로마 가문 이름|la', 'Zinaida|of Zeus|제우스의|gr', 'Lilia|lily|백합|la', 'Vlada|ruler|다스리는 이|sl',
                'Yaroslava|fierce glory|거센 영광|sl', 'Stefania|crown|왕관|gr', 'Agafya|good|선한|gr', 'Emilia|eager|애쓰는 이|la', 'Amelia|work|일|ge',
                'Nika|victory|승리|gr', 'Alina|noble|고귀한|ge', 'Lada|harmony, dear|조화·다정한|sl', 'Oksana|hospitality, from Ksenia|손님 대접(크세니야)|gr',
                'Inna|stream|시냇물|gr', 'Marfa|lady|안주인|ar', 'Pelageya|of the sea|바다의|gr', 'Yesenia|clear|맑은|he', 'Vladislava|rule of glory|영광으로 다스리는 이|sl',
                'Svyatoslava|holy glory|거룩한 영광|sl', 'Rimma|Roman woman|로마 여인|la', 'Lyubava|beloved|사랑받는|sl', 'Avdotya|good will|선한 뜻|gr',
                'Ustinya|just|올바른|la',
            ].map(slNowRow('ru')),
            family: [
                'Ivanov/Ivanova|son of Ivan|이반의 아들', 'Smirnov/Smirnova|son of the quiet one|조용한 이의 아들', 'Kuznetsov/Kuznetsova|son of the smith|대장장이의 아들',
                'Popov/Popova|son of the priest|사제의 아들', 'Vasilyev/Vasilyeva|son of Vasily|바실리의 아들', 'Petrov/Petrova|son of Pyotr|표트르의 아들',
                'Sokolov/Sokolova|falcon|매', 'Mikhailov/Mikhailova|son of Mikhail|미하일의 아들', 'Novikov/Novikova|son of the newcomer|새로 온 이의 아들',
                'Fyodorov/Fyodorova|son of Fyodor|표도르의 아들', 'Morozov/Morozova|frost|서리', 'Volkov/Volkova|wolf|늑대', 'Alekseyev/Alekseyeva|son of Aleksei|알렉세이의 아들',
                'Lebedev/Lebedeva|swan|백조', 'Semyonov/Semyonova|son of Semyon|세묜의 아들', 'Yegorov/Yegorova|son of Yegor|예고르의 아들', 'Pavlov/Pavlova|son of Pavel|파벨의 아들',
                'Kozlov/Kozlova|goat|염소', 'Stepanov/Stepanova|son of Stepan|스테판의 아들', 'Nikolayev/Nikolayeva|son of Nikolai|니콜라이의 아들', 'Orlov/Orlova|eagle|독수리',
                'Andreyev/Andreyeva|son of Andrei|안드레이의 아들', 'Makarov/Makarova|son of Makar|마카르의 아들', 'Nikitin/Nikitina|son of Nikita|니키타의 아들',
                'Zakharov/Zakharova|son of Zakhar|자하르의 아들', 'Zaitsev/Zaitseva|hare|산토끼', 'Solovyov/Solovyova|nightingale|꾀꼬리', 'Borisov/Borisova|son of Boris|보리스의 아들',
                'Yakovlev/Yakovleva|son of Yakov|야코프의 아들', 'Grigoryev/Grigoryeva|son of Grigory|그리고리의 아들', 'Romanov/Romanova|son of Roman|로만의 아들',
                'Vorobyov/Vorobyova|sparrow|참새', 'Sergeyev/Sergeyeva|son of Sergei|세르게이의 아들', 'Kuzmin/Kuzmina|son of Kuzma|쿠즈마의 아들', 'Frolov/Frolova|son of Frol|프롤의 아들',
                'Aleksandrov/Aleksandrova|son of Aleksandr|알렉산드르의 아들', 'Dmitriyev/Dmitriyeva|son of Dmitry|드미트리의 아들', 'Korolyov/Korolyova|king|왕',
                'Gusev/Guseva|goose|거위', 'Kiselyov/Kiselyova|kissel, sour jelly|키셀(신 젤리)', 'Ilyin/Ilyina|son of Ilya|일리야의 아들', 'Maksimov/Maksimova|son of Maksim|막심의 아들',
                'Polyakov/Polyakova|Pole|폴란드 사람', 'Sorokin/Sorokina|magpie|까치', 'Vinogradov/Vinogradova|vineyard|포도밭', 'Kovalyov/Kovalyova|smith|대장장이',
                'Belov/Belova|white|흰', 'Medvedev/Medvedeva|bear|곰', 'Antonov/Antonova|son of Anton|안톤의 아들', 'Tarasov/Tarasova|son of Taras|타라스의 아들',
                'Zhukov/Zhukova|beetle|딱정벌레', 'Baranov/Baranova|ram|숫양', 'Filippov/Filippova|son of Filipp|필립의 아들', 'Komarov/Komarova|mosquito|모기',
                'Davydov/Davydova|son of David|다비드의 아들', 'Belyayev/Belyayeva|fair one|하얀 이', 'Gerasimov/Gerasimova|son of Gerasim|게라심의 아들',
                'Bogdanov/Bogdanova|son of Bogdan|보그단의 아들', 'Osipov/Osipova|son of Osip|오시프의 아들', 'Sidorov/Sidorova|son of Sidor|시도르의 아들',
                'Matveyev/Matveyeva|son of Matvei|마트베이의 아들', 'Titov/Titova|son of Tit|티트의 아들', 'Markov/Markova|son of Mark|마르크의 아들',
                'Mironov/Mironova|son of Miron|미론의 아들', 'Krylov/Krylova|wing|날개', 'Kulikov/Kulikova|sandpiper|도요새', 'Karpov/Karpova|son of Karp|카르프의 아들',
                'Vlasov/Vlasova|son of Vlas|블라스의 아들', 'Melnikov/Melnikova|son of the miller|방앗간 주인의 아들', 'Denisov/Denisova|son of Denis|데니스의 아들',
                'Gavrilov/Gavrilova|son of Gavriil|가브릴의 아들', 'Tikhonov/Tikhonova|son of Tikhon|티혼의 아들', 'Kazakov/Kazakova|Cossack|코사크',
                'Afanasyev/Afanasyeva|son of Afanasy|아파나시의 아들', 'Danilov/Danilova|son of Danila|다닐라의 아들', 'Timofeyev/Timofeyeva|son of Timofei|티모페이의 아들',
                'Fomin/Fomina|son of Foma|포마의 아들', 'Chernov/Chernova|black|검은', 'Martynov/Martynova|son of Martyn|마르틴의 아들', 'Yefimov/Yefimova|son of Yefim|예핌의 아들',
                'Shcherbakov/Shcherbakova|gap-toothed|이 빠진', 'Nazarov/Nazarova|son of Nazar|나자르의 아들', 'Bykov/Bykova|bull|황소', 'Maslov/Maslova|butter|버터',
                'Rodionov/Rodionova|son of Rodion|로디온의 아들', 'Konovalov/Konovalova|horse-shoer|편자공', 'Lazarev/Lazareva|son of Lazar|라자르의 아들',
                'Voronin/Voronina|crow|까마귀', 'Klimov/Klimova|son of Klim|클림의 아들', 'Ponomaryov/Ponomaryova|son of the sexton|교회지기의 아들',
                'Golubev/Golubeva|dove|비둘기', 'Kudryavtsev/Kudryavtseva|curly-haired|곱슬머리', 'Prokhorov/Prokhorova|son of Prokhor|프로호르의 아들',
                'Zhuravlyov/Zhuravlyova|crane|두루미', 'Ovchinnikov/Ovchinnikova|son of the sheepskin maker|양가죽 장인의 아들', 'Sobolev/Soboleva|sable|검은담비',
                'Kolesnikov/Kolesnikova|son of the wheelwright|수레바퀴 장인의 아들', 'Goncharov/Goncharova|son of the potter|옹기장이의 아들', 'Kotov/Kotova|tomcat|수고양이',
                'Gromov/Gromova|thunder|천둥', 'Malyshev/Malysheva|little one|꼬마', 'Panov/Panova|lord|나리', 'Rumyantsev/Rumyantseva|ruddy|불그레한',
                'Biryukov/Biryukova|lone wolf|외톨이 늑대', 'Gorbunov/Gorbunova|hunchback|곱사등이', 'Galkin/Galkina|jackdaw|갈까마귀', 'Skvortsov/Skvortsova|starling|찌르레기',
                'Belousov/Belousova|white moustache|흰 콧수염', 'Knyazev/Knyazeva|prince|공후', 'Tsvetkov/Tsvetkova|little flower|작은 꽃', 'Kapustin/Kapustina|cabbage|양배추',
                'Uspensky/Uspenskaya|of the Dormition church|성모 안식 성당의', 'Voznesensky/Voznesenskaya|of the Ascension church|주님 승천 성당의',
                'Preobrazhensky/Preobrazhenskaya|of the Transfiguration church|주님 변모 성당의', 'Rozhdestvensky/Rozhdestvenskaya|of the Nativity church|성탄 성당의',
                'Chernykh|of the black ones|검은 사람들의', 'Belykh|of the white ones|흰 사람들의', 'Sedykh|of the grey-haired|흰머리 사람들의', 'Dolgikh|of the tall ones|키 큰 사람들의',
                'Kovalenko|son of the smith|대장장이의 아들', 'Bondarenko|son of the cooper|통 만드는 사람의 아들', 'Tkachenko|son of the weaver|베 짜는 사람의 아들',
            ].map(slNowRow('ru')),
        },
    };
    // The father's name as a Russian middle name, from every man's given name above (Ivan → Ivanovich / Ivanovna).
    const RU_PATRO = { m: [], f: [] };
    const RU_PATRO_FATHER = {};
    for (const x of RUSSIAN_NOW.ru.m) {
        RU_PATRO.m.push({ t: x.pm, en: `father's name (${x.t})`, ko: `아버지 이름 (${x.t})`, from: 'ru', patro: true });
        RU_PATRO.f.push({ t: x.pf, en: `father's name (${x.t})`, ko: `아버지 이름 (${x.t})`, from: 'ru', patro: true });
        RU_PATRO_FATHER[x.pm.toLowerCase()] = x.t; RU_PATRO_FATHER[x.pf.toLowerCase()] = x.t;
    }
    // Real people (and the Russian "John Doe", Ivan Ivanov / Ivan Petrov / Vasily Pupkin) are left out.
    const RU_NOW_NOT = new Set(['Ivan Ivanov', 'Ivan Petrov', 'Pyotr Petrov', 'Maria Ivanova', 'Vladimir Putin', 'Dmitry Medvedev', 'Daniil Medvedev',
        'Sergei Lavrov', 'Sergei Shoigu', 'Mikhail Gorbachev', 'Boris Yeltsin', 'Sergei Ivanov', 'Maria Zakharova', 'Sergei Sobyanin', 'Valentina Matviyenko',
        'Gennady Zyuganov', 'Vladimir Zhirinovsky', 'Aleksei Navalny', 'Yulia Navalnaya', 'Yevgeny Prigozhin', 'Igor Sechin', 'Mikhail Mishustin',
        'Lev Tolstoy', 'Fyodor Dostoevsky', 'Anton Chekhov', 'Aleksandr Pushkin', 'Mikhail Lermontov', 'Ivan Turgenev', 'Nikolai Gogol', 'Mikhail Bulgakov',
        'Aleksandr Solzhenitsyn', 'Ivan Krylov', 'Ivan Goncharov', 'Pyotr Tchaikovsky', 'Sergei Rachmaninoff', 'Dmitry Shostakovich', 'Igor Stravinsky',
        'Sergei Prokofiev', 'Mikhail Glinka', 'Modest Mussorgsky', 'Vasily Kandinsky', 'Ilya Repin', 'Kazimir Malevich', 'Andrei Rublev', 'Andrei Rublyov',
        'Yuri Gagarin', 'Valentina Tereshkova', 'Aleksei Leonov', 'Sergei Korolyov', 'Georgy Zhukov', 'Andrei Sakharov', 'Mikhail Kalashnikov',
        'Dmitry Mendeleev', 'Ivan Pavlov', 'Aleksandr Popov', 'Lev Landau', 'Grigory Perelman', 'Grigory Rasputin', 'Anna Pavlova', 'Galina Ulanova',
        'Maya Plisetskaya', 'Maria Sharapova', 'Svetlana Kuznetsova', 'Anastasia Myskina', 'Yelena Isinbayeva', 'Yelena Dementieva', 'Marat Safin',
        'Yevgeny Kafelnikov', 'Aleksandr Ovechkin', 'Yevgeni Malkin', 'Yevgeny Malkin', 'Pavel Datsyuk', 'Ilya Kovalchuk', 'Andrei Arshavin',
        'Igor Akinfeev', 'Artyom Dzyuba', 'Aleksandr Karelin', 'Yevgeny Plushenko', 'Alina Zagitova', 'Alina Kabaeva', 'Garry Kasparov',
        'Anatoly Karpov', 'Vladimir Kramnik', 'Mikhail Tal', 'Anna Netrebko', 'Natalia Vodianova', 'Irina Shayk', 'Ksenia Sobchak', 'Alla Pugacheva',
        'Valery Gergiev', 'Nikita Mikhalkov', 'Andrei Tarkovsky', 'Fyodor Bondarchuk', 'Sergei Eisenstein', 'Konstantin Khabensky', 'Danila Kozlovsky',
        'Pavel Durov', 'Nikolai Durov', 'Viktor Tsoi', 'Leonid Brezhnev', 'Nikita Khrushchev', 'Yuri Andropov', 'Aleksandr Kerensky', 'Aleksandr Nevsky',
        'Vasily Pupkin', 'Tatiana Golikova', 'Svetlana Alexievich', 'Olga Smirnova', 'Aleksandr Kuznetsov', 'Ivan Sokolov', 'Andrei Kolmogorov',
        'Nikolai Rimsky-Korsakov', 'Yevgeny Onegin', 'Ilya Muromets', 'Mikhail Kutuzov', 'Aleksandr Suvorov', 'Ivan Susanin', 'Vasily Chapayev',
        'Valery Chkalov', 'Aleksei Stakhanov', 'Pavel Morozov', 'Savva Morozov', 'Gherman Titov', 'Yuri Andreyev'].map(n => n.toLowerCase()));
    // A given name (or the father's name) and a family name from the same name read like a joke (Pyotr Petrov) or like
    // the Russian "John Doe" (Ivan Ivanovich Ivanov): kept apart.
    const RU_KIN = ['Ivan : ivan', 'Pyotr : petr pyotr', 'Pavel : pavl', 'Mikhail : mikha', 'Aleksei : aleksey', 'Aleksandr Aleksandra : aleksandr',
        'Nikolai : nikola', 'Fyodor : fyodor fedor', 'Semyon : semyon', 'Yegor : yegor', 'Stepan Stefania : stepan', 'Andrei : andre', 'Makar : makar',
        'Nikita : nikit', 'Zakhar : zakhar', 'Boris : boris', 'Yakov : yakov', 'Grigory : grigor', 'Roman : roman', 'Sergei : serge', 'Kuzma : kuzm',
        'Ilya : ilyin', 'Maksim : maksim', 'Anton Antonina : anton', 'Taras : taras', 'Filipp : filipp', 'David : davyd', 'Bogdan : bogdan', 'Mark : mark',
        'Matvei : matve', 'Denis : denis', 'Daniil : danil', 'Timofei : timofe', 'Yefim : yefim', 'Lev : levin', 'Kirill : kiril', 'Dmitry : dmitri',
        'Vasily Vasilisa : vasil', 'Miron : miron', 'Rodion : rodion', 'Prokhor : prokhor', 'Afanasy : afanas', 'Foma : fomin', 'Nazar : nazar',
        'Tikhon : tikhon', 'Gavriil : gavril', 'Lazar : lazar'];
    const RU_KIN_STEMS = {};
    for (const g of RU_KIN) { const [names, stems] = g.split(' : '); for (const n of names.split(' ')) RU_KIN_STEMS[n.toLowerCase()] = stems.split(' '); }
    const ruKin = (given, fam) => {
        const g = String(given).toLowerCase();
        const stems = RU_KIN_STEMS[g] || RU_KIN_STEMS[String(RU_PATRO_FATHER[g] || '').toLowerCase()] || [];
        return stems.some(s => String(fam).toLowerCase().includes(s));
    };
    // ---------- v0.2.108: Slavic "Today" — Ukraine, Serbia and Bulgaria, as three more chips ----------
    // Ukrainian names are in Latin letters the way Ukraine writes them in passports (Oleksandr, Andrii, Mykola, Olena, Kyiv style);
    // a woman's family name: -skyi → -ska, -yi → -a (Kovalskyi / Kovalska, Chornyi / Chorna); -enko, -uk, -chuk stay the same.
    // Serbian names keep their Latin letters (Đorđe, Jovanović); -ić is the same for a man and a woman.
    // Bulgarian names are in the official Latin letters (Georgi, Hristo, Zhivko); a woman's family name: -ov / -ev + a.
    // A Ukrainian or Bulgarian middle name is the father's name, as in Russia (Oleksandrovych / Oleksandrivna;
    // Bulgarian Georgiev / Georgieva — the same form as a family name, so the two are never the same name).
    const UKRAINIAN_NOW = {
        ua: {
            m: [
                'Oleksandr>Oleksandrovych>Oleksandrivna|defender of men|사람들을 지키는 이|gr', 'Andrii>Andriiovych>Andriivna|manly|사내다운|gr',
                'Dmytro>Dmytrovych>Dmytrivna|of Demeter|데메테르의|gr', 'Serhii>Serhiiovych>Serhiivna|Roman family name|로마 가문 이름|la',
                'Volodymyr>Volodymyrovych>Volodymyrivna|rule of the world|세상을 다스리는|sl', 'Oleksii>Oleksiiovych>Oleksiivna|defender|지키는 이|gr',
                'Mykola>Mykolaiovych>Mykolaivna|victory of the people|백성의 승리|gr', 'Ivan>Ivanovych>Ivanivna|God is gracious|하느님은 자비로우시다|he',
                'Yurii>Yuriiovych>Yuriivna|farmer|농부|gr', 'Vasyl>Vasylovych>Vasylivna|royal|왕다운|gr', 'Petro>Petrovych>Petrivna|rock|바위|gr',
                'Pavlo>Pavlovych>Pavlivna|small|작은|la', 'Mykhailo>Mykhailovych>Mykhailivna|who is like God|누가 하느님과 같으랴|he',
                'Viktor>Viktorovych>Viktorivna|winner|이긴 이|la', 'Ihor>Ihorovych>Ihorivna|guarded warrior|지켜 주는 전사|no', 'Oleh>Olehovych>Olehivna|holy|거룩한|no',
                'Yaroslav>Yaroslavovych>Yaroslavivna|fierce glory|거센 영광|sl', 'Bohdan>Bohdanovych>Bohdanivna|given by God|하느님이 주신|sl',
                'Taras>Tarasovych>Tarasivna|restless|들썩이는|gr', 'Ostap>Ostapovych>Ostapivna|steadfast, from Eustathius|굳건한(에우스타티오스)|gr',
                'Roman>Romanovych>Romanivna|Roman|로마 사람|la', 'Maksym>Maksymovych>Maksymivna|greatest|가장 큰|la',
                'Artem>Artemovych>Artemivna|healthy, whole|건강한·온전한|gr', 'Denys>Denysovych>Denysivna|of Dionysus|디오니소스의|gr',
                'Yevhen>Yevhenovych>Yevhenivna|well-born|좋은 집안에서 난|gr', 'Vitalii>Vitaliiovych>Vitaliivna|of life|생명의|la',
                'Anatolii>Anatoliiovych>Anatoliivna|sunrise, the east|해돋이·동쪽|gr', 'Valerii>Valeriiovych>Valeriivna|strong|강한|la',
                'Mykyta>Mykytovych>Mykytivna|winner|이긴 이|gr', 'Matvii>Matviiovych>Matviivna|gift of God|하느님의 선물|he',
                'Tymofii>Tymofiiovych>Tymofiivna|honouring God|하느님을 공경하는|gr', 'Danylo>Danylovych>Danylivna|God is my judge|하느님은 나의 심판관|he',
                'Kyrylo>Kyrylovych>Kyrylivna|lord|주인|gr', 'Marko>Markovych>Markivna|of Mars|마르스의|la', 'Nazar>Nazarovych>Nazarivna|set apart|구별된|he',
                'Arsenii>Arseniiovych>Arseniivna|manly|사내다운|gr', 'Yehor>Yehorovych>Yehorivna|farmer|농부|gr', 'Platon>Platonovych>Platonivna|broad|넓은|gr',
                'Zakhar>Zakharovych>Zakharivna|God has remembered|하느님이 기억하셨다|he', 'Davyd>Davydovych>Davydivna|beloved|사랑받는|he',
                'Sviatoslav>Sviatoslavovych>Sviatoslavivna|holy glory|거룩한 영광|sl', 'Stanislav>Stanislavovych>Stanislavivna|becoming glorious|영광스러워지는|sl',
                'Vladyslav>Vladyslavovych>Vladyslavivna|rule of glory|영광으로 다스리는 이|sl', 'Rostyslav>Rostyslavovych>Rostyslavivna|growing glory|자라는 영광|sl',
                'Myroslav>Myroslavovych>Myroslavivna|peace and glory|평화와 영광|sl', 'Liubomyr>Liubomyrovych>Liubomyrivna|love and peace|사랑과 평화|sl',
                'Orest>Orestovych>Orestivna|of the mountains|산의|gr', 'Semen>Semenovych>Semenivna|he has heard|그가 들으셨다|he',
                'Hennadii>Hennadiiovych>Hennadiivna|noble|고귀한|gr', 'Leonid>Leonidovych>Leonidivna|son of a lion|사자의 아들|gr',
                'Borys>Borysovych>Borysivna|fighter|싸우는 이|sl', 'Anton>Antonovych>Antonivna|Roman family name|로마 가문 이름|la',
                'Kostiantyn>Kostiantynovych>Kostiantynivna|steadfast|변함없는|la', 'Vadym>Vadymovych>Vadymivna|one who stirs up|부추기는 이|sl',
                'Ruslan>Ruslanovych>Ruslanivna|lion|사자|tu', 'Tymur>Tymurovych>Tymurivna|iron|쇠|tu', 'Illia>Illich>Illivna|my God is the Lord|나의 하느님은 주님|he',
                'Stepan>Stepanovych>Stepanivna|crown|왕관|gr', 'Fedir>Fedorovych>Fedorivna|gift of God|하느님의 선물|gr',
                'Hryhorii>Hryhorovych>Hryhorivna|watchful|깨어 있는|gr', 'Yakiv>Yakovych>Yakivna|held by the heel|발꿈치를 잡은 이|he',
                'Makar>Makarovych>Makarivna|blessed|복받은|gr', 'Lev>Lvovych>Lvivna|lion|사자|gr', 'Yosyp>Yosypovych>Yosypivna|God will add|하느님이 더하시리라|he',
                'Vsevolod>Vsevolodovych>Vsevolodivna|lord of all|모든 것을 다스리는|sl', 'Severyn>Severynovych>Severynivna|stern|엄격한|la',
                'Ustym>Ustymovych>Ustymivna|just, from Justin|올바른(유스티누스)|la', 'Tykhon>Tykhonovych>Tykhonivna|lucky|운 좋은|gr',
                'Omelian>Omelianovych>Omelianivna|eager, from Aemilianus|애쓰는(아이밀리아누스)|la', 'Klym>Klymovych>Klymivna|merciful, from Clement|자비로운(클레멘스)|la',
                'Lukian>Lukianovych>Lukianivna|light|빛|la', 'Demian>Demianovych>Demianivna|to tame|길들이는|gr',
                'Zinovii>Zinoviiovych>Zinoviivna|life of Zeus|제우스의 생명|gr', 'Valentyn>Valentynovych>Valentynivna|strong, healthy|강하고 건강한|la',
                'Pylyp>Pylypovych>Pylypivna|lover of horses|말을 사랑하는 이|gr', 'Viacheslav>Viacheslavovych>Viacheslavivna|more glory|더 큰 영광|sl',
                'Heorhii>Heorhiiovych>Heorhiivna|farmer|농부|gr', 'Mstyslav>Mstyslavovych>Mstyslavivna|vengeance and glory|복수와 영광|sl',
            ].map(slNowRow('ua')),
            f: [
                'Sofiia|wisdom|지혜|gr', 'Anna|grace|은총|he', 'Mariia|Mary, Miriam|마리아·미리암|he', 'Solomiia|peace|평화|he', 'Zlata|golden|금빛|sl',
                'Viktoriia|victory|승리|la', 'Veronika|bringing victory|승리를 가져오는|gr', 'Anastasiia|resurrection|부활|gr', 'Kateryna|pure|순결한|gr',
                'Yuliia|of the Julii|율리우스 가문의|la', 'Oleksandra|defender of men|사람들을 지키는 이|gr', 'Olena|torch, light|횃불·빛|gr', 'Iryna|peace|평화|gr',
                'Oksana|hospitality|손님 대접|gr', 'Nataliia|Christmas, birthday|성탄·생일|la', 'Tetiana|from Tatius|타티우스에게서|la', 'Svitlana|light|빛|sl',
                'Liudmyla|dear to the people|사람들에게 사랑받는|sl', 'Halyna|calm|고요한|gr', 'Nadiia|hope|희망|sl', 'Liubov|love|사랑|sl', 'Vira|faith|믿음|sl',
                'Larysa|citadel|성채|gr', 'Lesia|defender of men, from Oleksandra|사람들을 지키는 이(올렉산드라)|gr', 'Khrystyna|Christian|그리스도인|gr',
                'Daryna|holding firm to good|좋은 것을 굳게 지키는 이|pe', 'Yaroslava|fierce glory|거센 영광|sl', 'Myroslava|peace and glory|평화와 영광|sl',
                'Bohdana|given by God|하느님이 주신|sl', 'Uliana|of the Julii|율리우스 가문의|la', 'Vasylyna|royal|왕다운|gr', 'Alina|noble|고귀한|ge', 'Diana|divine|신성한|la',
                'Polina|of Apollo|아폴론의|gr', 'Valeriia|strong|강한|la', 'Karyna|dear|사랑스러운|la', 'Marharyta|pearl|진주|gr', 'Yevheniia|well-born|좋은 집안에서 난|gr',
                'Olha|holy|거룩한|no', 'Zoriana|star, dawn|별·새벽|sl', 'Roksolana|Ruthenian woman|루테니아 여인|la', 'Melaniia|dark|검은|gr', 'Yeva|life|생명|he',
                'Emiliia|eager|애쓰는 이|la', 'Varvara|foreign|이방의|gr', 'Liliia|lily|백합|la', 'Antonina|Roman family name|로마 가문 이름|la', 'Hanna|grace|은총|he',
                'Kira|lady|안주인|gr', 'Taisiia|of Isis|이시스의|gr', 'Stefaniia|crown|왕관|gr', 'Orysia|peace, from Iryna|평화(이리나)|gr', 'Ustyna|just|올바른|la',
                'Ivanna|God is gracious|하느님은 자비로우시다|he', 'Yana|God is gracious|하느님은 자비로우시다|he', 'Mariana|of Marius|마리우스의|la',
                'Valentyna|strong, healthy|강하고 건강한|la', 'Ruslana|lion|사자|tu', 'Snizhana|snowy|눈 같은|sl', 'Maryna|of the sea|바다의|la',
                'Kseniia|hospitality|손님 대접|gr', 'Dariia|holding firm to good|좋은 것을 굳게 지키는 이|pe', 'Adriana|from Hadria|하드리아 출신|la', 'Marta|lady|안주인|ar',
                'Raisa|easy-going|느긋한|gr', 'Lidiia|woman of Lydia|리디아 여인|gr', 'Yaryna|peace, from Iryna|평화(이리나)|gr', 'Vladyslava|rule of glory|영광으로 다스리는 이|sl',
                'Stanislava|becoming glorious|영광스러워지는|sl', 'Tamara|date palm|대추야자|he', 'Lada|harmony, dear|조화·다정한|sl', 'Zlatoslava|golden glory|금빛 영광|sl',
                'Bozhena|blessed by God|하느님께 복받은|sl',
            ].map(slNowRow('ua')),
            family: [
                'Shevchenko|son of the shoemaker|구두장이의 아들', 'Kovalenko|son of the smith|대장장이의 아들', 'Bondarenko|son of the cooper|통 만드는 사람의 아들',
                'Tkachenko|son of the weaver|베 짜는 사람의 아들', 'Kravchenko|son of the tailor|재단사의 아들', 'Kovalchuk|son of the smith|대장장이의 아들',
                'Boiko|lively one|활달한 사람', 'Oliinyk|oil presser|기름 짜는 사람', 'Shevchuk|son of the shoemaker|구두장이의 아들', 'Koval|smith|대장장이',
                'Polishchuk|son of a man from Polissia|폴리시아 사람의 아들', 'Bondar|cooper|통 만드는 사람', 'Tkachuk|son of the weaver|베 짜는 사람의 아들', 'Moroz|frost|서리',
                'Marchenko|son of Marko|마르코의 아들', 'Lysenko|son of the fox|여우의 아들', 'Rudenko|son of the red-haired one|빨간 머리의 아들',
                'Savchenko|son of Sava|사바의 아들', 'Petrenko|son of Petro|페트로의 아들', 'Kravchuk|son of the tailor|재단사의 아들', 'Klymenko|son of Klym|클림의 아들',
                'Pavlenko|son of Pavlo|파블로의 아들', 'Savchuk|son of Sava|사바의 아들', 'Kuzmenko|son of Kuzma|쿠즈마의 아들', 'Ponomarenko|son of the sexton|교회지기의 아들',
                'Vasylenko|son of Vasyl|바실의 아들', 'Levchenko|son of Lev|레우의 아들', 'Kharchenko|son of Kharko|하르코의 아들', 'Karpenko|son of Karp|카르프의 아들',
                'Sydorenko|son of Sydir|시디르의 아들', 'Pavliuk|son of Pavlo|파블로의 아들', 'Melnyk|miller|방앗간 주인', 'Melnychuk|son of the miller|방앗간 주인의 아들',
                'Kostenko|son of Kost|코스트의 아들', 'Hrytsenko|son of Hryts|흐리츠의 아들', 'Romaniuk|son of Roman|로만의 아들', 'Martyniuk|son of Martyn|마르틴의 아들',
                'Kushnir|furrier|모피장이', 'Fedorenko|son of Fedir|페디르의 아들', 'Panchenko|son of Panko|판코의 아들', 'Yurchenko|son of Yurko|유르코의 아들',
                'Nazarenko|son of Nazar|나자르의 아들', 'Prykhodko|newcomer|새로 온 사람', 'Lytvynenko|son of a Lithuanian|리투아니아 사람의 아들', 'Lytvyn|Lithuanian|리투아니아 사람',
                'Kozak|Cossack|코사크', 'Didenko|son of the grandfather|할아버지의 아들', 'Hnatiuk|son of Hnat|흐나트의 아들', 'Mazur|Masovian|마조프셰 사람', 'Holub|dove|비둘기',
                'Soroka|magpie|까치', 'Zhuk|beetle|딱정벌레', 'Vovk|wolf|늑대', 'Hrabovskyi/Hrabovska|from the hornbeam place|서어나무 마을 사람',
                'Kovalskyi/Kovalska|from the smiths\' village|대장장이 마을 사람', 'Ostrovskyi/Ostrovska|from the island place|섬 마을 사람',
                'Zalizniak|ironworker|쇠 다루는 사람', 'Bilyk|white one|흰 사람', 'Chornyi/Chorna|black|검은', 'Bilyi/Bila|white|흰', 'Demchenko|son of Demko|뎀코의 아들',
                'Yakovenko|son of Yakiv|야키우의 아들', 'Danyliuk|son of Danylo|다닐로의 아들', 'Bilous|white-whiskered|흰 수염', 'Zinchenko|son of Zinko|진코의 아들',
                'Tymoshenko|son of Tymish|티미시의 아들', 'Dovzhenko|son of the tall one|키 큰 사람의 아들', 'Mykhailenko|son of Mykhailo|미하일로의 아들',
                'Stepanenko|son of Stepan|스테판의 아들', 'Matviienko|son of Matvii|마트비의 아들', 'Ostapenko|son of Ostap|오스타프의 아들', 'Hordiienko|son of Hordii|호르디의 아들',
                'Kyrylenko|son of Kyrylo|키릴로의 아들', 'Ihnatenko|son of Ihnat|이흐나트의 아들', 'Ivaniuk|son of Ivan|이반의 아들', 'Stepaniuk|son of Stepan|스테판의 아들',
                'Vasylchuk|son of Vasyl|바실의 아들', 'Oleksiuk|son of Oleksa|올렉사의 아들', 'Lukianenko|son of Lukian|루키안의 아들', 'Ruban|woodcutter|나무꾼', 'Sych|owl|올빼미',
                'Kulyk|sandpiper|도요새', 'Horobets|sparrow|참새', 'Shpak|starling|찌르레기', 'Honchar|potter|옹기장이', 'Honcharenko|son of the potter|옹기장이의 아들',
                'Shvets|shoemaker|구두장이', 'Kolesnyk|wheelwright|수레바퀴 장인', 'Rybak|fisherman|어부', 'Kravets|tailor|재단사', 'Tkach|weaver|베 짜는 사람',
                'Ostapchuk|son of Ostap|오스타프의 아들', 'Tarasenko|son of Taras|타라스의 아들', 'Tarasiuk|son of Taras|타라스의 아들', 'Ivashchenko|son of Ivashko|이바시코의 아들',
                'Pylypenko|son of Pylyp|필립의 아들', 'Zakharchenko|son of Zakhar|자하르의 아들', 'Prokopenko|son of Prokip|프로키프의 아들', 'Zhuravel|crane|두루미',
                'Shapoval|felt maker|펠트 장인', 'Antoniuk|son of Anton|안톤의 아들', 'Mykytiuk|son of Mykyta|미키타의 아들', 'Shcherbak|gap-toothed|이 빠진 사람',
                'Yatsenko|son of Yats|야츠의 아들', 'Senchenko|son of Senko|센코의 아들', 'Kostiuk|son of Kost|코스트의 아들', 'Fedoriuk|son of Fedir|페디르의 아들',
                'Dmytrenko|son of Dmytro|드미트로의 아들', 'Dmytruk|son of Dmytro|드미트로의 아들', 'Nesterenko|son of Nestor|네스토르의 아들', 'Yaremchuk|son of Yarema|야레마의 아들',
                'Vlasenko|son of Vlas|블라스의 아들',
            ].map(slNowRow('ua')),
        },
    };
    const SERBIAN_NOW = {
        rs: {
            m: [
                'Luka|man from Lucania|루카니아 사람|la', 'Stefan|crown|왕관|gr', 'Lazar|God has helped|하느님이 도우셨다|he', 'Nikola|victory of the people|백성의 승리|gr',
                'Vuk|wolf|늑대|sl', 'Aleksandar|defender of men|사람들을 지키는 이|gr', 'Andrej|manly|사내다운|gr', 'Mihajlo|who is like God|누가 하느님과 같으랴|he',
                'Petar|rock|바위|gr', 'Marko|of Mars|마르스의|la', 'Filip|lover of horses|말을 사랑하는 이|gr', 'Đorđe|farmer|농부|gr', 'Dušan|soul|영혼|sl',
                'Miloš|dear, gracious|다정한·사랑스러운|sl', 'Nemanja|one who has nothing|가진 것 없는 이|sl', 'Ognjen|fiery|불 같은|sl', 'Strahinja|fearsome|두려움을 주는|sl',
                'Vasilije|royal|왕다운|gr', 'David|beloved|사랑받는|he', 'Pavle|small|작은|la', 'Jovan|God is gracious|하느님은 자비로우시다|he',
                'Milan|dear, gracious|다정한·사랑스러운|sl', 'Nenad|unexpected|뜻밖의|sl', 'Dragan|dear|소중한|sl', 'Zoran|dawn|새벽|sl', 'Goran|mountain man|산사람|sl',
                'Dejan|doer|하는 이|sl', 'Ivan|God is gracious|하느님은 자비로우시다|he', 'Igor|guarded warrior|지켜 주는 전사|no', 'Bojan|fighter|싸우는 이|sl',
                'Branislav|glorious defender|영광스러운 수호자|sl', 'Slobodan|free|자유로운|sl', 'Zdravko|healthy|건강한|sl', 'Radovan|glad|기쁜|sl',
                'Predrag|very dear|아주 소중한|sl', 'Miroslav|peace and glory|평화와 영광|sl', 'Vladimir|rule of the world|세상을 다스리는|sl', 'Dragoljub|dear love|소중한 사랑|sl',
                'Milorad|dear and glad|다정하고 기쁜|sl', 'Velimir|great peace|큰 평화|sl', 'Darko|gift|선물|sl',
                'Saša|defender of men, from Aleksandar|사람들을 지키는 이(알렉산다르)|gr', 'Veljko|great|큰|sl', 'Danilo|God is my judge|하느님은 나의 심판관|he',
                'Janko|God is gracious, from Jovan|하느님은 자비로우시다(요반)|he', 'Mateja|gift of God|하느님의 선물|he', 'Teodor|gift of God|하느님의 선물|gr',
                'Konstantin|steadfast|변함없는|la', 'Aleksa|defender, from Aleksandar|지키는 이(알렉산다르)|gr', 'Milutin|dear|다정한|sl', 'Radoslav|glad glory|기쁜 영광|sl',
                'Svetozar|light of the dawn|새벽빛|sl', 'Tihomir|quiet peace|고요한 평화|sl', 'Ljubomir|love and peace|사랑과 평화|sl', 'Momčilo|young lad|젊은이|sl',
                'Novak|newcomer|새로 온 사람|sl', 'Siniša|son|아들|sl', 'Srđan|heart|마음|sl', 'Dalibor|fighter from afar|멀리서 온 싸움꾼|sl', 'Damjan|to tame|길들이는|gr',
                'Kosta|steadfast, from Konstantin|변함없는(콘스탄틴)|la', 'Rade|glad|기쁜|sl', 'Stevan|crown|왕관|gr', 'Simeon|he has heard|그가 들으셨다|he',
                'Vojislav|glory of warriors|전사들의 영광|sl', 'Žarko|glowing|이글거리는|sl', 'Bogdan|given by God|하느님이 주신|sl', 'Božidar|gift of God|하느님의 선물|sl',
                'Dimitrije|of Demeter|데메테르의|gr', 'Arsenije|manly|사내다운|gr', 'Milenko|dear|다정한|sl', 'Miodrag|dear and precious|다정하고 귀한|sl',
                'Ratko|warrior|전사|sl', 'Stojan|one who stands firm|굳건히 서는 이|sl', 'Vukašin|wolf|늑대|sl', 'Viktor|winner|이긴 이|la',
                'Ilija|my God is the Lord|나의 하느님은 주님|he', 'Jakov|held by the heel|발꿈치를 잡은 이|he', 'Nebojša|fearless|두려움 없는|sl',
            ].map(slNowRow('rs')),
            f: [
                'Mila|dear|다정한|sl', 'Sofija|wisdom|지혜|gr', 'Dunja|quince|모과|gr', 'Ana|grace|은총|he', 'Lena|torch, from Jelena|횃불(옐레나)|gr',
                'Jelena|torch, light|횃불·빛|gr', 'Milica|dear|다정한|sl', 'Teodora|gift of God|하느님의 선물|gr', 'Marija|Mary, Miriam|마리아·미리암|he',
                'Jovana|God is gracious|하느님은 자비로우시다|he', 'Katarina|pure|순결한|gr', 'Anđela|angel, messenger|천사·전령|gr',
                'Tijana|from Tatius, from Tatjana|타티우스에게서(타티야나)|la', 'Nevena|marigold|금잔화|sl', 'Hana|grace|은총|he', 'Sara|princess|공주|he', 'Petra|rock|바위|gr',
                'Ivana|God is gracious|하느님은 자비로우시다|he', 'Dragana|dear|소중한|sl', 'Snežana|snowy|눈 같은|sl', 'Gordana|proud|자랑스러운|sl', 'Biljana|herb, plant|약초|sl',
                'Vesna|spring|봄|sl', 'Jasmina|jasmine|재스민|pe', 'Mirjana|Mary, Miriam|마리아·미리암|he', 'Ljiljana|lily|백합|sl', 'Slavica|glory|영광|sl',
                'Svetlana|light|빛|sl', 'Zorica|dawn|새벽|sl', 'Tatjana|from Tatius|타티우스에게서|la', 'Danijela|God is my judge|하느님은 나의 심판관|he',
                'Marina|of the sea|바다의|la', 'Milena|dear|다정한|sl', 'Nataša|Christmas, birthday|성탄·생일|la', 'Olivera|olive|올리브|la',
                'Radmila|glad and dear|기쁘고 다정한|sl', 'Ružica|little rose|작은 장미|la', 'Sanja|dream|꿈|sl', 'Tamara|date palm|대추야자|he', 'Vera|faith|믿음|sl',
                'Aleksandra|defender of men|사람들을 지키는 이|gr', 'Andrijana|manly|사내다운|gr', 'Anastasija|resurrection|부활|gr', 'Kristina|Christian|그리스도인|gr',
                'Valentina|strong, healthy|강하고 건강한|la', 'Nađa|hope|희망|sl', 'Vasilija|royal|왕다운|gr', 'Emilija|eager|애쓰는 이|la', 'Iskra|spark|불꽃|sl',
                'Kalina|guelder rose|백당나무|sl', 'Ksenija|hospitality|손님 대접|gr', 'Bojana|fighter|싸우는 이|sl', 'Branka|glorious defender|영광스러운 수호자|sl',
                'Jana|God is gracious|하느님은 자비로우시다|he', 'Darija|holding firm to good|좋은 것을 굳게 지키는 이|pe', 'Magdalena|woman of Magdala|막달라 여인|he',
                'Divna|wonderful|멋진|sl', 'Ljubica|love|사랑|sl', 'Dragica|dear|소중한|sl', 'Stana|one who stands firm|굳건히 서는 이|sl', 'Jagoda|strawberry|딸기|sl',
                'Višnja|sour cherry|신 체리|sl', 'Senka|shadow|그림자|sl', 'Jelisaveta|God is my oath|하느님은 나의 맹세|he', 'Natalija|Christmas, birthday|성탄·생일|la',
                'Milana|dear|다정한|sl', 'Andrea|manly|사내다운|gr', 'Lara|from Larissa|라리사에게서|gr', 'Ema|whole, universal|온전한|ge',
            ].map(slNowRow('rs')),
            family: [
                'Jovanović|son of Jovan|요반의 아들', 'Petrović|son of Petar|페타르의 아들', 'Nikolić|son of Nikola|니콜라의 아들', 'Marković|son of Marko|마르코의 아들',
                'Đorđević|son of Đorđe|조르제의 아들', 'Stojanović|son of Stojan|스토얀의 아들', 'Ilić|son of Ilija|일리야의 아들', 'Stanković|son of Stanko|스탄코의 아들',
                'Pavlović|son of Pavle|파블레의 아들', 'Milošević|son of Miloš|밀로시의 아들', 'Popović|son of the priest|사제의 아들', 'Kostić|son of Kosta|코스타의 아들',
                'Mitrović|son of Mitar|미타르의 아들', 'Lazić|son of Laza|라자의 아들', 'Lukić|son of Luka|루카의 아들', 'Todorović|son of Todor|토도르의 아들',
                'Simić|son of Sima|시마의 아들', 'Kovačević|son of the smith|대장장이의 아들', 'Filipović|son of Filip|필립의 아들', 'Savić|son of Sava|사바의 아들',
                'Tomić|son of Toma|토마의 아들', 'Đurić|son of Đura|주라의 아들', 'Mladenović|son of Mladen|믈라덴의 아들', 'Vasić|son of Vasa|바사의 아들',
                'Milovanović|son of Milovan|밀로반의 아들', 'Obradović|son of Obrad|오브라드의 아들', 'Stevanović|son of Stevan|스테반의 아들',
                'Radovanović|son of Radovan|라도반의 아들', 'Antić|son of Anta|안타의 아들', 'Krstić|son of Krsta|크르스타의 아들', 'Milenković|son of Milenko|밀렌코의 아들',
                'Stefanović|son of Stefan|스테판의 아들', 'Lazarević|son of Lazar|라자르의 아들', 'Jović|son of Jovo|요보의 아들', 'Ivanović|son of Ivan|이반의 아들',
                'Matić|son of Mata|마타의 아들', 'Babić|son of the old woman|할머니의 아들', 'Marjanović|son of Marjan|마리안의 아들', 'Milić|son of Mile|밀레의 아들',
                'Božić|of Christmas|성탄의', 'Veselinović|son of Veselin|베셀린의 아들', 'Bogdanović|son of Bogdan|보그단의 아들', 'Vuković|son of Vuk|부크의 아들',
                'Zdravković|son of Zdravko|즈드라브코의 아들', 'Radić|son of Rade|라데의 아들', 'Aleksić|son of Aleksa|알렉사의 아들', 'Andrić|son of Andrija|안드리야의 아들',
                'Milojević|son of Miloje|밀로예의 아들', 'Arsić|son of Arsa|아르사의 아들', 'Spasić|son of Spasa|스파사의 아들', 'Vujić|son of Vujo|부요의 아들',
                'Grujić|son of Gruja|그루야의 아들', 'Ignjatović|son of Ignjat|이그냐트의 아들', 'Cvetković|son of Cvetko|츠베트코의 아들', 'Tasić|son of Tasa|타사의 아들',
                'Nedeljković|son of Nedeljko|네델코의 아들', 'Prodanović|son of Prodan|프로단의 아들', 'Dimitrijević|son of Dimitrije|디미트리예의 아들',
                'Mihajlović|son of Mihajlo|미하일로의 아들', 'Janković|son of Janko|얀코의 아들', 'Despotović|son of the despot|군주의 아들', 'Perić|son of Pero|페로의 아들',
                'Ćirić|son of Ćira|치라의 아들', 'Stojković|son of Stojko|스토이코의 아들', 'Vidić|son of Vid|비드의 아들', 'Nešić|son of Neško|네시코의 아들',
                'Pantić|son of Panta|판타의 아들', 'Ranković|son of Ranko|란코의 아들', 'Kolarić|son of the wheelwright|수레바퀴 장인의 아들', 'Kovač|smith|대장장이',
                'Ostojić|son of Ostoja|오스토야의 아들', 'Trifunović|son of Trifun|트리푼의 아들', 'Sekulić|son of Sekula|세쿨라의 아들', 'Jakovljević|son of Jakov|야코프의 아들',
                'Vlahović|son of the Vlach|블라흐 사람의 아들', 'Gavrilović|son of Gavrilo|가브릴로의 아들', 'Bošković|son of Boško|보시코의 아들', 'Miletić|son of Mileta|밀레타의 아들',
                'Vasiljević|son of Vasilije|바실리예의 아들', 'Radosavljević|son of Radosav|라도사브의 아들', 'Novaković|son of Novak|노바크의 아들',
                'Milanović|son of Milan|밀란의 아들', 'Stanojević|son of Stanoje|스타노예의 아들', 'Mirković|son of Mirko|미르코의 아들', 'Velimirović|son of Velimir|벨리미르의 아들',
                'Živković|son of Živko|지브코의 아들', 'Rakić|son of Rako|라코의 아들', 'Zorić|son of Zora|조라의 아들', 'Luković|son of Luka|루카의 아들',
                'Petković|son of Petko|페트코의 아들', 'Jevtić|son of Jevta|옙타의 아들', 'Paunović|son of the peacock|공작의 아들', 'Golubović|son of the dove|비둘기의 아들',
                'Vučković|son of Vučko|부치코의 아들',
            ].map(slNowRow('rs')),
        },
    };
    const BULGARIAN_NOW = {
        bg: {
            m: [
                'Georgi>Georgiev>Georgieva|farmer|농부|gr', 'Ivan>Ivanov>Ivanova|God is gracious|하느님은 자비로우시다|he',
                'Dimitar>Dimitrov>Dimitrova|of Demeter|데메테르의|gr', 'Aleksandar>Aleksandrov>Aleksandrova|defender of men|사람들을 지키는 이|gr',
                'Martin>Martinov>Martinova|of Mars|마르스의|la', 'Nikolay>Nikolaev>Nikolaeva|victory of the people|백성의 승리|gr', 'Petar>Petrov>Petrova|rock|바위|gr',
                'Hristo>Hristov>Hristova|Christ, the anointed|그리스도·기름 부은 이|gr', 'Stoyan>Stoyanov>Stoyanova|one who stands firm|굳건히 서는 이|sl',
                'Todor>Todorov>Todorova|gift of God|하느님의 선물|gr', 'Atanas>Atanasov>Atanasova|immortal|죽지 않는|gr',
                'Krasimir>Krasimirov>Krasimirova|beautiful peace|아름다운 평화|sl', 'Vasil>Vasilev>Vasileva|royal|왕다운|gr',
                'Angel>Angelov>Angelova|angel, messenger|천사·전령|gr', 'Kaloyan>Kaloyanov>Kaloyanova|good John|좋은 요한|gr',
                'Boris>Borisov>Borisova|fighter|싸우는 이|sl', 'Viktor>Viktorov>Viktorova|winner|이긴 이|la',
                'Daniel>Danielov>Danielova|God is my judge|하느님은 나의 심판관|he', 'Yordan>Yordanov>Yordanova|flowing down|흘러내리는|he',
                'Stefan>Stefanov>Stefanova|crown|왕관|gr', 'Plamen>Plamenov>Plamenova|flame|불꽃|sl', 'Lyubomir>Lyubomirov>Lyubomirova|love and peace|사랑과 평화|sl',
                'Rumen>Rumenov>Rumenova|rosy-cheeked|발그레한|sl', 'Tsvetan>Tsvetanov>Tsvetanova|flower|꽃|sl', 'Emil>Emilov>Emilova|eager|애쓰는 이|la',
                'Radoslav>Radoslavov>Radoslavova|glad glory|기쁜 영광|sl', 'Valentin>Valentinov>Valentinova|strong, healthy|강하고 건강한|la',
                'Kiril>Kirilov>Kirilova|lord|주인|gr', 'Iliya>Iliev>Ilieva|my God is the Lord|나의 하느님은 주님|he',
                'Simeon>Simeonov>Simeonova|he has heard|그가 들으셨다|he', 'Teodor>Teodorov>Teodorova|gift of God|하느님의 선물|gr',
                'Konstantin>Konstantinov>Konstantinova|steadfast|변함없는|la', 'Pavel>Pavlov>Pavlova|small|작은|la',
                'Mihail>Mihaylov>Mihaylova|who is like God|누가 하느님과 같으랴|he', 'Zhivko>Zhivkov>Zhivkova|alive|살아 있는|sl',
                'Svetoslav>Svetoslavov>Svetoslavova|light and glory|빛과 영광|sl', 'Ognyan>Ognyanov>Ognyanova|fiery|불 같은|sl',
                'Bozhidar>Bozhidarov>Bozhidarova|gift of God|하느님의 선물|sl', 'Nikola>Nikolov>Nikolova|victory of the people|백성의 승리|gr',
                'Momchil>Momchilov>Momchilova|young lad|젊은이|sl', 'Kristian>Kristianov>Kristianova|Christian|그리스도인|gr',
                'Yavor>Yavorov>Yavorova|sycamore maple|단풍나무|sl', 'Veselin>Veselinov>Veselinova|cheerful|쾌활한|sl',
                'Lachezar>Lachezarov>Lachezarova|ray of dawn|새벽빛|sl', 'Mladen>Mladenov>Mladenova|young|젊은|sl',
                'Tihomir>Tihomirov>Tihomirova|quiet peace|고요한 평화|sl', 'Ventsislav>Ventsislavov>Ventsislavova|more glory|더 큰 영광|sl',
                'Borislav>Borislavov>Borislavova|glory in battle|싸움의 영광|sl', 'Delyan>Delyanov>Delyanova|doer|하는 이|sl',
                'Anton>Antonov>Antonova|Roman family name|로마 가문 이름|la', 'Spas>Spasov>Spasova|saviour|구세주|sl',
                'Petko>Petkov>Petkova|born on a Friday|금요일에 난|sl', 'Stanimir>Stanimirov>Stanimirova|becoming peaceful|평화로워지는|sl',
                'Kamen>Kamenov>Kamenova|stone|돌|sl', 'Dragomir>Dragomirov>Dragomirova|dear peace|소중한 평화|sl', 'Galin>Galinov>Galinova|calm|고요한|gr',
                'Lyuben>Lyubenov>Lyubenova|beloved|사랑받는|sl', 'Blagoy>Blagoev>Blagoeva|good, kind|선한|sl',
                'Vladimir>Vladimirov>Vladimirova|rule of the world|세상을 다스리는|sl', 'Yasen>Yasenov>Yasenova|ash tree, clear|물푸레나무·맑은|sl',
                'Bogdan>Bogdanov>Bogdanova|given by God|하느님이 주신|sl', 'Andrey>Andreev>Andreeva|manly|사내다운|gr',
                'Kostadin>Kostadinov>Kostadinova|steadfast|변함없는|la', 'Stilyan>Stilyanov>Stilyanova|pillar|기둥|gr',
                'Dobromir>Dobromirov>Dobromirova|good peace|선한 평화|sl', 'Zahari>Zahariev>Zaharieva|God has remembered|하느님이 기억하셨다|he',
                'Matey>Mateev>Mateeva|gift of God|하느님의 선물|he', 'Filip>Filipov>Filipova|lover of horses|말을 사랑하는 이|gr',
                'Damyan>Damyanov>Damyanova|to tame|길들이는|gr', 'Valeri>Valeriev>Valerieva|strong|강한|la', 'Krum>Krumov>Krumova|after Khan Krum|크룸 칸에게서|sl',
                'Boyan>Boyanov>Boyanova|fighter|싸우는 이|sl', 'Radomir>Radomirov>Radomirova|glad peace|기쁜 평화|sl',
                'Emanuil>Emanuilov>Emanuilova|God is with us|하느님이 우리와 함께|he',
            ].map(slNowRow('bg')),
            f: [
                'Maria|Mary, Miriam|마리아·미리암|he', 'Viktoria|victory|승리|la', 'Aleksandra|defender of men|사람들을 지키는 이|gr', 'Nikol|victory of the people|백성의 승리|gr',
                'Raya|paradise|낙원|sl', 'Gergana|farmer, from Georgi|농부(게오르기)|gr', 'Ivana|God is gracious|하느님은 자비로우시다|he', 'Elena|torch, light|횃불·빛|gr',
                'Yoana|God is gracious|하느님은 자비로우시다|he', 'Desislava|finding glory|영광을 찾는|sl', 'Simona|she has heard|그가 들으셨다|he', 'Kalina|guelder rose|백당나무|sl',
                'Teodora|gift of God|하느님의 선물|gr', 'Radostina|joy|기쁨|sl', 'Tsvetelina|flower|꽃|sl', 'Petya|rock, from Petar|바위(페타르)|gr',
                'Gabriela|God is my strength|하느님은 나의 힘|he', 'Hristina|Christian|그리스도인|gr', 'Mila|dear|다정한|sl', 'Daniela|God is my judge|하느님은 나의 심판관|he',
                'Silviya|of the forest|숲의|la', 'Svetla|light|빛|sl', 'Stefka|crown|왕관|gr', 'Rositsa|dew|이슬|sl', 'Nadezhda|hope|희망|sl', 'Vesela|cheerful|쾌활한|sl',
                'Zornitsa|morning star|샛별|sl', 'Anna|grace|은총|he', 'Galina|calm|고요한|gr', 'Mariana|of Marius|마리우스의|la', 'Yana|God is gracious|하느님은 자비로우시다|he',
                'Bilyana|herb, plant|약초|sl', 'Boryana|fighter|싸우는 이|sl', 'Tatyana|from Tatius|타티우스에게서|la', 'Veselina|cheerful|쾌활한|sl',
                'Krasimira|beautiful peace|아름다운 평화|sl', 'Margarita|pearl|진주|gr', 'Polina|of Apollo|아폴론의|gr', 'Snezhana|snowy|눈 같은|sl', 'Ekaterina|pure|순결한|gr',
                'Antoaneta|Roman family name|로마 가문 이름|la', 'Valentina|strong, healthy|강하고 건강한|la', 'Diana|divine|신성한|la', 'Emilia|eager|애쓰는 이|la',
                'Lilyana|lily|백합|la', 'Mira|peace|평화|sl', 'Siyana|shining|빛나는|sl', 'Yordanka|flowing down, from Yordan|흘러내리는(요르단)|he',
                'Todorka|gift of God|하느님의 선물|gr', 'Stoyanka|one who stands firm|굳건히 서는 이|sl', 'Vasilka|royal|왕다운|gr', 'Darina|gift|선물|sl',
                'Vanya|God is gracious|하느님은 자비로우시다|he', 'Ognyana|fiery|불 같은|sl', 'Zlatka|golden|금빛|sl', 'Rumyana|rosy-cheeked|발그레한|sl', 'Plamena|flame|불꽃|sl',
                'Velichka|great|큰|sl', 'Sofia|wisdom|지혜|gr', 'Eva|life|생명|he', 'Magdalena|woman of Magdala|막달라 여인|he', 'Natalia|Christmas, birthday|성탄·생일|la',
                'Violeta|violet|제비꽃|la', 'Dobrinka|good|선한|sl', 'Lyubov|love|사랑|sl', 'Radka|glad|기쁜|sl', 'Iliana|my God is the Lord|나의 하느님은 주님|he',
                'Viara|faith|믿음|sl', 'Kremena|flint|부싯돌|sl', 'Elitsa|little fir tree|작은 전나무|sl', 'Lora|laurel|월계수|la', 'Neda|born on a Sunday|일요일에 난|sl',
            ].map(slNowRow('bg')),
            family: [
                'Ivanov/Ivanova|son of Ivan|이반의 아들', 'Georgiev/Georgieva|son of Georgi|게오르기의 아들', 'Dimitrov/Dimitrova|son of Dimitar|디미타르의 아들',
                'Petrov/Petrova|son of Petar|페타르의 아들', 'Nikolov/Nikolova|son of Nikola|니콜라의 아들', 'Hristov/Hristova|son of Hristo|흐리스토의 아들',
                'Stoyanov/Stoyanova|son of Stoyan|스토얀의 아들', 'Todorov/Todorova|son of Todor|토도르의 아들', 'Iliev/Ilieva|son of Iliya|일리야의 아들',
                'Atanasov/Atanasova|son of Atanas|아타나스의 아들', 'Vasilev/Vasileva|son of Vasil|바실의 아들', 'Petkov/Petkova|son of Petko|페트코의 아들',
                'Angelov/Angelova|son of Angel|앙겔의 아들', 'Yordanov/Yordanova|son of Yordan|요르단의 아들', 'Kolev/Koleva|son of Kolyo|콜료의 아들',
                'Marinov/Marinova|son of Marin|마린의 아들', 'Popov/Popova|son of the priest|사제의 아들', 'Stefanov/Stefanova|son of Stefan|스테판의 아들',
                'Mihaylov/Mihaylova|son of Mihail|미하일의 아들', 'Kostov/Kostova|son of Kosta|코스타의 아들', 'Nikolaev/Nikolaeva|son of Nikolay|니콜라이의 아들',
                'Dimov/Dimova|son of Dimo|디모의 아들', 'Pavlov/Pavlova|son of Pavel|파벨의 아들', 'Stanev/Staneva|son of Stano|스타노의 아들',
                'Simeonov/Simeonova|son of Simeon|시메온의 아들', 'Aleksandrov/Aleksandrova|son of Aleksandar|알렉산다르의 아들',
                'Hadzhiev/Hadzhieva|son of the pilgrim|순례자의 아들', 'Tsvetkov/Tsvetkova|son of Tsvetko|츠베트코의 아들', 'Kirov/Kirova|son of Kiro|키로의 아들',
                'Rusev/Ruseva|son of the fair-haired one|금발의 아들', 'Lazarov/Lazarova|son of Lazar|라자르의 아들', 'Kovachev/Kovacheva|son of the smith|대장장이의 아들',
                'Kolarov/Kolarova|son of the wheelwright|수레바퀴 장인의 아들', 'Krastev/Krasteva|son of Krastyo|크라스툐의 아들', 'Zhelev/Zheleva|son of Zhelyo|젤료의 아들',
                'Mladenov/Mladenova|son of Mladen|믈라덴의 아들', 'Valchev/Valcheva|son of Valcho|발초의 아들', 'Slavov/Slavova|son of Slavi|슬라비의 아들',
                'Mitev/Miteva|son of Mito|미토의 아들', 'Spasov/Spasova|son of Spas|스파스의 아들', 'Bozhilov/Bozhilova|son of Bozhil|보질의 아들',
                'Asenov/Asenova|son of Asen|아센의 아들', 'Andonov/Andonova|son of Andon|안돈의 아들', 'Draganov/Draganova|son of Dragan|드라간의 아들',
                'Panayotov/Panayotova|son of Panayot|파나요트의 아들', 'Velikov/Velikova|son of Veliko|벨리코의 아들', 'Zahariev/Zaharieva|son of Zahari|자하리의 아들',
                'Danailov/Danailova|son of Danail|다나일의 아들', 'Yankov/Yankova|son of Yanko|얀코의 아들', 'Kamenov/Kamenova|son of Kamen|카멘의 아들',
                'Tonev/Toneva|son of Tono|토노의 아들', 'Gospodinov/Gospodinova|son of the lord|주인의 아들', 'Manolov/Manolova|son of Manol|마놀의 아들',
                'Yanev/Yaneva|son of Yane|야네의 아들', 'Tomov/Tomova|son of Tomo|토모의 아들', 'Kostadinov/Kostadinova|son of Kostadin|코스타딘의 아들',
                'Bogdanov/Bogdanova|son of Bogdan|보그단의 아들', 'Kirilov/Kirilova|son of Kiril|키릴의 아들', 'Nedelchev/Nedelcheva|son of Nedelcho|네델초의 아들',
                'Stoev/Stoeva|son of Stoyo|스토요의 아들', 'Lyubenov/Lyubenova|son of Lyuben|류벤의 아들', 'Mateev/Mateeva|son of Matey|마테이의 아들',
                'Filipov/Filipova|son of Filip|필립의 아들', 'Grigorov/Grigorova|son of Grigor|그리고르의 아들', 'Dobrev/Dobreva|son of Dobri|도브리의 아들',
                'Peev/Peeva|son of Peyo|페요의 아들', 'Vladimirov/Vladimirova|son of Vladimir|블라디미르의 아들', 'Simov/Simova|son of Simo|시모의 아들',
                'Yovchev/Yovcheva|son of Yovcho|요브초의 아들', 'Yanakiev/Yanakieva|son of Yanaki|야나키의 아들', 'Sotirov/Sotirova|son of Sotir|소티르의 아들',
                'Bakalov/Bakalova|son of the grocer|식료품상의 아들', 'Kalaydzhiev/Kalaydzhieva|son of the tinsmith|양철장이의 아들',
                'Terziev/Terzieva|son of the tailor|재단사의 아들', 'Bozhkov/Bozhkova|son of Bozhko|보시코의 아들',
                'Bakardzhiev/Bakardzhieva|son of the coppersmith|구리 장인의 아들', 'Chobanov/Chobanova|son of the shepherd|목동의 아들',
                'Ovcharov/Ovcharova|son of the shepherd|양치기의 아들', 'Kasabov/Kasabova|son of the butcher|푸주한의 아들',
                'Kafedzhiev/Kafedzhieva|son of the coffee-house keeper|커피집 주인의 아들', 'Daskalov/Daskalova|son of the teacher|선생의 아들',
                'Vodenicharov/Vodenicharova|son of the miller|방앗간 주인의 아들', 'Grancharov/Grancharova|son of the potter|옹기장이의 아들',
                'Dzhambazov/Dzhambazova|son of the horse trader|말 장수의 아들', 'Topalov/Topalova|son of the lame one|다리 저는 사람의 아들',
                'Karaivanov/Karaivanova|son of dark Ivan|검은 이반의 아들', 'Chernev/Cherneva|son of the dark one|검은 사람의 아들',
                'Stamenov/Stamenova|son of Stamen|스타멘의 아들', 'Krumov/Krumova|son of Krum|크룸의 아들', 'Velchev/Velcheva|son of Velcho|벨초의 아들',
                'Trifonov/Trifonova|son of Trifon|트리폰의 아들', 'Gavrilov/Gavrilova|son of Gavril|가브릴의 아들', 'Yosifov/Yosifova|son of Yosif|요시프의 아들',
                'Danchev/Dancheva|son of Dancho|단초의 아들', 'Raykov/Raykova|son of Rayko|라이코의 아들', 'Nedev/Nedeva|son of Nedyo|네됴의 아들',
                'Milev/Mileva|son of Milyo|밀료의 아들', 'Mihov/Mihova|son of Miho|미호의 아들', 'Borisov/Borisova|son of Boris|보리스의 아들',
                'Konstantinov/Konstantinova|son of Konstantin|콘스탄틴의 아들',
            ].map(slNowRow('bg')),
        },
    };
    // The father's name as a middle name, for every list that uses one (Russia above; Ukraine and Bulgaria here).
    function makePatro(list, c) {
        const out = { m: [], f: [] }, father = {};
        for (const x of list) {
            out.m.push({ t: x.pm, en: `father's name (${x.t})`, ko: `아버지 이름 (${x.t})`, from: c, patro: true });
            out.f.push({ t: x.pf, en: `father's name (${x.t})`, ko: `아버지 이름 (${x.t})`, from: c, patro: true });
            father[x.pm.toLowerCase()] = x.t; father[x.pf.toLowerCase()] = x.t;
        }
        return [out, father];
    }
    const [UA_PATRO, UA_PATRO_FATHER] = makePatro(UKRAINIAN_NOW.ua.m, 'ua');
    const [BG_PATRO, BG_PATRO_FATHER] = makePatro(BULGARIAN_NOW.bg.m, 'bg');
    const PATRO = { ru: RU_PATRO, ua: UA_PATRO, bg: BG_PATRO };
    // Real people (and each country's "John Doe": Ivan Petrenko, Petar Petrović, Ivan Ivanov) are left out.
    const UA_NOW_NOT = new Set(['Volodymyr Zelenskyi', 'Olena Zelenska', 'Petro Poroshenko', 'Viktor Yanukovych', 'Viktor Yushchenko', 'Leonid Kuchma', 'Leonid Kravchuk',
        'Yuliia Tymoshenko', 'Vitalii Klychko', 'Volodymyr Klychko', 'Andrii Shevchenko', 'Taras Shevchenko', 'Ivan Franko', 'Oleksandr Usyk',
        'Serhii Bubka', 'Mykhailo Mudryk', 'Oleksandr Zinchenko', 'Valerii Zaluzhnyi', 'Oleksandr Syrskyi', 'Kyrylo Budanov', 'Denys Shmyhal',
        'Dmytro Kuleba', 'Andrii Yermak', 'Ruslana Lyzhychko', 'Elina Svitolina', 'Yaroslava Mahuchikh', 'Hryhorii Skovoroda', 'Bohdan Khmelnytskyi',
        'Ivan Mazepa', 'Mykola Lysenko', 'Mykola Leontovych', 'Oleksandr Dovzhenko', 'Serhii Koroliov', 'Ihor Sikorskyi', 'Volodymyr Vernadskyi',
        'Andrii Lunin', 'Artem Dovbyk', 'Ruslan Stefanchuk', 'Yuliia Svyrydenko', 'Ivan Ivanenko', 'Petro Petrenko', 'Ivan Petrenko', 'Vasyl Stus',
        'Lina Kostenko', 'Mykhailo Hrushevskyi', 'Ivan Kotliarevskyi', 'Lesia Ukrainka', 'Marusia Churai', 'Oleh Blokhin', 'Valerii Lobanovskyi',
        'Anatolii Tymoshchuk', 'Serhii Rebrov', 'Oleksandr Shovkovskyi', 'Vasyl Lomachenko', 'Yana Klochkova', 'Oksana Baiul', 'Jamala Jamaladinova',
        'Tina Karol', 'Sviatoslav Vakarchuk', 'Oleh Skrypka', 'Oleksandr Ponomarov', 'Kateryna Bilokur', 'Mariia Prymachenko', 'Oleksii Honcharenko',
        'Yevhen Konovalets', 'Stepan Bandera', 'Roman Shukhevych', 'Symon Petliura', 'Nestor Makhno', 'Pavlo Skoropadskyi', 'Ivan Bohun',
        'Ivan Sirko'].map(n => n.toLowerCase()));
    const RS_NOW_NOT = new Set(['Novak Đoković', 'Nikola Tesla', 'Aleksandar Vučić', 'Slobodan Milošević', 'Nikola Jokić', 'Dušan Vlahović', 'Ana Ivanović', 'Jelena Janković',
        'Emir Kusturica', 'Goran Bregović', 'Vuk Karadžić', 'Ivo Andrić', 'Mihajlo Pupin', 'Milutin Milanković', 'Dejan Stanković', 'Nemanja Vidić',
        'Vlade Divac', 'Dragan Stojković', 'Petar Petrović', 'Marko Marković', 'Zoran Đinđić', 'Ana Brnabić', 'Boris Tadić', 'Vojislav Koštunica',
        'Milan Nedić', 'Dragoljub Mihailović', 'Dragan Džajić', 'Aleksandar Mitrović', 'Bogdan Bogdanović', 'Miloš Teodosić', 'Dušan Tadić',
        'Marina Abramović', 'Branislav Nušić', 'Jovan Cvijić', 'Mihailo Petrović', 'Ilija Ilić', 'Jovan Jovanović', 'Nikola Nikolić',
        'Stefan Stefanović', 'Đorđe Đorđević', 'Lazar Lazarević', 'Milan Milanović', 'Luka Lukić', 'Luka Luković', 'Vuk Vuković', 'Novak Novaković',
        'Jelena Đoković', 'Monika Seleš', 'Ivan Ivanović', 'Dejan Savićević', 'Siniša Mihajlović', 'Saša Matić', 'Zdravko Čolić', 'Lepa Brena',
        'Svetlana Ražnatović', 'Ceca Ražnatović', 'Desanka Maksimović', 'Milica Stojadinović', 'Nadežda Petrović', 'Jovan Dučić', 'Laza Kostić',
        'Danilo Kiš', 'Miloš Crnjanski', 'Dositej Obradović', 'Stevan Mokranjac', 'Paja Jovanović', 'Uroš Predić', 'Milunka Savić', 'Živojin Mišić',
        'Radomir Putnik', 'Stepa Stepanović', 'Petar Bojović', 'Karađorđe Petrović', 'Miloš Obrenović', 'Tomislav Nikolić', 'Ivica Dačić'].map(n => n.toLowerCase()));
    const BG_NOW_NOT = new Set(['Hristo Stoichkov', 'Grigor Dimitrov', 'Boyko Borisov', 'Rumen Radev', 'Todor Zhivkov', 'Ivan Vazov', 'Hristo Botev', 'Vasil Levski',
        'Georgi Dimitrov', 'Dimitar Berbatov', 'Veselin Topalov', 'Stefka Kostadinova', 'Ivan Ivanov', 'Petar Petrov', 'Georgi Georgiev',
        'Dimitar Dimitrov', 'Stoyan Stoyanov', 'Todor Todorov', 'Hristo Hristov', 'Nikola Nikolov', 'Atanas Atanasov', 'Iliya Iliev',
        'Simeon Saxe-Coburg', 'Simeon Sakskoburggotski', 'Petar Stoyanov', 'Zhelyu Zhelev', 'Georgi Parvanov', 'Rosen Plevneliev', 'Kiril Petkov',
        'Nikolay Denkov', 'Lyudmila Zhivkova', 'Elisaveta Bagryana', 'Aleko Konstantinov', 'Yordan Yovkov', 'Elin Pelin', 'Peyo Yavorov',
        'Dimcho Debelyanov', 'Nikola Vaptsarov', 'Georgi Rakovski', 'Lyuben Karavelov', 'Stefan Stambolov', 'Aleksandar Stamboliyski',
        'Krasimir Balakov', 'Yordan Letchkov', 'Martin Petrov', 'Stiliyan Petrov', 'Valentin Iliev', 'Ivet Lalova', 'Maria Grozdeva',
        'Neshka Robeva', 'Maria Gigova', 'Boris Hristov', 'Nikolai Ghiaurov', 'Raina Kabaivanska', 'Gena Dimitrova', 'Vasil Vasilev',
        'Stefan Stefanov', 'Pavel Pavlov', 'Kiril Kirilov', 'Mihail Mihaylov', 'Yavor Yavorov', 'Kamen Kamenov', 'Bogdan Bogdanov', 'Krum Krumov',
        'Spas Spasov', 'Lazar Lazarov', 'Zahari Zahariev', 'Filip Filipov', 'Matey Mateev', 'Lyuben Lyubenov', 'Vladimir Vladimirov',
        'Boris Borisov', 'Konstantin Konstantinov', 'Kostadin Kostadinov', 'Stefka Stefanova', 'Vasil Bozhkov', 'Peter Deunov', 'Petar Danov',
        'Vanga Dimitrova', 'Hristo Smirnenski', 'Ivan Asen', 'Tsar Boris'].map(n => n.toLowerCase()));
    // A given name (or the father's name) and a family name made from it are kept apart (Petro Petrenko, Jovan Jovanović).
    const UA_KIN = ['Ivan Ivanna : ivan ivash', 'Petro : petr', 'Pavlo : pavl', 'Marko : mark march', 'Klym : klym', 'Vasyl Vasylyna : vasyl', 'Lev : levch',
        'Yurii : yurch', 'Nazar : nazar', 'Fedir : fedor', 'Roman : roman', 'Demian : demch', 'Yakiv : yakov', 'Danylo : danyl',
        'Mykhailo : mykhail', 'Stepan Stefaniia : stepan', 'Matvii : matvi', 'Ostap : ostap', 'Kyrylo : kyryl', 'Anton Antonina : anton',
        'Mykyta : mykyt', 'Taras : taras', 'Pylyp : pylyp', 'Zakhar : zakhar', 'Dmytro : dmytr', 'Lukian : lukian',
        'Oleksandr Oleksandra Oleksii : oleks', 'Kostiantyn : kost', 'Semen : semen senk', 'Hryhorii : hryts', 'Martyn : martyn'];
    const RS_KIN = ['Jovan Jovana Janko : jovan jović jank', 'Petar Petra : petr perić petk', 'Nikola : nikol', 'Marko : mark', 'Đorđe : đorđ đur',
        'Stojan Stana : stojan stojk', 'Stefan Stevan : stefan stevan', 'Pavle : pavl', 'Miloš : miloš', 'Kosta Konstantin : kost',
        'Lazar : lazar lazić', 'Luka : luk', 'Filip : filip', 'Vasilije Vasilija : vasić vasilj', 'Aleksa Aleksandar Aleksandra Saša : aleks',
        'Bogdan : bogdan', 'Vuk Vukašin : vuk', 'Zdravko : zdravk', 'Rade Radovan : radovan radić', 'Andrej Andrijana Andrea : andr',
        'Mihajlo : mihajl', 'Ivan Ivana : ivan', 'Mateja : matić', 'Dimitrije : dimitr mitr', 'Jakov : jakov', 'Milan Milana : milan',
        'Novak : novak', 'Velimir : velimir', 'Milenko Milena : milenk', 'Simeon : simić', 'Arsenije : arsić', 'Teodor Teodora : todor',
        'Ilija : ilić', 'Veljko : veljk', 'Mila Milica : milić'];
    const BG_KIN = ['Ivan Ivana Yoana Vanya Yana : ivan yank yanev yanak karaivan', 'Georgi Gergana : georgi', 'Dimitar : dimitr dimov mitev',
        'Petar Petya Petko : petr petk peev', 'Nikola Nikolay Nikol : nikol kolev', 'Hristo Hristina : hrist', 'Stoyan Stoyanka : stoyan stoev',
        'Todor Todorka Teodor Teodora : todor teodor', 'Atanas : atanas', 'Vasil Vasilka : vasil', 'Angel : angel', 'Yordan Yordanka : yordan',
        'Stefan Stefka : stefan', 'Mihail : mihayl mihov', 'Konstantin Kostadin : kost konstantin', 'Pavel : pavl', 'Simeon Simona : simeon simov',
        'Aleksandar Aleksandra : aleksandr', 'Mladen : mladen', 'Spas : spas', 'Kamen : kamen', 'Bogdan : bogdan', 'Kiril : kiril kirov',
        'Lyuben : lyuben', 'Matey : mate', 'Filip : filip', 'Zahari : zahari', 'Vladimir : vladimir', 'Anton Antoaneta : anton andon tonev',
        'Radoslav : radoslav', 'Valentin Valentina : valentin', 'Daniel Daniela : danail', 'Tsvetan Tsvetelina : tsvetk', 'Bozhidar : bozh',
        'Krum : krum', 'Iliya Iliana : iliev', 'Boris Boryana : boris', 'Marin Mariana : marin', 'Lazar : lazar', 'Velichka : velik',
        'Dobromir Dobrinka : dobrev', 'Damyan : dam', 'Asen : asen'];
    function kinTest(groups, father = {}) {
        const stems = {};
        for (const g of groups) { const [names, st] = g.split(' : '); for (const n of names.split(' ')) stems[n.toLowerCase()] = st.split(' '); }
        return (given, fam) => {
            const g = String(given).toLowerCase();
            const list = stems[g] || stems[String(father[g] || '').toLowerCase()] || [];
            return list.some(s => String(fam).toLowerCase().includes(s));
        };
    }
    const uaKin = kinTest(UA_KIN, UA_PATRO_FATHER), rsKin = kinTest(RS_KIN), bgKin = kinTest(BG_KIN, BG_PATRO_FATHER);
    // ---------- v0.2.115: Slavic "Today" — Croatia and Slovakia, as two more chips (after Bulgaria) ----------
    // Croatian names keep their letters (Đurđica, Kovačević); -ić is the same for a man and a woman, as in Serbia.
    // Slovak names keep their letters (Ľudovít, Kráľ); a woman's family name: -ý → -á (Hrubý / Hrubá), Čierny / Čierna,
    // Biely / Biela, -a and -o → -ová (Varga / Vargová, Šimko / Šimková), the rest + -ová (Kováč / Kováčová, Nagy / Nagyová).
    // Common Hungarian family names of Slovakia (Horváth, Varga, Tóth, Nagy) say so in the fragments line.
    // A Croatian or Slovak middle name is a second given name, as in Poland, Czechia and Serbia.
    const CROATIAN_NOW = {
        hr: {
            m: [
                'Luka|man from Lucania|루카니아 사람|la', 'Jakov|held by the heel|발꿈치를 잡은 이|he', 'David|beloved|사랑받는|he',
                'Toma|twin|쌍둥이|ar', 'Niko|victory of the people, from Nikola|백성의 승리(니콜라)|gr', 'Ivan|God is gracious|하느님은 자비로우시다|he',
                'Petar|rock|바위|gr', 'Roko|rest|쉼|ge', 'Mateo|gift of God|하느님의 선물|he',
                'Matej|gift of God|하느님의 선물|he', 'Fran|free, from Franjo|자유로운(프라뇨)|la', 'Lovro|from Laurentum|라우렌툼 출신|la',
                'Mihael|who is like God|누가 하느님과 같으랴|he', 'Leon|lion|사자|gr', 'Marko|of Mars|마르스의|la',
                'Šimun|he has heard|그가 들으셨다|he', 'Noa|rest|쉼|he', 'Josip|God will add|하느님이 더하시리라|he',
                'Borna|fighter|싸우는 이|sl', 'Filip|lover of horses|말을 사랑하는 이|gr', 'Vito|life|생명|la',
                'Leo|lion|사자|la', 'Karlo|free man|자유로운 사람|ge', 'Teo|gift of God, from Teodor|하느님의 선물(테오도르)|gr',
                'Ante|Roman family name, from Antun|로마 가문 이름(안툰)|la', 'Gabriel|God is my strength|하느님은 나의 힘|he', 'Tin|short for Valentin or Martin|발렌틴·마르틴을 줄인 이름|la',
                'Bruno|brown|갈색의|ge', 'Viktor|winner|이긴 이|la', 'Dominik|of the Lord|주님의|la',
                'Marin|of the sea|바다의|la', 'Rafael|God has healed|하느님이 고치셨다|he', 'Adrian|from Hadria|하드리아 출신|la',
                'Emanuel|God with us|하느님이 우리와 함께|he', 'Patrik|nobleman|귀족|la', 'Stjepan|crown|왕관|gr',
                'Juraj|farmer|농부|gr', 'Adam|man, earth|사람·흙|he', 'Duje|from Domnius|돔니우스에게서|la',
                'Jure|farmer, from Juraj|농부(유라이)|gr', 'Šime|he has heard, from Šimun|그가 들으셨다(시문)|he', 'Tomislav|trial and glory|시련과 영광|sl',
                'Željko|longing|그리움|sl', 'Ivica|God is gracious, from Ivan|하느님은 자비로우시다(이반)|he', 'Mario|of Mars|마르스의|la',
                'Nikola|victory of the people|백성의 승리|gr', 'Zoran|dawn|새벽|sl', 'Dario|holding firm to good|좋은 것을 굳게 지키는 이|pe',
                'Krešimir|fire and peace|불꽃과 평화|sl', 'Zvonimir|sound of peace|평화의 울림|sl', 'Hrvoje|Croat|크로아티아 사람|sl',
                'Domagoj|one who tends the home|집을 돌보는 이|sl', 'Goran|mountain man|산사람|sl', 'Branimir|defender of peace|평화를 지키는 이|sl',
                'Davor|old Slavic war cry|옛 슬라브 함성|sl', 'Damir|giver of peace|평화를 주는 이|sl', 'Mladen|young|젊은|sl',
                'Dražen|dear|소중한|sl', 'Darko|gift|선물|sl', 'Igor|guarded warrior|지켜 주는 전사|no',
                'Robert|bright fame|빛나는 명성|ge', 'Vedran|clear and cheerful|맑고 밝은|sl', 'Antun|Roman family name|로마 가문 이름|la',
                'Dinko|of the Lord, from Dominik|주님의(도미니크)|la', 'Franjo|Frankish, free|프랑크 사람·자유로운|la', 'Božidar|gift of God|하느님의 선물|sl',
                'Vladimir|rule of the world|세상을 다스리는|sl', 'Dalibor|fighter from afar|멀리서 온 싸움꾼|sl', 'Vjekoslav|eternal glory|영원한 영광|sl',
                'Slavko|glory|영광|sl', 'Kristijan|Christian|그리스도인|gr', 'Bartol|son of Talmai|탈마이의 아들|ar',
                'Grgur|watchful|깨어 있는|gr', 'Pavao|small|작은|la', 'Krunoslav|glory of the crown|왕관의 영광|sl',
                'Zlatko|golden|금 같은|sl', 'Ivo|yew tree|주목나무|ge', 'Nenad|unexpected|뜻밖의|sl',
                'Dragan|dear|소중한|sl', 'Vlado|rule, from Vladimir|다스리는(블라디미르)|sl', 'Neven|marigold|금잔화|sl',
                'Tihomir|quiet peace|고요한 평화|sl', 'Ljubo|love|사랑|sl', 'Silvio|of the forest|숲의|la',
                'Danijel|God is my judge|하느님은 나의 심판관|he', 'Toni|Roman family name, from Antun|로마 가문 이름(안툰)|la', 'Oliver|olive tree|올리브나무|la',
                'Erik|ruler forever|영원한 통치자|no',
            ].map(slNowRow('hr')),
            f: [
                'Mia|mine, beloved|나의·사랑하는|it', 'Mila|dear|다정한|sl', 'Marta|lady|여주인|ar',
                'Nika|victory|승리|gr', 'Ema|whole, universal|온전한|ge', 'Lucija|light|빛|la',
                'Rita|pearl, from Margarita|진주(마르가리타)|gr', 'Eva|life|생명|he', 'Sara|princess|공주|he',
                'Elena|torch, light|횃불·빛|gr', 'Klara|bright|밝은|la', 'Marija|Mary, Miriam|마리아·미리암|he',
                'Lara|from Larissa|라리사에게서|gr', 'Ana|grace|은총|he', 'Lana|flax|아마(삼)|sl',
                'Hana|grace|은총|he', 'Laura|laurel|월계수|la', 'Lea|weary|지친|he',
                'Iva|willow|버드나무|sl', 'Petra|rock|바위|gr', 'Franka|Frankish, free|프랑크 사람·자유로운|la',
                'Una|one|하나|la', 'Dora|gift|선물|gr', 'Lena|torch, from Helena|횃불(헬레나)|gr',
                'Leona|lioness|암사자|gr', 'Magdalena|woman of Magdala|막달라 여인|he', 'Tea|gift of God, from Doroteja|하느님의 선물(도로테야)|gr',
                'Vita|life|생명|la', 'Iris|rainbow|무지개|gr', 'Maša|Mary, from Marija|마리아(마리야)|he',
                'Luce|light|빛|la', 'Sofija|wisdom|지혜|gr', 'Aurora|dawn|새벽|la',
                'Bruna|brown|갈색의|ge', 'Mara|Mary, from Marija|마리아(마리야)|he', 'Roza|rose|장미|la',
                'Dunja|quince|모과|gr', 'Katja|pure, from Katarina|순결한(카타리나)|gr', 'Ivana|God is gracious|하느님은 자비로우시다|he',
                'Mirjana|Mary, Miriam|마리아·미리암|he', 'Katarina|pure|순결한|gr', 'Vesna|spring|봄|sl',
                'Nada|hope|희망|sl', 'Marina|of the sea|바다의|la', 'Martina|of Mars|마르스의|la',
                'Dragica|dear|소중한|sl', 'Sanja|dream|꿈|sl', 'Snježana|snowy|눈 같은|sl',
                'Jasna|clear, bright|맑은|sl', 'Ljiljana|lily|백합|sl', 'Željka|longing|그리움|sl',
                'Gordana|proud|자랑스러운|sl', 'Andreja|manly|사내다운|gr', 'Maja|great, from Maia|위대한(마이아)|gr',
                'Jelena|torch, light|횃불·빛|gr', 'Kristina|Christian|그리스도인|gr', 'Tanja|from Tatius, from Tatjana|타티우스에게서(타티야나)|la',
                'Sandra|defender of men, from Aleksandra|사람들을 지키는 이(알렉산드라)|gr', 'Danijela|God is my judge|하느님은 나의 심판관|he', 'Ines|pure|순결한|gr',
                'Antonija|Roman family name|로마 가문 이름|la', 'Josipa|God will add|하느님이 더하시리라|he', 'Anita|grace, from Ana|은총(아나)|he',
                'Nataša|Christmas, birthday|성탄·생일|la', 'Valentina|strong, healthy|강하고 건강한|la', 'Barbara|foreign|낯선|gr',
                'Biserka|pearl|진주|sl', 'Branka|glorious defender|영광스러운 수호자|sl', 'Vlasta|rule|다스림|sl',
                'Kata|pure, from Katarina|순결한(카타리나)|gr', 'Blanka|white|하얀|ge', 'Silvija|of the forest|숲의|la',
                'Tamara|date palm|대추야자|he', 'Helena|torch, light|횃불·빛|gr', 'Monika|advisor|조언하는 이|la',
                'Nevenka|marigold|금잔화|sl', 'Đurđica|lily of the valley|은방울꽃|sl',
            ].map(slNowRow('hr')),
            family: [
                'Horvat|Croat|크로아티아 사람', 'Kovačević|son of the smith|대장장이의 아들', 'Babić|son of the old woman|할머니의 아들', 'Marić|son of Mara|마라의 아들',
                'Jurić|son of Jure|유레의 아들', 'Novak|newcomer|새로 온 사람', 'Kovačić|son of the little smith|작은 대장장이의 아들', 'Knežević|son of the prince|영주의 아들',
                'Vuković|son of Vuk|부크의 아들', 'Matić|son of Mate|마테의 아들', 'Marković|son of Marko|마르코의 아들', 'Petrović|son of Petar|페타르의 아들',
                'Tomić|son of Toma|토마의 아들', 'Pavlović|son of Pavao|파바오의 아들', 'Perić|son of Pero|페로의 아들', 'Radić|son of Rade|라데의 아들',
                'Šarić|son of the dappled one|얼룩배기의 아들', 'Kovač|smith|대장장이', 'Božić|of Christmas|성탄의', 'Pavić|son of Pave|파베의 아들',
                'Grgić|son of Grga|그르가의 아들', 'Blažević|son of Blaž|블라주의 아들', 'Lovrić|son of Lovro|로브로의 아들', 'Šimić|son of Šime|시메의 아들',
                'Vidović|son of Vid|비드의 아들', 'Mikulić|son of Mikula|미쿨라의 아들', 'Petković|son of Petko|페트코의 아들', 'Bošnjak|Bosnian|보스니아 사람',
                'Mihaljević|son of Mihalj|미할의 아들', 'Bilić|son of the white one|흰 이의 아들', 'Klarić|son of Klara|클라라의 아들', 'Jukić|son of Juko|유코의 아들',
                'Bačić|son of Bače|바체의 아들', 'Rukavina|sleeve|소매', 'Barišić|son of Bariša|바리샤의 아들', 'Filipović|son of Filip|필립의 아들',
                'Brkić|son of the moustached one|콧수염 난 이의 아들', 'Šimunović|son of Šimun|시문의 아들', 'Martinović|son of Martin|마르틴의 아들', 'Ivanković|son of Ivanko|이반코의 아들',
                'Ivančić|son of little Ivan|작은 이반의 아들', 'Lukić|son of Luka|루카의 아들', 'Ivić|son of Ivo|이보의 아들', 'Perković|son of Perko|페르코의 아들',
                'Mandić|son of Manda|만다의 아들', 'Josipović|son of Josip|요시프의 아들', 'Pranjić|son of Pranjo|프라뇨의 아들', 'Ćosić|son of the beardless one|수염 없는 이의 아들',
                'Pejić|son of Pejo|페요의 아들', 'Zorić|son of Zora|조라의 아들', 'Crnković|son of the dark one|검은 이의 아들', 'Golubić|son of the dove|비둘기의 아들',
                'Kralj|king|왕', 'Kos|blackbird|지빠귀', 'Lončar|potter|옹기장이', 'Mlinarić|son of the miller|방앗간 주인의 아들',
                'Kolar|wheelwright|수레바퀴 장인', 'Tkalčić|son of the weaver|베 짜는 이의 아들', 'Pintarić|son of the cooper|통 장인의 아들', 'Kolarić|son of the wheelwright|수레바퀴 장인의 아들',
                'Medved|bear|곰', 'Vlašić|son of the Vlach|블라흐 사람의 아들', 'Jakovljević|son of Jakov|야코프의 아들', 'Vučković|son of Vučko|부치코의 아들',
                'Dujmović|son of Dujam|두얌의 아들', 'Tadić|son of Tade|타데의 아들', 'Grubišić|son of Grubiša|그루비샤의 아들', 'Jurišić|son of Juriša|유리샤의 아들',
                'Ćorić|son of the one-eyed|애꾸눈의 아들', 'Tomljenović|son of Tomljen|토믈렌의 아들', 'Kraljević|son of the king|왕의 아들', 'Bartulović|son of Bartul|바르툴의 아들',
                'Stipić|son of Stipe|스티페의 아들', 'Antić|son of Ante|안테의 아들', 'Popović|son of the priest|사제의 아들', 'Glavaš|big-headed|머리 큰 이',
                'Vidaković|son of Vidak|비다크의 아들', 'Matijević|son of Matija|마티야의 아들', 'Begović|son of the bey|베이의 아들', 'Kranjčec|man from Carniola|크라인 사람',
                'Benić|son of Bene|베네의 아들', 'Fabijanić|son of Fabijan|파비얀의 아들', 'Marinović|son of Marin|마린의 아들', 'Stanić|son of Stana|스타나의 아들',
                'Mihalić|son of Mihal|미할의 아들', 'Matković|son of Matko|마트코의 아들', 'Gašparović|son of Gašpar|가스파르의 아들', 'Franjić|son of Franjo|프라뇨의 아들',
                'Jurković|son of Jurko|유르코의 아들', 'Brezović|of the birches|자작나무의', 'Jozić|son of Jozo|요조의 아들', 'Nikolić|son of Nikola|니콜라의 아들',
                'Ilić|son of Ilija|일리야의 아들',
            ].map(slNowRow('hr')),
        },
    };
    const SLOVAK_NOW = {
        sk: {
            m: [
                'Jakub|held by the heel|발꿈치를 잡은 이|he', 'Samuel|name of God|하느님의 이름|he', 'Adam|man, earth|사람·흙|he',
                'Šimon|he has heard|그가 들으셨다|he', 'Michal|who is like God|누가 하느님과 같으랴|he', 'Oliver|olive tree|올리브나무|la',
                'Tomáš|twin|쌍둥이|ar', 'Filip|lover of horses|말을 사랑하는 이|gr', 'Matej|gift of God|하느님의 선물|he',
                'Martin|of Mars|마르스의|la', 'Tobias|God is good|하느님은 선하시다|he', 'Lukáš|man from Lucania|루카니아 사람|la',
                'Matúš|gift of God|하느님의 선물|he', 'Alex|defender, from Alexander|지키는 이(알렉산데르)|gr', 'Dominik|of the Lord|주님의|la',
                'Richard|strong ruler|강한 통치자|ge', 'Peter|rock|바위|gr', 'Dávid|beloved|사랑받는|he',
                'Patrik|nobleman|귀족|la', 'Sebastián|venerable|존경받는|gr', 'Kristián|Christian|그리스도인|gr',
                'Daniel|God is my judge|하느님은 나의 심판관|he', 'Marek|of Mars, from Marcus|마르스의(마르쿠스)|la', 'Teodor|gift of God|하느님의 선물|gr',
                'Ján|God is gracious|하느님은 자비로우시다|he', 'Jozef|God will add|하느님이 더하시리라|he', 'Milan|dear, gracious|다정한·사랑스러운|sl',
                'Juraj|farmer|농부|gr', 'Štefan|crown|왕관|gr', 'Ladislav|rule of glory|영광으로 다스리는 이|sl',
                'Pavol|small|작은|la', 'Marián|of Marius|마리우스의|la', 'Vladimír|rule of the world|세상을 다스리는|sl',
                'Miroslav|peace and glory|평화와 영광|sl', 'Tibor|man from Tibur|티부르 사람|la', 'Igor|guarded warrior|지켜 주는 전사|no',
                'Dušan|soul|영혼|sl', 'Ľubomír|love and peace|사랑과 평화|sl', 'Roman|Roman|로마 사람|la',
                'Stanislav|becoming glorious|영광스러워지는|sl', 'Rastislav|growing glory|자라는 영광|sl', 'Branislav|glorious defender|영광스러운 수호자|sl',
                'Anton|Roman family name|로마 가문 이름|la', 'Viliam|will and helmet|뜻과 투구|ge', 'Róbert|bright fame|빛나는 명성|ge',
                'Rudolf|famous wolf|이름난 늑대|ge', 'Ondrej|manly|사내다운|gr', 'Ľudovít|famous in battle|싸움에서 이름난|ge',
                'Radoslav|glad glory|기쁜 영광|sl', 'Imrich|ruler of the home, from Emmerich|집안의 통치자(에머리히)|ge', 'Alojz|famous warrior|이름난 전사|ge',
                'Emil|eager|애쓰는 이|la', 'Kamil|helper at the rites|제사를 돕는 이|la', 'Norbert|bright north|빛나는 북쪽|ge',
                'Erik|ruler forever|영원한 통치자|no', 'Marcel|little Marcus|작은 마르쿠스|la', 'Július|of the Julii|율리우스 가문의|la',
                'Gabriel|God is my strength|하느님은 나의 힘|he', 'Mikuláš|victory of the people|백성의 승리|gr', 'Vojtech|joy of the army|군대의 기쁨|sl',
                'Andrej|manly|사내다운|gr', 'Denis|of Dionysus|디오니소스의|gr', 'Boris|fighter|싸우는 이|sl',
                'Karol|free man|자유로운 사람|ge', 'Viktor|winner|이긴 이|la', 'Gustáv|staff of the gods|신들의 지팡이|no',
                'Benjamín|son of the right hand|오른손의 아들|he', 'Adrián|from Hadria|하드리아 출신|la', 'Leo|lion|사자|la',
                'Eduard|rich guard|부유한 수호자|ge', 'Jaroslav|fierce glory|거센 영광|sl', 'Bohuslav|glory of God|하느님의 영광|sl',
                'Dalibor|fighter from afar|멀리서 온 싸움꾼|sl', 'Vincent|conquering|이기는|la', 'Augustín|venerable|존엄한|la',
                'Ernest|earnest|진지한|ge', 'Svätopluk|holy host|거룩한 무리|sl',
            ].map(slNowRow('sk')),
            f: [
                'Sofia|wisdom|지혜|gr', 'Eliška|God is my oath, from Alžbeta|하느님은 나의 맹세(알주베타)|he', 'Viktória|victory|승리|la',
                'Nina|grace, from Anna|은총(안나)|he', 'Natália|Christmas, birthday|성탄·생일|la', 'Ema|whole, universal|온전한|ge',
                'Sára|princess|공주|he', 'Nela|from Petronela or Kornélia|페트로넬라·코르넬리아에게서|la', 'Olívia|olive tree|올리브나무|la',
                'Mia|mine, beloved|나의·사랑하는|it', 'Hana|grace|은총|he', 'Diana|divine|신성한|la',
                'Laura|laurel|월계수|la', 'Tamara|date palm|대추야자|he', 'Anna|grace|은총|he',
                'Emma|whole, universal|온전한|ge', 'Timea|honored|존경받는|gr', 'Karolína|free woman|자유로운 여인|ge',
                'Júlia|of the Julii|율리우스 가문의|la', 'Kristína|Christian|그리스도인|gr', 'Mária|Mary, Miriam|마리아·미리암|he',
                'Jana|God is gracious|하느님은 자비로우시다|he', 'Eva|life|생명|he', 'Katarína|pure|순결한|gr',
                'Zuzana|lily|백합|he', 'Monika|advisor|조언하는 이|la', 'Lucia|light|빛|la',
                'Martina|of Mars|마르스의|la', 'Veronika|bearer of victory|승리를 가져오는 이|gr', 'Ivana|God is gracious|하느님은 자비로우시다|he',
                'Andrea|manly|사내다운|gr', 'Lenka|torch, from Helena|횃불(헬레나)|gr', 'Petra|rock|바위|gr',
                'Michaela|who is like God|누가 하느님과 같으랴|he', 'Barbora|foreign|낯선|gr', 'Simona|she has heard|그녀가 들었다|he',
                'Alžbeta|God is my oath|하느님은 나의 맹세|he', 'Helena|torch, light|횃불·빛|gr', 'Dominika|of the Lord|주님의|la',
                'Silvia|of the forest|숲의|la', 'Gabriela|God is my strength|하느님은 나의 힘|he', 'Renáta|born again|다시 태어난|la',
                'Daniela|God is my judge|하느님은 나의 심판관|he', 'Jarmila|fierce and dear|거세고 다정한|sl', 'Ľudmila|dear to the people|백성에게 사랑받는|sl',
                'Margita|pearl|진주|gr', 'Terézia|harvester|추수하는 이|gr', 'Adriana|from Hadria|하드리아 출신|la',
                'Beáta|blessed|복받은|la', 'Dana|God is my judge, from Daniela|하느님은 나의 심판관(다니엘라)|he', 'Emília|eager|애쓰는 이|la',
                'Klaudia|of the Claudii|클라우디우스 가문의|la', 'Romana|Roman|로마 여인|la', 'Soňa|wisdom, from Sofia|지혜(소피아)|gr',
                'Tatiana|from Tatius|타티우스에게서|la', 'Zdenka|glory that stays here|여기 머무는 영광|sl', 'Žofia|wisdom|지혜|gr',
                'Bianka|white|하얀|it', 'Lea|weary|지친|he', 'Stella|star|별|la',
                'Liliana|lily|백합|la', 'Paulína|small|작은|la', 'Rebeka|captivating|매혹하는|he',
                'Rozália|rose|장미|la', 'Sabína|Sabine woman|사비니 여인|la', 'Agáta|good|착한|gr',
                'Anežka|pure|순결한|gr', 'Kamila|helper at the rites|제사를 돕는 이|la', 'Iveta|yew tree|주목나무|ge',
                'Lýdia|woman from Lydia|리디아 여인|gr', 'Marta|lady|여주인|ar',
            ].map(slNowRow('sk')),
            family: [
                'Horváth/Horváthová|Croat|크로아티아 사람|hu', 'Kováč/Kováčová|smith|대장장이', 'Varga/Vargová|cobbler|구두장이|hu', 'Tóth/Tóthová|Slovak|슬로바키아 사람|hu',
                'Nagy/Nagyová|big|큰|hu', 'Baláž/Balážová|from Blaise|블라시우스에게서|hu', 'Balog/Balogová|left-handed|왼손잡이|hu', 'Molnár/Molnárová|miller|방앗간 주인|hu',
                'Lukáč/Lukáčová|from Luke|루카스에게서|hu', 'Polák/Poláková|Pole|폴란드 사람', 'Novák/Nováková|newcomer|새로 온 사람', 'Szabó/Szabóová|tailor|재단사|hu',
                'Kollár/Kollárová|wheelwright|수레바퀴 장인', 'Gajdoš/Gajdošová|piper|백파이프 연주자', 'Hudák/Hudáková|musician|악사', 'Kuchár/Kuchárová|cook|요리사',
                'Šimko/Šimková|little Šimon|작은 시몬', 'Kmeť/Kmeťová|yeoman farmer|자영농', 'Mikula/Mikulová|from Mikuláš|미쿨라시에게서', 'Hrubý/Hrubá|coarse, big|거친·큰',
                'Čierny/Čierna|black|검은', 'Biely/Biela|white|흰', 'Malý/Malá|small|작은', 'Krajčír/Krajčírová|tailor|재단사',
                'Ševčík/Ševčíková|little shoemaker|작은 구두장이', 'Mráz/Mrázová|frost|서리', 'Sýkora/Sýkorová|titmouse|박새', 'Kučera/Kučerová|curly|곱슬머리',
                'Bartoš/Bartošová|from Bartolomej|바르톨로메이에게서', 'Ondruš/Ondrušová|from Ondrej|온드레이에게서', 'Jurík/Juríková|little Juraj|작은 유라이', 'Švec/Švecová|shoemaker|구두장이',
                'Hudec/Hudecová|fiddler|바이올린 켜는 이', 'Blaho/Blahová|bliss|복', 'Kráľ/Kráľová|king|왕', 'Bednár/Bednárová|cooper|통 장인',
                'Mlynár/Mlynárová|miller|방앗간 주인', 'Kováčik/Kováčiková|little smith|작은 대장장이', 'Michalík/Michalíková|little Michal|작은 미할', 'Petráš/Petrášová|from Peter|페테르에게서',
                'Holub/Holubová|dove|비둘기', 'Benko/Benková|from Benedikt|베네딕트에게서', 'Lacko/Lacková|from Ladislav|라디슬라우에게서', 'Fekete/Feketeová|black|검은|hu',
                'Farkaš/Farkašová|wolf|늑대|hu', 'Kiss/Kissová|small|작은|hu', 'Kovalčík/Kovalčíková|little smith|작은 대장장이', 'Bielik/Bieliková|whitey|흰둥이',
                'Čech/Čechová|Czech|체코 사람', 'Rusnák/Rusnáková|Rusyn|루신 사람', 'Slovák/Slováková|Slovak|슬로바키아 사람', 'Maďar/Maďarová|Hungarian|헝가리 사람',
                'Kubík/Kubíková|little Jakub|작은 야쿠프', 'Gregor/Gregorová|from Gregor|그레고르에게서', 'Kocúr/Kocúrová|tomcat|수고양이', 'Medveď/Medveďová|bear|곰',
                'Zajac/Zajacová|hare|산토끼', 'Vlk/Vlková|wolf|늑대', 'Sokol/Sokolová|falcon|매', 'Straka/Straková|magpie|까치',
                'Rak/Raková|crayfish|가재', 'Jančo/Jančová|from Ján|얀에게서', 'Hanko/Hanková|from Johann|요한에게서', 'Bača/Bačová|head shepherd|목자 우두머리',
                'Gazda/Gazdová|farmer|농장 주인', 'Richter/Richterová|judge|재판관|ge', 'Pavlík/Pavlíková|little Pavol|작은 파볼', 'Mazúr/Mazúrová|Masurian|마주리아 사람',
                'Ďurica/Ďuricová|from Juraj|유라이에게서', 'Kotlár/Kotlárová|coppersmith|구리 장인', 'Majerník/Majerníková|farmhand|농장 일꾼', 'Mikloš/Miklošová|from Miklós|미클로시에게서|hu',
                'Hornák/Hornáková|highlander|고지 사람', 'Dolník/Dolníková|lowlander|저지 사람', 'Repka/Repková|turnip|순무', 'Hruška/Hrušková|pear|배',
                'Jablonský/Jablonská|of the apple trees|사과나무 마을의', 'Zeleňák/Zeleňáková|green|초록', 'Gašpar/Gašparová|from Gašpar|가스파르에게서', 'Šulc/Šulcová|village head|마을 촌장|ge',
                'Šmid/Šmidová|smith|대장장이|ge', 'Šuster/Šusterová|shoemaker|구두장이|ge', 'Kalina/Kalinová|guelder rose|백당나무', 'Lipták/Liptáková|man from Liptov|리프토우 사람',
                'Tomko/Tomková|from Tomáš|토마시에게서', 'Pekár/Pekárová|baker|빵 굽는 이', 'Rybár/Rybárová|fisherman|어부', 'Tesár/Tesárová|carpenter|목수',
                'Novotný/Novotná|new settler|새 정착민', 'Dvorský/Dvorská|of the court|궁정의', 'Mikuš/Mikušová|from Mikuláš|미쿨라시에게서', 'Daňo/Daňová|from Daniel|다니엘에게서',
                'Fabián/Fabiánová|from Fabianus|파비아누스에게서|la',
            ].map(slNowRow('sk')),
        },
    };
    // Real people (and each country's "John Doe": Ivan Horvat, Jozef Mrkvička) are left out.
    const HR_NOW_NOT = new Set([
        'Luka Modrić', 'Ivan Rakitić', 'Mateo Kovačić', 'Davor Šuker', 'Zvonimir Boban', 'Franjo Tuđman', 'Andrej Plenković', 'Zoran Milanović',
        'Kolinda Grabar-Kitarović', 'Goran Ivanišević', 'Marin Čilić', 'Janica Kostelić', 'Ivica Kostelić', 'Blanka Vlašić', 'Sandra Perković',
        'Dražen Petrović', 'Toni Kukoč', 'Ivo Sanader', 'Stjepan Mesić', 'Ivan Meštrović', 'Ivan Perišić', 'Dejan Lovren', 'Joško Gvardiol',
        'Ivan Gundulić', 'Marko Marulić', 'Miroslav Krleža', 'Ivan Mažuranić', 'Ruđer Bošković', 'Faust Vrančić', 'Mario Mandžukić',
        'Danijel Subašić', 'Dominik Livaković', 'Ante Pavelić', 'Ante Starčević', 'Stjepan Radić', 'Jelena Rozga', 'Severina Vučković',
        'Oliver Dragojević', 'Zlatko Dalić', 'Slaven Bilić', 'Robert Prosinečki', 'Igor Štimac', 'Tin Ujević', 'Josip Broz', 'Petar Hektorović',
        'Ivan Horvat', 'Ana Horvat', 'Marija Horvat', 'Marko Horvat', 'Ivana Horvat', 'Marko Marković', 'Petar Petrović', 'Luka Lukić',
        'Josip Josipović', 'Nikola Nikolić', 'Toma Tomić', 'Ante Antić', 'Filip Filipović', 'Martin Martinović', 'Marin Marinović', 'Ivo Ivić',
        'Ivan Ivanković', 'Ivan Ivančić', 'Šime Šimić', 'Šimun Šimunović', 'Jure Jurić', 'Lovro Lovrić', 'Jakov Jakovljević', 'Ivan Kovačević',
        'Nikola Pokrivač', 'Ivica Olić', 'Darijo Srna', 'Vedran Ćorluka', 'Ivan Klasnić', 'Niko Kranjčar', 'Zlatko Kranjčar',
        'Ivana Brlić-Mažuranić', 'Vesna Pusić', 'Dino Rađa', 'Stojko Vranković', 'Mirko Filipović', 'Ivan Ljubičić', 'Mario Ančić', 'Ivo Karlović',
        'Iva Majoli', 'Marin Šimić', 'Damir Mihanović', 'Vlatko Marković', 'Ivan Kovač'].map(n => n.toLowerCase()));
    const SK_NOW_NOT = new Set([
        'Peter Sagan', 'Marek Hamšík', 'Martin Škrtel', 'Zdeno Chára', 'Peter Pellegrini', 'Robert Fico', 'Zuzana Čaputová', 'Andrej Kiska',
        'Ivan Gašparovič', 'Rudolf Schuster', 'Michal Kováč', 'Mikuláš Dzurinda', 'Iveta Radičová', 'Eduard Heger', 'Igor Matovič', 'Ľudovít Štúr',
        'Milan Rastislav Štefánik', 'Milan Štefánik', 'Andrej Hlinka', 'Jozef Tiso', 'Alexander Dubček', 'Gustáv Husák', 'Ján Kollár',
        'Martin Rázus', 'Anton Bernolák', 'Juraj Jánošík', 'Jozef Gabčík', 'Peter Šťastný', 'Marián Hossa', 'Miroslav Šatan', 'Pavol Demitra',
        'Dominika Cibulková', 'Daniela Hantuchová', 'Petra Vlhová', 'Martina Moravcová', 'Anton Tkáč', 'Matej Tóth', 'Juraj Kucka',
        'Milan Škriniar', 'Stanislav Lobotka', 'Ondrej Duda', 'Róbert Mak', 'Vladimír Weiss', 'Michal Handzuš', 'Pavol Hammel', 'Marika Gombitová',
        'Richard Müller', 'Jana Kirschner', 'Peter Nagy', 'Peter Lipa', 'Ján Novák', 'Jana Nováková', 'Jozef Mrkvička', 'Ferko Mrkvička',
        'Jakub Horváth', 'Ján Horváth', 'Mária Horváthová', 'Michal Michalík', 'Pavol Pavlík', 'Jakub Kubík', 'Juraj Jurík', 'Šimon Šimko',
        'Ondrej Ondruš', 'Peter Petráš', 'Lukáš Lukáč', 'Gašpar Gašpar', 'Daniel Daňo', 'Tomáš Tomko', 'Mikuláš Mikula', 'Mikuláš Mikuš',
        'Ján Jančo', 'Ladislav Lacko', 'Gregor Gregor', 'Fabián Fabián', 'Martin Kollár', 'Ján Kováč', 'Jozef Kováč', 'Vladimír Mečiar',
        'Ivan Mikloš', 'Pavol Országh', 'Milan Hodža', 'Ľudovít Fulla', 'Martin Benka', 'Ján Kadár', 'Juraj Jakubisko', 'Dušan Hanák',
        'Emília Vášáryová', 'Magda Vášáryová', 'Marián Labuda', 'Jozef Kroner', 'Michal Martikán', 'Elena Kaliská', 'Anastasia Kuzminová',
        'Ján Mucha', 'Peter Bondra', 'Žigmund Pálffy', 'Tomáš Tatar', 'Juraj Slafkovský', 'Šimon Nemec', 'Marek Mráz', 'Martin Horváth',
        'Michal Kováčik', 'Jaroslav Halák', 'Ján Lašák', 'Peter Budaj', 'Ľubomír Višňovský', 'Róbert Švehla', 'Miroslav Šatan'].map(n => n.toLowerCase()));
    const HR_KIN = [
        'Ivan Ivana Ivica Ivo Iva : ivan ivić ivanč', 'Marko : mark', 'Petar Petra : petr perić perk pet', 'Josip Josipa : josip jozić',
        'Matej Mateo : matić matij matk', 'Luka Lucija : luk', 'Ante Antun Antonija Toni : ant', 'Toma Tomislav : tomić tomlj', 'Juraj Jure : jur',
        'Šimun Šime : šim', 'Filip : filip', 'Grgur : grg', 'Pavao : pav', 'Mihael : mihal mihalj mikul', 'Nikola Niko : nikol',
        'Martin Martina : martin', 'Stjepan : stip stjep', 'Lovro : lovr', 'Bartol : bartul', 'Duje : duj', 'Klara : klar',
        'Marija Mara Maša : marić', 'Marin Marina : marin', 'Jakov : jakov', 'Franjo Fran Franka : franj pranj', 'Vito : vid', 'Mladen : mladen',
        'Kristijan Kristina : krst', 'Stana : stan'];
    const SK_KIN = [
        'Šimon : šim', 'Michal Michaela : michal', 'Mikuláš : mikul mikuš mikloš', 'Lukáš : luk', 'Juraj : jur ďur', 'Ondrej Andrej Andrea : ondr',
        'Peter Petra : petr', 'Pavol Paulína : pavl paul', 'Matej Matúš : matej', 'Ladislav : lack', 'Tomáš : tomk tomáš', 'Ján Jana : jan hank',
        'Jakub : kub', 'Daniel Daniela Dana : daň dan', 'Štefan : štef', 'Bartolomej : bartoš', 'Fabián : fabián', 'Ľudovít : ľudov',
        'Martin Martina : martin', 'Gregor : gregor', 'Benjamín : benk'];
    const hrKin = kinTest(HR_KIN), skKin = kinTest(SK_KIN);
    // One family in a list: the man's and the woman's form are one name (Novák / Nováková, Ivanov / Ivanova), and a few
    // family names that are one name in Poland and Czechia count as one across the two (Nowak / Novák, Król / Král).
    const SL_FAM_KEY = {};
    // v0.2.108: a family name in two lists (Kovalenko in Russia and Ukraine, Ivanov in Russia and Bulgaria) is one family.
    const SL_LISTS = { cz: CZECH_NOW.cz, ru: RUSSIAN_NOW.ru, ua: UKRAINIAN_NOW.ua, rs: SERBIAN_NOW.rs, bg: BULGARIAN_NOW.bg, hr: CROATIAN_NOW.hr, sk: SLOVAK_NOW.sk };
    for (const [c, D] of Object.entries(SL_LISTS)) {
        const key = {};
        for (const x of D.family) { const k = SL_FAM_KEY[x.t.toLowerCase()] || c + ':' + x.t.toLowerCase(); for (const t of [x.t, x.tf]) if (t) key[t.toLowerCase()] = k; }
        Object.assign(SL_FAM_KEY, key);
    }
    const SL_FAM_SAME = { 'cz:novák': 'pl:nowak', 'cz:král': 'pl:król', 'cz:sýkora': 'pl:sikora', 'cz:kos': 'pl:kos', 'cz:krupa': 'pl:krupa', 'cz:kozák': 'pl:kozak',
        // v0.2.115: one family in another spelling (Novak / Novák, Horvat / Horváth, Kovač / Kováč, Kralj / Kráľ / Król, Kolar / Kollár / Kolář …).
        'hr:novak': 'pl:nowak', 'sk:horváth': 'hr:horvat', 'sk:kováč': 'rs:kovač', 'hr:kralj': 'pl:król', 'sk:kráľ': 'pl:król', 'hr:kolar': 'cz:kolář',
        'sk:kollár': 'cz:kolář', 'sk:bednár': 'cz:bednář', 'sk:mlynár': 'cz:mlynář', 'sk:rybár': 'cz:rybář', 'sk:medveď': 'hr:medved', 'sk:mazúr': 'pl:mazur' };
    const slFamKey = p => { const s = String(p.text || '').toLowerCase(); const k = SL_FAM_KEY[s] || 'sl:' + s; return SL_FAM_SAME[k] || k; };
    // Given names that are one name in Poland, Czechia and Russia count as one in a list (Piotr / Petr / Pyotr,
    // Katarzyna / Kateřina / Yekaterina). Each line starts with the Polish form, which keeps the Polish key.
    const SL_SAME = ['Piotr Petr Pyotr Petro Petar', 'Paweł Pavel Pavlo Pavle', 'Tomasz Tomáš', 'Łukasz Lukáš Luka',
        'Andrzej Ondřej Andrei Andrii Andrej Andrey', 'Wojciech Vojtěch', 'Michał Michal Mikhail Mykhailo Mihajlo Mihail', 'Szymon Šimon Semyon Semen Simeon',
        'Marcin Martin', 'Jerzy Jiří Georgy Heorhii Đorđe Georgi', 'Józef Josef Yosyp', 'Stanisław Stanislav', 'Jarosław Jaroslav Yaroslav',
        'Mirosław Miroslav Myroslav', 'Franciszek František', 'Antoni Antonín', 'Krzysztof Kryštof', 'Szczepan Štěpán Stepan',
        'Mikołaj Mikuláš Nikolai Mykola Nikolay', 'Tadeusz Tadeáš', 'Wiktor Viktor', 'Dawid David Davyd', 'Mateusz Matouš Matvei Matvii Mateja Matey',
        'Maciej Matěj', 'Karol Karel', 'Ludwik Ludvík', 'Bogusław Bohuslav', 'Władysław Ladislav Vladislav Vladyslav', 'Zbigniew Zbyněk', 'Ignacy Ignác Ignat',
        'Teodor Fyodor Fedir', 'Aleksander Aleksandr Oleksandr Aleksandar', 'Leon Lev', 'Marek Mark Marko', 'Tymoteusz Timofei Tymofii', 'Jan Ivan',
        'Jakub Yakov Yakiv Jakov', 'Daniel Daniil Danylo Danilo', 'Borys Boris', 'Zofia Sofie Sofia Sofiia Sofija', 'Elżbieta Alžběta Elizaveta Jelisaveta',
        'Anna Hana Ana', 'Maria Marie Mariia Marija', 'Katarzyna Kateřina Yekaterina Kateryna Katarina Ekaterina', 'Małgorzata Markéta Margarita Marharyta',
        'Łucja Lucie', 'Teresa Tereza', 'Barbara Barbora Varvara', 'Weronika Veronika', 'Julia Julie Yulia Yuliia', 'Wiktoria Viktorie Viktoria Viktoriia',
        'Zuzanna Zuzana', 'Klara Klára', 'Natalia Natálie Nataliia Natalija Nataša', 'Emilia Emílie Emiliia Emilija', 'Rozalia Rozálie', 'Agnieszka Anežka',
        'Joanna Jana Ivanna', 'Ludmiła Ludmila Lyudmila Liudmyla', 'Krystyna Kristýna Kristina Khrystyna Hristina', 'Stanisława Stanislava', 'Sara Sára',
        'Agata Agáta Agafya', 'Ewa Eva Yeva', 'Mirosława Miroslava Myroslava', 'Helena Yelena Olena Jelena Elena', 'Irena Irina Iryna', 'Alicja Alisa',
        'Anastazja Anastasia Anastasiia Anastasija', 'Daria Darya Dariia Daryna Darija', 'Ksenia Kseniia Ksenija'];
    // v0.2.108: names with no Polish form count as one across Russia, Ukraine, Serbia and Bulgaria (Dmitry / Dmytro / Dimitar).
    const SL_SAME_EAST = ['Dmitry Dmytro Dimitar Dimitrije', 'Yury Yurii', 'Vasily Vasyl Vasilije Vasil', 'Bogdan Bohdan', 'Oleg Oleh', 'Igor Ihor',
        'Yevgeny Yevhen', 'Vitaly Vitalii', 'Anatoly Anatolii', 'Valery Valerii Valeri', 'Gennady Hennadii', 'Nikita Mykyta', 'Kirill Kyrylo Kiril',
        'Arseny Arsenii Arsenije', 'Yegor Yehor', 'Grigory Hryhorii', 'Konstantin Kostiantyn Kostadin Kosta', 'Vadim Vadym', 'Denis Denys', 'Maksim Maksym',
        'Artyom Artem', 'Ilya Illia Ilija Iliya', 'Svyatoslav Sviatoslav', 'Rostislav Rostyslav', 'Vyacheslav Viacheslav', 'Tikhon Tykhon',
        'Demyan Demian Damjan Damyan', 'Filip Pylyp', 'Timur Tymur', 'Svetlana Svitlana', 'Tatiana Tetiana Tatjana Tatyana', 'Olga Olha', 'Ulyana Uliana',
        'Valeria Valeriia', 'Taisia Taisiia', 'Vasilisa Vasylyna', 'Yevgenia Yevheniia', 'Lidia Lidiia', 'Larisa Larysa', 'Lilia Liliia', 'Stefania Stefaniia',
        'Nadezhda Nadiia', 'Vera Vira', 'Lyubov Liubov', 'Galina Halyna', 'Marina Maryna', 'Arina Yaryna Orysia'];
    // v0.2.115: new Croatian and Slovak spellings of a name already in a line above (the line's first name comes first).
    const SL_SAME_MORE = [
        'Jan Ján', 'Józef Josip Jozef', 'Jerzy Juraj Jure', 'Szczepan Stjepan Štefan', 'Paweł Pavao Pavol', 'Andrzej Ondrej', 'Wojciech Vojtech',
        'Michał Mihael', 'Szymon Šimun Šime', 'Tomasz Toma', 'Mateusz Mateo Matúš', 'Maciej Matej', 'Karol Karlo', 'Franciszek Fran Franjo',
        'Antoni Ante Antun Toni', 'Ludwik Ľudovít', 'Dawid Dávid', 'Daniel Danijel', 'Łucja Lucija Lucia', 'Wiktoria Viktória', 'Natalia Natália',
        'Julia Júlia', 'Krystyna Kristína', 'Maria Mária', 'Katarzyna Katarína', 'Elżbieta Alžbeta', 'Teresa Terézia', 'Zofia Žofia',
        'Ludmiła Ľudmila', 'Emilia Emília', 'Rozalia Rozália', 'Małgorzata Margita'];
    const SL_SAME_CANON = {};
    for (const g of [...SL_SAME, ...SL_SAME_EAST, ...SL_SAME_MORE]) { const [canon, ...rest] = g.split(' '); for (const t of rest) SL_SAME_CANON[t] = canon; }
    // Which roots have a Today list, and from which country. The one Era row turns all of them on together.
    const NOW_ROOTS = { latin: 'it', germanic: 'de', norman: 'fr', oldenglish: 'gb', norse: 'sc', celtic: 'ce', greek: 'gr', slavic: 'pl' };
    const NOW_NAMES = { it: LATIN_NOW.it, de: GERMAN_NOW.de, fr: FRENCH_NOW.fr, gb: BRITISH_NOW.gb, sc: SCANDI_NOW.sc, ce: CELTIC_NOW.ce, gr: GREEK_NOW.gr, pl: POLISH_NOW.pl, es: SPANISH_NOW.es, pt: PORTUGUESE_NOW.pt, cz: CZECH_NOW.cz, ru: RUSSIAN_NOW.ru, ua: UKRAINIAN_NOW.ua, rs: SERBIAN_NOW.rs, bg: BULGARIAN_NOW.bg, hr: CROATIAN_NOW.hr, sk: SLOVAK_NOW.sk };
    const NOW_NOT = { it: LAT_NOW_NOT, de: DE_NOW_NOT, fr: FR_NOW_NOT, gb: GB_NOW_NOT, sc: SC_NOW_NOT, ce: CE_NOW_NOT, gr: GR_NOW_NOT, pl: PL_NOW_NOT, es: ES_NOW_NOT, pt: PT_NOW_NOT, cz: CZ_NOW_NOT, ru: RU_NOW_NOT, ua: UA_NOW_NOT, rs: RS_NOW_NOT, bg: BG_NOW_NOT, hr: HR_NOW_NOT, sk: SK_NOW_NOT };
    const NOW_BRANCH = { it: 'now', de: 'nowde', fr: 'nowfr', gb: 'nowgb', sc: 'nowsc', ce: 'nowce', gr: 'nowgr', pl: 'nowpl', es: 'nowes', pt: 'nowpt', cz: 'nowcz', ru: 'nowru', ua: 'nowua', rs: 'nowrs', bg: 'nowbg', hr: 'nowhr', sk: 'nowsk' };
    const NOW_COUNTRY_EN = { it: 'Italy', de: 'Germany', fr: 'France', gb: 'Britain', sc: 'Scandinavia', ce: 'Ireland and Wales', gr: 'Greece', pl: 'Poland', es: 'Spain', pt: 'Portugal', cz: 'Czechia', ru: 'Russia', ua: 'Ukraine', rs: 'Serbia', bg: 'Bulgaria', hr: 'Croatia', sk: 'Slovakia' };
    const nowCountry = c => (Object.values(NOW_ROOTS).includes(c) || LAT_LANDS.includes(c) || SLAV_LANDS.includes(c) ? c : '');
    // v0.2.105: Spain and Portugal give two family names: the first is the one people go by in Spain, the last in Portugal.
    const NOW_TWO_FAM = { es: 'first', pt: 'last' };
    // v0.2.98: a Scandinavian name says its land too ("Scandinavia today (Sweden)"); v0.2.100: so does a Celtic one
    // ("Celtic today (Wales)"). The other lists have one country each.
    const NOW_LANDS = { sc: SC_LANDS, ce: CE_LANDS };
    // v0.2.106: a country chip row under the Era row for each root with several countries. Latin and Slavic pick
    // a list (Italy / Spain / Portugal, Poland / Czechia / Russia; default the first, as before); Celtic and Norse pick
    // lands inside their list (default all on, so names come out as before). Several can be on; the last one stays on.
    const LAND_ROWS = {
        latin: { key: 'latLands', lands: LAT_LANDS, def: ['it'], group: 'latland', id: 'tbd_latland' },
        celtic: { key: 'ceLands', lands: CE_LANDS, def: CE_LANDS, group: 'celand', id: 'tbd_celand' },
        norse: { key: 'scLands', lands: SC_LANDS, def: SC_LANDS, group: 'scland', id: 'tbd_scland' },
        slavic: { key: 'slavLands', lands: SLAV_LANDS, def: ['pl'], group: 'slavland', id: 'tbd_slavland' },
    };
    const LAND_GROUP_ROOT = { latland: 'latin', celand: 'celtic', scland: 'norse', slavland: 'slavic' };
    const LAND_EN = { n: 'Norway', s: 'Sweden', d: 'Denmark', i: 'Ireland', w: 'Wales' };
    const pickedLands = (form = {}, root = 'latin') => {
        const R = LAND_ROWS[root];
        if (!R) return [];
        const v = form[R.key];
        const a = Array.isArray(v) ? R.lands.filter(x => v.includes(x)) : [];
        return a.length ? a : [...R.def];
    };
    const pickedSlavLands = (form = {}) => pickedLands(form, 'slavic');
    // The countries a root's Today names come from, for the "Copy all" line.
    function nowCountriesEn(form, r) {
        if (r === 'latin' || r === 'slavic') return pickedLands(form, r).map(c => NOW_COUNTRY_EN[c]).join(', ');
        const R = LAND_ROWS[r];
        if (R && pickedLands(form, r).length < R.lands.length) return pickedLands(form, r).map(x => LAND_EN[x]).join(', ');
        return NOW_COUNTRY_EN[NOW_ROOTS[r]];
    }
    // v0.2.102: Greece — a woman takes the woman's form of a family name; a given name never meets a family name made from it.
    // v0.2.104: Poland the same way (Kowalski / Kowalska; no Piotr Piotrowski).
    const NOW_KIN = { gr: grKin, pl: plKin, es: ibKin, pt: ibKin, cz: czKin, ru: ruKin, ua: uaKin, rs: rsKin, bg: bgKin, hr: hrKin, sk: skKin };
    const nowFamForm = (row, g) => (g === 'f' && row.tf ? { ...row, t: row.tf } : row);
    const nowLandOf = (c, land) => (NOW_LANDS[c] && NOW_LANDS[c].includes(land) ? land : '');
    const nowBranchOf = r => (nowLandOf(r.latNow, r.latLand) ? NOW_BRANCH[r.latNow] + r.latLand : NOW_BRANCH[r.latNow]);
    const scLand = (D, land) => ({ m: D.m.filter(x => x.lands.includes(land)), f: D.f.filter(x => x.lands.includes(land)), family: D.family.filter(x => x.lands.includes(land)) });
    const nowSet = form => !!form.rootEra && typeof form.rootEra === 'object' && Object.keys(NOW_ROOTS).some(r => form.rootEra[r] === 'now');
    function rootEra(form = {}, root = 'latin') {
        return NOW_ROOTS[root] && nowSet(form) ? 'now' : 'old';
    }
    // Only known roots and values are kept; Today is one switch for every root that has a list.
    function rootEraClean(form = {}) {
        const out = {};
        if (nowSet(form)) for (const r of Object.keys(NOW_ROOTS)) out[r] = 'now';
        return out;
    }
    // Today's names for this list: the Era row on Today, a person, a common name, not merged.
    const latNowOn = form => isCache(form) && form.target === 'person' && nowSet(form);
    function latNowFrag(row, c = 'it') {
        const from = row.from !== c && LAT_FROM[row.from];
        return { t: row.t, en: from ? `${row.en} (${from[0]})` : row.en, ko: from ? `${row.ko} (${from[1]})` : row.ko };
    }
    // One name: a given name (and a second one for a middle name) and a family name, with no famous pairs.
    function nowOne(form, root, rnd = Math.random) {
        // v0.2.105: Latin picks one of the Latin countries chips (no more of rnd while only Italy is on).
        // v0.2.106: Slavic the same way (Poland / Czechia / Russia).
        const lands = root === 'latin' ? pickedLatLands(form) : root === 'slavic' ? pickedSlavLands(form) : null;
        const c = lands ? (lands.length > 1 ? pick(lands, rnd) : lands[0]) : NOW_ROOTS[root];
        const NOT = NOW_NOT[c];
        const g = genderOf(form, rnd);
        // v0.2.98: Scandinavia — one person is from one land (Norway, Sweden or Denmark), given and family name both.
        // v0.2.100: Celtic the same way (Ireland or Wales). Lists with one country use no more of rnd here.
        // v0.2.106: only the lands whose chips are on (all of them by default: the same pick as before).
        const land = NOW_LANDS[c] ? pick(LAND_ROWS[root] ? pickedLands(form, root) : NOW_LANDS[c], rnd) : '';
        const D = land ? scLand(NOW_NAMES[c], land) : NOW_NAMES[c];
        const br = land ? NOW_BRANCH[c] + land : NOW_BRANCH[c];
        const at = land ? { latLand: land } : {};
        const parts = Array.isArray(form.parts) ? form.parts.filter(p => NAME_PARTS.includes(p)) : ['given'];
        const fixed = parts.includes('family') ? cleanPiece(form.fixedFamily) : '';
        let best = null;
        for (let i = 0; i < 40; i++) {
            const given = pick(D[g], rnd);
            // v0.2.106: a Russian middle name is the father's name (Ivanovich / Ivanovna); v0.2.108: Ukrainian and Bulgarian too.
            const middle = parts.includes('middle') ? pick(PATRO[c] ? PATRO[c][g] : D[g].filter(x => x.t !== given.t), rnd) : null;
            const fam = parts.includes('family') && !fixed ? nowFamForm(pick(D.family, rnd), g) : null;
            const famText = fixed || (fam ? fam.t : '');
            // v0.2.105: a second family name for Spain and Portugal (not the same family twice).
            const fam2 = famText && NOW_TWO_FAM[c] ? pick(D.family, rnd) : null;
            best = { given, middle, fam, fam2 };
            const fams = [famText, fam2 ? fam2.t : ''].filter(Boolean);
            if (fam2 && nowFamKey(c, { text: famText }) === nowFamKey(c, { text: fam2.t })) continue;
            if (fams.some(f => f.toLowerCase() === given.t.toLowerCase() || (middle && f.toLowerCase() === middle.t.toLowerCase()))) continue;
            if (fams.some(f => NOT.has(`${given.t} ${f}`.toLowerCase())) || (fam2 && NOT.has(`${given.t} ${fams.join(' ')}`.toLowerCase()))) continue;
            if (NOW_KIN[c] && fams.some(f => [given, middle].some(x => x && NOW_KIN[c](x.t, f)))) continue;
            break;
        }
        const { given, middle, fam, fam2 } = best;
        const pieces = [{ role: 'given', text: given.t, frags: [latNowFrag(given, c)] }];
        if (middle) pieces.push({ role: 'middle', text: middle.t, frags: [latNowFrag(middle, c)] });
        const famPieces = [];
        if (fixed) famPieces.push({ role: 'family', text: fixed, fixed: true });
        else if (fam) famPieces.push({ role: 'family', text: fam.t, frags: [latNowFrag(fam, c)] });
        // The family name typed in is the one people go by: first in Spain, last in Portugal.
        if (fam2) famPieces[NOW_TWO_FAM[c] === 'last' ? 'unshift' : 'push']({ role: 'family', text: fam2.t, frags: [latNowFrag(fam2, c)] });
        pieces.push(...famPieces);
        // The "Italy today" / "Germany today" mark goes once, on the last part that has fragments.
        const last = [...pieces].reverse().find(p => p.frags);
        if (last) last.branch = br;
        if (pieces.length === 1) return { name: given.t, frags: pieces[0].frags, branch: br, root, cache: true, latNow: c, ...at, kind: 'common', gender: g };
        return { name: pieces.map(p => p.text).join(' '), pieces, root, cache: true, latNow: c, ...at, kind: 'common', gender: g };
    }
    const latinNowOne = (form, rnd = Math.random) => nowOne(form, 'latin', rnd);
    // 🔄 on one part of a Today name: another real given name of the same gender, or another family name.
    function latinNowPiece(src, k, avoid = [], rnd = Math.random) {
        const p = src.pieces?.[k];
        if (!p || p.fixed) return null;
        const c = nowCountry(src.latNow) || 'it';
        const D = nowLandOf(c, src.latLand) ? scLand(NOW_NAMES[c], src.latLand) : NOW_NAMES[c], NOT = NOW_NOT[c];
        const g = src.gender === 'f' ? 'f' : 'm';
        const list = p.role === 'family' ? D.family : p.role === 'middle' && PATRO[c] ? PATRO[c][g] : (p.role === 'given' || p.role === 'middle') ? D[g] : null;
        if (!list) return null;
        const others = src.pieces.filter((q, j) => j !== k).map(q => q.text.toLowerCase());
        const banned = new Set([p.text, ...avoid].map(a => String(a).toLowerCase()));
        const given = src.pieces.find(q => q.role === 'given'), family = src.pieces.find(q => q.role === 'family');
        for (let i = 0; i < 40; i++) {
            const row = p.role === 'family' ? nowFamForm(pick(list, rnd), g) : pick(list, rnd);
            if (banned.has(row.t.toLowerCase()) || others.includes(row.t.toLowerCase())) continue;
            const pair = p.role === 'family' ? `${given?.text} ${row.t}` : p.role === 'given' && family ? `${row.t} ${family.text}` : '';
            if (pair && NOT.has(pair.toLowerCase())) continue;
            const KIN = NOW_KIN[c];
            if (KIN && (p.role === 'family' ? src.pieces.some((q, j) => j !== k && (q.role === 'given' || q.role === 'middle') && KIN(q.text, row.t)) : family && KIN(row.t, family.text))) continue;
            // v0.2.105: with two family names, the other one counts too (not the same family twice, no famous pair).
            const fams2 = src.pieces.filter((q, j) => j !== k && q.role === 'family');
            if (NOW_TWO_FAM[c] && fams2.length) {
                if (p.role === 'family' && fams2.some(q => nowFamKey(c, q) === nowFamKey(c, { text: row.t }))) continue;
                const g2 = p.role === 'given' ? row.t : given?.text;
                const all = src.pieces.map((q, j) => (j === k ? row.t : q.text)).filter((x, j) => src.pieces[j].role === 'family');
                if (all.some(f => NOT.has(`${g2} ${f}`.toLowerCase())) || NOT.has(`${g2} ${all.join(' ')}`.toLowerCase())) continue;
                if (KIN && all.some(f => src.pieces.some((q, j) => (q.role === 'given' || q.role === 'middle') && KIN(j === k ? row.t : q.text, f)))) continue;
            }
            const out = { ...p, text: row.t, frags: [latNowFrag(row, c)] };
            return out;
        }
        return null;
    }
    // Merge runs as Split while a root with a Today list is on Today (real names don't blend with another root).
    function latMergeOff(form = {}) {
        return isCache(form) && form.rootMix === 'merge' && cacheRoots(form).length > 1 && cacheRoots(form).some(r => NOW_ROOTS[r]) && latNowOn(form);
    }
    // v0.2.93: an Italian family name and its other number are one name in a list (Grasso / Grassi, Bruno / Bruni).
    const latFamKey = p => 'it:' + p.text.toLowerCase().replace(/[aeio]$/, '');
    // v0.2.94: German spellings of one family name are one name in a list (Meyer / Meier / Maier / Mayer,
    // Schmidt / Schmitt / Schmid, Hoffmann / Hofmann, Lang / Lange, Kuhn / Kühn, Vogt / Voigt, Wolf / Wolff).
    const deFamKey = p => 'de:' + p.text.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss')
        .replace(/ff/g, 'f').replace(/oi/g, 'o').replace(/[ae][iy]/g, 'ei').replace(/e$/, '').replace(/(dt|tt|d)$/, 't');
    // v0.2.96: French spellings of one family name are one name in a list (Lefèvre / Lefebvre, Leroux / Le Roux,
    // Leclerc / Leclercq, Gautier / Gauthier, Renaud / Renault, Dupuy / Dupuis): no accents, no gap, no "Le".
    const frFamKey = p => 'fr:' + p.text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[\s-]+/g, '')
        .replace(/^le(?=[a-z]{3})/, '').replace(/bvre$/, 'vre').replace(/cq$/, 'c').replace(/th/g, 't').replace(/ault$/, 'aut').replace(/uis$/, 'uy').replace(/d$/, 't');
    // v0.2.96: French given names that are one name in another form count as one (Léo / Léon, Mathis / Mathéo / Mathieu,
    // Jean / Yann / Jean-Pierre, Marie / Manon / Marie-Claire, Anne / Anna / Anaïs).
    const FR_SAME = ['Léo Léon', 'Noah Noé', 'Mathis Mathéo Mathieu', 'Louis Ludovic Loïc', 'Jean Yann Jean-Pierre Jean-Luc Jean-Marc Jean-François Jean-Claude',
        'Pierre Pierre-Louis', 'Sébastien Bastien', 'Stéphane Étienne', 'Tom Thomas', 'Jules Julien',
        'Marie Manon Mia Marie-Claire Marie-Christine Marie-Hélène', 'Anne Anna Anaïs Ninon Anne-Sophie Anne-Laure', 'Louise Lou', 'Julie Julia Juliette',
        'Margaux Margot', 'Hélène Léna', 'Inès Agnès', 'Clara Claire', 'Caroline Charlotte', 'Isabelle Elsa'];
    // v0.2.97: British spellings of one family name are one name in a list (Clark / Clarke, Thomson / Thompson,
    // Davies / Davis, Reid / Reed / Read, Gray / Grey, Smith / Smyth, Phillips / Philips, Stevens / Stephens, MacDonald / McDonald).
    const gbFamKey = p => 'gb:' + p.text.toLowerCase().replace(/^mac/, 'mc').replace(/ph/g, 'f').replace(/v/g, 'f').replace(/mps/g, 'ms')
        .replace(/(.)\1/g, '$1').replace(/ies$/, 'is').replace(/e[ay]$/, 'ay').replace(/(ee|ea|ei)/g, 'e').replace(/y/g, 'i').replace(/e$/, '');
    // v0.2.97: British given names that are one name in another form count as one (Oliver / Ollie, Thomas / Tommy,
    // Elizabeth / Eliza / Elsie / Isabella, Henry / Harry, John / Jack / Ian).
    const GB_SAME = ['Oliver Ollie', 'Thomas Tommy', 'Theodore Theo Teddy Edward', 'Henry Harry Harrison', 'John Jack Ian', 'James Jacob', 'Louis Louie',
        'Lucas Luke', 'Robert Bobby', 'Neil Nigel', 'Nicholas Colin',
        'Sophia Sophie', 'Amelia Emilia Emily Millie', 'Elizabeth Eliza Elsie Isabella Lisa', 'Charlotte Lottie Carol', 'Margaret Margot Maisie Daisy Megan',
        'Rose Rosie', 'Evie Evelyn', 'Eleanor Ellie Helen', 'Hannah Anne Nancy', 'Catherine Katie', 'Jane Janet Joan Joanne', 'Julie Gillian', 'Lauren Laura',
        'Alice Alison'];
    // v0.2.98: Scandinavian spellings of one family name are one name in a list (Hansen / Hansson, Andersen / Andersson,
    // Nielsen / Nilsen / Nilsson, Christensen / Kristensen, Pedersen / Petersen / Pettersen, Knudsen / Knutsen, Svendsen / Svensson,
    // Lund / Lunde, Berg / Berge, Haugen / Hauge): no marks, c → k, -son → -sen, double letters once.
    const SC_FAM_SAME = { lunde: 'lund', berge: 'berg', bakken: 'bakke', haugen: 'haug', hauge: 'haug', moen: 'moe', lien: 'lie' };
    const scFamKey = p => {
        const s = p.text.toLowerCase().replace(/ø/g, 'o').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '')
            .replace(/ch/g, 'k').replace(/c/g, 'k').replace(/qu/g, 'kv').replace(/q/g, 'k').replace(/w/g, 'v').replace(/ie/g, 'i').replace(/eder/g, 'eter').replace(/frederik/g, 'fredrik')
            .replace(/(.)\1/g, '$1').replace(/son$/, 'sen').replace(/ndsen$/, 'nsen').replace(/dsen$/, 'tsen');
        return 'sc:' + (SC_FAM_SAME[s] || s);
    };
    // v0.2.98: Scandinavian given names that are one name in another form or another land count as one
    // (Oskar / Oscar, Mikkel / Mikael / Michael, Johan / Jens / Hans, Sofie / Sofia, Anna / Hanna / Johanne).
    const SC_SAME = ['Oskar Oscar', 'Aksel Axel', 'Theodor Theo Ted', 'Leo Leon', 'Mikkel Mikael Michael', 'Viktor Victor', 'Johan Johannes Jens Hans Jan',
        'Nils Niels Niklas', 'Per Peter Pelle', 'Ole Olav Olle', 'Karl Carl Kalle', 'Håkon Håkan', 'Bjørn Björn', 'Frederik Fredrik', 'Kristian Christian',
        'Kristoffer Christoffer', 'Thomas Tomas', 'William Vilhelm', 'Walter Valter', 'Mathias Mats Mads', 'Henrik Henning', 'Sigurd Sigge', 'Alexander Sander',
        'Sven Svend Svein', 'Jørgen Göran', 'Tor Torbjørn Torben', 'Martin Morten', 'Stefan Steffen', 'Even Øyvind', 'Andreas Anders', 'Kasper Jesper',
        'Sofie Sofia Sonja', 'Nora Leonora Ellinor', 'Ellen Elin Lena Lene', 'Maria Marie Maja Molly', 'Anna Anne Annika Hanna Hanne Johanne Jenny',
        'Elisabeth Elsa Isabella Iben', 'Emilie Mille', 'Hedvig Hedda', 'Astrid Asta', 'Wilma Vilma', 'Clara Klara', 'Kristina Kirsten Kerstin',
        'Birgitta Birgitte Berit Britt', 'Margareta Marit Mette', 'Karin Kari Kaja Katrine Trine', 'Sigrid Siri', 'Solveig Solvej', 'Liv Live Liva',
        'Ulrika Ulla', 'Karla Lotte'];
    // v0.2.100: Celtic family names use the British key, so a Welsh Jones and a British Jones are one name in a list.
    const nowFamKey = (c, p) => (c === 'de' ? deFamKey(p) : c === 'fr' ? frFamKey(p) : c === 'gb' || c === 'ce' ? gbFamKey(p) : c === 'sc' ? scFamKey(p) : c === 'gr' ? grFamKey(p) : c === 'pl' ? plFamKey(p) : c === 'es' || c === 'pt' ? ibFamKey(p) : SLAV_LANDS.includes(c) ? slFamKey(p) : latFamKey(p));
    // v0.2.95: German given names that are one name in another form count as one (Sophia / Sophie,
    // Hanna / Johanna / Anna, Jan / Hannes / Johannes / Hans), so one list doesn't give both.
    const DE_SAME = ['Sophia Sophie', 'Lea Lia', 'Luisa Luise', 'Hanna Johanna Jana Anna Anja Annika Anke', 'Christina Christine Kerstin',
        'Katharina Katrin Karin', 'Elisa Elisabeth Lisa Bettina', 'Lena Helena Leni', 'Charlotte Lotta Carla', 'Marie Mia Marlene', 'Margarete Greta',
        'Inge Ingrid', 'Birgit Brigitte', 'Jan Hannes Johannes Hans Jens', 'Leon Leo', 'Max Maximilian', 'Niklas Nils Klaus', 'Jürgen Jörg Georg',
        'Heinrich Heinz Hendrik', 'Friedrich Fritz', 'Mats Matthias', 'Lorenz Lars', 'Kurt Konrad', 'Tom Thomas', 'Dieter Dirk', 'Rolf Rudolf', 'Ben Benjamin'];
    const NOW_SAME = { de: DE_SAME, fr: FR_SAME, gb: GB_SAME, sc: SC_SAME, ce: CE_SAME, gr: GR_SAME, pl: PL_SAME, es: IB_SAME };
    const NOW_SAME_KEY = {};
    for (const [c, groups] of Object.entries(NOW_SAME)) {
        NOW_SAME_KEY[c] = {};
        groups.forEach((g, i) => { for (const t of g.split(' ')) NOW_SAME_KEY[c][t] = c + i; });
    }
    // v0.2.105: Spain and Portugal share one table, so Juan and João count as one name across the two.
    NOW_SAME_KEY.pt = NOW_SAME_KEY.es;
    // One list doesn't give the same given name twice while others are left.
    function latNowHeads(n) {
        // v0.2.106: Czech and Russian names go by their Polish form (Petr / Pyotr → Piotr); v0.2.108: every Slavic list.
        const slav = n.latNow !== 'pl' && SLAV_LANDS.includes(n.latNow);
        const canon = t => (slav ? SL_SAME_CANON[t] || t : t);
        const table = slav ? NOW_SAME_KEY.pl : NOW_SAME_KEY[n.latNow];
        const key = t => 'n:' + ((table && table[canon(t)]) || canon(t).toLowerCase());
        return n.pieces ? n.pieces.filter(p => p.role === 'given' || p.role === 'middle').map(p => key(p.text)) : [key(n.name)];
    }
    // The Era row: shown for people when a Western root is on; the tip names the countries and the roots still old.
    const WEST_ROOTS = CACHE_ROOTS;
    const latEraShow = form => form.target === 'person' && pickedRoots(form).some(r => WEST_ROOTS.includes(r));
    // v0.2.105: the Latin countries row, under the Era row while Latin is on and the Era is Today.
    const latLandShow = form => latEraShow(form) && pickedRoots(form).includes('latin') && nowSet(form);
    // v0.2.106: the same for every root with a country row.
    const landShow = (form, root) => latEraShow(form) && pickedRoots(form).includes(root) && nowSet(form);
    function latEraTipText(form = {}, L = T()) {
        const era = nowSet(form) ? 'now' : 'old';
        if (era === 'old') return '';
        const left = pickedRoots(form).filter(r => WEST_ROOTS.includes(r) && !NOW_ROOTS[r]);
        return L.latEraTip.now + (left.length ? ' ' + L.latEraOld.replace('{roots}', left.map(r => L.roots[r] || r).join(', ')) : '');
    }
    function cacheOneRaw(form, root, kind, rnd = Math.random, mix = null) {
        const pair = Array.isArray(mix) && mix.length === 2 && mix[0] !== mix[1] ? mix : null;
        if (root === 'korean' && !pair) return form.target === 'place' ? koreanPlace(form, rnd) : koreanOne(form, rnd);
        if (root === 'chinese' && !pair) {
            const n = form.target === 'place' ? chinesePlace(form, rnd) : chineseOne(form, rnd);
            // v0.2.114: drawn with Traditional on.
            if (n && n.kor && zhScript(form) === 'trad') n.kor.trad = true;
            return n;
        }
        // v0.2.117: Japanese places.
        if (root === 'japanese' && !pair) return form.target === 'place' ? japanesePlace(form, rnd) : japaneseOne(form, rnd);
        // v0.2.92: Latin on Today — a common name is a real Italian name; other kinds stay old.
        // v0.2.94: Germanic on Today — a real German name.
        if (NOW_ROOTS[root] && !pair && kind === 'common' && latNowOn(form)) return nowOne(form, root, rnd);
        if (form.target === 'place') {
            const p = pair ? cachePlace(pair[0], PLACE_CATS[normalizeKind('place', form.kind)] || null, rnd, false, pair[1])
                : cachePlace(root, PLACE_CATS[normalizeKind('place', form.kind)] || null, rnd);
            return { name: p.text, frags: p.frags, root: pair ? pair[0] : root, ...(pair ? { mix: pair } : {}), cache: true };
        }
        const R = CACHE[root];
        const g = genderOf(form, rnd);
        const parts = (Array.isArray(form.parts) ? form.parts : ['given']).filter(p => NAME_PARTS.includes(p));
        const fixed = parts.includes('family') ? cleanPiece(form.fixedFamily) : '';
        const pieces = [];
        const mixed = pair ? { mix: pair } : {};
        // A middle name mixes the same two roots the other way round, for variety.
        const giv = (flip = false, want = '') => (pair ? cacheGiven(flip ? pair[1] : pair[0], g, rnd, flip ? pair[0] : pair[1]) : cacheGiven(root, g, rnd, '', want));
        let given = giv();
        // v0.2.35: a Celtic name keeps to one language from the given name to the family name and home place.
        const want = R.branchOf ? (celtOf(given.frags) || (rnd() < 0.5 ? 'G' : 'W')) : '';
        if (kind === 'scholar') given = latinGiven(given, g);
        if (kind === 'religious') pieces.push({ role: 'title', text: pick(R.titles[g], rnd), fixed: true });
        if (kind === 'royal') pieces.push({ role: 'title', text: royalTitle(root, g, rnd), fixed: true });
        if (parts.includes('given') || !parts.length) pieces.push({ role: 'given', text: given.text, frags: given.frags });
        if (parts.includes('middle')) {
            let m = giv(rnd() < 0.5, want);
            if (kind === 'scholar') m = latinGiven(m, g);
            pieces.push({ role: 'middle', text: m.text, frags: m.frags });
        }
        if (kind === 'religious') {
            // Monks and saints go by "of a place" instead of a family name.
            const pl = cachePlace(root, null, rnd, true, '', want);
            const w = withParticle(R.of, pl.text);
            pieces.push({ role: 'origin', text: w.joined, frags: pl.frags });
        } else if (kind === 'royal') {
            const e = royalEpithet(root, rnd, g);
            pieces.push({ role: 'epithet', text: e.text, frags: e.frags });
        } else if (kind === 'warrior') {
            const e = warEpithet(root, rnd, g);
            pieces.push({ role: 'epithet', text: e.text, frags: e.frags });
        } else if (kind === 'scholar') {
            // A Latin surname always: it is what makes a scholar's name (Copernicus, Erasmus Roterodamus).
            const f = scholarFamily(root, g, rnd, fixed, want);
            pieces.push(f.fixed ? { role: 'family', text: f.text, fixed: true } : { role: 'family', text: f.text, frags: f.frags, branch: f.branch });
        } else if (parts.includes('family')) {
            if (kind === 'noble' && R.noble === 'ski') {
                // Slavic nobles take -ski from their estate (no "von" or "de").
                const { pl, text: ski } = skiPlace(() => cachePlace(root, null, rnd, true));
                pieces.push(fixed ? { role: 'family', text: fixed, fixed: true }
                    : { role: 'family', text: (g === 'f' ? slavicFem : (s => s))(ski), frags: [...pl.frags, { t: 'ski', en: 'of, from', ko: '~의·~ 출신' }] });
            } else if (kind === 'noble') {
                const pl = fixed ? { text: fixed } : cachePlace(root, null, rnd, true, '', want);
                const w = withParticle(R.noble, pl.text);
                if (w.particle) {
                    pieces.push({ role: 'particle', text: w.particle, fixed: true });
                    pieces.push(fixed ? { role: 'family', text: fixed, fixed: true } : { role: 'family', text: pl.text, frags: pl.frags });
                } else pieces.push(fixed ? { role: 'family', text: w.joined, fixed: true } : { role: 'family', text: w.joined, frags: pl.frags });
            } else if (fixed) pieces.push({ role: 'family', text: fixed, fixed: true });
            else { const f = cacheFamily(root, g, rnd, want); pieces.push({ role: 'family', text: f.text, frags: f.frags, branch: f.branch }); }
        }
        if (!pieces.some(p => p.role === 'given')) pieces.splice(pieces[0]?.role === 'title' ? 1 : 0, 0, { role: 'given', text: given.text, frags: given.frags });
        if (pieces.length === 1) return { name: pieces[0].text, frags: pieces[0].frags, root, ...mixed, cache: true };
        // The gender is kept so a swapped part still fits (no "la Belle" after "Roi").
        return { name: pieces.map(p => p.text).join(' '), pieces, root, ...mixed, cache: true, kind, gender: g };
    }
    // Sound feel, by letters (no AI here to judge by ear).
    const SOUND_LETTERS = { soft: /[lrmnwy]|[aeiou]/g, hard: /[ktpdgb]|c(?![eiy])|ck/g, sharp: /sh|th|[szxfv]|c(?=[eiy])/g, bright: /[ie]/g, dark: /[oua]/g };
    function soundScore(text, sound) {
        if (/[가-힣]/.test(String(text))) return koSoundScore(text, sound);
        const re = SOUND_LETTERS[sound];
        if (!re) return 0;
        const w = String(text).toLowerCase();
        return (w.match(re) || []).length / Math.max(1, w.replace(/[^a-z]/g, '').length);
    }
    // The part that carries length and sound: the given name, or the place name.
    function cacheCore(n) {
        if (n.kor) return n.kor.zh || n.kor.jp ? n.kor.givenR : n.kor.givenH;
        return n.pieces ? (n.pieces.find(p => p.role === 'given')?.text || n.name) : n.name;
    }
    // Make `count` names: many tries each, keep the ones that fit length, sound and letters, skip the avoid list.
    function cacheNames(form, count, avoid = [], rnd = Math.random) {
        const roots = cacheRoots(form);
        const kinds = cacheKinds(form);
        const banned = new Set(avoid.map(a => String(a).toLowerCase()));
        const must = String(form.mustContain || '').trim().toLowerCase();
        const [lo, hi] = SYLLABLES[form.length] || SYLLABLES.any;
        const out = [];
        const seen = new Set();
        // v0.2.49: a place is also seen by its name without the add-on word (Norstad = Ytre Norstad,
        // Vertlieu = Grand-Vertlieu), so one list doesn't give the same place twice.
        const coreOf = n => {
            const a = n.pieces ? null : (n.frags || []).find(f => f.addon);
            let t = n.name;
            if (a && t.startsWith(a.t)) t = t.slice(a.t.length);
            else if (a && t.endsWith(a.t)) t = t.slice(0, -a.t.length);
            return '#' + t.trim().toLowerCase();
        };
        // Each name takes turns through the chosen roots, starting at a random one.
        // Merge: names take turns through pairs of two different roots instead.
        const pairs = cacheMerge(form) ? rootPairs(roots, rnd) : null;
        const start = Math.floor(rnd() * roots.length);
        // v0.2.11: one list doesn't give the same byname twice (two "the Conqueror"s). Ordinals may repeat.
        const usedEpi = new Set();
        // v0.2.27: nor the same first part again and again (Chryso- four times) while unused ones are left.
        // v0.2.30: counted, so once every first part is used the least-used ones still come first.
        const usedHeads = new Map();
        const headUse = n => Math.max(0, ...headsOf(n).map(h => usedHeads.get(h) || 0));
        // v0.2.31: first parts and endings are weighed together (the least-used first parts alone left
        // too few names to spread the endings: -lieu four times in 20).
        // One count for both, so a word used as a first part and as an ending counts as used (Pont…, …pont).
        const usedEnds = usedHeads;
        const endUse = n => Math.max(0, ...endsOf(n).map(e => usedEnds.get(e) || 0));
        // The worse of the two counts first, then the two together (one part used twice beats both used once).
        // v0.2.48: a street word (Via, Vicus) comes back on purpose, so it is free for its first few uses
        // in one list and only then counts (Via 13 times in 20 on a bad board).
        const usedStreets = new Map();
        const streetsOf = n => (n.frags || []).filter(f => f.street).map(f => f.t.toLowerCase());
        const streetUse = n => Math.max(0, ...streetsOf(n).map(w => (usedStreets.get(w) || 0) - STREET_FREE + 1));
        const useScore = n => { const h = headUse(n), e = endUse(n), w = streetUse(n); return Math.max(h, e, w) * 10 + h + e + w; };
        const leastUse = list => Math.min(...list.map(useScore));
        // v0.2.28: a place named for a saint counts as one first part too ("saint"), or saints, never
        // "used", win every turn once the place heads run out (Sveti … 10 times in 20).
        const isSaintPlace = n => !!n.saint || (n.frags || []).some(f => f.en === 'saint' || f.en === 'church of');
        const headsOf = n => [...(n.frags || []), ...(n.pieces || []).flatMap(p => p.frags || [])].filter(f => HEAD_TEXTS.has(f.t) && !f.street).map(f => f.t.toLowerCase())
            .concat(isSaintPlace(n) ? ['#saint'] : [])
            // v0.2.58: a Korean given name counts each syllable (서 in three names out of 20 is too many).
            .concat(n.kor ? [...(n.kor.stem ?? n.kor.givenH)].map(c => 'k:' + c) : [])
            // v0.2.92: a real Italian given name counts whole.
            .concat(n.latNow ? latNowHeads(n) : []);
        // v0.2.29: places spread out their endings the same way (-magus six times in 20).
        const tailsOf = n => (n.pieces || form.target === 'person' ? [] : n.frags || []).filter(f => TAIL_TEXTS.has(f.t) || f.use).map(f => (f.use || f.t).toLowerCase())
            .concat(isSaintPlace(n) ? ['#saint'] : []);
        // v0.2.30: people spread out their given-name endings too (-mila six times, -ianus five times),
        // and one list doesn't give the same family twice (Chernov and Chernova).
        // v0.2.37: a given name alone (no pieces) counts too, and -ianus, -iana and -ian are one ending
        // (Pacianus, Ignianus, Noviana: seven in ten), as are -inus/-ina, -ulus/-ula and the like.
        const givenTailsOf = n => {
            const g = n.pieces ? n.pieces.find(p => p.role === 'given') : (form.target === 'person' ? n : null);
            if (!g || !g.frags || g.frags.length < 2) return [];
            // v0.2.71: Three Kingdoms names count their last syllable, so three-syllable names don't win just by being longer.
            if (n.kor?.era === 'sam') return ['g:' + g.frags[g.frags.length - 1].t];
            return ['g:' + g.frags.slice(1).map(f => f.t).join('').toLowerCase().replace(/(us|um|a)$/, '')];
        };
        // v0.2.31: and family names built of parts spread out the part before their ending
        // (-castrensis, -vitov three times): Castr|a + ensis, Miro + vit + ov.
        const familyTailsOf = n => (n.pieces || []).filter(p => (p.role === 'family' || p.role === 'patronymic') && !p.fixed && (p.frags || []).length >= 3)
            .map(p => 'f:' + p.frags[p.frags.length - 2].t.toLowerCase());
        // v0.2.50: a family or origin made of two place parts counts each part by its stem, so one list
        // doesn't give four lakes (Limnalsos, Limnonesos, Nealimne, Elaiolimne).
        const familyPlaceOf = n => (n.pieces || []).filter(p => (p.role === 'family' || p.role === 'origin') && !p.fixed && (p.frags || []).length === 2 && (p.branch === 'place' || /^of /.test(p.text)))
            .flatMap(p => p.frags.map(f => 'p:' + f.t.toLowerCase().replace(/[aeiouy]+$/, '')));
        const endsOf = n => [...tailsOf(n), ...givenTailsOf(n), ...familyTailsOf(n), ...familyPlaceOf(n)];
        const usedFamilies = new Set();
        // v0.2.50: a family name of one part is keyed by that part (its man's form: Calvus/Calva, Maly/Mala,
        // Niger/Nigra); others drop the woman's or daughter's ending (Florius/Floria, ap/ferch, -sson/-sdottir).
        const familyKey = p => (p.frags && p.frags.length === 1 ? p.frags[0].t : p.text).toLowerCase()
            .replace(/^(ap|ab|ferch) /, '').replace(/(son|dottir)$/, '')
            .replace(/(sk|ck)a$/, '$1i').replace(/(ov|ev|in)a$/, '$1').replace(/(ius|ia)$/, 'i');
        // Korean family names repeat, as they do in life (Kim, Lee, Park).
        // v0.2.72: Three Kingdoms family names are picked evenly, so one list doesn't repeat them (today's Korean names may).
        // v0.2.79: wuxia family names are picked evenly too.
        // v0.2.109: Japanese family names don't repeat in one list either (there are many), keyed by their sound (小野 / 大野 are both Ono).
        const familiesOf = n => (n.kor && n.kor.era !== 'sam' && !isWx(n.kor.era) && !n.kor.jp ? [] : n.pieces || []).filter(p => (p.role === 'family' || p.role === 'patronymic') && !p.fixed)
            .map(p => (n.kor?.jp ? 'jf:' + String(n.kor.famR).toLowerCase() : n.latNow ? nowFamKey(n.latNow, p) : familyKey(p)));
        const epithets = n => (n.pieces || []).filter(p => p.role === 'epithet' && !ORDINAL_TEXTS.has(p.text)).map(p => p.text.toLowerCase());
        // v0.2.87: one list doesn't give the same epithet / Dao name front twice (问心子 twice, 无极 three times in 20).
        const usedTitles = new Set();
        const titleFront = n => (n.title && n.title.z ? n.title.z.slice(0, 2) : '');
        // v0.2.88: a title-only list has at most six of one ending while other endings are left (子 came up nine times in 20).
        const titleEnds = new Map();
        const titleEnd = n => (n.titleOnly && n.title?.z ? n.title.z.slice(2) : '');
        for (let i = 0; i < count; i++) {
            const pair = pairs ? pairs[i % pairs.length] : null;
            const root = pair ? null : roots[(start + i) % roots.length];
            const makePool = pr => {
                const list = [];
                for (let k = 0; k < 60; k++) {
                    // The family name and title side with either root.
                    const n = pr ? cacheOne(form, pick(pr, rnd), pick(kinds, rnd), rnd, pr) : cacheOne(form, root, pick(kinds, rnd), rnd);
                    const texts = memoryNames(n).map(t => t.toLowerCase());
                    if (seen.has(n.name.toLowerCase()) || seen.has(coreOf(n)) || texts.some(t => banned.has(t))) continue;
                    list.push(n);
                }
                return list;
            };
            let pool = makePool(pair);
            // v0.2.30: when one way round has used up its first parts (Norman has three town heads, so
            // Mesnil… five times in 20), try the pair the other way round (Llanville, Caerbourg).
            if (pair && pool.length && leastUse(pool) > 0) {
                const other = makePool([pair[1], pair[0]]);
                if (other.length && leastUse(other) < leastUse(pool)) pool = other;
            }
            if (!pool.length) continue;
            let best = pool;
            // v0.2.37: what the user asked for (letters, length) comes before spreading parts out,
            // or "must contain win" loses to "-win was used already".
            if (must) { const m = best.filter(n => n.name.toLowerCase().includes(must) || (n.kor && (n.kor.roman.toLowerCase().includes(must) || n.kor.hangul.includes(must)))); if (m.length) best = m; }
            if (form.length && form.length !== 'any') {
                const m = best.filter(n => { const s = n.kor ? (n.kor.zh ? n.kor.givenZ : n.kor.givenH).length : syllableCount(cacheCore(n)); return s >= lo && s <= hi; });
                if (m.length) best = m;
            }
            const freshEpi = best.filter(n => !epithets(n).some(e => usedEpi.has(e)));
            if (freshEpi.length) best = freshEpi;
            const freshFamily = best.filter(n => !familiesOf(n).some(f => usedFamilies.has(f)));
            if (freshFamily.length) best = freshFamily;
            const freshTitle = best.filter(n => !usedTitles.has(titleFront(n)));
            if (freshTitle.length) best = freshTitle;
            const fewEnds = best.filter(n => !titleEnd(n) || (titleEnds.get(titleEnd(n)) || 0) < 6);
            if (fewEnds.length) best = fewEnds;
            const fewest = leastUse(best);
            best = best.filter(n => useScore(n) === fewest);
            if (form.sound && form.sound !== 'any') {
                best = [...best].sort((a, b) => soundScore(cacheCore(b), form.sound) - soundScore(cacheCore(a), form.sound)).slice(0, 5);
            }
            const n = pick(best, rnd);
            seen.add(n.name.toLowerCase());
            seen.add(coreOf(n));
            for (const e of epithets(n)) usedEpi.add(e);
            for (const h of headsOf(n)) usedHeads.set(h, (usedHeads.get(h) || 0) + 1);
            for (const e of endsOf(n)) usedEnds.set(e, (usedEnds.get(e) || 0) + 1);
            for (const w of streetsOf(n)) usedStreets.set(w, (usedStreets.get(w) || 0) + 1);
            for (const f of familiesOf(n)) usedFamilies.add(f);
            if (titleFront(n)) usedTitles.add(titleFront(n));
            if (titleEnd(n)) titleEnds.set(titleEnd(n), (titleEnds.get(titleEnd(n)) || 0) + 1);
            for (const t of memoryNames(n)) banned.add(t.toLowerCase());
            out.push(n);
        }
        return out;
    }
    // 🔄 on a whole Cache name: the same root, or the same two roots when merged.
    function rerollForm(src, form) {
        if (Array.isArray(src.mix) && src.mix.length === 2) return { ...form, roots: [...src.mix], rootMix: 'merge' };
        return { ...form, roots: [src.root || cacheRoots(form)[0]], rootMix: 'split' };
    }
    // Swap one part of a Cache name, the Cache way.
    function cachePiece(src, k, form, avoid = [], rnd = Math.random) {
        if (src.titleOnly) { const tr = titlePiece(src, k, avoid, rnd); return tr ? { ...tr.piece, _kor: tr.kor, _name: tr.name, _title: tr.title } : null; }
        if (src.kor) { const kr = koreanPiece(src, k, form, avoid, rnd); return kr ? { ...kr.piece, _kor: kr.kor, _name: kr.name } : null; }
        if (src.latNow) return latinNowPiece(src, k, avoid, rnd);
        const p = src.pieces?.[k];
        if (!p || p.fixed) return null;
        const root = src.root || cacheRoots(form)[0];
        const R = CACHE[root];
        const g = src.gender === 'm' || src.gender === 'f' ? src.gender : genderOf(form, rnd);
        const kind = src.kind || '';
        const banned = new Set([p.text, ...avoid].map(a => String(a).toLowerCase()));
        // v0.2.35: a swapped Celtic part keeps the language of the rest of the name.
        const others0 = src.pieces.filter((q, j) => j !== k);
        const want = R.branchOf && !src.mix ? (others0.some(q => /^(ap|ab|ferch) /.test(q.text)) ? 'W' : others0.some(q => /^(Mac|O')/.test(q.text)) ? 'G' : celtOf(others0.flatMap(q => q.frags || []))) : '';
        for (let i = 0; i < 40; i++) {
            let next;
            if (p.role === 'given' || p.role === 'middle') {
                const pair = Array.isArray(src.mix) && src.mix.length === 2 ? (p.role === 'middle' && rnd() < 0.5 ? [src.mix[1], src.mix[0]] : src.mix) : null;
                next = pair ? cacheGiven(pair[0], g, rnd, pair[1]) : cacheGiven(root, g, rnd, '', want);
                if (kind === 'scholar') next = latinGiven(next, g);
            }
            else if (p.role === 'origin') { const pl = cachePlace(root, null, rnd, true, '', want); next = { text: withParticle(R.of, pl.text).joined, frags: pl.frags }; }
            else if (p.role === 'epithet') next = kind === 'royal' ? royalEpithet(root, rnd, g) : warEpithet(root, rnd, g);
            else if (p.role === 'family' && kind === 'scholar') next = scholarFamily(root, g, rnd, '', want);
            else if (p.role === 'family' && src.pieces.some(q => q.role === 'particle')) next = cachePlace(root, null, rnd, true, '', want);
            else if (p.role === 'family' && /[sc]k[iya]$/.test(p.text) && kind === 'noble') { const { pl, text: ski } = skiPlace(() => cachePlace(root, null, rnd, true)); next = { text: (g === 'f' ? slavicFem(ski) : ski), frags: [...pl.frags, { t: 'ski', en: 'of, from', ko: '~의·~ 출신' }] }; }
            else if (p.role === 'family') next = cacheFamily(root, g, rnd, want);
            else return null;
            if (banned.has(next.text.toLowerCase()) || banned.has(next.text.replace(/^(de|of|von|af|d')\s?/i, '').toLowerCase())) continue;
            const out = { ...p, text: next.text, frags: next.frags };
            // A swapped part still mustn't echo the other side of the name (only the new part is checked).
            const others = src.pieces.filter((q, j) => j !== k);
            if (NAME_SIDE.includes(out.role) && sharedStems(others.filter(q => HOME_SIDE.includes(q.role) && !q.fixed).flatMap(q => q.frags || []), out.frags || [])) continue;
            if (HOME_SIDE.includes(out.role) && sharedStems(others.filter(q => NAME_SIDE.includes(q.role)).flatMap(q => q.frags || []), out.frags || [])) continue;
            if (next.branch) out.branch = next.branch; else delete out.branch;
            return out;
        }
        return null;
    }
    // "fragments: Ethel noble + win friend / at by + wood wood · where they lived / … · Old English"
    function fragsHtml(r) {
        if (r.roster) return rosterLineHtml(r);
        if (!r.cache) return '';
        const L = T();
        const lang = detectLang();
        const groups = r.pieces ? r.pieces.filter(p => p.frags?.length) : (r.frags ? [{ frags: r.frags, branch: r.branch }] : []);
        if (!groups.length) return '';
        const mix = Array.isArray(r.mix) && r.mix.length === 2 && r.mix.every(x => L.roots[x]) ? r.mix : null;
        // Merged names say which root each fragment came from: "Silv wood (Latin) + wick farm (Old English)".
        const one = f => {
            const mean0 = lang === 'ko' ? f.ko : f.en;
            const mean = mean0 === f.t || (f.rd && mean0 === f.rd) ? '' : mean0;
            const from = mix && L.roots[f.r] ? ` <span class="tbd-frag-root">(${escapeHtml(L.roots[f.r])})</span>` : '';
            return `<span class="tbd-frag"><b>${escapeHtml(zhShown(r, f.t))}</b>${f.rd && f.rd !== f.t ? ` ${escapeHtml(f.rd)}` : ''}${mean ? ` ${escapeHtml(mean)}` : ''}${from}</span>`;
        };
        // A part made from one root only (the family name of a merged name) says that root once.
        const side = p => (mix && r.root && L.roots[r.root] && !p.frags.some(f => f.r) ? ` <span class="tbd-frag-root">· ${escapeHtml(L.roots[r.root])}</span>` : '');
        const body = groups.map(p => p.frags.map(one).join(' + ')
            + (p.branch && L.branch?.[p.branch] ? ` <span class="tbd-frag-root">· ${escapeHtml(L.branch[p.branch])}</span>` : '') + side(p))
            .join('<span class="tbd-nick-dot" aria-hidden="true"> / </span>');
        const rootText = mix ? mix.map(x => L.roots[x]).join(' + ') : (r.root && L.roots[r.root]) || '';
        const root = rootText ? ` <span class="tbd-frag-root">· ${escapeHtml(rootText)}</span>` : '';
        // After an AI polish, show the name the fragments really made, so the change can be seen.
        const was = r.polished && r.orig && r.orig !== r.name ? ` <span class="tbd-frag-root">· ${escapeHtml(L.polishWas)}: ${escapeHtml(r.orig)}</span>` : '';
        return `<div class="tbd-frags"><span class="tbd-nicks-label">${escapeHtml(L.fragments)}:</span> ${body}${root}${was}</div>`;
    }
    // "list: Medieval given + Medieval family · was: Aubert Varenne"
    function rosterLineHtml(r) {
        const L = T();
        const lists = Array.isArray(r.lists) ? r.lists.filter(x => typeof x === 'string') : [];
        const was = r.varied && r.orig ? ` <span class="tbd-frag-root">· ${escapeHtml(L.polishWas)}: ${escapeHtml(r.orig)}</span>` : '';
        if (!lists.length && !was) return '';
        return `<div class="tbd-frags"><span class="tbd-nicks-label">${escapeHtml(L.rosterFrom)}:</span> ${lists.map(escapeHtml).join(' + ')}${was}</div>`;
    }
    // ✨ and swapping a variant still use the AI. It gets the roots in place of the hidden vibe,
    // and a full name goes as one whole name.
    function aiForm(form, src) {
        if (isRoster(form)) {
            // A Roster name goes as one whole name; the AI keeps to its language instead of a vibe.
            const full = form.target === 'person' && /\s/.test(String(src?.name || ''));
            return {
                ...form, method: 'ai', vibe: 'custom', customVibe: 'in the same language and naming custom as the name it comes from', realNames: 'invented', placeReal: 'invented', likeText: '', aiRoots: [], extras: [], parts: ['given'], wordMode: 'avoid',
                ...(full ? { target: 'other', kind: 'any', kindText: 'a full name for a person; keep the same number of words and any "de", "von" or "of" part' } : {}),
            };
        }
        if (!isCache(form)) return form;
        const mix = Array.isArray(src?.mix) && src.mix.length === 2 ? src.mix : null;
        const roots = (mix || cacheRoots(form)).map(r => STRINGS.en.roots[r]).join(' and ');
        const full = form.target === 'person' && /\s/.test(String(src?.name || ''));
        return {
            ...form, method: 'ai', vibe: 'custom', customVibe: mix ? `blending ${roots} name roots in one name` : `built from ${roots} name roots`, realNames: 'invented', placeReal: 'invented', likeText: '', aiRoots: [], extras: [], parts: ['given'], wordMode: 'avoid',
            ...(full ? { target: 'other', kind: 'any', kindText: 'a full name for a person; keep the same number of words and any title or "of …" part' } : {}),
        };
    }

    // ---------- Cache + AI (polish) ----------
    // The cache builds the name; the AI only smooths the sound. Meanings stay the cache's own,
    // so the note is about feel only. Titles, particles, bynames and kept family names are not touched.
    const POLISH_ROLES = ['given', 'middle', 'family'];
    function polishRoles(n) {
        if (!n.pieces) return [];
        const only = Array.isArray(n.polishOnly) ? n.polishOnly : POLISH_ROLES;
        return n.pieces.filter(p => only.includes(p.role) && POLISH_ROLES.includes(p.role) && !p.fixed).map(p => p.role);
    }
    function buildPolishMessages(list, form, opts = {}) {
        const lang = opts.lang || 'en';
        const place = form.target === 'place';
        const roots = [...new Set(list.flatMap(n => (Array.isArray(n.mix) ? n.mix : [n.root])).filter(Boolean))].map(r => STRINGS.en.roots[r]).join(' and ');
        const full = list.some(n => n.pieces);
        const lines = [];
        lines.push(`These ${place ? 'place names' : 'names for people'} were built by joining real ${roots || 'old'} name elements. Some joins may sound stiff.`);
        lines.push("Polish each one lightly so it flows when said aloud: change only a letter or two, or the sound where two parts meet. Keep the elements recognizable and keep that root's spelling customs. If one already sounds natural, return it unchanged. Go by ear.");
        if (full) {
            lines.push('For a full name, change only the parts listed after it; every other word stays exactly as it is.');
            lines.push('Keep endings that mark a naming custom (such as -son, -ski, -ius, -ensis).');
        }
        const must = String(form.mustContain || '').trim();
        if (must) lines.push(`Keep the letters "${must}" in each name.`);
        lines.push('');
        list.forEach((n, i) => {
            const roles = polishRoles(n);
            if (n.pieces && roles.length) lines.push(`${i + 1}. "${n.name}" — change only: ${n.pieces.filter(p => roles.includes(p.role)).map(p => `${p.role} "${p.text}"`).join(', ')}`);
            else lines.push(`${i + 1}. "${n.name}"`);
        });
        lines.push('');
        lines.push(`For each add a short note (under 12 words) in ${noteLang(lang)} about its feel. ${ROOT_NOTE_RULE}`);
        if (opts.reading) lines.push(`Also add ${readingRule(lang, full)}.`);
        lines.push('Reply with ONLY a JSON array, one item per name in the same order, nothing else. Use "name" for a single name; for a full name use "parts" with only the listed parts:');
        const tail = `${opts.reading ? ', "read": "..."' : ''}, "note": "..."`;
        const first = list[0] && list[0].pieces && polishRoles(list[0]).length
            ? `{"n": 1, "parts": {${polishRoles(list[0]).map(r => `"${r}": "..."`).join(', ')}}${tail}}`
            : `{"n": 1, "name": "..."${tail}}`;
        lines.push(`[${first}]`);
        return [
            { role: 'system', content: 'You are a naming assistant for fiction writers who understands phonetics and old naming customs.' },
            { role: 'user', content: lines.join('\n') },
        ];
    }
    // The answer items, in order (by "n" when the AI gives it).
    function polishAnswers(raw, count) {
        const text = stripThinking(raw).replace(/```(?:json)?/gi, '');
        const start = text.indexOf('[');
        const end = text.lastIndexOf(']');
        let arr = null;
        if (start !== -1 && end > start) { try { arr = JSON.parse(text.slice(start, end + 1)); } catch { /* salvage below */ } }
        if (!Array.isArray(arr) && start !== -1) arr = salvageObjects(text);
        if (!Array.isArray(arr)) return [];
        const out = new Array(count).fill(null);
        arr.forEach((it, k) => {
            if (!it || typeof it !== 'object') return;
            const n = Number(it.n);
            const at = Number.isInteger(n) && n >= 1 && n <= count ? n - 1 : k;
            if (at < count && !out[at]) out[at] = it;
        });
        return out;
    }
    // A polished word must still be a plain name and close to the cache's own (light polish only).
    function polishOk(was, now) {
        if (!now || !looksLikeName(now) || now.length > 40) return false;
        // Same number of words ("Gornji Volkets" stays two words, a given name stays one).
        if (now.trim().split(/\s+/).length !== was.trim().split(/\s+/).length) return false;
        if (!sayable(now)) return false;
        const a = was.toLowerCase(), b = now.toLowerCase();
        // The first and last letters stay: the end carries the language and gender (Richier must not become Richie).
        return a[0] === b[0] && a.slice(-1) === b.slice(-1) && Math.abs(a.length - b.length) <= 3;
    }
    // One skeleton + one answer → the polished name, or null to keep the skeleton as it is.
    function applyPolish(n, ans, form, banned = new Set(), lang = 'en') {
        if (!ans) return null;
        const must = String(form.mustContain || '').trim().toLowerCase();
        const read = String(ans.read ?? ans.reading ?? '').trim().slice(0, 80);
        const note = String(ans.note ?? '').trim().slice(0, 120);
        let out;
        if (n.pieces) {
            const roles = polishRoles(n);
            const parts = ans.parts && typeof ans.parts === 'object' ? ans.parts : {};
            const pieces = n.pieces.map(p => {
                if (!roles.includes(p.role)) return p;
                const t = cleanPiece(parts[p.role]);
                if (!polishOk(p.text, t)) return p;
                if (t === p.text) return p;
                if (banned.has(t.toLowerCase())) return p;
                return { ...p, text: t, orig: p.text };
            });
            out = { ...n, pieces, name: pieces.map(p => p.text).join(' ') };
        } else {
            const t = cleanPiece(ans.name);
            const ok = polishOk(n.name, t) && !banned.has(t.toLowerCase());
            out = { ...n, name: ok ? t : n.name };
        }
        if (must && !out.name.toLowerCase().includes(must) && n.name.toLowerCase().includes(must)) out = { ...n };
        out.polished = true;
        out.orig = n.pieces ? n.pieces.map(p => p.orig || p.text).join(' ') : n.name;
        delete out.polishOnly;
        if (read) out.read = read; else delete out.read;
        if (note) out.note = note; else delete out.note;
        return out;
    }
    // Ask once for all of them. Never loses names: anything the AI didn't give back stays a plain Cache name.
    async function polishNames(list, form, st, signal) {
        // v0.2.58: Korean names are not sent (the polish checks are for Latin letters); they count as kept.
        // v0.2.92: nor are real Italian names (Latin on Today): they are real already.
        if (list.some(n => n.kor || n.latNow)) {
            const rest = list.filter(n => !n.kor && !n.latNow);
            if (!rest.length) return { names: list, done: list.length, raw: '' };
            const r = await polishNames(rest, form, st, signal);
            let j = 0;
            return { names: list.map(n => (n.kor || n.latNow ? n : r.names[j++])), done: r.done + (list.length - rest.length), raw: r.raw };
        }
        const lang = detectLang();
        const messages = buildPolishMessages(list, form, { lang, reading: !!st.showReading });
        const raw = await requestLLM(messages, { profileId: st.profileId, sendPreset: !!st.sendPreset, reasoning: st.reasoning, maxTokens: tokensFor(list.length, st, list.some(n => n.pieces)), signal });
        const answers = polishAnswers(raw, list.length);
        const banned = new Set(avoidList(st, form).map(a => String(a).toLowerCase()));
        let done = 0;
        const names = list.map((n, i) => {
            const p = applyPolish(n, answers[i], form, banned, lang);
            if (p) { done++; return p; }
            return n;
        });
        return { names, done, raw };
    }

    // ---------- Found ⭐ (kept names) ----------
    // Saved in SillyTavern's settings. Each entry keeps what was shown for the name, without live state.
    const FOUND_MAX = 500;
    const FOUND_TARGETS = ['person', 'place', 'shop', 'item', 'other'];
    function foundKey(r) {
        return `${FOUND_TARGETS.includes(r.target) ? r.target : (r.form?.target || 'other')}|${String(r.name || '').toLowerCase()}`;
    }
    const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
    function cleanFrags(list) {
        if (!Array.isArray(list)) return undefined;
        const out = list.filter(f => f && typeof f.t === 'string').slice(0, 12).map(f => ({ t: str(f.t, 30), en: str(f.en, 60), ko: str(f.ko, 60), ...(str(f.rd, 10) ? { rd: str(f.rd, 10) } : {}), ...(CACHE_ROOTS.includes(f.r) ? { r: f.r } : {}) }));
        return out.length ? out : undefined;
    }
    // Only known fields, of the right kind and size (also what makes an imported file safe to keep).
    function foundEntry(r, at = Date.now()) {
        if (typeof r.name !== 'string') return null;
        const name = cleanPiece(r.name).slice(0, 120);
        if (!name || !looksLikeName(name)) return null;
        const target = FOUND_TARGETS.includes(r.target) ? r.target : FOUND_TARGETS.includes(r.form?.target) ? r.form.target : 'other';
        const e = { name, target, at: Number.isFinite(Number(r.at)) ? Number(r.at) : at };
        const read = str(r.read, 80); if (read) e.read = read;
        const note = str(r.note, 200); if (note) e.note = note;
        if (Array.isArray(r.nicks)) { const n = cleanNicks(r.nicks, name); if (n.length) e.nicks = n; }
        if (r.real) e.real = true;
        const word = wordFrom(r.word); if (word) e.word = word;
        if (r.cache) e.cache = true;
        if (r.roster) e.roster = true;
        if (r.roster && r.varied) e.varied = true;
        if (r.roster && Array.isArray(r.lists)) { const ls = r.lists.filter(x => typeof x === 'string').slice(0, 3).map(x => x.slice(0, ROSTER_TITLE_MAX)); if (ls.length) e.lists = ls; }
        if (r.polished) e.polished = true;
        const orig = str(r.orig, 120); if (orig && orig !== name) e.orig = orig;
        if (ARCHIVE_ROOTS.includes(r.root)) e.root = r.root;
        if (nowCountry(r.latNow)) { e.latNow = r.latNow; if (nowLandOf(r.latNow, r.latLand)) e.latLand = r.latLand; if (!r.pieces && r.branch === nowBranchOf(r)) e.branch = r.branch; }
        if (r.kor && typeof r.kor === 'object') {
            const k = {};
            for (const key of ['hangul', 'hanja', 'roman', 'givenH', 'tone', 'dok', 'kana']) { const v = str(r.kor[key], 40); if (v) k[key] = v; }
            if (r.kor.rare) k.rare = true;
            if (r.kor.zh) k.zh = true;
            if (r.kor.zh && r.kor.trad) k.trad = true;
            if (r.kor.jp) k.jp = true;
            if (isWx(r.kor.era)) k.era = r.kor.era;
            if (['real', 'story', 'myth'].includes(r.kor.famous)) k.famous = r.kor.famous;
            if (k.hangul && k.roman) e.kor = k;
        }
        if (r.title && typeof r.title === 'object') {
            const t = {};
            for (const key of ['z', 'p', 'ko', 'en']) { const v = str(r.title[key], 60); if (v) t[key] = v; }
            if (r.title.era === 'xianxia' || r.title.era === 'wuxia') t.era = r.title.era;
            if (t.z && t.ko && t.en) e.title = t;
            if (r.titleOnly && e.title && e.kor) e.titleOnly = true;
        }
        if (Array.isArray(r.mix) && r.mix.length === 2 && r.mix[0] !== r.mix[1] && r.mix.every(x => CACHE_ROOTS.includes(x))) e.mix = [r.mix[0], r.mix[1]];
        const frags = cleanFrags(r.frags); if (frags) e.frags = frags;
        if (typeof r.tag === 'string' && REFINE_DESC[r.tag]) e.tag = r.tag;
        const from = str(typeof r.from === 'object' && r.from ? r.from.name : r.from, 120); if (from) e.from = from;
        if (Array.isArray(r.pieces)) {
            const pieces = r.pieces.filter(p => p && typeof p.role === 'string' && typeof p.text === 'string').slice(0, 12).map(p => {
                const q = { role: str(p.role, 20), text: str(p.text, 60) };
                if (p.fixed) q.fixed = true;
                if (p.real) q.real = true;
                const f = cleanFrags(p.frags); if (f) q.frags = f;
                if (typeof p.branch === 'string') q.branch = str(p.branch, 20);
                return q;
            });
            if (pieces.length) e.pieces = pieces;
        }
        if (r.form && typeof r.form === 'object') {
            // The choices it was made with: small, plain values only.
            const f = {};
            for (const [k, v] of Object.entries(r.form)) {
                if (typeof v === 'string') f[k] = v.slice(0, 120);
                else if (Array.isArray(v)) f[k] = v.filter(x => typeof x === 'string').slice(0, 12).map(x => x.slice(0, 30));
            }
            e.form = f;
        }
        return e;
    }
    function isFound(r, st = settings()) {
        const key = foundKey({ ...r, target: r.form?.target || r.target });
        return st.found.some(e => foundKey(e) === key);
    }
    // ⭐ on a result: in or out. Returns 'in', 'out' or 'full'.
    function toggleFound(r, st = settings()) {
        const key = foundKey({ ...r, target: r.form?.target || r.target });
        const at = st.found.findIndex(e => foundKey(e) === key);
        if (at !== -1) { st.found.splice(at, 1); save(); return 'out'; }
        if (st.found.length >= FOUND_MAX) return 'full';
        const e = foundEntry(r);
        if (!e) return 'out';
        st.found.push(e);
        save();
        return 'in';
    }
    function foundExportText(st = settings()) {
        return JSON.stringify({ app: 'TBD-Name-Not-Found', type: 'found', version: 1, items: st.found }, null, 2);
    }
    // Adds what isn't there yet. Returns how many were added, or -1 when the file isn't a Found file.
    function foundImport(text, st = settings()) {
        let data;
        try { data = JSON.parse(String(text)); } catch { return -1; }
        const items = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : null;
        if (!items) return -1;
        const have = new Set(st.found.map(foundKey));
        let added = 0;
        for (const it of items) {
            if (st.found.length >= FOUND_MAX) break;
            const e = it && typeof it === 'object' ? foundEntry(it) : null;
            if (!e || have.has(foundKey(e))) continue;
            st.found.push(e);
            have.add(foundKey(e));
            added++;
        }
        if (added) save();
        return added;
    }

    // ---------- Roster (your own lists of names) ----------
    // v0.2.51: names the user found (registers, old place lists) pasted one per line and kept in the
    // SillyTavern settings only. "As is" picks from them with no AI; "Vary (AI)" has the AI change
    // each picked name into a new one. Kept apart from the built-in Archive on purpose.
    const ROSTER_MAX = 2000;
    const ROSTER_LISTS_MAX = 50;
    const ROSTER_NAME_MAX = 80;
    const ROSTER_NOTE_MAX = 120;
    const ROSTER_TITLE_MAX = 40;
    const ROSTER_TARGETS = ['person', 'place'];
    const ROSTER_KINDS = ['full', 'given', 'family'];
    const ROSTER_USES = ['asis', 'vary'];
    function isRoster(form = {}) {
        return form.method === 'roster' && ROSTER_TARGETS.includes(form.target);
    }
    // Archive and Roster both leave the AI-only choices (vibe, roots for the AI, real names…) aside.
    function notAi(form = {}) { return isCache(form) || isRoster(form); }
    function newRosterId() { return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
    // One name per line; "name | note" or a tab (rows pasted from a sheet) adds a note; # lines are skipped.
    function parseRosterText(text) {
        const items = [];
        const seen = new Set();
        let dupes = 0, bad = 0;
        for (const raw of String(text ?? '').split(/\r?\n/)) {
            const line = raw.trim();
            if (!line || line.startsWith('#')) continue;
            const m = line.match(/^([^|\t]*)[|\t](.*)$/);
            const name = String(m ? m[1] : line).replace(/\s+/g, ' ').trim();
            const note = m ? m[2].replace(/[|\t]+/g, ' · ').replace(/\s+/g, ' ').replace(/^[\s·]+|[\s·]+$/g, '') : '';
            if (!name || !looksLikeName(name) || name.length > ROSTER_NAME_MAX) { bad++; continue; }
            const key = name.toLowerCase();
            if (seen.has(key)) { dupes++; continue; }
            seen.add(key);
            items.push(note ? { n: name, note: note.slice(0, ROSTER_NOTE_MAX) } : { n: name });
        }
        return { items, dupes, bad };
    }
    function rosterText(list) {
        return (list?.items || []).map(it => (it.note ? `${it.n} | ${it.note}` : it.n)).join('\n');
    }
    // Only known fields, of the right kind and size (also what makes an imported file safe to keep).
    function cleanRoster(l) {
        if (!l || typeof l !== 'object') return null;
        const target = ROSTER_TARGETS.includes(l.target) ? l.target : 'person';
        const lines = Array.isArray(l.items) ? l.items.map(it => {
            if (typeof it === 'string') return it.replace(/[|\t\r\n]/g, ' ');
            if (it && typeof it.n === 'string') return `${it.n.replace(/[|\t\r\n]/g, ' ')}${typeof it.note === 'string' && it.note.trim() ? ` | ${it.note.replace(/[\r\n]/g, ' ')}` : ''}`;
            return '';
        }).join('\n') : '';
        return {
            id: typeof l.id === 'string' && /^[\w-]{1,40}$/.test(l.id) ? l.id : newRosterId(),
            title: str(l.title, ROSTER_TITLE_MAX).trim() || 'List',
            target,
            kind: target === 'person' && ROSTER_KINDS.includes(l.kind) ? l.kind : 'full',
            items: parseRosterText(lines).items,
        };
    }
    function rosterTotal(st = settings(), skipId = '') {
        return st.rosters.reduce((n, l) => n + (l.id === skipId ? 0 : l.items.length), 0);
    }
    function pickedRosterIds(form = {}) {
        return Array.isArray(form.rosterIds) ? form.rosterIds.filter(x => typeof x === 'string') : [];
    }
    // The chosen lists that fit the target (a list made for places never gives a person's name).
    function rosterLists(form = {}, st = settings()) {
        const ids = pickedRosterIds(form);
        return st.rosters.filter(l => l.target === form.target && ids.includes(l.id));
    }
    // What's missing before a Roster name can be picked ('' when nothing is).
    function rosterNeed(form = {}, st = settings()) {
        if (!isRoster(form)) return '';
        if (!st.rosters.some(l => l.target === form.target)) return 'none';
        if (!rosterLists(form, st).length) return 'pick';
        return '';
    }
    // Pick `count` names from the lists. A given-only and a family-only list together are joined
    // into full names. Never the same name twice in one go; letters, length and sound as in the Archive.
    function rosterPick(form, count, avoid = [], lists = [], rnd = Math.random) {
        const banned = new Set(avoid.map(a => String(a).toLowerCase()));
        const must = String(form.mustContain || '').trim().toLowerCase();
        const [lo, hi] = SYLLABLES[form.length] || SYLLABLES.any;
        const person = form.target === 'person';
        const of = k => lists.filter(l => (person ? l.kind : 'full') === k && l.items.length);
        const full = of('full'), given = of('given'), family = of('family');
        const ways = [];
        if (full.length) ways.push('full');
        if (given.length && family.length) ways.push('join');
        else if (given.length) ways.push('given');
        else if (family.length) ways.push('family');
        if (!ways.length) return [];
        const from = ls => {
            const total = ls.reduce((n, l) => n + l.items.length, 0);
            let k = Math.floor(rnd() * total);
            for (const l of ls) { if (k < l.items.length) return { it: l.items[k], l }; k -= l.items.length; }
            return null;
        };
        const make = () => {
            const way = ways[Math.floor(rnd() * ways.length)];
            if (way === 'join') {
                const a = from(given), b = from(family);
                return { name: `${a.it.n} ${b.it.n}`, core: a.it.n, parts: [a.it.n, b.it.n], picks: [a, b] };
            }
            const a = from(way === 'full' ? full : way === 'given' ? given : family);
            const core = person && way === 'full' ? a.it.n.split(' ')[0] : a.it.n;
            return { name: a.it.n, core, parts: [a.it.n], picks: [a] };
        };
        const out = [];
        const seen = new Set();
        // A joined name spreads its parts too (not "Marchand" three times while other family names are left).
        const usedParts = new Map();
        const partUse = c => Math.max(0, ...c.parts.map(x => usedParts.get(x.toLowerCase()) || 0));
        for (let i = 0; i < count; i++) {
            const pool = [];
            const inPool = new Set();
            for (let t = 0; t < 60; t++) {
                const c = make();
                const key = c.name.toLowerCase();
                if (seen.has(key) || inPool.has(key)) continue;
                if (banned.has(key) || c.parts.some(p => banned.has(p.toLowerCase()))) continue;
                pool.push(c);
                inPool.add(key);
            }
            if (!pool.length) break;
            let best = pool;
            if (must) { const m = best.filter(c => c.name.toLowerCase().includes(must)); if (m.length) best = m; }
            if (form.length && form.length !== 'any') {
                const m = best.filter(c => { const s = syllableCount(c.core); return s >= lo && s <= hi; });
                if (m.length) best = m;
            }
            const fewest = Math.min(...best.map(partUse));
            best = best.filter(c => partUse(c) === fewest);
            if (form.sound && form.sound !== 'any') {
                best = [...best].sort((a, b) => soundScore(b.core, form.sound) - soundScore(a.core, form.sound)).slice(0, 5);
            }
            const c = best[Math.floor(rnd() * best.length)];
            seen.add(c.name.toLowerCase());
            for (const x of c.parts) usedParts.set(x.toLowerCase(), (usedParts.get(x.toLowerCase()) || 0) + 1);
            const note = c.picks.map(p => p.it.note).filter(Boolean).join(' · ');
            const n = { name: c.name, roster: true, lists: [...new Set(c.picks.map(p => p.l.title))] };
            if (note) n.note = note;
            out.push(n);
        }
        return out;
    }
    // Every name on every list, so a varied name never comes back as another listed (real) name.
    function rosterAllNames(st = settings()) {
        return st.rosters.flatMap(l => l.items.map(it => it.n));
    }
    // v0.2.52: a full name says which part to change, in turns (left alone, the AI changed only the
    // family name in 18 of 19). Given = first word, family = last word.
    const VARY_PARTS = ['given', 'family', 'both'];
    const VARY_TEXT = {
        given: 'change the given name (the first word) a little, keeping its first sound or its ending; the rest stays',
        family: 'change the family name (the last word); the given name stays',
        both: 'change both the given name and the family name; the given name only a little, keeping its first sound or its ending',
        // v0.2.74: place names take turns too (left alone, the AI sometimes slipped in one letter: Harfleur → Harnfleur).
        start: 'change its first part, keep its ending',
        end: 'change its ending for another ending that language uses in place names, keep its first part',
    };
    const VARY_PLACE_PARTS = ['start', 'end'];
    function varyPlan(list, form, rnd = Math.random) {
        const start = Math.floor(rnd() * VARY_PARTS.length);
        let k = 0;
        if (form.target === 'place') return list.map(n => ({ ...n, change: VARY_PLACE_PARTS[(start + k++) % VARY_PLACE_PARTS.length] }));
        return list.map(n => (form.target === 'person' && /\s/.test(n.name) ? { ...n, change: VARY_PARTS[(start + k++) % VARY_PARTS.length] } : n));
    }
    function buildVaryMessages(list, form, opts = {}) {
        const lang = opts.lang || 'en';
        const place = form.target === 'place';
        const full = !place && list.some(n => /\s/.test(n.name));
        const lines = [];
        lines.push(`These ${place ? 'place names' : 'names for people'} come from the user's own list of real names.`);
        lines.push('For each, make one new name that is clearly a different name but keeps its language, naming custom, feel and about the same length: change a syllable or two, swap the ending for another one that language uses, or blend in a sound. It should still sound related to the original, not be swapped for an unrelated name. Do not hand back the original, a spelling-only change of it, or another real name you know.');
        if (full) lines.push('A full name keeps the same number of words; small words such as "de", "von", "of" or "ap" stay as they are. Each full name below says which part to change.');
        if (place && list.some(n => VARY_TEXT[n.change])) lines.push('Each place name below says which part to change.');
        const must = String(form.mustContain || '').trim();
        if (must) lines.push(`Keep the letters "${must}" in each name.`);
        lines.push('');
        list.forEach((n, i) => lines.push(`${i + 1}. "${n.name}"${VARY_TEXT[n.change] ? ` — ${VARY_TEXT[n.change]}` : ''}`));
        lines.push('');
        lines.push(`For each add a short note (under 12 words) in ${noteLang(lang)} about its feel.`);
        if (opts.reading) lines.push(`Also add ${readingRule(lang, full)}.`);
        lines.push('Reply with ONLY a JSON array, one item per name in the same order, nothing else:');
        lines.push(`[{"n": 1, "name": "..."${opts.reading ? ', "read": "..."' : ''}, "note": "..."}]`);
        return [
            { role: 'system', content: 'You are a naming assistant for fiction writers who understands phonetics and naming customs.' },
            { role: 'user', content: lines.join('\n') },
        ];
    }
    // One picked name + one answer → the new name, or null to keep the listed name as it is.
    function applyVary(n, ans, form = {}, banned = new Set()) {
        if (!ans || typeof ans !== 'object') return null;
        const t = String(ans.name ?? '').replace(/^["'“”‘’()\[\]\s]+|["'“”‘’()\[\]\s]+$/g, '').replace(/\s+/g, ' ').trim();
        if (!t || t.length > ROSTER_NAME_MAX || !looksLikeName(t)) return null;
        const low = t.toLowerCase();
        if (low === n.name.toLowerCase() || banned.has(low)) return null;
        const was = n.name.split(' '), now = t.split(' ');
        if (now.length !== was.length) return null;
        // v0.2.52: a word that changed may not just be another name from the lists
        // (Hersende Marchand → Hersende Fontaine is a swap, not a new name).
        const changed = now.map((w, i) => w.toLowerCase() !== was[i].toLowerCase());
        if (now.some((w, i) => changed[i] && banned.has(w.toLowerCase()))) return null;
        // The part it was asked to change has to change.
        const last = now.length - 1;
        if ((n.change === 'given' || n.change === 'both') && !changed[0]) return null;
        if ((n.change === 'family' || n.change === 'both') && !changed[last]) return null;
        const must = String(form.mustContain || '').trim().toLowerCase();
        if (must && n.name.toLowerCase().includes(must) && !low.includes(must)) return null;
        const out = { ...n, name: t, orig: n.name, varied: true };
        delete out.change;
        delete out.note;
        delete out.read;
        const read = String(ans.read ?? ans.reading ?? '').trim().slice(0, 80);
        const note = String(ans.note ?? '').trim().slice(0, 120);
        if (read) out.read = read;
        if (note) out.note = note;
        return out;
    }
    // Ask once for all of them. Never loses names: anything the AI didn't change stays as listed.
    async function rosterVary(list, form, st, signal) {
        const lang = detectLang();
        const plan = varyPlan(list, form);
        const messages = buildVaryMessages(plan, form, { lang, reading: !!st.showReading });
        const raw = await requestLLM(messages, { profileId: st.profileId, sendPreset: !!st.sendPreset, reasoning: st.reasoning, maxTokens: tokensFor(list.length, st), signal });
        const answers = polishAnswers(raw, list.length);
        const banned = new Set([...avoidList(st, form), ...rosterAllNames(st), ...list.map(n => n.name)].map(a => String(a).toLowerCase()));
        let done = 0;
        const names = list.map((n, i) => {
            const v = applyVary(plan[i], answers[i], form, banned);
            if (v) { done++; banned.add(v.name.toLowerCase()); return v; }
            return n;
        });
        return { names, done, raw };
    }
    function rosterExportText(st = settings(), only = null) {
        const lists = (only ? [only] : st.rosters).map(l => ({ title: l.title, target: l.target, kind: l.kind, items: l.items }));
        return JSON.stringify({ app: 'TBD-Name-Not-Found', type: 'roster', version: 1, lists }, null, 2);
    }
    // A Roster file (.json) adds its lists; a plain text file becomes one new list named after the file.
    // Returns { lists, names, cut, full } or null when the file can't be used.
    function rosterImport(text, fileName = '', st = settings(), target = 'person') {
        let incoming = null;
        let data;
        try { data = JSON.parse(String(text)); } catch { data = undefined; }
        if (data !== undefined) {
            const raw = Array.isArray(data?.lists) ? data.lists : data?.type === 'roster-list' ? [data] : null;
            if (!raw) return null;
            incoming = raw.map(cleanRoster).filter(l => l && l.items.length);
        } else {
            let body = String(text ?? '');
            // A .csv row: the first comma splits the name from a note.
            if (/\.csv$/i.test(fileName)) body = body.split(/\r?\n/).map(r => r.replace(',', ' | ')).join('\n');
            const items = parseRosterText(body).items;
            if (!items.length) return null;
            const title = String(fileName).replace(/\.[^.]*$/, '').replace(/[_]+/g, ' ').trim().slice(0, ROSTER_TITLE_MAX) || 'List';
            incoming = [{ id: newRosterId(), title, target: ROSTER_TARGETS.includes(target) ? target : 'person', kind: 'full', items }];
        }
        let lists = 0, names = 0, cut = false, full = false;
        for (const l of incoming) {
            if (st.rosters.length >= ROSTER_LISTS_MAX) { full = true; break; }
            const room = ROSTER_MAX - rosterTotal(st);
            if (room <= 0) { full = true; break; }
            const items = l.items.slice(0, room);
            if (items.length < l.items.length) cut = true;
            st.rosters.push({ ...l, id: st.rosters.some(x => x.id === l.id) ? newRosterId() : l.id, items });
            lists++;
            names += items.length;
        }
        if (lists) save();
        return { lists, names, cut, full };
    }

    // ---------- settings ----------
    const DEFAULTS = {
        language: 'auto',
        profileId: '',
        count: 5,
        maxTokens: 2000,
        theme: 'st',
        effects: true,
        rememberHistory: true,
        sendPreset: false,
        reasoning: 'default',
        historySize: 200,
        history: [],
        found: [],
        rosters: [],
        banList: '',
        showReading: true,
        nicknames: false,
        autoCheck: false,
        extrasOpen: false,
        moreOpen: false,
        wordNames: 'mark',
        form: { target: 'person', vibe: 'fantasy', customVibe: '', gender: 'any', kind: 'any', kindText: '', length: 'any', sound: 'any', mustContain: '', likeText: '', likeMode: 'sound', realNames: 'invented', placeReal: 'invented', parts: ['given'], extras: [], fixedFamily: '', method: 'ai', roots: ['oldenglish'], ckinds: ['common'], koKinds: ['hanja'], koPlaceKinds: ['hanja'], koPlaceEra: 'now', koFamRatio: 'mid', koEra: 'now', zhEra: 'now', zhPlaceEra: 'now', zhTitle: 'off', aiRoots: [], rootMix: 'split', aiRootMix: 'split', wordMode: 'avoid', rosterIds: [], rosterUse: 'asis' },
    };

    // "Thinking effort": SillyTavern's own reasoning_effort values. 'default' sends nothing (some APIs reject the field).
    const REASONING_LEVELS = ['default', 'min', 'low', 'medium', 'high'];
    // Thinking models can spend 10000+ tokens on thought alone.
    const MAX_TOKENS_CAP = 65000;

    function settings() {
        const all = ctx().extensionSettings;
        if (!all[MODULE] || typeof all[MODULE] !== 'object') all[MODULE] = {};
        const st = all[MODULE];
        for (const [k, v] of Object.entries(DEFAULTS)) {
            if (st[k] === undefined) st[k] = Array.isArray(v) ? [] : (v && typeof v === 'object') ? { ...v } : v;
        }
        for (const [k, v] of Object.entries(DEFAULTS.form)) if (st.form[k] === undefined) st.form[k] = Array.isArray(v) ? [...v] : v;
        if (!Array.isArray(st.history)) st.history = [];
        // v0.1.11: the old default (1000) cut off answers, so it moves to the new one once. A number the user typed stays.
        // v0.1.15: a roleplay preset sent along made some models answer empty, so the preset now stays home by default.
        // v0.1.14 (on) was out for minutes, so move everyone once; a later choice stays.
        if (!st.presetV2) { st.sendPreset = false; st.presetV2 = true; }
        if (!st.tokensV2) { if (Number(st.maxTokens) === 1000) st.maxTokens = DEFAULTS.maxTokens; st.tokensV2 = true; }
        // Bits of a cut-off JSON answer once got saved as names; drop them.
        if (st.history.some(n => !looksLikeName(n))) st.history = st.history.filter(looksLikeName);
        if (!THEMES.includes(st.theme)) st.theme = 'st';
        if (st.wordNames !== 'filter') st.wordNames = 'mark';
        if (!REASONING_LEVELS.includes(st.reasoning)) st.reasoning = 'default';
        if (!REAL_MODES.includes(st.form.realNames)) st.form.realNames = 'invented';
        if (!REAL_MODES.includes(st.form.placeReal)) st.form.placeReal = 'invented';
        if (!WORD_MODES.includes(st.form.wordMode)) st.form.wordMode = 'avoid';
        if (!METHODS.includes(st.form.method)) st.form.method = 'ai';
        st.form.roots = pickedRoots(st.form);
        st.form.ckinds = pickedKinds(st.form);
        st.form.koKinds = pickedKoKinds(st.form);
        st.form.koPlaceKinds = pickedKoPlaceKinds(st.form);
        st.form.koPlaceEra = koPlaceEra(st.form);
        st.form.koFamRatio = koFamRatio(st.form);
        st.form.zhFamRatio = zhFamRatio(st.form);
        st.form.jpFamRatio = jpFamRatio(st.form);
        st.form.zhEra = zhEra(st.form);
        st.form.zhPlaceEra = zhPlaceEra(st.form);
        st.form.zhTitle = ZH_TITLE_MODES.includes(st.form.zhTitle) ? st.form.zhTitle : 'off';
        st.form.zhScript = zhScript(st.form);
        st.form.koEra = koEra(st.form);
        st.form.rootEra = rootEraClean(st.form);
        st.form.latLands = pickedLatLands(st.form);
        for (const r of ['celtic', 'norse', 'slavic']) st.form[LAND_ROWS[r].key] = pickedLands(st.form, r);
        st.form.aiRoots = (Array.isArray(st.form.aiRoots) ? st.form.aiRoots : []).filter(x => CACHE_ROOTS.includes(x));
        if (!ROOT_MIXES.includes(st.form.rootMix)) st.form.rootMix = 'split';
        if (!ROOT_MIXES.includes(st.form.aiRootMix)) st.form.aiRootMix = 'split';
        st.count = clampInt(st.count, 1, 30, 5);
        if (!Array.isArray(st.found)) st.found = [];
        if (!Array.isArray(st.rosters)) st.rosters = [];
        if (st.rosters.some(l => !l || typeof l !== 'object' || !Array.isArray(l.items) || typeof l.id !== 'string')) st.rosters = st.rosters.map(cleanRoster).filter(Boolean);
        st.form.rosterIds = pickedRosterIds(st.form);
        if (!ROSTER_USES.includes(st.form.rosterUse)) st.form.rosterUse = 'asis';
        return st;
    }
    function save() { ctx().saveSettingsDebounced(); }
    function clampInt(v, lo, hi, dflt) {
        const n = parseInt(v, 10);
        return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt;
    }

    function detectLang(setting = settings().language) {
        if (setting === 'en' || setting === 'ko') return setting;
        let stLang = '';
        try { stLang = String(localStorage.getItem('language') || ''); } catch { /* no storage */ }
        const nav = typeof navigator !== 'undefined' ? String(navigator.language || '') : '';
        return (stLang || nav).toLowerCase().startsWith('ko') ? 'ko' : 'en';
    }
    const T = () => STRINGS[detectLang()];

    function escapeHtml(s) {
        return String(s ?? '')
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    // ---------- avoid list ----------
    function splitList(text) {
        return String(text || '').split(/[,\n]/).map(s => s.trim()).filter(Boolean);
    }
    // With "real names only", AI favorites like Luna are real names too, so they're marked instead of avoided.
    function avoidList(st = settings(), form = null) {
        const own = splitList(st.banList);
        const past = st.rememberHistory ? st.history.slice(-80) : [];
        // Word names "mostly": Luna or Aurora can be the word itself, so they are only marked then.
        const cliches = form && (realMode(form) === 'only' || wordUsed(form) === 'main') ? [] : CLICHES;
        // Names kept in Found never come back as new ones.
        const kept = Array.isArray(st.found) ? st.found.flatMap(memoryNames) : [];
        return [...new Set([...cliches, ...own, ...past, ...kept])];
    }
    // v0.2.21: the prompt only gets the AI favorites and the user's own list. Matching each new name against
    // 120+ past and kept names (and "close variants" of them) was the heaviest part of the AI's thinking,
    // and the extension filters those names out after the answer anyway (avoidList above).
    function promptAvoid(st = settings(), form = null, extra = []) {
        const cliches = form && (realMode(form) === 'only' || wordUsed(form) === 'main') ? [] : CLICHES;
        return [...new Set([...cliches, ...splitList(st.banList), ...extra])];
    }
    function rememberNames(names, st = settings()) {
        if (!st.rememberHistory || !names.length) return;
        const seen = new Set(st.history.map(n => n.toLowerCase()));
        for (const n of names) if (looksLikeName(n) && !seen.has(n.toLowerCase())) { st.history.push(n); seen.add(n.toLowerCase()); }
        const max = clampInt(st.historySize, 10, 2000, 200);
        if (st.history.length > max) st.history.splice(0, st.history.length - max);
    }

    // ---------- prompt ----------
    const TARGET_DESC = {
        person: 'a person (a given name only, no family name)',
        place: 'a place',
        shop: 'a shop or business',
        item: 'an item or object',
        other: 'something in a story (group, ship, creature, event…)',
    };
    // "Kind" narrows the target (a city, a bakery, a ring…).
    // Everyday kinds, so a sci-fi or modern story isn't stuck with swords and potions.
    const KIND_DESC = {
        place: {
            region: 'a country or region', city: 'a city', town: 'a town, village or neighborhood', street: 'a street or district',
            building: 'a building or facility (a school, hospital, factory…)', transit: 'a station, port or airport',
            park: 'a park or square', mountain: 'a mountain or hill', water: 'a river or lake', forest: 'a forest',
            sea: 'a sea or island', fort: 'a fort or base', ruins: 'a ruin or abandoned place',
        },
        shop: {
            restaurant: 'a restaurant', cafe: 'a café or dessert shop', bakery: 'a bakery', bar: 'a bar or pub',
            lodging: 'an inn or hotel', store: 'a general store or market', clothes: 'a clothing shop', books: 'a bookshop or stationery shop',
            pharmacy: 'a pharmacy or apothecary', repair: 'a repair shop or workshop', electronics: 'an electronics or machine shop',
            weapons: 'a weapon or gear shop', beauty: 'a hair salon or grooming shop', florist: 'a florist or plant shop',
            antiques: 'an antique or second-hand shop',
        },
        item: {
            wearable: 'something worn or carried (clothing, a bag, jewelry)', tool: 'a tool or machine', device: 'an electronic device or gadget',
            vehicle: 'a vehicle', food: 'a food or drink', medicine: 'a medicine or chemical', weapon: 'a weapon',
            records: 'a book, document or record', furniture: 'furniture or a household object', collectible: 'an artwork or collectible',
            product: 'a product or brand',
        },
    };
    // v0.2.120: planet left the list (Archive had nothing for it; the AI still gets it from the details box).
    const KINDS = Object.fromEntries(Object.entries(KIND_DESC).map(([t, m]) => [t, ['any', ...Object.keys(m), 'custom']]));
    // Kinds from v0.1.5–0.1.6 → the closest new one, so a saved choice carries over.
    const OLD_KINDS = {
        place: { country: 'region', village: 'town', castle: 'fort', ruin: 'ruins', planet: 'any' },
        shop: { tavern: 'bar', general: 'store', apothecary: 'pharmacy', smithy: 'weapons' },
        item: { armor: 'wearable', jewelry: 'wearable', potion: 'medicine', book: 'records', gem: 'collectible' },
    };
    function normalizeKind(target, kind) {
        const kinds = KINDS[target];
        if (!kinds) return 'any';
        const k = OLD_KINDS[target]?.[kind] || kind;
        return kinds.includes(k) ? k : 'any';
    }
    const DETAIL_MAX = 120;

    function targetText(form) {
        const target = TARGET_DESC[form.target] ? form.target : 'other';
        const own = String(form.kindText || '').trim().slice(0, DETAIL_MAX);
        if (target === 'other') return own ? `something in a story: "${own}"` : TARGET_DESC.other;
        if (target === 'person') return TARGET_DESC.person;
        const kindId = normalizeKind(target, form.kind);
        if (kindId === 'custom' && own) return `${TARGET_DESC[target]}, specifically: "${own}"`;
        // No kind picked: the details say what the thing is ("bread" names a bread, not a bread basket or bakery).
        if (own && kindId === 'any') return `${TARGET_DESC[target]}, namely: "${own}" (the name is for this exact thing, not for something connected to it)`;
        const kind = KIND_DESC[target]?.[kindId];
        const base = kind ? `${TARGET_DESC[target]}, specifically ${kind}` : TARGET_DESC[target];
        // The optional details box: the name and the note should fit it.
        return own ? `${base}. Details from the user: "${own}"` : base;
    }

    const VIBE_DESC = {
        fantasy: 'fantasy (magic, myth, old kingdoms)',
        medieval: 'grounded medieval European (villages, trades, churches, no magic)',
        scifi: 'sci-fi / cyberpunk (future technology, space travel, corporations, code)',
        modern: 'modern-day (real-world today)',
        gothic: 'gothic, dark and old (decay, nobility, churches, night)',
        cozy: 'cozy, whimsical and warm (small, cute, homely)',
        myth: 'myth and legend (gods, heroes, monsters and sacred places, from many ancient cultures)',
        game: 'fantasy video game (bold, flashy and memorable: heroes, bosses, classes, dungeons, legendary gear)',
        cosmic: 'Lovecraftian cosmic horror (ancient unknowable beings, decaying old towns, forbidden knowledge, the deep sea and the stars)',
        weird: 'weird and uncanny (strange, surreal, eerie or absurd; far from ordinary)',
    };

    // How people sound in each setting. Without this, every setting drifted toward fantasy.
    const PERSON_VIBE_RULES = {
        fantasy: 'Fantasy names may be freely invented, but avoid the overused elvish style.',
        medieval: 'Medieval people sound like old European village or church records, not magical fantasy.',
        gothic: 'Gothic people sound old, formal and aristocratic or churchly; dark but believable, not elvish.',
        scifi: 'Sci-fi people sound like the future: a mix of world cultures, short clipped forms, or slightly altered real names. Never like fantasy elves, knights or wizards.',
        modern: 'Modern people sound like someone you could meet today: uncommon is fine, but it must be believable on a real passport. Nothing fantasy-like.',
        cozy: 'Cozy people sound warm, simple and friendly; small and cute rather than grand or epic.',
        myth: 'Myth people sound grand and ancient, like gods, heroes or figures from old legends of any culture.',
        game: 'Game people sound bold, flashy and easy to remember, like heroes, villains or party members in a fantasy video game.',
        cosmic: 'Lovecraftian people get eldritch names, like the ancient beings of those stories: alien, old and hard to say (odd consonant clusters, an apostrophe or hyphen), but still readable. Never like a fantasy orc, dwarf or elf.',
        weird: 'Weird people sound strange or slightly wrong, like someone from a dream.',
    };
    // With a real-names choice, Lovecraftian people are the plain townsfolk of those stories instead.
    const COSMIC_FOLK_RULE = 'Lovecraftian people here are plain, old-fashioned folk from a decaying New England coastal town about a hundred years ago (old Biblical or Puritan-style names fit); never elvish or grand.';
    function personVibeRule(form) {
        if (form.target !== 'person') return '';
        if (form.vibe === 'cosmic' && realMode(form) !== 'invented') return COSMIC_FOLK_RULE;
        return PERSON_VIBE_RULES[form.vibe] || '';
    }

    // What the name has to sound like, so a place doesn't come back as a person's name.
    function shapeRules(form) {
        const out = [];
        if (personVibeRule(form)) out.push(personVibeRule(form));
        // Whole-vibe rules, for every target.
        if (form.vibe === 'cosmic') {
            if (form.target === 'other' || form.target === 'item') out.push('Names may sound alien and hard to say (odd consonant clusters, an apostrophe), but stay readable.');
            out.push("Don't reuse names from Lovecraft's own stories, or ones only a letter away.");
        }
        if (form.vibe === 'weird') out.push('However strange, it must still be sayable aloud: no random strings of letters.');
        if (form.target === 'place') {
            out.push("It must sound like a place, not like a person's first name.");
            if (form.vibe === 'scifi') out.push('Sci-fi places can use tech or corporate roots, designations and numbers (a station, array, sector, hub, a "-7" suffix).');
            else if (form.vibe === 'modern') out.push('Modern places can sound like real towns, streets or districts (-ton, -field, Heights, Bay, Park…).');
            else if (form.vibe === 'cosmic' && realMode(form) === 'invented') out.push('Cosmic-horror places are either decaying old towns by the sea or marsh, or ancient alien places that should not exist. Mix both.');
            else if (form.vibe === 'game') out.push('Game places sound like map areas or dungeons: grand, clear and easy to remember.');
            else if (form.vibe === 'myth') out.push('Myth places sound like sacred or legendary sites from old stories.');
            // Picked roots bring their own place endings (-heim, -ville), so the old English-style list would fight them.
            else if (form.vibe !== 'custom' && form.vibe !== 'weird' && !aiRootsUsed(form).length && realMode(form) !== 'only') out.push('Old-world places often use landscape endings (-holm, -mere, -wick, -ford, -by, -moor…). Mix them; don\'t put the same ending on every name.');
        } else if (form.target === 'shop') {
            out.push('It must sound like a shop sign, not like a person. Shop names may use real words or a short phrase, as long as the whole name is fresh.');
        } else if (form.target === 'item') {
            out.push('It must sound like the name of an object, not of a person. A short phrase is fine.');
            out.push('When a shape asks for a word for what it is, use a plain word for this kind of thing (for bread: loaf, bun, roll), never an unrelated object.');
        } else if (form.target === 'other') {
            out.push('It must fit what is being named.');
        }
        if (form.target === 'place' && ['mix', 'only'].includes(realMode(form))) {
            // v0.2.54: real places can be a single word (Bath, Reading), so the bare-word rule would fight the choice.
        } else if (form.target === 'place') {
            out.push('Place names may use real words: joined real words or a real word plus a place word are welcome. Just never a single bare everyday word on its own (like "Mold" or "Salt").');
        } else if (['mix', 'only'].includes(realMode(form))) {
            // Real names may be words too (Rose, Hope), so the plain-word rule would fight the real-name choice.
        } else if (aiRootsUsed(form).length) {
            // v0.2.21: the roots line already says every real word comes from those roots' own languages,
            // and English words get the "word" mark after the answer. One rule fewer to check per name.
        } else if (wordUsed(form) === 'main' && !nameShape(form)) {
            // Word names: every name is a real word, so the plain-word rule would only argue with them.
        } else if (nameShape(form)) {
            out.push(`The given and middle names must not be plain existing English words (like "Mold" or "Salt"). Family names, epithets and titles may use real words (trades, places, deeds).${wordExcept(form)}`);
        } else if (form.target === 'person' || form.target === 'other') {
            out.push(`Never use a plain existing English word on its own as the name (like "Mold" or "Salt").${wordExcept(form)}`);
        }
        // Only "given" picked: the family-name button is off, so no surname tagging along.
        if (form.target === 'person' && !nameShape(form)) out.push('Give only the given name, with no family name after it.');
        const shape = nameShape(form);
        // Sound-alike names often share the typed word's ending, so don't forbid that then.
        const likeSound = likeWords(form).length > 0 && form.likeMode !== 'feel';
        if (shape) {
            if (likeSound) {
                if (!shape.fixed && shape.roles.includes('family')) out.push('Across the batch, no two family names may be the same.');
            } else {
                // v0.2.21: "no two may share the same ending" made the AI tick every ending off by hand and start over
                // (an -ir and an -ar clash in round 23). Each name has its own ending seed, so a softer line is enough.
                out.push(shape.fixed
                    ? 'Across the batch, spread the given-name endings out; don\'t let many share one ending.'
                    : 'Across the batch, spread the given-name endings out; don\'t let many share one ending. No two family names may be the same.');
            }
        } else if (likeSound) {
            // A person's name is one word, so "same last word" only matters for places, shops and items.
            if (form.target !== 'person' && form.target !== 'other') out.push('Across the batch, no two names may share the same last word.');
        } else {
            out.push('Across the batch, no two names may share the same ending or the same last word (not two "… Array" or two "-ex").');
        }
        return out;
    }

    // "Real names": one short line, no example names (models copy examples) and nothing to tick off one by one.
    function realWhat(roles) {
        const words = roles.map(r => ({ given: 'given', middle: 'middle', family: 'family' }[r]));
        return `${words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}` : words[0]} names`;
    }
    // What "real" means in a vibe where real names would otherwise fight the setting.
    // (Lovecraftian gets its own person rule for this, COSMIC_FOLK_RULE.)
    const REAL_VIBE_HINT = {
        myth: 'Here "real" means names from actual myths and legends.',
        game: 'Here use real names the way a fantasy video game would, for heroes, villains and party members.',
        weird: 'Here pick real names that are rare and sound strange or old-fashioned today.',
    };
    // v0.2.54: what "real" means for places in vibes where real places would otherwise fight the setting.
    const REAL_PLACE_HINT = {
        myth: 'Here "real" means places from actual myths and legends.',
        game: 'Here use real place names the way a fantasy video game borrows them for its maps.',
        weird: 'Here pick real place names that are rare and sound strange or old-fashioned today.',
        cosmic: 'Here "real" means old New England coastal or marsh towns, the kind those stories are set in.',
        scifi: 'Here "real" means real Earth place names, reused the way colonies, stations and ships borrow them.',
    };
    // The default (invented) adds nothing, so place prompts stay as they were.
    function placeRealRule(form) {
        const mode = realMode(form);
        if (mode === 'invented') return [];
        const out = [];
        if (mode === 'near') out.push('Base the place names on real place names used in this setting, each changed a little so it is new but still feels familiar.');
        else if (mode === 'mix') out.push('Mix real place names from this setting with invented ones, roughly half and half.');
        else out.push('Use real place names that exist or existed in this setting, not invented ones.');
        if (REAL_PLACE_HINT[form.vibe]) out.push(REAL_PLACE_HINT[form.vibe]);
        out.push('Add "real": true if it is a real place name, otherwise false.');
        return out;
    }
    function realRule(form) {
        if (form.target === 'place') return placeRealRule(form);
        const roles = realRoles(form);
        if (!roles.length) return [];
        const what = realWhat(roles);
        const mode = realMode(form);
        const out = [];
        // v0.2.21 dropped this with roots on (the roots line says much the same), and 8 of 13 names in round 23
        // came back as plain real names (Borys, Danilo). Saying it twice is what works, so it stays.
        if (mode === 'invented') out.push(`Invent the ${what}; don't hand back names that real people commonly have.${wordExcept(form)}`);
        else if (mode === 'near') out.push(`Base the ${what} on real names people use in this setting, each changed a little so it is new but still feels familiar.`);
        else if (mode === 'mix') out.push(`Mix real ${what} that people use in this setting with invented ones, roughly half and half.`);
        else out.push(`Use real ${what} that people actually use in this setting, not invented ones.${roles.length > 1 ? " Don't put together a famous person's full name." : ''}`);
        if (mode !== 'invented' && REAL_VIBE_HINT[form.vibe]) out.push(REAL_VIBE_HINT[form.vibe]);
        if (mode !== 'invented') out.push(nameShape(form)
            ? `Add "real": the list of parts (${roles.join(', ')}) that are real names people actually use; an empty list if none.`
            : 'Add "real": true if it is a real name people actually use, otherwise false.');
        return out;
    }
    // Nicknames only for people, and only when the name has a given name to shorten.
    function nickOn(form, st = settings()) {
        if (!st.nicknames || form.target !== 'person') return false;
        const shape = nameShape(form);
        return !shape || shape.roles.includes('given');
    }
    // One short exception on the lines that say "invent" or "no plain words", so they don't fight word names.
    function wordExcept(form) {
        if (wordUsed(form) === 'avoid') return '';
        return nameShape(form) ? ' (A given name whose seed says "real word" is the exception.)' : ' (Names whose seed says "real word" are the exception.)';
    }
    function wordRule(form, lang) {
        const what = nameShape(form) ? 'given name' : 'name';
        return [
            `A ${what} whose seed says "real word" is made from a pretty real word with a nice meaning or sound, kept as it is or lightly changed so it reads as a name. A word people already use as a name is fine too.${nameShape(form) ? ' The other parts follow their own seeds and rules.' : ''}`,
            `For those names also add "word": {"meaning": "...", "lang": "..."}: what the ${what} word means and which language it comes from, both in ${noteLang(lang)}. Leave "word" out for the other names.`,
        ];
    }
    const NICK_RULE = 'Also add "nicks": 2 or 3 short nicknames for the given name, made the way English speakers shorten names (a clipped front or end, or -y/-ie added).';
    // The JSON to answer in, with the extra fields that are switched on.
    function answerJson(shape, { reading, real, nicks, word } = {}) {
        const bits = [];
        if (shape) bits.push(`"parts": {${shape.roles.map(r => `"${r}": "..."`).join(', ')}}`);
        else bits.push('"name": "..."');
        if (reading) bits.push('"read": "..."');
        bits.push('"note": "..."');
        if (real) bits.push(shape ? '"real": ["..."]' : '"real": false');
        if (nicks) bits.push('"nicks": ["...", "..."]');
        if (word) bits.push('"word": {"meaning": "...", "lang": "..."}');
        return `[{${bits.join(', ')}}]`;
    }

    // How to show the reading: Korean letters for Korean, a stress respelling for English.
    function readingRule(lang, full) {
        const what = full ? 'how to say the whole full name, with a space between parts' : 'how to say it';
        return lang === 'ko'
            ? `"read": ${what}, written in Korean Hangul using standard Korean loanword spelling (e.g. Quilla → 퀼라)`
            : `"read": ${what}, as a simple respelling with the stressed syllable in capitals (e.g. Quilla → KWIL-uh)`;
    }

    // The parts a person's name must have, and the JSON shape to answer in.
    function shapeLines(shape, vibe) {
        const lines = ['Each full name is made of exactly these parts, in this order (nothing else):'];
        for (const role of shape.roles) {
            lines.push(`- ${role}: ${pieceDesc(role, vibe)}${role === 'family' && shape.fixed ? ` — always exactly "${shape.fixed}"` : ''}`);
        }
        if (shape.fixed) lines.push(`They are all family: every name keeps the family name "${shape.fixed}", so make the other parts fit it.`);
        lines.push('Put each part in its own field, without quotes or brackets.');
        return lines;
    }
    function namedPieces(src) {
        return src.pieces.map(p => `${p.role} "${p.text}"`).join(', ');
    }

    // Sound groups follow phonetics: sonorants, stops, fricatives, front vs back vowels.
    const SOUND_RULE = 'Judge by how it sounds, not by the letters (a "c" in "Cal" is hard, in "Ced" it is sharp).';
    const SOUND_DESC = {
        soft: 'soft and flowing: lean on l, r, m, n, w, y and open vowels; ending on a vowel is fine',
        hard: 'hard and firm: lean on k, t, p, d, g, b; end on a consonant',
        sharp: 'sharp and crisp: lean on s, z, x, f, v, sh, th',
        bright: 'bright and light: front vowels (i, e) with light consonants (p, t, k, s)',
        dark: 'dark and heavy: back vowels (o, u, a) with heavy consonants (b, d, g, z)',
    };
    const REFINE_DESC = {
        ...SOUND_DESC,
        shorter: 'shorter: trim a syllable or two but keep its core',
        longer: 'longer: add a syllable or two that fits its sound',
    };
    const REFINE_MODES = Object.keys(REFINE_DESC);

    function vibeText(form) {
        return form.vibe === 'custom' ? (String(form.customVibe || '').trim() || 'any') : (VIBE_DESC[form.vibe] || 'any');
    }

    // "Like this": sound = same sounds and rhythm, feel = same flavor and era even with other sounds. Never the word itself.
    function likeRule(form, what) {
        const words = likeWords(form);
        if (!words.length) return '';
        const list = words.map(w => `"${w}"`).join(', ');
        const many = words.length > 1;
        const base = form.likeMode === 'feel'
            ? `Give each ${what} the same feel as ${list}${many ? ' (somewhere between them)' : ''}: the same cultural flavor, era and mood, but the sounds may be quite different.`
            : `Make each ${what} sound like ${list}${many ? ' (somewhere between them)' : ''}: about the same rhythm (syllable count and stress) with some of its sounds carried over, so the two sound related. Go by ear; don't count or check letter by letter.`;
        return `${base} Never use ${many ? 'those words themselves' : 'that word itself'}, and don't just respell ${many ? 'them' : 'it'}; each one must be a different, new ${what}.`;
    }

    // Picked roots: one short line. The AI knows these roots, but may make up meanings, so the note stays on feel.
    function rootRule(form, roots) {
        const shape = nameShape(form);
        const what = form.target === 'place' ? 'place-name' : 'name';
        const each = roots.length > 1 ? '; each name below says which' : '';
        const hasFamily = shape && shape.roles.includes('family') && !shape.fixed;
        // v0.2.11: "naming customs" read as "give the culture's usual names" (15 of 20 were real Irish names).
        const invented = realMode(form) === 'invented';
        // Any real word in the name stays in the roots' own languages (no English "Weaverby" for Latin + Norse);
        // this sits fine with the line that lets family names use real words.
        // v0.2.12: Latin drifted into Italian and French (Ursari, Corvelli, Granet).
        // v0.2.18: Latin trade and looks family names came back as -a (Coriara, Lanaria, Hispida on a man's name).
        const latinFamily = hasFamily ? ' A Latin family name from a trade or from looks keeps its -us, -ius or -arius form (not -a), unless it belongs to a woman.' : '';
        const latinNote = roots.includes('latin') ? ` Latin means classical Latin forms (endings like -us, -ius, -a, -ia), not Italian or French ones.${latinFamily}` : '';
        // v0.2.20: Celtic family names came back as English and Scots words (Nailor, Souter, Cochmarsh),
        // and Slavic women got the men's form (Kalina Kudrev).
        const celticNote = !roots.includes('celtic') ? ''
            : aiMerge(form) ? ' Celtic means Welsh, Irish or Scottish Gaelic (each name below says which); its Celtic parts stay in that one language, with no English or Scots words.'
            : ` Celtic means Welsh, Irish or Scottish Gaelic (each name below says which); keep the whole name${hasFamily ? ', family name too,' : ''} in that one language, with no English or Scots words.`;
        const slavicNote = roots.includes('slavic') && hasFamily ? ' A Slavic family name takes its feminine form (-ova, -eva, -ina, -ska) when the name belongs to a woman.' : '';
        const fresh = latinNote + celticNote + slavicNote + (invented ? ` Put new ${what}s together from those parts, not ${what}s that already exist.${wordExcept(form)} Any real word in a ${what} comes from those roots' own languages, not from another language.` : '');
        if (aiMerge(form)) {
            const fam = hasFamily ? ' A family name follows the surname customs of one of its two roots.' : '';
            return `Name roots: blend two roots in each name, with word parts from both in the same ${what}: each name below says which of ${rootNames(roots, 'and')} gives its start and which gives its ending. Keep it easy to say.${fam}${fresh}`;
        }
        const family = hasFamily ? ' Family names follow that root\'s own surname customs too.' : '';
        const parts = invented ? 'word roots and endings' : 'word roots, endings and naming customs';
        return `Name roots: build each name from ${rootNames(roots)} ${what} elements (${parts})${each}.${family}${fresh}`;
    }
    const ROOT_NOTE_RULE = "Don't state what the name means or where it comes from; describe only its feel.";

    // One name's seed as the AI sees it. v0.2.17: also kept on the result for "Copy for review",
    // so a check can count what each name was asked for instead of guessing.
    function seedLine(form, s) {
        const sound = SOUND_DESC[form.sound];
        const phrase = form.target === 'shop' || form.target === 'item';
        const shape = nameShape(form);
        const main = shape ? (shape.roles.includes('given') ? 'given name: ' : 'main invented part: ') : '';
        const parts = [];
        // A word name says which language the word comes from: a bare "real word" seed would pull English (like v0.2.16).
        // v0.2.20: Celtic names say their one language (Welsh / Irish / Scottish Gaelic), and a Germanic
        // word says German: "a pretty Germanic word" came back English (Clove) and Norwegian (Tusse).
        const rn = (r, word) => r === 'celtic' && s.celtic ? s.celtic : word && r === 'germanic' ? 'German' : STRINGS.en.roots[r];
        if (s.word) {
            const from = s.root && s.root2 ? `${rn(s.root, true)} or ${rn(s.root2, true)}` : s.root ? rn(s.root, true) : '';
            parts.push(from ? `real word: a pretty ${from} word, as it is or lightly changed`
                : 'real word: a pretty word from any language that fits the setting (English is fine), as it is or lightly changed');
        } else if (s.root && s.root2) {
            // v0.2.24: "Latin + Norse roots" almost always came back as a Norse start + a Latin ending
            // (9 of 18 given names ended in -us). Saying which root gives which part, in turn, splits the endings.
            parts.push(`${rn(s.root)} start + ${rn(s.root2)} ending`);
        }
        else if (s.root) parts.push(`${rn(s.root)} roots`);
        if (s.shape) parts.push(`shape: ${s.shape}`);
        if (s.start) parts.push(`${phrase ? 'main word starts' : 'starts'} with "${s.start}"`);
        if (s.syllables) parts.push(`${phrase ? 'main word ' : ''}${s.syllables} syllable${s.syllables === 1 ? '' : 's'}`);
        if (s.ending) parts.push(`ends with "${s.ending}"`);
        if (s.noV) parts.push('no "v" or "w" sound');
        if (!sound && s.texture) parts.push(`${s.texture} sound`);
        if (s.likeFocus) parts.push(`echo the "like" word${likeWords(form).length > 1 ? 's' : ''} mostly in ${s.likeFocus}`);
        if (!parts.length) parts.push('follow the "like" words above');
        if (s.spark) parts.push(`inspiration: "${s.spark}"`);
        return `${main}${parts.join(', ')}${s.family ? `; family name: ${s.familyRoot ? `${rn(s.familyRoot)} words, ` : ''}${s.family}` : ''}`;
    }
    // Answers come back in seed order, so the n-th answer gets the n-th seed (before any filtering).
    function withSeeds(list, form, seeds) {
        list.forEach((n, i) => { if (n && seeds[i]) n.seed = seedLine(form, seeds[i]); });
        return list;
    }
    function buildMessages(form, seeds, opts = {}) {
        const lang = opts.lang || 'en';
        const avoid = opts.avoid || [];
        const vibe = vibeText(form);
        const sound = SOUND_DESC[form.sound];
        const phrase = form.target === 'shop' || form.target === 'item';
        const shape = nameShape(form);
        const lines = [];
        // "Invent original" would argue with "use real names", so those modes just ask for names.
        const mode = realMode(form);
        const ask = mode === 'mix' || mode === 'only' ? 'Give' : 'Invent';
        const orig = mode === 'mix' || mode === 'only' ? '' : 'original ';
        if (shape) {
            lines.push(`${ask} ${seeds.length} ${orig}full name${seeds.length === 1 ? '' : 's'} for a person.`);
            lines.push(...shapeLines(shape, form.vibe));
        } else {
            lines.push(`${ask} ${seeds.length} ${orig}name${seeds.length === 1 ? '' : 's'} for ${targetText(form)}.`);
        }
        lines.push(`Setting / vibe: ${vibe}.`);
        lines.push('Style: Western, English-readable spelling.');
        const roots = aiRootsUsed(form);
        if (roots.length) lines.push(rootRule(form, roots));
        lines.push(...shapeRules(form));
        lines.push(...realRule(form));
        if (form.target === 'person' && form.gender && form.gender !== 'any') lines.push(shape ? `Gender feel (for the given and middle names and any title): ${form.gender}.` : `Gender feel: ${form.gender}.`);
        if (sound) lines.push(`Sound: ${sound}. ${SOUND_RULE}`);
        if (form.mustContain) lines.push(`Every ${shape ? 'full ' : ''}name must contain the letters "${String(form.mustContain).trim()}" (any position).`);
        const likeLine = likeRule(form, shape ? (shape.roles.includes('given') ? 'given name' : 'main invented part') : phrase ? 'main word' : 'name');
        if (likeLine) lines.push(likeLine);
        lines.push('');
        // With "like" words, they beat the vibe: a typed word that doesn't fit the setting still wins, the setting only adjusts spelling.
        lines.push(likeLine
            ? 'What is being named comes first, then the "like" words: follow them even if they don\'t match the setting. The setting only adjusts spelling and flavor, never at the cost of the likeness. Each name also has a seed that only adds variety:'
            : roots.length
                ? 'What is being named comes first, then its name roots: they decide the sounds and word parts even where the setting would suggest others. The setting only adjusts spelling and flavor. Each name also has a seed that only adds variety:'
                : 'The setting and what is being named come first. Each name also has a seed that only adds variety:');
        // Sound-alike seeds carry only a part to echo; skipping rules that don't apply means less overthinking.
        const echoOnly = seeds.length > 0 && seeds.every(s => s.likeFocus && !s.spark);
        // Real names get no inspiration word, so those rules would only be noise there.
        // (Other cases keep them as before: the bread fix in v0.1.9 was checked with them in.)
        const noSparkRules = (realMode(form) !== 'invented' || roots.length > 0) && !seeds.some(s => s.spark);
        if (!echoOnly && !noSparkRules) {
            lines.push('follow its sound hints. An inspiration word is only a loose mood: bend it to fit what is being named and the setting, and ignore it if it doesn\'t fit.');
            lines.push('Never put the inspiration object itself into the name or the note when it isn\'t part of what is being named (no "bus stop" in the name of a bread).');
        } else if (!echoOnly) {
            lines.push('follow its hints.');
        } else {
            lines.push('follow its hint.');
        }
        // v0.2.21: a seed the roots can't meet (a Slavic word starting with E) sent the AI round in circles until
        // the answer ran out. v0.2.22: "use the nearest one and move on; don't search long" read as "anything goes"
        // (plain real names, no blending), so the way out is only for the start letter now.
        if (seeds.some(s => s.start && s.root)) lines.push('If a start letter doesn\'t suit the name\'s roots, a nearby letter is fine.');
        seeds.forEach((s, i) => lines.push(`${i + 1}. ${seedLine(form, s)}`));
        // v0.2.21: this line is for inspiration words, which roots turn off; with roots the AI still redid names over "same image".
        if (seeds.length > 1 && !echoOnly && !roots.length) lines.push('Across the batch, don\'t build two names or notes on the same idea or image (not three "neon" names).');
        // v0.2.14: Latin + Norse put a v sound in 17 of 20 given names (-val, -var, -lv-) and -mund in three.
        // v0.2.20: the "v" example also scared Slavic names off -slav and Vlad- (no v in 20 of 20), so it goes there.
        if (seeds.length > 1 && !echoOnly) lines.push(`Across the batch, vary the sounds too: don't let one sound or word part run through most of the names${aiRootsUsed(form).includes('slavic') ? '' : ' (not a "v" in nearly every name)'}.`);
        if (avoid.length) {
            lines.push('');
            lines.push(`Do NOT use these names: ${avoid.join(', ')}.`);
        }
        lines.push('');
        lines.push(`For each name add a short note (under 12 words) in ${noteLang(lang)} about how it fits this setting. ${roots.length ? ROOT_NOTE_RULE : "Don't claim a real meaning unless you are sure."}`);
        if (opts.reading) lines.push(`Also add ${readingRule(lang, !!shape)}.`);
        if (opts.nicks) lines.push(NICK_RULE);
        const words = seeds.some(s => s.word);
        if (words) lines.push(...wordRule(form, lang));
        lines.push('Reply with ONLY a JSON array, nothing else:');
        lines.push(answerJson(shape, { reading: opts.reading, real: realAsk(form), nicks: opts.nicks, word: words }));
        return [
            { role: 'system', content: 'You are a naming assistant for fiction writers. You invent fresh, pronounceable names and avoid overused, cliché names.' },
            { role: 'user', content: lines.join('\n') },
        ];
    }

    // Variants of one name that keep its feel but move its sound one way.
    function buildRefineMessages(src, mode, form, opts = {}) {
        const lang = opts.lang || 'en';
        const avoid = opts.avoid || [];
        const count = opts.count || 3;
        const shape = src.pieces ? nameShape(form) : null;
        const lines = [];
        if (shape) {
            lines.push(`Here is a full name for a person: "${src.name}" (${namedPieces(src)}).`);
            lines.push(...shapeLines(shape, form.vibe));
        } else {
            lines.push(`Here is a name for ${targetText(form)}: "${src.name}".`);
        }
        lines.push(`Setting / vibe: ${vibeText(form)}.`);
        lines.push(`Make ${count} new variant${count === 1 ? '' : 's'} that keep its overall feel and rough shape, but change it to be ${REFINE_DESC[mode] || REFINE_DESC.soft}.`);
        if (shape) lines.push('Reshape mostly the given and middle names (and other invented parts); keep titles and particles unless they clash.');
        const roots = aiRootsUsed(form);
        if (roots.length) lines.push(rootsPhrase(form, roots, 'keep'));
        lines.push(SOUND_RULE);
        lines.push('Each variant must be clearly different from the original and from each other. Keep Western, English-readable spelling.');
        lines.push(...shapeRules(form));
        lines.push('Change the sounds inside the name, not just by gluing a letter on the end. Every variant must be easy to pronounce (no clusters like "-etd").');
        lines.push('Also cut sounds that pull the other way (for "sharper", drop soft r/l/m endings; for "softer", drop hard k/t/g stops).');
        // With a real-names choice, a variant landing on a real name is fine; it just gets marked.
        const real = realAsk(form);
        if (real) lines.push(...realRule(form).slice(1));
        else lines.push('Avoid anything only a letter or two away from a well-known real or mythological name (like Bridget or Thor).');
        if (avoid.length) lines.push(`Do NOT use these names or close variants: ${avoid.join(', ')}.`);
        lines.push('');
        lines.push(`For each variant add a short note (under 10 words) in ${noteLang(lang)} about what changed in the sound.`);
        if (opts.reading) lines.push(`Also add ${readingRule(lang, !!shape)}.`);
        if (opts.nicks) lines.push(NICK_RULE);
        lines.push('Reply with ONLY a JSON array, nothing else:');
        lines.push(answerJson(shape, { reading: opts.reading, real, nicks: opts.nicks }));
        return [
            { role: 'system', content: 'You are a naming assistant for fiction writers who understands phonetics and how sounds feel.' },
            { role: 'user', content: lines.join('\n') },
        ];
    }

    // The real-names choice for one swapped part (given, middle or family only).
    function realPieceRule(form, role) {
        if (!realRoles(form).includes(role)) return '';
        const mode = realMode(form);
        if (mode === 'invented') return "Invent it; don't hand back a name that real people commonly have.";
        const hint = REAL_VIBE_HINT[form.vibe] ? ` ${REAL_VIBE_HINT[form.vibe]}` : '';
        return realPieceBase(mode) + hint;
    }
    function realPieceBase(mode) {
        if (mode === 'near') return 'Base it on a real name people use in this setting, changed a little so it is new but still feels familiar.';
        if (mode === 'mix') return 'It may be a real name people use in this setting or an invented one.';
        return 'Use a real name that people actually use in this setting.';
    }

    // A new version of just one part of a full name; the rest stays.
    function buildPieceMessages(src, role, form, opts = {}) {
        const lang = opts.lang || 'en';
        const avoid = opts.avoid || [];
        const current = src.pieces.find(p => p.role === role)?.text || '';
        const lines = [];
        lines.push(`Here is a full name for a person: "${src.name}" (${namedPieces(src)}).`);
        lines.push(`Setting / vibe: ${vibeText(form)}.`);
        lines.push(`Replace only its ${role} part, now "${current}". The new part is a ${pieceDesc(role, form.vibe)}.`);
        const vibeRule = personVibeRule({ ...form, target: 'person' });
        if (vibeRule) lines.push(vibeRule);
        lines.push('It must fit the rest of the name and the setting, and be clearly different from the current one. Keep Western, English-readable spelling.');
        if (form.gender && form.gender !== 'any' && ['given', 'middle', 'title', 'religious'].includes(role)) lines.push(`Gender feel: ${form.gender}.`);
        if (role === 'given') { const likeLine = likeRule(form, 'given name'); if (likeLine) lines.push(likeLine); }
        const roots = aiRootsUsed({ ...form, target: 'person' });
        if (roots.length && REAL_ROLES.includes(role)) lines.push(rootsPhrase({ ...form, target: 'person' }, roots, 'build'));
        const real = realPieceRule(form, role);
        if (real) lines.push(real);
        const realAsk = !!real && realMode(form) !== 'invented';
        if (realAsk) lines.push('Add "real": true if it is a real name people actually use, otherwise false.');
        if (avoid.length) lines.push(`Do NOT use these names or close variants: ${avoid.join(', ')}.`);
        lines.push('');
        if (opts.reading) lines.push(`Also add ${readingRule(lang, true)} — the whole name with the new part.`);
        const nicks = !!opts.nicks && role === 'given';
        if (nicks) lines.push(NICK_RULE);
        lines.push('Reply with ONLY a JSON array with one item, nothing else. "name" is the new part only, without quotes or brackets:');
        const bits = ['"name": "..."'];
        if (opts.reading) bits.push('"read": "..."');
        if (realAsk) bits.push('"real": false');
        if (nicks) bits.push('"nicks": ["...", "..."]');
        lines.push(`[{${bits.join(', ')}}]`);
        return [
            { role: 'system', content: 'You are a naming assistant for fiction writers. You invent fresh, pronounceable names and avoid overused, cliché names.' },
            { role: 'user', content: lines.join('\n') },
        ];
    }

    // ---------- reading the answer ----------
    function stripThinking(text) {
        return String(text || '').replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/gi, '').trim();
    }

    // A real name never has JSON bits in it (a cut-off answer once showed up as the name '[{"parts').
    function looksLikeName(n) {
        return typeof n === 'string' && n.trim() !== '' && !/[{}\[\]]|":/.test(n);
    }
    // Each complete {...} at the top of the array, so a cut-off answer still gives its finished names.
    function salvageObjects(text) {
        const found = [];
        let depth = 0, inStr = false, esc = false, begin = -1;
        for (let i = text.indexOf('[') + 1; i > 0 && i < text.length; i++) {
            const ch = text[i];
            if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
            if (ch === '"') inStr = true;
            else if (ch === '{') { if (depth++ === 0) begin = i; }
            else if (ch === '}' && depth > 0 && --depth === 0) {
                try { found.push(JSON.parse(text.slice(begin, i + 1))); } catch { /* skip a broken one */ }
            }
        }
        return found;
    }
    // True when the answer started a JSON array but never finished it.
    function answerCut(raw) {
        const text = stripThinking(raw).replace(/```(?:json)?/gi, '').trim();
        const start = text.indexOf('[');
        if (start === -1) return false;
        try { JSON.parse(text.slice(start, text.lastIndexOf(']') + 1)); return false; } catch { return true; }
    }

    // Nothing left once the thinking is gone (also an unclosed <think> that ate all the tokens).
    function answerEmpty(raw) {
        return !stripThinking(raw).replace(/<think(?:ing)?>[\s\S]*$/i, '').replace(/```(?:json)?/gi, '').trim();
    }
    // Which "couldn't read it" message fits this answer.
    function failText(raw, L = T()) {
        if (answerEmpty(raw)) return L.err(/<think/i.test(String(raw || '')) ? L.thinkFail : L.emptyFail);
        return L.err(answerCut(raw) ? L.cutFail : L.parseFail);
    }

    // "real": true / "yes" for a one-word name, or a list of parts (["given", "family"]) for a full name.
    function realFrom(v) {
        if (v === true || (typeof v === 'string' && /^\s*(true|yes)\s*$/i.test(v))) return { real: true };
        const list = Array.isArray(v) ? v : typeof v === 'string' ? v.split(/[,\s]+/) : [];
        const parts = [...new Set(list.map(x => String(x).trim().toLowerCase()).filter(x => REAL_ROLES.includes(x)))];
        return parts.length ? { real: true, realParts: parts } : {};
    }

    // "word": {"meaning", "lang"} for a name made from a real word (a plain string is taken as the meaning).
    // Short plain text only: JSON bits or brackets mean the answer got mixed up.
    function wordFrom(v) {
        const clean = x => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, 40) : '');
        const ok = x => x && !/[{}\[\]"]/.test(x);
        const w = typeof v === 'string' ? { meaning: clean(v), lang: '' } : v && typeof v === 'object' && !Array.isArray(v) ? { meaning: clean(v.meaning), lang: clean(v.lang ?? v.language) } : null;
        if (!w) return null;
        const out = {};
        if (ok(w.meaning)) out.meaning = w.meaning;
        if (ok(w.lang)) out.lang = w.lang;
        return out.meaning || out.lang ? out : null;
    }
    function parseNames(raw) {
        const text = stripThinking(raw).replace(/```(?:json)?/gi, '');
        const out = [];
        const start = text.indexOf('[');
        const end = text.lastIndexOf(']');
        let arr = null;
        if (start !== -1 && end > start) {
            try { arr = JSON.parse(text.slice(start, end + 1)); } catch { /* try the pieces below */ }
        }
        if (!Array.isArray(arr) && start !== -1) arr = salvageObjects(text);
        if (Array.isArray(arr)) {
            for (const it of arr) {
                if (typeof it === 'string') out.push({ name: it, note: '' });
                else if (it && typeof it === 'object') {
                    const parts = it.parts && typeof it.parts === 'object' && !Array.isArray(it.parts) ? it.parts : null;
                    out.push({
                        name: String(it.name ?? ''), note: String(it.note ?? it.meaning ?? ''), read: String(it.read ?? it.reading ?? it.pronunciation ?? ''),
                        ...(parts ? { parts } : {}), ...realFrom(it.real), ...(it.nicks ?? it.nicknames ? { nicks: it.nicks ?? it.nicknames } : {}),
                        ...(wordFrom(it.word) ? { word: wordFrom(it.word) } : {}),
                    });
                }
            }
        }
        if (!out.length) {
            // "1. Name — note" / "- **Name**: note". Lines of broken JSON are not names.
            for (const line of text.split('\n')) {
                if (/[{\[]|":/.test(line)) continue;
                const m = line.match(/^\s*(?:[-*•]|\d+[.)])?\s*\**\s*([^\s—–:*][^—–:*]{0,38}?)\s*\**\s*(?:[—–:]|\s-\s)\s*(.+)$/);
                if (m) out.push({ name: m[1], note: m[2] });
            }
        }
        return out
            .map(n => {
                let name = n.name.replace(/^["'*\s]+|["'*\s]+$/g, '').trim();
                let read = String(n.read || '').trim();
                // Line answers may put the reading in brackets: "Quilla (퀼라)".
                const m = name.match(/^(.+?)\s*[([]([^()[\]]+)[)\]]$/);
                if (m) { name = m[1].trim(); if (!read) read = m[2].trim(); }
                // v0.2.12: full names come back as parts with no "name" yet, so compare with the parts too.
                const whole = name || (n.parts && typeof n.parts === 'object' ? Object.values(n.parts).filter(v => typeof v === 'string').join(' ') : '');
                const nicks = n.nicks ? cleanNicks(n.nicks, whole) : [];
                return {
                    name, note: n.note.trim(), read: read.slice(0, 80), ...(n.parts ? { parts: n.parts } : {}),
                    ...(n.real ? { real: true } : {}), ...(n.realParts ? { realParts: n.realParts } : {}), ...(nicks.length ? { nicks } : {}),
                    ...(n.word ? { word: n.word } : {}),
                };
            })
            .filter(n => n.parts || (n.name && n.name.length <= 40 && looksLikeName(n.name)));
    }

    // v0.2.24: family names are shared by many people, and trade and -son names repeat a lot. A family
    // name that was only seen before (past names, Found) no longer throws out the whole name: 2 of 20
    // went missing that way. When `familyAvoid` is given, family parts are checked only against it
    // (the user's own avoid list); the given name and the whole name still go against everything.
    const SHARED_ROLES = ['family', 'patronymic'];
    function filterNames(list, avoid, familyAvoid = null) {
        const banned = new Set(avoid.map(a => a.toLowerCase()));
        const famBanned = familyAvoid ? new Set(familyAvoid.map(a => a.toLowerCase())) : banned;
        const seen = new Set();
        return list.filter(n => {
            const key = n.name.toLowerCase();
            if (banned.has(key) || seen.has(key)) return false;
            if (n.pieces && n.pieces.some(p => NAME_ROLES.includes(p.role) && !p.fixed
                && (SHARED_ROLES.includes(p.role) ? famBanned : banned).has(String(p.text).toLowerCase()))) return false;
            seen.add(key);
            return true;
        });
    }

    // ---------- talking to the AI (same path as Crib Note) ----------
    function getProfiles() {
        return ctx().extensionSettings?.connectionManager?.profiles || [];
    }

    async function requestLLM(messages, { profileId, maxTokens, signal, sendPreset = false, reasoning = 'default' } = {}) {
        const c = ctx();
        signal?.throwIfAborted();
        // Thinking that came back separately is kept (as <think>…</think>) so "See the answer" can show it.
        // It is stripped before reading names, so it never turns into a name.
        const content = res => {
            if (typeof res === 'string') return res;
            const text = String(res?.content ?? '');
            const thought = String(res?.reasoning ?? res?.reasoning_content ?? '').trim();
            return thought && !/<think/i.test(text) ? `<think>${thought}</think>\n${text}` : text;
        };

        // Without the preset, nothing told a thinking model how long to think, so it could spend every token on it.
        const effort = reasoning && reasoning !== 'default' ? { reasoning_effort: reasoning } : {};

        if (profileId) {
            const svc = c.ConnectionManagerRequestService;
            if (!svc) throw new Error(T().noProfileApi);
            const res = await svc.sendRequest(profileId, messages, maxTokens, {
                stream: false, signal, extractData: true, includePreset: !!sendPreset, includeInstruct: true,
            }, effort);
            return content(res);
        }

        const cc = c.ChatCompletionService;
        if (c.mainApi === 'openai' && cc?.presetToGeneratePayload && cc?.sendRequest) {
            const payload = await cc.presetToGeneratePayload({}, {}, {
                stream: false,
                messages,
                max_tokens: maxTokens,
                model: c.getChatCompletionModel(),
                chat_completion_source: c.chatCompletionSettings.chat_completion_source,
                ...effort,
            });
            signal?.throwIfAborted();
            return content(await cc.sendRequest(payload, true, signal));
        }

        const tc = c.TextCompletionService;
        if (c.mainApi === 'textgenerationwebui' && tc?.presetToGeneratePayload && tc?.sendRequest && tc?.constructPrompt) {
            const instruct = c.powerUserSettings?.instruct;
            const prompt = instruct?.enabled ? tc.constructPrompt(messages, instruct) : messages.map(m => m.content).join('\n\n');
            const payload = await tc.presetToGeneratePayload({}, {}, { stream: false, prompt, max_tokens: maxTokens, max_new_tokens: maxTokens });
            const LENGTH_KEYS = ['max_tokens', 'max_new_tokens', 'max_length', 'n_predict', 'num_predict'];
            for (const target of [payload, payload?.options]) {
                if (!target || typeof target !== 'object') continue;
                for (const k of LENGTH_KEYS) if (Object.prototype.hasOwnProperty.call(target, k)) target[k] = maxTokens;
            }
            signal?.throwIfAborted();
            return content(await tc.sendRequest(payload, true, signal));
        }

        // Older or other APIs: generateRaw can't be aborted, so cancel just drops the result.
        const systemPrompt = messages.find(m => m.role === 'system')?.content || '';
        const prompt = messages.filter(m => m.role !== 'system').map(m => m.content).join('\n\n');
        const result = await c.generateRaw({ systemPrompt, prompt, responseLength: maxTokens });
        signal?.throwIfAborted();
        return result;
    }

    function tokensFor(count, st = settings(), heavy = false) {
        return Math.max(clampInt(st.maxTokens, 200, MAX_TOKENS_CAP, DEFAULTS.maxTokens), 300 + count * (heavy ? 160 : 100));
    }

    // ---------- state ----------
    let busy = false;
    let controller = null;
    let results = [];
    let status = { kind: 'idle', text: '' };
    let rawOpen = false; // "see the answer" box, closed again on each new request
    let loadingTimer = null;
    let menuFor = null;   // the result whose reshape menu is open
    let refining = null;  // { src, mode, ctl } while a reshape request runs
    let view = 'form';    // 'form', 'found' (kept names) or 'settings' (the ⚙ page inside the window)
    let foundFilter = 'all';

    // ---------- the panel ----------
    function optionList(map, current) {
        return Object.entries(map).map(([k, label]) =>
            `<option value="${escapeHtml(k)}"${k === current ? ' selected' : ''}>${escapeHtml(label)}</option>`).join('');
    }

    // The whole top stays put while the panel scrolls, so ⚙ and ✕ are always in reach.
    function headerHtml(theme) { return `<div class="tbd-top">${headerInner(theme)}</div>`; }

    function headerInner(theme) {
        const tt = THEME_TEXT[theme] || THEME_TEXT.st;
        const L = T();
        const closeBtn = `<span class="tbd-head-btns"><button id="tbd_gear" class="tbd-icon-btn${view === 'settings' ? ' tbd-on' : ''}" title="${escapeHtml(L.gear)}" aria-label="${escapeHtml(L.gear)}"><i class="fa-solid fa-gear"></i></button><button id="tbd_close" class="tbd-icon-btn" title="${escapeHtml(L.close)}" aria-label="${escapeHtml(L.close)}"><i class="fa-solid fa-xmark"></i></button></span>`;
        if (theme === 'oldwin') {
            return `<div class="tbd-win-bar"><span>${escapeHtml(tt.title)}</span>${closeBtn}</div>
                <div class="tbd-head tbd-head-row"><div class="tbd-win-icon" aria-hidden="true">✕</div>
                <div class="tbd-head-text"><div class="tbd-title">Error ${escapeHtml(tt.code)}</div><div class="tbd-sub">${escapeHtml(L.tagline)}</div></div></div>`;
        }
        if (theme === 'tape') {
            return `<div class="tbd-tape-tabs"><span class="tbd-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="tbd-tape-tab">${escapeHtml(tt.title)}</span>${closeBtn}</div>
                <div class="tbd-tape-url">about:404#name_not_found</div>
                <div class="tbd-tape-stripe" aria-hidden="true"></div>
                <div class="tbd-head tbd-head-row"><i class="fa-solid fa-file-circle-xmark tbd-tape-icon" aria-hidden="true"></i>
                <div class="tbd-head-text"><div class="tbd-code">${escapeHtml(tt.code)}</div><div class="tbd-sub">ERR_NAME_NOT_FOUND · code 404 — ${escapeHtml(L.tagline)}</div></div></div>`;
        }
        if (theme === 'panic') {
            return `<div class="tbd-panic-bar"><span>${escapeHtml(tt.title)}</span><span class="tbd-blink">■ REC</span>${closeBtn}</div>
                <div class="tbd-head"><div class="tbd-code tbd-glitch">${escapeHtml(tt.code)}</div>
                <div class="tbd-sub">${escapeHtml(L.tagline)}</div></div>`;
        }
        return `<div class="tbd-head tbd-head-row">
            <div class="tbd-code tbd-glitch">${escapeHtml(tt.code)}</div>
            <div class="tbd-head-text"><div class="tbd-title">${escapeHtml(tt.title)}</div><div class="tbd-sub">${escapeHtml(L.tagline)}</div></div>
            ${closeBtn}</div>`;
    }

    // Our own arrow (one only, theme colored, never over the text).
    function selectHtml(id, map, current) {
        return `<span class="tbd-select"><select id="${id}" class="text_pole">${optionList(map, current)}</select></span>`;
    }

    function formHtml(form) {
        const L = T();
        const kinds = KINDS[form.target];
        const kind = normalizeKind(form.target, form.kind);
        const isOther = form.target === 'other';
        const detailLabel = isOther ? L.otherWhat : (kinds ? L.detail : '');
        const detailPh = isOther ? L.otherPh : (L.detailPh[form.target] || '');
        // Cache mode hides the AI-only fields (they stay in the page, so the form keeps their values).
        const cache = isCache(form);
        const roster = isRoster(form);
        const canCache = form.target === 'person' || form.target === 'place';
        return `<div class="tbd-form${cache ? ' tbd-cache' : ''}${roster ? ' tbd-roster' : ''}">
            ${canCache ? methodHtml(form) : ''}
            <label>${escapeHtml(L.target)}${selectHtml('tbd_target', L.t, form.target)}</label>
            <label class="tbd-ai-only">${escapeHtml(L.vibe)}${selectHtml('tbd_vibe', L.v, form.vibe)}</label>
            <label class="tbd-wide tbd-ai-only" id="tbd_custom_wrap"${form.vibe === 'custom' ? '' : ' hidden'}><input id="tbd_custom" class="text_pole" type="text" maxlength="80" placeholder="${escapeHtml(L.customVibePh)}" value="${escapeHtml(form.customVibe)}"></label>
            <label id="tbd_gender_wrap" class="tbd-not-roster"${form.target === 'person' ? '' : ' hidden'}>${escapeHtml(L.gender)}${selectHtml('tbd_gender', L.g, form.gender)}</label>
            ${kinds ? `<label id="tbd_kind_wrap" class="tbd-not-roster">${escapeHtml(L.kind)}${selectHtml('tbd_kind', L.k[form.target], kind)}</label>` : ''}
            <label>${escapeHtml(L.length)}${selectHtml('tbd_length', L.l, form.length)}</label>
            ${detailLabel ? `<label class="tbd-wide tbd-ai-only" id="tbd_kindtext_wrap">${escapeHtml(detailLabel)}<input id="tbd_kindtext" class="text_pole" type="text" maxlength="${DETAIL_MAX}" placeholder="${escapeHtml(detailPh)}" value="${escapeHtml(form.kindText || '')}"></label>` : ''}
            ${cache ? cacheChipsHtml(form) : ''}
            ${roster ? rosterChipsHtml(form) : ''}
            ${form.target === 'person' ? personPartsHtml(form) : ''}
            ${moreFoldHtml(form)}
            <div class="tbd-more" id="tbd_more"${settings().moreOpen ? '' : ' hidden'}>
            <label>${escapeHtml(L.sound)}${selectHtml('tbd_sound', L.s, form.sound || 'any')}</label>
            <label>${escapeHtml(L.mustContain)}<input id="tbd_must" class="text_pole" type="text" maxlength="20" placeholder="${escapeHtml(L.mustContainPh)}" value="${escapeHtml(form.mustContain)}"></label>
            <label class="tbd-ai-only">${escapeHtml(L.like)}<input id="tbd_like" class="text_pole" type="text" maxlength="${LIKE_MAX}" placeholder="${escapeHtml(L.likePh)}" value="${escapeHtml(form.likeText || '')}"></label>
            <label class="tbd-ai-only">${escapeHtml(L.likeMode)}${selectHtml('tbd_likemode', L.likeModes, form.likeMode === 'feel' ? 'feel' : 'sound')}</label>
            ${form.target === 'person' ? `<label class="tbd-wide tbd-ai-only" id="tbd_real_wrap">${escapeHtml(L.realNames)}${selectHtml('tbd_realnames', L.realOpts, realMode(form))}</label>` : ''}
            ${form.target === 'place' ? `<label class="tbd-wide tbd-ai-only" id="tbd_placereal_wrap">${escapeHtml(L.realPlaces)}${selectHtml('tbd_placereal', L.realPlaceOpts, REAL_MODES.includes(form.placeReal) ? form.placeReal : 'invented')}</label>` : ''}
            ${form.target === 'person' ? wordModeHtml(form) : ''}
            ${canCache ? aiRootsHtml(form) : ''}
            </div>
            <button id="tbd_go" class="tbd-go menu_button">${escapeHtml(busy ? L.cancel : L.find)}</button>
        </div>`;
    }

    function chipHtml(group, v, label, on) {
        return `<button type="button" class="tbd-chip" data-chip="${group}" data-v="${v}" aria-pressed="${on ? 'true' : 'false'}">${escapeHtml(label)}</button>`;
    }
    // AI or Cache (people and places only).
    function methodHtml(form) {
        const L = T();
        const m = isRoster(form) ? 'roster' : isPolish(form) ? 'polish' : isCache(form) ? 'cache' : 'ai';
        return `<div class="tbd-wide tbd-chipset"><div class="tbd-chips-label">${escapeHtml(L.method)}</div>
            <div class="tbd-chips">${METHODS.map(v => chipHtml('method', v, L.methods[v], m === v)).join('')}</div></div>`;
    }
    // Roots (and, for people, kinds of name). Several can be on; the last one stays on.
    function cacheChipsHtml(form) {
        const L = T();
        const roots = pickedRoots(form);
        const kinds = pickedKinds(form);
        const need = (id, key, on) => `<div class="tbd-note" id="${id}"${on ? '' : ' hidden'}>${escapeHtml(L.needPick[key])}</div>`;
        return `<div class="tbd-wide tbd-chipset"><div class="tbd-chips-label">${escapeHtml(L.rootsLabel)}</div>
            <div class="tbd-chips">${ARCHIVE_ROOTS.map(v => chipHtml('root', v, L.roots[v], roots.includes(v))).join('')}</div>
            ${need('tbd_root_need', 'roots', !roots.length)}
            ${koMergeOff(form) || zhMergeOff(form) || jpMergeOff(form) || latMergeOff(form) ? rootMixHtml('rootmix', 'tbd_rootmix', form.rootMix, roots.length > 1).replace(/class="tbd-chip"( data-chip="rootmix" data-v="merge")/, 'class="tbd-chip tbd-mix-off"$1') : rootMixHtml('rootmix', 'tbd_rootmix', form.rootMix, roots.length > 1)}
            ${koNoteHtml(form, 'mix')}${zhNoteHtml(form, 'mix')}${jpNoteHtml(form, 'mix')}${latMixHtml(form)}${koPlaceKindsHtml(form)}${koNoteHtml(form, 'place')}${zhNoteHtml(form, 'place')}${jpNoteHtml(form, 'place')}${zhPlaceEraHtml(form)}${zhScriptHtml(form, 'place')}
            ${form.target === 'person' ? `<div class="tbd-chips-label">${escapeHtml(L.ckLabel)}</div>
            <div class="tbd-chips">${CACHE_KINDS.map(v => chipHtml('ckind', v, L.ck[v], kinds.includes(v))).join('')}</div>
            ${need('tbd_ckind_need', 'kinds', !kinds.length)}${latEraHtml(form)}${koKindsHtml(form)}${koNoteHtml(form, 'kind')}${zhEraHtml(form)}${zhTitleHtml(form)}${zhFamHtml(form)}${zhScriptHtml(form, 'person')}${zhNoteHtml(form, 'kind')}${jpFamHtml(form)}${jpNoteHtml(form, 'kind')}` : ''}</div>`;
    }
    // v0.2.92: Old / Today for Latin names, under the kinds of name, while Latin is on (people only).
    // v0.2.94: one row for every Western root (latEraShow and latEraTipText sit with the Today lists).
    function latEraHtml(form) {
        const L = T();
        const era = nowSet(form) ? 'now' : 'old';
        return `<div id="tbd_latera"${latEraShow(form) ? '' : ' hidden'}><div class="tbd-chips-label">${escapeHtml(L.latEraLabel)}</div>
            <div class="tbd-chips">${LAT_ERAS.map(v => chipHtml('latera', v, L.latEra[v], era === v)).join('')}</div>
            <div class="tbd-note" id="tbd_latera_tip"${era !== 'old' ? '' : ' hidden'}>${escapeHtml(latEraTipText(form, L))}</div>${latLandHtml(form)}${['celtic', 'norse', 'slavic'].map(r => landRowHtml(form, r)).join('')}</div>`;
    }
    // v0.2.105: Italy / Spain / Portugal for Latin names of today. Several can be on; the last one stays on.
    function latLandHtml(form) {
        const L = T();
        const lands = pickedLatLands(form);
        return `<div id="tbd_latland"${latLandShow(form) ? '' : ' hidden'}><div class="tbd-chips-label">${escapeHtml(L.latLandLabel)}</div>
            <div class="tbd-chips">${LAT_LANDS.map(v => chipHtml('latland', v, L.latLand[v], lands.includes(v))).join('')}</div>
            <div class="tbd-note" id="tbd_latland_tip">${escapeHtml(L.latLandTip)}</div></div>`;
    }
    // v0.2.106: Celtic, Norse and Slavic country rows (Slavic has a note: several on mix; Russian middle name).
    function landRowHtml(form, root) {
        const L = T();
        const R = LAND_ROWS[root];
        const lands = pickedLands(form, root);
        const tip = root === 'slavic' ? `<div class="tbd-note" id="tbd_slavland_tip">${escapeHtml(L.slavLandTip)}</div>` : '';
        return `<div id="${R.id}"${landShow(form, root) ? '' : ' hidden'}><div class="tbd-chips-label">${escapeHtml(L.landLabel[root])}</div>
            <div class="tbd-chips">${R.lands.map(v => chipHtml(R.group, v, L.land[v], lands.includes(v))).join('')}</div>${tip}</div>`;
    }
    const latMixOn = form => latMergeOff(form) && !koMergeOff(form) && !zhMergeOff(form) && !jpMergeOff(form);
    function latMixHtml(form) {
        return `<div class="tbd-note" id="tbd_lat_mix"${latMixOn(form) ? '' : ' hidden'}>${escapeHtml(T().latMix)}</div>`;
    }
    // v0.2.60: Hanja names / Native Korean names, shown while Korean is on (people only).
    function koKindsHtml(form) {
        const L = T();
        const kk = pickedKoKinds(form);
        const on = koNoteOn(form, 'kind');
        return `<div id="tbd_kokinds"${on ? '' : ' hidden'}><div class="tbd-chips-label">${escapeHtml(L.koKindLabel)}</div>
            <div class="tbd-chips">${KO_KINDS.map(v => chipHtml('kokind', v, L.koKind[v], kk.includes(v))).join('')}</div>
            <div class="tbd-note" id="tbd_kokind_tip"${kk.length === 2 && koEra(form) === 'now' ? '' : ' hidden'}>${escapeHtml(L.koKindTip)}</div>
            <div class="tbd-note" id="tbd_kokind_need"${kk.length ? ' hidden' : ''}>${escapeHtml(L.needPick.koKinds)}</div>
            ${koEraHtml(form)}
            <div id="tbd_kofam"${koFamOn(form) ? '' : ' hidden'}><div class="tbd-chips-label">${escapeHtml(L.koFamLabel)}</div>
            <div class="tbd-chips">${KO_FAM_RATIOS.map(v => chipHtml('kofam', v, L.koFam[v], koFamRatio(form) === v)).join('')}</div>
            <div class="tbd-note" id="tbd_kofam_tip">${escapeHtml(L.koFamTip[koFamRatio(form)])}</div></div></div>`;
    }
    // v0.2.66: Hanja places / Native Korean places, shown while Korean is on (places only).
    function koPlaceKindsHtml(form) {
        const L = T();
        const kk = pickedKoPlaceKinds(form);
        const on = pickedRoots(form).includes('korean') && form.target === 'place';
        return `<div id="tbd_koplace"${on ? '' : ' hidden'}><div class="tbd-chips-label">${escapeHtml(L.koPlaceLabel)}</div>
            <div class="tbd-chips">${KO_PLACE_KINDS.map(v => chipHtml('koplace', v, L.koPlaceKind[v], kk.includes(v))).join('')}</div>
            <div class="tbd-note" id="tbd_koplace_tip"${kk.length === 2 ? '' : ' hidden'}>${escapeHtml(L.koKindTip)}</div>
            <div class="tbd-note" id="tbd_koplace_need"${kk.length ? ' hidden' : ''}>${escapeHtml(L.needPick.koPlaceKinds)}</div>
            <div class="tbd-chips-label">${escapeHtml(L.koEraLabel)}</div>
            <div class="tbd-chips">${KO_PLACE_ERAS.map(v => chipHtml('kopera', v, L.koPlaceEra[v], koPlaceEra(form) === v)).join('')}</div>
            <div class="tbd-note" id="tbd_kopera_tip"${koPlaceEra(form) === 'old' ? '' : ' hidden'}>${escapeHtml(L.koPlaceEraTip[koPlaceEra(form)] || '')}</div></div>`;
    }
    // v0.2.71: Today / Three Kingdoms. One of the two; Today keeps names exactly as before.
    function koEraHtml(form) {
        const L = T();
        const era = koEra(form);
        return `<div id="tbd_koera"><div class="tbd-chips-label">${escapeHtml(L.koEraLabel)}</div>
            <div class="tbd-chips">${KO_ERAS.map(v => chipHtml('koera', v, L.koEra[v], era === v)).join('')}</div>
            <div class="tbd-note" id="tbd_koera_tip"${era !== 'now' ? '' : ' hidden'}>${escapeHtml(L.koEraTip[era] || '')}</div>
            <div class="tbd-note" id="tbd_koera_pure"${koEraPureOff(form) ? '' : ' hidden'}>${escapeHtml(L.koEraPure)}</div></div>`;
    }
    function koEraPureOff(form) {
        return koEra(form) !== 'now' && pickedKoKinds(form).includes('pure');
    }
    function refreshKoEra(form) {
        $('#tbd_koera_tip').text(T().koEraTip[koEra(form)] || '').prop('hidden', koEra(form) === 'now');
        $('#tbd_koera_pure').prop('hidden', !koEraPureOff(form));
        $('#tbd_kokind_tip').prop('hidden', pickedKoKinds(form).length !== 2 || koEra(form) !== 'now');
        $('#tbd_kofam').prop('hidden', !koFamOn(form));
    }
    // The family-name ratio is for today's names (and Goryeo–Joseon, which uses them); Three Kingdoms family names are picked evenly.
    function koFamOn(form) {
        return Array.isArray(form.parts) && form.parts.includes('family') && koEra(form) !== 'sam';
    }
    // v0.2.58: what Korean doesn't do yet, said under the chips it touches.
    function koNoteOn(form, which) {
        const on = pickedRoots(form).includes('korean');
        if (which === 'mix') return koMergeOff(form);
        if (which === 'place') return on && form.target === 'place' && pickedKoPlaceKinds(form).includes('pure');
        return on && form.target === 'person';
    }
    function koNoteHtml(form, which) {
        const on = koNoteOn(form, which);
        return `<div class="tbd-note" id="tbd_ko_${which}"${on ? '' : ' hidden'}>${escapeHtml(koNoteText(form, which))}</div>`;
    }
    // v0.2.121: on Today, buildings take native names and ruins don't.
    function koNoteText(form, which) {
        return which === 'place' && koPlaceEra(form) === 'now' ? T().koNote.placeNow : T().koNote[which];
    }
    // v0.2.75: what Chinese doesn't do (Merge, places, kinds of name), and its family-name ratio.
    function zhNoteOn(form, which) {
        const on = pickedRoots(form).includes('chinese');
        if (which === 'mix') return zhMergeOff(form) && !koMergeOff(form);
        // v0.2.89: Chinese places exist now, so the "no places yet" note never shows.
        if (which === 'place') return false;
        return on && form.target === 'person';
    }
    function zhNoteHtml(form, which) {
        return `<div class="tbd-note" id="tbd_zh_${which}"${zhNoteOn(form, which) ? '' : ' hidden'}>${escapeHtml(T().zhNote[which])}</div>`;
    }
    // v0.2.109: the same notes and family-name ratio for Japanese.
    function jpNoteOn(form, which) {
        const on = pickedRoots(form).includes('japanese');
        if (which === 'mix') return jpMergeOff(form) && !koMergeOff(form) && !zhMergeOff(form);
        // v0.2.117: Japanese places exist now, so the "no places yet" note never shows.
        if (which === 'place') return false;
        return on && form.target === 'person';
    }
    function jpNoteHtml(form, which) {
        return `<div class="tbd-note" id="tbd_jp_${which}"${jpNoteOn(form, which) ? '' : ' hidden'}>${escapeHtml(T().jpNote[which])}</div>`;
    }
    function jpFamOn(form) {
        return pickedRoots(form).includes('japanese') && form.target === 'person' && Array.isArray(form.parts) && form.parts.includes('family');
    }
    function jpFamHtml(form) {
        const L = T();
        return `<div id="tbd_jpfam"${jpFamOn(form) ? '' : ' hidden'}><div class="tbd-chips-label">${escapeHtml(L.jpFamLabel)}</div>
            <div class="tbd-chips">${KO_FAM_RATIOS.map(v => chipHtml('jpfam', v, L.koFam[v], jpFamRatio(form) === v)).join('')}</div>
            <div class="tbd-note" id="tbd_jpfam_tip">${escapeHtml(L.jpFamTip[jpFamRatio(form)])}</div></div>`;
    }
    function zhFamOn(form) {
        return pickedRoots(form).includes('chinese') && form.target === 'person' && Array.isArray(form.parts) && form.parts.includes('family') && !isWx(zhEra(form));
    }
    // v0.2.79: Today / Wuxia for Chinese names; Today keeps names exactly as before.
    function zhEraHtml(form) {
        const L = T();
        const era = zhEra(form);
        return `<div id="tbd_zhera"${zhNoteOn(form, 'kind') ? '' : ' hidden'}><div class="tbd-chips-label">${escapeHtml(L.koEraLabel)}</div>
            <div class="tbd-chips">${ZH_ERAS.map(v => chipHtml('zhera', v, L.zhEra[v], era === v)).join('')}</div>
            <div class="tbd-note" id="tbd_zhera_tip"${era !== 'now' ? '' : ' hidden'}>${escapeHtml(L.zhEraTip[era] || '')}</div></div>`;
    }
    // v0.2.91: the same Era chips on place boards, saved apart (zhPlaceEra), so a wuxia person board doesn't change places.
    const zhPlaceEraShow = form => pickedRoots(form).includes('chinese') && form.target === 'place';
    function zhPlaceEraHtml(form) {
        const L = T();
        const era = zhPlaceEra(form);
        return `<div id="tbd_zhpera"${zhPlaceEraShow(form) ? '' : ' hidden'}><div class="tbd-chips-label">${escapeHtml(L.koEraLabel)}</div>
            <div class="tbd-chips">${ZH_ERAS.map(v => chipHtml('zhpera', v, L.zhEra[v], era === v)).join('')}</div>
            <div class="tbd-note" id="tbd_zhpera_tip"${era !== 'now' ? '' : ' hidden'}>${escapeHtml(L.zhPlaceEraTip[era] || '')}</div></div>`;
    }
    // v0.2.86: Titles chip, under Era; only for Wuxia and Xianxia.
    function zhTitleShow(form) { return zhNoteOn(form, 'kind') && isWx(zhEra(form)); }
    function zhTitleHtml(form) {
        const L = T();
        const v = ZH_TITLE_MODES.includes(form.zhTitle) ? form.zhTitle : 'off';
        return `<div id="tbd_zhtitle"${zhTitleShow(form) ? '' : ' hidden'}><div class="tbd-chips-label">${escapeHtml(L.zhTitleLabel)}</div>
            <div class="tbd-chips">${ZH_TITLE_MODES.map(x => chipHtml('zhtitle', x, L.zhTitle[x], v === x)).join('')}</div>
            <div class="tbd-note" id="tbd_zhtitle_tip"${v === 'off' ? ' hidden' : ''}>${escapeHtml(zhTitleTipText(form))}</div></div>`;
    }
    function zhTitleTipText(form) {
        const L = T(), era = zhEra(form) === 'xianxia' ? 'xianxia' : 'wuxia';
        return form.zhTitle === 'only' ? L.zhTitleOnlyTip[era] : L.zhTitleTip[era];
    }
    // v0.2.88: with Titles only and Chinese as the only root, the name parts aren't used, so they hide.
    function partsHidden(form) {
        const roots = pickedRoots(form);
        return isCache(form) && form.target === 'person' && zhTitleOnly(form) && roots.length === 1 && roots[0] === 'chinese';
    }
    function zhFamHtml(form) {
        const L = T();
        return `<div id="tbd_zhfam"${zhFamOn(form) ? '' : ' hidden'}><div class="tbd-chips-label">${escapeHtml(L.zhFamLabel)}</div>
            <div class="tbd-chips">${KO_FAM_RATIOS.map(v => chipHtml('zhfam', v, L.koFam[v], zhFamRatio(form) === v)).join('')}</div>
            <div class="tbd-note" id="tbd_zhfam_tip">${escapeHtml(L.zhFamTip[zhFamRatio(form)])}</div></div>`;
    }
    // v0.2.114: Simplified / Traditional, the last Chinese row on person and place boards (one setting for both).
    const zhScriptShow = (form, where) => (where === 'place' ? zhPlaceEraShow(form) : zhNoteOn(form, 'kind'));
    function zhScriptHtml(form, where) {
        const L = T(), v = zhScript(form);
        return `<div id="${where === 'place' ? 'tbd_zhpscript' : 'tbd_zhscript'}"${zhScriptShow(form, where) ? '' : ' hidden'}><div class="tbd-chips-label">${escapeHtml(L.zhScriptLabel)}</div>
            <div class="tbd-chips">${ZH_SCRIPTS.map(x => chipHtml('zhscript', x, L.zhScript[x], v === x)).join('')}</div>
            <div class="tbd-note tbd-zhscript-tip"${v === 'trad' ? '' : ' hidden'}>${escapeHtml(L.zhScriptTip)}</div></div>`;
    }
    function refreshKoNotes(form) {
        $('#tbd_zhscript').prop('hidden', !zhScriptShow(form, 'person'));
        $('#tbd_zhpscript').prop('hidden', !zhScriptShow(form, 'place'));
        $('#tbd_zhera').prop('hidden', !zhNoteOn(form, 'kind'));
        $('#tbd_zhpera').prop('hidden', !zhPlaceEraShow(form));
        $('#tbd_zhtitle').prop('hidden', !zhTitleShow(form));
        $('#tbd_partset').prop('hidden', partsHidden(form));
        $('#tbd_fixed_wrap').prop('hidden', partsHidden(form) || !(form.parts || []).includes('family'));
        for (const w of ['mix', 'place', 'kind']) $(`#tbd_zh_${w}`).prop('hidden', !zhNoteOn(form, w));
        $('#tbd_zhfam').prop('hidden', !zhFamOn(form));
        for (const w of ['mix', 'place', 'kind']) $(`#tbd_jp_${w}`).prop('hidden', !jpNoteOn(form, w));
        $('#tbd_jpfam').prop('hidden', !jpFamOn(form));
        for (const w of ['mix', 'place', 'kind']) $(`#tbd_ko_${w}`).prop('hidden', !koNoteOn(form, w));
        $('#tbd_kokinds').prop('hidden', !koNoteOn(form, 'kind'));
        $('#tbd_koplace').prop('hidden', !(pickedRoots(form).includes('korean') && form.target === 'place'));
        $('#tbd_rootmix .tbd-chip[data-v=merge]').toggleClass('tbd-mix-off', koMergeOff(form) || zhMergeOff(form) || jpMergeOff(form) || latMergeOff(form));
        $('#tbd_latera').prop('hidden', !latEraShow(form));
        $('#tbd_latera_tip').text(latEraTipText(form, T())).prop('hidden', !nowSet(form));
        $('#tbd_latland').prop('hidden', !latLandShow(form));
        for (const r of ['celtic', 'norse', 'slavic']) $('#' + LAND_ROWS[r].id).prop('hidden', !landShow(form, r));
        $('#tbd_lat_mix').prop('hidden', !latMixOn(form));
    }
    // The other two ways of writing a Korean name, under it: 金瑞允 · Kim Seo-yun (tap to copy).
    // v0.2.86: the epithet / Dao name on its own line above the name; tap to copy just the title.
    function titleHtml(r, L = T()) {
        const t = r?.title;
        if (!t || !t.z || !t.ko || !t.en || r.titleOnly) return '';
        const ko = detectLang() === 'ko';
        const big = ko ? t.ko : t.en, sub = ko ? zhShown(r, t.z) : t.p;
        const kind = L.titleKind[t.era === 'xianxia' ? 'xianxia' : 'wuxia'];
        return `<div class="tbd-title"><button type="button" class="tbd-title-btn" data-v="${escapeHtml(big)}" title="${escapeHtml(`${kind} — ${L.copy}`)}" aria-label="${escapeHtml(`${kind}: ${big}`)}">「${escapeHtml(big)}」</button>${sub ? `<span class="tbd-title-sub">${escapeHtml(sub)}</span>` : ''}</div>`;
    }
    function koAltHtml(r, L = T()) {
        const k = r.kor;
        if (!k || !k.hangul || !k.roman) return '';
        // v0.2.75: a Chinese name shows its characters and the pinyin with tones.
        // v0.2.109: a Japanese name shows its characters and its kana.
        const alts = (k.zh ? [zhShown(r, k.hanja), k.tone] : k.jp ? [k.hanja, k.kana] : r.name === k.hangul ? [k.hanja, k.roman] : [k.hangul, k.hanja]).filter(Boolean);
        // v0.2.77: on the Korean screen a Chinese name also shows its Korean reading on its own line.
        const dok = k.zh && k.dok && !isWx(k.era) && r.name === k.hangul ? `<div class="tbd-nicks tbd-kalt tbd-kdok"><span class="tbd-nicks-label" title="${escapeHtml(L.zhDokTip)}">${escapeHtml(L.zhDok)}</span><button class="tbd-nick tbd-kalt-btn" data-v="${escapeHtml(k.dok)}" title="${escapeHtml(L.copy)}">${escapeHtml(k.dok)}</button></div>` : '';
        // v0.2.79: a wuxia name shown by its Korean reading has the Chinese sound on that line instead.
        const snd = k.zh && k.dok && r.name === k.dok && k.hangul && k.hangul !== k.dok ? `<div class="tbd-nicks tbd-kalt tbd-kdok"><span class="tbd-nicks-label" title="${escapeHtml(L.zhSoundTip)}">${escapeHtml(L.zhSound)}</span><button class="tbd-nick tbd-kalt-btn" data-v="${escapeHtml(k.hangul)}" title="${escapeHtml(L.copy)}">${escapeHtml(k.hangul)}</button></div>` : '';
        return `<div class="tbd-nicks tbd-kalt">${alts.map((a, n) => `${n ? '<span class="tbd-nick-dot" aria-hidden="true"> · </span>' : ''}<button class="tbd-nick tbd-kalt-btn" data-v="${escapeHtml(a)}" title="${escapeHtml(L.copy)}">${escapeHtml(a)}</button>`).join('')}</div>${dok}${snd}`;
    }
    // v0.2.77: the name to copy; a Chinese name on the Korean screen comes with its reading: 천멍야오(진몽요).
    function copyName(r) {
        const k = r?.kor;
        return k && k.zh && k.dok && !isWx(k.era) && r.name === k.hangul ? `${r.name}(${k.dok})` : r?.name;
    }

    // Roots for the AI: "Any" (default) or one or more roots. Tells when another choice wins.
    function aiRootsHtml(form) {
        const L = T();
        const roots = aiRoots(form);
        const mix = rootMixHtml('airootmix', 'tbd_airootmix', form.aiRootMix, roots.length > 1);
        return `<div class="tbd-wide tbd-chipset tbd-ai-only" id="tbd_airoots"><div class="tbd-chips-label">${escapeHtml(L.rootsLabel)}</div>
            <div class="tbd-chips">${chipHtml('airoot', 'any', L.aiRootAny, !roots.length)}${CACHE_ROOTS.map(v => chipHtml('airoot', v, L.roots[v], roots.includes(v))).join('')}</div>
            ${mergeBlocked(form) ? mix.replace(/class="tbd-chip"( data-chip="airootmix" data-v="merge")/, 'class="tbd-chip tbd-mix-off"$1') : mix}
            ${mixNoteHtml(form)}
            ${aiRootNoteHtml(form)}</div>`;
    }
    // Split / Merge, right under the roots; only shown with two or more roots.
    function rootMixHtml(group, id, value, show) {
        const L = T();
        const v = value === 'merge' ? 'merge' : 'split';
        return `<div class="tbd-chips tbd-mix" id="${id}"${show ? '' : ' hidden'}>${ROOT_MIXES.map(m =>
            `<button type="button" class="tbd-chip" data-chip="${group}" data-v="${m}" aria-pressed="${v === m ? 'true' : 'false'}" title="${escapeHtml(L.rootMixTip[m])}">${escapeHtml(L.rootMix[m])}</button>`).join('')}</div>`;
    }
    function wordModeHtml(form) {
        const L = T();
        const m = wordMode(form);
        return `<div class="tbd-wide tbd-chipset tbd-ai-only" id="tbd_wordmode"><div class="tbd-chips-label">${escapeHtml(L.wordMode)}</div>
            <div class="tbd-chips">${WORD_MODES.map(v => `<button type="button" class="tbd-chip" data-chip="wordmode" data-v="${v}" aria-pressed="${m === v ? 'true' : 'false'}" title="${escapeHtml(L.wordModeTip[v])}">${escapeHtml(L.wordModes[v])}</button>`).join('')}</div>
            ${wordNoteHtml(form)}</div>`;
    }
    function wordNoteHtml(form) {
        const off = wordOff(form);
        return `<div class="tbd-note" id="tbd_word_note"${off ? '' : ' hidden'}>${off ? escapeHtml(T().wordOff[off]) : ''}</div>`;
    }
    function aiRootNoteHtml(form) {
        const off = aiRootsOff(form);
        return `<div class="tbd-note" id="tbd_airoot_note"${off ? '' : ' hidden'}>${off ? escapeHtml(T().aiRootOff[off]) : ''}</div>`;
    }
    // After a change that can switch the roots off or on: the fold line and the note.
    function refreshAiRoots(form) {
        $('#tbd_more_fold').replaceWith(moreFoldHtml(form));
        $('#tbd_airoot_note').replaceWith(aiRootNoteHtml(form));
        $('#tbd_word_note').replaceWith(wordNoteHtml(form));
        $('#tbd_mix_note').replaceWith(mixNoteHtml(form));
        $('#tbd_airootmix .tbd-chip[data-v=merge]').toggleClass('tbd-mix-off', mergeBlocked(form));
    }

    // Toggle buttons for what a person's name is made of, plus the kept family name.
    function personPartsHtml(form) {
        const L = T();
        const parts = Array.isArray(form.parts) ? form.parts : ['given'];
        const extras = Array.isArray(form.extras) ? form.extras : [];
        const chip = (group, v, label, on) =>
            `<button type="button" class="tbd-chip" data-chip="${group}" data-v="${v}" aria-pressed="${on ? 'true' : 'false'}">${escapeHtml(label)}</button>`;
        return `<div class="tbd-wide tbd-chipset tbd-not-roster" id="tbd_partset"${partsHidden(form) ? ' hidden' : ''}>
                <div class="tbd-chips-label">${escapeHtml(L.parts)}</div>
                <div class="tbd-chips">${NAME_PARTS.map(v => chip('part', v, L.pc[v], parts.includes(v))).join('')}</div>
                ${extrasFoldHtml(extras)}
                <div class="tbd-chips tbd-ai-only" id="tbd_extras_chips"${settings().extrasOpen ? '' : ' hidden'}>${NAME_EXTRAS.map(v => chip('extra', v, L.ex[v], extras.includes(v))).join('')}</div>
            </div>
            <label class="tbd-wide tbd-not-roster" id="tbd_fixed_wrap"${parts.includes('family') && !partsHidden(form) ? '' : ' hidden'}>${escapeHtml(L.fixedFamily)}<input id="tbd_fixed" class="text_pole" type="text" maxlength="40" placeholder="${escapeHtml(L.fixedFamilyPh)}" value="${escapeHtml(form.fixedFamily || '')}"></label>`;
    }

    // Less-used conditions fold away to one line; when folded, the ones that were changed still show.
    function moreFoldHtml(form) {
        const L = T();
        const open = !!settings().moreOpen;
        const on = [];
        if (form.sound && form.sound !== 'any') on.push(`${L.sound}: ${L.s[form.sound]}`);
        if (String(form.mustContain || '').trim()) on.push(`${L.mustContain}: ${String(form.mustContain).trim()}`);
        const like = notAi(form) ? [] : likeWords(form);
        if (like.length) on.push(`${L.like.replace(/\s*\(.*\)\s*$/, '')}: ${like.join(', ')}`);
        if (!notAi(form) && realMode(form) !== 'invented') on.push((form.target === 'place' ? L.realPlaceOpts : L.realOpts)[realMode(form)]);
        const wm = wordMode(form);
        const wordBit = wm !== 'avoid' ? `${L.wordMode}: ${L.wordModes[wm]}` : '';
        if (wordBit && !wordOff(form)) on.push(wordBit);
        const roots = aiRoots(form);
        const merged = roots.length > 1 && form.aiRootMix === 'merge';
        const blocked = merged && mergeBlocked(form);
        const rootsBit = roots.length ? `${L.rootsLabel}: ${roots.map(r => L.roots[r]).join(merged && !blocked ? ' + ' : ', ')}${merged ? ` (${blocked ? `${L.rootMix.merge} → ${L.rootMix.split}` : L.rootMix.merge})` : ''}` : '';
        // Roots another choice overrides show dimmed, so it's clear they're set but not used now.
        const offBit = rootsBit && aiRootsOff(form) ? `<span class="tbd-fold-off" title="${escapeHtml(L.aiRootOff[aiRootsOff(form)])}">${escapeHtml(rootsBit)}</span>` : '';
        if (rootsBit && !offBit) on.push(rootsBit);
        const wordOffBit = wordBit && wordOff(form) ? `<span class="tbd-fold-off" title="${escapeHtml(L.wordOff[wordOff(form)])}">${escapeHtml(wordBit)}</span>` : '';
        const text = [escapeHtml(on.join(' · ')), wordOffBit, offBit].filter(Boolean).join(' · ');
        const sum = !open && text ? `<span class="tbd-fold-sum">: ${text}</span>` : '';
        return `<button type="button" id="tbd_more_fold" class="tbd-fold tbd-wide" aria-expanded="${open ? 'true' : 'false'}"><i class="fa-solid fa-chevron-${open ? 'down' : 'right'}" aria-hidden="true"></i><span>${escapeHtml(L.more)}${sum}</span></button>`;
    }

    // Extras fold away to one line; when folded, the ones that are on still show.
    function extrasFoldHtml(extras) {
        const L = T();
        const open = !!settings().extrasOpen;
        const on = NAME_EXTRAS.filter(v => extras.includes(v)).map(v => L.ex[v]);
        const sum = !open && on.length ? `<span class="tbd-fold-sum">: ${escapeHtml(on.join(', '))}</span>` : '';
        return `<button type="button" id="tbd_extras_fold" class="tbd-fold tbd-ai-only" aria-expanded="${open ? 'true' : 'false'}"><i class="fa-solid fa-chevron-${open ? 'down' : 'right'}" aria-hidden="true"></i><span>${escapeHtml(L.extras)}${sum}</span></button>`;
    }

    // Each part of a full name: tap it to copy, 🔄 to swap just that part.
    // v0.2.101: on phones a result row shows swap, copy and ⭐; ⋯ opens refine and search too. Kept per result while it lives.
    const rowMoreOpen = new WeakSet();
    function piecesHtml(r) {
        if (!r.pieces || r.pieces.length < 2) return '';
        const L = T();
        return `<div class="tbd-pieces">${r.pieces.map((p, k) => {
            const label = L.pc[p.role] || L.ex[p.role] || L.tpc?.[p.role] || p.role;
            return `<span class="tbd-piece" data-k="${k}"><button class="tbd-piece-copy" title="${escapeHtml(`${label} — ${L.copyPiece}`)}"><i class="fa-regular fa-copy" aria-hidden="true"></i><span>${escapeHtml(p.text)}</span></button>${p.fixed ? ''
                : `<button class="tbd-piece-roll" title="${escapeHtml(L.rerollPiece)}" aria-label="${escapeHtml(`${label}: ${L.rerollPiece}`)}"${refining ? ' disabled' : ''}><i class="fa-solid fa-rotate-right"></i></button>`}</span>`;
        }).join('')}</div>`;
    }

    // The little marks after a name: variant, CACHE / AI polished, real, plain word, AI favorite, Lovecraft.
    function polishChanged(r) { return !!(r.polished && r.orig && r.orig !== r.name); }
    function tagsHtml(r, L = T()) {
        const tag = r.tag && L.r[r.tag] ? `<span class="tbd-tag">${escapeHtml(L.r[r.tag])}</span>` : '';
        if (r.roster) {
            // The user's own names get no word / AI-favorite marks; a varied one is the AI's and does.
            const rt = `<span class="tbd-tag tbd-word-tag" title="${escapeHtml(r.varied ? L.rosterVariedTip : L.rosterTip)}">${escapeHtml(r.varied ? L.rosterVariedTag : L.rosterTag)}</span>`;
            if (!r.varied) return tag + rt;
            const w = wordHits(r, r.form);
            const one = (on, tip, text) => (on ? `<span class="tbd-tag tbd-word-tag" title="${escapeHtml(tip)}">${escapeHtml(text)}</span>` : '');
            return tag + rt + (w.length ? one(true, L.wordTip, L.wordTag(w)) : '') + one(clicheHit(r), L.clicheTip, L.clicheTag);
        }
        const words = wordHits(r, r.form);
        const one = (on, tip, text) => (on ? `<span class="tbd-tag tbd-word-tag" title="${escapeHtml(tip)}">${escapeHtml(text)}</span>` : '');
        // v0.2.11: "AI polished" only when the spelling really changed; a name the AI left alone stays CACHE.
        const cacheTag = polishChanged(r) ? one(true, L.polishTip, L.polishTag)
            : one(r.cache, r.polished ? L.keptTip : L.cacheTip, L.cacheTag);
        // A word name shows its own meaning and language; the plain English word mark would say the same thing twice.
        const wordName = r.word && (r.word.meaning || r.word.lang) ? one(true, L.wordMeanTip, L.wordMeanTag(r.word.meaning, r.word.lang)) : '';
        return tag + cacheTag + one(!!r.kor?.rare, L.koRareTip, L.koRare) + one(!!r.kor?.famous, L.famousTip[r.kor?.famous] || '', L.famousTag[r.kor?.era] || '') + one(r.real, r.form?.target === 'place' ? L.realPlaceTip : L.realTip, L.realTag) + (wordName || (words.length ? one(true, L.wordTip, L.wordTag(words)) : ''))
            + one(clicheHit(r), L.clicheTip, L.clicheTag) + one(canonHit(r), L.canonTip, L.canonTag);
    }
    function nicksHtml(r, L = T()) {
        return `<div class="tbd-nicks"><span class="tbd-nicks-label">${escapeHtml(L.nicks)}:</span>${r.nicks.map((n, k) =>
            `${k ? '<span class="tbd-nick-dot" aria-hidden="true">·</span>' : ''}<button type="button" class="tbd-nick" data-n="${k}" title="${escapeHtml(L.nickCopy)}">${escapeHtml(n)}</button>`).join('')}</div>`;
    }
    // [Find names] [Found ⭐ 12] under the top.
    function tabsHtml(st = settings()) {
        const L = T();
        const tab = (id, label, on) => `<button type="button" class="tbd-tab" id="tbd_tab_${id}" data-tab="${id}" role="tab" aria-selected="${on}">${label}</button>`;
        return `<div class="tbd-tabs" role="tablist">${tab('form', escapeHtml(L.tabFind), view === 'form')}${tab('found', `${escapeHtml(L.tabFound)} <i class="fa-solid fa-star" aria-hidden="true"></i> <span class="tbd-tab-n">${st.found.length}</span>`, view === 'found')}${tab('roster', `${escapeHtml(L.tabRoster)} <i class="fa-solid fa-box-archive" aria-hidden="true"></i> <span class="tbd-tab-n">${st.rosters.length}</span>`, view === 'roster')}</div>`;
    }
    function foundHtml(st = settings()) {
        const L = T();
        const reading = !!st.showReading;
        const counts = { all: st.found.length };
        for (const e of st.found) counts[e.target] = (counts[e.target] || 0) + 1;
        if (foundFilter !== 'all' && !counts[foundFilter]) foundFilter = 'all';
        const chips = ['all', ...FOUND_TARGETS.filter(t => counts[t])].map(t =>
            chipHtml('foundf', t, `${t === 'all' ? L.foundAll : L.t[t]} ${counts[t] || 0}`, foundFilter === t)).join('');
        // Newest first.
        const list = st.found.map((e, i) => ({ e, i })).filter(x => foundFilter === 'all' || x.e.target === foundFilter).reverse();
        const rows = list.map(({ e, i }) => `<div class="tbd-row tbd-frow" data-f="${i}">
                <div class="tbd-row-main">
                    <div class="tbd-row-text">${titleHtml(e, L)}<div class="tbd-name">${escapeHtml(e.name)}${reading && e.read ? `<span class="tbd-read">${escapeHtml(e.read)}</span>` : ''}${tagsHtml(e, L)}</div>${koAltHtml(e, L)}${e.from ? `<div class="tbd-note">↳ ${escapeHtml(L.foundFrom)}: ${escapeHtml(e.from)}</div>` : ''}${st.nicknames && e.nicks?.length ? nicksHtml(e, L) : ''}${fragsHtml(e)}${e.note ? `<div class="tbd-note">${escapeHtml(e.note)}</div>` : ''}</div>
                    <button class="tbd-icon-btn tbd-fcopy" title="${escapeHtml(L.copy)}" aria-label="${escapeHtml(L.copy)}"><i class="fa-regular fa-copy"></i></button>
                    <button class="tbd-icon-btn tbd-fdel" title="${escapeHtml(L.foundRemove)}" aria-label="${escapeHtml(L.foundRemove)}"><i class="fa-solid fa-xmark"></i></button>
                </div></div>`).join('');
        return `<div class="tbd-found">
            ${st.found.length ? `<div class="tbd-chips tbd-found-filter">${chips}</div>` : ''}
            <div class="tbd-results">${rows || `<div class="tbd-empty">${escapeHtml(L.foundEmpty)}</div>`}</div>
            <div class="tbd-foot"><span class="tbd-status">${escapeHtml(L.foundHint)}</span>
                <button id="tbd_found_export" class="tbd-small-btn" title="${escapeHtml(L.foundExportTip)}"${st.found.length ? '' : ' disabled'}><i class="fa-solid fa-file-export"></i> ${escapeHtml(L.foundExport)}</button>
                <button id="tbd_found_import" class="tbd-small-btn" title="${escapeHtml(L.foundImportTip)}"><i class="fa-solid fa-file-import"></i> ${escapeHtml(L.foundImport)}</button>
                <input type="file" id="tbd_found_file" accept=".json,application/json" hidden></div>
        </div>`;
    }

    // ---------- Roster screens ----------
    // Lists to pick from (only the ones made for this target) and "As is" / "Vary (AI)".
    function rosterChipsHtml(form) {
        const L = T();
        const st = settings();
        const lists = st.rosters.filter(l => l.target === form.target);
        if (!lists.length) {
            return `<div class="tbd-wide tbd-chipset" id="tbd_rosters"><div class="tbd-chips-label">${escapeHtml(L.rosterLists)}</div>
                <div class="tbd-note">${escapeHtml(L.rosterNone)}</div>
                <div class="tbd-chips"><button type="button" class="tbd-small-btn" id="tbd_roster_open"><i class="fa-solid fa-plus" aria-hidden="true"></i> ${escapeHtml(L.rosterNew)}</button></div></div>`;
        }
        const ids = pickedRosterIds(form);
        const picked = lists.filter(l => ids.includes(l.id));
        const use = ROSTER_USES.includes(form.rosterUse) ? form.rosterUse : 'asis';
        let hint = '';
        if (form.target === 'person') {
            const has = k => picked.some(l => l.kind === k);
            if (has('given') && has('family')) hint = L.rosterJoinOn;
            else if (lists.some(l => l.kind !== 'full')) hint = L.rosterJoinHint;
        }
        return `<div class="tbd-wide tbd-chipset" id="tbd_rosters"><div class="tbd-chips-label">${escapeHtml(L.rosterLists)}</div>
            <div class="tbd-chips">${lists.map(l => chipHtml('roster', l.id, `${l.title} ${l.items.length}`, ids.includes(l.id))).join('')}</div>
            ${picked.length ? '' : `<div class="tbd-note">${escapeHtml(L.rosterNeed.pick)}</div>`}
            ${hint ? `<div class="tbd-note">${escapeHtml(hint)}</div>` : ''}
            <div class="tbd-chips-label">${escapeHtml(L.rosterUse)}</div>
            <div class="tbd-chips tbd-mix">${ROSTER_USES.map(u => chipHtml('rosteruse', u, L.rosterUses[u], use === u)).join('')}</div>
            ${use === 'vary' ? `<div class="tbd-note">${escapeHtml(L.rosterVaryNote)}</div>` : ''}</div>`;
    }
    let rosterEdit = null;      // null (the lists), 'new', or a list id being edited
    let rosterUndo = null;      // { list, at, picked } of the list deleted last, until the window closes
    function rosterHtml(st = settings()) {
        if (rosterEdit) return rosterEditHtml(st);
        const L = T();
        const kindText = l => (l.target === 'person' ? ` · ${L.rosterKinds[l.kind]}` : '');
        const cards = st.rosters.map(l => `<div class="tbd-rcard" data-id="${escapeHtml(l.id)}">
                <div class="tbd-rtext"><div class="tbd-rtitle">${escapeHtml(l.title)}</div><div class="tbd-rsub">${escapeHtml(`${L.t[l.target]}${kindText(l)} · ${l.items.length}`)}</div></div>
                <button type="button" class="tbd-small-btn tbd-rs-edit"><i class="fa-solid fa-pen" aria-hidden="true"></i> ${escapeHtml(L.rosterEdit)}</button>
                <button type="button" class="tbd-icon-btn tbd-rs-export" title="${escapeHtml(L.rosterExportOne)}" aria-label="${escapeHtml(L.rosterExportOne)}"><i class="fa-solid fa-file-export"></i></button>
            </div>`).join('');
        return `<div class="tbd-roster"><div class="tbd-rlist">
                <button type="button" id="tbd_rs_new" class="tbd-go menu_button"${st.rosters.length >= ROSTER_LISTS_MAX ? ' disabled' : ''}><i class="fa-solid fa-plus" aria-hidden="true"></i> ${escapeHtml(L.rosterNew)}</button>
                ${cards || `<div class="tbd-empty">${escapeHtml(L.rosterEmpty)}</div>`}
                <div class="tbd-note">${escapeHtml(L.rosterPrivacy)}</div>
            </div>
            <div class="tbd-foot"><span class="tbd-status">${escapeHtml(L.rosterTotal(st.rosters.length, rosterTotal(st), ROSTER_MAX))}</span>
                ${rosterUndo ? `<button type="button" id="tbd_rs_undo" class="tbd-small-btn"><i class="fa-solid fa-rotate-left"></i> ${escapeHtml(L.rosterUndo(rosterUndo.list.title))}</button>` : ''}
                <button type="button" id="tbd_rs_export" class="tbd-small-btn"${st.rosters.length ? '' : ' disabled'}><i class="fa-solid fa-file-export"></i> ${escapeHtml(L.rosterExport)}</button>
                <button type="button" id="tbd_rs_import" class="tbd-small-btn" title="${escapeHtml(L.rosterImportTip)}"><i class="fa-solid fa-file-import"></i> ${escapeHtml(L.rosterImport)}</button>
                <input type="file" id="tbd_rs_file" accept=".json,.txt,.csv,.tsv,application/json,text/plain,text/csv" hidden></div>
        </div>`;
    }
    function rosterCountText(text) {
        const p = parseRosterText(text);
        return T().rosterCount(p.items.length, p.dupes, p.bad);
    }
    function rosterEditHtml(st = settings()) {
        const L = T();
        const list = rosterEdit === 'new' ? null : st.rosters.find(l => l.id === rosterEdit);
        const form = st.form;
        const target = list ? list.target : (ROSTER_TARGETS.includes(form.target) ? form.target : 'person');
        const kind = list ? list.kind : 'full';
        const text = list ? rosterText(list) : '';
        const targets = Object.fromEntries(ROSTER_TARGETS.map(t => [t, L.t[t]]));
        return `<div class="tbd-roster"><div class="tbd-rlist tbd-redit">
            <label>${escapeHtml(L.rosterTitle)}<input id="tbd_rs_title" class="text_pole" type="text" maxlength="${ROSTER_TITLE_MAX}" placeholder="${escapeHtml(L.rosterUntitled(st.rosters.length + 1))}" value="${escapeHtml(list ? list.title : '')}"></label>
            <div class="tbd-rrow"><label>${escapeHtml(L.target)}${selectHtml('tbd_rs_target', targets, target)}</label>
                <label id="tbd_rs_kind_wrap"${target === 'person' ? '' : ' hidden'}>${escapeHtml(L.rosterKind)}${selectHtml('tbd_rs_kind', L.rosterKinds, kind)}</label></div>
            <div class="tbd-note">${escapeHtml(L.rosterHelp)}</div>
            <textarea id="tbd_rs_text" class="text_pole tbd-rs-text" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="${escapeHtml(L.rosterPh)}">${escapeHtml(text)}</textarea>
            <div class="tbd-note" id="tbd_rs_count">${escapeHtml(rosterCountText(text))}</div>
            <div class="tbd-rrow tbd-rbtns">
                ${list ? `<button type="button" id="tbd_rs_delete" class="tbd-small-btn"><i class="fa-solid fa-trash" aria-hidden="true"></i> ${escapeHtml(L.rosterDelete)}</button>` : ''}
                <button type="button" id="tbd_rs_cancel" class="tbd-small-btn">${escapeHtml(L.rosterCancel)}</button>
                <button type="button" id="tbd_rs_save" class="tbd-go menu_button">${escapeHtml(L.rosterSave)}</button>
            </div>
        </div></div>`;
    }
    // Save what's in the edit page. Returns false (and says why) when nothing was saved.
    function rosterSaveEdit(st = settings()) {
        const L = T();
        const list = rosterEdit === 'new' ? null : st.rosters.find(l => l.id === rosterEdit);
        const parsed = parseRosterText($('#tbd_rs_text').val());
        if (!parsed.items.length) { toastr.warning(L.rosterNoNames, 'TBD'); return false; }
        if (!list && st.rosters.length >= ROSTER_LISTS_MAX) { toastr.warning(L.rosterListsFull(ROSTER_LISTS_MAX), 'TBD'); return false; }
        const room = ROSTER_MAX - rosterTotal(st, list ? list.id : '');
        if (room <= 0) { toastr.warning(L.rosterFull(ROSTER_MAX), 'TBD'); return false; }
        const items = parsed.items.slice(0, room);
        if (items.length < parsed.items.length) toastr.warning(L.rosterCut(items.length, ROSTER_MAX), 'TBD');
        const target = ROSTER_TARGETS.includes($('#tbd_rs_target').val()) ? $('#tbd_rs_target').val() : 'person';
        const kind = target === 'person' && ROSTER_KINDS.includes($('#tbd_rs_kind').val()) ? $('#tbd_rs_kind').val() : 'full';
        const title = String($('#tbd_rs_title').val() || '').trim().slice(0, ROSTER_TITLE_MAX) || L.rosterUntitled(st.rosters.length + (list ? 0 : 1));
        if (list) Object.assign(list, { title, target, kind, items });
        else {
            const id = newRosterId();
            st.rosters.push({ id, title, target, kind, items });
            // A new list is ready to use right away.
            st.form.rosterIds = [...pickedRosterIds(st.form), id];
        }
        save();
        toastr.success(L.rosterSaved, 'TBD');
        return true;
    }
    function downloadText(text, fileName, type) {
        const blob = new Blob([text], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function resultsHtml() {
        const L = T();
        if (busy) return `<div class="tbd-log" id="tbd_log"></div>`;
        if (!results.length) return `<div class="tbd-empty">${escapeHtml(L.empty)}</div>`;
        const reading = !!settings().showReading;
        const showNicks = !!settings().nicknames;
        return results.map((r, i) => {
            const depth = r.depth || 0;
            const tags = tagsHtml(r, L);
            const star = isFound(r);
            const nicks = showNicks && r.nicks?.length ? nicksHtml(r, L) : '';

            const menu = menuFor === r ? `<div class="tbd-refine-menu">${REFINE_MODES.map(m =>
                `<button class="tbd-small-btn tbd-refine-pick" data-mode="${m}">${escapeHtml(L.r[m])}</button>`).join('')}</div>` : '';
            const working = refining && refining.src === r
                ? `<div class="tbd-refining tbd-log"><div>${refining.kind === 'reroll' ? escapeHtml(L.rerolling) : refining.kind === 'piece' ? escapeHtml(L.rerollingPiece) : `${escapeHtml(L.refining)} (${escapeHtml(L.r[refining.mode])})`}</div></div>
                   <div class="tbd-refine-menu"><button class="tbd-small-btn tbd-refine-cancel">${escapeHtml(L.refineCancel)}</button></div>` : '';
            return `<div class="tbd-row${depth ? ' tbd-variant' : ''}" data-i="${i}" style="--tbd-depth:${depth}">
                <div class="tbd-row-main">
                    <div class="tbd-row-text">${titleHtml(r, L)}<div class="tbd-name">${depth ? '<span class="tbd-branch">↳</span>' : ''}${escapeHtml(r.name)}${reading && r.read ? `<span class="tbd-read">${escapeHtml(r.read)}</span>` : ''}${tags}</div>${koAltHtml(r, L)}${nicks}${fragsHtml(r)}${r.note ? `<div class="tbd-note">${escapeHtml(r.note)}</div>` : ''}</div>
                    <span class="tbd-row-btns${rowMoreOpen.has(r) ? ' tbd-open' : ''}">
                    ${r.kor ? '' : `<button class="tbd-icon-btn tbd-refine${menuFor === r ? ' tbd-on' : ''}" title="${escapeHtml(L.refineBtn)}" aria-label="${escapeHtml(L.refineBtn)}"${refining ? ' disabled' : ''}><i class="fa-solid fa-wand-magic-sparkles"></i></button>`}
                    <button class="tbd-icon-btn tbd-reroll" title="${escapeHtml(L.rerollBtn)}" aria-label="${escapeHtml(L.rerollBtn)}"${refining ? ' disabled' : ''}><i class="fa-solid fa-rotate-right"></i></button>
                    <button class="tbd-icon-btn tbd-copy" title="${escapeHtml(L.copy)}" aria-label="${escapeHtml(L.copy)}"><i class="fa-regular fa-copy"></i></button>
                    <button class="tbd-icon-btn tbd-star${star ? ' tbd-on' : ''}" title="${escapeHtml(star ? L.starRemove : L.starAdd)}" aria-label="${escapeHtml(star ? L.starRemove : L.starAdd)}" aria-pressed="${star}"><i class="fa-solid fa-star"></i></button>
                    ${r.titleOnly ? '' : `<button class="tbd-icon-btn tbd-check-btn${r.check && !r.check.hidden && !r.check.quiet ? ' tbd-on' : ''}" title="${escapeHtml(L.checkBtn)}" aria-label="${escapeHtml(L.checkBtn)}"><i class="fa-solid fa-magnifying-glass"></i></button>`}
                    ${r.kor && r.titleOnly ? '' : `<button class="tbd-icon-btn tbd-more-btn" title="${escapeHtml(L.moreBtn)}" aria-label="${escapeHtml(L.moreBtn)}" aria-expanded="${rowMoreOpen.has(r)}"><i class="fa-solid fa-ellipsis"></i></button>`}
                    </span>
                </div>${checkHtml(r)}${piecesHtml(r)}${menu}${working}
            </div>`;
        }).join('');
    }

    // v0.2.9: every result as plain text, for pasting into a chat to check names in a language you don't read.
    // Always English (fragment meanings too), so it reads the same whatever the screen language.
    function reviewFormLine(form = {}) {
        const en = STRINGS.en;
        const bits = [];
        if (isRoster(form)) {
            bits.push(`Made with: Roster (${form.rosterUse === 'vary' ? 'vary with AI' : 'as is'})`);
            bits.push(`Target: ${form.target}`);
            const lists = rosterLists(form);
            if (lists.length) bits.push(`Lists: ${lists.map(l => `${l.title}${form.target === 'person' ? ` [${l.kind}]` : ''}`).join(', ')}`);
            if (form.length && form.length !== 'any') bits.push(`Length: ${form.length}`);
            if (form.sound && form.sound !== 'any') bits.push(`Sound: ${form.sound}`);
            if (String(form.mustContain || '').trim()) bits.push(`Must contain: ${String(form.mustContain).trim()}`);
            return bits.join(' · ');
        }
        const cache = isCache(form);
        bits.push(`Made with: ${en.methods[isPolish(form) ? 'polish' : cache ? 'cache' : 'ai'] || 'AI'}`);
        bits.push(`Target: ${form.target || 'person'}`);
        if (!cache) bits.push(`Vibe: ${form.vibe === 'custom' ? `custom "${String(form.customVibe || '').slice(0, 60)}"` : form.vibe || 'fantasy'}`);
        if (form.target === 'person') bits.push(`Gender: ${form.gender || 'any'}`);
        else if (form.kind && form.kind !== 'any') bits.push(`Kind: ${form.kind}`);
        if (cache) {
            const roots = cacheRoots(form);
            bits.push(`Roots: ${roots.map(r => en.roots[r]).join(', ')}${roots.length > 1 ? ` (${cacheMerge(form) ? 'Merge' : 'Split'})` : ''}`);
            if (form.target === 'person') bits.push(`Kind of name: ${cacheKinds(form).map(k => en.ck[k]).join(', ')}`);
            if (form.target === 'person' && nowSet(form)) for (const r of roots) if (NOW_ROOTS[r]) bits.push(`${en.roots[r]} names: Era: Today (${nowCountriesEn(form, r)}, common names)`);
            if (form.target === 'place' && roots.includes('chinese') && isWx(zhPlaceEra(form))) bits.push(`Chinese places: Era: ${en.zhEra[zhPlaceEra(form)]}`);
            if (form.target === 'place' && roots.includes('korean')) bits.push(`Korean places: ${koPlaceKinds(form).map(k => en.koPlaceKind[k]).join(', ')}, Era: ${en.koPlaceEra[koPlaceEra(form)]}`);
            if (form.target === 'person' && roots.includes('chinese') && isWx(zhEra(form))) bits.push(`Chinese names: Era: ${en.zhEra[zhEra(form)]}${zhTitleOn(form) ? ', titles' : zhTitleOnly(form) ? ', titles only' : ''}`);
            else if (form.target === 'person' && roots.includes('chinese') && (form.parts || []).includes('family')) bits.push(`Chinese names: family names: ${en.koFam[zhFamRatio(form)]}`);
            if (roots.includes('chinese') && zhScript(form) === 'trad') bits.push('Chinese characters: Traditional');
            if (form.target === 'person' && roots.includes('japanese') && (form.parts || []).includes('family')) bits.push(`Japanese names: family names: ${en.koFam[jpFamRatio(form)]}`);
            if (form.target === 'person' && roots.includes('korean')) bits.push(koEra(form) === 'sam' ? `Korean names: Era: ${en.koEra.sam}` : `Korean names: ${koEra(form) === 'joseon' ? `Era: ${en.koEra.joseon}` : koKinds(form).map(k => en.koKind[k]).join(', ')}${(form.parts || []).includes('family') ? ` · family names: ${en.koFam[koFamRatio(form)]}` : ''}`);
        } else {
            const roots = aiRoots(form);
            if (roots.length) bits.push(`Roots: ${roots.map(r => en.roots[r]).join(', ')}${roots.length > 1 ? ` (${form.aiRootMix === 'merge' ? (mergeBlocked(form) ? 'Merge → Split now' : 'Merge') : 'Split'})` : ''}${aiRootsOff(form) ? ' [not used now]' : ''}`);
            if (realMode(form) !== 'invented') bits.push(`${form.target === 'place' ? 'Real places' : 'Real names'}: ${realMode(form)}`);
            if (likeWords(form).length) bits.push(`Like: ${likeWords(form).join(', ')} (${form.likeMode === 'feel' ? 'feel' : 'sound'})`);
            if (wordMode(form) !== 'avoid') bits.push(`Word names: ${wordMode(form)}${wordOff(form) ? ' [not used now]' : ''}`);
        }
        if (form.target === 'person') bits.push(`Parts: ${(Array.isArray(form.parts) ? form.parts : ['given']).join(', ')}${form.fixedFamily ? ` (family kept: ${form.fixedFamily})` : ''}`);
        if (form.length && form.length !== 'any') bits.push(`Length: ${form.length}`);
        if (form.sound && form.sound !== 'any') bits.push(`Sound: ${form.sound}`);
        if (String(form.mustContain || '').trim()) bits.push(`Must contain: ${String(form.mustContain).trim()}`);
        return bits.join(' · ');
    }
    function reviewFrags(frags = [], r = null) {
        return frags.map(f => `${zhShown(r, f.t)}${f.rd && f.rd !== f.t ? ` ${f.rd}` : ''}${f.en ? ` (${f.en})` : ''}${f.r ? ` [${STRINGS.en.roots[f.r] || f.r}]` : ''}`).join(' + ');
    }
    function reviewText(list = results) {
        const en = STRINGS.en;
        const lines = [`TBD names for review (v${TBD_VERSION})`];
        let lastForm = '';
        list.forEach((r, i) => {
            const formLine = reviewFormLine(r.form || {});
            if (formLine !== lastForm) { lines.push('', `[${formLine}]`); lastForm = formLine; }
            const marks = [];
            if (r.tag) marks.push(`variant: ${r.tag}`);
            const own = r.roster && !r.varied;
            if (r.roster) marks.push(r.varied ? 'ROSTER, AI varied' : 'ROSTER');
            if (polishChanged(r)) marks.push('AI polished'); else if (r.polished) marks.push('ARCHIVE, AI read only'); else if (r.cache) marks.push('ARCHIVE');
            if (r.real) marks.push('real');
            if (r.kor?.rare) marks.push('rare family name');
            if (r.latNow) marks.push(`real name list: ${en.branch[nowBranchOf(r)] || 'Italy today'}`);
            if (r.kor?.famous) marks.push(`${en.famousTag[r.kor.era] || 'famous'} (${r.kor.famous})`);
            if (r.word) marks.push(`word: ${[r.word.meaning, r.word.lang].filter(Boolean).join(', ')}`);
            else if (!own && wordHits(r, r.form).length) marks.push(`plain word: ${wordHits(r, r.form).map(w => w.word).join(', ')}`);
            if (!own && clicheHit(r)) marks.push('AI favorite');
            if (!own && canonHit(r)) marks.push('Lovecraft');
            if (r.gender === 'm' || r.gender === 'f') marks.push(r.gender === 'm' ? 'male' : 'female');
            if (r.kind) marks.push(en.ck[r.kind] || r.kind);
            const indent = '  '.repeat(r.depth || 0);
            lines.push(`${indent}${i + 1}. ${r.titleOnly && r.title ? [zhShown(r, r.title.z), r.title.p, r.title.ko, r.title.en].join(' · ') : r.kor ? (r.kor.zh ? [zhShown(r, r.kor.hanja), r.kor.tone, r.kor.hangul, r.kor.dok && `Korean reading ${r.kor.dok}`] : r.kor.jp ? [r.kor.hanja, r.kor.kana, r.kor.roman, r.kor.hangul] : [r.kor.hangul, r.kor.hanja, r.kor.roman]).filter(Boolean).join(' · ') : r.name}${marks.length ? `  {${marks.join(', ')}}` : ''}`);
            const sub = `${indent}   `;
            if (r.title?.z && !r.titleOnly) lines.push(`${sub}title: ${[zhShown(r, r.title.z), r.title.p, r.title.ko, r.title.en].filter(Boolean).join(' · ')}`);
            if (r.from) lines.push(`${sub}from: ${typeof r.from === 'object' ? r.from.name : r.from}`);
            if (r.read) lines.push(`${sub}reading: ${r.read}`);
            if (r.note) lines.push(`${sub}note: ${r.note}`);
            if (r.roster) {
                if (r.lists?.length) lines.push(`${sub}from list: ${r.lists.join(' + ')}`);
                if (r.varied && r.orig) lines.push(`${sub}before: ${r.orig}`);
            }
            if (r.cache) {
                const rootText = Array.isArray(r.mix) && r.mix.length === 2 ? r.mix.map(x => en.roots[x]).join(' + ') : (en.roots[r.root] || '');
                if (r.pieces) {
                    for (const p of r.pieces) {
                        const fr = p.frags?.length ? `: ${reviewFrags(p.frags, r)}` : '';
                        lines.push(`${sub}${p.role} "${p.text}"${p.fixed ? ' (kept as is)' : ''}${fr}${p.branch ? ` · ${en.branch[p.branch] || p.branch}` : ''}${p.orig && p.orig !== p.text ? ` · was "${p.orig}"` : ''}`);
                    }
                } else if (r.frags?.length) lines.push(`${sub}fragments: ${reviewFrags(r.frags, r)}${r.branch ? ` · ${en.branch[r.branch] || r.branch}` : ''}`);
                if (rootText) lines.push(`${sub}roots: ${rootText}`);
                if (r.polished && r.orig && r.orig !== r.name) lines.push(`${sub}before polish: ${r.orig}`);
            } else if (r.pieces) {
                lines.push(`${sub}parts: ${r.pieces.map(p => `${p.role} "${p.text}"${p.real ? ' (real)' : ''}`).join(', ')}`);
            }
            if (r.nicks?.length) lines.push(`${sub}nicknames: ${r.nicks.join(', ')}`);
            if (r.seed) lines.push(`${sub}seed: ${r.seed}`);
        });
        return lines.join('\n');
    }

    function footerHtml() {
        const L = T();
        const again = results.length && !busy && !refining ? `<button id="tbd_again" class="tbd-small-btn"><i class="fa-solid fa-rotate"></i> ${escapeHtml(L.again)}</button>` : '';
        const review = results.length && !busy ? `<button id="tbd_review" class="tbd-small-btn" title="${escapeHtml(L.reviewTip)}"><i class="fa-solid fa-clipboard-list"></i> ${escapeHtml(L.reviewCopy)}</button>` : '';
        // When an answer couldn't be used, let the user see what actually came back.
        const hasRaw = status.kind === 'error' && typeof status.raw === 'string';
        const rawBtn = hasRaw ? `<button id="tbd_raw_btn" class="tbd-small-btn" aria-expanded="${rawOpen}">${escapeHtml(rawOpen ? L.hideRaw : L.showRaw)}</button>` : '';
        const rawBox = hasRaw && rawOpen ? `<pre class="tbd-raw">${escapeHtml(status.raw.trim() ? status.raw.slice(0, 20000) : L.rawEmpty)}</pre>` : '';
        const btns = review || again ? `<span class="tbd-foot-btns">${review}${again}</span>` : '';
        return `<span class="tbd-status tbd-status-${status.kind}">${escapeHtml(status.text)}</span>${rawBtn}${btns}${rawBox}`;
    }

    function panelClasses(st = settings()) {
        return `tbd-panel tbd-theme-${st.theme}${st.effects ? '' : ' tbd-fx-off'}`;
    }

    // v0.2.107: the window scrolls as one box, so a new page (⚙, Found, Roster) kept the old scroll and opened
    // half-way down. A new page now starts at the top, and the name page comes back to where it was.
    let shownView = null;
    let formScroll = 0;
    function render() {
        const $p = $('#tbd_panel');
        if (!$p.length) return;
        const from = shownView;
        if (from === 'form' && view !== 'form') formScroll = $p.scrollTop() || 0;
        drawView($p);
        shownView = view;
        if (from !== view) $p.scrollTop(view === 'form' ? formScroll : 0);
    }

    function drawView($p) {
        const st = settings();
        $p.attr('class', panelClasses(st));
        if (view === 'settings') {
            $p.html(`${headerHtml(st.theme)}<div class="tbd-psettings">${settingsFieldsHtml('p')}
                <button id="tbd_back" class="tbd-go"><i class="fa-solid fa-arrow-left"></i> ${escapeHtml(T().back)}</button></div>`);
            syncSettingFields();
            fillProfileSelects();
            return;
        }
        if (view === 'found') {
            $p.html(`${headerHtml(st.theme)}${tabsHtml(st)}${foundHtml(st)}`);
            return;
        }
        if (view === 'roster') {
            $p.html(`${headerHtml(st.theme)}${tabsHtml(st)}${rosterHtml(st)}`);
            return;
        }
        $p.html(`${headerHtml(st.theme)}${tabsHtml(st)}${formHtml(st.form)}
            <div class="tbd-results" id="tbd_results">${resultsHtml()}</div>
            <div class="tbd-foot" id="tbd_foot">${footerHtml()}</div>`);
        if (busy) runLoadingLog();
    }

    function renderResultsOnly() {
        $('#tbd_results').html(resultsHtml());
        $('#tbd_foot').html(footerHtml());
        $('#tbd_go').text(busy ? T().cancel : T().find);
        if (busy) runLoadingLog();
    }

    function runLoadingLog() {
        clearInterval(loadingTimer);
        const lines = (THEME_TEXT[settings().theme] || THEME_TEXT.st).loading;
        let i = 0;
        const step = () => {
            const $log = $('#tbd_log');
            if (!$log.length || !busy) { clearInterval(loadingTimer); return; }
            if (i < lines.length) $log.append(`<div>${escapeHtml(lines[i++])}</div>`);
            else clearInterval(loadingTimer);
        };
        step();
        loadingTimer = setInterval(step, 700);
    }

    function openPanel() {
        if (!$('#tbd_panel').length) $('body').append('<div id="tbd_panel" role="dialog" aria-modal="false"></div>');
        view = 'form';
        rosterEdit = null;
        rosterUndo = null;
        render();
        $('#tbd_panel').show();
    }
    function closePanel() { $('#tbd_panel').hide(); }

    function readForm() {
        const st = settings();
        if (!$('#tbd_target').length) return st.form; // the ⚙ page is showing
        const target = $('#tbd_target').val() || 'person';
        const kindVal = $('#tbd_kind').length ? $('#tbd_kind').val() : st.form.kind;
        st.form = {
            target,
            kind: normalizeKind(target, kindVal),
            kindText: String($('#tbd_kindtext').val() ?? st.form.kindText ?? '').slice(0, DETAIL_MAX),
            vibe: $('#tbd_vibe').val() || 'fantasy',
            customVibe: String($('#tbd_custom').val() || '').slice(0, 80),
            gender: $('#tbd_gender').val() || 'any',
            length: $('#tbd_length').val() || 'any',
            sound: $('#tbd_sound').val() || 'any',
            mustContain: String($('#tbd_must').val() || '').trim().slice(0, 20),
            likeText: String($('#tbd_like').val() || '').slice(0, LIKE_MAX),
            likeMode: $('#tbd_likemode').val() === 'feel' ? 'feel' : 'sound',
            realNames: REAL_MODES.includes($('#tbd_realnames').val()) ? $('#tbd_realnames').val() : (REAL_MODES.includes(st.form.realNames) ? st.form.realNames : 'invented'),
            placeReal: REAL_MODES.includes($('#tbd_placereal').val()) ? $('#tbd_placereal').val() : (REAL_MODES.includes(st.form.placeReal) ? st.form.placeReal : 'invented'),
            parts: Array.isArray(st.form.parts) ? st.form.parts : ['given'],
            extras: Array.isArray(st.form.extras) ? st.form.extras : [],
            fixedFamily: String($('#tbd_fixed').val() ?? st.form.fixedFamily ?? '').slice(0, 40),
            method: METHODS.includes(st.form.method) ? st.form.method : 'ai',
            roots: pickedRoots(st.form),
            ckinds: pickedKinds(st.form),
            koKinds: pickedKoKinds(st.form),
            koPlaceKinds: pickedKoPlaceKinds(st.form),
            koPlaceEra: koPlaceEra(st.form),
            koFamRatio: koFamRatio(st.form),
            zhFamRatio: zhFamRatio(st.form),
            jpFamRatio: jpFamRatio(st.form),
            zhEra: zhEra(st.form),
            zhPlaceEra: zhPlaceEra(st.form),
            zhTitle: ZH_TITLE_MODES.includes(st.form.zhTitle) ? st.form.zhTitle : 'off',
            zhScript: zhScript(st.form),
            koEra: koEra(st.form),
            rootEra: rootEraClean(st.form),
            latLands: pickedLatLands(st.form),
            ceLands: pickedLands(st.form, 'celtic'),
            scLands: pickedLands(st.form, 'norse'),
            slavLands: pickedLands(st.form, 'slavic'),
            aiRoots: (Array.isArray(st.form.aiRoots) ? st.form.aiRoots : []).filter(x => CACHE_ROOTS.includes(x)),
            rootMix: st.form.rootMix === 'merge' ? 'merge' : 'split',
            aiRootMix: st.form.aiRootMix === 'merge' ? 'merge' : 'split',
            wordMode: WORD_MODES.includes(st.form.wordMode) ? st.form.wordMode : 'avoid',
            rosterIds: pickedRosterIds(st.form),
            rosterUse: ROSTER_USES.includes(st.form.rosterUse) ? st.form.rosterUse : 'asis',
        };
        save();
        return st.form;
    }

    // ---------- actions ----------
    async function generate() {
        if (busy) { cancel(); return; }
        stopRefine();
        menuFor = null;
        const st = settings();
        const form = readForm();
        const lang = detectLang();
        const count = st.count;
        const avoid = avoidList(st, form);
        const need = cacheNeed(form);
        if (need) {
            status = { kind: 'error', text: T().needErr(T().needPick[need]) };
            rawOpen = false;
            renderResultsOnly();
            return;
        }
        const rneed = rosterNeed(form, st);
        if (rneed) {
            status = { kind: 'error', text: T().needErr(T().rosterNeed[rneed]) };
            rawOpen = false;
            renderResultsOnly();
            return;
        }
        if (isRoster(form)) { await rosterGenerate(form, count, st); return; }
        if (isPolish(form)) { await polishGenerate(form, count, avoid, st); return; }
        if (isCache(form)) { cacheGenerate(form, count, avoid, st); return; }
        const seeds = rollSeeds(count, form);
        const messages = buildMessages(form, seeds, { lang, avoid: promptAvoid(st, form), reading: !!st.showReading, nicks: nickOn(form, st) });

        busy = true;
        controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const myController = controller;
        status = { kind: 'busy', text: '' }; rawOpen = false;
        renderResultsOnly();
        try {
            const raw = await requestLLM(messages, { profileId: st.profileId, sendPreset: !!st.sendPreset, reasoning: st.reasoning, maxTokens: tokensFor(count, st, !!nameShape(form)), signal: myController?.signal });
            if (myController && myController.signal.aborted) return;
            if (controller !== myController) return;
            const parsed = applyShape(withSeeds(parseNames(raw), form, seeds), form);
            const kept = keepNames(parsed, avoid, form, st);
            const cut = answerCut(raw);
            if (!parsed.length) {
                status = { kind: 'error', text: failText(raw), raw };
            } else if (!kept.length) {
                status = { kind: 'error', text: T().err(T().allFiltered), raw };
            } else {
                const used = { ...form };
                results = kept.slice(0, count).map(k => ({ ...k, form: used }));
                rememberNames(results.flatMap(memoryNames), st); refreshHistory();
                save();
                status = cut ? { kind: 'error', text: T().foundCut(results.length) } : { kind: 'ok', text: T().found(results.length) };
                autoCheck(results);
            }
        } catch (e) {
            if (controller !== myController) return;
            if (myController?.signal.aborted || e?.name === 'AbortError') status = { kind: 'error', text: T().cancelled };
            else status = { kind: 'error', text: T().err(String(e?.message || e || 'unknown error').slice(0, 160)) };
        } finally {
            if (controller === myController) {
                busy = false;
                controller = null;
                renderResultsOnly();
            }
        }
    }

    // Roster: picked from the user's lists right here; "Vary (AI)" then asks once for all of them.
    async function rosterGenerate(form, count, st) {
        const made = rosterPick(form, count, splitList(st.banList), rosterLists(form, st));
        rawOpen = false;
        if (!made.length) { status = { kind: 'error', text: T().err(T().rosterEmptyErr) }; renderResultsOnly(); return; }
        const used = { ...form };
        if (form.rosterUse !== 'vary') {
            // Names from the user's own lists don't go into the past names (small lists would run dry).
            results = made.map(n => ({ ...n, form: used }));
            status = { kind: 'ok', text: T().foundRoster(results.length) };
            renderResultsOnly();
            autoCheck(results);
            return;
        }
        busy = true;
        controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const myController = controller;
        status = { kind: 'busy', text: '' };
        renderResultsOnly();
        let names = made, done = 0, raw;
        try {
            ({ names, done, raw } = await rosterVary(made, form, st, myController?.signal));
        } catch (e) {
            if (controller !== myController) return;
            if (myController?.signal.aborted || e?.name === 'AbortError') {
                status = { kind: 'error', text: T().cancelled };
                busy = false; controller = null; renderResultsOnly();
                return;
            }
        }
        if (controller !== myController) return;
        results = names.map(n => ({ ...n, form: used }));
        rememberNames(results.filter(n => n.varied).map(n => n.name), st); refreshHistory();
        save();
        const L = T();
        if (done === results.length) status = { kind: 'ok', text: L.found(results.length) };
        else if (!done) status = { kind: 'error', text: L.varyFail, ...(typeof raw === 'string' ? { raw } : {}) };
        else status = { kind: 'error', text: L.varySome(done, results.length), ...(typeof raw === 'string' ? { raw } : {}) };
        busy = false;
        controller = null;
        renderResultsOnly();
        autoCheck(results);
    }
    // 🔄 on a Roster name: another one from the same lists (changed by the AI again when it was).
    async function rosterReroll(src, st) {
        const L = T();
        const form = src.form || st.form;
        const avoid = [...splitList(st.banList), ...results.map(r => r.name), ...results.map(r => r.orig).filter(Boolean)];
        const [n] = rosterPick(form, 1, avoid, rosterLists(form, st));
        if (!n) { status = { kind: 'error', text: L.err(L.rosterEmptyErr) }; menuFor = null; renderResultsOnly(); return; }
        let fresh = n;
        if (form.rosterUse === 'vary') {
            const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const job = { src, ctl, kind: 'reroll' };
            refining = job;
            menuFor = null;
            status = { kind: 'busy', text: '' }; rawOpen = false;
            renderResultsOnly();
            let done = 0, raw;
            try {
                const r = await rosterVary([n], form, st, ctl?.signal);
                fresh = r.names[0]; done = r.done; raw = r.raw;
            } catch (e) {
                if (refining !== job) return;
                if (ctl?.signal.aborted || e?.name === 'AbortError') { status = { kind: 'error', text: L.cancelled }; refining = null; renderResultsOnly(); return; }
            }
            if (refining !== job) return;
            refining = null;
            status = done ? { kind: 'ok', text: L.rerolled } : { kind: 'error', text: L.varyFail, ...(typeof raw === 'string' ? { raw } : {}) };
        } else status = { kind: 'ok', text: L.rerolled };
        const at = results.indexOf(src);
        if (at !== -1) {
            const item = { ...fresh, form: src.form };
            const depth = src.depth || 0;
            let end = at + 1;
            while (end < results.length && (results[end].depth || 0) > depth) end++;
            results.splice(at, end - at, item);
            if (item.varied) { rememberNames([item.name], st); refreshHistory(); save(); }
            autoCheck([item]);
        }
        menuFor = null;
        renderResultsOnly();
    }

    // Cache names are made right here: no request, no waiting.
    function cacheGenerate(form, count, avoid, st) {
        const made = cacheNames(form, count, avoid);
        rawOpen = false;
        if (!made.length) {
            status = { kind: 'error', text: T().err(T().cacheEmpty) };
        } else {
            const used = { ...form };
            results = made.map(n => ({ ...n, form: used }));
            rememberNames(results.flatMap(memoryNames), st); refreshHistory();
            save();
            status = { kind: 'ok', text: T().foundCache(results.length) };
            autoCheck(results);
        }
        renderResultsOnly();
    }

    // Cache + AI: the cache makes them, one request polishes them all.
    async function polishGenerate(form, count, avoid, st) {
        const made = cacheNames(form, count, avoid);
        rawOpen = false;
        if (!made.length) { status = { kind: 'error', text: T().err(T().cacheEmpty) }; renderResultsOnly(); return; }
        busy = true;
        controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const myController = controller;
        status = { kind: 'busy', text: '' };
        renderResultsOnly();
        let names = made, done = 0, raw;
        try {
            ({ names, done, raw } = await polishNames(made, form, st, myController?.signal));
        } catch (e) {
            if (controller !== myController) return;
            if (myController?.signal.aborted || e?.name === 'AbortError') {
                status = { kind: 'error', text: T().cancelled };
                busy = false; controller = null; renderResultsOnly();
                return;
            }
        }
        if (controller !== myController) return;
        const used = { ...form };
        results = names.map(n => ({ ...n, form: used }));
        rememberNames(results.flatMap(memoryNames), st); refreshHistory();
        save();
        const L = T();
        if (done === results.length) status = { kind: 'ok', text: L.found(results.length) };
        else if (!done) status = { kind: 'error', text: L.polishFail, ...(typeof raw === 'string' ? { raw } : {}) };
        else status = { kind: 'error', text: L.polishSome(done, results.length), ...(typeof raw === 'string' ? { raw } : {}) };
        busy = false;
        controller = null;
        renderResultsOnly();
        autoCheck(results);
    }

    // One polished name (🔄 or one part swapped): a running job like the other single-name swaps.
    async function polishOne(src, item, st, kind) {
        const L = T();
        const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const job = { src, ctl, kind };
        refining = job;
        menuFor = null;
        status = { kind: 'busy', text: '' }; rawOpen = false;
        renderResultsOnly();
        let out = { ...item }, done = 0, raw;
        delete out.polishOnly;
        try {
            const r = await polishNames([item], src.form || st.form, st, ctl?.signal);
            out = r.names[0]; done = r.done; raw = r.raw;
            delete out.polishOnly;
        } catch (e) {
            if (refining !== job) return null;
            if (ctl?.signal.aborted || e?.name === 'AbortError') { status = { kind: 'error', text: L.cancelled }; refining = null; renderResultsOnly(); return null; }
        }
        if (refining !== job) return null;
        refining = null;
        if (!done) {
            // Keep the new cache name, but say the polish didn't happen (and keep "was" honest).
            if (kind === 'piece' && src.polished) { out.polished = true; out.orig = out.pieces ? out.pieces.map(p => p.orig || p.text).join(' ') : out.name; }
            status = { kind: 'error', text: L.polishFail, ...(typeof raw === 'string' ? { raw } : {}) };
        } else status = { kind: 'ok', text: kind === 'piece' ? L.pieceRerolled : L.rerolled };
        return out;
    }
    async function polishReroll(src, st) {
        const form = src.form || st.form;
        const avoid = [...new Set([...avoidList(st, form), ...results.flatMap(memoryNames)])];
        const [n] = cacheNames(rerollForm(src, form), 1, avoid);
        if (!n) { status = { kind: 'error', text: T().err(T().cacheEmpty) }; renderResultsOnly(); return; }
        const fresh0 = await polishOne(src, n, st, 'reroll');
        const at = results.indexOf(src);
        if (!fresh0 || at === -1) { renderResultsOnly(); return; }
        const fresh = { ...fresh0, form: src.form };
        const depth = src.depth || 0;
        let end = at + 1;
        while (end < results.length && (results[end].depth || 0) > depth) end++;
        results.splice(at, end - at, fresh);
        rememberNames(memoryNames(fresh), st); refreshHistory();
        save();
        renderResultsOnly();
        autoCheck([fresh]);
    }
    async function polishRerollPiece(src, k, st) {
        const form = src.form || st.form;
        const avoid = [...new Set([...avoidList(st, form), ...results.flatMap(memoryNames)])];
        const old = src.pieces[k];
        const next = cachePiece(src, k, form, avoid);
        if (!next) { status = { kind: 'error', text: T().err(T().cacheEmpty) }; renderResultsOnly(); return; }
        delete next.orig;
        const pieces = src.pieces.map((p, j) => (j === k ? next : p));
        const item = { ...src, pieces, name: pieces.map(p => p.text).join(' '), polishOnly: [next.role] };
        const out = await polishOne(src, item, st, 'piece');
        if (!out || !results.includes(src) || src.pieces[k] !== old) { renderResultsOnly(); return; }
        src.pieces = out.pieces;
        src.name = out.name;
        if (out.orig) src.orig = out.orig;
        if (out.read) src.read = out.read;
        if (out.note) src.note = out.note;
        delete src.check;
        rememberNames([src.pieces[k].text], st); refreshHistory();
        save();
        renderResultsOnly();
        autoCheck([src]);
    }

    // ---------- reshape one name ----------
    function stopRefine() {
        if (!refining) return;
        refining.ctl?.abort();
        refining = null;
    }

    async function refine(src, mode) {
        if (busy || refining || !results.includes(src) || !REFINE_DESC[mode]) return;
        const st = settings();
        const L = T();
        // A Cache name goes to the AI as one whole name, with its roots in place of a vibe.
        const form = aiForm(src.form || st.form, src);
        const base = src.cache || src.roster ? { ...src, pieces: undefined } : src;
        const avoid = [...new Set([...avoidList(st, form), ...results.flatMap(memoryNames)])];
        const messages = buildRefineMessages(base, mode, form, { lang: detectLang(), avoid: promptAvoid(st, form, results.flatMap(memoryNames)), reading: !!st.showReading, nicks: nickOn(form, st) });
        const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const job = { src, mode, ctl, kind: 'refine' };
        refining = job;
        menuFor = null;
        status = { kind: 'busy', text: '' }; rawOpen = false;
        renderResultsOnly();
        try {
            const raw = await requestLLM(messages, { profileId: st.profileId, sendPreset: !!st.sendPreset, reasoning: st.reasoning, maxTokens: tokensFor(3, st, !!base.pieces), signal: ctl?.signal });
            if (refining !== job) return;
            const parsed = base.pieces ? applyShape(parseNames(raw), form) : parseNames(raw);
            const kept = keepNames(parsed, avoid, form, st).slice(0, 3);
            const at = results.indexOf(src);
            if (!parsed.length) status = { kind: 'error', text: failText(raw, L), raw };
            else if (!kept.length) status = { kind: 'error', text: L.err(L.allFiltered), raw };
            else if (at !== -1) {
                // Put the variants under their source, after any variants it already has.
                const depth = src.depth || 0;
                let j = at + 1;
                while (j < results.length && (results[j].depth || 0) > depth) j++;
                results.splice(j, 0, ...kept.map(k => ({ ...k, depth: Math.min(depth + 1, 3), tag: mode, from: src, form: src.form })));
                rememberNames(kept.flatMap(memoryNames), st); refreshHistory();
                save();
                status = { kind: 'ok', text: L.variants(kept.length) };
                autoCheck(results.filter(x => x.from === src && !x.check));
            }
        } catch (e) {
            if (refining !== job) return;
            if (ctl?.signal.aborted || e?.name === 'AbortError') status = { kind: 'error', text: L.cancelled };
            else status = { kind: 'error', text: L.err(String(e?.message || e || 'unknown error').slice(0, 160)) };
        } finally {
            if (refining === job) {
                refining = null;
                renderResultsOnly();
            }
        }
    }

    // Swap one name for a new one made the same way. A variant is remade from its source
    // in the same direction; a first-round name is remade with the search it came from.
    async function reroll(src) {
        if (busy || refining || !results.includes(src)) return;
        const st = settings();
        const L = T();
        const lang = detectLang();
        const isVariant = (src.depth || 0) > 0 && src.from && REFINE_DESC[src.tag];
        // A first-round Cache name is remade from the cache, right away and for free.
        if (!isVariant && src.roster) { rosterReroll(src, st); return; }
        if (!isVariant && src.cache && !src.kor && isPolish(src.form || st.form)) { polishReroll(src, st); return; }
        if (!isVariant && src.cache) { cacheReroll(src, st); return; }
        const from = isVariant && src.from.cache ? { ...src.from, pieces: undefined } : src.from;
        const form = aiForm(src.form || st.form, isVariant ? src.from : src);
        const avoid = [...new Set([...avoidList(st, form), ...results.flatMap(memoryNames)])];
        const nicks = nickOn(form, st);
        const askAvoid = promptAvoid(st, form, results.flatMap(memoryNames));
        const seeds1 = isVariant ? [] : rollSeeds(1, form);
        const messages = isVariant
            ? buildRefineMessages(from, src.tag, form, { lang, avoid: askAvoid, count: 1, reading: !!st.showReading, nicks })
            : buildMessages(form, seeds1, { lang, avoid: askAvoid, reading: !!st.showReading, nicks });
        const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const job = { src, ctl, kind: 'reroll' };
        refining = job;
        menuFor = null;
        status = { kind: 'busy', text: '' }; rawOpen = false;
        renderResultsOnly();
        try {
            const raw = await requestLLM(messages, { profileId: st.profileId, sendPreset: !!st.sendPreset, reasoning: st.reasoning, maxTokens: tokensFor(1, st, !!nameShape(form)), signal: ctl?.signal });
            if (refining !== job) return;
            const parsed = isVariant && !from.pieces ? parseNames(raw) : applyShape(withSeeds(parseNames(raw), form, seeds1), form);
            const kept = keepNames(parsed, avoid, form, st);
            const at = results.indexOf(src);
            if (!parsed.length) status = { kind: 'error', text: failText(raw, L), raw };
            else if (!kept.length) status = { kind: 'error', text: L.err(L.allFiltered), raw };
            else if (at !== -1) {
                const fresh = { ...src, name: kept[0].name, note: kept[0].note, read: kept[0].read, pieces: kept[0].pieces, real: kept[0].real, nicks: kept[0].nicks, seed: kept[0].seed, word: kept[0].word };
                for (const k of ['pieces', 'real', 'nicks', 'seed', 'word']) if (!fresh[k]) delete fresh[k];
                delete fresh.check; // the old name's check is not about this one
                // Variants hanging under the old name no longer fit, so they go with it.
                const depth = src.depth || 0;
                let end = at + 1;
                while (end < results.length && (results[end].depth || 0) > depth) end++;
                results.splice(at, end - at, fresh);
                rememberNames(memoryNames(fresh), st); refreshHistory();
                save();
                status = { kind: 'ok', text: L.rerolled };
                autoCheck([fresh]);
            }
        } catch (e) {
            if (refining !== job) return;
            if (ctl?.signal.aborted || e?.name === 'AbortError') status = { kind: 'error', text: L.cancelled };
            else status = { kind: 'error', text: L.err(String(e?.message || e || 'unknown error').slice(0, 160)) };
        } finally {
            if (refining === job) {
                refining = null;
                renderResultsOnly();
            }
        }
    }

    function cacheReroll(src, st) {
        const form = src.form || st.form;
        const avoid = [...new Set([...avoidList(st, form), ...results.flatMap(memoryNames)])];
        const one = rerollForm(src, form);
        const [n] = cacheNames(one, 1, avoid);
        const at = results.indexOf(src);
        if (!n) status = { kind: 'error', text: T().err(T().cacheEmpty) };
        else if (at !== -1) {
            const fresh = { ...n, form: src.form };
            const depth = src.depth || 0;
            let end = at + 1;
            while (end < results.length && (results[end].depth || 0) > depth) end++;
            results.splice(at, end - at, fresh);
            rememberNames(memoryNames(fresh), st); refreshHistory();
            save();
            status = { kind: 'ok', text: T().rerolled };
            autoCheck([fresh]);
        }
        menuFor = null;
        renderResultsOnly();
    }
    function cacheRerollPiece(src, k, st) {
        const form = src.form || st.form;
        const avoid = [...new Set([...avoidList(st, form), ...results.flatMap(memoryNames)])];
        const next = cachePiece(src, k, form, avoid);
        if (!next) status = { kind: 'error', text: T().err(T().cacheEmpty) };
        else {
            const kor = next._kor, kname = next._name, title = next._title;
            delete next._kor; delete next._name; delete next._title;
            src.pieces = src.pieces.map((p, j) => (j === k ? next : p));
            if (title) src.title = title;
            if (kor) { src.kor = kor; src.name = kname; } else src.name = src.pieces.map(p => p.text).join(' ');
            if (src.polished) src.orig = src.pieces.map(p => p.orig || p.text).join(' ');
            delete src.check;
            if (NAME_ROLES.includes(next.role)) { rememberNames([next.text], st); refreshHistory(); }
            save();
            status = { kind: 'ok', text: T().pieceRerolled };
            autoCheck([src]);
        }
        menuFor = null;
        renderResultsOnly();
    }

    // Swap one part of a full name (keep "Holloway", swap "Mira").
    async function rerollPiece(src, k) {
        if (busy || refining || !results.includes(src)) return;
        const piece = src.pieces?.[k];
        if (!piece || piece.fixed) return;
        if (src.cache && !src.kor && isPolish(src.form || settings().form) && POLISH_ROLES.includes(piece.role)) { polishRerollPiece(src, k, settings()); return; }
        if (src.cache) { cacheRerollPiece(src, k, settings()); return; }
        const st = settings();
        const L = T();
        const form = src.form || st.form;
        const avoid = [...new Set([...avoidList(st, form), ...results.flatMap(memoryNames)])];
        const reading = !!st.showReading;
        const nicks = nickOn(form, st);
        const messages = buildPieceMessages(src, piece.role, form, { lang: detectLang(), avoid: promptAvoid(st, form, results.flatMap(memoryNames)), reading, nicks });
        const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const job = { src, ctl, kind: 'piece' };
        refining = job;
        menuFor = null;
        status = { kind: 'busy', text: '' }; rawOpen = false;
        renderResultsOnly();
        try {
            const raw = await requestLLM(messages, { profileId: st.profileId, sendPreset: !!st.sendPreset, reasoning: st.reasoning, maxTokens: tokensFor(1, st), signal: ctl?.signal });
            if (refining !== job) return;
            const parsed = parseNames(raw);
            const text = cleanPiece(parsed[0]?.name);
            const banned = new Set(avoid.map(a => a.toLowerCase()));
            // Only a real-names mode lets a part the AI called real through the word filter.
            const realOk = !!parsed[0]?.real && realMode(form) !== 'invented' && REAL_ROLES.includes(piece.role);
            if (!text) status = { kind: 'error', text: failText(raw, L), raw };
            else if (text.toLowerCase() === piece.text.toLowerCase() || (NAME_ROLES.includes(piece.role) && banned.has(text.toLowerCase()))
                || likeWords(form).some(w => w.toLowerCase() === text.toLowerCase())
                || (st.wordNames === 'filter' && !realOk && WORD_CHECK_ROLES.includes(piece.role) && WORD_NAMES.has(text.toLowerCase()))) {
                status = { kind: 'error', text: L.err(L.allFiltered) };
            } else if (results.includes(src) && src.pieces[k] === piece) {
                src.pieces = src.pieces.map((p, j) => {
                    if (j !== k) return p;
                    const next = { ...p, text };
                    delete next.real;
                    if (realOk) next.real = true;
                    return next;
                });
                if (src.pieces.some(p => p.real)) src.real = true; else delete src.real;
                // A new given name needs its own nicknames; the old ones would be for someone else.
                if (piece.role === 'given') {
                    const fresh = nicks ? cleanNicks(parsed[0].nicks, text) : [];
                    if (fresh.length) src.nicks = fresh; else delete src.nicks;
                }
                src.name = joinPieces(src.pieces);
                delete src.check;
                delete src.seed; // the seed was for the old whole name
                if (piece.role === 'given') delete src.word; // the word was the old given name
                src.read = reading ? String(parsed[0].read || '').slice(0, 80) : '';
                if (NAME_ROLES.includes(piece.role)) { rememberNames([text], st); refreshHistory(); }
                save();
                status = { kind: 'ok', text: L.pieceRerolled };
                autoCheck([src]);
            }
        } catch (e) {
            if (refining !== job) return;
            if (ctl?.signal.aborted || e?.name === 'AbortError') status = { kind: 'error', text: L.cancelled };
            else status = { kind: 'error', text: L.err(String(e?.message || e || 'unknown error').slice(0, 160)) };
        } finally {
            if (refining === job) {
                refining = null;
                renderResultsOnly();
            }
        }
    }

    function cancel() {
        if (!busy) return;
        controller?.abort();
        controller = null;
        busy = false;
        status = { kind: 'error', text: T().cancelled };
        renderResultsOnly();
    }

    async function copyText(text) {
        try {
            if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true; }
        } catch { /* try the old way */ }
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            ta.remove();
            return ok;
        } catch { return false; }
    }

    // ---------- settings (left drawer and the ⚙ page share the same fields) ----------
    // Past names, newest first, each with its own forget button. Index points into st.history.
    function historyHtml(st, L) {
        if (!st.history.length) return `<div class="tbd-hist-empty">${escapeHtml(L.sHistoryEmpty)}</div>`;
        const items = [];
        for (let i = st.history.length - 1; i >= 0; i--) {
            items.push(`<span class="tbd-hist-item" data-i="${i}"><span class="tbd-hist-name">${escapeHtml(st.history[i])}</span>`
                + `<button type="button" class="tbd-hist-del" title="${escapeHtml(L.sHistoryRemove)}" aria-label="${escapeHtml(`${st.history[i]}: ${L.sHistoryRemove}`)}">×</button></span>`);
        }
        return items.join('');
    }

    // Update the count, and the list where it's open. Closed lists are filled when opened.
    function refreshHistory() {
        const st = settings();
        const L = T();
        $('.tbd-hist').each(function () {
            $(this).children('summary').text(L.sHistoryShow.replace('{n}', String(st.history.length)));
            const $list = $(this).children('.tbd-hist-list');
            if (this.open) $list.html(historyHtml(st, L));
            else $list.empty();
        });
    }

    function settingsFieldsHtml(prefix) {
        const L = T();
        const st = settings();
        const inPanel = prefix === 'p';
        const id = k => `tbd_${prefix}_${k}`;
        const sel = (k, inner) => {
            const el = `<select id="${id(k)}" class="text_pole" data-tbd-set="${k}">${inner}</select>`;
            return inPanel ? `<span class="tbd-select">${el}</span>` : el;
        };
        const langOpts = `<option value="auto">${escapeHtml(L.sLangAuto)}</option><option value="en">English</option><option value="ko">한국어</option>`;
        return `<label for="${id('lang')}">${escapeHtml(L.sLang)}</label>${sel('lang', langOpts)}
            <label for="${id('profile')}">${escapeHtml(L.sProfile)}</label>${sel('profile', '')}
            <label for="${id('count')}">${escapeHtml(L.sCount)}</label>
            <input id="${id('count')}" class="text_pole" type="number" min="1" max="30" step="1" data-tbd-set="count">
            <label for="${id('tokens')}">${escapeHtml(L.sTokens)}</label>
            <input id="${id('tokens')}" class="text_pole" type="number" min="200" max="${MAX_TOKENS_CAP}" step="100" data-tbd-set="tokens">
            <small>${escapeHtml(L.sTokensHint)}</small>
            <label for="${id('theme')}">${escapeHtml(L.sTheme)}</label>${sel('theme', optionList(L.th, st.theme))}
            <label class="checkbox_label"><input id="${id('fx')}" type="checkbox" data-tbd-set="fx"><span>${escapeHtml(L.sEffects)}</span></label>
            <label class="checkbox_label"><input id="${id('reading')}" type="checkbox" data-tbd-set="reading"><span>${escapeHtml(L.sReading)}</span></label>
            <label class="checkbox_label"><input id="${id('nicks')}" type="checkbox" data-tbd-set="nicks"><span>${escapeHtml(L.sNicks)}</span></label>
            <small>${escapeHtml(L.sNicksHint)}</small>
            <label class="checkbox_label"><input id="${id('check')}" type="checkbox" data-tbd-set="check"><span>${escapeHtml(L.sCheck)}</span></label>
            <small>${escapeHtml(L.sCheckHint)}</small>
            <label for="${id('words')}">${escapeHtml(L.sWords)}</label>${sel('words', optionList(L.sWordOpts, st.wordNames))}
            <label for="${id('think')}">${escapeHtml(L.sThink)}</label>${sel('think', optionList(L.sThinkOpts, st.reasoning))}
            <small>${escapeHtml(L.sThinkHint)}</small>
            <label class="checkbox_label"><input id="${id('preset')}" type="checkbox" data-tbd-set="preset"><span>${escapeHtml(L.sPreset)}</span></label>
            <small>${escapeHtml(L.sPresetHint)}</small>
            <label class="checkbox_label"><input id="${id('hist')}" type="checkbox" data-tbd-set="hist"><span>${escapeHtml(L.sHistory)}</span></label>
            <details class="tbd-hist"><summary>${escapeHtml(L.sHistoryShow.replace('{n}', String(st.history.length)))}</summary><div class="tbd-hist-list"></div></details>
            <div><button type="button" class="${inPanel ? 'tbd-small-btn' : 'menu_button'} tbd-hist-clear">${escapeHtml(L.sHistoryClear)}</button></div>
            <label for="${id('ban')}">${escapeHtml(L.sBan)}</label>
            <textarea id="${id('ban')}" class="text_pole" rows="3" data-tbd-set="ban"></textarea>
            <small>${escapeHtml(L.sBanHint)}</small>
            <div class="tbd-ver">TBD v${TBD_VERSION}</div>`;
    }

    // v0.2.41: shown at the bottom of the settings and on the review text. Keep it the same as manifest.json (a test checks).
    const TBD_VERSION = '0.2.122';
    function settingsHtml() {
        return `<div id="tbd_settings" class="tbd-settings">
            <div class="inline-drawer">
                <div class="inline-drawer-toggle inline-drawer-header">
                    <b>${escapeHtml(T().sTitle)}</b>
                    <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
                </div>
                <div class="inline-drawer-content">${settingsFieldsHtml('s')}</div>
            </div>
        </div>`;
    }

    // Put the saved values into every copy of the fields (drawer and ⚙ page), except the one being typed in.
    function syncSettingFields(except = null) {
        const st = settings();
        const values = {
            lang: st.language, profile: st.profileId, words: st.wordNames, think: st.reasoning, count: st.count, tokens: st.maxTokens, theme: st.theme, ban: st.banList,
        };
        const checks = { fx: !!st.effects, reading: !!st.showReading, nicks: !!st.nicknames, check: !!st.autoCheck, hist: !!st.rememberHistory, preset: !!st.sendPreset };
        $('[data-tbd-set]').each(function () {
            if (this === except) return;
            const key = this.getAttribute('data-tbd-set');
            if (key in checks) $(this).prop('checked', checks[key]);
            else if (key !== 'profile' && key in values) $(this).val(values[key]);
        });
        refreshHistory();
    }

    function fillProfileSelects() {
        const st = settings();
        const L = T();
        const profiles = getProfiles();
        $('[data-tbd-set="profile"]').each(function () {
            const $sel = $(this);
            $sel.empty();
            $sel.append(`<option value="">${escapeHtml(L.sProfileCurrent)}</option>`);
            for (const p of profiles) $sel.append(`<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`);
            // Keep the saved choice even if the list is empty right now.
            if (st.profileId && !profiles.some(p => p.id === st.profileId)) {
                $sel.append(`<option value="${escapeHtml(st.profileId)}">${escapeHtml(L.sProfileMissing)}</option>`);
            }
            $sel.val(st.profileId);
        });
    }

    function rebuildDrawer() {
        $('#tbd_settings').remove();
        settingsSlot().append(settingsHtml());
        syncSettingFields();
        fillProfileSelects();
    }

    function applySetting(el, type) {
        const st = settings();
        const key = el.getAttribute('data-tbd-set');
        // Text box saves while typing; everything else on change (selects fire both events).
        if ((type === 'input') !== (key === 'ban')) return;
        const $el = $(el);
        switch (key) {
            case 'lang':
                st.language = $el.val();
                save();
                rebuildDrawer();
                $('#tbd_menu_label').text(T().menu);
                render();
                return;
            case 'profile': st.profileId = String($el.val() || ''); break;
            case 'count': st.count = clampInt($el.val(), 1, 30, 5); $el.val(st.count); break;
            case 'tokens': st.maxTokens = clampInt($el.val(), 200, MAX_TOKENS_CAP, DEFAULTS.maxTokens); $el.val(st.maxTokens); break;
            case 'theme': st.theme = THEMES.includes($el.val()) ? $el.val() : 'st'; save(); render(); syncSettingFields(); return;
            case 'fx': st.effects = !!$el.prop('checked'); save(); render(); syncSettingFields(); return;
            case 'reading': st.showReading = !!$el.prop('checked'); save(); render(); syncSettingFields(); return;
            case 'nicks': st.nicknames = !!$el.prop('checked'); save(); renderResultsOnly(); syncSettingFields(); return;
            case 'words': st.wordNames = $el.val() === 'filter' ? 'filter' : 'mark'; save(); renderResultsOnly(); syncSettingFields(); return;
            case 'check': st.autoCheck = !!$el.prop('checked'); break;
            case 'hist': st.rememberHistory = !!$el.prop('checked'); break;
            case 'preset': st.sendPreset = !!$el.prop('checked'); break;
            case 'think': st.reasoning = REASONING_LEVELS.includes($el.val()) ? $el.val() : 'default'; break;
            case 'ban': st.banList = String($el.val() || ''); break;
            default: return;
        }
        save();
        if (key === 'profile') fillProfileSelects();
        syncSettingFields(el);
    }

    // ---------- start ----------
    // The settings drawer goes in the LEFT column, in a spot taken as soon as this file loads,
    // so it sits where manifest.json's loading_order puts it (and stays there when rebuilt).
    function settingsColumn() {
        return $('#extensions_settings').length ? $('#extensions_settings') : $('#extensions_settings2');
    }
    let slot = null;
    function settingsSlot() {
        if (!slot || !slot.closest('body').length) {
            slot = $('#tbd_settings_slot');
            if (!slot.length) slot = $('<div id="tbd_settings_slot"></div>').appendTo(settingsColumn());
        }
        return slot;
    }

    function addMenuItem() {
        if ($('#tbd_menu').length) return true;
        const $menu = $('#extensionsMenu');
        if (!$menu.length) return false;
        $menu.append(`<div id="tbd_menu" class="list-group-item flex-container flexGap5">
            <div class="fa-solid fa-signature extensionsMenuExtensionButton"></div><span id="tbd_menu_label">${escapeHtml(T().menu)}</span></div>`);
        return true;
    }

    function init() {
        settings();
        settingsSlot().append(settingsHtml());
        syncSettingFields();
        fillProfileSelects();

        if (!addMenuItem()) {
            // The wand menu can appear a little later on slow loads.
            let tries = 0;
            const timer = setInterval(() => { if (addMenuItem() || ++tries > 20) clearInterval(timer); }, 500);
        }

        const $doc = $(document);
        $doc.on('click', '#tbd_menu', () => openPanel());
        $doc.on('click', '#tbd_close', closePanel);
        $doc.on('click', '#tbd_gear', () => { readForm(); view = view === 'settings' ? 'form' : 'settings'; render(); });
        $doc.on('click', '#tbd_back', () => { view = 'form'; render(); });
        $doc.on('change input', '[data-tbd-set]', function (e) { applySetting(this, e.type); });
        $doc.on('focusin', '[data-tbd-set="profile"]', function () { if (!this.options || this.options.length <= 1) fillProfileSelects(); });
        $doc.on('click', '.tbd-hist-clear', () => { settings().history = []; save(); refreshHistory(); toastr.info(T().sHistoryCleared, 'TBD'); });
        // <details> toggle doesn't bubble, so listen in the capture phase.
        document.addEventListener('toggle', e => { if (e.target?.classList?.contains('tbd-hist')) refreshHistory(); }, true);
        $doc.on('click', '.tbd-hist-del', function () {
            const st = settings();
            const i = Number($(this).closest('.tbd-hist-item').data('i'));
            const name = $(this).siblings('.tbd-hist-name').text();
            // Check the name too, in case the list changed under the click.
            if (st.history[i] === name) st.history.splice(i, 1);
            else { const k = st.history.indexOf(name); if (k >= 0) st.history.splice(k, 1); }
            save();
            refreshHistory();
        });
        $doc.on('click', '#tbd_raw_btn', () => { rawOpen = !rawOpen; $('#tbd_foot').html(footerHtml()); });
        $doc.on('click', '#tbd_go', generate);
        $doc.on('click', '#tbd_again', generate);
        $doc.on('click', '#tbd_review', async () => {
            if (await copyText(reviewText())) toastr.success(T().reviewCopied, 'TBD');
            else toastr.warning(T().copyFail, 'TBD');
        });
        $doc.on('change', '#tbd_target', () => { readForm(); render(); });
        $doc.on('change', '#tbd_kind', () => readForm());
        $doc.on('change', '#tbd_vibe', function () { $('#tbd_custom_wrap').prop('hidden', $(this).val() !== 'custom'); refreshAiRoots(readForm()); });
        $doc.on('change', '#tbd_gender, #tbd_length, #tbd_custom, #tbd_kindtext, #tbd_fixed', readForm);
        $doc.on('change', '#tbd_sound, #tbd_must, #tbd_like, #tbd_likemode, #tbd_realnames, #tbd_placereal', () => refreshAiRoots(readForm()));
        $doc.on('click', '#tbd_more_fold', () => {
            const st = settings();
            const form = readForm();
            st.moreOpen = !st.moreOpen;
            save();
            $('#tbd_more').prop('hidden', !st.moreOpen);
            $('#tbd_more_fold').replaceWith(moreFoldHtml(form));
        });
        $doc.on('click', '#tbd_extras_fold', () => {
            const st = settings();
            const form = readForm();
            st.extrasOpen = !st.extrasOpen;
            save();
            $('#tbd_extras_chips').prop('hidden', !st.extrasOpen);
            $('#tbd_extras_fold').replaceWith(extrasFoldHtml(form.extras));
        });
        $doc.on('click', '#tbd_panel .tbd-chip', function () {
            const form = readForm();
            const group = String($(this).data('chip'));
            const v0 = String($(this).data('v'));
            if (group === 'foundf') { foundFilter = ['all', ...FOUND_TARGETS].includes(v0) ? v0 : 'all'; render(); return; }
            if (group === 'method') {
                if (form.method === v0) return;
                form.method = METHODS.includes(v0) ? v0 : 'ai';
                save();
                render();
                return;
            }
            if (group === 'roster' || group === 'rosteruse') {
                if (group === 'roster') {
                    const set = new Set(pickedRosterIds(form));
                    if (set.has(v0)) set.delete(v0); else set.add(v0);
                    form.rosterIds = settings().rosters.map(l => l.id).filter(x => set.has(x));
                } else form.rosterUse = ROSTER_USES.includes(v0) ? v0 : 'asis';
                save();
                $('#tbd_rosters').replaceWith(rosterChipsHtml(form));
                return;
            }
            if (group === 'airoot') {
                // "Any" clears the roots; a root turns "Any" off; the last root off means "Any" again.
                const set = new Set(v0 === 'any' ? [] : form.aiRoots);
                if (v0 !== 'any') { if (set.has(v0)) set.delete(v0); else set.add(v0); }
                form.aiRoots = CACHE_ROOTS.filter(x => set.has(x));
                $('#tbd_airootmix').prop('hidden', form.aiRoots.length < 2);
                $('#tbd_airoots .tbd-chip[data-chip=airoot]').each(function () {
                    const v = String($(this).data('v'));
                    $(this).attr('aria-pressed', (v === 'any' ? !form.aiRoots.length : set.has(v)) ? 'true' : 'false');
                });
                save();
                refreshAiRoots(form);
                return;
            }
            if (group === 'wordmode') {
                form.wordMode = WORD_MODES.includes(v0) ? v0 : 'avoid';
                $('#tbd_wordmode .tbd-chip').each(function () {
                    $(this).attr('aria-pressed', String($(this).data('v')) === form.wordMode ? 'true' : 'false');
                });
                save();
                refreshAiRoots(form);
                return;
            }
            if (group === 'rootmix' || group === 'airootmix') {
                const key = group === 'rootmix' ? 'rootMix' : 'aiRootMix';
                form[key] = v0 === 'merge' ? 'merge' : 'split';
                $(this).closest('.tbd-mix').find('.tbd-chip').each(function () {
                    $(this).attr('aria-pressed', String($(this).data('v')) === form[key] ? 'true' : 'false');
                });
                save();
                if (key === 'aiRootMix') refreshAiRoots(form); else refreshKoNotes(form);
                return;
            }
            if (group === 'koera') {
                form.koEra = KO_ERAS.includes(v0) ? v0 : 'now';
                $(this).closest('.tbd-chips').find('.tbd-chip').each(function () {
                    $(this).attr('aria-pressed', String($(this).data('v')) === form.koEra ? 'true' : 'false');
                });
                refreshKoEra(form);
                save();
                return;
            }
            if (group === 'latera') {
                form.rootEra = rootEraClean({ rootEra: v0 === 'now' ? { latin: 'now' } : {} });
                $(this).closest('.tbd-chips').find('.tbd-chip').each(function () {
                    $(this).attr('aria-pressed', String($(this).data('v')) === (nowSet(form) ? 'now' : 'old') ? 'true' : 'false');
                });
                refreshKoNotes(form);
                save();
                return;
            }
            if (group === 'celand' || group === 'scland' || group === 'slavland') {
                const root = LAND_GROUP_ROOT[group], R = LAND_ROWS[root];
                const set = new Set(pickedLands(form, root));
                if (set.has(v0)) { if (set.size > 1) set.delete(v0); } else if (R.lands.includes(v0)) set.add(v0);
                form[R.key] = R.lands.filter(x => set.has(x));
                $('#' + R.id + ' .tbd-chip').each(function () {
                    $(this).attr('aria-pressed', set.has(String($(this).data('v'))) ? 'true' : 'false');
                });
                save();
                return;
            }
            if (group === 'latland') {
                const set = new Set(pickedLatLands(form));
                if (set.has(v0)) { if (set.size > 1) set.delete(v0); } else if (LAT_LANDS.includes(v0)) set.add(v0);
                form.latLands = LAT_LANDS.filter(x => set.has(x));
                $('#tbd_latland .tbd-chip').each(function () {
                    $(this).attr('aria-pressed', set.has(String($(this).data('v'))) ? 'true' : 'false');
                });
                save();
                return;
            }
            if (group === 'zhscript') {
                form.zhScript = ZH_SCRIPTS.includes(v0) ? v0 : 'simp';
                $('.tbd-chip[data-chip=zhscript]').each(function () {
                    $(this).attr('aria-pressed', String($(this).data('v')) === form.zhScript ? 'true' : 'false');
                });
                $('.tbd-zhscript-tip').prop('hidden', form.zhScript !== 'trad');
                save();
                return;
            }
            if (group === 'zhpera') {
                form.zhPlaceEra = ZH_ERAS.includes(v0) ? v0 : 'now';
                $(this).closest('.tbd-chips').find('.tbd-chip').each(function () {
                    $(this).attr('aria-pressed', String($(this).data('v')) === form.zhPlaceEra ? 'true' : 'false');
                });
                $('#tbd_zhpera_tip').text(T().zhPlaceEraTip[form.zhPlaceEra] || '').prop('hidden', form.zhPlaceEra === 'now');
                save();
                return;
            }
            if (group === 'zhera') {
                form.zhEra = ZH_ERAS.includes(v0) ? v0 : 'now';
                $(this).closest('.tbd-chips').find('.tbd-chip').each(function () {
                    $(this).attr('aria-pressed', String($(this).data('v')) === form.zhEra ? 'true' : 'false');
                });
                $('#tbd_zhera_tip').text(T().zhEraTip[form.zhEra] || '').prop('hidden', form.zhEra === 'now');
                $('#tbd_zhfam').prop('hidden', !zhFamOn(form));
                $('#tbd_zhtitle').prop('hidden', !zhTitleShow(form));
                $('#tbd_zhtitle_tip').text(zhTitleTipText(form));
                refreshKoNotes(form);
                save();
                return;
            }
            if (group === 'zhtitle') {
                form.zhTitle = ZH_TITLE_MODES.includes(v0) ? v0 : 'off';
                $(this).closest('.tbd-chips').find('.tbd-chip').each(function () {
                    $(this).attr('aria-pressed', String($(this).data('v')) === form.zhTitle ? 'true' : 'false');
                });
                $('#tbd_zhtitle_tip').text(zhTitleTipText(form)).prop('hidden', form.zhTitle === 'off');
                refreshKoNotes(form);
                save();
                return;
            }
            if (group === 'jpfam') {
                form.jpFamRatio = KO_FAM_RATIOS.includes(v0) ? v0 : 'mid';
                $(this).closest('.tbd-chips').find('.tbd-chip').each(function () {
                    $(this).attr('aria-pressed', String($(this).data('v')) === form.jpFamRatio ? 'true' : 'false');
                });
                $('#tbd_jpfam_tip').text(T().jpFamTip[form.jpFamRatio]);
                save();
                return;
            }
            if (group === 'zhfam') {
                form.zhFamRatio = KO_FAM_RATIOS.includes(v0) ? v0 : 'mid';
                $(this).closest('.tbd-chips').find('.tbd-chip').each(function () {
                    $(this).attr('aria-pressed', String($(this).data('v')) === form.zhFamRatio ? 'true' : 'false');
                });
                $('#tbd_zhfam_tip').text(T().zhFamTip[form.zhFamRatio]);
                save();
                return;
            }
            if (group === 'kofam') {
                form.koFamRatio = KO_FAM_RATIOS.includes(v0) ? v0 : 'mid';
                $(this).closest('.tbd-chips').find('.tbd-chip').each(function () {
                    $(this).attr('aria-pressed', String($(this).data('v')) === form.koFamRatio ? 'true' : 'false');
                });
                $('#tbd_kofam_tip').text(T().koFamTip[form.koFamRatio]);
                save();
                return;
            }
            if (group === 'kopera') {
                form.koPlaceEra = KO_PLACE_ERAS.includes(v0) ? v0 : 'now';
                $(this).closest('.tbd-chips').find('.tbd-chip').each(function () {
                    $(this).attr('aria-pressed', String($(this).data('v')) === form.koPlaceEra ? 'true' : 'false');
                });
                $('#tbd_kopera_tip').text(T().koPlaceEraTip[form.koPlaceEra] || '').prop('hidden', form.koPlaceEra !== 'old');
                $('#tbd_ko_place').text(koNoteText(form, 'place'));
                save();
                return;
            }
            if (group === 'koplace') {
                const set = new Set(pickedKoPlaceKinds(form));
                if (set.has(v0)) set.delete(v0); else set.add(v0);
                form.koPlaceKinds = KO_PLACE_KINDS.filter(x => set.has(x));
                $(this).attr('aria-pressed', set.has(v0) ? 'true' : 'false');
                $('#tbd_koplace_tip').prop('hidden', form.koPlaceKinds.length !== 2);
                $('#tbd_koplace_need').prop('hidden', form.koPlaceKinds.length > 0);
                refreshKoNotes(form);
                save();
                return;
            }
            if (group === 'kokind') {
                const set = new Set(pickedKoKinds(form));
                if (set.has(v0)) set.delete(v0); else set.add(v0);
                form.koKinds = KO_KINDS.filter(x => set.has(x));
                $(this).attr('aria-pressed', set.has(v0) ? 'true' : 'false');
                $('#tbd_kokind_tip').prop('hidden', form.koKinds.length !== 2);
                $('#tbd_kokind_need').prop('hidden', form.koKinds.length > 0);
                refreshKoEra(form);
                save();
                return;
            }
            if (group === 'root' || group === 'ckind') {
                const key = group === 'root' ? 'roots' : 'ckinds';
                const all = group === 'root' ? ARCHIVE_ROOTS : CACHE_KINDS;
                // The last one can go off too: switching roots is then "off, on" in any order.
                const set = new Set(key === 'roots' ? pickedRoots(form) : pickedKinds(form));
                if (set.has(v0)) set.delete(v0); else set.add(v0);
                form[key] = all.filter(x => set.has(x));
                $(this).attr('aria-pressed', set.has(v0) ? 'true' : 'false');
                if (key === 'roots') { $('#tbd_rootmix').prop('hidden', form.roots.length < 2); $('#tbd_root_need').prop('hidden', form.roots.length > 0); refreshKoNotes(form); }
                else $('#tbd_ckind_need').prop('hidden', form.ckinds.length > 0);
                save();
                return;
            }
            const key = group === 'part' ? 'parts' : 'extras';
            const v = String($(this).data('v'));
            const list = new Set(form[key]);
            if (list.has(v)) list.delete(v); else list.add(v);
            const next = { ...form, [key]: [...list] };
            // Keep at least one part: turning off the last one does nothing.
            if (!next.parts.length && !next.extras.length) return;
            form[key] = key === 'parts' ? NAME_PARTS.filter(p => list.has(p)) : NAME_EXTRAS.filter(p => list.has(p));
            $(this).attr('aria-pressed', list.has(v) ? 'true' : 'false');
            $('#tbd_fixed_wrap').prop('hidden', !form.parts.includes('family'));
            $('#tbd_kofam').prop('hidden', !koFamOn(form));
            $('#tbd_zhfam').prop('hidden', !zhFamOn(form));
            $('#tbd_jpfam').prop('hidden', !jpFamOn(form));
            save();
        });
        $doc.on('click', '#tbd_panel .tbd-piece-copy', async function () {
            const r = results[Number($(this).closest('.tbd-row').data('i'))];
            const p = r?.pieces?.[Number($(this).closest('.tbd-piece').data('k'))];
            if (!p) return;
            if (await copyText(p.text)) toastr.success(T().copied, 'TBD');
            else toastr.warning(T().copyFail, 'TBD');
        });
        $doc.on('click', '#tbd_panel .tbd-title-btn', async function () {
            if (await copyText(String($(this).data('v')))) toastr.success(T().copied, 'TBD');
            else toastr.warning(T().copyFail, 'TBD');
        });
        $doc.on('click', '#tbd_panel .tbd-nick', async function () {
            if ($(this).hasClass('tbd-kalt-btn')) {
                if (await copyText(String($(this).data('v')))) toastr.success(T().copied, 'TBD');
                else toastr.warning(T().copyFail, 'TBD');
                return;
            }
            const $row = $(this).closest('.tbd-row');
            const r = $row.hasClass('tbd-frow') ? settings().found[Number($row.data('f'))] : results[Number($row.data('i'))];
            const n = r?.nicks?.[Number($(this).data('n'))];
            if (!n) return;
            if (await copyText(n)) toastr.success(T().copied, 'TBD');
            else toastr.warning(T().copyFail, 'TBD');
        });
        $doc.on('click', '#tbd_panel .tbd-piece-roll', function () {
            const r = results[Number($(this).closest('.tbd-row').data('i'))];
            if (r) rerollPiece(r, Number($(this).closest('.tbd-piece').data('k')));
        });
        $doc.on('click', '#tbd_panel .tbd-refine', function () {
            if (refining) return;
            const r = results[Number($(this).closest('.tbd-row').data('i'))];
            menuFor = menuFor === r ? null : (r || null);
            renderResultsOnly();
        });
        $doc.on('click', '#tbd_panel .tbd-reroll', function () {
            const r = results[Number($(this).closest('.tbd-row').data('i'))];
            if (r) reroll(r);
        });
        $doc.on('click', '#tbd_panel .tbd-refine-pick', function () {
            const r = results[Number($(this).closest('.tbd-row').data('i'))];
            if (r) refine(r, String($(this).data('mode')));
        });
        $doc.on('click', '#tbd_panel .tbd-refine-cancel', () => {
            if (!refining) return;
            stopRefine();
            status = { kind: 'error', text: T().cancelled };
            renderResultsOnly();
        });
        $doc.on('keydown', '#tbd_must, #tbd_like, #tbd_custom, #tbd_kindtext, #tbd_fixed', (e) => { if (e.key === 'Enter') { e.preventDefault(); generate(); } });
        $doc.on('keydown', (e) => { if (e.key === 'Escape' && $('#tbd_panel').is(':visible')) closePanel(); });
        $doc.on('click', '#tbd_panel .tbd-check-btn', function () {
            const r = results[Number($(this).closest('.tbd-row').data('i'))];
            if (!r) return;
            const c = r.check;
            if (c && !c.hidden && !c.quiet) { if (c.state !== 'busy') { c.hidden = true; renderResultsOnly(); } return; }
            if (c && c.state === 'done') { c.hidden = false; c.quiet = false; renderResultsOnly(); return; }
            if (c && c.state === 'busy') { c.quiet = false; renderResultsOnly(); return; }
            checkNames([r]);
        });
        $doc.on('click', '#tbd_panel .tbd-more-btn', function () {
            const r = results[Number($(this).closest('.tbd-row').data('i'))];
            if (!r) return;
            const open = !rowMoreOpen.has(r);
            if (open) rowMoreOpen.add(r); else rowMoreOpen.delete(r);
            $(this).attr('aria-expanded', String(open)).closest('.tbd-row-btns').toggleClass('tbd-open', open);
        });
        $doc.on('click', '#tbd_panel .tbd-check-ask', function () {
            const r = results[Number($(this).closest('.tbd-row').data('i'))];
            if (r) askAiCheck(r);
        });
        // ---------- Found ⭐ ----------
        $doc.on('click', '#tbd_panel .tbd-star', function () {
            const r = results[Number($(this).closest('.tbd-row').data('i'))];
            if (!r) return;
            const st = settings();
            if (toggleFound(r, st) === 'full') toastr.warning(T().foundFull(FOUND_MAX), 'TBD');
            renderResultsOnly();
            $('#tbd_tab_found .tbd-tab-n').text(st.found.length);
        });
        $doc.on('click', '#tbd_panel .tbd-tab', function () {
            const t = String($(this).data('tab'));
            const to = t === 'found' || t === 'roster' ? t : 'form';
            if (to === 'roster') rosterEdit = null;
            if (to === view) { if (to === 'roster') render(); return; }
            if (view === 'form') readForm();
            view = to;
            menuFor = null;
            render();
        });
        $doc.on('click', '#tbd_panel .tbd-fcopy', async function () {
            const e = settings().found[Number($(this).closest('.tbd-row').data('f'))];
            if (!e) return;
            if (await copyText(copyName(e))) toastr.success(T().copied, 'TBD');
            else toastr.warning(T().copyFail, 'TBD');
        });
        $doc.on('click', '#tbd_panel .tbd-fdel', function () {
            const st = settings();
            const k = Number($(this).closest('.tbd-row').data('f'));
            if (!st.found[k]) return;
            st.found.splice(k, 1);
            save();
            render();
        });
        $doc.on('click', '#tbd_found_export', () => {
            const st = settings();
            if (!st.found.length) return;
            downloadText(foundExportText(st), `tbd-found-${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
        });
        $doc.on('click', '#tbd_found_import', () => $('#tbd_found_file').trigger('click'));
        $doc.on('change', '#tbd_found_file', function () {
            const file = this.files?.[0];
            this.value = '';
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                const st = settings();
                const n = foundImport(reader.result, st);
                if (n < 0) toastr.warning(T().foundImportBad, 'TBD');
                else toastr.success(T().foundImported(n), 'TBD');
                if (n > 0 && st.found.length >= FOUND_MAX) toastr.warning(T().foundFull(FOUND_MAX), 'TBD');
                render();
            };
            reader.onerror = () => toastr.warning(T().foundImportBad, 'TBD');
            reader.readAsText(file);
        });
        // ---------- Roster ----------
        $doc.on('click', '#tbd_roster_open', () => { readForm(); view = 'roster'; rosterEdit = 'new'; menuFor = null; render(); });
        $doc.on('click', '#tbd_rs_new', () => { if (settings().rosters.length >= ROSTER_LISTS_MAX) return; rosterEdit = 'new'; render(); });
        $doc.on('click', '#tbd_panel .tbd-rs-edit', function () { rosterEdit = String($(this).closest('.tbd-rcard').data('id')); render(); });
        $doc.on('click', '#tbd_rs_cancel', () => { rosterEdit = null; render(); });
        $doc.on('click', '#tbd_rs_save', () => { if (rosterSaveEdit()) { rosterEdit = null; render(); } });
        $doc.on('input', '#tbd_rs_text', function () { $('#tbd_rs_count').text(rosterCountText($(this).val())); });
        $doc.on('change', '#tbd_rs_target', function () { $('#tbd_rs_kind_wrap').prop('hidden', $(this).val() !== 'person'); });
        $doc.on('click', '#tbd_rs_delete', function () {
            // Two taps: the first asks, the second deletes (and the list can be brought back until the window closes).
            if (!$(this).data('armed')) { $(this).data('armed', 1).addClass('tbd-armed').text(T().rosterDeleteSure); return; }
            const st = settings();
            const at = st.rosters.findIndex(l => l.id === rosterEdit);
            if (at === -1) return;
            const [list] = st.rosters.splice(at, 1);
            const picked = pickedRosterIds(st.form).includes(list.id);
            st.form.rosterIds = pickedRosterIds(st.form).filter(x => x !== list.id);
            rosterUndo = { list, at, picked };
            rosterEdit = null;
            save();
            render();
        });
        $doc.on('click', '#tbd_rs_undo', () => {
            const st = settings();
            if (!rosterUndo) return;
            const { list, at, picked } = rosterUndo;
            rosterUndo = null;
            if (st.rosters.length >= ROSTER_LISTS_MAX) toastr.warning(T().rosterListsFull(ROSTER_LISTS_MAX), 'TBD');
            else if (rosterTotal(st) + list.items.length > ROSTER_MAX) toastr.warning(T().rosterFull(ROSTER_MAX), 'TBD');
            else {
                st.rosters.splice(Math.min(at, st.rosters.length), 0, list);
                if (picked) st.form.rosterIds = [...pickedRosterIds(st.form), list.id];
                save();
            }
            render();
        });
        $doc.on('click', '#tbd_panel .tbd-rs-export', function () {
            const list = settings().rosters.find(l => l.id === String($(this).closest('.tbd-rcard').data('id')));
            if (!list) return;
            const safe = list.title.replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 40) || 'list';
            downloadText(rosterText(list) + '\n', `${safe}.txt`, 'text/plain');
        });
        $doc.on('click', '#tbd_rs_export', () => {
            const st = settings();
            if (!st.rosters.length) return;
            downloadText(rosterExportText(st), `tbd-roster-${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
        });
        $doc.on('click', '#tbd_rs_import', () => $('#tbd_rs_file').trigger('click'));
        $doc.on('change', '#tbd_rs_file', function () {
            const file = this.files?.[0];
            this.value = '';
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                const st = settings();
                const r = rosterImport(reader.result, file.name, st, st.form.target);
                const L = T();
                if (!r) toastr.warning(L.foundImportBad, 'TBD');
                else {
                    if (r.lists) toastr.success(L.rosterImported(r.lists, r.names), 'TBD');
                    if (r.cut) toastr.warning(L.rosterCut(r.names, ROSTER_MAX), 'TBD');
                    if (r.full && !r.lists) toastr.warning(st.rosters.length >= ROSTER_LISTS_MAX ? L.rosterListsFull(ROSTER_LISTS_MAX) : L.rosterFull(ROSTER_MAX), 'TBD');
                }
                render();
            };
            reader.onerror = () => toastr.warning(T().foundImportBad, 'TBD');
            reader.readAsText(file);
        });
        $doc.on('click', '#tbd_panel .tbd-copy', async function () {
            const r = results[Number($(this).closest('.tbd-row').data('i'))];
            if (!r) return;
            if (await copyText(copyName(r))) toastr.success(T().copied, 'TBD');
            else toastr.warning(T().copyFail, 'TBD');
        });
    }

    // Tests load this file without SillyTavern and call the pieces directly.
    if (globalThis.__TBD_TEST__) {
        globalThis.__TBD_TEST__.api = {
            ZH_TRAD, zhTrad, zhSimp, zhScript, zhShown, zhScriptHtml,
            rollSeeds, buildMessages, buildRefineMessages, REFINE_MODES, parseNames, filterNames, avoidList, rememberNames, detectLang,
            tokensFor, settings, historyHtml, STRINGS, THEMES, CLICHES, KINDS, targetText, SPARKS, normalizeKind,
            nameShape, applyShape, joinPieces, memoryNames, buildPieceMessages, FAMILY_STYLES,
            wordHits, keepNames, WORD_NAMES, answerCut, answerEmpty, failText, requestLLM, looksLikeName, likeWords, likeRule, isLikeCopy,
            realMode, realRoles, realRule, mergeBlocked, realPieceRule, moreFoldHtml, formHtml, nickOn, cleanNicks, clicheHit, canonHit, answerJson, resultsHtml,
            aiRoots, aiRootsOff, aiRootsUsed, rootRule, aiRootsHtml, pickedRoots, pickedKinds, cacheNeed, cacheChipsHtml, sharedStems, polishChanged, tagsHtml, pickOrdinal, reviewText, reviewFormLine, seedLine, withSeeds, wordMode, wordOff, wordUsed, wordFrom, wordModeHtml, avoidList, promptAvoid, keepNames, aiMerge, cacheMerge, rootPairs, rootsPhrase, rerollForm, rootMixHtml, ROOT_MIXES, sameSound, meaningClash, twoAdjectives, slavicAgree, latinGiven, noAccents, newDoubleVowel, slavicSki, echoSyllable, slavicOvo, scholarFamily, oppositeClash,
            isRoster, notAi, parseRosterText, rosterText, cleanRoster, rosterPick, rosterLists, rosterNeed, rosterImport, rosterExportText, buildVaryMessages, applyVary, rosterVary, varyPlan, rosterHtml, rosterChipsHtml, ROSTER_MAX,
            LATIN_NOW, LAT_NOW_NOT, LAT_ERAS, rootEra, rootEraClean, latNowOn, latinNowOne, latinNowPiece, latEraHtml, latMergeOff,
            GERMAN_NOW, DE_NOW_NOT, NOW_ROOTS, NOW_NAMES, nowOne, latEraTipText, latEraShow, deFamKey, DE_SAME,
            FRENCH_NOW, FR_NOW_NOT, frFamKey, FR_SAME, NOW_SAME, LAT_FROM,
            BRITISH_NOW, GB_NOW_NOT, gbFamKey, GB_SAME, SCANDI_NOW, SC_NOW_NOT, scFamKey, SC_SAME, SC_LANDS, CELTIC_NOW, CE_NOW_NOT, CE_SAME, CE_LANDS, NOW_LANDS, nowBranchOf, nowFamKey, GREEK_NOW, GR_NOW_NOT, GR_KIN, grKin, grFamKey, GR_SAME, nowFamForm, POLISH_NOW, PL_NOW_NOT, PL_KIN, plKin, plFamKey, PL_SAME, SPANISH_NOW, PORTUGUESE_NOW, ES_NOW_NOT, PT_NOW_NOT, ibFamKey, ibKin, IB_SAME, LAT_LANDS, pickedLatLands, latLandShow, latLandHtml, NOW_TWO_FAM, CZECH_NOW, RUSSIAN_NOW, CZ_NOW_NOT, RU_NOW_NOT, RU_PATRO, czKin, ruKin, slFamKey, SL_SAME, SL_SAME_CANON, SLAV_LANDS, UKRAINIAN_NOW, SERBIAN_NOW, BULGARIAN_NOW, UA_NOW_NOT, RS_NOW_NOT, BG_NOW_NOT, UA_PATRO, BG_PATRO, PATRO, uaKin, rsKin, bgKin, SL_SAME_EAST, CROATIAN_NOW, SLOVAK_NOW, HR_NOW_NOT, SK_NOW_NOT, hrKin, skKin, SL_SAME_MORE, SL_FAM_SAME, LAND_ROWS, pickedLands, pickedSlavLands, landShow, landRowHtml, nowCountriesEn, latNowHeads,
            CACHE, CACHE_ROOTS, CACHE_KINDS, ARCHIVE_ROOTS, ZH_FAMILY, ZH_NAMES, ZH_CHARS, ZH_NOT, ZH_KO, JP_FAMILY, JP_NAMES, JP_NOT, JP_PLACE_MOD, JP_PLACE_NAT, JP_PLACE_END, JP_CITY_TAIL, JP_PLACE_READ, JP_PLACE_NOT, JP_PLACE_NOT_KO, japanesePlace, jpRomaji, jpHangul, jpFamily, jpGiven, japaneseOne, japanesePiece, jpFamRatio, jpMergeOff, jpNoteOn, jpFamOn, ZH_PLACE_MOD, ZH_PLACE_NAT, ZH_PLACE_END, ZH_CITY_TAIL, ZH_STREET_WORD, ZH_PLACE_NOT, ZH_PLACE_NOT_KO, chinesePlace, ZH_WXP_FRONT, ZH_WXP_END, ZH_WXP_FAMOUS, ZH_WXP_NOT_KO, zhPlaceEra, wxPlace, zhPlaceEraHtml, koDueum, zhKoWord, copyName, ZH_XX_NAMES, isWx, ZH_WX_FAMILY, ZH_WX_GIVEN, ZH_WX_NAMES, ZH_WX_NOT, ZH_WX_NOT_KO, ZH_TITLE_FRONT, ZH_TITLE_END, ZH_TITLE_NOT, wxTitle, zhTitleOn, zhTitleOnly, titleOnlyOne, titlePiece, cachePiece, partsHidden, checkTargets, personPartsHtml, titleHtml, zhTitleHtml, zhEra, wxGiven, wxFamily, zhHangulSyllable, zhFamily, zhGiven, chineseOne, zhFamRatio, zhMergeOff, KO_SAM_FAMILY, KO_SAM_GIVEN, KO_SAM_NOT, koEra, samGiven, samRoman, KO_JO_GIVEN, KO_JO_NOT, joGiven, KO_GIVEN, KO_FAMILY, KO_PURE, KO_KINDS, pickedKoKinds, cacheNeed, KO_NAMES, koFamRatio, KO_NOT_NAMES, koRoman, koSoundScore, koreanOne, koreanPlace, koRomanPlace, koreanPurePlace, koNInsert, koreanNowPlace, koPlaceEra, KO_PLACE_ERAS, KO_NOW_A, KO_NOW_B, KO_NOW_END, KO_NOW_NOT, KO_NOW_PURE_FRONT, KO_NOW_PURE_NOT_KINDS, KO_NATURE_KINDS, KO_PURE_FRONT, KO_PURE_END, KO_PURE_PLACE_NOT, KO_PURE_NOT_KINDS, pickedKoPlaceKinds, KO_PLACE_MOD, KO_PLACE_NAT, KO_PLACE_END, KO_PLACE_NOT, koMergeOff, koAltHtml, isCache, isPolish, polishRoles, foundEntry, foundKey, isFound, toggleFound, foundExportText, foundImport, foundHtml, tabsHtml, FOUND_MAX, buildPolishMessages, polishAnswers, polishOk, applyPolish, polishNames, METHODS, cacheRoots, cacheOne, cacheNames, cachePiece, cacheFamily, cacheFamilyBranch, cachePlace, royalEpithet, royalTitle, warEpithet, latinGiven, fragsHtml, aiForm, glue, sayable, soundScore,
            checkTargets, readWikiAnswer, wikiLookup, checkNames, checkHtml, checkWarns, buildCheckMessages, googleUrl,
            setResults: list => { results = list; },
        };
    } else {
        if (typeof $ === 'function' && document.body) settingsSlot();
        jQuery(() => init());
    }
})();
