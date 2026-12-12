// Editorial decisions for ambiguous words and expressions. Sentence IDs are stable across editions.
const entries:Record<string,string>={
  'ibn-battuta': `
1|left=غادر~رحل عن|grown up=نشأ~ترعرع
3|set out=انطلق في الرحلة|companion=رفيق سفر
8|went on=تابع سفره إلى
9|took=سلك|led him through=مرّ به عبر
22|field of study=مجال الدراسة|network=شبكة معارف
25|account=روايته للرحلة~وصفه لما شاهده
27|interests=اهتمامات
28|took=قادت
29|court=بلاط السلطان~حاشية السلطان
32|court=بلاط السلطان|fall out of favour=يفقد حظوته لدى السلطان
36|took work=عمل مجددًا
37|account=روايته للرحلة
38|hard=صعب|check against=يقارن للتحقق من
40|account=رواية الرحلة|leaving open questions=يترك أسئلة بلا حسم
44|court=بلاط الحاكم
45|account=رواية الرحلة
46|came back=عاد|written account=رواية مكتوبة عن الرحلة~وصف مكتوب
49|place in order=يرتّب زمنيًا
50|account of travel=سرد لأحداث الرحلة~وصف لرحلة
`,
  'ada-lovelace': `
1|carry out=ينفّذ|by hand=يدويًا
2|in her teens=في سن المراهقة|interest=اهتمام
8|paid for=يُموَّل|put to regular use=يوضع قيد الاستخدام المنتظم
13|hold=يخزّن|carry out=ينفّذ
18|carry it out=تنفّذ الإجراء
22|right=المناسب
23|arrangement=الترتيب التقني
25|hard=الصعب|steps=خطوات الإجراء
27|account=مقاله الذي يشرح المحرّك~وصفه|given=قدّم عرضًا
28|notes=ملاحظات توضيحية
29|notes=ملاحظات مكتوبة
30|account=شرح موسّع~عرض تفصيلي
36|left out=حذف من التعليمات~أغفل
37|carrying out=إجراء الحساب
38|fits into=يندرج ضمن
39|notes=ملاحظاتها
41|notes=ملاحظات آدا|proposed=مقترَح
42|stand for=ترمز إلى
43|notes=ملاحظاتها|form=صيغة
47|musical notes=نغمات موسيقية~علامات موسيقية بحسب المقصود
56|set of rules=مجموعة قواعد
`,
  'ibn-khaldun': `
6|courts=بلاطات الحكّام
7|court=بلاط الحاكم|carried out=نفّذوا الأوامر
9|interests=مصالح
12|had a stake=كانت له مصلحة|account=رواية للأحداث
16|court politics=سياسة البلاط
18|in its own right=قائم بذاته~تُقرأ لقيمتها المستقلة|work=مؤلَّف
21|account=الرواية
23|took place=جرت~حدثت
24|cases=حالات
26|account=رواية|hard to verify=يصعب التحقق منه~عسير التحقق
34|take over=يسيطر على|ruling house=أسرة حاكمة
37|raised=نشؤوا|secure=مستقرة وآمنة
38|call for=يتطلّب|take control=يسيطر
39|in their own right=إنجازات قائمة بذاتها
42|account=عرض تفسيري~تفسير ابن خلدون
43|holding it=الاحتفاظ بالسلطة
47|account=روايته للقاء
51|hold both questions open=يبقي السؤالين بلا حسم
54|court arrangements=ترتيبات الحكم في البلاط
`,
  'sun-and-wind': `
5|blew so hard=هبّت بقوّة شديدة
6|against=في مواجهة
10|front=مقدّمة المعطف
11|took the coat off=خلع المعطف|over his arm=على ذراعه
`,
  'the-last-bus': `
5|pointed to=أشارت إلى|notice=إعلان معلَّق
11|getting on=صعود الحافلة|took a photo=التقط صورة
13|left=غادر|straight=مباشرةً
`,
  'fox-and-crow': `
3|into the open=إلى مكان مكشوف
5|fine=بارع في الغناء|note=نغمة موسيقية
6|as if=كما لو
9|note=نغمة موسيقية|straight down=عموديًا إلى أسفل
13|paid attention=انتبهت|stood to gain=كان يمكن أن يستفيد~ما الذي قد يكسبه
`,
  'the-blue-key': `
1|took over=تولّت إدارة|bookshop=مكتبة لبيع الكتب
3|left it behind=نسيه وتركه|till=صندوق النقد
9|charged=فرض رسومًا على
10|in full view=على مرأى الجميع|still=مع ذلك
11|fit=يركّب|combination lock=قفل برمز رقمي
`,
  'platform-notebook': `
1|accounts=إفادات المسافرين~رواياتهم|platform=رصيف القطار
2|legible=سهل القراءة|still=ظلّت
3|entry=تدوينة|actual one=موعد الوصول الفعلي|margin=هامش الصفحة
5|shifted=انتقلت في موضوعها|wages lost=أجور خُسرت
7|rest=بقية المعلومات|reveal=يكشف هوية
8|tell=يعرف على وجه اليقين|went badly=سارت على نحو سيئ
10|operator=الشركة المشغلة للقطار|independently=من مصدر مستقل
`,
  'library-after-rain': `
1|unlocked=فتح بالمفتاح|neighbourhood=الحي
2|ran down=سال إلى أسفل|lowest shelf=الرف السفلي
3|damp=رطبة|slips of paper=قصاصات من الورق
4|was due to arrive=كان مقررًا أن تصل
5|put off=يؤجّل
6|go ahead=تستمر كما هو مقرر|covered courtyard=فناء مسقوف
7|set up=جهّز|brought out=أخرجوا
8|tell a dry page from a damp one=يميّز ورقة جافة من ورقة رطبة
9|by the end=بحلول نهاية
10|stayed closed=بقيت مغلقة
`,
  'the-lighthouse': `
2|service life=العمر التشغيلي|carried=كان يحمل على متنه
3|on those terms=وفق تلك المعايير
5|turning beam=شعاع المنارة الدوّار|track=المسار الساحلي
7|account=إفادة~رواية شاهد|limit=قصور في التقييم
8|treated=نظر إليه بوصفه|accordingly=بناءً على ذلك
12|beam=شعاع المنارة
14|saving=المبلغ الموفّر|amended=المعدَّل بعد المراجعة
`,
};

export const contextualEntries=Object.fromEntries(Object.entries(entries).flatMap(([story,lines])=>
  lines.trim().split('\n').map(line=>{
    const [sentence,...glosses]=line.split('|');
    return [story+'-s'+sentence,glosses.map(gloss=>{
      const [term,meaning]=gloss.split('=');
      const [primary,...alternatives]=meaning.split('~');
      return {term,words:term.split(' '),meaning:primary,alternatives};
    }).sort((a,b)=>b.words.length-a.words.length)];
  })));
