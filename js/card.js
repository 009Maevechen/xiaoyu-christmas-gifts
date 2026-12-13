// 专属圣诞战绩 & 祝福贺卡 Canvas 绘制器 (支持一键保存高清 PNG)

const BLESSING_QUEUE_KEY = 'xmas_blessing_queue_v4';

// 100 句有人情味、接地气、好玩温暖、符合当代 00 后喜好的圣诞祝福语（约 20 字，不含任何科技/AI词）
export const CHRISTMAS_BLESSINGS = [
  '圣诞快乐！班味一键清空，松弛感直接拉满！',
  '祝你圣诞快乐，钱包鼓鼓，烦恼统统静音！',
  '圣诞快乐呀！吃嘛嘛香不长胖，快乐无限续杯！',
  '铃儿响叮当，祝你圣诞快乐，每天超 Chill！',
  '圣诞快乐！把焦绿换成圣诞绿，今年一定发大财！',
  '叮当！祝你圣诞快乐，好运把你狠狠硬控！',
  '圣诞快乐！拒绝内耗，精神状态一直遥遥领先！',
  '祝你圣诞快乐，早日暴富上岸，有钱又有闲！',
  '圣诞快乐呀！允许偶尔发疯，但必须一直开心！',
  '雪橇到站！祝你圣诞快乐，水逆彻底卸载！',
  '圣诞快乐！愿你冬天有烤红薯，身边有好朋友！',
  '祝你圣诞快乐，熬夜不长痘，睡眠倍儿香！',
  '圣诞快乐！愿你干饭不排队，奶茶永远三分糖！',
  '叮叮当！祝你圣诞快乐，心愿一个接一个兑现！',
  '圣诞快乐呀！兜里有钱、眼里有光、心里不慌！',
  '祝你圣诞快乐，工作顺心少加班，摸鱼不被抓！',
  '圣诞快乐！愿你自带锦鲤体质，抽啥都中隐藏款！',
  '祝你圣诞快乐，红靴塞满惊喜，岁岁皆平安！',
  '圣诞快乐！愿你被世界温柔偏爱，每天都笑出声！',
  '叮当铃响！祝你圣诞快乐，日子甜度直接超标！',
  '圣诞快乐呀！所有坏情绪今晚打包丢进雪堆里！',
  '祝你圣诞快乐，考的都会、蒙的都对、全员上岸！',
  '圣诞快乐！愿你电量永远满格，热爱永不打烊！',
  '祝你圣诞快乐，冬天手脚暖暖的，心里亮亮的！',
  '圣诞快乐呀！出门不堵车，点外卖永远不撒汤！',
  '祝你圣诞快乐，头发浓密发际线稳住，颜值翻倍！',
  '圣诞快乐！愿你的快乐像雪花一样，停都停不下来！',
  '叮当！祝你圣诞快乐，暴富的路上绝不迷路！',
  '圣诞快乐呀！想见的人都在身边，想去的远方都能到！',
  '祝你圣诞快乐，今年所有遗憾都是明年惊喜的铺垫！',
  '圣诞快乐！愿你活得自由洒脱，不用讨好任何人！',
  '祝你圣诞快乐，火锅涮肉不溅油，吃甜品零负罪！',
  '圣诞快乐呀！愿你每天睡到自然醒，醒来有好事！',
  '祝你圣诞快乐，遇到的人都靠谱，发生的事都顺心！',
  '圣诞快乐！把这一年的辛苦换成今晚的热可可吧！',
  '叮叮当！祝你圣诞快乐，桃花运和财运一起敲门！',
  '圣诞快乐呀！愿你永远保持少年气，眼里装满星光！',
  '祝你圣诞快乐，快递件件秒发，拆箱全是好心情！',
  '圣诞快乐！愿你钱包越花越鼓，开心越攒越多！',
  '祝你圣诞快乐，冬夜有暖灯，回家有人等你吃饭！',
  '圣诞快乐呀！不焦虑不内卷，舒舒服服过好每一天！',
  '祝你圣诞快乐，所有委屈都被今晚的雪温柔融化！',
  '圣诞快乐！愿你拍的每张照片都出片，不用狂修图！',
  '叮当！祝你圣诞快乐，发工资那天的快乐天天都有！',
  '圣诞快乐呀！愿你身边全是好搭子，干啥都热闹！',
  '祝你圣诞快乐，感冒退退退，身体健康吃嘛嘛香！',
  '圣诞快乐！愿你像小狐狸一样机灵，轻松拿捏好运！',
  '祝你圣诞快乐，抢演唱会门票手速拉满一次就中！',
  '圣诞快乐呀！愿你被无数小确幸包围，平安又喜乐！',
  '祝你圣诞快乐，老板画的饼全变成真金白银！',
  '圣诞快乐！愿你天冷有人叮嘱穿秋裤，开心有人分享！',
  '叮当！祝你圣诞快乐，好运连击根本停不下来！',
  '圣诞快乐呀！愿你走过的每一步都算数，越走越顺！',
  '祝你圣诞快乐，冬天不长冻疮，皮肤水润发光！',
  '圣诞快乐！愿你既有说走就走的底气，也有安稳的小窝！',
  '祝你圣诞快乐，追的剧不烂尾，喜欢的歌循环不腻！',
  '圣诞快乐呀！今年辛苦啦，今晚只管放肆开心！',
  '祝你圣诞快乐，手机永远满电，生活永远有盼头！',
  '圣诞快乐！愿你买啥都赶上大促，省下的全是赚的！',
  '叮叮当！祝你圣诞快乐，快乐因子全速向你奔来！',
  '圣诞快乐呀！愿你不必赶路，也能稳稳接住所有美好！',
  '祝你圣诞快乐，明年暴瘦十斤、暴富十倍、快乐百分百！',
  '圣诞快乐！愿你心里藏着小太阳，走到哪儿都暖洋洋！',
  '祝你圣诞快乐，周末永远够长，周一永远不难熬！',
  '圣诞快乐呀！愿你所有的努力都被看见、被温柔回馈！',
  '祝你圣诞快乐，和喜欢的人一起看雪、一起吃顿好的！',
  '圣诞快乐！愿你烦恼像雪球一样越滚越小直至消失！',
  '叮当！祝你圣诞快乐，每天都有让你嘴角上扬的小事！',
  '圣诞快乐呀！愿你大胆往前冲，背后永远有退路和爱！',
  '祝你圣诞快乐，点开的每一份盲盒都是你的梦中情款！',
  '圣诞快乐！愿你风吹雪落都不怕，心里永远有热汤！',
  '祝你圣诞快乐，少一点胡思乱想，多一点吃喝玩乐！',
  '圣诞快乐呀！愿你今年没实现的愿望，圣诞老人加急补发！',
  '祝你圣诞快乐，笑口常开不皱眉，好运天天来报道！',
  '圣诞快乐！愿你把平淡的日子过出热气腾腾的烟火气！',
  '叮当！祝你圣诞快乐，平安顺遂比什么都重要！',
  '圣诞快乐呀！愿你遇见的都是善意，听见的都是好消息！',
  '祝你圣诞快乐，旅行次次大晴天，风景美到失语！',
  '圣诞快乐！愿你永远有底气对不喜欢的事说拜拜！',
  '祝你圣诞快乐，睡前没心事，醒来有阳光和早餐！',
  '圣诞快乐呀！愿你被爱意塞满，连空气都是草莓味的！',
  '祝你圣诞快乐，副业搞钱顺风顺水，存款数字狂飙！',
  '圣诞快乐！愿你一整个冬天都被温暖和笑声紧紧裹住！',
  '叮叮当！祝你圣诞快乐，愿你成为自己最喜欢的样子！',
  '圣诞快乐呀！今天允许你偷个懒，做最快乐的小孩！',
  '祝你圣诞快乐，家人平安健康，朋友常聚不散场！',
  '圣诞快乐！愿你未来的日子像圣诞树一样闪闪发光！',
  '祝你圣诞快乐，所有奔赴都有回响，所有等待都值得！',
  '圣诞快乐呀！愿你兜风吹暖风，淋雪不着凉，事事顺！',
  '祝你圣诞快乐，奶茶加料不加价，生活加糖不加压！',
  '圣诞快乐！愿你把过去的不开心清空，轻装奔向新年！',
  '叮当！祝你圣诞快乐，好事扎堆来，挡都挡不住！',
  '圣诞快乐呀！愿你永远热泪盈眶，永远自在如风！',
  '祝你圣诞快乐，早睡早起身体棒，天天元气满满！',
  '圣诞快乐！愿你的烟囱里掉下满满当当的好运与惊喜！',
  '祝你圣诞快乐，今年画上圆满句号，明年开启高光时刻！',
  '圣诞快乐呀！愿你不用踮脚，也能碰到最温柔的星光！',
  '祝你圣诞快乐，日子不慌不忙，快乐细水长流！',
  '圣诞快乐！愿你永远有人惦记，永远觉得人间值得！',
  '叮当！祝你圣诞快乐，所行皆坦途，所爱皆在身旁！'
];

