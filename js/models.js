// C4D 软萌黏土盲盒风 3D 角色与微缩圣诞雪镇模型库
import { Node3D, Mesh, Geometry } from './engine3d.js';

export const GEO = {
  sphere: Geometry.sphere(0.5, 16, 22),
  sphereLow: Geometry.sphere(0.5, 10, 14),
  boxRound: Geometry.roundedBox(1, 1, 1, 0.24, 3),
  boxSoft: Geometry.roundedBox(1, 1, 1, 0.36, 4),
  boxSharp: Geometry.roundedBox(1, 1, 1, 0.1, 2),
  cyl: Geometry.cylinder(0.5, 0.5, 1, 18),
  cone: Geometry.cylinder(0.02, 0.55, 1, 18),
  coneSoft: Geometry.cylinder(0.16, 0.58, 1, 18),
  torus: Geometry.torus(0.5, 0.15, 12, 24),
  torusThick: Geometry.torus(0.5, 0.22, 12, 24),
  torusThin: Geometry.torus(0.5, 0.06, 8, 24),
  disc: Geometry.disc(0.5, 24)
};

// 参考图同款高级圣诞礼盒配色（复古红金、松林绿金、香芋紫金、暖橘奶金）
const GIFT_PALETTES = [
  { box: '#d62839', ribbon: '#f6c863' },
  { box: '#28664b', ribbon: '#f6c863' },
  { box: '#845ec2', ribbon: '#f7d070' },
  { box: '#e0533c', ribbon: '#fff1c1' }
];

// 圆润胖五角金星 (参考图同款立体发光大金星)
export function createPlumpStar(size = 1.0, color = '#ffd966', emissive = 0.62) {
  const root = new Node3D();
  const core = new Mesh(GEO.sphere, { color, roughness: 0.25, emissive });
  core.setScale(0.46 * size, 0.46 * size, 0.32 * size);
  root.add(core);

  for (let i = 0; i < 5; i++) {
    const ang = (i * Math.PI * 2) / 5;
    const armPivot = new Node3D().setRot(0, 0, ang);
    const cone = new Mesh(GEO.coneSoft, { color, roughness: 0.25, emissive });
    cone.setPos(0, 0.30 * size, 0).setScale(0.38 * size, 0.44 * size, 0.28 * size);
    armPivot.add(cone);
    root.add(armPivot);
  }
  return root;
}

// 立体圆润六角白雪花 (参考图右上角同款 3D 黏土雪花!)
export function createSnowflake3D(size = 0.65) {
  const root = new Node3D();
  const mat = { color: '#ffffff', roughness: 0.72, emissive: 0.22, rim: 0.45 };
  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI) / 3;
    const arm = new Mesh(GEO.boxSoft, mat);
    arm.setRot(0, 0, ang).setScale(size * 0.14, size * 1.12, size * 0.14);
    root.add(arm);

    for (const dir of [-1, 1]) {
      const tipPivot = new Node3D().setRot(0, 0, ang);
      for (const side of [-1, 1]) {
        const twig = new Mesh(GEO.boxSoft, mat);
        twig.setPos(side * size * 0.12, dir * size * 0.34, 0)
          .setRot(0, 0, side * dir * -0.78)
          .setScale(size * 0.1, size * 0.28, size * 0.12);
        tipPivot.add(twig);
      }
      root.add(tipPivot);
    }
  }
  return root;
}

export function createGiftBox(paletteIdx = 0, size = 0.62) {
  const pal = GIFT_PALETTES[paletteIdx % GIFT_PALETTES.length];
  const root = new Node3D();

  const body = new Mesh(GEO.boxRound, { color: pal.box, roughness: 0.58, rim: 0.35 });
  body.setScale(size, size, size);
  root.add(body);

  const rib1 = new Mesh(GEO.boxSharp, { color: pal.ribbon, roughness: 0.35, emissive: 0.12 });
  rib1.setScale(size * 1.05, size * 1.05, size * 0.2);
  root.add(rib1);

  const rib2 = new Mesh(GEO.boxSharp, { color: pal.ribbon, roughness: 0.35, emissive: 0.12 });
  rib2.setScale(size * 0.2, size * 1.05, size * 1.05);
  root.add(rib2);

  const bowL = new Mesh(GEO.torus, { color: pal.ribbon, roughness: 0.35, emissive: 0.14 });
  bowL.setPos(-size * 0.14, size * 0.54, 0).setRot(0, 0, 0.45).setScale(size * 0.34, size * 0.24, size * 0.24);
  root.add(bowL);

  const bowR = new Mesh(GEO.torus, { color: pal.ribbon, roughness: 0.35, emissive: 0.14 });
  bowR.setPos(size * 0.14, size * 0.54, 0).setRot(0, 0, -0.45).setScale(size * 0.34, size * 0.24, size * 0.24);
  root.add(bowR);

  return root;
}

// ================== 4 位软陶盲盒领航伙伴 (含参考图2围巾小狐狸!) ==================

