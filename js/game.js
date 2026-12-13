// 《叮当礼物派送局 3D》核心玩法循环、微缩雪景镜头与粒子特效系统
import { Renderer3D, Node3D, Mesh } from './engine3d.js';
import {
  GEO,
  createGiftBox,
  createPlumpStar,
  createSnowflake3D,
  createSleighTeam,
  createAimReticle,
  createCottage,
  createStormCloud,
  createAirPickup,
  createPineTree,
  createSnowman,
  createDioramaStage
} from './models.js?v=11';
import { SoundManager } from './audio.js';
import { getRankInfo, generateGreetingCardDataURL, pickNextBlessing, formatBlessingLines } from './card.js?v=13';
import { CinematicSnowFX } from './snow.js?v=6';

const LANES = [-3.25, 0, 3.25];
const SLEIGH_Y = 5.45;
const SLEIGH_Z = 4.5;
const AIM_Z = 2.35;
const GAME_DURATION = 60;
const MAX_LIVES = 3;
const BEST_KEY = 'xmas_sleigh_3d_best_v2';

class ChristmasDeliveryGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.renderer = new Renderer3D(this.canvas);
    this.snowFX = new CinematicSnowFX(document.getElementById('snow-fx-canvas'));
    this.sound = new SoundManager();

    this.scene = new Node3D();
    this.villageRoot = new Node3D();
    this.fxRoot = new Node3D();
    this.scene.add(this.villageRoot);

    // 首页微缩雪景拱门盲盒底座 (参考图1风格)
    this.dioramaStage = createDioramaStage();
    this.scene.add(this.dioramaStage.root);

    // 主角雪橇小队
    this.sleigh = createSleighTeam();
    this.scene.add(this.sleigh.root);

    // 屋顶瞄准光圈
    this.aimReticle = createAimReticle();
    this.aimReticle.root.visible = false;
    this.scene.add(this.aimReticle.root);

    this.scene.add(this.fxRoot);

    this._buildEnvironment();
    this._initSnowParticles();

    // 游戏状态
    this.state = 'MENU'; // MENU | PLAYING | RESULT
    this.time = 0;
    this.laneIdx = 1;
    this.sleighX = 0;
    this.sleighPos = [0, 0.82, 0.15];
    this.sleighRotY = 2.48;
    this.camEye = [0, 2.45, 7.8];
    this.camTarget = [0, 0.45, -0.3];

    this.score = 0;
    this.bestScore = Number(localStorage.getItem(BEST_KEY) || 0);
    this.lives = MAX_LIVES;
    this.combo = 0;
    this.maxCombo = 0;
    this.deliveredCount = 0;
    this.perfectCount = 0;
    this.timeLeft = GAME_DURATION;
    this.elapsed = 0;

    this.feverCharge = 0;
    this.inFever = false;
    this.feverTimer = 0;
    this.dizzyTimer = 0;
    this.throwCooldown = 0;
    this.autoDrop = true;
    this.sprintAnnounced = false;
    this.giftColorCursor = 0;

    // 动态实体池
    this.houses = [];
    this.clouds = [];
    this.pickups = [];
    this.scenery = [];
    this.fallingGifts = [];
    this.landedGifts = [];
    this.burstParticles = [];
    this.smokeTimer = 0;
    this.nextRowZ = -8;
    this.rowCounter = 0;

    this._bindUI();
    this._bindInputs();
    this._updateBestLabel();

    this._lastFrame = performance.now();
    requestAnimationFrame((now) => this._loop(now));
  }

  _buildEnvironment() {
    // 北欧清透冬夜白雪主路与两侧软陶雪丘
    const snowRoad = new Mesh(GEO.boxSharp, {
      color: '#edf5ff',
      roughness: 0.80,
      rim: 0.18
    });
    snowRoad.setPos(0, -0.32, -26).setScale(28, 0.64, 120);
    this.villageRoot.add(snowRoad);

    for (const sx of [-1, 1]) {
      const hill = new Mesh(GEO.cyl, {
        color: '#ddebfb',
        roughness: 0.82
      });
      hill.setPos(sx * 11.8, -0.2, -26).setRot(Math.PI / 2, 0, 0).setScale(6.8, 120, 2.6);
      this.villageRoot.add(hill);
    }

    // 淡冰蓝雪橇航道引导线
    for (const lx of LANES) {
      const track = new Mesh(GEO.boxSharp, {
        color: '#c9dff5',
        roughness: 0.84
      });
      track.setPos(lx, 0.01, -24).setScale(0.24, 0.02, 105);
      this.villageRoot.add(track);
    }
  }

  _initSnowParticles() {
    this.snowflakes = [];
    for (let i = 0; i < 66; i++) {
      const isSculpted = i < 10;
      const flake = isSculpted
        ? createSnowflake3D(0.45 + Math.random() * 0.25)
        : new Mesh(GEO.sphereLow, {
            color: i % 5 === 0 ? '#fff2c2' : '#ffffff',
            emissive: i % 5 === 0 ? 0.95 : 0.65,
            opacity: 0.82,
            unlit: true
          });
      if (!isSculpted) {
        const size = 0.08 + Math.random() * 0.12;
        flake.setScale(size);
      }
      const item = {
        mesh: flake,
        isSculpted,
        x: (Math.random() - 0.5) * 20,
        y: Math.random() * 12,
        z: -30 + Math.random() * 40,
        vy: isSculpted ? 0.65 + Math.random() * 0.5 : 1.1 + Math.random() * 1.4,
        drift: Math.random() * Math.PI * 2
      };
      flake.setPos(item.x, item.y, item.z);
      this.scene.add(flake);
      this.snowflakes.push(item);
    }
  }

  _bindUI() {
    this.ui = {
      heroHeader: document.getElementById('hero-script-header'),
      hudPanel: document.getElementById('hud-panel'),
      startPanel: document.getElementById('start-panel'),
      controlsBar: document.getElementById('controls-bar'),
      scoreVal: document.getElementById('score-val'),
      livesVal: document.getElementById('lives-val'),
      timerCard: document.getElementById('timer-card'),
      timerVal: document.getElementById('timer-val'),
      feverTag: document.getElementById('fever-tag'),
      feverFill: document.getElementById('fever-fill'),
      btnHudAuto: document.getElementById('btn-hud-auto'),
      chkAutoDrop: document.getElementById('chk-auto-drop'),
      bestLabel: document.getElementById('best-score-label'),
      btnThrow: document.getElementById('btn-throw'),
      throwBtnText: document.getElementById('throw-btn-text'),
      banner: document.getElementById('center-banner'),
      floatingLayer: document.getElementById('floating-layer'),
      btnSound: document.getElementById('btn-sound'),
      btnHome: document.getElementById('btn-home'),
      rulesModal: document.getElementById('rules-modal'),
      resultModal: document.getElementById('result-modal'),
      resBlessingDisplay: document.getElementById('res-blessing-display'),
      blessingLimitTip: document.getElementById('blessing-limit-tip'),
      btnShuffleBlessing: document.getElementById('btn-shuffle-blessing'),
      resRank: document.getElementById('res-rank'),
      resScore: document.getElementById('res-score'),
      resBest: document.getElementById('res-best'),
      resDelivered: document.getElementById('res-delivered'),
      resCombo: document.getElementById('res-combo'),
      resPerfect: document.getElementById('res-perfect'),
      cardModal: document.getElementById('card-preview-modal'),
      cardImg: document.getElementById('card-preview-img'),
      cardDl: document.getElementById('card-download-link')
    };
    this.currentBlessing = pickNextBlessing();

    // 盲盒伙伴切换
    document.querySelectorAll('.partner-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.unlock();
        this.sound.playSwitch();
        document.querySelectorAll('.partner-card').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.sleigh.setPartner(btn.dataset.partner);
        // Q 弹缩放反馈
        this.sleigh.root.setScale(1.08);
        setTimeout(() => this.sleigh.root.setScale(0.96), 130);
      });
    });

    // 自动空投开关同步
    const syncAuto = (val) => {
      this.autoDrop = val;
      this.ui.chkAutoDrop.checked = val;
      this.ui.btnHudAuto.classList.toggle('active', val);
      this.ui.btnHudAuto.textContent = val ? '🤖 自动空投: 开' : '🤖 自动空投';
    };

    this.ui.chkAutoDrop.addEventListener('change', (e) => syncAuto(e.target.checked));
    this.ui.btnHudAuto.addEventListener('click', () => syncAuto(!this.autoDrop));
    syncAuto(true);

    // 点击出发先展示 1 分钟简洁规则卡片，确认后开始倒计时
    document.getElementById('btn-start').addEventListener('click', () => {
      this.sound.unlock();
      this.sound.playSwitch();
      this.ui.rulesModal.classList.remove('hidden');
    });

    document.getElementById('btn-rules-go').addEventListener('click', () => {
      this.ui.rulesModal.classList.add('hidden');
      this.startGame();
    });

    document.getElementById('btn-replay').addEventListener('click', () => {
      this.sound.playSwitch();
      this.returnToMenu();
    });

    this.ui.btnSound.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.ui.btnSound.textContent = muted ? '🔕' : '🔔';
    });

    this.ui.btnHome.addEventListener('click', () => this.returnToMenu());

    document.getElementById('btn-left').addEventListener('click', () => this.moveLane(-1));
    document.getElementById('btn-right').addEventListener('click', () => this.moveLane(1));
    this.ui.btnThrow.addEventListener('click', () => this.throwGift());

    // 每局游戏最多只能看 2 句祝福语（初始 1 句 + 最多再拆 1 次）
    this.blessingRerollsLeft = 1;
    this.ui.btnShuffleBlessing.addEventListener('click', () => {
      if (this.blessingRerollsLeft <= 0) return;
      this.sound.playSwitch();
      this.blessingRerollsLeft--;
      this.currentBlessing = pickNextBlessing(this.currentBlessing);
      this._renderBlessingBox(this.currentBlessing);
      this._syncBlessingButton();
    });

    // 生成圣诞贺卡 PNG
    document.getElementById('btn-make-card').addEventListener('click', () => {
      const dataUrl = generateGreetingCardDataURL({
        score: this.score,
        delivered: this.deliveredCount,
        maxCombo: this.maxCombo,
        perfects: this.perfectCount,
        partner: this.sleigh.getPartner(),
        nickname: '圣诞小特派员',
        blessing: this.currentBlessing,
        rank: this.currentRank
      });
      this.ui.cardImg.src = dataUrl;
      this.ui.cardDl.href = dataUrl;
      this.ui.cardModal.classList.remove('hidden');
    });

    document.getElementById('btn-close-preview').addEventListener('click', () => {
      this.ui.cardModal.classList.add('hidden');
    });
  }

  _bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      if (this.state === 'MENU' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        if (this.ui.rulesModal.classList.contains('hidden')) {
          this.ui.rulesModal.classList.remove('hidden');
        } else {
          this.ui.rulesModal.classList.add('hidden');
          this.startGame();
        }
        return;
      }
      if (this.state !== 'PLAYING') return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        this.moveLane(-1);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        this.moveLane(1);
      } else if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'KeyW' || e.code === 'Enter') {
        e.preventDefault();
        this.throwGift();
      }
    });

    // 触屏与鼠标拖拽切道 / 轻点空投
    let pointerActive = false;
    let startX = 0;
    let startY = 0;
    let swipedInGesture = false;

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.state !== 'PLAYING') return;
      pointerActive = true;
      startX = e.clientX;
      startY = e.clientY;
      swipedInGesture = false;
    });

    window.addEventListener('pointermove', (e) => {
      if (!pointerActive || this.state !== 'PLAYING') return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 34) {
        this.moveLane(dx > 0 ? 1 : -1);
        startX = e.clientX;
        swipedInGesture = true;
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (!pointerActive) return;
      pointerActive = false;
      if (this.state !== 'PLAYING') return;
      const totalMove = Math.hypot(e.clientX - startX, e.clientY - startY);
      if (!swipedInGesture && totalMove < 14) {
        this.throwGift();
      }
    });
  }

  _renderBlessingBox(text) {
    const lines = formatBlessingLines(text);
    this.ui.resBlessingDisplay.innerHTML = '';
    lines.forEach((line, idx) => {
      const div = document.createElement('div');
      div.className = idx === 0 && lines.length === 2 && line.length <= 7
        ? 'blessing-line greeting-lead'
        : 'blessing-line';
      div.textContent = line;
      this.ui.resBlessingDisplay.appendChild(div);
    });
  }

  _syncBlessingButton() {
    const btn = this.ui.btnShuffleBlessing;
    if (this.blessingRerollsLeft > 0) {
      btn.disabled = false;
      btn.textContent = `🎲 再拆一句 (剩${this.blessingRerollsLeft}次)`;
      this.ui.blessingLimitTip.textContent = '💌 每局可拆 2 句专属祝福';
    } else {
      btn.disabled = true;
      btn.textContent = '已拆完 · 再玩解锁';
      this.ui.blessingLimitTip.textContent = '✨ 再玩一局才有下一个祝福语哦～';
    }
  }

  _updateBestLabel() {
    this.ui.bestLabel.textContent = `🏆 最高纪录：${this.bestScore}`;
  }

  returnToMenu() {
    this.state = 'MENU';
    this.sound.stopBgm();
    this.sound.feverMode = false;
    document.body.classList.remove('fever-bg');
    this.renderer.env.feverMix = 0;

    this.ui.rulesModal.classList.add('hidden');
    this.ui.resultModal.classList.add('hidden');
    this.ui.cardModal.classList.add('hidden');
    this.ui.hudPanel.classList.add('hidden');
    this.ui.controlsBar.classList.add('hidden');
    this.ui.heroHeader.classList.remove('hidden');
    this.ui.startPanel.classList.remove('hidden');
    this.aimReticle.root.visible = false;
    this._clearWorldEntities();
  }

  startGame() {
    this.sound.unlock();
    this.sound.feverMode = false;
    this.sound.startBgm();

    this._clearWorldEntities();

    this.state = 'PLAYING';
    this.laneIdx = 1;
    this.sleighX = 0;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.combo = 0;
    this.maxCombo = 0;
    this.deliveredCount = 0;
    this.perfectCount = 0;
    this.timeLeft = GAME_DURATION;
    this.elapsed = 0;
    this.feverCharge = 0;
    this.inFever = false;
    this.feverTimer = 0;
    this.dizzyTimer = 0;
    this.throwCooldown = 0;
    this.sprintAnnounced = false;
    this.rowCounter = 0;

    document.body.classList.remove('fever-bg');
    this.renderer.env.feverMix = 0;

    this.ui.heroHeader.classList.add('hidden');
    this.ui.startPanel.classList.add('hidden');
    this.ui.rulesModal.classList.add('hidden');
    this.ui.resultModal.classList.add('hidden');
    this.ui.cardModal.classList.add('hidden');
    this.ui.hudPanel.classList.remove('hidden');
    this.ui.controlsBar.classList.remove('hidden');
    this.ui.timerCard.classList.remove('urgent');

    // 预生成前方童话雪镇街区
    this.nextRowZ = -6;
    for (let i = 0; i < 9; i++) {
      this._spawnVillageRow(this.nextRowZ);
      this.nextRowZ -= 7.2;
    }

    this._syncHud();
    this.showBanner('🎄 瞄准发光烟囱与红靴邮筒，投递圣诞礼物！');
  }

  _clearWorldEntities() {
    const removeAll = (arr, parent = this.villageRoot) => {
      arr.forEach((item) => parent.remove(item.root || item.mesh || item));
      arr.length = 0;
    };
    removeAll(this.houses);
    removeAll(this.clouds);
    removeAll(this.pickups);
    removeAll(this.scenery);
    removeAll(this.landedGifts);
    removeAll(this.fallingGifts, this.fxRoot);
    removeAll(this.burstParticles, this.fxRoot);
  }

  moveLane(delta) {
    if (this.state !== 'PLAYING') return;
    const next = Math.max(0, Math.min(2, this.laneIdx + delta));
    if (next !== this.laneIdx) {
      this.laneIdx = next;
      this.sound.playSwitch();
    }
  }

  _spawnVillageRow(zPos) {
    this.rowCounter++;

    // 道路左右两侧棉花糖积雪松树与礼帽雪人
    for (const side of [-1, 1]) {
      const px = side * (6.2 + Math.random() * 2.2);
      const tree = createPineTree(0.88 + Math.random() * 0.35, this.rowCounter % 3 === 0);
      tree.setPos(px, 0, zPos + (Math.random() - 0.5) * 2.4);
      this.villageRoot.add(tree);
      this.scenery.push({ root: tree, z: tree.position[2] });

      if (Math.random() < 0.32) {
        const sm = createSnowman();
        sm.setPos(side * 5.2, 0, zPos + 2.2).setRot(0, side * -0.5, 0).setScale(0.78);
        this.villageRoot.add(sm);
        this.scenery.push({ root: sm, z: zPos + 2.2 });
      }
    }

    // 三条主航道排布逻辑
    const laneOrder = [0, 1, 2].sort(() => Math.random() - 0.5);
    const isWarmup = this.elapsed < 13 && this.rowCounter <= 4;
    const isSprint = this.timeLeft <= 15;

    const houseCount = isSprint ? 2 : (Math.random() < 0.45 ? 2 : 1);
    const usedLanes = new Set();

    for (let i = 0; i < houseCount; i++) {
      const ln = laneOrder[i];
      usedLanes.add(ln);
      // 约 26%~35% 概率刷出参考图2巨型圣诞红靴许愿邮筒 (+250分!)
      const goldenChance = isSprint ? 0.38 : 0.25;
      const isGolden = this.rowCounter > 1 && Math.random() < goldenChance;
      const cottage = createCottage(this.rowCounter + i, isGolden);
      cottage.lane = ln;
      cottage.x = LANES[ln];
      cottage.z = zPos;
      cottage.root.setPos(cottage.x, 0, cottage.z);
      this.villageRoot.add(cottage.root);
      this.houses.push(cottage);
    }

    // 空中障碍乌云 (绝不堵死所有航道，暖身前两排不刷)
    const freeLanes = [0, 1, 2].filter((l) => !usedLanes.has(l));
    if (!isWarmup && this.rowCounter > 2 && freeLanes.length > 0 && Math.random() < 0.46) {
      const cloudLane = freeLanes[0];
      const cloud = createStormCloud();
      cloud.lane = cloudLane;
      cloud.x = LANES[cloudLane];
      cloud.z = zPos + 1.2;
      cloud.seed = Math.random() * 6;
      cloud.hit = false;
      cloud.root.setPos(cloud.x, 5.45, cloud.z);
      this.villageRoot.add(cloud.root);
      this.clouds.push(cloud);
    } else if (freeLanes.length > 0 && this.rowCounter > 3 && Math.random() < 0.28) {
      // 空中惊喜道具：魔法加时金铃 / 极光五角金星
      const pickLane = freeLanes[freeLanes.length - 1];
      const pType = Math.random() < 0.62 ? 'clock' : 'star';
      const pickup = createAirPickup(pType);
      pickup.lane = pickLane;
      pickup.x = LANES[pickLane];
      pickup.z = zPos;
      pickup.seed = Math.random() * 6;
      pickup.collected = false;
      pickup.root.setPos(pickup.x, 5.45, pickup.z);
      this.villageRoot.add(pickup.root);
      this.pickups.push(pickup);
    }
  }

  _findTargetHouse() {
    const catchWidth = this.inFever ? 2.75 : 1.72;
    let best = null;
    let bestDist = Infinity;

    for (let i = 0; i < this.houses.length; i++) {
      const h = this.houses[i];
      if (h.delivered || h._reserved) continue;
      if (h.z < -0.9 || h.z > 4.85) continue;
      const dx = Math.abs(h.x - this.sleighX);
      if (dx > catchWidth) continue;
      const dz = Math.abs(h.z - AIM_Z);
      const scoreDist = dz + dx * 0.45;
      if (scoreDist < bestDist) {
        bestDist = scoreDist;
        best = h;
      }
    }
    return best;
  }

  throwGift() {
    if (this.state !== 'PLAYING' || this.throwCooldown > 0) return;
    this.sound.unlock();
    this.throwCooldown = this.inFever ? 0.09 : 0.17;
    this.sound.playThrow();

    const giftNode = createGiftBox(this.giftColorCursor++, 0.56);
    const startPos = [this.sleighX, SLEIGH_Y - 0.35, SLEIGH_Z - 0.35];
    giftNode.setPos(startPos[0], startPos[1], startPos[2]);
    this.fxRoot.add(giftNode);

    const targetHouse = this._findTargetHouse();
    let isPerfect = false;
    if (targetHouse) {
      targetHouse._reserved = true;
      isPerfect = Math.abs(targetHouse.z - AIM_Z) < 1.15 && Math.abs(targetHouse.x - this.sleighX) < 1.05;
    }

    this.fallingGifts.push({
      node: giftNode,
      startPos,
      targetHouse,
      fallbackEnd: [this.sleighX, 0.32, AIM_Z - 0.5],
      isPerfect,
      elapsed: 0,
      duration: 0.22,
      spin: [(Math.random() - 0.5) * 10, 7, (Math.random() - 0.5) * 10]
    });
  }

  _onHouseDelivered(house, isPerfect) {
    house.markDelivered();
    this.deliveredCount++;
    this.combo++;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    if (isPerfect) this.perfectCount++;

    // 克制温和的分值设定：普通烟囱 +10，红靴邮筒 +25，完美空投 +5，彩虹暴走额外 +5
    const basePts = house.isGolden ? 25 : 10;
    const perfBonus = isPerfect ? 5 : 0;
    const feverBonus = this.inFever ? 5 : 0;
    const totalAdd = basePts + perfBonus + feverBonus;

    this.score += totalAdd;
    this.sound.playHit(this.combo, house.isGolden, isPerfect);

    // 3D 星星与迷你礼盒喷发特效 (红靴邮筒重现参考图2礼盒+金星喷涌!)
    this._spawnCelebrationBurst([house.x, house.chimneyTopY + 0.2, house.z], house.isGolden);

    // 屏幕加分飘字
    let label = `+${totalAdd}`;
    let color = '#ffe599';
    if (house.isGolden) {
      label = `🥾 红靴 +${totalAdd}!`;
      color = '#ffd15c';
    } else if (isPerfect) {
      label = `✨ PERFECT +${totalAdd}`;
      color = '#72efdd';
    } else if (this.combo >= 3) {
      label = `🔥 ${this.combo}连击 +${totalAdd}`;
      color = '#ff9ebb';
    }
    this._spawnFloatingText([house.x, house.chimneyTopY + 0.9, house.z], label, color);

    // 彩虹暴走能量充能
    if (!this.inFever) {
      this.feverCharge += house.isGolden ? 2 : 1;
      if (this.feverCharge >= 5) {
        this._activateFever();
      }
    }

    this._syncHud();
  }

  _activateFever() {
    this.inFever = true;
    this.feverTimer = 8.0;
    this.feverCharge = 5;
    this.sound.feverMode = true;
    this.sound.playFever();
    document.body.classList.add('fever-bg');
    this.showBanner('🌈 彩虹暴走时刻！8秒每次空投额外 +5 分，注意躲开乌云！');
    this._syncHud();
  }

  _endFever() {
    this.inFever = false;
    this.feverCharge = 0;
    this.sound.feverMode = false;
    document.body.classList.remove('fever-bg');
    this._syncHud();
  }

  _spawnCelebrationBurst(origin, isBootFountain = false) {
    const count = isBootFountain ? 14 : 9;
    for (let i = 0; i < count; i++) {
      let meshNode;
      if (isBootFountain && i % 2 === 0) {
        // 参考图2同款：从圣诞红靴中喷涌而出的迷你礼盒与圆胖五角金星！
        meshNode = i % 4 === 0
          ? createGiftBox(i, 0.34)
          : createPlumpStar(0.46, '#ffd15c', 0.78);
      } else {
        meshNode = createPlumpStar(0.32, i % 2 === 0 ? '#ffd15c' : '#ff8fab', 0.75);
      }

      meshNode.setPos(origin[0], origin[1], origin[2]);
      this.fxRoot.add(meshNode);

      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.6 + Math.random() * 2.4;
      this.burstParticles.push({
        node: meshNode,
        vx: Math.cos(ang) * spd,
        vy: (isBootFountain ? 5.8 : 4.4) + Math.random() * 2.4,
        vz: Math.sin(ang) * spd,
        gravity: 11.5,
        life: 0,
        maxLife: isBootFountain ? 0.92 : 0.68
      });
    }
  }

  _spawnSmokePuff(pos) {
    const puff = new Mesh(GEO.sphereLow, {
      color: '#ffffff',
      opacity: 0.55,
      roughness: 0.8
    });
    puff.setPos(pos[0], pos[1], pos[2]).setScale(0.22);
    this.fxRoot.add(puff);
    this.burstParticles.push({
      node: puff,
      isSmoke: true,
      vx: (Math.random() - 0.5) * 0.4,
      vy: 1.4,
      vz: 1.8,
      gravity: -0.4,
      life: 0,
      maxLife: 0.75
    });
  }

  _spawnFloatingText(worldPos, text, color = '#ffe599') {
    const pt = this.renderer.projectToScreen(worldPos);
    if (!pt) return;
    const el = document.createElement('div');
    el.className = 'float-pop';
    el.textContent = text;
    el.style.left = `${pt.x}px`;
    el.style.top = `${pt.y}px`;
    el.style.color = color;
    this.ui.floatingLayer.appendChild(el);
    setTimeout(() => el.remove(), 920);
  }

  showBanner(msg) {
    this.ui.banner.textContent = msg;
    this.ui.banner.classList.add('show');
    clearTimeout(this._bannerTimer);
    this._bannerTimer = setTimeout(() => {
      this.ui.banner.classList.remove('show');
    }, 2100);
  }

  _syncHud() {
    this.ui.scoreVal.textContent = String(this.score);
    const fullHearts = '❤️'.repeat(Math.max(0, this.lives));
    const emptyHearts = '🤍'.repeat(Math.max(0, MAX_LIVES - this.lives));
    this.ui.livesVal.textContent = fullHearts + emptyHearts;

    const sec = Math.max(0, Math.ceil(this.timeLeft));
    this.ui.timerVal.textContent = `${sec}s`;
    this.ui.timerCard.classList.toggle('urgent', sec <= 10);

    if (this.inFever) {
      this.ui.feverTag.textContent = `🌈 暴走 ${this.feverTimer.toFixed(1)}s · 连击x${this.combo}`;
      this.ui.feverFill.style.width = `${(this.feverTimer / 8.0) * 100}%`;
    } else {
      this.ui.feverTag.textContent = `⭐ 能量 ${Math.min(5, this.feverCharge)}/5 · 连击x${this.combo}`;
      this.ui.feverFill.style.width = `${(Math.min(5, this.feverCharge) / 5) * 100}%`;
    }
  }

  _finishGame(failedByClouds = false) {
    this.state = 'RESULT';
    this.inFever = false;
    this.sound.feverMode = false;
    this.sound.stopBgm();
    if (failedByClouds) {
      this.sound.playCloudHit();
    } else {
      this.sound.playFinish();
    }
    document.body.classList.remove('fever-bg');
    this.aimReticle.root.visible = false;
    this.ui.controlsBar.classList.add('hidden');

    let isNewBest = false;
    if (!failedByClouds && this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem(BEST_KEY, String(this.bestScore));
      this._updateBestLabel();
      isNewBest = true;
    }

    // 每次结算抽取第 1 句祝福语，并重置本局「再拆一句」次数为 1（每局最多看 2 句）
    this.blessingRerollsLeft = 1;
    this.currentBlessing = pickNextBlessing(this.currentBlessing);
    this._renderBlessingBox(this.currentBlessing);
    this._syncBlessingButton();

    this.currentRank = getRankInfo(this.score, this.currentRank ? this.currentRank.title : '', failedByClouds);
    this.ui.resRank.textContent = this.currentRank.title;
    this.ui.resScore.textContent = String(this.score);
    this.ui.resBest.textContent = failedByClouds
      ? '☁️ 撞到 3 次乌云挑战失败！不过圣诞祝福依然送给你～'
      : isNewBest
        ? `🎉 刷新历史最高纪录！(${this.bestScore})`
        : `历史最高纪录：${this.bestScore}`;
    this.ui.resDelivered.textContent = `${this.deliveredCount} 份`;
    this.ui.resCombo.textContent = `${this.maxCombo} 连`;
    this.ui.resPerfect.textContent = `${this.perfectCount} 次`;

    this.ui.resultModal.classList.remove('hidden');
  }

  _loop(now) {
    const dt = Math.min(0.05, (now - this._lastFrame) / 1000);
    this._lastFrame = now;
    this.time += dt;
    this.renderer.env.time = this.time;

    this._updateSnow(dt);
    this.snowFX.update(dt, this.state);
    this._updateCameraAndSleigh(dt);

    if (this.state === 'MENU') {
      this.dioramaStage.root.visible = true;
      this.villageRoot.visible = false;
      this.dioramaStage.update(this.time);
    } else if (this.state === 'PLAYING') {
      this.dioramaStage.root.visible = false;
      this.villageRoot.visible = true;
      this._updateGameplay(dt);
    } else if (this.state === 'RESULT') {
      this.dioramaStage.root.visible = false;
      this.villageRoot.visible = true;
      this._updateParticles(dt, 4.0);
    }

    this.renderer.render(this.scene);
    requestAnimationFrame((t) => this._loop(t));
  }

  _updateSnow(dt) {
    const forwardDrift = this.state === 'PLAYING' ? 7.5 : 1.0;
    for (let i = 0; i < this.snowflakes.length; i++) {
      const f = this.snowflakes[i];
      f.y -= f.vy * dt;
      f.z += forwardDrift * dt;
      f.x += Math.sin(this.time * 1.6 + f.drift) * 0.45 * dt;

      if (f.y < 0.1 || f.z > 13) {
        f.y = 9.5 + Math.random() * 4;
        f.z = -30 + Math.random() * 36;
        f.x = (Math.random() - 0.5) * 20;
      }
      f.mesh.setPos(f.x, f.y, f.z);
      if (f.isSculpted) {
        f.mesh.rotation[2] += dt * 0.7;
        f.mesh.rotation[1] += dt * 0.45;
      }
    }
  }

  _updateCameraAndSleigh(dt) {
    const lerpRate = Math.min(1, dt * 6.5);

    if (this.state === 'MENU') {
      const targetEye = [0, 2.45, 7.85];
      const targetLook = [0, 0.42, -0.3];
      for (let i = 0; i < 3; i++) {
        this.camEye[i] += (targetEye[i] - this.camEye[i]) * lerpRate;
        this.camTarget[i] += (targetLook[i] - this.camTarget[i]) * lerpRate;
      }

      const hoverY = 0.72 + Math.sin(this.time * 2.6) * 0.08;
      this.sleighPos[0] += (0 - this.sleighPos[0]) * lerpRate;
      this.sleighPos[1] += (hoverY - this.sleighPos[1]) * lerpRate;
      this.sleighPos[2] += (0.18 - this.sleighPos[2]) * lerpRate;
      const showcaseYaw = 2.50 + Math.sin(this.time * 1.1) * 0.14;
      this.sleighRotY += (showcaseYaw - this.sleighRotY) * lerpRate;

      this.sleigh.root.setPos(this.sleighPos[0], this.sleighPos[1], this.sleighPos[2]);
      this.sleigh.root.setRot(0.04, this.sleighRotY, 0);
      this.sleigh.animate(this.time, 0);
    } else {
      const targetX = LANES[this.laneIdx];
      this.sleighX += (targetX - this.sleighX) * Math.min(1, dt * 13.5);
      const bankDelta = targetX - this.sleighX;

      const targetEye = [this.sleighX * 0.22, 9.65, 14.8];
      const targetLook = [this.sleighX * 0.30, 2.15, -5.8];
      for (let i = 0; i < 3; i++) {
        this.camEye[i] += (targetEye[i] - this.camEye[i]) * lerpRate;
        this.camTarget[i] += (targetLook[i] - this.camTarget[i]) * lerpRate;
      }

      const flyY = SLEIGH_Y + Math.sin(this.time * 5.2) * 0.13;
      this.sleighPos[0] = this.sleighX;
      this.sleighPos[1] += (flyY - this.sleighPos[1]) * Math.min(1, dt * 10);
      this.sleighPos[2] += (SLEIGH_Z - this.sleighPos[2]) * Math.min(1, dt * 8);
      this.sleighRotY += (-bankDelta * 0.14 - this.sleighRotY) * Math.min(1, dt * 10);

      this.sleigh.root.setPos(this.sleighPos[0], this.sleighPos[1], this.sleighPos[2]);
      this.sleigh.root.setRot(0.05, this.sleighRotY, -bankDelta * 0.24);
      this.sleigh.animate(this.time, this.dizzyTimer);
    }

    this.renderer.camera.eye = this.camEye;
    this.renderer.camera.target = this.camTarget;
  }

  _updateGameplay(dt) {
    this.elapsed += dt;
    this.timeLeft -= dt;
    if (this.throwCooldown > 0) this.throwCooldown -= dt;
    if (this.dizzyTimer > 0) this.dizzyTimer -= dt;

    if (!this.sprintAnnounced && this.timeLeft <= 15) {
      this.sprintAnnounced = true;
      this.showBanner('🔥 最后 15 秒圣诞狂欢冲刺！红靴邮筒大放送！');
    }

    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this._syncHud();
      this._finishGame();
      return;
    }

    if (this.inFever) {
      this.feverTimer -= dt;
      this.renderer.env.feverMix = Math.min(1, this.renderer.env.feverMix + dt * 4);
      // 彩虹尾迹星尘
      if (Math.random() < 0.65) {
        const star = createPlumpStar(0.24, Math.random() < 0.5 ? '#ffd15c' : '#72efdd', 0.85);
        star.setPos(this.sleighX + (Math.random() - 0.5) * 0.9, SLEIGH_Y - 0.1, SLEIGH_Z + 1.5);
        this.fxRoot.add(star);
        this.burstParticles.push({
          node: star,
          vx: (Math.random() - 0.5) * 0.8,
          vy: 0.5,
          vz: 4.5,
          gravity: 1.5,
          life: 0,
          maxLife: 0.45
        });
      }
      if (this.feverTimer <= 0) {
        this._endFever();
      }
    } else {
      this.renderer.env.feverMix = Math.max(0, this.renderer.env.feverMix - dt * 3);
    }

    // 速度随时间平滑提升，暴走期间额外轻快加速
    const baseSpeed = 11.2 + Math.min(1, this.elapsed / 50) * 3.8;
    const worldSpeed = baseSpeed * (this.inFever ? 1.18 : 1.0);

    // 推进并持续生成街区
    this.nextRowZ += worldSpeed * dt;
    while (this.nextRowZ > -62) {
      this._spawnVillageRow(this.nextRowZ);
      this.nextRowZ -= this.timeLeft <= 15 ? 6.4 : 7.1;
    }

    // 更新小屋与烟囱白烟
    this.smokeTimer -= dt;
    const emitSmoke = this.smokeTimer <= 0;
    if (emitSmoke) this.smokeTimer = 0.34;

    for (let i = this.houses.length - 1; i >= 0; i--) {
      const h = this.houses[i];
      h.z += worldSpeed * dt;
      h.root.position[2] = h.z;
      h.update(dt, this.time);

      if (emitSmoke && !h.delivered && !h.isGolden && h.z > -32 && h.z < 6 && Math.random() < 0.45) {
        this._spawnSmokePuff([h.x, h.chimneyTopY + 0.15, h.z]);
      }

      if (h.z > 16) {
        this.villageRoot.remove(h.root);
        this.houses.splice(i, 1);
      }
    }

    // 更新路边雪松与雪人
    for (let i = this.scenery.length - 1; i >= 0; i--) {
      const s = this.scenery[i];
      s.z += worldSpeed * dt;
      s.root.position[2] = s.z;
      if (s.z > 16) {
        this.villageRoot.remove(s.root);
        this.scenery.splice(i, 1);
      }
    }

    // 更新落在雪地上的礼盒
    for (let i = this.landedGifts.length - 1; i >= 0; i--) {
      const lg = this.landedGifts[i];
      lg.z += worldSpeed * dt;
      lg.mesh.position[2] = lg.z;
      if (lg.z > 16) {
        this.villageRoot.remove(lg.mesh);
        this.landedGifts.splice(i, 1);
      }
    }

    // 更新空中乌云与碰撞
    for (let i = this.clouds.length - 1; i >= 0; i--) {
      const c = this.clouds[i];
      c.z += worldSpeed * dt;
      c.root.position[2] = c.z;
      c.update(this.time, c.seed);

      if (!c.hit && Math.abs(c.z - SLEIGH_Z) < 1.15 && Math.abs(c.x - this.sleighX) < 1.25) {
        c.hit = true;
        const penalty = 10;
        this.score = Math.max(0, this.score - penalty);
        this.lives = Math.max(0, this.lives - 1);
        this.dizzyTimer = 0.7;
        this.combo = 0;
        this.feverCharge = Math.max(0, this.feverCharge - 1);
        this.sound.playCloudHit();
        this._spawnFloatingText([this.sleighX, 6.2, SLEIGH_Z], `☁️ 撞到乌云 -${penalty}分!`, '#ff6b7a');
        this._syncHud();

        if (this.lives <= 0) {
          this.showBanner('☁️ 已撞到 3 次乌云，本局挑战失败！');
          this._finishGame(true);
          return;
        } else {
          this.showBanner(`⚠️ 撞到乌云扣 ${penalty} 分！还剩 ${this.lives} 颗心`);
        }
      }

      if (c.z > 15) {
        this.villageRoot.remove(c.root);
        this.clouds.splice(i, 1);
      }
    }

    // 更新空中惊喜拾取物
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.z += worldSpeed * dt;
      p.root.position[2] = p.z;
      p.update(this.time, p.seed);

      if (!p.collected && Math.abs(p.z - SLEIGH_Z) < 1.25 && Math.abs(p.x - this.sleighX) < 1.35) {
        p.collected = true;
        this.sound.playPickup(p.type);
        this._spawnCelebrationBurst([p.x, 5.4, p.z], false);

        if (p.type === 'clock') {
          this.score += 20;
          this._spawnFloatingText([p.x, 6.0, p.z], '🔔 圣诞金铃 +20!', '#7ce8ff');
          this.showBanner('🔔 拾取魔法圣诞铃铛！额外奖励 +20 分！');
        } else {
          this._spawnFloatingText([p.x, 6.0, p.z], '⭐ 极光能量满格!', '#ffd15c');
          this._activateFever();
        }
        this.villageRoot.remove(p.root);
        this.pickups.splice(i, 1);
        continue;
      }

      if (p.z > 15) {
        this.villageRoot.remove(p.root);
        this.pickups.splice(i, 1);
      }
    }

    // 瞄准光圈实时锁定提示 & 自动空投辅助
    const lockedHouse = this._findTargetHouse();
    this.aimReticle.root.visible = true;
    if (lockedHouse) {
      this.aimReticle.root.setPos(lockedHouse.x, lockedHouse.chimneyTopY + 0.08, lockedHouse.z);
      this.aimReticle.setLocked(true, this.time);
      this.ui.btnThrow.classList.add('locked-glow');
      this.ui.throwBtnText.textContent = lockedHouse.isGolden ? '投进红靴 +25!' : '瞄准就绪 · 空投!';

      if (this.autoDrop && this.throwCooldown <= 0 && Math.abs(lockedHouse.z - AIM_Z) < 1.25) {
        this.throwGift();
      }
    } else {
      this.aimReticle.root.setPos(this.sleighX, 0.12, AIM_Z);
      this.aimReticle.setLocked(false, this.time);
      this.ui.btnThrow.classList.remove('locked-glow');
      this.ui.throwBtnText.textContent = '投递礼物';
    }

    // 更新抛物线落下的礼物盒
    for (let i = this.fallingGifts.length - 1; i >= 0; i--) {
      const g = this.fallingGifts[i];
      g.elapsed += dt;
      const t = Math.min(1, g.elapsed / g.duration);

      const endPos = g.targetHouse
        ? [g.targetHouse.x, g.targetHouse.chimneyTopY + 0.1, g.targetHouse.z]
        : g.fallbackEnd;

      const px = g.startPos[0] + (endPos[0] - g.startPos[0]) * t;
      const pz = g.startPos[2] + (endPos[2] - g.startPos[2]) * t;
      const arc = Math.sin(t * Math.PI) * 0.95;
      const py = g.startPos[1] + (endPos[1] - g.startPos[1]) * t + arc;

      g.node.setPos(px, py, pz);
      g.node.rotation[0] += g.spin[0] * dt;
      g.node.rotation[1] += g.spin[1] * dt;
      g.node.rotation[2] += g.spin[2] * dt;

      if (t >= 1) {
        this.fxRoot.remove(g.node);
        if (g.targetHouse) {
          this._onHouseDelivered(g.targetHouse, g.isPerfect);
        } else {
          // 落在雪地上留作小礼盒景物
          g.node.setPos(endPos[0], 0.30, endPos[2]).setRot(0, g.node.rotation[1], 0);
          this.villageRoot.add(g.node);
          this.landedGifts.push({ mesh: g.node, z: endPos[2] });
        }
        this.fallingGifts.splice(i, 1);
      }
    }

    this._updateParticles(dt, worldSpeed);
    this._syncHud();
  }

  _updateParticles(dt, worldSpeed) {
    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const p = this.burstParticles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.fxRoot.remove(p.node);
        this.burstParticles.splice(i, 1);
        continue;
      }

      p.vy -= p.gravity * dt;
      p.node.position[0] += p.vx * dt;
      p.node.position[1] += p.vy * dt;
      p.node.position[2] += (p.vz + worldSpeed * 0.45) * dt;

      const prog = p.life / p.maxLife;
      if (p.isSmoke) {
        const s = 0.22 + prog * 0.42;
        p.node.setScale(s);
        p.node.material.opacity = 0.52 * (1 - prog);
      } else {
        p.node.rotation[1] += 6 * dt;
        p.node.rotation[2] += 4 * dt;
        const shrink = prog > 0.7 ? 1 - (prog - 0.7) / 0.3 : 1;
        p.node.setScale(Math.max(0.05, shrink));
      }
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__xmasGame = new ChristmasDeliveryGame();
  // 适配微信内置浏览器自动解锁八音盒音效
  document.addEventListener('WeixinJSBridgeReady', () => {
    if (window.__xmasGame && window.__xmasGame.sound) {
      window.__xmasGame.sound.unlock();
    }
  }, false);
});