// 从洗牌队列中抽取下一句祝福语，确保每次打开都不重样
export function pickNextBlessing(excludeText = '') {
  let queue = [];
  try {
    queue = JSON.parse(localStorage.getItem(BLESSING_QUEUE_KEY) || '[]');
    if (!Array.isArray(queue)) queue = [];
  } catch {
    queue = [];
  }

  if (queue.length === 0) {
    queue = CHRISTMAS_BLESSINGS.map((_, idx) => idx);
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }
  }

  let nextIdx = queue.shift();
  if (CHRISTMAS_BLESSINGS[nextIdx] === excludeText && queue.length > 0) {
    queue.push(nextIdx);
    nextIdx = queue.shift();
  }

  try {
    localStorage.setItem(BLESSING_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // 忽略无痕模式存储限制
  }

  return CHRISTMAS_BLESSINGS[nextIdx] || CHRISTMAS_BLESSINGS[0];
}

// 将单个超长分句均衡拆分为每行 ≤ maxLen 字的整齐短行（无孤字、绝不溢出手机卡片）
function splitLongClause(str, maxLen = 12) {
  if (str.length <= maxLen) return [str];
  const parts = Math.ceil(str.length / maxLen);
  const per = Math.ceil(str.length / parts);
  const out = [];
  for (let i = 0; i < str.length; i += per) {
    out.push(str.slice(i, i + per));
  }
  return out;
}

