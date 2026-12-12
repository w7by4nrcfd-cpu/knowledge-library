export type Conversation = {
  opening:string;
  choices:readonly [
    {label:string;reply:string;prompt:string},
    {label:string;reply:string;prompt:string},
  ];
};
export type StoryActivity = {focus:[number,string][]; listening:[string,string]; conversation:Conversation};
export const storyActivities:Record<string,StoryActivity>={
  'ibn-battuta':{
    focus:[[1,'grown up'],[3,'set out'],[22,'network'],[32,'fall out of favour'],[46,'written account']],
    listening:['استمع لبداية الرحلة. كيف غيّر وجود مسافرين آخرين معنى السفر وحده؟','Listen to the opening. How did the presence of other travellers change what travelling alone meant?'],
    conversation:{opening:'I’m preparing a short museum note. Should it explain why Ibn Battuta left home or how we know about the journey?',choices:[
      {label:'Start with his purpose',reply:'If it began as a pilgrimage, why didn’t he simply go home after Mecca?',prompt:'Explain the original goal and describe one opportunity that travel created.'},
      {label:'Start with the evidence',reply:'We have his account, but an account is not a map. What should we tell visitors?',prompt:'Give one useful detail from the account and explain one reason to check it against another source.'},
    ]},
  },
  'ada-lovelace':{
    focus:[[1,'carry out'],[8,'put to regular use'],[30,'account'],[36,'left out'],[42,'stand for']],
    listening:['لاحظ الفرق بين تعليمات الحساب والآلة التي تنفذها. أيهما يمكن فحصه على الورق؟','Listen for the difference between a procedure and the machine that carries it out. Which can be checked on paper?'],
    conversation:{opening:'We have room for one analogy on the exhibit. Would you explain the Engine through a recipe or through music?',choices:[
      {label:'Use a recipe',reply:'A recipe can be correct and still fail in a kitchen. How does that help us understand the Engine?',prompt:'Distinguish the procedure from the hardware with an example.'},
      {label:'Use music',reply:'How can numbers stand for musical notes without becoming music on their own?',prompt:'Explain the role of rules that connect numbers to something beyond a calculation.'},
    ]},
  },
  'ibn-khaldun':{
    focus:[[7,'court'],[12,'had a stake'],[18,'in its own right'],[26,'hard to verify'],[42,'account']],
    listening:['استمع وانتبه إلى الفرق بين وصف ما حدث وشرح كيف أمكن حدوثه.','Listen for the difference between reporting an event and explaining how it became possible.'],
    conversation:{opening:'A chronicler says that a small city became exceptionally wealthy. What should we examine first?',choices:[
      {label:'Check material conditions',reply:'Suppose the trade records are incomplete. What would count as a useful indirect clue?',prompt:'Name an independent source and explain what its evidence could establish.'},
      {label:'Check the chronicler’s position',reply:'The writer benefited from that ruler’s patronage. Does that make the account useless?',prompt:'Distinguish a possible bias from evidence that an account is actually false.'},
    ]},
  },
  'sun-and-wind':{
    focus:[[4,'take off'],[5,'blew so hard'],[10,'front'],[11,'took the coat off']],
    listening:['كيف يختلف رد المسافر على الريح عن ردّه على الشمس؟ استمع وحدد تغيرًا واحدًا في تصرفه.','How does the traveller react to the Wind and the Sun? Listen for one change in his behaviour.'],
    conversation:{opening:'A friend refuses to put away their phone at dinner. Would you confront them or change the situation?',choices:[
      {label:'Speak to them directly',reply:'They say they’re waiting for a message. How can you make the request gentler?',prompt:'Acknowledge their reason, then suggest one short phone-free period.'},
      {label:'Change the situation',reply:'They stay on their phone even when everyone else puts theirs away. What will you try next?',prompt:'Offer an invitation and explain how it might work better than pressure.'},
    ]},
  },
  'the-last-bus':{
    focus:[[5,'pointed to'],[5,'notice'],[11,'getting on'],[13,'straight']],
    listening:['استمع وحدد المعلومة التي لم يعرفها سامي من هاتفه.','Listen for one piece of information Sami could not get from his phone.'],
    conversation:{opening:'The timetable says the bus comes here, but it has been diverted. Are you trying to catch it now or explain the change to a colleague?',choices:[
      {label:'Catch it now',reply:'You have fifteen minutes. The bridge is close, but there are two ways to reach it.',prompt:'Ask for simple directions and confirm where you should wait.'},
      {label:'Tell my colleague',reply:'Your colleague says the app still names the old stop. What will persuade them?',prompt:'Explain what changed and describe the source you checked.'},
    ]},
  },
  'fox-and-crow':{
    focus:[[3,'into the open'],[5,'fine'],[9,'note'],[13,'stood to gain']],
    listening:['استمع للمديح ولاحظ اللحظة التي يحوّله الثعلب فيها إلى طلب غير مباشر.','Listen to the praise and notice when the Fox turns it into an indirect request.'],
    conversation:{opening:'A stranger praises your work before asking you to share a private draft. How will you respond?',choices:[
      {label:'Ask why they want it',reply:'They say they simply want to admire your work. What could you ask to check their reason?',prompt:'Ask a follow-up and explain what you would share safely.'},
      {label:'Decline politely',reply:'They insist that sharing proves you trust them. How will you maintain the boundary?',prompt:'Decline without accusation, and explain the difference between trust and proof.'},
    ]},
  },
  'the-blue-key':{
    focus:[[1,'took over'],[3,'till'],[9,'charged'],[11,'combination lock']],
    listening:['استمع لتفهم لماذا تغيير مكان المفتاح عطّل عادة القرّاء.','Listen for why moving the key disrupted the readers’ routine.'],
    conversation:{opening:'The community bookshop needs a key system. Should visitors be able to use it independently, or should a neighbour hold the key?',choices:[
      {label:'Keep independent access',reply:'What if someone takes several books and never brings them back?',prompt:'Suggest one safeguard that still leaves the shop easy to use.'},
      {label:'Ask a neighbour to help',reply:'What happens when that neighbour is away at work?',prompt:'Describe a backup arrangement and explain its trade-off.'},
    ]},
  },
  'platform-notebook':{
    focus:[[1,'accounts'],[2,'legible'],[3,'actual one'],[5,'wages lost'],[10,'independently']],
    listening:['استمع وميّز بين الدليل المفيد عن التأخير والمعلومات التي قد تكشف هوية صاحب الدفتر.','Listen for the difference between useful evidence of delays and information that could identify the owner.'],
    conversation:{opening:'As your editor, I need evidence that the delays are serious. Should we use the notebook or look for an independent record?',choices:[
      {label:'Ask permission to use it',reply:'Even with permission, could a pattern in the dates reveal somebody else?',prompt:'Explain which details you would remove and why.'},
      {label:'Check the operator’s records',reply:'Those records show minutes lost, but not what people lost because of them.',prompt:'Explain how you would gather first-hand experience ethically.'},
    ]},
  },
  'library-after-rain':{
    focus:[[3,'slips of paper'],[5,'put off'],[6,'go ahead'],[6,'covered courtyard'],[7,'set up']],
    listening:['ما الفرق بين تأجيل اللقاء وتغيير مكانه؟ استمع لاقتراح الجار ثم رد نورة.','Compare putting off the meeting with moving it. Listen for the neighbour’s suggestion and Noura’s response.'],
    conversation:{opening:'The reading room is closed after a leak. Families are already on their way. What should we do?',choices:[
      {label:'Move the meeting outside',reply:'Some families may go to the old entrance. How will you help them find the new spot?',prompt:'Describe the new location and give one practical instruction.'},
      {label:'Suggest a later meeting',reply:'A few families cannot come later. Could we offer them something today?',prompt:'Propose a short activity with the dry books and explain how it helps.'},
    ]},
  },
  'the-lighthouse':{
    focus:[[2,'service life'],[3,'on those terms'],[5,'turning beam'],[7,'limit'],[14,'saving']],
    listening:['حدّد فائدةً للمنارة غابت عن التقرير الأول. كيف تغيّر تقدير القرار بعد ظهورها؟','Identify a benefit missing from the first report. How did it change the decision?'],
    conversation:{opening:'The old lighthouse is expensive. Would you argue to retain it or to replace it?',choices:[
      {label:'Argue to retain it',reply:'The engineer says a smaller lamp would help the same coastal users. What needs to be tested?',prompt:'State which benefit must be preserved and how you would test it.'},
      {label:'Argue to replace it',reply:'The original report only counted ships. How will you avoid making the same mistake?',prompt:'Identify overlooked users and explain one decision criterion.'},
    ]},
  },
};
