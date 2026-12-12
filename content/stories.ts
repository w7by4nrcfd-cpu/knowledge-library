import {story,type Story} from './story-format';
import {ibnBattuta} from './history/ibn-battuta';
import {adaLovelace} from './history/ada-lovelace';
import {rainLibrary} from './rain-library';
import {ibnKhaldun} from './history/ibn-khaldun';

export type {Story,StorySentence,StoryChapter} from './story-format';
const aesop = {label:'Aesop’s fables · historical collection, Library of Congress',url:'https://www.loc.gov/item/26004921/'};

export const shortStories=[
  story({
    id:'sun-and-wind',level:'B1',title:'The Sun and the North Wind',arabicTitle:'الشمس والريح الشمالية',
    description:['مسافر بمعطف ثقيل يصبح محور رهان بين الشمس والريح.','A traveller in a heavy coat gives the Sun and the Wind a chance to test their strength.'],
    cover:0,genre:'fable',source:aesop,
  },`
The North Wind and the Sun were arguing about which of them was stronger.|كانت الريح الشمالية والشمس تتجادلان حول أيهما أقوى.
Far below them, a traveller was walking along a narrow road between two hills.|في الأسفل بعيدًا عنهما، كان مسافر يسير على طريق ضيق بين تلّين.
He wore a thick coat because the morning had been cold.|كان يرتدي معطفًا سميكًا لأن الصباح كان باردًا.
The Sun suggested a simple test: the winner would be whoever could make the traveller take off his coat.|اقترحت الشمس اختبارًا بسيطًا: يفوز من يستطيع أن يجعل المسافر يخلع معطفه.
The Wind went first and blew so hard that dust rose from the road.|بدأت الريح وهبّت بقوة حتى تصاعد الغبار من الطريق.
The traveller held his coat tightly and bent his head against the wind.|أمسك المسافر بمعطفه بإحكام وأحنى رأسه في وجه الريح.
Each time the wind grew stronger, he pulled the coat closer around his body.|كلما اشتدت الريح، لفّ المعطف حول جسده بإحكام أكبر.
At last, the Wind grew tired and asked the Sun to try.|أخيرًا تعبت الريح وطلبت من الشمس أن تحاول.
The Sun came out from behind a cloud and warmed the road slowly.|خرجت الشمس من وراء سحابة ودفّأت الطريق تدريجيًا.
The traveller stopped beside a wall, drank some water, and opened the front of his coat.|توقف المسافر بجانب جدار، وشرب بعض الماء، وفتح معطفه من الأمام.
A few steps later, he took the coat off and carried it over his arm.|بعد خطوات قليلة، خلع المعطف وحمله على ذراعه.
The Wind was surprised that the Sun had won without making any noise.|اندهشت الريح من فوز الشمس دون أن تُحدث أي ضجيج.
The traveller continued down the road, never knowing he had been part of a contest.|واصل المسافر سيره في الطريق دون أن يعرف أنه كان جزءًا من مسابقة.
`,`
Why did the traveller tighten his coat at first?|The stronger wind made him try to stay warm.|His coat was too large to carry.|The Sun had already warmed the road.|كلما اشتدت الريح، لفّ المسافر المعطف حوله بإحكام أكبر ليحمي نفسه.
What does the contrast between the two attempts suggest?|A gentler approach can succeed where force makes people resist.|A fair test requires everyone to know they are competing.|The winner of an argument should always go first.|دفع العنف المسافر للتمسك بالمعطف، بينما جعله الدفء يخلعه من تلقاء نفسه.
What does the final sentence reveal about the traveller?|He never realised why the weather had changed around him.|He had planned to help the Sun win.|He blamed the Wind for losing the contest.|غادر وهو لا يعلم أنه كان جزءًا من الرهان.
`),
  story({
    id:'the-last-bus',level:'B1',title:'The Last Bus',arabicTitle:'الحافلة الأخيرة',
    description:['في مساء ضبابي بعسير، يكتشف سامي أن معرفة الطريق تبدأ بسؤال بسيط.','On a foggy evening in Asir, Sami discovers that finding his way starts with one simple question.'],
    cover:1,genre:'everyday',
  },`
Sami finished his first day at a repair shop and walked to the bus stop above the village.|أنهى سامي يومه الأول في ورشة إصلاح وسار إلى موقف الحافلة أعلى القرية.
Fog covered the mountains, and the shops on the opposite side of the road were closing.|غطّى الضباب الجبال، وكانت المتاجر في الجانب المقابل من الطريق توشك على الإغلاق.
His phone showed that the last bus would arrive at seven ten.|أظهر هاتفه أن الحافلة الأخيرة ستصل عند السابعة وعشر دقائق.
When the bus passed without stopping, he thought the driver had not seen him.|عندما مرّت الحافلة دون توقف، ظنّ أن السائق لم يره.
A woman carrying bread pointed to a paper notice under the bus timetable.|أشارت امرأة تحمل خبزًا إلى إعلان ورقي أسفل جدول الحافلات.
It said that buses were using the stop by the old bridge while workers repaired the road.|كان الإعلان يفيد بأن الحافلات تستخدم الموقف قرب الجسر القديم بينما يصلح العمال الطريق.
Sami asked whether the bus he had seen was the last one.|سأل سامي إن كانت الحافلة التي رآها هي الأخيرة.
The woman checked her watch and said that the bus would return from the next village in fifteen minutes.|نظرت المرأة إلى ساعتها وقالت إن الحافلة ستعود من القرية التالية بعد خمس عشرة دقيقة.
She offered to show him a path down to the bridge.|عرضت عليه أن تدلّه على ممر ينزل إلى الجسر.
They reached the other stop just as two headlights appeared through the fog.|وصلا إلى الموقف الآخر في اللحظة التي ظهر فيها مصباحان أماميان عبر الضباب.
Before getting on, Sami took a photo of the paper notice for his new colleagues.|قبل أن يصعد، التقط سامي صورة للإعلان الورقي من أجل زملائه الجدد.
The driver waited while he sent the photo, then closed the door and drove away.|انتظر السائق بينما أرسل الصورة، ثم أغلق الباب وانطلق.
The next evening, Sami left the shop five minutes early and walked straight to the bridge.|في المساء التالي، غادر سامي الورشة قبل خمس دقائق وتوجّه مباشرة إلى الجسر.
`,`
What made Sami’s original plan fail?|The bus was temporarily serving a different stop.|He arrived after the final service had left.|The driver could not see the roadside timetable.|موقف الحافلة تغيّر مؤقتًا بسبب أعمال إصلاح الطريق.
Why did the traveller take a photo of the notice?|To help his colleagues avoid the same confusion.|To prove the driver had refused to stop.|To find the woman again the next evening.|التقط الصورة من أجل زملائه الجدد بعدما عرف معنى الإعلان.
What had Sami learned by the following evening?|He knew where to wait and allowed himself extra time.|He knew that there was no evening bus through his village.|He had decided to ask the driver to collect him at the shop.|في اليوم التالي خرج مبكرًا وتوجّه إلى الموقف الصحيح قرب الجسر.
`),
  story({
    id:'fox-and-crow',level:'B2',title:'The Fox and the Crow',arabicTitle:'الثعلب والغراب',
    description:['يمتدح الثعلب الغراب بدقة لافتة. ما الذي يكشف هدفه الحقيقي؟','A fox praises a crow with striking precision. What gives away his real purpose?'],
    cover:2,genre:'fable',source:aesop,
  },`
Early one morning, a crow settled on a branch with a piece of cheese she had found near a farm.|في صباح باكر، استقر غراب على غصن وفي منقاره قطعة جبن وجدها قرب مزرعة.
A fox noticed the cheese from the ground but knew that calling for it would achieve nothing.|لاحظ ثعلب قطعة الجبن من أسفل الشجرة، لكنه عرف أن طلبها لن يحقق له شيئًا.
Instead, he walked into the open and praised the shine of the crow’s feathers.|بدلًا من ذلك، تقدم إلى مكان مكشوف وأشاد بلمعان ريش الغراب.
The crow had heard foxes flatter birds before, so she kept her beak closed.|كان الغراب قد سمع من قبل كيف تتملق الثعالب الطيور، فأبقى منقاره مغلقًا.
However, the fox then said that he doubted anyone could tell a fine singer from an ordinary one without hearing a single note.|لكن الثعلب قال بعد ذلك إنه يشك في أن أحدًا يستطيع تمييز المغني البارع من العادي دون سماع نغمة واحدة.
He spoke as if he were merely discussing a question that had interested him for years.|تكلم كما لو أنه يناقش فحسب مسألة شغلته لسنوات.
Because he did not directly ask her to sing, his words sounded less like a trick than his praise had.|ولأنه لم يطلب منها الغناء مباشرة، بدا كلامه أقل شبهًا بالحيلة من مديحه السابق.
The crow wanted to settle the matter and opened her beak to give him an answer.|أراد الغراب أن يحسم المسألة، ففتح منقاره ليجيبه.
Before she had finished her first note, the cheese fell straight down.|قبل أن ينتهي من نغمته الأولى، سقطت قطعة الجبن عموديًا.
The fox caught it and thanked her for answering a question he had never really cared about.|التقطها الثعلب وشكره على الإجابة عن سؤال لم يكن مهتمًا به أصلًا.
As he disappeared between the trees, the crow noticed that he had never once looked away from the cheese while he was talking.|وعندما اختفى بين الأشجار، تنبّه الغراب إلى أن الثعلب لم يصرف نظره عن الجبن ولو مرة واحدة أثناء حديثه.
She had been careful about what he said and much less careful about what he watched.|كانت حذرة تجاه ما يقوله، وأقل حذرًا بكثير تجاه ما كان يراقبه.
The next time a stranger asked her to prove something, she paid attention to what the stranger stood to gain.|وفي المرة التالية التي طلب فيها غريب منها أن تثبت شيئًا، انتبهت إلى ما يمكن أن يكسبه هو.
`,`
Why is the fox’s second approach more effective than the first?|It sounds like curiosity rather than direct flattery.|It makes the crow believe there is no cheese left.|It proves that the fox heard her sing before.|السؤال غير المباشر بدا فضولًا، بينما أدرك الغراب أن الثناء الأول تملّق.
Which detail exposes what the fox was after?|His eyes remained fixed on the cheese.|He claimed to have studied birds for years.|His voice became louder as the crow sang.|اتجاه نظره ظل نحو الجبن أثناء الحديث كله.
What does “stood to gain” mean in the final sentence?|Was likely to benefit from what happened.|Was waiting in a higher place than before.|Had already received payment for something.|عبارة stand to gain تعني أن لدى الشخص فرصة لتحقيق منفعة.
`),
  story({
    id:'the-blue-key',level:'B2',title:'The Blue Key',arabicTitle:'المفتاح الأزرق',
    description:['مفتاح على عتبة مكتبة مغلقة يقود مريم إلى اتفاق لم يخبرها به أحد.','A key outside a closed bookshop leads Mariam to an arrangement nobody mentioned.'],
    cover:3,genre:'mystery',
  },`
Mariam took over her uncle’s bookshop the week he moved abroad, expecting to learn the business from his carefully labelled files.|تولت مريم إدارة مكتبة عمّها في الأسبوع الذي انتقل فيه إلى الخارج، وتوقعت أن تتعلم إدارة العمل من ملفاته المنظمة بعناية.
On her first evening, she locked the door, counted the cash, and noticed a blue key on the outside windowsill.|في أول مساء، أغلقت الباب وعدّت النقود ولاحظت مفتاحًا أزرق على الحافة الخارجية للنافذة.
She assumed a customer had left it behind and put it in the drawer beside the till.|افترضت أن زبونًا نسيه، فوضعته في الدرج بجوار صندوق البيع.
The following morning, two people asked whether the evening shelf was still open.|في الصباح التالي، سألها شخصان إن كان رف المساء ما زال مفتوحًا.
There was no mention of an evening shelf in the files, and neither person offered an explanation.|لم يرد ذكر رف المساء في الملفات، ولم يعرض أي منهما تفسيرًا.
At closing time, Mariam spotted a teenager sitting on the steps with a bag full of paperbacks.|عند الإغلاق، لمحت مريم مراهقًا جالسًا على الدرج يحمل حقيبة مليئة بالكتب ذات الأغلفة الورقية.
He told her that the customers used to share books in a small cabinet in the entrance after the shop shut.|أخبرها أن الزبائن اعتادوا تبادل الكتب في خزانة صغيرة عند المدخل بعد إغلاق المكتبة.
Her uncle had trusted readers with the key because many finished work too late to visit during business hours.|كان عمّها يثق بالقراء ويترك لهم المفتاح لأن كثيرًا منهم ينهون أعمالهم متأخرين جدًا عن ساعات الدوام.
Mariam understood why bringing the key inside had disrupted a system that charged nobody and rarely needed attention.|فهمت مريم لماذا أدى إدخال المفتاح إلى تعطيل نظام لا يفرض رسومًا على أحد ونادرًا ما يحتاج إلى متابعة.
Still, she worried that leaving it in full view would tempt someone to take the entire collection.|ومع ذلك خشيت أن يغري تركه على مرأى من الجميع شخصًا بأخذ المجموعة كاملة.
She asked local readers to help her fit a combination lock and wrote the code on a notice inside the shop.|طلبت من القراء المحليين مساعدتها في تركيب قفل برمز، وكتبت الرمز على إعلان داخل المكتبة.
Anyone who needed to come late could pick up the code during the day or ask a regular reader for it.|أصبح بإمكان من يحتاج للحضور متأخرًا أخذ الرمز نهارًا أو طلبه من قارئ دائم.
By the following week, the outside shelf contained more books than it had before.|بحلول الأسبوع التالي، صار الرف الخارجي يحتوي على كتب أكثر مما كان يحويه سابقًا.
Mariam kept the blue key in the drawer, a small reminder that the most useful instructions were sometimes missing from the files.|احتفظت مريم بالمفتاح الأزرق في الدرج ليذكّرها بأن أكثر التعليمات فائدة قد تغيب أحيانًا عن الملفات.
`,`
Why did Mariam initially remove the key from the windowsill?|She interpreted it as a lost belonging.|She had read that the shelf should be closed.|She already knew what it unlocked and wanted a new rule.|ظنت أن المفتاح يخص زبونًا نسيه.
What did the combination lock let Mariam preserve?|Access for regular readers without leaving the key in public view.|Access exclusively for people who could shop during business hours.|Her uncle’s exact system, including the place where he kept the key.|الحل أبقى إمكانية التبادل بعد الدوام وقلل انكشاف المفتاح للجميع.
Why is the drawer mentioned again at the end?|What first looked like an ordinary lost object now reminds her of unwritten knowledge.|The blue key unexpectedly starts opening the new lock.|Her uncle asks her to keep all the shop’s instructions in one drawer.|معنى المفتاح تغيّر من غرض ضائع إلى تذكير بمعرفة لم توثقها الملفات.
`),
  story({
    id:'platform-notebook',level:'C1',title:'The Notebook on Platform Four',arabicTitle:'دفتر الرصيف الرابع',
    description:['تجد محرّرة دفترًا مهجورًا في محطة. أصعب قرار هو تحديد ما يحقّ لها نشره.','An editor finds an abandoned notebook at a station. The hardest decision is what she has the right to publish.'],
    cover:4,genre:'mystery',
  },`
Leila had spent three months collecting accounts of delays for a local newspaper when she spotted a notebook wedged beneath a bench on platform four.|كانت ليلى قد أمضت ثلاثة أشهر تجمع روايات عن التأخيرات لصحيفة محلية، حين لمحت دفترًا عالقًا تحت مقعد في الرصيف الرابع.
The paper was damp at the edges, but the dates and arrival times inside were still legible.|كانت أطراف الورق رطبة، لكن التواريخ وأوقات الوصول المدونة بداخله ظلت مقروءة.
Each entry set the scheduled arrival against the actual one, often with a brief remark in the margin.|كان كل قيد يقارن موعد الوصول في الجدول بالموعد الفعلي، مصحوبًا في الغالب بملاحظة موجزة في الهامش.
At first the record seemed to offer precisely the evidence her article lacked.|بدا السجل في البداية وكأنه يقدم بالضبط الدليل الذي يفتقر إليه مقالها.
Yet the notes gradually shifted from train times to details about appointments missed, wages lost, and arrangements made to collect a child.|لكن الملاحظات انتقلت تدريجيًا من مواعيد القطارات إلى تفاصيل عن مواعيد فائتة وأجور مفقودة وترتيبات لاستلام طفل.
The distinction between a transport record and a private diary was less clear than she had assumed.|لم يكن الفرق بين سجل نقل ومذكرات خاصة واضحًا بالقدر الذي افترضته.
She considered extracting the dates and discarding the rest, but even a list of times might reveal who travelled regularly on the route.|فكرت في استخراج التواريخ وتجاهل الباقي، لكن حتى قائمة المواعيد قد تكشف هوية من يسافر بانتظام على ذلك الخط.
There was also no way to tell whether the writer had noted every journey or only the ones that went badly.|ولم يكن ثمة سبيل لمعرفة ما إذا كان صاحب الدفتر قد سجل كل الرحلات أم تلك التي ساءت فقط.
What appeared to be a complete record could therefore be a selective sample of a single commuter’s worst evenings.|لذلك ربما كان ما يبدو سجلًا كاملًا مجرد عينة انتقائية من أسوأ أمسيات شخص يتنقل بانتظام.
Leila handed the notebook to station staff and asked whether the operator recorded arrivals in a form that could be checked independently.|سلّمت ليلى الدفتر لموظفي المحطة وسألت عما إذا كانت شركة التشغيل تسجل الوصول بصيغة يمكن التحقق منها بصورة مستقلة.
An employee gave her a reference for the operator’s performance archive and explained how to compare the same service across several months.|أعطاها موظف مرجعًا لأرشيف أداء الشركة وشرح كيف تقارن مواعيد الرحلة نفسها عبر عدة أشهر.
The published article eventually used verified figures and invited affected passengers to describe their experiences in their own words.|استخدم المقال المنشور في النهاية أرقامًا محققة، ودعا الركاب المتضررين إلى سرد تجاربهم بكلماتهم.
No name from the notebook appeared in print, and Leila never discovered who had written it.|لم يُنشر أي اسم من الدفتر، ولم تكتشف ليلى قط هوية كاتبه.
What she retained was the question it had raised about whose evening was counted when the operator reported an average.|وما احتفظت به هو السؤال الذي أثاره الدفتر: أمسية مَن تدخل في الحساب حين تعلن الشركة متوسطًا؟
`,`
Why would removing the personal notes fail to solve the entire privacy problem?|Regular travel times could still help identify the writer.|The railway staff had already published the names.|The dates contained no information relevant to delays.|تشير القصة إلى أن مواعيد السفر المتكررة يمكن أن تدل على هوية صاحب الدفتر حتى بعد حذف الحواشي.
What second concern does Leila have about the notebook after considering privacy?|The writer may have recorded delays selectively.|The dates may have come from another country.|The railway operator may have written the comments itself.|لم تستطع الجزم بأن الدفتر رصد كل الرحلات عوض الرحلات السيئة فقط.
How does the notebook influence the final article?|It shapes the question Leila asks while the article relies on other evidence.|It supplies the statistics used in the article under a changed name.|It persuades Leila to abandon the story about delays altogether.|الدفتر أثار زاوية التحقيق، أما الأدلة المنشورة فجاءت من السجل القابل للتحقق وشهادات تطوعية.
`),
  story({
    id:'the-lighthouse',level:'C1',title:'The Light That Stayed On',arabicTitle:'الضوء الذي ظلّ مشتعلًا',
    description:['في بلدة ساحلية، تكشف خطة لإطفاء منارة قيمةً لم تظهر في أي تقرير.','In a coastal town, a plan to switch off a lighthouse exposes a value that appears in no report.'],
    cover:5,genre:'drama',
  },`
When the harbour committee proposed switching off the old lighthouse, its report was so thorough that hardly anyone felt equipped to challenge it.|حين اقترحت لجنة المرفأ إطفاء المنارة القديمة، كان تقريرها شاملًا إلى درجة أن قلّة فقط شعرت بأنها قادرة على الاعتراض عليه.
The maintenance costs were documented, the equipment was approaching the end of its service life, and every commercial ship in the harbour carried a navigation system.|كانت تكاليف الصيانة موثقة، والمعدات تقترب من نهاية عمرها التشغيلي، وكل سفينة تجارية في المرفأ تحمل منظومة ملاحة.
On those terms the decision appeared almost inevitable.|وفق هذه المعايير بدا القرار شبه حتمي.
Yet when Mina, the youngest member of the committee, attended a public meeting, most questions came from people who had never piloted a ship.|لكن عندما حضرت مينا، أصغر أعضاء اللجنة، اجتماعًا عامًا، جاءت معظم الأسئلة من أشخاص لم يسبق لهم قيادة سفينة.
A man who delivered parcels said the turning beam told him how far he had walked when the coastal track disappeared in the fog.|قال رجل يوصل الطرود إن شعاع الضوء الدوار يدله على المسافة التي قطعها عندما يختفي المسار الساحلي في الضباب.
A night nurse quietly added that she used the light as a landmark on the last stretch of her drive home.|وأضافت ممرضة مناوبة ليلية بهدوء أنها تسترشد بالضوء معلمًا في الجزء الأخير من طريق عودتها إلى المنزل.
Neither account established that the old equipment was indispensable, but both exposed a limit in the way the committee had defined its users.|لم تثبت أي من الشهادتين أن المعدات القديمة لا غنى عنها، لكنهما كشفتا قصورًا في الطريقة التي حددت بها اللجنة من يستخدم المنارة.
The report treated the lighthouse as an instrument for ships and had counted its benefits accordingly.|تعامل التقرير مع المنارة باعتبارها أداة للسفن، وحسب منافعها على هذا الأساس.
Mina invited the maintenance engineer to identify the cheapest way to retain a visible light without keeping the entire maritime system in service.|دعت مينا مهندس الصيانة إلى تحديد أقل الطرق تكلفة للإبقاء على ضوء مرئي دون إبقاء النظام البحري كاملًا قيد التشغيل.
He suggested a smaller lamp on a timer, using equipment the harbour already kept as a spare.|اقترح مصباحًا أصغر يعمل بمؤقت باستخدام معدات يحتفظ بها المرفأ أصلًا احتياطيًا.
The change meant that future reports would have to describe two functions that the older records had placed under a single heading.|عنى التغيير أن التقارير المستقبلية ستضطر إلى وصف وظيفتين جمعتهما السجلات الأقدم تحت عنوان واحد.
On the first stormy evening after the work was finished, the beam returned at dusk, narrower and less powerful than before.|في أول مساء عاصف بعد انتهاء العمل، عاد الشعاع عند الغسق، أضيق وأضعف من السابق.
From the road, the nurse found it just as useful.|ومن الطريق، وجدت الممرضة أنه مفيد بالقدر نفسه.
The committee’s amended report recorded the saving alongside a benefit that its earlier method had made almost impossible to see.|سجل تقرير اللجنة المعدل مقدار التوفير إلى جانب منفعة جعلتها طريقتها السابقة شبه مستحيلة الرصد.
`,`
What assumption made the original measurement incomplete?|The users who benefited were assumed to be ships using navigation.|The committee assumed that electric lighting had no maintenance cost.|The equipment was assumed to be too new to require a decision.|عرّف التقرير المستخدمين بمن يحتاج من السفن إلى الملاحة، فأغفل سكانًا يعتمدون على الضوء.
What makes the engineer’s suggestion a compromise?|It preserves a useful landmark while retiring much of the old system.|It keeps every piece of equipment in its previous role.|It transfers the cost of the full system to residents who use the road.|مصباح أصغر أدى الوظيفة البرية فيما أمكن إخراج أجزاء النظام البحري القديم من الخدمة.
What is the final reference to something “almost impossible to see” doing?|It links the theme of visibility to a benefit obscured by the old method.|It suggests the new lamp is too faint for the nurse to notice.|It establishes that the report concealed the lamp’s exact location.|الكلام مجازي هنا: فائدته الاجتماعية حجبتها طريقة القياس السابقة، لا ضعف الضوء.
`),
];

export const historicalStories=[ibnBattuta,adaLovelace,ibnKhaldun];
export const stories=[...historicalStories,...shortStories,rainLibrary];

export const storyById:Record<string,Story>=Object.fromEntries(stories.map(item=>[item.id,item]));
export const storyQuestions=stories.flatMap(item=>item.questions);