// 智能中文按意群断行排版（专为手机端窄屏优化：每行严格 ≤ 12 字，绝不溢出、绝无孤字）
export function formatBlessingLines(text) {
  const clean = (text || '').trim();
  if (!clean) return ['圣诞快乐！', '愿你岁岁平安喜乐！'];

  const MAX_LINE = 12;
  const rawClauses = clean.match(/[^，。！？、]+[，。！？、]?/g) || [clean];
  // 先把本身超过 12 字的长分句拆均衡
  const clauses = [];
  for (const c of rawClauses) {
    clauses.push(...splitLongClause(c, MAX_LINE));
  }

  if (clauses.length === 1) return clauses;

  // 若首句为短问候（如“圣诞快乐！”），优先独立成首行，余下按 ≤ 12 字合并为 1~2 行
  const first = clauses[0];
  const restClauses = clauses.slice(1);
  if (first.length <= 7) {
    const restJoined = restClauses.join('');
    if (restJoined.length <= MAX_LINE) {
      return [first, restJoined];
    }
    if (restClauses.length === 2) {
      return [first, restClauses[0], restClauses[1]];
    }
    // 超过 2 段则按最均衡两行合并
    let bestA = restClauses[0], bestB = restClauses.slice(1).join('');
    let bestDiff = Infinity;
    for (let i = 1; i < restClauses.length; i++) {
      const a = restClauses.slice(0, i).join('');
      const b = restClauses.slice(i).join('');
      const diff = Math.abs(a.length - b.length) + (Math.max(a.length, b.length) > MAX_LINE ? 20 : 0);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestA = a;
        bestB = b;
      }
    }
    return [first, ...splitLongClause(bestA, MAX_LINE), ...splitLongClause(bestB, MAX_LINE)].slice(0, 3);
  }

  // 非短问候开头：寻找每行 ≤ 12 字的最均衡两行
  let bestLines = null;
  let bestScore = Infinity;
  for (let i = 1; i < clauses.length; i++) {
    const l1 = clauses.slice(0, i).join('');
    const l2 = clauses.slice(i).join('');
    const maxLen = Math.max(l1.length, l2.length);
    const minLen = Math.min(l1.length, l2.length);
    const penalty = (maxLen > MAX_LINE ? (maxLen - MAX_LINE) * 12 : 0) + (minLen < 4 ? 12 : 0);
    const score = Math.abs(l1.length - l2.length) + penalty;
    if (score < bestScore) {
      bestScore = score;
      bestLines = [l1, l2];
    }
  }

  if (bestLines && Math.max(bestLines[0].length, bestLines[1].length) <= MAX_LINE) {
    return bestLines;
  }

  return clauses.slice(0, 3);
}