function buildFox() {
  const root = new Node3D();

  // 圆润小狐狸身体
  const body = new Mesh(GEO.sphere, { color: '#eb6424', roughness: 0.65 });
  body.setPos(0, 0.54, 0).setScale(0.74, 0.82, 0.78);
  root.add(body);

  // 奶油白胸毛肚皮
  const belly = new Mesh(GEO.sphere, { color: '#fff7ed', roughness: 0.72 });
  belly.setPos(0, 0.50, -0.14).setScale(0.54, 0.64, 0.58);
  root.add(belly);

  // 红围巾 + 垂坠围巾尾 (参考图2标志细节)
  const scarf = new Mesh(GEO.torusThick, { color: '#d62839', roughness: 0.65 });
  scarf.setPos(0, 0.82, -0.04).setRot(Math.PI / 2, 0, 0).setScale(0.66, 0.66, 0.72);
  root.add(scarf);

  const scarfTail = new Mesh(GEO.boxSoft, { color: '#d62839', roughness: 0.65 });
  scarfTail.setPos(0.24, 0.66, 0.16).setRot(0.3, 0, -0.35).setScale(0.18, 0.38, 0.12);
  root.add(scarfTail);

  // 蓬松白尖大尾巴
  const tailPivot = new Node3D().setPos(0, 0.44, 0.34);
  const tailMain = new Mesh(GEO.sphere, { color: '#eb6424', roughness: 0.65 });
  tailMain.setPos(0, 0.18, 0.30).setRot(0.55, 0, 0).setScale(0.42, 0.44, 0.72);
  const tailTip = new Mesh(GEO.sphereLow, { color: '#fff9f2', roughness: 0.7 });
  tailTip.setPos(0, 0.38, 0.56).setScale(0.32, 0.32, 0.36);
  tailPivot.add(tailMain).add(tailTip);
  root.add(tailPivot);

  // 大脑袋 (朝向 -Z)
  const headGroup = new Node3D().setPos(0, 1.12, -0.06);
  root.add(headGroup);

  const head = new Mesh(GEO.sphere, { color: '#eb6424', roughness: 0.64 });
  head.setScale(0.78, 0.70, 0.72);
  headGroup.add(head);

  // 狐狸白色脸颊与小尖吻
  const cheekWhite = new Mesh(GEO.sphere, { color: '#fff9f2', roughness: 0.72 });
  cheekWhite.setPos(0, -0.10, -0.14).setScale(0.72, 0.44, 0.62);
  headGroup.add(cheekWhite);

  const snout = new Mesh(GEO.coneSoft, { color: '#fff9f2', roughness: 0.7 });
  snout.setPos(0, -0.06, -0.38).setRot(-Math.PI / 2, 0, 0).setScale(0.32, 0.30, 0.24);
  headGroup.add(snout);

  const nose = new Mesh(GEO.sphereLow, { color: '#231917', roughness: 0.25 });
  nose.setPos(0, -0.03, -0.52).setScale(0.13);
  headGroup.add(nose);

  for (const sx of [-1, 1]) {
    const eye = new Mesh(GEO.sphereLow, { color: '#211817', roughness: 0.15 });
    eye.setPos(sx * 0.20, 0.06, -0.32).setScale(0.11);
    headGroup.add(eye);

    const ear = new Mesh(GEO.coneSoft, { color: '#eb6424', roughness: 0.65 });
    ear.setPos(sx * 0.26, 0.38, 0.02).setRot(0, 0, sx * -0.28).setScale(0.28, 0.36, 0.22);
    headGroup.add(ear);

    const earTip = new Mesh(GEO.cone, { color: '#2d1e1b', roughness: 0.6 });
    earTip.setPos(sx * 0.31, 0.52, 0.02).setRot(0, 0, sx * -0.28).setScale(0.16, 0.18, 0.14);
    headGroup.add(earTip);
  }

  // 深棕色小短靴腿
  const legL = new Node3D().setPos(-0.18, 0.22, -0.04);
  legL.add(new Mesh(GEO.cyl, { color: '#2d1e1b', roughness: 0.65 }).setPos(0, -0.1, 0).setScale(0.18, 0.28, 0.2));
  root.add(legL);

  const legR = new Node3D().setPos(0.18, 0.22, -0.04);
  legR.add(new Mesh(GEO.cyl, { color: '#2d1e1b', roughness: 0.65 }).setPos(0, -0.1, 0).setScale(0.18, 0.28, 0.2));
  root.add(legR);

  return {
    root,
    animate(t) {
      root.position[1] = Math.abs(Math.sin(t * 9.5)) * 0.08;
      headGroup.rotation[2] = Math.sin(t * 6) * 0.06;
      tailPivot.rotation[1] = Math.sin(t * 11) * 0.35;
      legL.rotation[0] = Math.sin(t * 11) * 0.55;
      legR.rotation[0] = -Math.sin(t * 11) * 0.55;
    }
  };
}

function buildReindeer() {
  const root = new Node3D();

  const body = new Mesh(GEO.boxSoft, { color: '#b56e3b', roughness: 0.64 });
  body.setPos(0, 0.52, 0).setScale(0.76, 0.68, 1.12);
  root.add(body);

  const belly = new Mesh(GEO.sphere, { color: '#f8e3cb', roughness: 0.72 });
  belly.setPos(0, 0.42, -0.05).setScale(0.58, 0.48, 0.85);
  root.add(belly);

  const tail = new Mesh(GEO.sphereLow, { color: '#f8e3cb', roughness: 0.7 });
  tail.setPos(0, 0.72, 0.58).setScale(0.24, 0.24, 0.28);
  root.add(tail);

  const collar = new Mesh(GEO.torus, { color: '#d62839', roughness: 0.55 });
  collar.setPos(0, 0.76, -0.44).setRot(1.1, 0, 0).setScale(0.62, 0.62, 0.65);
  root.add(collar);

  const bell = new Mesh(GEO.sphereLow, { color: '#ffd166', roughness: 0.28, emissive: 0.32 });
  bell.setPos(0, 0.54, -0.62).setScale(0.22);
  root.add(bell);

  const headGroup = new Node3D().setPos(0, 1.04, -0.58);
  root.add(headGroup);

  const head = new Mesh(GEO.sphere, { color: '#c47943', roughness: 0.62 });
  head.setScale(0.68, 0.64, 0.72);
  headGroup.add(head);

  const snout = new Mesh(GEO.sphere, { color: '#f8dfc2', roughness: 0.68 });
  snout.setPos(0, -0.08, -0.32).setScale(0.42, 0.34, 0.36);
  headGroup.add(snout);

  const nose = new Mesh(GEO.sphereLow, { color: '#ff2a4b', roughness: 0.25, emissive: 0.95 });
  nose.setPos(0, -0.02, -0.52).setScale(0.22);
  headGroup.add(nose);

  for (const sx of [-1, 1]) {
    const eye = new Mesh(GEO.sphereLow, { color: '#1d1e2c', roughness: 0.15 });
    eye.setPos(sx * 0.21, 0.08, -0.30).setScale(0.11);
    headGroup.add(eye);

    const ear = new Mesh(GEO.sphereLow, { color: '#b56e3b', roughness: 0.65 });
    ear.setPos(sx * 0.38, 0.14, 0.02).setRot(0, 0, sx * -0.4).setScale(0.26, 0.13, 0.16);
    headGroup.add(ear);

    const antlerMain = new Mesh(GEO.cyl, { color: '#fff3db', roughness: 0.58 });
    antlerMain.setPos(sx * 0.2, 0.44, 0.04).setRot(0, 0, sx * -0.32).setScale(0.1, 0.42, 0.1);
    headGroup.add(antlerMain);

    const antlerBranch = new Mesh(GEO.cyl, { color: '#fff3db', roughness: 0.58 });
    antlerBranch.setPos(sx * 0.32, 0.48, 0.04).setRot(0, 0, sx * -1.05).setScale(0.08, 0.22, 0.08);
    headGroup.add(antlerBranch);
  }

  const legs = [];
  const legCoords = [
    [-0.24, 0.22, -0.34],
    [0.24, 0.22, -0.34],
    [-0.24, 0.22, 0.34],
    [0.24, 0.22, 0.34]
  ];
  legCoords.forEach(([lx, ly, lz], idx) => {
    const legPivot = new Node3D().setPos(lx, ly, lz);
    const legMesh = new Mesh(GEO.cyl, { color: '#8d5128', roughness: 0.65 });
    legMesh.setPos(0, -0.16, 0).setScale(0.16, 0.38, 0.16);
    legPivot.add(legMesh);
    root.add(legPivot);
    legs.push({ pivot: legPivot, phase: idx < 2 ? 0 : Math.PI });
  });

  return {
    root,
    animate(t) {
      headGroup.position[1] = 1.04 + Math.sin(t * 9) * 0.04;
      headGroup.rotation[0] = Math.sin(t * 9) * 0.07;
      tail.rotation[2] = Math.sin(t * 14) * 0.35;
      nose.material.emissive = 0.8 + Math.sin(t * 7) * 0.25;
      legs.forEach((l, i) => {
        l.pivot.rotation[0] = Math.sin(t * 12 + l.phase + (i % 2) * 0.4) * 0.65;
      });
    }
  };
}

