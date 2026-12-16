/* =====================================================================
 *  The Last Translation —— 游戏内容数据文件（只改这个文件就能换内容）
 * ---------------------------------------------------------------------
 *  这里放：故事、主角、怪物名字、每关场景、15道题、结局、彩蛋。
 *  （如果以后要加临时内容，可以写上【占位】方便查找。）
 *
 *  台词格式（intro / outro / ending 里的每一行）：
 *    '一句普通旁白'
 *    { speaker: '说话人', text: '台词' }
 *
 *  题目格式（每题都可以加 task: 'Task 1：Identify' 作为小标题，explain: '答对后显示的解释'）：
 *    ① 选择题：{ type: 'choice', question: '题目', options: ['A','B','C','D'], answer: 0 }
 *            answer 填正确选项的序号：0=A, 1=B, 2=C, 3=D（选项可以 2~4 个）
 *    （按 Xina 的要求，目前全部题目都用选择题。下面 ②③④ 打字题的格式仍然支持，需要时可以用）
 *    ② 填空题（精确答案）：{ type: 'input', question: '题目', answers: ['答案1','答案2'] }
 *            比较时忽略大小写、空格和标点。
 *    ③ 填空题（关键词）：{ type: 'input', question: '题目', keywords: ['词1','词2','词3'], minKeywords: 2 }
 *            玩家的回答里包含至少 minKeywords 个关键词就算对。适合"重新翻译这句话"这类题。
 *    ④ 开放题（不判对错）：{ type: 'open', question: '请解释你的理由', minLength: 10 }
 *            写满 minLength 个字就通过，玩家写的内容会在结局画面展示（可以截图给老师看）。
 *  答错时会依次显示本关的 hints[0]、hints[1]。
 *
 *  场景主题 theme 可选：'library' 档案室 / 'culture' 旧照片红房间 / 'hospital' 灰白审讯室 / 'lab' 电脑实验室 / 'void' 虚空审判室 / 'school' 教室 / 'forest' 森林
 *  怪物类型 type 可选：'stalker' / 'wanderer' / 'statue'（见下面 monsters 的说明）
 * ===================================================================== */