const RANK_POOLS = {
  legend: [
    { title: '🌟 极光传奇派送王', badge: '#ffd166', desc: '整座童话镇的烟囱都被你点亮啦！' },
    { title: '🚀 圣诞顺丰超音速', badge: '#ffd166', desc: '礼物还没落地，好评已经塞满北极信箱！' },
    { title: '👑 北极圈卷王之王', badge: '#ffd166', desc: '圣诞老人连夜给你发了年度最佳员工奖！' },
    { title: '⚡ 雪橇漂移秋名山车神', badge: '#ffd166', desc: '三道压弯丝滑如风，驯鹿都直呼专业！' },
    { title: '🎅 圣诞老人头号接班人', badge: '#ffd166', desc: '今晚的快乐与好运由你全权承包！' },
    { title: '✨ 烟囱精准制导大师', badge: '#ffd166', desc: '指哪投哪百发百中，红靴邮筒都被塞爆啦！' }
  ],
  gold: [
    { title: '🦌 驯鹿狂飙金牌快递员', badge: '#72efdd', desc: '雪橇压弯丝滑无比，圣诞老人疯狂点赞！' },
    { title: '🎁 满格情绪价值派送官', badge: '#72efdd', desc: '每一份礼盒都精准投递到了心坎上！' },
    { title: '🔥 连击永动机小精灵', badge: '#72efdd', desc: '彩虹暴走根本停不下来，全场气氛担当！' },
    { title: '🥾 圣诞红靴塞满专家', badge: '#72efdd', desc: '哪里有红靴，哪里就有你的五星级空投！' },
    { title: '🌈 彩虹暴走氛围组长', badge: '#72efdd', desc: '所到之处星光四溅，冬夜瞬间暖洋洋！' }
  ],
  cozy: [
    { title: '🦊 童话镇松弛感雪橇手', badge: '#ff8fab', desc: '不慌不忙稳稳派送，主打一个优雅过冬～' },
    { title: '🍪 姜饼屋特聘送礼官', badge: '#ff8fab', desc: '每一份惊喜都带着暖暖的姜饼香气！' },
    { title: '🔔 叮当好运投递小天使', badge: '#ff8fab', desc: '铃声一响，温暖与好运准时送达！' },
    { title: '❄️ 冬夜极光兜风派送员', badge: '#ff8fab', desc: '一边看雪一边送礼，快乐值稳稳拿捏！' }
  ],
  chill: [
    { title: '⛄ 佛系赏雪见习雪橇手', badge: '#a8dadc', desc: '在雪夜看风景也很快乐，圣诞快乐呀！' },
    { title: '☕ 热可可味圣诞气氛组', badge: '#a8dadc', desc: '主打一个轻松陪伴，松弛感直接拉满！' },
    { title: '🧣 围巾兜风慢节奏精灵', badge: '#a8dadc', desc: '慢慢飞也没关系，每一份心意都很珍贵！' },
    { title: '🎄 平安夜快乐逛街选手', badge: '#a8dadc', desc: '雪景这么美，先逛一圈再送礼物也超棒！' }
  ],
  fail: [
    { title: '☁️ 乌云碰碰车体验官', badge: '#94a3b8', desc: '撞到 3 次乌云被迫返航，下次一定丝滑闪避！' },
    { title: '⛄ 被乌云拦截的呆萌雪橇手', badge: '#94a3b8', desc: '雪橇被乌云撞晕啦，休息一下再出发吧！' },
    { title: '❄️ 冰霜云朵打卡达人', badge: '#94a3b8', desc: '撞满 3 朵乌云本局惜败，圣诞快乐不打折！' }
  ]
};

