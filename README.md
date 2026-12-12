# English Academy V1

أكاديمية إنجليزية شخصية بواجهة عربية وإنجليزية. تبدأ بمسار B1 وتتيح دراسة B2 وC1، مع اختبارات لترقية مسار الأكاديمية. تعمل من البداية في وضع الضيف وتحفظ المحاولات والمسودات محليًا.

## التشغيل

يلزم Node.js 22 أو أحدث مع npm.

```bash
npm ci
npm run dev
```

افتح [http://localhost:3000](http://localhost:3000). لبناء الموقع الثابت وتشغيل الفحوص، نفّذ ما يلي.

```bash
npm test
npm run typecheck
npm run build
```

ينتج البناء المجلد `out/` القابل للنشر على استضافة ملفات ثابتة من جذر الموقع. استخدم HTTPS عند النشر، خصوصًا للميكروفون. شغّل الملفات عبر خادم HTTP أثناء التطوير.

## الحسابات والمزامنة مع Supabase

1. أنشئ مشروع Supabase وفعّل مزود البريد الإلكتروني في Auth. نفّذ `supabase/schema.sql` مرة واحدة في SQL Editor لإنشاء سجل الأحداث وسياسات ملكية الصفوف.
2. انسخ `.env.example` إلى `.env.local`. عيّن `NEXT_PUBLIC_SUPABASE_URL` إلى عنوان مشروعك، و`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` إلى مفتاح من نوع `sb_publishable_`. ضع عنوان أصل التطبيق ضمن Redirect URLs المسموح بها في Supabase Auth عند تفعيل تأكيد البريد.
3. أعد تشغيل وضع التطوير أو أعد بناء الموقع الثابت حتى تضمّن الإعدادات العامة. اذهب إلى الإعدادات ثم الحساب والمزامنة. بعد تسجيل الدخول يمكنك دمج سجل الضيف على هذا الجهاز باختيار صريح.
4. لا تضع مفاتيح `service_role` أو مفاتيح سرية في متغيرات `NEXT_PUBLIC_*`. يفشل البناء إذا استُخدم مفتاح من نوع مختلف في خانة المفتاح القابل للنشر.

سجل التقدم يعمل محليًا أولًا ويخزّن الأحداث غير المزامنة. عند توفر الاتصال يسحب التطبيق السجل ويدمجه بمعرّفات ثابتة، ثم يرسل الأحداث الجديدة مع معالجة الإدخال المكرر. يبقى لكل حساب سجل محلي مستقل عن سجل الضيف. تُدار إعادة المحاولة عند استعادة الاتصال أو العودة للنافذة، ويتوفر زر مزامنة يدوي. يستطيع المستخدم تصدير السجل واستيراده كنسخة JSON، وقد تضم النسخة نصوص إجابات المستخدم.

## الوظائف المنجزة

| القسم | ما يعمل |
| --- | --- |
| لوحة التحكم | خطة يومية تتغير حسب الدرس التالي ومواعيد المراجعة والمهارة الأضعف. تقدم يومي وتحدٍّ لسبعة أيام وسلسلة وشارات |
| تحديد المستوى | ثمانية أسئلة لكل مرحلة. ينتقل المستوى عند إحراز 6/8 فأعلى مع إجابة صحيحة في كل مهارة. النتيجة توصية تدريبية |
| القواعد والتواصل | 62 درسًا أصليًا في 31 وحدة. يحتسب إكمال الدرس عند بلوغ 75٪ في تطبيقه |
| المفردات | 1,054 بطاقة فريدة مع ترجمة عربية وبحث وتصنيف. المراجعة بعد نحو 10 دقائق عند عدم التذكر، أو 1 و3 و7 و14 و30 يومًا عند التذكر المتتالي |
| القراءة والاستماع | 31 نص قراءة و31 نص استماع أصليًا مع أسئلة استيعاب واستدلال. يتضمن المشروع 31 ملف MP3 اصطناعيًا ونصوصها |
| الكتابة | 31 مهمة ونماذج، وحفظ النص ومراجعة ذاتية وتنبيهات لأنماط شائعة بقواعد محددة |
| المحادثة والنطق | 31 سيناريو تدريبيًا بعدة جولات، وجمل للاستماع والتكرار، وتشغيل صوتي عبر Web Speech API، وتحويل كلام إلى نص عند دعم المتصفح وإذنه، وإدخال يدوي |
| الاختبارات | 620 سؤالًا في البنك، وتدريبات موقّتة بنماذج متناوبة. اختبار شامل بـ24 سؤالًا، وتدريب STEP بـ30، وتدريب IELTS بـ16 سؤالًا موضوعيًا مع مهمة كتابة ومحادثة |
| مختبر الأخطاء | يظهر السؤال غير المتقن، ويخرج من قائمة المراجعة عند تصحيحه. يمكن مراجعة سؤال أو مجموعة |
| التحفيز | XP ومستويات من 1 إلى 100، وهدف يومي قابل للتعديل. تكرار الإجابة الصحيحة نفسها لا يمنح XP مرة أخرى |
| الترقية | تختبر B2 أو C1 مباشرة. المطلوب 80٪ إجمالًا وثلثا كل مهارة موضوعية على الأقل، وإنجاز مهام الإنتاج مع المراجعة الذاتية. XP لا يغير المسار اللغوي |
| التقدّم | رسم نشاط وXP تفاعلي لسبعة أيام، ودقة حسب المهارة ونتائج الاختبارات والمهارة الموصى بمراجعتها |

يبدأ النشاط التكيفي من المسار الحالي ويقدّم الأخطاء ثم الأسئلة الجديدة ثم مراجعة المتقن عند حلول موعدها. يمكن أن يعرض أسئلة من المستوى الأعلى بعد 12 محاولة بدقة عامة تبلغ 83٪ أو أكثر. تظل نتيجة الترقية منفصلة.

## هيكل المشروع

- `content/` وحدات ودروس ونصوص وقاموس وأسئلة، بترميز TypeScript ومعرفات ثابتة.
- `lib/` محرك XP والترقية واختيار الأسئلة وجدولة البطاقات والتحقق والاستيراد والمزامنة ومراجعة الكتابة.
- `components/` أقسام التطبيق وتفاعلات الاختبارات والبطاقات والصوت.
- `app/` واجهة Next.js ودعم RTL وLTR والمظهرين.
- `public/audio/` ملفات الاستماع المضمّنة. لإعادة توليدها شغّل `node --import tsx scripts/audio.ts` باستخدام FFmpeg مع دعم libflite.
- `supabase/schema.sql` مخطط قاعدة البيانات وسياسات RLS.
- `tests/` فحوص المحتوى والمنطق.

## حدود الإصدار

- معاينة النشر تعمل في وضع الضيف. تفعيل الحسابات يتطلب مشروع Supabase. لم يُختبر تسجيل الدخول والمزامنة على مشروع Supabase فعلي في هذا التسليم.
- نتائج الترقية والتحديد مؤشرات داخلية مستوحاة من CEFR. تعتمد المهارات الإنتاجية في الترقية على إكمال المهمة والمراجعة الذاتية. نتائج STEP وIELTS نسب تدريبية لهذا المحتوى المختصر. تدريب IELTS لا يغطي كل صيغ الأوراق الأصلية أو ينتج Band Score رسميًا.
- يستخدم فحص الكتابة قواعد لغوية محددة. الميكروفون يفيد في التفريغ لدى توفر خدمة المتصفح، والتمارين تتيح الاستماع والمقارنة الذاتية. تقييم النطق والكتابة الشامل غير متاح في هذا الإصدار.
- ملفات الاستماع أصوات اصطناعية مضمّنة. قد يستخدم Web Speech خدمة المتصفح عبر الشبكة. عند غياب التفريغ يبقى إدخال النص متاحًا.
- بيانات الضيف متصلة بالمتصفح وأصل الموقع إلى أن تُصدّر أو تُنقل إلى الحساب. لم نختبر Safari على جهاز iPhone فعلي.

## مراجع تصميم التقييم

- [المقياس العام لـCEFR من مجلس أوروبا](https://www.coe.int/en/web/common-european-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale)
- [صفحة STEP لدى هيئة تقويم التعليم والتدريب](https://etec.gov.sa/ar/eservices-catalogue/individual/p-a04fa4d4-429a-4b95-9b7f-c50f0571d07c)
- [هيكل IELTS Academic](https://ielts.org/take-a-test/test-types/ielts-academic-test)
- [Next.js Static Exports](https://nextjs.org/docs/app/guides/static-exports)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript/initializing)

## مكتبة القراءة التفاعلية

- أضيفت ست قصص قصيرة، مع أغلفة مستقلة ومدة قراءة تقديرية. يُقسّم القارئ النص إلى جمل ويعرض المعنى العربي للكلمة والترجمة الكاملة لكل جملة عند الطلب.
- الترجمات والمعجم مرفقان في المشروع، ويعملان دون خدمة ترجمة خارجية. تبرز الترجمة السياقية للعبارات المركبة عند الضغط على أحد أجزائها.
- تحفظ المكتبة موضع القراءة، وتستخدم أداء الفهم لاقتراح قصة مناسبة. تُحفظ كلمات القصص في «كلماتي» ويمكن مراجعتها بجدول التكرار المتباعد الحالي.
- ثلاث أسئلة لكل قصة تتصل بمختبر الأخطاء ودقة القراءة. يبقى بنك التمارين والاختبارات الأصلي ضمن «تمارين الفهم» ومساراته المعتادة.
- تشغيل صوت الجملة أو الكلمة يستخدم أصوات المتصفح عند دعمها. تقدير القراءة مبني على عدد الكلمات وسرعة إرشادية لكل مستوى.

### مصادر وحقوق

- [Readlang](https://readlang.com/) و[LingQ](https://forum.lingq.com/t/sentence-mode-in-the-reader/2622092) مرجعان لطريقة عرض المعنى والترجمة أثناء القراءة. استرشدت القراءة المتدرجة بـ[British Council Story Zone](https://learnenglish.britishcouncil.org/free-resources/general/story-zone)، والاقتراحات المرتبطة بنتائج الفهم بـ[ReadTheory](https://help.readtheory.org/locating-and-analyzing-pretest-scores)، ومراجعة الكلمات والأخطاء بـ[Duolingo Practice Hub](https://blog.duolingo.com/guide-to-duolingo-practice-hub/).
- «الشمس والريح الشمالية» و«الثعلب والغراب» إعادة صياغة إنجليزية تعليمية لحكايات منسوبة إلى إيسوب. يظهر داخل القارئ رابط إلى [مجموعة تاريخية في مكتبة الكونغرس](https://www.loc.gov/item/26004921/). القصص الأربع الأخرى أصلية. الترجمات العربية مكتوبة لهذا المشروع والأغلفة مولّدة له.
- [StoryWeaver](https://prathambooks.org/cc/) مصدر محتمل للقصص المفتوحة مع التحقق من ترخيص كل كتاب وشروط الإسناد. يعرض [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) حالة الحقوق لكل كتاب في الولايات المتحدة. يضم [British Council](https://learnenglish.britishcouncil.org/free-resources/general/story-zone) قصصًا مجانية للقراءة على موقعه.

## السير التاريخية الطويلة

تضم مكتبة القراءة قسم «السير التاريخية» بثلاث قصص تعليمية من أربعة فصول. تقديرات القراءة الحالية 11 دقيقة لابن بطوطة (B1)، و12 دقيقة لآدا لوفلايس (B2)، و12 دقيقة لابن خلدون (C1). في نهاية كل فصل سؤالان للفهم، وفي نهاية السيرة اختبار يجمع الأسئلة الثمانية. يتيح فهرس الفصول التنقل الحر، ويحفظ القارئ أبعد جملة بلغها لاستئناف القراءة.

النصوص الإنجليزية والترجمات العربية وتأليف الأسئلة مخصصة للأكاديمية. يوثق كل قارئ مصادر سيرته وروابط اعتماد الصور. الرسوم الحديثة تصور مشاهد بأسلوب تاريخي. أُدرجت أيضًا لوحة تشالون لآدا لوفلايس، ورسم ليون بينيت المنشور عام 1878 لابن بطوطة في مصر، وصفحة من طبعة «المقدمة» عام 1900. أُدرجت الصور التاريخية محليًا مع الإسناد أسفل كل صورة.

## الواجهة المختصرة والتسجيلات الصوتية

تعرض الواجهة الرئيسية أربع وجهات. انتقلت القواعد ومهارات الكتابة والمحادثة والاختبارات وسجل الإجابات والإعدادات إلى «المزيد». أُزيل عرض XP والرتب والأهداف اليومية من الواجهة، وتظل بيانات التعلّم السابقة قابلة للتحميل والاستيراد ويستفيد منها الاختيار التكيفي.

تضم المكتبة سردًا إنجليزيًا مولّدًا محليًا لكل قصة أو فصل، بإجمالي 18 ملفًا، إلى جانب 31 مقطع استماع أعيد توليدها. يتيح المشغّل الإيقاف المؤقت والتنقل وتغيير السرعة، وتبرز الجملة المستمَع إليها أثناء السرد. يستخدم نطق الكلمة المنفردة أصوات النظام عند توفرها.

الصوت المضمّن مشتق من نموذج [Piper LJSpeech المتوسط](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD) الذي يستعمل [مجموعة LJ Speech للملك العام](https://keithito.com/LJ-Speech-Dataset/). لإعادة توليد التسجيلات ثبّت `piper-tts` وFFmpeg، ونزّل ملف ONNX وملف إعداده المجاور، ثم شغّل `python scripts/generate-narration.py /path/to/voice.onnx` من جذر المشروع.

## Knowledge Library · English Academy V6

The new private preview preserves V5's local event schema and routes. Import a prior JSON backup under Settings when using a different preview origin. The evergreen original stories are retained alongside the reviewed expansion. Entries and MP3 chapters load on demand.

Use `scripts/publish-knowledge.py --editorial-only BATCH_DIR` to check a ten-title batch and call it again without the flag after generating and checking the WebP covers and both MP3 tracks for each chapter. Duration is the actual English word count divided by 95 (B1), 110 (B2), or 125 (C1), rounded up. Keep the stable entry, glossary, and question IDs when revising content.

To regenerate chapter audio, install Python `piper-tts` and FFmpeg, then use `python scripts/knowledge-audio.py BATCH_DIR --voices MODEL_DIR`. `MODEL_DIR` contains the LJSpeech model as `narrator.onnx` and the VCTK model as `vctk.onnx`, each with its adjacent `.onnx.json` configuration. Both voices use the source and attribution listed under V5 below. The renderer skips existing chapter tracks and accepts multiple batch directories in one run.

The V6 reader loads Arabic sentence translations and a local word-lookup dictionary for the selected article. Contextual editorial meanings take priority. The reader labels the remaining dictionary and machine translations. The [dictionary attribution](public/knowledge/reader/ATTRIBUTION.txt) is also available at `/knowledge/reader/ATTRIBUTION.txt`. Article text remains available if the translation file cannot be loaded.

Word highlighting uses accent-specific timestamps aligned against each deployed MP3. The app skips an isolated word if the audio alignment is uncertain. To rebuild the reader files locally, use `scripts/build-reader-translations.py` with a CTranslate2 conversion of `Helsinki-NLP/opus-mt-en-ar`, the attributed StarDict archive, and `--plan` to export sentence segmentation. `scripts/align-reader-audio.py` accepts the exported plan, the legacy chapter transcript list, and the ONNX `wav2vec2-base-960h` model with its vocabulary. Pass `--help` to either script for inputs. These models are used at build time. The hosted application serves only the resulting text and timing files.

## English Academy V5

V5 is an owner-only, independently hosted preview. V4 is the production rollback point. This branch retains the version-1 local event schema and the original question/word identifiers. The preview has a different origin, so local progress arrives via a JSON export from V4 and Settings → Progress backup → Import in V5. New V5 event types are forward-compatible with V5; importing a V5 export into V4 is outside the rollback contract. Keep the original V4 export before evaluation.

- Every story and curriculum unit links six learning steps. Words are reviewed with their original example. Speaking uses authored choice branches, optional browser transcription and a saved response, with no pronunciation grade or model endpoint.
- Reading uses contextual overrides and phrase matching. A dictionary gloss is identified as such when it has no editorial context. Old saved word keys resolve to the corrected gloss without modifying the old export.
- Each hosted story chapter and unit passage offers an American recording and a British recording. The American Piper model uses LJSpeech. British Piper VCTK uses the CSTR VCTK Corpus (Christophe Veaux, Junichi Yamagishi and Kirsten MacDonald, University of Edinburgh), speaker p225 (Southern England), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). These MP3s are synthetic readings of Academy material.
- [VCTK dataset](https://datashare.ed.ac.uk/handle/10283/3443) · [Piper VCTK model card](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_GB/vctk/medium/MODEL_CARD)

V5 story covers include the original editorial illustration for “A Library After the Rain”. To regenerate a single story’s recordings, add `--only STORY-SLUG` to `scripts/generate-narration.py`. For British audio add `--accent gb --speaker ID` using the p225 index in the downloaded VCTK model configuration. This preserves cues for the other stories.
