// 轻量级软萌黏土风 WebGL 3D 引擎 (零外部依赖，盲盒玩具质感定制)

export const Mat4 = {
  create() {
    const m = new Float32Array(16);
    m[0] = m[5] = m[10] = m[15] = 1;
    return m;
  },

  perspective(out, fovy, aspect, near, far) {
    const f = 1.0 / Math.tan(fovy / 2);
    out.fill(0);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) / (near - far);
    out[11] = -1;
    out[14] = (2 * far * near) / (near - far);
    return out;
  },

  lookAt(out, eye, center, up) {
    let zx = eye[0] - center[0];
    let zy = eye[1] - center[1];
    let zz = eye[2] - center[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len; zy /= len; zz /= len;

    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len; xy /= len; xz /= len;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    out[15] = 1;
    return out;
  },

  multiply(out, a, b) {
    const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

    for (let i = 0; i < 4; i++) {
      const idx = i * 4;
      const b0 = b[idx], b1 = b[idx + 1], b2 = b[idx + 2], b3 = b[idx + 3];
      out[idx]     = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[idx + 1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[idx + 2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[idx + 3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    }
    return out;
  },

  composeTRS(out, pos, rot, scale) {
    const [rx, ry, rz] = rot;
    const [sx, sy, sz] = scale;
    const cx = Math.cos(rx), sxn = Math.sin(rx);
    const cy = Math.cos(ry), syn = Math.sin(ry);
    const cz = Math.cos(rz), szn = Math.sin(rz);

    out[0] = (cy * cz + syn * sxn * szn) * sx;
    out[1] = (cx * szn) * sx;
    out[2] = (-syn * cz + cy * sxn * szn) * sx;
    out[3] = 0;

    out[4] = (-cy * szn + syn * sxn * cz) * sy;
    out[5] = (cx * cz) * sy;
    out[6] = (syn * szn + cy * sxn * cz) * sy;
    out[7] = 0;

    out[8] = (syn * cx) * sz;
    out[9] = (-sxn) * sz;
    out[10] = (cy * cx) * sz;
    out[11] = 0;

    out[12] = pos[0];
    out[13] = pos[1];
    out[14] = pos[2];
    out[15] = 1;
    return out;
  },

  normalFromMat4(out3, m) {
    const a00 = m[0], a01 = m[1], a02 = m[2];
    const a10 = m[4], a11 = m[5], a12 = m[6];
    const a20 = m[8], a21 = m[9], a22 = m[10];

    const b01 = a22 * a11 - a12 * a21;
    const b11 = -a22 * a10 + a12 * a20;
    const b21 = a21 * a10 - a11 * a20;

    let det = a00 * b01 + a01 * b11 + a02 * b21;
    if (!det) det = 1e-6;
    det = 1.0 / det;

    out3[0] = b01 * det;
    out3[1] = (-a22 * a01 + a02 * a21) * det;
    out3[2] = (a12 * a01 - a02 * a11) * det;
    out3[3] = b11 * det;
    out3[4] = (a22 * a00 - a02 * a20) * det;
    out3[5] = (-a12 * a00 + a02 * a10) * det;
    out3[6] = b21 * det;
    out3[7] = (-a21 * a00 + a01 * a20) * det;
    out3[8] = (a11 * a00 - a01 * a10) * det;
    return out3;
  }
};

export function hexToRgb(hex) {
  if (Array.isArray(hex)) return hex;
  const n = typeof hex === 'string' ? parseInt(hex.replace('#', ''), 16) : hex;
  return [
    ((n >> 16) & 255) / 255,
    ((n >> 8) & 255) / 255,
    (n & 255) / 255
  ];
}

export class Node3D {
  constructor() {
    this.position = [0, 0, 0];
    this.rotation = [0, 0, 0];
    this.scale = [1, 1, 1];
    this.visible = true;
    this.children = [];
    this.parent = null;
    this.localMatrix = Mat4.create();
    this.worldMatrix = Mat4.create();
  }

  setPos(x, y, z) {
    this.position[0] = x; this.position[1] = y; this.position[2] = z;
    return this;
  }

  setRot(x, y, z) {
    this.rotation[0] = x; this.rotation[1] = y; this.rotation[2] = z;
    return this;
  }

  setScale(x, y = x, z = x) {
    this.scale[0] = x; this.scale[1] = y; this.scale[2] = z;
    return this;
  }

  add(child) {
    if (child.parent) child.parent.remove(child);
    child.parent = this;
    this.children.push(child);
    return this;
  }

  remove(child) {
    const idx = this.children.indexOf(child);
    if (idx !== -1) {
      this.children.splice(idx, 1);
      child.parent = null;
    }
    return this;
  }

  updateWorldMatrix(parentWorld = null) {
    if (!this.visible) return;
    Mat4.composeTRS(this.localMatrix, this.position, this.rotation, this.scale);
    if (parentWorld) {
      Mat4.multiply(this.worldMatrix, parentWorld, this.localMatrix);
    } else {
      this.worldMatrix.set(this.localMatrix);
    }
    for (let i = 0; i < this.children.length; i++) {
      this.children[i].updateWorldMatrix(this.worldMatrix);
    }
  }
}

export class Mesh extends Node3D {
  constructor(geometry, material = {}) {
    super();
    this.isMesh = true;
    this.geometry = geometry;
    this.normalMatrix = new Float32Array(9);
    this.material = {
      color: hexToRgb(material.color ?? '#ffffff'),
      emissive: material.emissive ?? 0.0,
      roughness: material.roughness ?? 0.62,
      rim: material.rim ?? 0.34,
      opacity: material.opacity ?? 1.0,
      additive: material.additive ?? false,
      unlit: material.unlit ?? false
    };
  }

  setColor(hex) {
    this.material.color = hexToRgb(hex);
    return this;
  }
}

const VERT_SRC = `
attribute vec3 aPos;
attribute vec3 aNormal;

uniform mat4 uProjView;
uniform mat4 uWorld;
uniform mat3 uNormalMat;

varying vec3 vWorldPos;
varying vec3 vNormal;

void main() {
  vec4 wp = uWorld * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vNormal = normalize(uNormalMat * aNormal);
  gl_Position = uProjView * wp;
}
`;

const FRAG_SRC = `
precision mediump float;

varying vec3 vWorldPos;
varying vec3 vNormal;

uniform vec3 uColor;
uniform float uEmissive;
uniform float uRoughness;
uniform float uRim;
uniform float uOpacity;
uniform float uUnlit;

uniform vec3 uCameraPos;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
uniform float uFeverMix;
uniform float uTime;

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

void main() {
  if (uUnlit > 0.5) {
    float distU = length(vWorldPos - uCameraPos);
    float fogU = smoothstep(uFogNear, uFogFar, distU);
    vec3 colU = mix(uColor, uFogColor, fogU * 0.55);
    gl_FragColor = vec4(colU, uOpacity);
    return;
  }

  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCameraPos - vWorldPos);
  vec3 L = normalize(uSunDir);

  // 半兰伯特暖光包裹，呈现 Pixar/C4D 哑光软陶玩具质感
  float ndl = dot(N, L);
  float wrap = clamp(ndl * 0.50 + 0.50, 0.0, 1.0);
  float softDiff = pow(wrap, 1.18);

  // 北欧冬夜蓝 + 暖金灯串双色 studio 打光（高度还原参考图光影氛围）
  float warmRimSide = max(dot(N, normalize(vec3(-0.85, 0.35, 0.42))), 0.0);
  float coolBlueFill = max(dot(N, normalize(vec3(0.85, 0.42, 0.28))), 0.0);
  vec3 fairyGoldLight = vec3(1.0, 0.85, 0.56) * pow(warmRimSide, 1.35) * 0.34;
  vec3 nordicFill = vec3(0.54, 0.78, 1.0) * pow(coolBlueFill, 1.4) * 0.28;

  // 天空与雪地环境反弹光
  float hemi = N.y * 0.5 + 0.5;
  vec3 ambient = mix(uGroundColor, uSkyColor, hemi);

  // 哑光软陶柔和高光（金球与皮带扣低 roughness 时自动呈现金属光泽）
  vec3 H = normalize(L + V);
  float shininess = mix(64.0, 10.0, uRoughness);
  float spec = pow(max(dot(N, H), 0.0), shininess) * (1.0 - uRoughness * 0.74) * 0.48;

  // 柔和边缘光 (暖金灯串边光 + 清透冬夜蓝边光)
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);
  vec3 rimCol = mix(vec3(0.76, 0.90, 1.0), vec3(1.0, 0.88, 0.62), clamp(-N.x * 0.5 + 0.5, 0.0, 1.0));
  if (uFeverMix > 0.01) {
    vec3 rainbow = hsv2rgb(vec3(fract(vWorldPos.x * 0.08 - vWorldPos.z * 0.03 - uTime * 0.9), 0.62, 1.0));
    rimCol = mix(rimCol, rainbow, uFeverMix * 0.85);
  }

  vec3 lit = uColor * (ambient * 0.72 + uSunColor * softDiff * 0.92 + fairyGoldLight + nordicFill)
           + uSunColor * spec
           + rimCol * fresnel * uRim
           + uColor * uEmissive;

  float dist = length(vWorldPos - uCameraPos);
  float fogFactor = smoothstep(uFogNear, uFogFar, dist);
  vec3 finalCol = mix(lit, uFogColor, fogFactor);

  finalCol = finalCol / (1.0 + finalCol * 0.13);
  finalCol = pow(max(finalCol, vec3(0.0)), vec3(0.95));

  gl_FragColor = vec4(finalCol, uOpacity);
}
`;

export class Renderer3D {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl', {
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    if (!gl) throw new Error('当前浏览器不支持 WebGL');
    this.gl = gl;

    this.extUint = gl.getExtension('OES_element_index_uint');
    this.program = this._createProgram(VERT_SRC, FRAG_SRC);
    this.locs = {
      aPos: gl.getAttribLocation(this.program, 'aPos'),
      aNormal: gl.getAttribLocation(this.program, 'aNormal'),
      uProjView: gl.getUniformLocation(this.program, 'uProjView'),
      uWorld: gl.getUniformLocation(this.program, 'uWorld'),
      uNormalMat: gl.getUniformLocation(this.program, 'uNormalMat'),
      uColor: gl.getUniformLocation(this.program, 'uColor'),
      uEmissive: gl.getUniformLocation(this.program, 'uEmissive'),
      uRoughness: gl.getUniformLocation(this.program, 'uRoughness'),
      uRim: gl.getUniformLocation(this.program, 'uRim'),
      uOpacity: gl.getUniformLocation(this.program, 'uOpacity'),
      uUnlit: gl.getUniformLocation(this.program, 'uUnlit'),
      uCameraPos: gl.getUniformLocation(this.program, 'uCameraPos'),
      uSunDir: gl.getUniformLocation(this.program, 'uSunDir'),
      uSunColor: gl.getUniformLocation(this.program, 'uSunColor'),
      uSkyColor: gl.getUniformLocation(this.program, 'uSkyColor'),
      uGroundColor: gl.getUniformLocation(this.program, 'uGroundColor'),
      uFogColor: gl.getUniformLocation(this.program, 'uFogColor'),
      uFogNear: gl.getUniformLocation(this.program, 'uFogNear'),
      uFogFar: gl.getUniformLocation(this.program, 'uFogFar'),
      uFeverMix: gl.getUniformLocation(this.program, 'uFeverMix'),
      uTime: gl.getUniformLocation(this.program, 'uTime')
    };

    this.camera = {
      eye: [0, 9.2, 14.2],
      target: [0, 1.5, -6.5],
      up: [0, 1, 0],
      baseFov: (45 * Math.PI) / 180,
      near: 0.5,
      far: 140
    };

    this.env = {
      sunDir: [0.38, 0.82, 0.52],
      sunColor: [1.0, 0.94, 0.82],
      skyColor: [0.42, 0.66, 0.90],
      groundColor: [0.34, 0.50, 0.72],
      fogColor: [0.16, 0.35, 0.54],
      fogNear: 32,
      fogFar: 88,
      feverMix: 0,
      time: 0
    };

    this.projMatrix = Mat4.create();
    this.viewMatrix = Mat4.create();
    this.projViewMatrix = Mat4.create();
    this._opaqueList = [];
    this._transList = [];
    this.width = 1;
    this.height = 1;
    this.resize();
  }

  _compile(type, src) {
    const gl = this.gl;
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(s);
      gl.deleteShader(s);
      throw new Error('Shader compile error: ' + info);
    }
    return s;
  }

  _createProgram(vs, fs) {
    const gl = this.gl;
    const p = gl.createProgram();
    gl.attachShader(p, this._compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, this._compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error('Program link error: ' + gl.getProgramInfoLog(p));
    }
    return p;
  }

  uploadGeometry(data) {
    if (data._gpu) return data._gpu;
    const gl = this.gl;
    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data.positions, gl.STATIC_DRAW);

    const normBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data.normals, gl.STATIC_DRAW);

    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    const useUint32 = this.extUint && data.positions.length / 3 > 65535;
    const indexArray = useUint32 ? new Uint32Array(data.indices) : new Uint16Array(data.indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indexArray, gl.STATIC_DRAW);

    data._gpu = {
      posBuf,
      normBuf,
      idxBuf,
      count: indexArray.length,
      indexType: useUint32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT
    };
    return data._gpu;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(this.canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.width = this.canvas.clientWidth || 1;
    this.height = this.canvas.clientHeight || 1;
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  projectToScreen(worldPos) {
    const m = this.projViewMatrix;
    const [x, y, z] = worldPos;
    const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
    const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
    const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (cw <= 0.05) return null;
    const ndcX = cx / cw;
    const ndcY = cy / cw;
    return {
      x: (ndcX * 0.5 + 0.5) * this.width,
      y: (-ndcY * 0.5 + 0.5) * this.height
    };
  }

  _collect(node) {
    if (!node.visible) return;
    if (node.isMesh && node.geometry) {
      if (node.material.opacity < 0.999 || node.material.additive) {
        this._transList.push(node);
      } else {
        this._opaqueList.push(node);
      }
    }
    for (let i = 0; i < node.children.length; i++) {
      this._collect(node.children[i]);
    }
  }

  render(scene) {
    const gl = this.gl;
    this.resize();

    scene.updateWorldMatrix(null);

    const aspect = this.canvas.width / Math.max(1, this.canvas.height);
    // 自适应竖屏小程序与宽屏视野，确保三条航道与两侧雪松始终完整呈现
    let fov = this.camera.baseFov;
    if (aspect < 0.78) {
      fov = Math.min((70 * Math.PI) / 180, 2 * Math.atan(Math.tan(this.camera.baseFov / 2) * (0.78 / Math.max(aspect, 0.38))));
    }

    Mat4.perspective(this.projMatrix, fov, aspect, this.camera.near, this.camera.far);
    Mat4.lookAt(this.viewMatrix, this.camera.eye, this.camera.target, this.camera.up);
    Mat4.multiply(this.projViewMatrix, this.projMatrix, this.viewMatrix);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);

    gl.useProgram(this.program);
    gl.uniformMatrix4fv(this.locs.uProjView, false, this.projViewMatrix);
    gl.uniform3fv(this.locs.uCameraPos, this.camera.eye);
    gl.uniform3fv(this.locs.uSunDir, this.env.sunDir);
    gl.uniform3fv(this.locs.uSunColor, this.env.sunColor);
    gl.uniform3fv(this.locs.uSkyColor, this.env.skyColor);
    gl.uniform3fv(this.locs.uGroundColor, this.env.groundColor);
    gl.uniform3fv(this.locs.uFogColor, this.env.fogColor);
    gl.uniform1f(this.locs.uFogNear, this.env.fogNear);
    gl.uniform1f(this.locs.uFogFar, this.env.fogFar);
    gl.uniform1f(this.locs.uFeverMix, this.env.feverMix);
    gl.uniform1f(this.locs.uTime, this.env.time);

    this._opaqueList.length = 0;
    this._transList.length = 0;
    this._collect(scene);

    gl.disable(gl.BLEND);
    gl.depthMask(true);
    let lastGeo = null;
    for (let i = 0; i < this._opaqueList.length; i++) {
      lastGeo = this._drawMesh(this._opaqueList[i], lastGeo);
    }

    if (this._transList.length > 0) {
      const [ex, ey, ez] = this.camera.eye;
      this._transList.sort((a, b) => {
        const dax = a.worldMatrix[12] - ex, day = a.worldMatrix[13] - ey, daz = a.worldMatrix[14] - ez;
        const dbx = b.worldMatrix[12] - ex, dby = b.worldMatrix[13] - ey, dbz = b.worldMatrix[14] - ez;
        return (dbx * dbx + dby * dby + dbz * dbz) - (dax * dax + day * day + daz * daz);
      });

      gl.enable(gl.BLEND);
      gl.depthMask(false);
      for (let i = 0; i < this._transList.length; i++) {
        const mesh = this._transList[i];
        if (mesh.material.additive) {
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        } else {
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        }
        lastGeo = this._drawMesh(mesh, lastGeo);
      }
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
  }

  _drawMesh(mesh, lastGeo) {
    const gl = this.gl;
    const gpu = this.uploadGeometry(mesh.geometry);
    if (gpu !== lastGeo) {
      gl.bindBuffer(gl.ARRAY_BUFFER, gpu.posBuf);
      gl.enableVertexAttribArray(this.locs.aPos);
      gl.vertexAttribPointer(this.locs.aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, gpu.normBuf);
      gl.enableVertexAttribArray(this.locs.aNormal);
      gl.vertexAttribPointer(this.locs.aNormal, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gpu.idxBuf);
    }

    Mat4.normalFromMat4(mesh.normalMatrix, mesh.worldMatrix);
    gl.uniformMatrix4fv(this.locs.uWorld, false, mesh.worldMatrix);
    gl.uniformMatrix3fv(this.locs.uNormalMat, false, mesh.normalMatrix);

    const mat = mesh.material;
    gl.uniform3fv(this.locs.uColor, mat.color);
    gl.uniform1f(this.locs.uEmissive, mat.emissive);
    gl.uniform1f(this.locs.uRoughness, mat.roughness);
    gl.uniform1f(this.locs.uRim, mat.rim);
    gl.uniform1f(this.locs.uOpacity, mat.opacity);
    gl.uniform1f(this.locs.uUnlit, mat.unlit ? 1.0 : 0.0);

    gl.drawElements(gl.TRIANGLES, gpu.count, gpu.indexType, 0);
    return gpu;
  }
}

export const Geometry = {
  roundedBox(w = 1, h = 1, d = 1, radius = 0.18, cornerSegs = 4) {
    const hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
    const r = Math.min(radius, hw * 0.92, hh * 0.92, hd * 0.92);
    const ix = Math.max(0, hw - r);
    const iy = Math.max(0, hh - r);
    const iz = Math.max(0, hd - r);

    const makeAxisSamples = (inner, rad) => {
      const arr = [];
      for (let i = 0; i <= cornerSegs; i++) {
        const a = (Math.PI * 0.5 * i) / cornerSegs;
        arr.push(-inner - Math.cos(a) * rad);
      }
      for (let i = 0; i <= cornerSegs; i++) {
        const a = (Math.PI * 0.5 * i) / cornerSegs;
        arr.push(inner + Math.sin(a) * rad);
      }
      return arr;
    };

    const xs = makeAxisSamples(ix, r);
    const ys = makeAxisSamples(iy, r);
    const zs = makeAxisSamples(iz, r);

    const positions = [];
    const normals = [];
    const indices = [];

    const addFace = (uArr, vArr, mapPoint, fallbackNormal) => {
      const base = positions.length / 3;
      const nu = uArr.length;
      const nv = vArr.length;

      for (let j = 0; j < nv; j++) {
        for (let i = 0; i < nu; i++) {
          const [px, py, pz] = mapPoint(uArr[i], vArr[j]);
          const cx = Math.max(-ix, Math.min(ix, px));
          const cy = Math.max(-iy, Math.min(iy, py));
          const cz = Math.max(-iz, Math.min(iz, pz));
          let dx = px - cx, dy = py - cy, dz = pz - cz;
          const len = Math.hypot(dx, dy, dz);
          if (len > 1e-5) {
            dx /= len; dy /= len; dz /= len;
          } else {
            [dx, dy, dz] = fallbackNormal;
          }
          positions.push(cx + dx * r, cy + dy * r, cz + dz * r);
          normals.push(dx, dy, dz);
        }
      }

      for (let j = 0; j < nv - 1; j++) {
        for (let i = 0; i < nu - 1; i++) {
          const a = base + j * nu + i;
          const b = a + 1;
          const c = a + nu;
          const dIdx = c + 1;
          indices.push(a, b, dIdx, a, dIdx, c);
        }
      }
    };

    addFace(xs, ys, (u, v) => [u, v, hd], [0, 0, 1]);
    addFace([...xs].reverse(), ys, (u, v) => [u, v, -hd], [0, 0, -1]);
    addFace([...zs].reverse(), ys, (u, v) => [hw, v, u], [1, 0, 0]);
    addFace(zs, ys, (u, v) => [-hw, v, u], [-1, 0, 0]);
    addFace(xs, [...zs].reverse(), (u, v) => [u, hh, v], [0, 1, 0]);
    addFace(xs, zs, (u, v) => [u, -hh, v], [0, -1, 0]);

    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      indices
    };
  },

  sphere(radius = 0.5, latSegs = 16, lonSegs = 22) {
    const positions = [];
    const normals = [];
    const indices = [];

    for (let y = 0; y <= latSegs; y++) {
      const v = y / latSegs;
      const phi = v * Math.PI;
      const sinP = Math.sin(phi), cosP = Math.cos(phi);

      for (let x = 0; x <= lonSegs; x++) {
        const u = x / lonSegs;
        const theta = u * Math.PI * 2;
        const nx = -Math.cos(theta) * sinP;
        const ny = cosP;
        const nz = Math.sin(theta) * sinP;
        positions.push(nx * radius, ny * radius, nz * radius);
        normals.push(nx, ny, nz);
      }
    }

    const row = lonSegs + 1;
    for (let y = 0; y < latSegs; y++) {
      for (let x = 0; x < lonSegs; x++) {
        const a = y * row + x;
        const b = a + 1;
        const c = a + row;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      indices
    };
  },

  cylinder(rTop = 0.5, rBottom = 0.5, height = 1, radialSegs = 20, cap = true) {
    const positions = [];
    const normals = [];
    const indices = [];
    const hh = height * 0.5;
    const slope = (rBottom - rTop) / Math.max(height, 1e-4);

    for (let y = 0; y <= 1; y++) {
      const py = y === 0 ? -hh : hh;
      const r = y === 0 ? rBottom : rTop;
      for (let i = 0; i <= radialSegs; i++) {
        const theta = (i / radialSegs) * Math.PI * 2;
        const cosT = Math.cos(theta), sinT = Math.sin(theta);
        let nx = cosT, ny = slope, nz = sinT;
        const len = Math.hypot(nx, ny, nz) || 1;
        positions.push(cosT * r, py, sinT * r);
        normals.push(nx / len, ny / len, nz / len);
      }
    }

    const row = radialSegs + 1;
    for (let i = 0; i < radialSegs; i++) {
      const a = i;
      const b = i + 1;
      const c = row + i;
      const d = row + i + 1;
      indices.push(a, b, d, a, d, c);
    }

    if (cap && rTop > 0.001) {
      const centerIdx = positions.length / 3;
      positions.push(0, hh, 0);
      normals.push(0, 1, 0);
      for (let i = 0; i <= radialSegs; i++) {
        const theta = (i / radialSegs) * Math.PI * 2;
        positions.push(Math.cos(theta) * rTop, hh, Math.sin(theta) * rTop);
        normals.push(0, 1, 0);
      }
      for (let i = 0; i < radialSegs; i++) {
        indices.push(centerIdx, centerIdx + 1 + i + 1, centerIdx + 1 + i);
      }
    }

    if (cap && rBottom > 0.001) {
      const centerIdx = positions.length / 3;
      positions.push(0, -hh, 0);
      normals.push(0, -1, 0);
      for (let i = 0; i <= radialSegs; i++) {
        const theta = (i / radialSegs) * Math.PI * 2;
        positions.push(Math.cos(theta) * rBottom, -hh, Math.sin(theta) * rBottom);
        normals.push(0, -1, 0);
      }
      for (let i = 0; i < radialSegs; i++) {
        indices.push(centerIdx, centerIdx + 1 + i, centerIdx + 1 + i + 1);
      }
    }

    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      indices
    };
  },

  torus(radius = 0.6, tube = 0.14, radialSegs = 12, tubularSegs = 26) {
    const positions = [];
    const normals = [];
    const indices = [];

    for (let j = 0; j <= radialSegs; j++) {
      const v = (j / radialSegs) * Math.PI * 2;
      const cosV = Math.cos(v), sinV = Math.sin(v);
      for (let i = 0; i <= tubularSegs; i++) {
        const u = (i / tubularSegs) * Math.PI * 2;
        const cosU = Math.cos(u), sinU = Math.sin(u);
        const px = (radius + tube * cosV) * cosU;
        const py = (radius + tube * cosV) * sinU;
        const pz = tube * sinV;
        const nx = cosV * cosU;
        const ny = cosV * sinU;
        const nz = sinV;
        positions.push(px, py, pz);
        normals.push(nx, ny, nz);
      }
    }

    const row = tubularSegs + 1;
    for (let j = 0; j < radialSegs; j++) {
      for (let i = 0; i < tubularSegs; i++) {
        const a = j * row + i;
        const b = a + 1;
        const c = a + row;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      indices
    };
  },

  disc(radius = 1, segs = 28) {
    const positions = [0, 0, 0];
    const normals = [0, 1, 0];
    const indices = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      positions.push(Math.cos(a) * radius, 0, Math.sin(a) * radius);
      normals.push(0, 1, 0);
    }
    for (let i = 0; i < segs; i++) {
      indices.push(0, i + 2, i + 1);
    }
    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      indices
    };
  }
};
