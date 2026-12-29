<div dir="rtl">

# عوالم البلاط · tile-worlds-deck

مهارة لوكلاء الذكاء الاصطناعي تصنع **عرضًا تفاعليًا ثلاثي الأبعاد عن أي موضوع**، في ملف HTML واحد يعمل بلا إنترنت.

أرضية من بلاط حي، وكاميرا تغوص من شريحة إلى التي تليها، وفي كل شريحة مشهد يضغط المشاهد أجزاءه. بالعربية والإنجليزية، على الحاسوب والهاتف، ومعه تعليق صوتي وموسيقى إن أردت.

![عرض «سقيا»: عشر شرائح](docs/saqya.jpg)

## التثبيت

أرسل رابط هذا المستودع إلى وكيلك (Claude Code أو Codex أو OpenCode أو Gemini) وقل له: **«ثبّت لي هذه المهارة»**. أو ثبّتها بنفسك:

```bash
npx skills add TurkiHassan/tile-worlds-deck -g
```

ثم اطلب عرضك بكلامك:

> سوّ لي عرضًا تفاعليًا ثلاثي الأبعاد عن تحلية مياه البحر، لطلاب الثانوية، في عشر شرائح.

**بلا تثبيت ولا طرفية:** أعطِ أي نموذج محادثة الملفين [`SKILL.md`](SKILL.md) و[`references/worlds.md`](references/worlds.md)، واطلب منه `deck.json` لموضوعك. ثم نزّل [`player.html`](player.html) وافتحه والصق النص فيه، فيعمل العرض وتحفظه ملفًا واحدًا.

## كيف تعمل

يكتب النموذج المحتوى فقط، في ملف واحد اسمه `deck.json`. ولا يكتب أي برمجة: الرسم والحركة والألوان والمقاسات والصوت كلها من المحرك المرفق.

| | |
|---|---|
| **19 مشهدًا** | أعمدة، وخطوات، وحشد من مئة، وبطاقات تنقلب، وأجهزة، ورمز QR يُمسح، وطبقات، وخرائط، وغيرها |
| **36 مجسمًا و17 مكانًا** | وما ليس فيها يُبنى من أشكال بسيطة |
| **1994 أيقونة** | يجدها النموذج بكلمة عربية أو إنجليزية |
| **فحص آلي** | يفتح العرض على خمسة مقاسات، ويضغط كل زر، ويقول الخطأ ومكانه وعلاجه كتابةً |

![المشاهد التسعة عشر](references/worlds.jpg)

الانتقالات: كل شريحة داخل التي قبلها، أو حولها، أو على ظهر بلاطها.

![الانتقالات](docs/journeys.jpg)

## المتطلبات

- Node.js 20 أو أحدث، ومتصفح Chrome أو Chromium أو Edge. لا تُثبَّت أي حزمة.
- للصوت فقط: `ffmpeg`، و[`uv`](https://docs.astral.sh/uv) أو Python مع numpy وscipy.
- يقول `node scripts/doctor.mjs` ما الذي ينقص جهازك.

جُرّبت على macOS. كُتبت لتعمل على Linux وWindows أيضًا، ولم تُجرَّب عليهما بعد.

العناوين بخط ثمانية إن كان مثبتًا على جهازك، وهو غير مرفق لأن رخصته لا تسمح بذلك. وإلا فبخط المسيري المرفق.

</div>

---

## In English

An agent skill that makes an **interactive 3D presentation on any subject** as one offline HTML file: a living floor of tiles, a camera that dives from each slide into the next, and a world on every slide that viewers can press. Arabic (RTL) and English, desktop and phone, with optional voice, music and effects.

**Install:** give your agent this repository's address and say "install this skill", or run `npx skills add TurkiHassan/tile-worlds-deck -g`. Then ask for a deck in your own words.

**How it works:** the model writes only the content, in one `deck.json`. The bundled engine draws, moves and sounds it, and the bundled checker opens the deck on five window sizes, presses every button and says in words what to fix. Start with [`SKILL.md`](SKILL.md).

**Needs:** Node.js 20+ and Chrome, Chromium or Edge. Sound also needs `ffmpeg` and `uv` (or Python with numpy and scipy). Tested on macOS; written for Linux and Windows too, but not yet tried there.

**For agents, to install by hand:** clone this repository to `~/.agents/skills/tile-worlds-deck`, link that folder into the skills folder of your own program (`~/.claude/skills`, for example), then run `node scripts/doctor.mjs`.

## الترخيص · Licence

[MIT](LICENSE). الخطوط والأيقونات برخصها المفتوحة في [`licences/`](licences).
