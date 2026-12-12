import {contextualEntries} from './reading-context';
import {lexicon} from './lexicon';
import {historyGlosses} from './history/word-meanings';
import {stories,type Story,type StorySentence} from './stories';

export const normalizeReadingWord=(word:string)=>word.toLowerCase().replaceAll('’',"'");
export function readingTokens(text:string) {
  const pieces: {text:string;index:number;word?:string}[]=[];
  let start=0;
  for(const match of text.matchAll(/[a-z]+(?:[’'-][a-z]+)*/gi)) {
    const index=match.index;
    if(start<index) pieces.push({text:text.slice(start,index),index:start});
    pieces.push({text:match[0],index,word:normalizeReadingWord(match[0])});
    start=index+match[0].length;
  }
  if(start<text.length) pieces.push({text:text.slice(start),index:start});
  return pieces;
}
function glossary(source:string) {
  return Object.fromEntries(source.trim().split(/\s*\|\s*/).filter(Boolean).map(entry=>entry.trim().split('=',2))) as Record<string,string>;
}
const shared=glossary(`
a=أداة تنكير قبل اسم مفرد|an=أداة تنكير قبل صوت متحرك|the=أداة التعريف «الـ»|and=و|or=أو|but=لكن|so=لذلك / إلى هذه الدرجة|if=إذا / فيما لو|as=كما / حين / بصفته|at=عند / في|to=إلى / أداة قبل مصدر الفعل|of=من / للدلالة على الإضافة|in=في|on=على / في|for=لـ / من أجل|with=مع / بواسطة|without=من دون|between=بين|against=في مواجهة / مقابل|from=من|by=بواسطة / بحلول / بجانب|about=عن / بشأن|it=هو أو هي لغير العاقل|its=الخاص به / بها|he=هو|she=هي|her=لها / الخاص بها|his=له / الخاص به|him=إيّاه / له|they=هم / هما|them=هم / عنهما|their=خاصتهم|who=مَن / الذي|which=أيّ / الذي|where=حيث / أين|what=ما / ماذا|that=أنّ / ذلك / الذي|this=هذا|those=تلك / أولئك|these=هؤلاء / هذه|how=كيف|when=عندما / متى|while=بينما / في أثناء|would=سوف (في سياق ماضٍ أو افتراضي)|could=استطاع / كان يمكن أن|had=كان قد / كان لديه|has=لديه / أداة للمضارع التام|have=يملك / أداة للمضارع التام|was=كان|were=كانوا / كانا (ماضي be)|been=كان (التصريف الثالث من be)|be=يكون|did=فعل / فعل مساعد للماضي|is=يكون / هو|are=يكونون / صيغة الجمع من be|not=أداة نفي|no=لا / لا يوجد|one=واحد / بديل عن اسم مفرد|ones=بديل عن اسم جمع سبق ذكره|any=أيّ|all=جميع|someone=شخص ما|anyone=أيّ شخص|nobody=لا أحد|everyone=الجميع|every=كلّ|each=كلّ واحد|neither=لا هذا ولا ذاك|both=كلاهما|whether=ما إذا|until=حتى|then=ثم|than=من (في المقارنة)|more=أكثر|less=أقل|only=فقط|even=حتى|yet=لكن / مع ذلك|already=بالفعل|also=أيضًا|there=هناك|which=أيّ / الذي|because=لأن|though=مع أن|never=أبدًا|still=ما زال / ومع ذلك|just=فقط / بالضبط|rather=بالأحرى|up=إلى الأعلى|down=إلى الأسفل|out=إلى الخارج|off=بعيدًا / للإطفاء أو الإزالة مع الفعل|back=عائدًا / إلى الخلف|over=فوق / عبر|beside=إلى جانب|beneath=تحت|under=تحت|inside=بداخل|outside=في الخارج / خارجي|above=أعلى|below=أسفل|behind=خلف|through=عبر|around=حول|near=قرب|into=إلى داخل|along=على امتداد|before=قبل|after=بعد|later=لاحقًا|first=الأول / أولًا|last=الأخير|next=التالي|some=بعض|many=كثيرون|most=معظم|much=كثيرًا / بمقدار كبير|far=بعيدًا|few=قليل|anyone=أيّ شخص|something=شيء ما|nothing=لا شيء|might=قد / ربما|without=دون|on=على / في|for=من أجل
`);
const specific=glossary(`
noura=نورة (اسم علم)|stories=قصص|unlocked=فتح بالمفتاح|neighbourhood=حي|library=مكتبة|rain=مطر|thin=رفيع|line=خيط|water=ماء|lowest=السفلي|shelf=رف|dry=جافة|marked=ميّزت|slips=قصاصات|paper=ورق|afternoon=بعد الظهر|reading=قراءة|group=مجموعة|due=مقرر|hour=ساعة|neighbour=جار|meeting=لقاء|roof=سقف|fixed=أُصلح|agreed=وافقت|close=يغلق|room=غرفة|covered=مسقوف|courtyard=فناء|tables=طاولات|box=صندوق|picture=صورة|outside=في الخارج|page=ورقة|usual=معتاد|repairs=إصلاحات|stayed=بقيت|ran=سال|again=مجددًا|check=يفحص|kept=حافظ|until=حتى|

scheduled=مجدول|north=شمالي / الشمال|wind=ريح|sun=شمس|arguing=يتجادلان|stronger=أقوى|traveller=مسافر|walking=يسير|narrow=ضيق|road=طريق|two=اثنان|hills=تلال|wore=كان يرتدي|thick=سميك|coat=معطف|morning=صباح|cold=بارد|suggested=اقترحت / اقترح|simple=بسيط|test=اختبار|winner=الفائز|whoever=أيًّا مَن / مَن يستطيع|make=يجعل|blew=هبّت|hard=بقوة / بشدة|dust=غبار|rose=تصاعد|held=أمسك|tightly=بإحكام|bent=أحنى|head=رأس|time=وقت / مرة بحسب السياق|pulled=شدّ|closer=أقرب|body=جسد|asked=سأل / طلب|try=يحاول|cloud=سحابة|warmed=دفّأت|slowly=ببطء|stopped=توقف|wall=جدار|drank=شرب|water=ماء|opened=فتح|front=الجزء الأمامي|steps=خطوات / درجات بحسب السياق|took=أخذ|carried=حمل|arm=ذراع|surprised=مندهش|won=فاز|making=إحداث / صنع|noise=ضجيج|continued=واصل|knowing=معرفة / يعلم|part=جزء|contest=مسابقة
|sami=سامي (اسم علم)|finished=أنهى أو اكتمل|day=يوم|shop=متجر / ورشة بحسب السياق|walked=سار مشيًا|bus=حافلة|stop=موقف / يتوقف|village=قرية|fog=ضباب|covered=غطّى|mountains=جبال|shops=محال|opposite=المقابل|side=جانب|closing=الإغلاق / توشك على الإغلاق|phone=هاتف|showed=أظهر|arrive=يصل|seven=سبعة|ten=عشرة|passed=مرّ|stopping=التوقف|thought=ظنّ|seen=رآه (التصريف الثالث من see)|woman=امرأة|carrying=تحمل|bread=خبز|pointed=أشارت|said=قال / أفاد|buses=حافلات|using=يستخدم / باستخدام|old=قديم|workers=عمّال|repaired=أصلحوا|checked=تحقّق / نظر إلى|watch=ساعة يد / يراقب|fifteen=خمسة عشر|offered=عرض|show=يبيّن / يدلّ|reached=وصل إلى|other=الآخر|headlights=مصابيح أمامية للمركبة|appeared=ظهر / بدا|photo=صورة|new=جديد|colleagues=زملاء|waited=انتظر|sent=أرسل|closed=أغلق / مغلق|door=باب|evening=مساء|left=غادر / ترك|five=خمسة|early=مبكرًا|straight=مباشرةً / في خط مستقيم
|crow=غراب|settled=استقرّ|branch=غصن|piece=قطعة|cheese=جبن|found=وجد|farm=مزرعة|fox=ثعلب|noticed=لاحظ|ground=الأرض|knew=كان يعرف|calling=ينادي / نداء|achieve=يحقق|instead=بدلًا من ذلك|open=مكان مكشوف / مفتوح|praised=أشاد بـ|shine=لمعان|crow's=الخاص بالغراب|feathers=ريش|heard=سمع|foxes=ثعالب|birds=طيور|kept=أبقى / احتفظ|beak=منقار|however=لكن / مع ذلك|doubted=شكّ|tell=يميّز / يخبر|fine=بارع / ممتاز|singer=مغنٍّ|ordinary=عادي|hearing=سماع|single=واحد فقط|note=نغمة / ملاحظة بحسب السياق|spoke=تكلّم|merely=فقط|discussing=يناقش|question=سؤال / مسألة|interested=أثار اهتمامه|years=سنوات|directly=مباشرة|ask=يسأل / يطلب|sing=يغنّي|words=كلمات|sounded=بدا عند سماعه|like=مثل|trick=حيلة|praise=مديح|wanted=أراد|give=يعطي|answer=إجابة / يجيب|fell=سقط|caught=التقط|thanked=شكر|answering=الإجابة عن|really=حقًا / في الواقع|disappeared=اختفى|trees=أشجار|once=مرة واحدة|talking=يتحدث|careful=حذر|watched=راقب|stranger=غريب|prove=يثبت
|mariam=مريم (اسم علم)|uncle's=الخاص بالعم|bookshop=مكتبة لبيع الكتب|week=أسبوع|moved=انتقل|abroad=إلى الخارج|expecting=متوقعًا / توقعت|learn=يتعلّم|business=عمل تجاري|carefully=بعناية|labelled=عُلّم أو عُنون|files=ملفات|counted=عدّ / حسب|cash=نقود|blue=أزرق|windowsill=حافة النافذة|assumed=افترض|put=وضع|drawer=درج|till=صندوق النقد|following=التالي|people=أشخاص / ناس|mention=ذِكر|person=شخص|spotted=لمح|teenager=مراهق|sitting=جالس|bag=حقيبة|full=ممتلئ|paperbacks=كتب بأغلفة ورقية مرنة|told=أخبر|customers=زبائن|books=كتب|small=صغير|shut=أغلق|uncle=عمّ أو خال|trusted=وثق بـ|readers=قرّاء|work=العمل|too=جدًا في تركيب too late|visit=يزور|during=أثناء / خلال|understood=فَهِمَ|why=لماذا|bringing=إحضار / إدخال|disrupted=عطّل|rarely=نادرًا ما|needed=احتاج|worried=خشي / قلق|leaving=ترك|tempt=يغري|take=يأخذ|entire=كامل|collection=مجموعة|local=محلي|help=يساعد|fit=يركّب|combination=تركيبة / مجموعة أرقام|wrote=كتب|come=يأتي|regular=دائم / منتظم|reader=قارئ|contained=احتوى|useful=مفيد|instructions=تعليمات|sometimes=أحيانًا
|leila=ليلى (اسم علم)|spent=أمضى|three=ثلاثة|months=أشهر|collecting=يجمع|accounts=روايات / إفادات|delays=تأخيرات|newspaper=صحيفة|wedged=منحشر بإحكام|bench=مقعد طويل|four=أربعة|damp=رطب|edges=أطراف / حواف|dates=تواريخ|times=أوقات|entry=قيد / تدوينة|often=غالبًا|brief=موجز|remark=ملاحظة|seemed=بدا|precisely=بالضبط|article=مقال|lacked=افتقر إلى|notes=ملاحظات|gradually=تدريجيًا|shifted=تحوّل|train=قطار|details=تفاصيل|appointments=مواعيد|missed=فاتت / فاته|wages=أجور|lost=مفقود / خسره|arrangements=ترتيبات|made=أعدّ / جَعَلَ بحسب السياق|child=طفل|distinction=التمييز / الفرق|private=خاص|diary=مذكّرات شخصية|considered=فكّر في|extracting=استخراج|discarding=استبعاد|rest=الباقي|list=قائمة|reveal=يكشف|travelled=سافر|regularly=بانتظام|way=سبيل / طريقة|writer=كاتب|noted=دوّن|complete=كامل|therefore=لذلك|commuter's=الخاص بشخص يتنقل يوميًا للعمل|worst=الأسوأ|evenings=أمسيات|staff=طاقم العمل|operator=الشركة المشغلة|recorded=سجّل|arrivals=مواعيد الوصول|form=صيغة / شكل|independently=بصورة مستقلة|employee=موظف|gave=أعطى|reference=مرجع|operator's=الخاص بالشركة المشغلة|explained=شرح|same=نفسه|across=عبر / على مدى|several=عدة|published=منشور / نُشر|eventually=في نهاية المطاف|used=استخدم|verified=تمّ التحقق منه|figures=أرقام|invited=دعا|affected=متضرر أو متأثر|passengers=ركاب|describe=يصف|experiences=تجارب|own=الخاص بـ|name=اسم|discovered=اكتشف|written=كتب (التصريف الثالث من write)|retained=احتفظ بـ|raised=أثار|whose=لمن / الخاص بمَن|reported=أعلن / أبلغ
|harbour=مرفأ|committee=لجنة|proposed=اقترح|lighthouse=منارة|thorough=شامل ودقيق|hardly=بالكاد|challenge=يعترض على / يتحدى|costs=تكاليف|documented=موثّق|approaching=يقترب من|end=نهاية|commercial=تجاري|ship=سفينة|navigation=ملاحة|decision=قرار|almost=تقريبًا / كاد|inevitable=حتمي|mina=مينا (اسم علم)|youngest=الأصغر سنًا|attended=حضر|public=عام|questions=أسئلة|came=جاء|piloted=قاد سفينة أو طائرة|man=رجل|delivered=أوصل|parcels=طرود|turning=دوّار|beam=شعاع|delivered=سلّم / أوصل|parcels=طرود|coastal=ساحلي|track=مسار|night=ليل|nurse=ممرّض / ممرّضة|quietly=بهدوء|added=أضاف|light=ضوء|stretch=جزء ممتد من الطريق|established=أثبت|indispensable=لا غنى عنه|exposed=كشف|limit=حدّ / قصور|defined=حدّد|users=مستخدمون|treated=تعامل مع|instrument=أداة|ships=سفن|benefits=منافع|accordingly=على هذا الأساس|engineer=مهندس|cheapest=الأقل تكلفة|retain=يبقي / يحتفظ|keeping=الإبقاء على|maritime=بحري|smaller=أصغر|lamp=مصباح|timer=مؤقت|change=تغيير|meant=عنى|future=مستقبلي|reports=تقارير|functions=وظائف|older=أقدم|records=سجلات|placed=وضع / أدرج|stormy=عاصف|returned=عاد|dusk=غسق|narrower=أضيق|powerful=قوي|committee's=الخاص باللجنة|amended=معدّل|earlier=سابق|impossible=مستحيل|see=يرى / يلاحظ
`);
const phrases=glossary(`
take off=يخلع|took off=خلع|came out=خرجت|take the coat off=يخلع المعطف|took the coat off=خلع المعطف|turned out=تبيّن|calling for=المطالبة بـ|handed=سلّم|at first=في البداية|at last=أخيرًا|grew tired=تعبت|grew stronger=اشتدت|in full view=على مرأى من الجميع|went first=بدأت أولًا|take over=يتولى|took over=تولت|left it behind=تركه أو نسيه|used to=كان معتادًا على|business hours=ساعات العمل|pick up=يأخذ / يحصل على|take up=يبدأ بممارسة|took a photo=التقط صورة|closing time=وقت الإغلاق|went badly=سارت على نحو سيئ|looked away=صرف نظره|paid attention=انتبه|stood to gain=كان يمكن أن يستفيد|cared about=اهتم بـ|settle the matter=يحسم المسألة|just as=في اللحظة نفسها التي|getting on=الصعود إلى الحافلة|drove away=انطلق مبتعدًا|switching off=إطفاء|service life=عمر تشغيلي|in service=قيد التشغيل|as a spare=على سبيل الاحتياط|on those terms=وفق تلك المعايير|felt equipped=شعر بأنه مؤهل|drive home=طريق العودة بالسيارة إلى المنزل|set out=انطلق|grown up=نشأ|went on=واصل|move on=يواصل السير|changed hands=انتقلت ملكيتها|fall out of favour=يفقد الحظوة|on his own=بمفرده|out of tangier=خارج طنجة|in advance=مسبقًا|worked on=عمل على|by hand=يدويًا|carry out=ينفّذ|carry it out=ينفّذه|stand for=يرمز إلى|left out=أغفل|kept for use=حُفظ للاستخدام|in its own right=قائم بذاته|in their own right=قائمة بذاتها|ruling house=أسرة حاكمة|took place=حدث|had a stake=كانت له مصلحة|look at=ينظر إلى|alongside=إلى جانب
`);
const historicalTerms=glossary(historyGlosses);
const originalTerms=glossary(lexicon.join('|'));
const overrides:Record<string,Record<string,string>>={
  'the-last-bus-s4':{passed:'مرّت الحافلة'},
  'sun-and-wind-s4':{could:'يستطيع في هذا الاختبار'},
  'fox-and-crow-s4':{flatter:'يتملّق / يفرط في المديح لغرض'},
  'fox-and-crow-s2':{calling:'يطالب بالحصول عليه'},
  'fox-and-crow-s5':{tell:'يميّز بين شخصين',fine:'بارع في الغناء',note:'نغمة موسيقية'},
  'fox-and-crow-s9':{note:'نغمة موسيقية',straight:'مباشرةً دون انحراف'},
  'the-blue-key-s6':{steps:'درجات السلم'},
  'the-blue-key-s11':{combination:'رمز رقمي للقفل',fit:'يركّب القفل'},
  'platform-notebook-s2':{damp:'رطب قليلًا بفعل المطر',legible:'يمكن قراءة كتابته'},
  'platform-notebook-s3':{set:'وضع للمقارنة',actual:'الفعلي، مقابل المخطط',one:'تشير إلى موعد الوصول',margin:'هامش الصفحة'},
  'platform-notebook-s6':{transport:'النقل العام'},
  'platform-notebook-s13':{print:'الصحيفة المطبوعة / النشر'},
  'the-blue-key-s9':{charged:'فرض رسومًا'},
  'the-lighthouse-s5':{track:'المسار الضيق الساحلي'},
  'the-lighthouse-s6':{stretch:'الجزء الأخير من الطريق'},
  'the-lighthouse-s10':{spare:'قطعة احتياطية جاهزة للاستخدام'},
  'the-lighthouse-s14':{saving:'المبلغ الذي جرى توفيره'},
};

export type ReadingWord={id:string;term:string;meaning:string;storyId:string;example:string;sentenceId:string;contextual:boolean;alternatives:string[]};
const phraseEntries=Object.entries(phrases).map(([term,meaning])=>({term,meaning,words:term.split(' ')})).sort((a,b)=>b.words.length-a.words.length);
type WordIndex = {occurrences:Record<string,ReadingWord>; cards:Record<string,ReadingWord>};
const cardKey=(story:string,term:string,sentence?:string)=>'reading:'+story+':'+term.replaceAll(' ','-')+(sentence?':'+sentence:'');
function makeIndex(editorial:boolean){
  const occurrences:WordIndex['occurrences']={};
  const cards:WordIndex['cards']={};
  for(const story of stories) for(const sentence of story.sentences) {
    const tokens=readingTokens(sentence.english).filter(token=>token.word);
    const consumed=new Set<number>();
    for(let i=0;i<tokens.length;i++) {
      if(consumed.has(i)) continue;
      const {index,word}=tokens[i];
      if(!word) continue;
      const match=(words:string[])=>words.every((part,j)=>tokens[i+j]?.word===part)&&
        !tokens.slice(i,i+words.length-1).some((part,j)=>!/^[\s]+$/.test(sentence.english.slice(part.index+part.text.length,tokens[i+j+1].index)));
      const reviewed=editorial?contextualEntries[sentence.id]?.find(item=>match(item.words)):undefined;
      const local=overrides[sentence.id]?.[word];
      const phrase=local?undefined:phraseEntries.find(({words})=>words.every((part,j)=>tokens[i+j]?.word===part)&&!tokens.slice(i,i+words.length-1).some((part,j)=>!/^[\s]+$/.test(sentence.english.slice(part.index+part.text.length,tokens[i+j+1].index))));
      const expression=reviewed??phrase;
      const term=expression?.term??word;
      const meaning=reviewed?.meaning??local??phrase?.meaning??specific[word]??shared[word]??historicalTerms[word]??originalTerms[word];
      if(!meaning) continue;
      const id=cardKey(story.id,term,reviewed||local?sentence.id:undefined);
      const entry={id,term,meaning,storyId:story.id,example:sentence.english,sentenceId:sentence.id,
        contextual:!!(reviewed||local||phrase),alternatives:reviewed?.alternatives??[]};
      cards[id]??=entry;
      const size=expression?.words.length??1;
      for(let j=0;j<size;j++) {
        occurrences[sentence.id+':'+tokens[i+j].index]=entry;
        consumed.add(i+j);
      }
    }
  }
  return {occurrences,cards};
}
const legacy=makeIndex(false);
const index=makeIndex(true);
const compatibility=Object.fromEntries(Object.entries(legacy.cards).map(([id,card])=>{
  const sentence=stories.find(story=>story.id===card.storyId)?.sentences.find(item=>item.id===card.sentenceId);
  const matching=sentence&&readingTokens(sentence.english).find(item=>legacy.occurrences[sentence.id+':'+item.index]?.id===id);
  const corrected=sentence&&matching&&index.occurrences[sentence.id+':'+matching.index];
  return [id,corrected?{...corrected,id}:card];
}));
export const storyCards={...compatibility,...index.cards};
export const wordAtSentence=(word:ReadingWord,sentenceId?:string)=>{
  const sentence=stories.find(story=>story.id===word.storyId)?.sentences.find(item=>item.id===sentenceId);
  return sentence?{...word,example:sentence.english}:word;
};
export const storyWord=(sentence:StorySentence,position:number)=>index.occurrences[sentence.id+':'+position];
export const readingWordCount=(story:Story)=>story.sentences.reduce((count,sentence)=>count+readingTokens(sentence.english).filter(token=>token.word).length,0);
const readingPace={B1:95,B2:110,C1:125};
export const readingMinutes=(story:Story)=>Math.max(1,Math.ceil(readingWordCount(story)/readingPace[story.level]));
