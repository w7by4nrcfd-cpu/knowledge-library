import {biography} from '../story-format';

export const adaLovelace=biography({
  id:'ada-lovelace',level:'B2',title:'Ada Lovelace: A Program Before the Computer',arabicTitle:'آدا لوفلايس: برنامج قبل الحاسوب',
  description:['محرك ميكانيكي لم يكتمل، وترجمة فتحت سؤالًا جديدًا: ماذا يمكن لآلة أن تفعل بالرموز؟','An unfinished mechanical engine and a translation that raised a new question about what a machine could do with symbols.'],
  cover:1,genre:'history',
},[
  {label:'Science Museum Group · Ada Lovelace',url:'https://collection.sciencemuseumgroup.org.uk/people/cp38764'},
  {label:'UNESCO · Ada Lovelace',url:'https://www.unesco.org/en/virtual-science-museum/women-science/ada-lovelace?hub=196669'},
  {label:'Science Museum Group · Portrait of Ada',url:'https://collection.sciencemuseumgroup.org.uk/objects/co67823/portrait-of-ada-countess-of-lovelace'},
],[
  {title:['قطعة من آلة لم تكتمل','Part of a Machine'],figure:{panel:1,caption:['تصوّر فني لآدا لوفلايس أثناء عملها على الملاحظات الرياضية.','An artistic reconstruction of Ada Lovelace working on her mathematical notes.']},text:`
In 1833, Ada Byron met Charles Babbage, a mathematician who wanted machines to carry out long calculations that people ordinarily did by hand.|في عام 1833، التقت آدا بايرون بتشارلز باباج، وهو عالم رياضيات أراد أن تنفذ الآلات الحسابات المطولة التي يجريها الناس عادةً يدويًا.
She was still in her teens and already had a serious interest in mathematics, encouraged by a private education that was unusual for women in Britain at the time.|كانت لا تزال في سن المراهقة وتهتم بالرياضيات بجدية، وقد شجعها تعليم خاص لم يكن مألوفًا للنساء في بريطانيا حينها.
The writer and scientist Mary Somerville was one of the people who helped her enter a world where new ideas travelled through visits, letters, and demonstrations.|كانت الكاتبة والعالمة ماري سومرفيل من الذين ساعدوها على دخول عالم كانت الأفكار الجديدة تنتقل فيه بالزيارات والرسائل والعروض.
Babbage was developing the Difference Engine, a mechanical design intended to produce numerical tables more reliably than people copying and calculating by hand.|كان باباج يطوّر «محرك الفروق»، وهو تصميم ميكانيكي يهدف إلى إنتاج جداول رقمية بموثوقية أعلى من النسخ والحساب اليدويين.
Imagine a table printed with hundreds of figures, meant to be consulted by people who have no way to inspect the original calculations.|تخيّل جدولًا مطبوعًا يضم مئات الأرقام، يرجع إليه أناس لا يملكون وسيلة لمراجعة الحسابات الأصلية.
Even a small error could remain unnoticed and be copied into another table, so the value of the machine lay partly in removing opportunities for mistakes.|حتى خطأ صغير قد يمر دون انتباه ويُنسخ إلى جدول آخر، لذا كانت قيمة الآلة تكمن جزئيًا في تقليل فرص الوقوع في الأخطاء.
When Ada saw a working portion of the engine, she could examine a physical model of an idea instead of trying to judge it from a description alone.|عندما رأت آدا جزءًا عاملًا من المحرك، أمكنها فحص نموذج مادي للفكرة عوض الحكم عليها من الوصف وحده.
Yet a successful section of a machine does not show that a full machine can be built, paid for, or put to regular use.|لكن نجاح جزء من آلة لا يثبت إمكان بناء الآلة كاملة أو تمويلها أو استخدامها بانتظام.
That difference between a demonstration and a finished device would remain important throughout her connection with Babbage.|ظلّ هذا الفرق بين العرض التجريبي والجهاز المكتمل مهمًا طوال ارتباطها بعمل باباج.
The plans she eventually helped explain belonged to another design, one that asked what would happen if the same machine could follow different instructions for different problems.|تعلّقت الخطط التي أسهمت لاحقًا في شرحها بتصميم آخر يطرح سؤالًا: ماذا لو استطاعت الآلة نفسها أن تتبع تعليمات مختلفة لحل مسائل مختلفة؟
`,quiz:`
Why were accurate numerical tables valuable?|A small mistake could be reused by people unable to check the original work.|Users could check every figure without doing any calculations.|Tables existed mainly to show that a machine was expensive.|من يعتمد على الجدول قد ينقل خطأه دون أن يلاحظ أو يستطيع مراجعة الحساب الأصلي.
What did the working portion prove by itself?|That part of the mechanical idea worked in practice.|That Babbage had completed and sold both of his engines.|That Ada had already published a program for the engine.|كان نموذجًا جزئيًا يُظهر الفكرة ماديًا، ولم يكن آلة كاملة.
`},
  {title:['حين غيّرت البطاقات الفكرة','When Cards Changed the Idea'],figure:{
    image:'/history/ada-chalon.webp',
    caption:['لوحة تاريخية لآدا لوفلايس بالألوان المائية، نحو عام 1840.','A historical watercolour portrait of Ada Lovelace, circa 1840.'],
    credit:{label:'Alfred Edward Chalon · Wikimedia Commons',url:'https://commons.wikimedia.org/wiki/File:Ada_Lovelace_portrait.jpg'},
  },text:`
Babbage called the more ambitious design the Analytical Engine.|سمّى باباج التصميم الأوسع طموحًا «المحرك التحليلي».
The crucial change was that a single machine could, in principle, perform different procedures depending on the directions it received.|كان التحوّل الجوهري أن آلة واحدة يمكنها مبدئيًا تنفيذ إجراءات مختلفة بحسب الأوامر التي تتلقاها.
Some parts of the design were intended to hold numbers, while other parts would carry out arithmetic on them.|كان الغرض من بعض أجزاء التصميم حفظ الأعداد، في حين تنفذ أجزاء أخرى العمليات الحسابية عليها.
Instructions could be supplied using punched cards, an idea with an important precedent in the machinery used to weave patterns into cloth.|كان يمكن إعطاء التعليمات ببطاقات مثقوبة، وهي فكرة لها سابقة مهمة في الآلات المستخدمة لنسج أنماط في القماش.
The cards gave the design a way to separate part of the preparation from the calculation itself.|منحت البطاقات التصميم وسيلة لفصل جزء من الإعداد عن عملية الحساب نفسها.
Someone could prepare the directions, examine their order, and consider how to change them before the mechanism needed to move at all.|كان بإمكان شخص إعداد الأوامر وفحص ترتيبها والنظر في طريقة تغييرها قبل أن تحتاج الآلية إلى أي حركة.
If an instruction used the wrong number or appeared in the wrong place, the engine could follow it correctly and still produce a wrong answer.|إذا استخدمت تعليمة رقمًا خاطئًا أو وردت في موضع خاطئ، فقد تنفذها الآلة تنفيذًا صحيحًا وتنتج إجابة خاطئة رغم ذلك.
That familiar possibility helps explain why writing a procedure is a different task from building the parts that carry it out.|يساعد هذا الاحتمال المألوف في تفسير اختلاف مهمة كتابة الإجراء عن بناء الأجزاء التي تنفذه.
A card used by a loom tells the mechanism something about how to form a pattern, and a different arrangement can produce a different result.|تُخبر البطاقة في نول النسيج الآلية بشيء عن كيفية تكوين النمط، ويمكن لترتيب مختلف أن ينتج نتيجة مختلفة.
For the Analytical Engine, the pattern of directions would govern work on numbers rather than the movement of threads.|في المحرك التحليلي كان ترتيب الأوامر يتحكم في العمل على الأعداد، عوض التحكم في حركة الخيوط.
This is easier to understand if you distinguish the machinery from the procedure it follows, just as you can distinguish a familiar kitchen and the recipe someone uses there.|يسهل فهم هذا إذا فرقت بين الآلة والإجراء الذي تتبعه، مثلما تفرّق بين مطبخ تألفه والوصفة التي يستخدمها أحدهم فيه.
Changing a recipe does not require rebuilding the kitchen, although the kitchen must have the right equipment to follow it.|لا يستلزم تغيير الوصفة إعادة بناء المطبخ، وإن كان لا بد أن تتوفر فيه المعدات المناسبة لتنفيذها.
Ada was interested in what the new arrangement did to the relationship between thought and machinery.|اهتمت آدا بما صنعه الترتيب الجديد بالعلاقة بين التفكير والآلة.
A machine might act with great precision and speed once a person had described a suitable procedure clearly enough.|يمكن لآلة أن تعمل بسرعة ودقة كبيرتين متى وصف الإنسان الإجراء الملائم بوضوح كاف.
The hard part for the person could be identifying the necessary steps, their order, and what information needed to remain available as the work proceeded.|وقد يكمن الجزء الصعب للإنسان في تحديد الخطوات اللازمة، وترتيبها، والمعلومات التي ينبغي أن تظل متاحة أثناء التنفيذ.
Making such decisions visible was one way to explain what the design meant, even while the full engine existed mainly on paper.|كان إظهار هذه القرارات سبيلًا إلى شرح معنى التصميم، فيما ظل المحرك الكامل قائمًا على الورق في معظمه.
`,quiz:`
What is the main point of the kitchen comparison?|The same physical equipment can follow different suitable procedures.|A machine can make any calculation without directions.|Woven cloth and cooking both require numerical tables.|المطبخ يقابل الآلة والوصفة تقابل الإجراء الذي يمكن تغييره.
What did a human still have to do in this design?|Decide how to express the procedure and supply directions.|Move each part by hand during every operation.|Rebuild the engine each time a new value was needed.|لا بد للإنسان من صياغة خطوات العمل وتزويد الآلة بها.
`},
  {title:['ترجمة اتسعت بالهوامش','A Translation Grows'],figure:{panel:4,caption:['رسم توضيحي لآدا لوفلايس مع أجزاء ميكانيكية وبطاقات مثقوبة، يقرّب فكرة المحرك التحليلي.','An illustration of Ada Lovelace with mechanical components and punched cards, showing ideas behind the Analytical Engine.']},text:`
The opportunity to explain the Engine came through an article by the Italian engineer Luigi Federico Menabrea, whose account followed a presentation Babbage had given in Turin.|أتت فرصة شرح المحرك عبر مقال للمهندس الإيطالي لويجي فيديريكو مينابريا، كُتب في أعقاب عرض قدّمه باباج في تورينو.
Ada translated the article into English and then expanded the project by adding her own explanatory notes.|ترجمت آدا المقال إلى الإنجليزية، ثم وسّعت المشروع بإضافة ملاحظاتها التفسيرية الخاصة.
The translation and notes appeared in 1843, with the notes marked by letters from A to G.|ظهرت الترجمة والملاحظات عام 1843، ورُمز للملاحظات بحروف من A إلى G.
What started as an explanation intended for readers of another language became a much larger account of how to think about the machine.|تحول ما بدأ شرحًا مقصودًا لقارئي لغة أخرى إلى عرض أكبر بكثير لكيفية التفكير في الآلة.
Note G contains a detailed procedure for dealing with Bernoulli numbers, a mathematical sequence that gives the example a specific purpose.|تضم الملاحظة G إجراءً مفصّلًا للتعامل مع أعداد برنولي، وهي متتالية رياضية تمنح المثال هدفًا محددًا.
The procedure matters less as a test of whether a reader knows those numbers than as a demonstration that operations can be arranged for a machine.|تكمن أهمية الإجراء في إظهار إمكان ترتيب العمليات لتنفيذها بآلة، أكثر من اختبار معرفة القارئ بتلك الأعداد.
The reader can follow where values come from, how they change, and why a result must be kept for use in a later operation.|يستطيع القارئ تتبع مصدر القيم وكيف تتغير، ولماذا يجب حفظ ناتج لاستخدامه في عملية لاحقة.
This careful arrangement turns what might otherwise look like one line in a mathematics book into many decisions about particular operations.|يحوّل هذا الترتيب الدقيق ما قد يبدو سطرًا واحدًا في كتاب رياضيات إلى قرارات عديدة بشأن عمليات محددة.
A mathematician might perform some of those steps without writing them down because she already knows how to move from one line to the next.|قد تنفذ عالمة رياضيات بعض تلك الخطوات دون تدوينها لأنها تعرف سلفًا كيف تنتقل من سطر إلى آخر.
The example has to make that movement clear, because nothing in the machine can supply what a person has left out of the directions.|على المثال أن يوضح هذا الانتقال، إذ لا شيء في الآلة يمكنه أن يستكمل ما أغفله الإنسان من التعليمات.
It is possible to appreciate this challenge without carrying out the calculation, simply by looking for what is read, what is changed, and what is kept.|يمكن تقدير هذا التحدي دون إجراء الحساب، بمجرد البحث عما يُقرأ وما يتغير وما يُحتفظ به.
If several actions follow a repeated pattern, the directions have to be precise about how that pattern fits into the larger calculation.|إذا اتبعت عدة إجراءات نمطًا متكررًا، وجب أن تكون التعليمات دقيقة في بيان موضع هذا النمط من الحساب الأكبر.
That kind of explanation is why the notes are often discussed alongside the early history of computer programming.|وهذا النوع من الشرح هو ما يجعل الملاحظات تُناقَش كثيرًا في سياق التاريخ المبكر لبرمجة الحاسوب.
The term code now suggests a piece of software that can be run and tested, but Ada’s published example was written for an engine that had not been completed.|توحي كلمة «شيفرة» اليوم ببرنامج يمكن تشغيله واختباره، لكن المثال الذي نشرته آدا كُتب لمحرك لم يكتمل.
Reading the notes as an explanation of a proposed operation helps us appreciate what they achieved within that limitation.|تساعدنا قراءة الملاحظات بوصفها شرحًا لعملية مقترحة على تقدير ما حققته في حدود ذلك القيد.
`,quiz:`
What made the English publication more than a translation?|Ada added substantial explanatory notes, including a worked procedure.|She omitted the original article and published only a portrait.|She used the finished machine to replace every paragraph with a chart.|أضافت آدا ملاحظات توسّع الشرح، بما فيها إجراء حسابي مفصل.
How does the passage distinguish the 1843 procedure from modern software?|It was documented for a proposed engine rather than run on a finished machine.|It was designed exclusively to draw pictures on a screen.|It dealt with numbers that people today can no longer calculate.|كانت الآلة المقترحة غير مكتملة، في حين يشير البرنامج اليوم عادةً إلى شيفرة تُشغّل وتُختبر.
`},
  {title:['ما وراء جدول الأرقام','Beyond the Table of Numbers'],text:`
Ada’s most interesting step was to ask what the device might do if the quantities it handled could stand for something beyond ordinary numerical calculation.|كانت من أبرز خطوات آدا أن تساءلت عما قد يفعله الجهاز إذا أمكن للكميات التي يعالجها أن ترمز إلى أشياء أبعد من الحساب الرقمي المألوف.
In her notes, she discussed the possibility of work involving music if its relationships could be expressed in a form the engine could manipulate.|ناقشت في ملاحظاتها إمكان استخدام الآلة في عمل يتصل بالموسيقى إذا أمكن التعبير عن العلاقات الموسيقية بصيغة تعالجها.
This was a conditional claim about representation and rules, not an announcement that she or Babbage had taught a machine to compose music.|كان ذلك تصورًا مشروطًا يتعلق بالتمثيل والقواعد، ولم يكن إعلانًا بأن آدا أو باباج علّم آلة تأليف الموسيقى.
The distinction is worth keeping because it shows exactly where the imaginative leap occurred.|ومن الجدير الحفاظ على هذا التمييز لأنه يبين موضع القفزة الفكرية بدقة.
The physical parts remained gears, cards, and mechanisms, but the meaning of the things being processed could depend on how people interpreted them.|ظلت الأجزاء المادية تروسًا وبطاقات وآليات، لكن معنى الأشياء المعالَجة كان يمكن أن يتوقف على كيفية تفسير البشر لها.
Consider a list of numbers that one person understands as musical notes and another reads as quantities in a notebook.|انظر إلى قائمة أعداد يفهمها شخص على أنها نغمات موسيقية، ويقرؤها آخر باعتبارها كميات في دفتر.
The numbers themselves do not announce which interpretation to use, so people must decide what each value represents and how a result should be read.|لا تكشف الأعداد بنفسها عن التفسير المطلوب، فعلى الناس أن يقرروا ما تمثله كل قيمة وكيف يُقرأ الناتج.
This possibility separates working with a representation from working directly with paper, sound, or any other thing the representation is about.|يميّز هذا الاحتمال بين التعامل مع تمثيل لشيء ما والتعامل مباشرة مع الورق أو الصوت أو غيرهما مما يمثله.
It helps explain how a design intended to handle numbers could raise a much wider question about the uses of a machine.|ويساعد في تفسير كيف أمكن لتصميم يقصد التعامل مع الأعداد أن يثير سؤالًا أوسع بكثير حول استخدامات الآلة.
Ada also made a point of leaving responsibility for the instructions with people, rather than assuming the machine could decide for itself what should be done.|وحرصت آدا أيضًا على إبقاء مسؤولية التعليمات على عاتق الناس، بدل افتراض قدرة الآلة على أن تقرر بنفسها ما ينبغي فعله.
She died in 1852, and the full Analytical Engine was never completed in her lifetime.|توفيت عام 1852، ولم يُستكمل المحرك التحليلي كاملًا في حياتها.
Later readers often call her the first computer programmer, a title connected to the published example and the way she explained its operations.|كثيرًا ما يصفها قرّاء لاحقون بأنها أول مبرمجة حاسوب، وهو وصف يتصل بالمثال المنشور وبطريقة شرحها لعملياته.
The title is sometimes debated, in part because Babbage also developed procedures and because their work involved a long exchange of ideas.|يثار نقاش أحيانًا حول هذا الوصف، جزئيًا لأن باباج طوّر إجراءات أيضًا، ولأن عملهما شمل تبادلًا طويلًا للأفكار.
The record leaves enough to admire without asking a title to settle every question about individual contributions.|يترك لنا السجل ما يكفي للإعجاب دون أن نطالب لقبًا بحسم كل سؤال عن إسهام كل فرد.
Ada helped make the design understandable and asked what humans might express through a machine capable of following a general set of rules.|أسهمت آدا في جعل التصميم مفهومًا، وتساءلت عما يستطيع البشر التعبير عنه من خلال آلة قادرة على اتباع مجموعة عامة من القواعد.
`,quiz:`
What condition made the suggestion about music plausible in the notes?|Musical relationships would have to be represented in a form the machine could process.|The engine had to develop a taste for music on its own.|Mechanical gears had to be replaced by an instrument played by Ada.|تصور الموسيقى كان مشروطًا بتمثيل علاقاتها بصيغة يمكن للآلة معالجتها.
Why does the final chapter mention debate about the title “first computer programmer”?|The published notes can be recognised while shared work and earlier procedures are also considered.|Ada did not contribute to the notes she published.|The complete engine played music before the notes appeared.|يُعترف بإسهام الملاحظات مع مراعاة إجراءات باباج والتعاون بينهما.
`},
]);