function buildPenguin() {
  const root = new Node3D();

  // 经典黏土动画 Pingu 企鹅：光滑纯黑保龄球流线机身
  const body = new Mesh(GEO.sphere, { color: '#17181f', roughness: 0.52, rim: 0.44 });
  body.setPos(0, 0.56, 0).setScale(0.84, 1.04, 0.80);
  root.add(body);

  // 标志性纯白椭圆肚皮
  const belly = new Mesh(GEO.sphere, { color: '#ffffff', roughness: 0.62 });
  belly.setPos(0, 0.48, -0.15).setScale(0.62, 0.72, 0.58);
  root.add(belly);

  // 圆润纯黑小脑袋 (无遮挡，完整呈现经典 Pingu 剪影!)
  const headGroup = new Node3D().setPos(0, 1.12, -0.02);
  root.add(headGroup);

  const head = new Mesh(GEO.sphere, { color: '#17181f', roughness: 0.50, rim: 0.44 });
  head.setScale(0.70, 0.66, 0.68);
  headGroup.add(head);

  // 标志性 Pingu 大圆白眼眶 + 乌黑亮晶晶大瞳孔
  for (const sx of [-1, 1]) {
    const eyeWhite = new Mesh(GEO.sphereLow, { color: '#ffffff', roughness: 0.35 });
    eyeWhite.setPos(sx * 0.16, 0.08, -0.30).setScale(0.18, 0.21, 0.10);
    headGroup.add(eyeWhite);

    const pupil = new Mesh(GEO.sphereLow, { color: '#111116', roughness: 0.12 });
    pupil.setPos(sx * 0.16, 0.08, -0.34).setScale(0.105, 0.12, 0.08);
    headGroup.add(pupil);
  }

  // 经典「Noot Noot!」亮红色圆嘟嘟厚嘴唇/小喇叭嘴
  const beakBase = new Mesh(GEO.cyl, { color: '#ef3b24', roughness: 0.38 });
  beakBase.setPos(0, -0.06, -0.39).setRot(Math.PI / 2, 0, 0).setScale(0.24, 0.26, 0.20);
  headGroup.add(beakBase);

  const beakLip = new Mesh(GEO.torusThick, { color: '#f24329', roughness: 0.36 });
  beakLip.setPos(0, -0.06, -0.50).setScale(0.24, 0.20, 0.22);
  headGroup.add(beakLip);

  const beakHole = new Mesh(GEO.disc, { color: '#420d0c', unlit: true });
  beakHole.setPos(0, -0.06, -0.52).setRot(-Math.PI / 2, 0, 0).setScale(0.14, 1, 0.12);
  headGroup.add(beakHole);

  // 经典修长黑翅膀（一扑一扑欢快扇动）
  const wingL = new Node3D().setPos(-0.40, 0.74, 0);
  wingL.add(new Mesh(GEO.boxSoft, { color: '#17181f', roughness: 0.52, rim: 0.4 }).setPos(-0.14, -0.18, 0).setRot(0, 0, -0.22).setScale(0.14, 0.54, 0.26));
  root.add(wingL);

  const wingR = new Node3D().setPos(0.40, 0.74, 0);
  wingR.add(new Mesh(GEO.boxSoft, { color: '#17181f', roughness: 0.52, rim: 0.4 }).setPos(0.14, -0.18, 0).setRot(0, 0, 0.22).setScale(0.14, 0.54, 0.26));
  root.add(wingR);

  // 经典扁宽亮橘色企鹅大脚掌（左右摇摆走路！）
  const footL = new Node3D().setPos(-0.20, 0.14, -0.06);
  footL.add(new Mesh(GEO.boxSoft, { color: '#ff8c1a', roughness: 0.48 }).setPos(0, -0.04, -0.12).setScale(0.26, 0.11, 0.42));
  root.add(footL);

  const footR = new Node3D().setPos(0.20, 0.14, -0.06);
  footR.add(new Mesh(GEO.boxSoft, { color: '#ff8c1a', roughness: 0.48 }).setPos(0, -0.04, -0.12).setScale(0.26, 0.11, 0.42));
  root.add(footR);

  return {
    root,
    animate(t) {
      root.position[1] = Math.abs(Math.sin(t * 9.5)) * 0.08;
      root.rotation[2] = Math.sin(t * 9.5) * 0.11;
      headGroup.rotation[0] = Math.sin(t * 9.5) * 0.06;
      wingL.rotation[2] = -0.35 - Math.sin(t * 14) * 0.42;
      wingR.rotation[2] = 0.35 + Math.sin(t * 14) * 0.42;
      footL.rotation[0] = Math.sin(t * 9.5) * 0.35;
      footR.rotation[0] = -Math.sin(t * 9.5) * 0.35;
    }
  };
}

// ================== 圣诞老人雪橇总成 (参考图1圆润白毛边圣诞老人) ==================

