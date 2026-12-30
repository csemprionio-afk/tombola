import * as THREE from "./three.module.min.js";
const BLOCCHI = ["#ffc9d2", "#bfe0ff", "#fff0a8", "#cdeec2", "#e2d0ff", "#ffd9b0"];
const PASSO = 1.08, R = 0.44;
const posto = (n) => {
  const i = n - 1;
  return new THREE.Vector3((i % 10 - 4.5) * PASSO, (4 - Math.floor(i / 10)) * PASSO, 0.32);
};
const dolce = (t) => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const tela = (w, h, f) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  f(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
export async function crea(cv, calmo) {
  var _a, _b;
  await Promise.race([document.fonts.load('40px "Bowlby One"', "0123456789").catch(() => {
  }), new Promise((r) => setTimeout(r, 3e3))]);
  const F = '"Bowlby One","Arial Black",sans-serif';
  const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "low-power" });
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = THREE.PCFSoftShadowMap;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
  const sfondo = () => {
    const c = new THREE.Color(getComputedStyle(document.body).backgroundColor);
    sc.background = c;
    sc.fog = new THREE.Fog(c, 30, 62);
  };
  sfondo();
  const cielo = new THREE.HemisphereLight("#fff6ea", "#a03038", 1.7), sole = new THREE.DirectionalLight("#fff0d8", 2.5);
  sole.position.set(-7, 14, 11);
  sole.castShadow = true;
  sole.shadow.mapSize.set(1024, 1024);
  sole.shadow.radius = 5;
  sole.shadow.bias = -6e-4;
  sole.shadow.normalBias = 0.03;
  Object.assign(sole.shadow.camera, { left: -11, right: 11, top: 13, bottom: -9, near: 1, far: 40 });
  sc.add(cielo, sole);
  const ombra = (o, getta = true) => {
    o.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = getta;
        m.receiveShadow = true;
      }
    });
    return o;
  };
  const quad = tela(128, 128, (x, w) => {
    x.fillStyle = "#fff";
    x.fillRect(0, 0, w, w);
    x.fillStyle = "rgba(190,18,34,.62)";
    x.fillRect(0, 0, 64, w);
    x.fillRect(0, 0, w, 64);
  });
  quad.wrapS = quad.wrapT = THREE.RepeatWrapping;
  quad.repeat.set(44, 44);
  const tavolo = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: quad, roughness: 0.95 }));
  tavolo.rotation.x = -Math.PI / 2;
  tavolo.receiveShadow = true;
  sc.add(tavolo);
  const tab = new THREE.Group();
  tab.position.set(0, 6.05, -1.6);
  tab.rotation.x = -0.2;
  sc.add(tab);
  const L = 10 * PASSO + 0.5, A = 9 * PASSO + 0.5;
  const faccia = tela(1400, Math.round(1400 * A / L), (x, w, h) => {
    x.fillStyle = "#fffdf6";
    x.fillRect(0, 0, w, h);
    const u = w / L;
    x.textAlign = "center";
    x.textBaseline = "middle";
    for (let n = 1; n < 91; n++) {
      const c = (n - 1) % 10, r = Math.floor((n - 1) / 10), px = (c * PASSO + 0.25) * u, py = (r * PASSO + 0.25) * u, s = PASSO * u;
      x.fillStyle = BLOCCHI[Math.floor(r / 3) * 2 + (c > 4 ? 1 : 0)];
      x.fillRect(px, py, s + 0.5, s + 0.5);
      x.strokeStyle = "#ffffffcc";
      x.lineWidth = 4;
      x.strokeRect(px, py, s, s);
      x.fillStyle = "#2b080c";
      x.font = `${s * 0.46}px ${F}`;
      x.fillText(n, px + s / 2, py + s * 0.53);
    }
    x.strokeStyle = "#2b080c";
    x.lineWidth = 6;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) x.strokeRect((c * 5 * PASSO + 0.25) * u, (r * 3 * PASSO + 0.25) * u, 5 * PASSO * u, 3 * PASSO * u);
  });
  const legnoG = new THREE.MeshStandardMaterial({ color: "#ffc61a", roughness: 0.5 });
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(L + 0.7, A + 0.7, 0.4), legnoG);
  tab.add(cornice);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(L, A), new THREE.MeshStandardMaterial({ map: faccia, roughness: 0.8 }));
  f.position.z = 0.205;
  tab.add(f);
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.3, 2.6), legnoG);
    p.position.set(s * 4.2, 0.5, -1.9);
    sc.add(ombra(p));
  }
  ombra(tab);
  f.castShadow = false;
  const atl = tela(1280, 1280, (x) => {
    x.fillStyle = "#e2aa5c";
    x.fillRect(0, 0, 1280, 1280);
    x.textAlign = "center";
    x.textBaseline = "middle";
    for (let n = 1; n < 91; n++) {
      const cx = (n - 1) % 10 * 128 + 64, cy = Math.floor((n - 1) / 10) * 128 + 64;
      x.fillStyle = "#ffd98f";
      x.fillRect(cx - 64, cy - 64, 128, 128);
      x.strokeStyle = "#b3121f";
      x.lineWidth = 6;
      x.beginPath();
      x.arc(cx, cy, 53, 0, 7);
      x.stroke();
      x.fillStyle = "#8d0c17";
      x.font = `${n < 10 ? 74 : 60}px ${F}`;
      x.fillText(n, cx, cy + 4);
      if (n === 6 || n === 9) x.fillRect(cx - 22, cy + 34, 44, 7);
    }
  });
  atl.generateMipmaps = true;
  const matP = new THREE.MeshStandardMaterial({ map: atl, roughness: 0.55 });
  const pezzi = [null];
  for (let n = 1; n < 91; n++) {
    const g = new THREE.CylinderGeometry(R, R, 0.3, 28), p = g.attributes.position, no = g.attributes.normal, uv = g.attributes.uv, c = (n - 1) % 10, r = Math.floor((n - 1) / 10);
    for (let i = 0; i < p.count; i++) Math.abs(no.getY(i)) > 0.9 ? uv.setXY(i, (c + 0.5 + p.getX(i) / R * 0.48) / 10, 1 - (r + 0.5 + p.getZ(i) / R * 0.48) / 10) : uv.setXY(i, 0.5, 0.03);
    const m = new THREE.Mesh(g, matP);
    m.castShadow = m.receiveShadow = true;
    pezzi.push(m);
    sc.add(m);
  }
  const vim = tela(256, 128, (x, w, h) => {
    x.fillStyle = "#a8662a";
    x.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const px = c * 64 + (r % 2 ? 32 : 0);
      for (const q of [px, px - 256]) {
        const g = x.createLinearGradient(0, r * 32, 0, r * 32 + 32);
        g.addColorStop(0, "#f0b566");
        g.addColorStop(0.6, "#d4893c");
        g.addColorStop(1, "#8b4f1d");
        x.fillStyle = g;
        x.beginPath();
        x.roundRect ? x.roundRect(q + 2, r * 32 + 2, 60, 28, 12) : x.rect(q + 2, r * 32 + 2, 60, 28);
        x.fill();
      }
    }
  });
  vim.wrapS = vim.wrapT = THREE.RepeatWrapping;
  vim.repeat.set(7, 3);
  const V = new THREE.Group(), profilo = [[0, 0.02], [1.35, 0.02], [1.62, 0.45], [1.8, 1], [1.86, 1.6], [1.74, 1.62], [1.62, 1], [1.5, 0.8]].map((a) => new THREE.Vector2(...a));
  const mv = new THREE.MeshStandardMaterial({ map: vim, bumpMap: vim, bumpScale: 2, roughness: 0.85, side: THREE.DoubleSide }), bordo = new THREE.MeshStandardMaterial({ color: "#d98d3d", roughness: 0.8 });
  V.add(new THREE.Mesh(new THREE.LatheGeometry(profilo, 48), mv));
  for (const [r, y, s] of [[1.8, 1.62, 0.13], [1.4, 0.1, 0.11]]) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(r, s, 10, 48), bordo);
    t.rotation.x = Math.PI / 2;
    t.position.y = y;
    V.add(t);
  }
  const man = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.11, 10, 40, Math.PI), bordo);
  man.position.y = 1.62;
  man.rotation.y = 0.5;
  V.add(man);
  ombra(V);
  V.position.set(2.9, 0, 4.2);
  sc.add(V);
  let seme = 7;
  const cas = () => (seme = seme * 16807 % 2147483647) / 2147483647;
  const posti = [];
  for (let i = 0; i < 40; i++) {
    const s = Math.floor(i / 14), a = i * 2.4, q = Math.sqrt((i % 14 + 0.5) / 14) * (1.28 - s * 0.18);
    posti.push({ p: new THREE.Vector3(Math.cos(a) * q, 0.85 + s * 0.28 + cas() * 0.1, Math.sin(a) * q), r: new THREE.Euler(cas() * 0.8 - 0.4, cas() * 6.3, cas() * 0.8 - 0.4) });
  }
  const mucchio = new THREE.Group();
  V.add(mucchio);
  const fila = new THREE.Group();
  fila.position.set(0, A / 2 + 0.35, 0);
  tab.add(fila);
  let pers = [], file = 0, firma = "", salti = /* @__PURE__ */ new Map();
  function giocatori(l) {
    const f2 = JSON.stringify(l);
    if (f2 === firma) return;
    firma = f2;
    salti.clear();
    volo = null;
    divo.visible = false;
    for (const p of pers) {
      fila.remove(p.g);
      p.g.traverse((m) => {
        var _a2;
        if (m.isMesh) {
          m.geometry.dispose();
          (_a2 = m.material.map) == null ? void 0 : _a2.dispose();
          m.material.dispose();
        }
      });
    }
    file = l.length > 7 ? 2 : l.length ? 1 : 0;
    const perF = file === 2 ? Math.ceil(l.length / 2) : l.length, passo2 = Math.min(2, 11 / Math.max(1, perF)), r = Math.min(file === 2 ? 0.8 : 0.92, passo2 * 0.47);
    pers = l.map((d, i) => {
      const g = new THREE.Group(), c = document.createElement("canvas");
      c.width = c.height = 256;
      const x = c.getContext("2d"), t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      x.fillStyle = d.colore;
      x.fillRect(0, 0, 256, 256);
      x.fillStyle = "#2b080c";
      x.font = `112px ${F}`;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(d.lettera, 128, 138);
      if (d.foto) {
        const im = new Image();
        im.onload = () => {
          x.drawImage(im, 0, 0, 256, 256);
          t.needsUpdate = true;
          sveglia();
        };
        im.src = d.foto;
      }
      const oro = new THREE.MeshStandardMaterial({ color: "#ffc61a", roughness: 0.4 }), bordoM = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.2, 36), oro);
      bordoM.rotation.x = Math.PI / 2;
      const viso = new THREE.Mesh(new THREE.CircleGeometry(r * 0.88, 36), new THREE.MeshBasicMaterial({ map: t }));
      viso.position.z = 0.105;
      const retro = viso.clone();
      retro.material = viso.material.clone();
      retro.rotation.y = Math.PI;
      retro.position.z = -0.105;
      const piede = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.4, r * 0.55, 0.16, 24), new THREE.MeshStandardMaterial({ color: "#b3121f", roughness: 0.6 }));
      const testa = new THREE.Group();
      testa.add(bordoM, viso, retro);
      testa.position.y = r + 0.12;
      piede.position.y = 0.08;
      g.add(testa, piede);
      ombra(g);
      viso.castShadow = retro.castShadow = false;
      const su = file === 2 && i < l.length - perF, n = su ? l.length - perF : perF, posto2 = su ? i : i - (l.length - perF);
      g.position.set((posto2 - (n - 1) / 2) * passo2, su ? r * 1.75 : 0, su ? -0.35 : 0);
      piede.visible = !su;
      fila.add(g);
      return { id: d.id, g, testa, t, y: r + 0.12 };
    });
    camera();
    sveglia();
  }
  const divo = new THREE.Group(), dOro = new THREE.MeshStandardMaterial({ color: "#ffc61a", roughness: 0.35 }), dT = new THREE.MeshBasicMaterial({ color: "#fff" });
  {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.28, 56), dOro);
    c.rotation.x = Math.PI / 2;
    const o = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.13, 12, 56), dOro);
    divo.add(c, o);
    for (const q of [1, -1]) {
      const v = new THREE.Mesh(new THREE.CircleGeometry(1.36, 56), dT);
      v.position.z = q * 0.15;
      if (q < 0) v.rotation.y = Math.PI;
      divo.add(v);
    }
    const pt = new THREE.Shape();
    for (let i = 0; i < 32; i++) {
      const a = i / 32 * Math.PI * 2, r = i % 2 ? 1.72 : 2.25;
      pt[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    const raggi = new THREE.Mesh(new THREE.ShapeGeometry(pt), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
    raggi.position.z = -0.25;
    raggi.name = "raggi";
    divo.add(raggi);
  }
  divo.visible = false;
  sc.add(divo);
  let volo = null;
  const NC = 170, cor = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.34), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC), cd = [], O = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < NC; i++) {
    cor.setColorAt(i, col.set(["#ffd02e", "#ffffff", "#bfe0ff", "#cdeec2", "#ff8fa0"][i % 5]));
    cd.push({});
  }
  cor.visible = false;
  cor.frustumCulled = false;
  sc.add(cor);
  let usciti = [], anim = null, festaDa = -1, giro = 0, giroV = 0, tocco = null, gira = 0, viva = true;
  const Rx = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
  const inTab = (n) => {
    tab.updateMatrixWorld();
    return { p: posto(n).applyMatrix4(tab.matrixWorld), q: tab.quaternion.clone().multiply(Rx) };
  };
  function disponi() {
    let k = 0;
    const set = new Set(usciti);
    for (let i = 0; i < 90; i++) {
      const n = i * 37 % 90 + 1, m = pezzi[n];
      if ((anim == null ? void 0 : anim.n) === n) continue;
      if (set.has(n)) {
        sc.add(m);
        const t = inTab(n);
        m.position.copy(t.p);
        m.quaternion.copy(t.q);
        m.scale.setScalar(1);
        m.visible = true;
      } else if (k < posti.length) {
        mucchio.add(m);
        m.position.copy(posti[k].p);
        m.rotation.copy(posti[k].r);
        m.scale.setScalar(0.9);
        m.visible = true;
        k++;
      } else m.visible = false;
    }
  }
  function camera() {
    const w = cv.clientWidth || 1, h = cv.clientHeight || 1, asp = w / h;
    cam.aspect = asp;
    const tg = Math.tan(cam.fov * Math.PI / 360), su = file * 0.95 - (file > 1 ? 0.3 : 0), d = Math.max(6.5 / (tg * asp), (7.7 + su) / tg), el = 0.3;
    const c = new THREE.Vector3(0, 5.1 + su * 0.9, 0);
    cam.position.set(c.x + Math.sin(giro) * Math.cos(el) * d, c.y + Math.sin(el) * d, c.z + Math.cos(giro) * Math.cos(el) * d);
    cam.lookAt(c);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
  function misura() {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    ren.setSize(w, h, false);
    camera();
    sveglia();
  }
  const davanti = () => {
    const d = cam.position.length() * 0.52, w = cam.aspect < 1 ? 0 : -0.05;
    return { p: new THREE.Vector3(w, 0.06, -1).multiplyScalar(d).applyMatrix4(cam.matrixWorld), q: cam.quaternion.clone().multiply(Rx) };
  };
  let pista = 0;
  function fineBallo() {
    pista = 0;
    cielo.color.set("#fff6ea");
    sole.color.set("#fff0d8");
    cielo.intensity = 1.7;
    for (const p of pers) {
      p.testa.position.y = p.y;
      p.testa.rotation.set(0, 0, 0);
    }
  }
  let rafId = 0;
  const sveglia = () => {
    if (!rafId && viva) rafId = requestAnimationFrame(passo);
  };
  function passo(t) {
    var _a2, _b2, _c;
    rafId = 0;
    if (!viva) return;
    let ancora = false;
    if (!tocco && Math.abs(giro) > 1e-3) {
      giro *= 0.93;
      camera();
      ancora = true;
    }
    if (anim) {
      (_a2 = anim.t0) != null ? _a2 : anim.t0 = t;
      const s = (t - anim.t0) / 1e3, m = pezzi[anim.n];
      ancora = true;
      const sc1 = Math.max(0, 1 - s / 0.75), on = s < 0.75;
      V.rotation.z = on ? Math.sin(s * 34) * 0.13 * Math.sin(Math.PI * Math.min(1, s / 0.75)) : 0;
      V.position.y = on ? Math.abs(Math.sin(s * 17)) * 0.32 * sc1 : 0;
      mucchio.rotation.y = on ? Math.sin(s * 21) * 0.3 : 0;
      mucchio.position.y = on ? Math.abs(Math.sin(s * 26)) * 0.18 : 0;
      if (s >= 0.55) {
        if (!anim.da) {
          sc.add(m);
          anim.da = V.localToWorld(new THREE.Vector3(0, 1.4, 0));
          anim.qd = new THREE.Quaternion().setFromEuler(new THREE.Euler(1, 3, 2));
          m.visible = true;
        }
        const D = davanti(), T = inTab(anim.n), G = 2.35;
        if (s < 1.15) {
          const k = dolce((s - 0.55) / 0.6);
          m.position.lerpVectors(anim.da, D.p, k);
          m.position.y += Math.sin(k * Math.PI) * 1.6;
          m.quaternion.slerpQuaternions(anim.qd, D.q, k);
          m.scale.setScalar(0.9 + (G - 0.9) * k);
        } else if (s < 2.7) {
          m.position.copy(D.p);
          const w = s - 1.15;
          m.quaternion.copy(D.q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(w * 3) * 0.16, 0, Math.sin(w * 4.2) * 0.2)));
          m.scale.setScalar(G * (1 + 0.12 * Math.exp(-w * 6) * Math.cos(w * 20)));
        } else if (s < 3.35) {
          const k = dolce((s - 2.7) / 0.65);
          m.position.lerpVectors(D.p, T.p, k);
          m.quaternion.slerpQuaternions(D.q, T.q, k);
          m.scale.setScalar(G + (1 - G) * k);
        } else {
          anim = null;
          disponi();
        }
      }
    }
    if (volo) {
      (_b2 = volo.t0) != null ? _b2 : volo.t0 = t;
      const s = (t - volo.t0) / 1e3, D = davanti(), casa = volo.p.g.localToWorld(new THREE.Vector3(0, volo.p.y, 0)), qc = tab.quaternion;
      ancora = true;
      if (volo.via && !volo.t1) volo.t1 = t;
      const e = volo.t1 ? (t - volo.t1) / 1e3 : 0, k = volo.t1 ? 1 - dolce(Math.min(1, e / 0.5)) : dolce(Math.min(1, s / 0.55)), sc0 = volo.p.y / 1.75;
      const giro2 = (1 - k) * Math.PI * 2 + (volo.vince ? s * 3.2 : Math.sin(s * 2.6) * 0.32);
      divo.position.lerpVectors(casa, D.p.clone().add(new THREE.Vector3(0, 0.9 * D.p.distanceTo(cam.position) / 14, 0).applyQuaternion(cam.quaternion)), k);
      divo.quaternion.slerpQuaternions(qc, cam.quaternion, k).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), giro2));
      divo.scale.setScalar(sc0 + (1.12 - sc0) * k + Math.sin(s * 7) * 0.03 * k);
      const ra = divo.getObjectByName("raggi");
      ra.rotation.z = s * 0.8;
      ra.visible = k > 0.5;
      volo.p.testa.visible = false;
      if (volo.t1 && e >= 0.5) {
        volo.p.testa.visible = true;
        divo.visible = false;
        volo = null;
      }
    }
    if (pista) {
      ancora = true;
      const q = (t - pista) / 468.75, bt = Math.floor(q), fr = q - bt;
      cielo.color.setHSL(bt * 0.19 % 1, 0.9, 0.72);
      sole.color.setHSL((bt * 0.19 + 0.45) % 1, 0.85, 0.7);
      cielo.intensity = 1.5 + 0.9 * (1 - fr) ** 2;
      pers.forEach((p, i) => {
        if (salti.has(p.id)) return;
        const f2 = q + i % 2 * 0.5;
        p.testa.position.y = p.y + Math.abs(Math.sin(f2 * Math.PI)) * 0.5;
        p.testa.rotation.z = Math.sin(f2 * Math.PI) * 0.32;
        p.testa.rotation.y = Math.sin(f2 * Math.PI / 2) * 0.6;
      });
    }
    for (const [id, a] of salti) {
      (_c = a.t0) != null ? _c : a.t0 = t;
      const s = (t - a.t0) / 1e3, p = pers.find((p2) => p2.id === id), dur = a.vince ? 4 : 1.6;
      if (!p || s > dur) {
        if (p) {
          p.testa.position.y = p.y;
          p.testa.rotation.y = 0;
          p.g.scale.setScalar(1);
        }
        salti.delete(id);
        continue;
      }
      ancora = true;
      const giu = 1 - s / dur;
      p.testa.position.y = p.y + Math.abs(Math.sin(s * (a.vince ? 6 : 5.9))) * (a.vince ? 1.1 : 0.8) * giu;
      p.testa.rotation.y = a.vince ? s * 7 * giu : Math.sin(s * 8) * 0.5 * giu;
      p.g.scale.setScalar(1 + (a.vince ? 0.5 : 0.25) * Math.sin(Math.PI * s / dur));
    }
    if (festaDa >= 0) {
      const s = (t - (festaDa || (festaDa = t))) / 1e3;
      if (s > 4) {
        festaDa = -1;
        cor.visible = false;
      } else {
        ancora = true;
        cd.forEach((c, i) => {
          O.position.set(c.x + c.vx * s, Math.max(0.03 + i * 4e-4, c.y + c.vy * s - 5 * s * s), c.z + c.vz * s);
          const giu = O.position.y < 0.2;
          O.rotation.set(giu ? Math.PI / 2 : c.a + s * c.g, giu ? 0 : c.a * 2 + s * 3, c.a);
          O.scale.setScalar(Math.min(1, (4 - s) * 2));
          O.updateMatrix();
          cor.setMatrixAt(i, O.matrix);
        });
        cor.instanceMatrix.needsUpdate = true;
      }
    }
    ren.render(sc, cam);
    if (ancora) sveglia();
  }
  cv.addEventListener("pointerdown", (e) => {
    tocco = { x: e.clientX, g: giro };
    try {
      cv.setPointerCapture(e.pointerId);
    } catch {
    }
  });
  cv.addEventListener("pointermove", (e) => {
    if (!tocco) return;
    giro = Math.max(-0.75, Math.min(0.75, tocco.g - (e.clientX - tocco.x) * 5e-3));
    camera();
    sveglia();
  });
  for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) cv.addEventListener(k, () => {
    tocco = null;
    sveglia();
  });
  const api = {
    alGuasto: null,
    estrai(n) {
      if (!usciti.includes(n)) usciti = [...usciti, n];
      anim = null;
      const p = usciti.slice(0, -1), tutti = usciti;
      usciti = p;
      disponi();
      usciti = tutti;
      if (calmo) disponi();
      else {
        anim = { n };
      }
      sveglia();
    },
    sistema(l) {
      if (volo) {
        volo.p.testa.visible = true;
        volo = null;
        divo.visible = false;
      }
      usciti = [...l];
      anim = null;
      V.rotation.z = 0;
      V.position.y = 0;
      mucchio.rotation.y = mucchio.position.y = 0;
      disponi();
      sveglia();
    },
    giocatori,
    primo(id, vince = false) {
      const p = pers.find((p2) => p2.id === id);
      if (!p || calmo) return;
      if (volo) volo.p.testa.visible = true;
      dT.map = p.t;
      dT.needsUpdate = true;
      divo.visible = true;
      volo = { p, vince };
      sveglia();
    },
    disco(si) {
      if (calmo) return;
      if (si) pista = performance.now();
      else fineBallo();
      sveglia();
    },
    torna() {
      if (volo) {
        volo.via = true;
        sveglia();
      }
    },
    salta(ids, vince = false) {
      if (calmo) return;
      for (const i of ids) salti.set(i, { vince });
      sveglia();
    },
    festa(k, ids = []) {
      if (calmo) return;
      api.salta(ids, true);
      const forza = k > 5 ? 1.25 : 1;
      cd.forEach((c) => {
        const l = Math.random() < 0.5 ? -1 : 1;
        Object.assign(c, { x: l * 6, y: 1.5, z: 3, vx: -l * (1 + Math.random() * 5), vy: (7 + Math.random() * 6) * forza, vz: Math.random() * 4 - 2, a: Math.random() * 6, g: 3 + Math.random() * 8 });
      });
      cor.visible = true;
      festaDa = 0;
      sveglia();
    }
  };
  let persoT = 0;
  cv.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    persoT = setTimeout(() => {
      var _a2;
      viva = false;
      (_a2 = api.alGuasto) == null ? void 0 : _a2.call(api);
    }, 6e3);
  });
  cv.addEventListener("webglcontextrestored", () => {
    clearTimeout(persoT);
    misura();
  });
  const tema = () => {
    sfondo();
    sveglia();
  };
  new MutationObserver(tema).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  (_b = (_a = matchMedia("(prefers-color-scheme:dark)")).addEventListener) == null ? void 0 : _b.call(_a, "change", tema);
  const ro = new ResizeObserver(misura);
  ro.observe(cv);
  misura();
  disponi();
  sveglia();
  return api;
}