export function getRankInfo(score, excludeTitle = '', failed = false) {
  let pool = RANK_POOLS.chill;
  if (failed) pool = RANK_POOLS.fail;
  else if (score >= 220) pool = RANK_POOLS.legend;
  else if (score >= 140) pool = RANK_POOLS.gold;
  else if (score >= 70) pool = RANK_POOLS.cozy;

  const candidates = pool.filter((item) => item.title !== excludeTitle);
  const list = candidates.length > 0 ? candidates : pool;
  return list[Math.floor(Math.random() * list.length)];
}

const PARTNER_META = {
  fox: { emoji: '🦊', name: '围巾小狐狸' },
  reindeer: { emoji: '🦌', name: '红鼻小驯鹿' },
  penguin: { emoji: '🐧', name: 'Pingu 企鹅' }
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function generateGreetingCardDataURL(stats) {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1020;
  const ctx = canvas.getContext('2d');

  // 1. 北欧冬夜湛蓝 + 暖金珍珠彩灯散景渐变背景 (与游戏主视觉 100% 统一)
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, '#16395c');
  bg.addColorStop(0.5, '#24547e');
  bg.addColorStop(1, '#336a94');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 柔和暖金散景光斑 (Bokeh Lights)
  const bokehSpots = [
    [110, 180, 42, 0.16], [620, 150, 54, 0.14], [85, 420, 36, 0.18],
    [645, 390, 46, 0.15], [360, 120, 190, 0.22], [150, 940, 52, 0.12], [590, 920, 44, 0.14]
  ];
  bokehSpots.forEach(([bx, by, br, alpha]) => {
    const g = ctx.createRadialGradient(bx, by, 4, bx, by, br);
    g.addColorStop(0, `rgba(255, 232, 163, ${alpha})`);
    g.addColorStop(1, 'rgba(255, 214, 112, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  });

  // 飘雪星点装饰
  for (let i = 0; i < 65; i++) {
    const sx = (i * 137.5) % 700 + 10;
    const sy = (i * 93.7) % 980 + 10;
    const sr = (i % 4) + 1.5;
    ctx.fillStyle = `rgba(255, 250, 240, ${0.22 + (i % 5) * 0.13})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. 外层金色圣诞相框
  ctx.strokeStyle = 'rgba(255, 224, 140, 0.62)';
  ctx.lineWidth = 2.5;
  roundRect(ctx, 26, 26, 668, 968, 34);
  ctx.stroke();

  // 内部奶油软陶卡片主体
  ctx.fillStyle = 'rgba(255, 250, 244, 0.97)';
  roundRect(ctx, 52, 175, 616, 755, 32);
  ctx.fill();

  // 顶部发光手写体 Merry Christmas (致敬参考图2 & 图3!)
  ctx.save();
  ctx.shadowColor = 'rgba(255, 224, 130, 0.85)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#fff5d6';
  ctx.font = 'italic bold 60px "Snell Roundhand", "Apple Chancery", "Brush Script MT", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Merry Christmas', 360, 94);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 243, 214, 0.92)';
  ctx.font = '18px Georgia, "PingFang SC", serif';
  ctx.fillText('Wishing you a warm and joyful Christmas.', 360, 128);

  // 顶部皇冠圆形徽章
  const partner = PARTNER_META[stats.partner] || PARTNER_META.reindeer;
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(360, 172, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#fffaf2';
  ctx.stroke();

  ctx.font = '46px serif';
  ctx.fillText(partner.emoji, 360, 188);

  // 玩家昵称与搭档
  const nickname = (stats.nickname || '圣诞小特派员').trim() || '圣诞小特派员';
  ctx.fillStyle = '#5c4b51';
  ctx.font = 'bold 24px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`${nickname}  ×  ${partner.name}`, 360, 258);

  // 荣誉称号胶囊
  const rank = stats.rank || getRankInfo(stats.score);
  roundRect(ctx, 160, 282, 400, 58, 29);
  ctx.fillStyle = '#d92638';
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(rank.title, 360, 320);

  // 核心大分数
  ctx.fillStyle = '#9e8c89';
  ctx.font = '20px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('本局欢乐派送总分', 360, 384);

  ctx.fillStyle = '#d92638';
  ctx.font = 'bold 84px "Trebuchet MS", "PingFang SC", sans-serif';
  ctx.fillText(String(stats.score), 360, 466);

  // 三项统计格子
  const boxes = [
    { label: '送达礼物', val: `${stats.delivered} 份` },
    { label: '最高连击', val: `${stats.maxCombo} 连` },
    { label: '完美空投', val: `${stats.perfects} 次` }
  ];

  boxes.forEach((b, idx) => {
    const bx = 86 + idx * 188;
    const by = 505;
    ctx.fillStyle = '#f8edeb';
    roundRect(ctx, bx, by, 172, 108, 20);
    ctx.fill();

    ctx.fillStyle = '#e63946';
    ctx.font = 'bold 30px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(b.val, bx + 86, by + 50);

    ctx.fillStyle = '#7d6b68';
    ctx.font = '18px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(b.label, bx + 86, by + 84);
  });

  // 祝福寄语框（放大适配 40 字趣味热点祝福，最多 3 行居中）
  ctx.fillStyle = '#fff5dc';
  roundRect(ctx, 76, 636, 568, 204, 24);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#b5651d';
  ctx.font = 'bold 21px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('💌 属于你独一无二的圣诞祝福', 360, 676);

  const blessing = (stats.blessing || CHRISTMAS_BLESSINGS[0]).trim();
  ctx.fillStyle = '#243447';
  ctx.font = 'bold 25px "PingFang SC", "Microsoft YaHei", sans-serif';

  const shown = formatBlessingLines(blessing).slice(0, 3);
  const lineH = 42;
  const centerY = 758;
  const startY = centerY - ((shown.length - 1) * lineH) / 2;
  shown.forEach((ln, i) => {
    ctx.fillText(ln, 360, startY + i * lineH);
  });

  // 底部评语与落款
  ctx.fillStyle = '#8b7b78';
  ctx.font = '19px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(rank.desc, 360, 868);

  ctx.fillStyle = '#b8a9a6';
  ctx.font = '16px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('✨ 圣诞限定 3D 互动小游戏 · 把好运派送给你 ✨', 360, 904);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '16px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('小鱼礼物派送局 · 祝你圣诞夜收获满满温暖', 360, 972);

  return canvas.toDataURL('image/png');
}