export function createSleighTeam() {
  const root = new Node3D();

  const sleighGroup = new Node3D().setPos(0, 0, 0.85);
  root.add(sleighGroup);

  const hull = new Mesh(GEO.boxSoft, { color: '#d62839', roughness: 0.55, rim: 0.38 });
  hull.setPos(0, 0.46, 0).setScale(1.38, 0.58, 1.70);
  sleighGroup.add(hull);

  // 棉花糖白绒边装饰 + 暖金滑撬
  const furTrim = new Mesh(GEO.boxSoft, { color: '#fff9f5', roughness: 0.76 });
  furTrim.setPos(0, 0.73, 0.06).setScale(1.45, 0.17, 1.60);
  sleighGroup.add(furTrim);

  const backRest = new Mesh(GEO.boxSoft, { color: '#b51d2c', roughness: 0.56 });
  backRest.setPos(0, 0.90, 0.66).setRot(-0.2, 0, 0).setScale(1.32, 0.64, 0.30);
  sleighGroup.add(backRest);

  for (const sx of [-1, 1]) {
    const runner = new Mesh(GEO.boxRound, { color: '#f5c156', roughness: 0.34, emissive: 0.14 });
    runner.setPos(sx * 0.54, 0.08, -0.05).setScale(0.12, 0.12, 2.05);
    sleighGroup.add(runner);

    const curl = new Mesh(GEO.torus, { color: '#f5c156', roughness: 0.34, emissive: 0.14 });
    curl.setPos(sx * 0.54, 0.26, -1.04).setRot(0, Math.PI / 2, 0).setScale(0.36, 0.36, 0.45);
    sleighGroup.add(curl);

    // 发光暖金珍珠灯串缰绳 (致敬参考图发光珍珠灯绳!)
    const rein = new Mesh(GEO.cyl, { color: '#d4a373', roughness: 0.7 });
    rein.setPos(sx * 0.38, 0.64, -1.08).setRot(Math.PI / 2, 0, sx * -0.06).setScale(0.045, 1.48, 0.045);
    sleighGroup.add(rein);

    for (let b = 0; b < 6; b++) {
      const pearl = new Mesh(GEO.sphereLow, {
        color: '#fff4d2',
        roughness: 0.18,
        emissive: 0.85
      });
      pearl.setPos(sx * (0.38 - b * 0.01), 0.64, -0.46 - b * 0.24).setScale(0.11);
      sleighGroup.add(pearl);
    }
  }

  // 参考图4精修版：暖桃粉软陶脸颊 + 紧凑亮黑豆豆眼 + 蓬松翘胡子大笑嘴 + 多层云朵水滴大胡子 + 向右俏皮垂落软绒圣诞帽
  const santa = new Node3D().setPos(0, 0.72, -0.06);
  sleighGroup.add(santa);

  const coat = new Mesh(GEO.sphere, { color: '#df2935', roughness: 0.65 });
  coat.setPos(0, 0.22, 0).setScale(0.92, 0.86, 0.84);
  santa.add(coat);

  // 厚实白绒毛衣边与深棕皮带金扣
  const coatFur = new Mesh(GEO.torusThick, { color: '#ffffff', roughness: 0.8 });
  coatFur.setPos(0, 0.02, 0).setRot(Math.PI / 2, 0, 0).setScale(0.86, 0.86, 0.70);
  santa.add(coatFur);

  const belt = new Mesh(GEO.torus, { color: '#3b241c', roughness: 0.45 });
  belt.setPos(0, 0.22, 0).setRot(Math.PI / 2, 0, 0).setScale(0.90, 0.90, 0.64);
  santa.add(belt);

  const buckle = new Mesh(GEO.boxRound, { color: '#f5c242', roughness: 0.18, emissive: 0.22 });
  buckle.setPos(0, 0.22, -0.45).setScale(0.28, 0.22, 0.10);
  santa.add(buckle);

  const santaHead = new Node3D().setPos(0, 0.78, -0.04);
  santa.add(santaHead);

  // 暖桃粉色圆脸（不泛白，还原参考图4温润脸蛋）
  const face = new Mesh(GEO.sphere, { color: '#f2ac88', roughness: 0.56 });
  face.setScale(0.66, 0.62, 0.62);
  santaHead.add(face);

  // 可爱圆耳朵与腮红
  for (const sx of [-1, 1]) {
    const ear = new Mesh(GEO.sphereLow, { color: '#eda17c', roughness: 0.58 });
    ear.setPos(sx * 0.34, 0.02, 0.02).setScale(0.16, 0.18, 0.12);
    santaHead.add(ear);

    const cheek = new Mesh(GEO.sphereLow, { color: '#f08282', roughness: 0.6, emissive: 0.08 });
    cheek.setPos(sx * 0.20, -0.01, -0.25).setScale(0.14, 0.10, 0.08);
    santaHead.add(cheek);

    // 紧凑萌系亮黑竖豆豆眼（紧贴鼻子上方，不再呆滞！）
    const eye = new Mesh(GEO.sphereLow, { color: '#15151f', roughness: 0.08 });
    eye.setPos(sx * 0.095, 0.09, -0.295).setScale(0.068, 0.095, 0.075);
    santaHead.add(eye);

    // 蓬松微翘小白眉
    const brow = new Mesh(GEO.boxSoft, { color: '#ffffff', roughness: 0.78 });
    brow.setPos(sx * 0.11, 0.175, -0.285).setRot(0, 0, sx * 0.18).setScale(0.12, 0.048, 0.055);
    santaHead.add(brow);
  }

  // 圆润粉嫩小鼻头
  const rosyNose = new Mesh(GEO.sphereLow, { color: '#f2847e', roughness: 0.44 });
  rosyNose.setPos(0, 0.03, -0.345).setScale(0.16, 0.135, 0.15);
  santaHead.add(rosyNose);

  // 多层云朵水滴形雕塑大白胡子（彻底告别僵硬单球！）
  const beardCenter = new Mesh(GEO.sphere, { color: '#ffffff', roughness: 0.8 });
  beardCenter.setPos(0, -0.26, -0.18).setScale(0.68, 0.58, 0.44);
  santaHead.add(beardCenter);

  const beardTip = new Mesh(GEO.sphere, { color: '#ffffff', roughness: 0.8 });
  beardTip.setPos(0, -0.45, -0.17).setScale(0.42, 0.34, 0.32);
  santaHead.add(beardTip);

  for (const sx of [-1, 1]) {
    const sideFluff = new Mesh(GEO.sphere, { color: '#ffffff', roughness: 0.8 });
    sideFluff.setPos(sx * 0.25, -0.14, -0.12).setScale(0.36, 0.42, 0.34);
    santaHead.add(sideFluff);

    // 饱满俏皮上翘八字胡（遮住大笑嘴上缘，还原图4灿烂笑容！）
    const mustache = new Mesh(GEO.sphere, { color: '#ffffff', roughness: 0.78 });
    mustache.setPos(sx * 0.14, -0.055, -0.31).setRot(0, 0, sx * -0.32).setScale(0.31, 0.17, 0.20);
    santaHead.add(mustache);
  }

  // 藏在八字胡下方的开心宽笑嘴（非惊讶 O 嘴！）
  const laughMouth = new Mesh(GEO.boxSoft, { color: '#260f16', roughness: 0.35 });
  laughMouth.setPos(0, -0.125, -0.34).setScale(0.24, 0.14, 0.11);
  santaHead.add(laughMouth);

  const tongue = new Mesh(GEO.sphereLow, { color: '#f26b82', roughness: 0.45 });
  tongue.setPos(0, -0.165, -0.355).setScale(0.14, 0.065, 0.08);
  santaHead.add(tongue);

  // 参考图4同款：柔软圆润、向右俏皮歪斜垂落的圣诞红绒帽！
  const brim = new Mesh(GEO.torusThick, { color: '#ffffff', roughness: 0.82 });
  brim.setPos(0, 0.20, -0.01).setRot(Math.PI / 2 - 0.14, 0, -0.08).setScale(0.68, 0.66, 0.68);
  santaHead.add(brim);

  const hatDome = new Mesh(GEO.sphere, { color: '#df2935', roughness: 0.64 });
  hatDome.setPos(-0.02, 0.34, 0.02).setScale(0.66, 0.50, 0.62);
  santaHead.add(hatDome);

  // 向右上方弯折垂落的帽尾与大白绒球
  const hatDroop = new Mesh(GEO.coneSoft, { color: '#df2935', roughness: 0.64 });
  hatDroop.setPos(-0.34, 0.39, 0.04).setRot(0.08, 0, 1.12).setScale(0.42, 0.58, 0.42);
  santaHead.add(hatDroop);

  const hatPom = new Mesh(GEO.sphere, { color: '#ffffff', roughness: 0.82 });
  hatPom.setPos(-0.62, 0.28, 0.06).setScale(0.26);
  santaHead.add(hatPom);

  // 红手套挥手 + 厚白毛绒袖口
  const armR = new Node3D().setPos(0.45, 0.42, -0.06);
  const armMesh = new Mesh(GEO.boxSoft, { color: '#df2935', roughness: 0.62 });
  armMesh.setPos(0.14, 0.12, 0).setRot(0, 0, -0.5).setScale(0.22, 0.36, 0.22);
  const cuff = new Mesh(GEO.sphereLow, { color: '#ffffff', roughness: 0.78 }).setPos(0.22, 0.22, 0).setScale(0.23, 0.15, 0.23);
  const mitten = new Mesh(GEO.sphereLow, { color: '#df2935', roughness: 0.62 }).setPos(0.29, 0.32, 0).setScale(0.20);
  armR.add(armMesh).add(cuff).add(mitten);
  santa.add(armR);

  // 参考图标志性卡其麻布大礼物袋 + 露出的绿红礼盒!
  const sack = new Mesh(GEO.sphere, { color: '#d9a773', roughness: 0.78 });
  sack.setPos(0, 0.92, 0.42).setScale(0.95, 0.86, 0.82);
  sleighGroup.add(sack);

  const gPeek = createGiftBox(1, 0.46).setPos(-0.08, 1.38, 0.40).setRot(0.12, 0.35, -0.1);
  const gSide = createGiftBox(0, 0.38).setPos(0.32, 1.18, 0.48).setRot(-0.1, -0.25, 0.15);
  sleighGroup.add(gPeek).add(gSide);

  const partnerAnchor = new Node3D().setPos(0, 0.02, -1.22);
  root.add(partnerAnchor);

  const partners = {
    reindeer: buildReindeer(),
    fox: buildFox(),
    penguin: buildPenguin()
  };

  Object.values(partners).forEach((p) => partnerAnchor.add(p.root));

  let activeKey = 'fox';
  const setPartner = (key) => {
    if (!partners[key]) return;
    activeKey = key;
    Object.entries(partners).forEach(([k, p]) => {
      p.root.visible = k === key;
    });
  };
  setPartner('fox');

  return {
    root,
    setPartner,
    getPartner: () => activeKey,
    animate(t, dizzyTimer = 0) {
      partners[activeKey].animate(t);
      santaHead.rotation[2] = Math.sin(t * 4.5) * 0.06;
      hatPom.position[1] = 0.28 + Math.sin(t * 7) * 0.035;
      armR.rotation[2] = Math.sin(t * 6) * 0.28;
      if (dizzyTimer > 0) {
        sleighGroup.rotation[2] = Math.sin(t * 28) * 0.28;
      } else {
        sleighGroup.rotation[2] = 0;
      }
    }
  };
}

