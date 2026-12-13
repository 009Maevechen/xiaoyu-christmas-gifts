// 电影级三层景深飘雪与暖金星尘特效 (远景微雪 + 中景晶体雪花 + 前景柔焦大雪花)

export class CinematicSnowFX {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 1;
    this.height = 1;
    this.dpr = 1;
    this.mode = 'MENU'; // MENU(浓郁电影飘雪) | PLAYING(轻盈不挡视野)
    this.time = 0;
    this.flakes = [];
    this.resize();
    this._initFlakes();
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (this.width !== w || this.height !== h) {
      this.width = w;
      this.height = h;
      this.canvas.width = Math.floor(w * this.dpr);
      this.canvas.height = Math.floor(h * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  _createFlake(layer, randomY = true) {
    // layer 0: 远景细雪 | layer 1: 中景飘雪与六角雪晶 | layer 2: 前景景深虚化大雪花
    let r, vy, vxBase, alpha, kind;
    if (layer === 0) {
      r = 1.2 + Math.random() * 1.8;
      vy = 18 + Math.random() * 20;
      vxBase = -6 + Math.random() * 14;
      alpha = 0.28 + Math.random() * 0.34;
      kind = 'dot';
    } else if (layer === 1) {
      r = 2.6 + Math.random() * 3.4;
      vy = 34 + Math.random() * 28;
      vxBase = -10 + Math.random() * 22;
      alpha = 0.48 + Math.random() * 0.38;
      kind = Math.random() < 0.24 ? 'crystal' : (Math.random() < 0.14 ? 'gold' : 'soft');
    } else {
      r = 7.5 + Math.random() * 10.5;
      vy = 52 + Math.random() * 36;
      vxBase = -16 + Math.random() * 30;
      alpha = 0.20 + Math.random() * 0.24;
      kind = Math.random() < 0.22 ? 'goldBokeh' : 'bokeh';
    }

    return {
      layer,
      kind,
      x: Math.random() * (this.width + 80) - 40,
      y: randomY ? Math.random() * this.height : -r * 2 - Math.random() * 40,
      r,
      vy,
      vxBase,
      alpha,
      phase: Math.random() * Math.PI * 2,
      swayAmp: (layer + 1) * (8 + Math.random() * 12),
      swayFreq: 0.7 + Math.random() * 1.1,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.2,
      twinkle: 1.5 + Math.random() * 2.5
    };
  }

  _initFlakes() {
    this.flakes = [];
    for (let i = 0; i < 65; i++) this.flakes.push(this._createFlake(0, true));
    for (let i = 0; i < 48; i++) this.flakes.push(this._createFlake(1, true));
    for (let i = 0; i < 16; i++) this.flakes.push(this._createFlake(2, true));
  }

  _drawCrystal(ctx, r, alpha) {
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = Math.max(1, r * 0.22);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      const cos = Math.cos(a), sin = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(-cos * r, -sin * r);
      ctx.lineTo(cos * r, sin * r);
      ctx.stroke();

      // 雪花末端小分叉
      for (const dir of [-1, 1]) {
        const bx = cos * r * 0.62 * dir;
        const by = sin * r * 0.62 * dir;
        for (const side of [-1, 1]) {
          const ba = a + side * 0.65;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(ba) * r * 0.34 * dir, by + Math.sin(ba) * r * 0.34 * dir);
          ctx.stroke();
        }
      }
    }
  }

  update(dt, mode = 'MENU') {
    this.resize();
    this.mode = mode;
    this.time += dt;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 自然冬夜微风阵风波动
    const globalWind = Math.sin(this.time * 0.42) * 18 + Math.sin(this.time * 1.08) * 7;
    const densityOpacity = mode === 'PLAYING' ? 0.48 : 1.0;

    for (let i = 0; i < this.flakes.length; i++) {
      const f = this.flakes[i];
      // 局内隐藏部分前景大虚化雪花，保证视线清晰
      if (mode === 'PLAYING' && f.layer === 2 && i % 2 === 0) continue;

      const windFactor = f.layer === 0 ? 0.35 : (f.layer === 1 ? 0.85 : 1.35);
      const sway = Math.sin(this.time * f.swayFreq + f.phase) * f.swayAmp;

      f.x += (f.vxBase + globalWind * windFactor + sway) * dt;
      f.y += f.vy * dt;
      f.rot += f.rotSpeed * dt;

      if (f.y > this.height + f.r * 2 + 12) {
        this.flakes[i] = this._createFlake(f.layer, false);
        continue;
      }
      if (f.x < -60) f.x = this.width + 50;
      if (f.x > this.width + 60) f.x = -50;

      const shimmer = 0.78 + Math.sin(this.time * f.twinkle + f.phase) * 0.22;
      const alpha = Math.min(1, f.alpha * shimmer * densityOpacity);

      if (f.kind === 'dot') {
        ctx.fillStyle = `rgba(240, 248, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.kind === 'soft' || f.kind === 'bokeh') {
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        g.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        g.addColorStop(0.45, `rgba(235, 246, 255, ${alpha * 0.62})`);
        g.addColorStop(1, 'rgba(235, 246, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.kind === 'gold' || f.kind === 'goldBokeh') {
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.25);
        g.addColorStop(0, `rgba(255, 244, 196, ${alpha * 1.1})`);
        g.addColorStop(0.5, `rgba(255, 212, 112, ${alpha * 0.45})`);
        g.addColorStop(1, 'rgba(255, 212, 112, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 1.25, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.kind === 'crystal') {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        this._drawCrystal(ctx, f.r * 1.45, alpha);
        ctx.restore();
      }
    }
  }
}
