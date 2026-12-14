/* =====================================================================
 *  The Last Translation —— 游戏内容数据文件（只改这个文件就能换内容）
 * ---------------------------------------------------------------------
 *  这里放：故事、主角、怪物名字、每关场景、15道题、结局、彩蛋。
 *  所有写着【占位】的内容都是临时的，拿到真正的剧情后直接替换文字即可。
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
    devMode: true,          // 测试模式：true = 任何答案都算对（正式上线前改成 false）
    maxHp: 5,               // 最大血量
    wrongAnswerDamage: 1,   // 答错扣几滴血
    monsterDamage: 1,       // 被怪物碰到扣几滴血
    invulnSeconds: 3,       // 受伤后几秒内无敌（角色闪烁）
    batteryDrainPerSec: 5,  // 手电每秒耗电（满电 100 → 一直开着大约 20 秒用完）
    wrongAnswerAlertsMonsters: true, // 答错时怪物会听到声音赶过来
  },

  // 三种怪物行为。名字和介绍可以随便改，behavior 不要改。speed = 追你时的速度（每往后一关 +2）
  monsters: {
    stalker:  { name: '【占位】失语者', behavior: 'stalker',  speed: 66, desc: '看见你就会追上来。关掉手电、绕开它的视线可以甩掉它。' },
    wanderer: { name: '【占位】误译体', behavior: 'wanderer', speed: 72, desc: '动作迟缓，在黑暗里游荡。听到奔跑声就会扑过来。' },
    statue:   { name: '【占位】审核员', behavior: 'statue',   desc: '被手电照着时一动不动。一旦移开光线，它会飞快靠近；拉开足够距离才会放弃追你。',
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

  levels: [
    {
      name: 'Station 1 — Context Crisis',
      room: '档案室：被篡改的讯息',
      theme: 'library',
      mazeW: 6, mazeH: 4,        // 迷宫大小（格子数），越大越难
      timeLimit: 240,            // 限时（秒）
      guide: true,               // 是否显示指向目标的小箭头
      monsters: [{ type: 'wanderer', count: 1 }],
      items: { battery: 1, medkit: 1 },
      intro: [
        '你走进第一间档案室。桌上的翻译文件都被打上了红色的 ERROR 印章。',
        '墙上留着一句话：\n"The words are correct, but the meaning is wrong."',
        '找出真正的意思，才能打开档案柜。',
      ],
      hints: ['Pay attention to the surrounding sentences.', 'Do not translate the word in isolation.'],
      clue: 'CULTURE',
      outro: ['档案柜"咔"地一声打开了。里面有一张残缺的纸条……'],
      questions: [
        { task: 'Task 1：Identify', type: 'choice', question: '【占位】以下哪一句翻译存在语境误解？（等真实翻译案例）', options: ['【占位】译文 A', '【占位】译文 B', '【占位】译文 C', '【占位】译文 D'], answer: 0, explain: '【占位】解释问题所在。' },
        { task: 'Task 2：Decode', type: 'choice', question: '【占位】根据上下文，句中的 "it" 指的是什么？', options: ['【占位】选项 A', '【占位】选项 B', '【占位】选项 C', '【占位】选项 D'], answer: 1 },
        { task: 'Task 3：Restore', type: 'choice', question: '【占位】根据上下文，哪一个是这句话最恰当的翻译？\n"(原文)"', options: ['【占位】译文 A', '【占位】译文 B', '【占位】译文 C', '【占位】译文 D'], answer: 2, explain: '【占位】为什么原译文不恰当……' },
      ],
    },
    {
      name: 'Station 2 — Culture Code',
      room: '禁忌室：被遗忘的文化',
      theme: 'culture',
      mazeW: 7, mazeH: 4,
      timeLimit: 240,
      guide: true,
      monsters: [{ type: 'stalker', count: 1 }],
      items: { battery: 2, medkit: 1 },
      intro: [
        '房间里贴满了旧照片、发黄的菜单，还有奇怪的符号。',
        '墙上写着：\n"You cannot understand us by translating every word."',
      ],
      hints: ['Think about the culture behind the expression.', 'Consider whether a literal translation is suitable.'],
      clue: 'AUDIENCE',
      outro: ['最后一张照片背后，藏着第二张纸条。'],
      questions: [
        { task: 'Task 1：Recognise', type: 'choice', question: '【占位】下面哪个是具有文化特色的表达？', options: ['【占位】A', '【占位】B', '【占位】C', '【占位】D'], answer: 2 },
        { task: 'Task 2：Interpret', type: 'choice', question: '【占位】这个表达直译能传达原意吗？', options: ['能，直译就够了', '不能，会造成误解'], answer: 1 },
        { task: 'Task 3：Reconstruct', type: 'choice', question: '【占位】哪一种翻译策略最合适？', options: ['直译', '意译', '音译 + 注释', '省略不译'], answer: 2 },
      ],
    },
    {
      name: 'Station 3 — Audience Switch',
      room: '审讯室：错误的身份',
      theme: 'hospital',
      mazeW: 7, mazeH: 5,
      timeLimit: 240,
      guide: true,
      monsters: [{ type: 'stalker', count: 1 }, { type: 'wanderer', count: 1 }],
      items: { battery: 2, medkit: 1 },
      intro: [
        '一份本该给普通公众阅读的通知，被翻译成了生硬、专业的语言，还发给了错误的对象。',
        '桌上有一张字条：\n"Who are you translating for?"',
        '你抽到一张身份卡：【占位】游客。',
      ],
      hints: ['Think about the target reader.', 'Consider the purpose and tone of the text.'],
      clue: 'LIMIT',
      outro: ['审讯室的灯熄灭了。桌面上留下第三张纸条。'],
      questions: [
        { task: 'Task 1：Identify', type: 'choice', question: '【占位】这段文本的目标读者是谁？', options: ['游客', '儿童', '专业人士', '普通公众'], answer: 3 },
        { task: 'Task 2：Choose', type: 'choice', question: '【占位】哪一个版本最适合【游客】？', options: ['【占位】版本 A', '【占位】版本 B', '【占位】版本 C'], answer: 0 },
        { task: 'Task 3：Adapt', type: 'choice', question: '【占位】哪一个改写最适合【游客】阅读？\n"(原文)"', options: ['【占位】改写 A', '【占位】改写 B', '【占位】改写 C', '【占位】改写 D'], answer: 3 },
      ],
    },
    {
      name: 'Station 4 — Constraint Chamber',
      room: '实验室：最后的倒数',
      theme: 'lab',
      mazeW: 8, mazeH: 5,
      timeLimit: 180,            // 这一关时间更紧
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
      clue: 'MEANING',
      outro: ['倒数停在了 00:01。打印机吐出第四张纸条。'],
      questions: [
        { task: 'Task 1：Measure', type: 'choice', question: '【占位】哪一个译文超出了 20 字的版面限制？', options: ['【占位】A', '【占位】B', '【占位】C', '【占位】D'], answer: 1 },
        { task: 'Task 2：Reduce', type: 'choice', question: '【占位】哪一个压缩版本保留了全部重要信息？', options: ['【占位】A', '【占位】B', '【占位】C'], answer: 2 },
        { task: 'Task 3：Deliver', type: 'choice', question: '【占位】哪一个译文在 15 字以内，而且准确自然？\n"(原文)"', options: ['【占位】A', '【占位】B', '【占位】C', '【占位】D'], answer: 0 },
      ],
    },
    {
      name: "Station 5 — Translator's Verdict",
      room: '最终审判室：谁在说谎？',
      theme: 'void',
      mazeW: 9, mazeH: 5,
      timeLimit: 300,
      guide: true,
      monsters: [{ type: 'stalker', count: 1 }, { type: 'statue', count: 3 }, { type: 'wanderer', count: 1 }],
      items: { battery: 3, medkit: 2 },
      intro: [
        '你终于找到了失踪翻译员的最后一份审核报告。',
        '报告里有三个不同的翻译版本，但只有一个真正符合原文的意思、受众和目的。',
        '墙上出现最后一句话：\n"One of these translations is responsible for everything."',
      ],
      hints: ['Do not judge by grammar alone.', 'Consider accuracy, purpose, audience and naturalness.'],
      clue: 'TRUTH',
      outro: ['报告的最后一页，夹着第五张纸条。'],
      questions: [
        { task: 'Task 1：Compare', type: 'choice', question: '【占位】三个版本中，哪一个最符合原文？', options: ['【占位】版本 A', '【占位】版本 B', '【占位】版本 C'], answer: 1 },
        { task: 'Task 2：Correct', type: 'choice', question: '【占位】哪一个是修改后正确的版本？\n"(问题译文)"', options: ['【占位】A', '【占位】B', '【占位】C', '【占位】D'], answer: 1 },
        { task: 'Task 3：Justify', type: 'choice', question: '【占位】你选择这个版本最主要的理由是？', options: ['【占位】理由 A', '【占位】理由 B', '【占位】理由 C', '【占位】理由 D'], answer: 2 },
      ],
    },
  ],

  // Final Mission：集齐五张纸条后
  finalMission: {
    intro: [
      { speaker: 'Chief Game Master', text: 'You have completed all five stations. But you still don\'t know what happened to the missing translator.' },
      { speaker: 'Chief Game Master', text: 'The final document is locked.\nOnly those who understand the truth can leave this room.' },
    ],
    questions: [
      { task: '1. 语境', type: 'choice', question: '【占位】原文的真正含义是？', options: ['【占位】A', '【占位】B', '【占位】C', '【占位】D'], answer: 0 },
      { task: '2. 文化', type: 'choice', question: '【占位】其中涉及的文化因素是？', options: ['【占位】A', '【占位】B', '【占位】C', '【占位】D'], answer: 0 },
      { task: '3. 受众', type: 'choice', question: '【占位】目标读者和交际目的是？', options: ['【占位】A', '【占位】B', '【占位】C', '【占位】D'], answer: 0 },
      { task: '4–5. 最后的翻译', type: 'choice', question: '【占位】哪一个是最终正确的译文？\n"(原文)"', options: ['【占位】A', '【占位】B', '【占位】C', '【占位】D'], answer: 0 },
    ],
  },

  // 恐怖反转 + 结局
  ending: [
    '最终密码输入正确。出口的门缓缓打开。',
    '这时，实验室的喇叭里传来一段录音——',
    { speaker: '???', text: '"You finally understand..."' },
    { speaker: '???', text: '"But who told you that I was the one who disappeared?"' },
  ],
  finalScreen: 'PROJECT COMPLETED.\nYOU ARE THE NEXT TRANSLATORS.',

  // 彩蛋：藏在某一关迷宫角落里的小信封，靠近后按「互动」查看
  easterEggs: [
    { level: 2, title: '一封没写完的信', text: '读到这封信时，你应该已经进来了。我写下我看到的，能活多久看你自己。\n\n**红眼**惧光。光源越强，锁定越远。黑暗有时是掩护。\n\n**黄眼**视力极差，听觉极敏。仓促的脚步声，隔着很远就会被捕捉。\n\n至于**那个不会动的东西**……只要你的光还照着它、眼睛还盯着它，它就只是个摆设。千万别转头，也别让光偏开。\n\n最后一条，也是最要命的：一旦答错，整栋楼都会听见。' },
    { level: 3, title: '【占位】第二封信', text: '【占位】彩蛋内容。' },
    { level: 5, title: '【占位】最后一封信', text: '【占位】彩蛋内容。' },
  ],
};