// ================== 屋顶瞄准投影光圈 ==================

export function createAimReticle() {
  const root = new Node3D();

  const outerRing = new Mesh(GEO.torusThin, {
    color: '#ffe599',
    emissive: 0.9,
    opacity: 0.86,
    additive: true,
    unlit: true
  });
  outerRing.setRot(Math.PI / 2, 0, 0).setScale(2.2, 2.2, 1.2);
  root.add(outerRing);

  const innerDisc = new Mesh(GEO.disc, {
    color: '#ffe599',
    opacity: 0.24,
    additive: true,
    unlit: true
  });
  innerDisc.setPos(0, 0.02, 0).setScale(1.8, 1, 1.8);
  root.add(innerDisc);

  return {
    root,
    setLocked(locked, pulseTime) {
      const s = (locked ? 1.2 : 0.95) + Math.sin(pulseTime * 9) * 0.07;
      root.setScale(s, 1, s);
      const col = locked ? '#ffd15c' : '#f4c2ff';
      outerRing.setColor(col);
      innerDisc.setColor(col);
      innerDisc.material.opacity = locked ? 0.45 : 0.20;
    }
  };
}

// 田字暖光窗户小组件 (参考图1 & 图2标志性暖黄十字格窗)
function createFourPaneWindow(frameColor = '#8c583a') {
  const group = new Node3D();
  const glass = new Mesh(GEO.boxRound, {
    color: '#c98a38',
    roughness: 0.35,
    emissive: 0.36
  });
  glass.setScale(0.48, 0.52, 0.10);
  group.add(glass);

  const barH = new Mesh(GEO.boxSharp, { color: frameColor, roughness: 0.68 });
  barH.setPos(0, 0, 0.03).setScale(0.50, 0.06, 0.08);
  group.add(barH);

  const barV = new Mesh(GEO.boxSharp, { color: frameColor, roughness: 0.68 });
  barV.setPos(0, 0, 0.03).setScale(0.06, 0.54, 0.08);
  group.add(barV);

  return { group, glass };
}

// ================== 童话小屋 & 参考图2巨型圣诞红靴许愿筒 & 参考图3圣诞树屋 ==================

const HOUSE_THEMES = [
  { wall: '#9c623e', door: '#6e3f24', chimney: '#a63a2b', frame: '#734226' }, // 姜饼巧克力暖木屋 (图2)
  { wall: '#d8b496', door: '#7c9a92', chimney: '#b03e2f', frame: '#8f6549' }, // 童话原木奶油雪屋 (图1)
  { wall: '#b87d52', door: '#8a4b2d', chimney: '#a63a2b', frame: '#6e3f24' }  // 圣诞树形金球小屋 (图3)
];