window.GAME_DATA = {
  title: 'THE LAST TRANSLATION',
  subtitle: '最后的翻译',

  protagonist: { name: '你' },

  // 全局数值（一般不用改）
  settings: {
    devMode: false,         // 测试模式：true = 任何答案都算对。正式版为 false；在设置里输入测试兑换码可以在本机开启
    maxHp: 5,               // 最大血量
    wrongAnswerDamage: 0.5, // 答错扣几滴血（半颗心），译稿会飞到地图另一个地方
    monsterDamage: 1,       // 被怪物碰到扣几滴血
    invulnSeconds: 3,       // 受伤后几秒内无敌（角色闪烁）
    batteryDrainPerSec: 5,  // 手电每秒耗电（满电 100 → 一直开着大约 20 秒用完）
    monsterCryGap: [14, 26],     // 怪物叫声间隔（秒）：每次叫完，所有怪物都要等这么久才会再叫
    wrongAnswerAlertsMonsters: true, // 答错时怪物会听到声音赶过来
  },

  // 三种怪物行为。名字和介绍可以随便改，behavior 不要改。speed = 追你时的速度（每往后一关 +2）
  monsters: {
    stalker:  { name: '失语者', behavior: 'stalker',  speed: 66, desc: '看见你就会追上来。关掉手电、绕开它的视线可以甩掉它。' },
    wanderer: { name: '误译体', behavior: 'wanderer', speed: 72, desc: '动作迟缓，在黑暗里游荡。听到奔跑声就会扑过来。' },
    statue:   { name: '凝视者', behavior: 'statue',   desc: '被手电照着时一动不动。一旦移开光线，它会飞快靠近；拉开足够距离才会放弃追你。',
                detect: 300,     // 距离多近（像素，1格=32）开始追你，不需要看见你
                lose: 520,       // 拉开多远才甩掉它
                speed: 52,       // 手电开着但没照到它时的速度（主角走路 108，冲刺 165；追猎者 66，游荡者 72）
                speedDark: 60 }, // 手电关掉/没电时的速度（稍快一点）
  },

  // 开场：先显示一封邮件，再显示 intro 旁白
  email: {
    from: '(未知寄件人)',
    subject: 'Unfinished Translation Project',
    body: [
      'Congratulations. You have been selected to complete the unfinished translation project.',
      'There are five files waiting for your approval.',
      'Complete all five files before the system shuts down.',
      'Remember...',
      'One wrong translation can change everything.',
    ],
  },
  intro: [
    '十年前，大学曾经设立一间秘密翻译实验室，专门负责处理各种重要的双语文件。',
    '某一天，一名负责最终审核的翻译员在实验室里神秘失踪。从那天开始，实验室便被永久封锁。',
    '传闻，每当午夜来临，实验室的电脑就会自动启动，并出现一份尚未完成的翻译文件。',
    '更诡异的是，文件里的翻译错误似乎会不断改变。',
    '而今晚，你收到了那封邮件。',
    '【操作】左边摇杆移动；右边按钮：互动 / 冲刺 / 手电。每个 Station 找到 3 份发光的文件，修复翻译就能拼出钥匙，打开出口。',
  ],
  // 开场每句对话后面的像素背景（js/story.js）：大学夜景、封锁的门、午夜电脑、错误的翻译、收到邮件
  introScenes: ['campus', 'sealed', 'midnight', 'glitch', 'mail', 'mail'],

  levels: [
    {
      name: 'Station 1 · 语境危机 Contextual Translation',
      room: '档案室：被篡改的讯息',
      theme: 'library',
      introScenes: ['stamp', 'wall|"The words are correct,|but the meaning is wrong."', 'cabinet'],   // 开头每句对话的小插图（js/story.js）
      outroScenes: ['cabinetOpen'],
      mazeW: 8, mazeH: 6,        // 迷宫大小（格子数），越大越难
      timeLimit: 400,            // 限时（秒）
      guide: true,               // 是否显示指向目标的小箭头
      monsters: [{ type: 'wanderer', count: 1 }],
      items: { battery: 1, medkit: 1 },
      intro: [
        '你走进第一间档案室。桌上的翻译文件都被打上了红色的 ERROR 印章。',
        '墙上留着一句话：\n"The words are correct, but the meaning is wrong."',
        '找出真正的意思，才能打开档案柜。',
      ],
      hints: ['Pay attention to the surrounding sentences.', 'Do not translate the word in isolation.'],
      outro: ['档案柜"咔"地一声打开了。里面有一张残缺的纸条……'],
      questions: [
        { task: 'Question 1', type: 'choice', question: "餐厅菜单上的英文词汇 Chips，应该翻译成什么？", options: ["薯片", "薯条", "芯片", "木片"], answer: 1 },
        { task: 'Question 2', type: 'choice', question: "以下哪一个翻译最能体现语境对词义的影响？\n原文：The restaurant serves light meals.", options: ["这家餐厅供应灯光餐点。", "这家餐厅供应重量轻的餐点。", "这家餐厅供应清淡的餐点。", "这家餐厅供应明亮的餐点。"], answer: 2 },
        { task: 'Question 3', type: 'choice', question: "翻译员将 Chicken Tender 翻译成「温柔的鸡」。这属于哪一种翻译问题？", options: ["过度意译（Over-translation）", "忽略语境导致的词义误判（Contextual Misinterpretation）", "文化缺失（Cultural Loss）", "语法错误（Grammatical Error）"], answer: 1 },
      ],
    },
    {
      name: 'Station 2 · 文化密码 Cultural Translation',
      room: '禁忌室：被遗忘的文化',
      theme: 'culture',
      introScenes: ['photos', 'wall|"You cannot understand us|by translating every word."'],   // 开头每句对话的小插图（js/story.js）
      outroScenes: ['photoBack'],
      mazeW: 9, mazeH: 6,
      timeLimit: 420,
      guide: true,
      monsters: [{ type: 'stalker', count: 1 }],
      items: { battery: 2, medkit: 1 },
      intro: [
        '房间里贴满了旧照片、发黄的菜单，还有奇怪的符号。',
        '墙上写着：\n"You cannot understand us by translating every word."',
      ],
      hints: ['Think about the culture behind the expression.', 'Consider whether a literal translation is suitable.'],
      outro: ['最后一张照片背后，藏着第二张纸条。'],
      questions: [
        { task: 'Question 4', type: 'choice', question: "为什么 Teh Tarik 不建议只翻译成 Pulled Tea？", options: ["因为 Pulled Tea 是完全错误的英文语法。", "因为 Teh Tarik 不能使用英文翻译。", "因为直译未能充分传达这款饮品的文化身份。", "因为外国顾客无法理解任何马来西亚食品名称。"], answer: 2 },
        { task: 'Question 5', type: 'choice', question: "外国餐厅菜单需要介绍马来西亚传统食品 Bak Kut Teh。以下哪一种翻译策略最合适？", options: ["Pork Tea", "Bak Kut Teh（Pork Rib Herbal Soup）", "Meat Bone Tea", "Herbal Pork Water"], answer: 1 },
        { task: 'Question 6', type: 'choice', question: "翻译具有文化特色的食品名称时，为什么有时需要采用「音译加解释」的方式？", options: ["为了让译文看起来更长。", "为了避免使用任何英文单词。", "为了完全改变原文的文化意义。", "为了保留文化特色，同时帮助目标读者理解。"], answer: 3 },
      ],
    },
    {
      name: 'Station 3 · 受众转换 Audience Awareness',
      room: '审讯室：错误的身份',
      theme: 'hospital',
      introScenes: ['notice', 'note|"Who are you|translating for?"', 'idcard'],   // 开头每句对话的小插图（js/story.js）
      outroScenes: ['lampOff'],
      mazeW: 9, mazeH: 7,
      timeLimit: 450,
      guide: true,
      monsters: [{ type: 'stalker', count: 1 }, { type: 'wanderer', count: 1 }],
      items: { battery: 2, medkit: 1 },
      intro: [
        '一份本该给普通公众阅读的通知，被翻译成了生硬、专业的语言，还发给了错误的对象。',
        '桌上有一张字条：\n"Who are you translating for?"',
        '你抽到一张身份卡：失踪的翻译官。',
      ],
      hints: ['Think about the target reader.', 'Consider the purpose and tone of the text.'],
      outro: ['审讯室的灯熄灭了。桌面上留下第三张纸条。'],
      questions: [
        { task: 'Question 7', type: 'choice', question: "原文：Our signature spicy chicken rice is freshly prepared every day.\n如果用于正式餐厅菜单，以下哪一个翻译最恰当？", options: ["本店招牌辣味鸡饭每日新鲜制作。", "超赞辣鸡饭，每天新鲜出炉！", "辣鸡饭天天有，快来吃爆它！", "我们的签名辣鸡饭每天被准备。"], answer: 0 },
        { task: 'Question 8', type: 'choice', question: "同一段宣传文字需要分别用于正式菜单和 Instagram 宣传贴文。翻译员应该怎么做？", options: ["两个版本都使用完全相同的表达方式。", "只保留原文的英文单词。", "根据目标受众和交际目的调整语气及表达方式。", "为了吸引顾客，可以随意删除原文的重要信息。"], answer: 2 },
        { task: 'Question 9', type: 'choice', question: "以下哪一个因素最直接影响翻译员选择正式或非正式的语言风格？", options: ["原文的长度。", "目标读者及文本用途。", "翻译员使用的电脑。", "英文单词的数量。"], answer: 1 },
      ],
    },
    {
      name: 'Station 4 · 限制密室 Translation Constraints',
      room: '实验室：最后的倒数',
      theme: 'lab',
      introScenes: ['countdown', 'screen|"You have limited time.|Choose your words carefully."', 'lock'],   // 开头每句对话的小插图（js/story.js）
      outroScenes: ['printer'],
      mazeW: 10, mazeH: 7,
      timeLimit: 340,            // 这一关时间更紧
      // 惊吓：答对第 afterQuestion 题后，如果血量 ≥ minHp 且还没遇见过该怪物，它会突然出现在主角身边
      jumpscare: { afterQuestion: 1, monster: 'statue', minHp: 3 },
      guide: true,
      monsters: [{ type: 'statue', count: 1 }, { type: 'wanderer', count: 1 }],
      items: { battery: 3, medkit: 1 },
      intro: [
        '实验室的电脑突然启动，屏幕上出现了倒数计时。',
        '"You have limited time. Choose your words carefully."',
        '在规定限制内完成翻译，否则系统将锁定。',
      ],
      hints: ['Identify the most important information.', 'Remove unnecessary words without changing the meaning.'],
      outro: ['倒数停在了 00:01。打印机吐出第四张纸条。'],
      questions: [
        { task: 'Question 10', type: 'choice', question: "餐厅要求菜单翻译不得超过15个中文字。\n原文：Crispy chicken wings served with special homemade spicy sauce.\n以下哪一个版本最符合要求？", options: ["非常香脆美味的鸡翅搭配本店特别制作的自制辣酱。", "香脆鸡翅佐特制自制辣酱。", "本店独家制作的美味香辣鸡翅与特别酱汁。", "香脆可口的鸡翅搭配辣味酱料，非常适合喜欢吃辣的顾客。"], answer: 1 },
        { task: 'Question 11', type: 'choice', question: "翻译员为了缩短菜单文字，将原文中的 Homemade 删除。以下哪一项最准确地说明这个决定可能造成的问题？", options: ["译文会变得更加正式。", "译文会自动变得更加准确。", "译文可能失去原文强调的自制特色。", "译文会改变原文的时态。"], answer: 2 },
        { task: 'Question 12', type: 'choice', question: "当翻译员面对字数限制时，最应该采取哪一种做法？", options: ["删除所有形容词，不考虑信息重要性。", "逐字翻译，确保每个单词都有对应译文。", "随意删减原文内容，让句子越短越好。", "优先保留核心信息，并适当压缩不必要的表达。"], answer: 3 },
      ],
    },
    {
      name: "Station 5 · 翻译审判室 Theory & Evaluation",
      room: '最终审判室：谁在说谎？',
      theme: 'void',
      introScenes: ['report', 'three', 'blood|"One of these translations|is responsible|for everything."'],   // 开头每句对话的小插图（js/story.js）
      outroScenes: ['lastPage'],
      mazeW: 11, mazeH: 7,
      timeLimit: 520,
      guide: true,
      monsters: [{ type: 'stalker', count: 1 }, { type: 'statue', count: 3 }, { type: 'wanderer', count: 1 }],
      items: { battery: 3, medkit: 2 },
      intro: [
        '你终于找到了失踪翻译员的最后一份审核报告。',
        '报告里有三个不同的翻译版本，但只有一个真正符合原文的意思、受众和目的。',
        '墙上出现最后一句话：\n"One of these translations is responsible for everything."',
      ],
      hints: ['Do not judge by grammar alone.', 'Consider accuracy, purpose, audience and naturalness.'],
      outro: ['报告的最后一页，夹着第五张纸条。'],
      questions: [
        { task: 'Question 13', type: 'choice', question: "原文：Signature Black Pepper Beef Steak served with seasonal vegetables.\n以下哪一个版本最适合正式餐厅菜单？", options: ["签名黑胡椒牛肉牛排，服务季节性蔬菜。", "招牌黑胡椒牛排，配时令蔬菜。", "黑胡椒牛肉与季节的菜。", "签署黑胡椒牛排，提供季节性植物。"], answer: 1 },
        { task: 'Question 14', type: 'choice', question: "根据 Hans J. Vermeer 提出的 Skopos Theory（目的论），翻译时最重要的考虑因素是什么？", options: ["必须完全按照原文的语序翻译。", "必须确保每一个原文单词都有对应的译文。", "翻译必须以目标文本的交际目的为主要考虑。", "必须使用最复杂的词汇来提高译文质量。"], answer: 2 },
        { task: 'Question 15', type: 'choice', question: "翻译员发现三个中文译本都符合基本语法，但只有其中一个能够准确、自然地传达原文信息，并适合餐厅菜单使用。\n这时，翻译员最应该依据什么作出最终决定？", options: ["哪一个版本的字数最多。", "哪一个版本使用最多与原文相同的字词。", "哪一个版本看起来最复杂。", "哪一个版本最符合目标读者的需求及文本用途。"], answer: 3 },
      ],
    },
  ],

  // Final Mission：集齐五张纸条后
  // 每过一关随机获得一个密码字母（顺序随机）。第 5 关后把它们排成 TRUTH，再竖着展开成下面的含义
  truth: {
    word: 'TRUTH',
    meanings: ['Translation', 'Retention of Culture', 'Understanding the Audience', 'Translation Constraints', 'Human Judgment'],
    intro: '五张纸条都在你手里了。\n把它们排成正确的顺序，最后的文件才会打开。',
    hint: '提示：失踪的翻译官一直在寻找的东西。',
    outro: '这就是翻译的真相。',
  },
  // 地板空洞（所有难度）和碎裂地板（只在困难模式），按第 1~5 关
  //   holes：空洞的处数（每处 1~2 格）   cracked：碎裂地板总格数（最多 9）
  floorHoles: { holes: [3, 4, 5, 7, 10], cracked: [0, 0, 4, 8, 14] },
  // 地上的小水潭和小血潭（纯装饰）：每关的数量。走过会留下几步湿脚印
  puddles: { water: [2, 2, 3, 3, 3], blood: [1, 2, 2, 3, 4] },
  // 碎裂地板密集区（困难模式）：第 1~5 关各几处，每处最多 9 格，中间一定留有能走的弯路
  crackZones: [0, 0, 1, 1, 2],
  // 谧影：不伤人、不靠近，只会在手电光里一闪而过。easy / hard = 出现在哪几关
  shade: { name: '谧影', easy: [4], hard: [1, 2, 3, 4, 5], darkSeconds: 10 },
  // 排行榜：Google 表格 Apps Script 网页应用的网址（以 /exec 结尾）。留空 = 不开启排行榜
  leaderboardUrl: 'https://script.google.com/macros/s/AKfycbyj9QsoOYYfaTfQAMCFrwv1Vv1iu9FbgRQBMzR9uNJjFz0gDob2xvA9S8YHd6DAyG1y3g/exec',
  // 迷宫环路比例：越小死路越多、越像迷宫；越大越容易绕开怪物
  mazeBraid: 0.18,
  // 15 题每次游戏随机打乱，平均分到 5 个关卡（false = 按原顺序）
  shuffleQuestions: true,

  finalMission: {
    introScenes: ['master', 'lockedDoc'],
    intro: [
      { speaker: 'Chief Game Master', text: 'You have completed all five stations. But you still don\'t know what happened to the missing translator.' },
      { speaker: 'Chief Game Master', text: 'The final document is locked.\nOnly those who understand the truth can leave this room.' },
    ],
    questions: [
      { task: "Skopos Theory（目的论）", type: 'choice', question: "德国翻译学者 Hans J. Vermeer 提出的 Skopos Theory 强调翻译应以目标文本的目的为主要考虑。\n假设翻译员需要将马来西亚餐厅菜单翻译成英文，目标是让外国游客了解当地特色美食。以下哪一种翻译决定最符合目的论？", options: ["完全保留原文的句子结构，确保每个中文字都有对应的英文单词。", "根据外国游客的理解能力调整表达方式，同时保留食品的文化特色。", "将所有马来西亚食品名称替换成外国人熟悉的西方食品名称。", "尽可能使用复杂的英文词汇，以提高译文的专业程度。"], answer: 1, explain: "Skopos Theory 强调翻译行为受其目的（Skopos）支配。译者可以根据目标读者和文本用途调整表达，但仍须考虑原文信息及相关翻译要求。" },
      { task: "Equivalence Theory（对等理论）", type: 'choice', question: "翻译员需要翻译以下英文广告语：\n\"Finger-licking good!\"\n如果将它直接翻译成「好吃到舔手指」，可能无法完全体现原文作为广告宣传语的效果。以下哪一种翻译方式最能体现 Nida 提出的 Dynamic Equivalence（动态对等）？", options: ["手指舔起来很好。", "非常好的手指。", "好吃得让人回味无穷！", "手指的味道非常好。"], answer: 2, explain: "Eugene Nida 的 Dynamic Equivalence 强调译文应尽可能在目标读者身上产生与原文读者相近的反应，而不只是追求字面形式的一致。" },
      { task: "Translation Strategies（翻译策略）", type: 'choice', question: "翻译员遇到马来西亚传统饮品名称 Teh Tarik 时，决定将其翻译为：\nTeh Tarik (Malaysian pulled milk tea)\n这种翻译方式主要结合了哪两种翻译策略？", options: ["Omission（省略）与 Adaptation（改编）", "Literal Translation（直译）与 Calque（仿译）", "Borrowing（借用）与 Explicitation（显化）", "Transposition（词类转换）与 Reduction（减译）"], answer: 2, explain: "· Borrowing：保留原有文化名称 Teh Tarik。\n· Explicitation：加入 Malaysian pulled milk tea，补充解释饮品的特色，让外国读者更容易理解。" },
      { task: "Translation Quality Assessment（翻译质量评估）", type: 'choice', question: "原文：\"Welcome to our restaurant! Enjoy the authentic taste of Malaysian cuisine.\"\nVersion A：欢迎来到我们的餐厅！享受马来西亚烹饪的真实味道。\nVersion B：欢迎光临本餐厅！品尝地道的马来西亚美食，感受独特的传统风味。\n如果从翻译质量及交际功能的角度进行评估，以下哪一个判断最合理？", options: ["Version A 更好，因为它保留了原文每一个词语的字面意思。", "Version B 更好，因为它在保留主要信息的同时，使译文更符合中文表达习惯及餐厅宣传语境。", "Version A 和 Version B 都不正确，因为英文句子必须逐字翻译。", "Version B 不正确，因为译文不能调整原文的句子结构。"], answer: 1, explain: "翻译质量不能单纯根据字面对应程度判断，还应考虑准确性、自然度、目标读者及交际功能。" },
    ],
  },

  // 恐怖反转 + 结局
  ending: [
    '最终密码输入正确。出口的门缓缓打开。',
    '这时，实验室的喇叭里传来一段录音——',
    { speaker: '???', text: '"You finally understand..."' },
    { speaker: '???', text: '"But who told you that I was the one who disappeared?"' },
  ],
  // 结局每句对话后面的像素背景：门打开、喇叭录音、走廊尽头的人影、写着你名字的寻人启事
  endingScenes: ['door', 'speaker', 'figure', 'twist'],
  finalScreen: 'PROJECT COMPLETED.\nYOU ARE THE NEXT TRANSLATORS.',

  // 彩蛋：藏在某一关迷宫角落里的小信封，靠近后按「互动」查看
  easterEggs: [
    { level: 2, title: '一封没写完的信', text: '读到这封信时，你应该已经进来了。我写下我看到的，能活多久看你自己。\n\n**红眼**惧光。光源越强，锁定越远。黑暗有时是掩护。\n\n**黄眼**视力极差，听觉极敏。仓促的脚步声，隔着很远就会被捕捉。\n\n至于**那个不会动的东西**……只要你的光还照着它、眼睛还盯着它，它就只是个摆设。千万别转头，也别让光偏开。\n\n最后一条，也是最要命的：一旦答错，整栋楼都会听见。' },
    { level: 3, title: 'Lost in Translation?', text: "**\"A word has no meaning without its context.\"**" },
    { level: 5, title: 'The Missing Translator', text: "**\"I was not correcting the translations. I was correcting the system.\"**" },
  ],
};