export function createCottage(themeIdx = 0, isGolden = false) {
  const root = new Node3D();

  const shadow = new Mesh(GEO.disc, {
    color: '#171332',
    opacity: 0.34,
    unlit: true
  });
  shadow.setPos(0, 0.03, 0).setScale(isGolden ? 3.3 : 3.7, 1, isGolden ? 3.2 : 3.5);
  root.add(shadow);

  // 投中后点亮雪地的暖金壁炉光晕 (参考图1雪地暖黄反光)
  const warmSnowGlow = new Mesh(GEO.disc, {
    color: '#ffb74d',
    opacity: 0.14,
    additive: true,
    unlit: true
  });
  warmSnowGlow.setPos(0, 0.04, 0.35).setScale(3.6, 1, 3.2);
  root.add(warmSnowGlow);

  const bodyRoot = new Node3D();
  root.add(bodyRoot);

  const glassMeshes = [];
  let halo = null;
  let starBadge = null;
  let chimneyTopY = 3.28;

  if (isGolden) {
    // ======== 参考图2同款：巨型软萌圣诞红靴许愿邮筒 (+250分!) ========
    const sole = new Mesh(GEO.boxSoft, { color: '#5c3c2e', roughness: 0.72 });
    sole.setPos(0, 0.20, 0.22).setScale(1.75, 0.34, 2.35);
    bodyRoot.add(sole);

    const bootShaft = new Mesh(GEO.cyl, { color: '#d62839', roughness: 0.6, rim: 0.42 });
    bootShaft.setPos(0, 1.48, -0.15).setScale(1.56, 2.25, 1.52);
    bodyRoot.add(bootShaft);

    const bootToe = new Mesh(GEO.sphere, { color: '#d62839', roughness: 0.6, rim: 0.42 });
    bootToe.setPos(0, 0.78, 0.56).setScale(1.62, 1.18, 1.48);
    bodyRoot.add(bootToe);

    // 棉花糖厚白毛绒靴口
    const cuff = new Mesh(GEO.torusThick, { color: '#fffaf5', roughness: 0.8 });
    cuff.setPos(0, 2.58, -0.15).setRot(Math.PI / 2, 0, 0).setScale(1.54, 1.54, 1.38);
    bodyRoot.add(cuff);

    // 信封投递口 + 小白信封火漆印 (参考图2细节!)
    const slotFrame = new Mesh(GEO.boxRound, { color: '#a81726', roughness: 0.55 });
    slotFrame.setPos(0, 1.78, 0.62).setScale(0.76, 0.36, 0.16);
    bodyRoot.add(slotFrame);

    const envelope = new Mesh(GEO.boxSharp, { color: '#fff8eb', roughness: 0.5, emissive: 0.15 });
    envelope.setPos(0, 1.74, 0.82).setRot(0.35, 0, 0).setScale(0.56, 0.07, 0.44);
    bodyRoot.add(envelope);

    const waxSeal = new Mesh(GEO.sphereLow, { color: '#e63946', roughness: 0.35 });
    waxSeal.setPos(0, 1.78, 0.84).setScale(0.11);
    bodyRoot.add(waxSeal);

    const hole = new Mesh(GEO.disc, { color: '#3b0a12', unlit: true });
    hole.setPos(0, 2.74, -0.15).setScale(1.12, 1, 1.12);
    bodyRoot.add(hole);

    chimneyTopY = 2.85;

    halo = new Mesh(GEO.torusThin, {
      color: '#ffd15c',
      emissive: 0.95,
      opacity: 0.9,
      additive: true,
      unlit: true
    });
    halo.setPos(0, 3.22, -0.15).setRot(Math.PI / 2, 0, 0).setScale(1.7, 1.7, 1.2);
    bodyRoot.add(halo);

    starBadge = createPlumpStar(1.05, '#ffd15c', 0.68);
    starBadge.setPos(0, 3.45, -0.15);
    bodyRoot.add(starBadge);
  } else if (themeIdx % 3 === 2) {
    // ======== 参考图3同款：金球圣诞树形童话木屋 ========
    const wall = new Mesh(GEO.boxRound, { color: '#b0754b', roughness: 0.68 });
    wall.setPos(0, 0.95, 0).setScale(1.85, 1.8, 1.85);
    bodyRoot.add(wall);

    // 绿色圣诞树形大尖顶 + 金色装饰彩球
    for (const sx of [-1, 1]) {
      const greenRoof = new Mesh(GEO.boxSoft, { color: '#246a49', roughness: 0.62 });
      greenRoof.setPos(sx * 0.72, 1.68, 0).setRot(0, 0, sx * -0.82).setScale(2.15, 0.34, 2.18);
      bodyRoot.add(greenRoof);

      const bauble1 = new Mesh(GEO.sphereLow, { color: '#f6c863', roughness: 0.25, emissive: 0.28 });
      bauble1.setPos(sx * 1.15, 1.25, 0.62).setScale(0.28);
      bodyRoot.add(bauble1);

      const bauble2 = new Mesh(GEO.sphereLow, { color: '#f6c863', roughness: 0.25, emissive: 0.28 });
      bauble2.setPos(sx * 0.76, 1.85, 0.62).setScale(0.24);
      bodyRoot.add(bauble2);
    }

    // 树顶厚棉花糖积雪
    const topSnow = new Mesh(GEO.coneSoft, { color: '#ffffff', roughness: 0.78 });
    topSnow.setPos(0, 2.48, 0).setScale(1.05, 0.62, 1.85);
    bodyRoot.add(topSnow);

    const wFront = createFourPaneWindow('#6e3f24');
    wFront.group.setPos(0, 1.05, 0.93);
    bodyRoot.add(wFront.group);
    glassMeshes.push(wFront.glass);

    // 屋顶大烟囱
    const chimney = new Mesh(GEO.cyl, { color: '#a8382b', roughness: 0.62 });
    chimney.setPos(0, 2.82, 0).setScale(0.96, 1.15, 0.96);
    bodyRoot.add(chimney);

    const snowRim = new Mesh(GEO.torusThick, { color: '#ffffff', roughness: 0.8 });
    snowRim.setPos(0, 3.38, 0).setRot(Math.PI / 2, 0, 0).setScale(0.98, 0.98, 1.2);
    bodyRoot.add(snowRim);

    const hole = new Mesh(GEO.disc, { color: '#1b1522', unlit: true });
    hole.setPos(0, 3.44, 0).setScale(0.76, 1, 0.76);
    bodyRoot.add(hole);

    chimneyTopY = 3.44;
    halo = new Mesh(GEO.torusThin, {
      color: '#ffe599',
      emissive: 0.92,
      opacity: 0.86,
      additive: true,
      unlit: true
    });
    halo.setPos(0, 3.84, 0).setRot(Math.PI / 2, 0, 0).setScale(1.45, 1.45, 1.2);
    bodyRoot.add(halo);
  } else {
    // ======== 参考图1 & 图2同款：棉花糖厚雪顶姜饼/暖木小屋 ========
    const theme = HOUSE_THEMES[themeIdx % HOUSE_THEMES.length];

    const wall = new Mesh(GEO.boxRound, { color: theme.wall, roughness: 0.68 });
    wall.setPos(0, 0.94, 0).setScale(2.16, 1.78, 1.96);
    bodyRoot.add(wall);

    // 超厚软糯奶油积雪双坡屋顶
    for (const sx of [-1, 1]) {
      const roofWood = new Mesh(GEO.boxSoft, { color: '#6f4528', roughness: 0.65 });
      roofWood.setPos(sx * 0.65, 1.98, 0).setRot(0, 0, sx * -0.56).setScale(1.56, 0.24, 2.22);
      bodyRoot.add(roofWood);

      const marshmallowSnow = new Mesh(GEO.boxSoft, { color: '#ffffff', roughness: 0.78, rim: 0.4 });
      marshmallowSnow.setPos(sx * 0.63, 2.16, 0).setRot(0, 0, sx * -0.55).setScale(1.64, 0.34, 2.34);
      bodyRoot.add(marshmallowSnow);
    }

    const ridgeSnow = new Mesh(GEO.cyl, { color: '#ffffff', roughness: 0.78 });
    ridgeSnow.setPos(0, 2.52, 0).setRot(Math.PI / 2, 0, 0).setScale(0.42, 2.32, 0.42);
    bodyRoot.add(ridgeSnow);

    const door = new Mesh(GEO.boxRound, { color: theme.door, roughness: 0.64 });
    door.setPos(0, 0.56, 0.98).setScale(0.56, 0.96, 0.14);
    bodyRoot.add(door);

    const wreath = new Mesh(GEO.torus, { color: '#2b8a44', roughness: 0.6 });
    wreath.setPos(0, 0.74, 1.06).setScale(0.32, 0.32, 0.32);
    bodyRoot.add(wreath);

    for (const sx of [-1, 1]) {
      const win = createFourPaneWindow(theme.frame);
      win.group.setPos(sx * 0.66, 0.96, 0.98);
      bodyRoot.add(win.group);
      glassMeshes.push(win.glass);
    }

    // 砖红烟囱 + 棉花糖圆雪帽 (参考图1右上角烟囱)
    const chimney = new Mesh(GEO.boxRound, { color: theme.chimney, roughness: 0.62 });
    chimney.setPos(0, 2.74, 0).setScale(0.92, 1.15, 0.92);
    bodyRoot.add(chimney);

    const snowRim = new Mesh(GEO.boxSoft, { color: '#ffffff', roughness: 0.8 });
    snowRim.setPos(0, 3.32, 0).setScale(1.08, 0.24, 1.08);
    bodyRoot.add(snowRim);

    const hole = new Mesh(GEO.disc, { color: '#1b1522', unlit: true });
    hole.setPos(0, 3.45, 0).setScale(0.72, 1, 0.72);
    bodyRoot.add(hole);

    chimneyTopY = 3.42;
    halo = new Mesh(GEO.torusThin, {
      color: '#ffe599',
      emissive: 0.92,
      opacity: 0.86,
      additive: true,
      unlit: true
    });
    halo.setPos(0, 3.82, 0).setRot(Math.PI / 2, 0, 0).setScale(1.45, 1.45, 1.2);
    bodyRoot.add(halo);
  }

  return {
    root,
    bodyRoot,
    isGolden,
    delivered: false,
    bounceTimer: 0,
    chimneyTopY,
    markDelivered() {
      this.delivered = true;
      this.bounceTimer = 0.58;
      if (halo) halo.visible = false;
      if (starBadge) starBadge.visible = false;
      warmSnowGlow.material.opacity = 0.42;
      glassMeshes.forEach((g) => {
        g.setColor('#ffe066');
        g.material.emissive = 1.05;
      });
    },
    update(dt, t) {
      if (!this.delivered) {
        const p = 1 + Math.sin(t * 6) * 0.09;
        if (halo) halo.setScale((isGolden ? 1.65 : 1.42) * p, (isGolden ? 1.65 : 1.42) * p, 1.2);
        if (starBadge) {
          starBadge.rotation[1] = t * 2.4;
          starBadge.position[1] = 3.48 + Math.sin(t * 5) * 0.12;
        }
      }
      if (this.bounceTimer > 0) {
        this.bounceTimer = Math.max(0, this.bounceTimer - dt);
        const prog = 1 - this.bounceTimer / 0.58;
        const wave = Math.sin(prog * Math.PI * 3) * Math.exp(-prog * 3.4);
        bodyRoot.setScale(1 + wave * 0.22, 1 - wave * 0.24, 1 + wave * 0.22);
      } else {
        bodyRoot.setScale(1, 1, 1);
      }
    }
  };
}

// ================== 空中调皮冰霜云朵 ==================

export function createStormCloud() {
  const root = new Node3D();

  const puffs = [
    [0, 0, 0, 1.25, 0.95, 0.95],
    [-0.58, -0.08, 0.05, 0.88, 0.76, 0.82],
    [0.58, -0.06, 0.05, 0.9, 0.78, 0.82],
    [-0.26, 0.34, -0.04, 0.82, 0.75, 0.78],
    [0.28, 0.3, -0.04, 0.78, 0.72, 0.76]
  ];

  puffs.forEach(([x, y, z, sx, sy, sz], idx) => {
    const m = new Mesh(GEO.sphere, {
      color: idx % 2 === 0 ? '#8a92c4' : '#a7aed9',
      roughness: 0.76,
      rim: 0.45
    });
    m.setPos(x, y, z).setScale(sx, sy, sz);
    root.add(m);
  });

  for (const sx of [-1, 1]) {
    const eye = new Mesh(GEO.boxRound, { color: '#2b2848', roughness: 0.2 });
    eye.setPos(sx * 0.24, 0.06, 0.47).setRot(0, 0, sx * -0.22).setScale(0.18, 0.07, 0.08);
    root.add(eye);

    const cheek = new Mesh(GEO.sphereLow, { color: '#f4a6e8', emissive: 0.25 });
    cheek.setPos(sx * 0.38, -0.06, 0.44).setScale(0.12, 0.08, 0.08);
    root.add(cheek);
  }

  return {
    root,
    update(t, seed = 0) {
      root.position[1] = 5.45 + Math.sin(t * 3.2 + seed) * 0.22;
      root.rotation[2] = Math.sin(t * 2.4 + seed) * 0.06;
    }
  };
}

// ================== 空中惊喜道具 (加时金铃钟 / 圆胖五角金星) ==================

export function createAirPickup(type = 'clock') {
  const root = new Node3D();

  const halo = new Mesh(GEO.torusThin, {
    color: type === 'clock' ? '#9bf6ff' : '#ffd15c',
    emissive: 0.9,
    opacity: 0.72,
    additive: true,
    unlit: true
  });
  halo.setScale(1.38, 1.38, 1.0);
  root.add(halo);

  const inner = new Node3D();
  root.add(inner);

  if (type === 'clock') {
    const face = new Mesh(GEO.cyl, { color: '#56cfe1', roughness: 0.35, emissive: 0.3 });
    face.setRot(Math.PI / 2, 0, 0).setScale(0.88, 0.26, 0.88);
    inner.add(face);

    const dial = new Mesh(GEO.cyl, { color: '#fffaf2', roughness: 0.5, emissive: 0.2 });
    dial.setRot(Math.PI / 2, 0, 0).setScale(0.66, 0.3, 0.66);
    inner.add(dial);

    const bellTop = new Mesh(GEO.sphereLow, { color: '#ffd15c', roughness: 0.28, emissive: 0.4 });
    bellTop.setPos(0, 0.52, 0).setScale(0.26);
    inner.add(bellTop);
  } else {
    const star = createPlumpStar(1.05, '#ffd15c', 0.68);
    inner.add(star);
  }

  return {
    root,
    type,
    update(t, seed = 0) {
      inner.rotation[1] = t * 2.4 + seed;
      root.position[1] = 5.45 + Math.sin(t * 4 + seed) * 0.22;
      const p = 1 + Math.sin(t * 7) * 0.08;
      halo.setScale(1.35 * p, 1.35 * p, 1);
    }
  };
}

// ================== 缠绕暖金灯串与大金球的软陶圣诞树 (参考图核心视觉!) ==================

export function createPineTree(scale = 1, snowyWhiteStyle = false) {
  const root = new Node3D();

  const shadow = new Mesh(GEO.disc, { color: '#0f2842', opacity: 0.28, unlit: true });
  shadow.setPos(0, 0.03, 0).setScale(2.1 * scale, 1, 2.1 * scale);
  root.add(shadow);

  const trunk = new Mesh(GEO.cyl, { color: '#6b4226', roughness: 0.78 });
  trunk.setPos(0, 0.45 * scale, 0).setScale(0.36 * scale, 0.9 * scale, 0.36 * scale);
  root.add(trunk);

  const layers = snowyWhiteStyle
    ? [
        [0.95, 1.55, 1.15, '#528799'],
        [1.62, 1.25, 1.0, '#6a9fb0'],
        [2.22, 0.92, 0.85, '#89b8c7']
      ]
    : [
        [0.95, 1.62, 1.18, '#286043'],
        [1.64, 1.30, 1.02, '#307250'],
        [2.24, 0.95, 0.86, '#3a865f']
      ];

  layers.forEach(([y, r, h, col]) => {
    const cone = new Mesh(GEO.coneSoft, { color: col, roughness: 0.72 });
    cone.setPos(0, y * scale, 0).setScale(r * scale, h * scale, r * scale);
    root.add(cone);

    // 饱满光滑白雪团
    const snow = new Mesh(GEO.coneSoft, { color: '#ffffff', roughness: 0.78 });
    snow.setPos(0, (y + 0.16) * scale, 0).setScale(r * 0.82 * scale, h * 0.52 * scale, r * 0.82 * scale);
    root.add(snow);
  });

  // 树顶大号暖金发光五角星
  const topStar = createPlumpStar(0.52 * scale, '#ffe07a', 0.85);
  topStar.setPos(0, 2.86 * scale, 0);
  root.add(topStar);

  // 螺旋缠绕的暖白珍珠彩灯珠 + 闪亮金属大金球
  const bulbCount = 14;
  for (let i = 0; i < bulbCount; i++) {
    const frac = i / (bulbCount - 1);
    const ang = frac * Math.PI * 4.2;
    const rad = (0.76 - frac * 0.42) * scale;
    const by = (0.72 + frac * 1.68) * scale;
    const bulb = new Mesh(GEO.sphereLow, {
      color: '#fff3c4',
      emissive: 1.0,
      unlit: true
    });
    bulb.setPos(Math.cos(ang) * rad, by, Math.sin(ang) * rad).setScale(0.11 * scale);
    root.add(bulb);
  }

  for (let i = 0; i < 5; i++) {
    const ang = (i * Math.PI * 2) / 5 + 0.5;
    const rad = (i % 2 === 0 ? 0.74 : 0.54) * scale;
    const by = (i % 2 === 0 ? 0.96 : 1.62) * scale;
    const bauble = new Mesh(GEO.sphereLow, {
      color: '#f4c03e',
      roughness: 0.14,
      emissive: 0.22
    });
    bauble.setPos(Math.cos(ang) * rad, by, Math.sin(ang) * rad).setScale(0.28 * scale);
    root.add(bauble);
  }

  return root;
}

export function createSnowman() {
  const root = new Node3D();

  const shadow = new Mesh(GEO.disc, { color: '#171332', opacity: 0.26, unlit: true });
  shadow.setPos(0, 0.03, 0).setScale(1.6, 1, 1.6);
  root.add(shadow);

  const bottom = new Mesh(GEO.sphere, { color: '#ffffff', roughness: 0.76 });
  bottom.setPos(0, 0.52, 0).setScale(1.08, 0.96, 1.08);
  root.add(bottom);

  const head = new Mesh(GEO.sphere, { color: '#ffffff', roughness: 0.76 });
  head.setPos(0, 1.25, 0).setScale(0.76);
  root.add(head);

  // 黑色小煤球纽扣与眼睛 (参考图1 & 图3)
  for (const by of [0.66, 0.46]) {
    const btn = new Mesh(GEO.sphereLow, { color: '#22212c', roughness: 0.4 });
    btn.setPos(0, by, 0.51).setScale(0.11);
    root.add(btn);
  }
  for (const sx of [-1, 1]) {
    const eye = new Mesh(GEO.sphereLow, { color: '#22212c', roughness: 0.2 });
    eye.setPos(sx * 0.13, 1.32, 0.34).setScale(0.085);
    root.add(eye);

    // 小树枝手臂
    const twig = new Mesh(GEO.cyl, { color: '#5c3a21', roughness: 0.75 });
    twig.setPos(sx * 0.62, 0.78, 0).setRot(0, 0, sx * -0.95).setScale(0.06, 0.46, 0.06);
    root.add(twig);
  }

  const scarf = new Mesh(GEO.torusThick, { color: '#d62839', roughness: 0.68 });
  scarf.setPos(0, 0.95, 0).setRot(Math.PI / 2, 0, 0).setScale(0.74, 0.74, 0.78);
  root.add(scarf);

  const carrot = new Mesh(GEO.cone, { color: '#f77f00', roughness: 0.5 });
  carrot.setPos(0, 1.24, 0.45).setRot(Math.PI / 2, 0, 0).setScale(0.18, 0.36, 0.18);
  root.add(carrot);

  const hatBrim = new Mesh(GEO.cyl, { color: '#242331', roughness: 0.5 });
  hatBrim.setPos(0, 1.58, 0).setScale(0.74, 0.08, 0.74);
  root.add(hatBrim);

  const hatTop = new Mesh(GEO.cyl, { color: '#242331', roughness: 0.5 });
  hatTop.setPos(0, 1.84, 0).setScale(0.50, 0.46, 0.50);
  root.add(hatTop);

  const hatBand = new Mesh(GEO.cyl, { color: '#d62839', roughness: 0.55 });
  hatBand.setPos(0, 1.67, 0).setScale(0.52, 0.10, 0.52);
  root.add(hatBand);

  return root;
}

// ================== 首页北欧冬夜蓝 + 暖金灯串圣诞树 + 珍珠光绳橱窗 (100% 还原新参考图!) ==================

export function createDioramaStage() {
  const root = new Node3D();

  // 柔和蓝白冬雪底座
  const snowHill = new Mesh(GEO.sphere, { color: '#eaf4ff', roughness: 0.78, rim: 0.35 });
  snowHill.setPos(0, -0.35, -0.5).setScale(7.8, 1.6, 5.2);
  root.add(snowHill);

  // 左侧大号缠绕暖金彩灯与大金球的圣诞树 (参考图左侧视觉核心)
  const heroTreeL = createPineTree(1.38, false).setPos(-2.25, 0.25, -1.15);
  root.add(heroTreeL);

  // 右侧远景积雪松树剪影 + 可爱礼帽小雪人
  const farTreeR = createPineTree(0.95, true).setPos(2.45, 0.22, -1.55);
  const snowman = createSnowman().setPos(1.72, 0.32, 0.38).setRot(0, -0.5, 0).setScale(0.66);
  root.add(farTreeR).add(snowman);

  // 参考图标志性：垂直发光珍珠灯串绳 (微微倾斜贯穿画面)
  const ropeGroup = new Node3D().setPos(-0.78, 2.2, -0.35).setRot(0, 0, -0.07);
  const ropeCore = new Mesh(GEO.cyl, { color: '#c89b6e', roughness: 0.75 });
  ropeCore.setScale(0.06, 5.2, 0.06);
  ropeGroup.add(ropeCore);

  const pearls = [];
  for (let i = 0; i < 16; i++) {
    const py = -2.1 + i * 0.29;
    const p = new Mesh(GEO.sphereLow, {
      color: '#fff3db',
      roughness: 0.16,
      emissive: 0.82
    });
    p.setPos(0, py, 0.04).setScale(0.16);
    ropeGroup.add(p);
    pearls.push({ mesh: p, phase: i * 0.45 });
  }
  root.add(ropeGroup);

  // 右上角与空中漂浮的 3D 圆润六角白雪花 (参考图右上角标志元素!)
  const flakes = [];
  const flakeCoords = [
    [1.85, 3.15, -1.15, 0.78],
    [2.15, 2.15, -1.05, 0.54],
    [-1.45, 3.35, -1.35, 0.48],
    [0.95, 3.45, -1.45, 0.42]
  ];
  flakeCoords.forEach(([x, y, z, s], idx) => {
    const fl = createSnowflake3D(s).setPos(x, y, z);
    root.add(fl);
    flakes.push({ node: fl, baseY: y, phase: idx * 1.4 });
  });

  return {
    root,
    update(t) {
      flakes.forEach((f) => {
        f.node.position[1] = f.baseY + Math.sin(t * 2.2 + f.phase) * 0.09;
        f.node.rotation[2] = t * 0.45 + f.phase;
        f.node.rotation[1] = Math.sin(t * 1.4 + f.phase) * 0.35;
      });
      pearls.forEach((p) => {
        p.mesh.material.emissive = 0.65 + Math.sin(t * 4.5 + p.phase) * 0.28;
      });
    }
  };
}
