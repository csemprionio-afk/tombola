import * as THREE from "./three.module.min.js";
const TINTE = ["#ff5468", "#3d8bff", "#ffc83d", "#23c79a", "#a45cff", "#ff8a2a"], SCURE = [2, 3, 5], blocco = (n) => Math.floor((n - 1) / 30) * 2 + ((n - 1) % 10 > 4 ? 1 : 0);
const PASSO = 1.08, R = 0.5;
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
  await Promise.race([Promise.all([document.fonts.load('800 40px "Unbounded"', "0123456789"), document.fonts.load('800 40px "Figtree"', "0123456789")]).catch(() => {
  }), new Promise((r) => setTimeout(r, 3e3))]);
  const F = '"Unbounded","Arial Black",sans-serif', FC = '"Figtree","Arial Black",sans-serif', luci = [];
  const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "low-power" });
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = THREE.PCFSoftShadowMap;
  ren.shadowMap.autoUpdate = false;
  ren.toneMapping = THREE.NoToneMapping;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
  ren.setClearAlpha(0);
  sc.fog = new THREE.Fog("#1d1048", 30, 70);
  const cielo = new THREE.HemisphereLight("#dfe2ff", "#4a2390", 1.55), sole = new THREE.DirectionalLight("#ffffff", 2.2);
  const lampA = new THREE.PointLight("#ff4f9a", 130, 34, 1.7), lampB = new THREE.PointLight("#35c9ff", 130, 34, 1.7);
  lampA.position.set(-9, 5, 7);
  lampB.position.set(9, 6, 6);
  sc.add(lampA, lampB);
  try {
    const st = new THREE.Scene();
    st.background = new THREE.Color("#140b38");
    TINTE.forEach((c, i) => {
      const a = i / 6 * Math.PI * 2, m = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2.2), side: THREE.DoubleSide }));
      m.position.set(Math.cos(a) * 9, 3 + i % 2 * 3, Math.sin(a) * 9);
      m.lookAt(0, 0, 0);
      st.add(m);
    });
    const su = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffffff").multiplyScalar(1.6), side: THREE.DoubleSide }));
    su.position.y = 11;
    su.rotation.x = Math.PI / 2;
    st.add(su);
    const pm = new THREE.PMREMGenerator(ren);
    sc.environment = pm.fromScene(st, 0.035).texture;
    sc.environmentIntensity = 0.55;
    pm.dispose();
  } catch (e) {
    console.warn("riflessi", e);
  }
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
  const arco = tela(512, 512, (x, w) => {
    const g = x.createConicGradient ? x.createConicGradient(0, w / 2, w / 2) : x.createLinearGradient(0, 0, w, w);
    for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, TINTE[i % 6]);
    x.fillStyle = g;
    x.fillRect(0, 0, w, w);
  });
  const nastro = () => {
    const t = arco.clone();
    t.center.set(0.5, 0.5);
    t.needsUpdate = true;
    luci.push(t);
    return new THREE.MeshBasicMaterial({ map: t, fog: false });
  };
  const tondo = (w, h, r) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
    s.lineTo(x + w, y + h - r);
    s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    s.lineTo(x + r, y + h);
    s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
    s.lineTo(x, y + r);
    s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    return s;
  };
  const mappa = (g, w, h) => {
    const p = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    return g;
  };
  const RT = 13.5, tavolo = new THREE.Group(), piano = tela(1024, 1024, (x, w) => {
    const g = x.createRadialGradient(w / 2, w * 0.42, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, "#5a35b8");
    g.addColorStop(0.45, "#37207f");
    g.addColorStop(1, "#1b0f4a");
    x.fillStyle = g;
    x.fillRect(0, 0, w, w);
    x.strokeStyle = "#ffffff1c";
    x.lineWidth = 3;
    for (const r of [0.47, 0.36, 0.25]) {
      x.beginPath();
      x.arc(w / 2, w / 2, w * r, 0, 7);
      x.stroke();
    }
  });
  const top = new THREE.Mesh(new THREE.CircleGeometry(RT, 96), new THREE.MeshStandardMaterial({ map: piano, roughness: 0.24, metalness: 0.3 }));
  top.rotation.x = -Math.PI / 2;
  top.receiveShadow = true;
  const lato = new THREE.Mesh(new THREE.CylinderGeometry(RT, RT - 0.5, 0.7, 96, 1, true), new THREE.MeshStandardMaterial({ color: "#150b3a", roughness: 0.3, metalness: 0.4 }));
  lato.position.y = -0.35;
  const bordoT = new THREE.Mesh(mappa(new THREE.RingGeometry(RT - 0.2, RT + 0.06, 128), RT * 2.02, RT * 2.02), nastro());
  bordoT.rotation.x = -Math.PI / 2;
  bordoT.position.y = 0.012;
  const filoT = new THREE.Mesh(mappa(new THREE.RingGeometry(RT * 0.72, RT * 0.72 + 0.05, 128), RT * 2, RT * 2), nastro());
  filoT.rotation.x = -Math.PI / 2;
  filoT.position.y = 0.01;
  filoT.material.transparent = true;
  filoT.material.opacity = 0.55;
  tavolo.add(top, lato, bordoT, filoT);
  tavolo.scale.z = 0.74;
  tavolo.position.z = 1.6;
  sc.add(tavolo);
  const tab = new THREE.Group();
  tab.position.set(0, 6.05, -1.6);
  tab.rotation.x = -0.2;
  sc.add(tab);
  const L = 10 * PASSO + 0.5, A = 9 * PASSO + 0.5, LU = 1600;
  const faccia = tela(LU, Math.round(LU * A / L), (x, w, h) => {
    x.fillStyle = "#160b3f";
    x.fillRect(0, 0, w, h);
    const u = w / L;
    x.textAlign = "center";
    x.textBaseline = "middle";
    for (let n = 1; n < 91; n++) {
      const c = (n - 1) % 10, r = Math.floor((n - 1) / 10), px = (c * PASSO + 0.25) * u, py = (r * PASSO + 0.25) * u, s = PASSO * u, m = s * 0.045, q = s - m * 2;
      x.beginPath();
      x.roundRect ? x.roundRect(px + m, py + m, q, q, s * 0.2) : x.rect(px + m, py + m, q, q);
      x.fillStyle = TINTE[blocco(n)];
      x.globalAlpha = 0.34;
      x.fill();
      x.globalAlpha = 0.75;
      x.strokeStyle = TINTE[blocco(n)];
      x.lineWidth = s * 0.025;
      x.stroke();
      x.globalAlpha = 0.9;
      x.fillStyle = "#fff";
      x.font = `800 ${s * (n < 10 ? 0.74 : 0.68)}px ${FC}`;
      x.fillText(n, px + s / 2, py + s * 0.535);
      x.globalAlpha = 1;
    }
  });
  const scocca = new THREE.MeshStandardMaterial({ color: "#2b1a6b", roughness: 0.28, metalness: 0.35 });
  const cornice = new THREE.Mesh(new THREE.ExtrudeGeometry(tondo(L + 1, A + 1, 0.75), { depth: 0.3, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 12 }), scocca);
  cornice.position.z = -0.17;
  tab.add(cornice);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(L, A), new THREE.MeshStandardMaterial({ map: faccia, roughness: 0.5, emissiveMap: faccia, emissive: "#ffffff", emissiveIntensity: 0.38 }));
  f.position.z = 0.205;
  tab.add(f);
  {
    const o = tondo(L + 0.86, A + 0.86, 0.7);
    o.holes.push(new THREE.Path(tondo(L + 0.5, A + 0.5, 0.52).getPoints(12)));
    const g = mappa(new THREE.ShapeGeometry(o, 12), L + 0.9, A + 0.9), m = new THREE.Mesh(g, nastro());
    m.position.z = 0.215;
    tab.add(m);
  }
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.5, 1.1, 28), scocca);
    p.position.set(s * 4.1, 0.5, -2.3);
    sc.add(ombra(p));
  }
  ombra(tab);
  f.castShadow = false;
  const atl = tela(1280, 1280, (x) => {
    x.fillStyle = "#fff";
    x.fillRect(0, 0, 1280, 1280);
    x.textAlign = "center";
    x.textBaseline = "middle";
    for (let n = 1; n < 91; n++) {
      const cx = (n - 1) % 10 * 128 + 64, cy = Math.floor((n - 1) / 10) * 128 + 64, b = blocco(n), g = x.createRadialGradient(cx - 18, cy - 24, 4, cx, cy, 72);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.28, TINTE[b]);
      g.addColorStop(1, TINTE[b]);
      x.fillStyle = TINTE[b];
      x.fillRect(cx - 64, cy - 64, 128, 128);
      x.globalAlpha = 0.55;
      x.fillStyle = g;
      x.fillRect(cx - 64, cy - 64, 128, 128);
      x.globalAlpha = 1;
      x.strokeStyle = "#fff";
      x.lineWidth = 6;
      x.beginPath();
      x.arc(cx, cy, 57, 0, 7);
      x.stroke();
      x.fillStyle = SCURE.includes(b) ? "#170b38" : "#fff";
      x.font = `800 ${n < 10 ? 92 : 80}px ${FC}`;
      x.fillText(n, cx, cy + (n === 6 || n === 9 ? -1 : 5));
      if (n === 6 || n === 9) x.fillRect(cx - 24, cy + 38, 48, 7);
    }
  });
  atl.generateMipmaps = true;
  const matP = new THREE.MeshStandardMaterial({ map: atl, roughness: 0.32, metalness: 0.05, vertexColors: true, emissiveMap: atl, emissive: "#ffffff", emissiveIntensity: 0.22 });
  const pezzi = [null];
  for (let n = 1; n < 91; n++) {
    const g = new THREE.CylinderGeometry(R, R, 0.3, 32), k = new Float32Array(g.attributes.position.count * 3), ti = new THREE.Color(TINTE[blocco(n)]).multiplyScalar(0.8), p = g.attributes.position, no = g.attributes.normal, uv = g.attributes.uv, c = (n - 1) % 10, r = Math.floor((n - 1) / 10);
    for (let i = 0; i < p.count; i++) {
      const su = Math.abs(no.getY(i)) > 0.9;
      su ? uv.setXY(i, (c + 0.5 + p.getX(i) / R * 0.48) / 10, 1 - (r + 0.5 + p.getZ(i) / R * 0.48) / 10) : uv.setXY(i, 0.5, 0.05);
      k.set(su ? [1, 1, 1] : [ti.r, ti.g, ti.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(k, 3));
    const m = new THREE.Mesh(g, matP);
    m.castShadow = m.receiveShadow = true;
    pezzi.push(m);
    sc.add(m);
  }
  const V = new THREE.Group(), profilo = [[0.02, 0.1], [1.1, 0.1], [1.55, 0.38], [1.86, 0.95], [1.92, 1.45], [1.8, 1.95], [1.66, 2.2]].map((a) => new THREE.Vector2(...a));
  const vetro = new THREE.MeshStandardMaterial({ color: "#d8ecff", roughness: 0.04, metalness: 0.15, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2.4 });
  const coppa = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(profilo).getPoints(28), 56), vetro);
  coppa.renderOrder = 3;
  V.add(coppa);
  {
    const o = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.075, 12, 72), nastro());
    o.rotation.x = Math.PI / 2;
    o.position.y = 2.2;
    const uv = o.geometry.attributes.uv, p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 3.6 + 0.5, p.getY(i) / 3.6 + 0.5);
    V.add(o);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.16, 48), new THREE.MeshStandardMaterial({ color: "#2b1a6b", roughness: 0.25, metalness: 0.4 }));
    b.position.y = 0.08;
    b.castShadow = b.receiveShadow = true;
    V.add(b);
  }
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
        var _a;
        if (m.isMesh) {
          m.geometry.dispose();
          (_a = m.material.map) == null ? void 0 : _a.dispose();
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
      x.fillStyle = "#170b38";
      x.font = `800 96px ${F}`;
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
      const tinta = TINTE[i % 6], oro = new THREE.MeshStandardMaterial({ color: tinta, roughness: 0.3, metalness: 0.15, emissive: tinta, emissiveIntensity: 0.35 }), bordoM = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.2, 36), oro);
      bordoM.rotation.x = Math.PI / 2;
      const viso = new THREE.Mesh(new THREE.CircleGeometry(r * 0.88, 36), new THREE.MeshBasicMaterial({ map: t }));
      viso.position.z = 0.105;
      const retro = viso.clone();
      retro.material = viso.material.clone();
      retro.rotation.y = Math.PI;
      retro.position.z = -0.105;
      const piede = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.4, r * 0.55, 0.16, 24), new THREE.MeshStandardMaterial({ color: "#2b1a6b", roughness: 0.3, metalness: 0.3 }));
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
  const divo = new THREE.Group(), dOro = nastro(), dT = new THREE.MeshBasicMaterial({ color: "#fff" });
  {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.28, 56), dOro);
    c.rotation.x = Math.PI / 2;
    const o = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.13, 12, 56), dOro);
    divo.add(c, o);
    for (const q2 of [1, -1]) {
      const v = new THREE.Mesh(new THREE.CircleGeometry(1.36, 56), dT);
      v.position.z = q2 * 0.15;
      if (q2 < 0) v.rotation.y = Math.PI;
      divo.add(v);
    }
    const P = [], K = [], q = new THREE.Color();
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2, b = (i + 0.5) / 24 * Math.PI * 2, d = (i + 1) / 24 * Math.PI * 2, r = 2.45 + i % 2 * 0.45;
      P.push(Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0, Math.cos(d) * 1.4, Math.sin(d) * 1.4, 0, Math.cos(b) * r, Math.sin(b) * r, 0);
      q.set(TINTE[i % 6]);
      for (let j = 0; j < 3; j++) K.push(q.r, q.g, q.b);
    }
    const gr = new THREE.BufferGeometry();
    gr.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    gr.setAttribute("color", new THREE.Float32BufferAttribute(K, 3));
    const raggi = new THREE.Mesh(gr, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    raggi.position.z = -0.25;
    raggi.name = "raggi";
    divo.add(raggi);
  }
  divo.visible = false;
  sc.add(divo);
  let volo = null;
  const NC = 280, cor = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.34), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC), cd = [], O = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < NC; i++) {
    cor.setColorAt(i, col.set(TINTE[i % 6]));
    cd.push({});
  }
  cor.visible = false;
  cor.frustumCulled = false;
  sc.add(cor);
  const NB = 44, bot = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, 0), new THREE.MeshBasicMaterial({ fog: false }), NB), bd = [];
  for (let i = 0; i < NB; i++) {
    const a = i / NB * 6.283 * 3, r = 2 + i * 7 % 10 / 4;
    bd.push([Math.cos(a) * r, Math.sin(a) * r, i % 5 * 0.2]);
    bot.setColorAt(i, col.set("#fff"));
  }
  bot.visible = false;
  bot.frustumCulled = false;
  sc.add(bot);
  const anello = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false }));
  anello.visible = false;
  sc.add(anello);
  const fascio = tela(4, 128, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(1, "#000000");
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  }), fari = [-7.5, -2.6, 2.6, 7.5].map((x, i) => {
    const g = new THREE.CylinderGeometry(0.06, 1.7, 17, 24, 1, true);
    g.translate(0, -8.5, 0);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: fascio, color: TINTE[i], transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.position.set(x, 16.5, -3.4);
    m.visible = false;
    m.renderOrder = 4;
    sc.add(m);
    return m;
  });
  let scop = null;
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
  let pista = 0, battito = 468.75;
  function fineBallo() {
    pista = 0;
    cielo.color.set("#dfe2ff");
    sole.color.set("#ffffff");
    cielo.intensity = 1.55;
    for (const f2 of fari) f2.visible = false;
    for (const p of pers) {
      p.testa.position.y = p.y;
      p.testa.rotation.set(0, 0, 0);
    }
  }
  let rafId = 0, riposo = 0, media = 20, costo = 3, ultimo = 0, fresco = true, vista = true;
  const sveglia = () => {
    fresco = true;
    if (!rafId && viva) rafId = requestAnimationFrame(passo);
  }, giraLuci = () => {
    if (!rafId && viva) rafId = requestAnimationFrame(passo);
  };
  if (window.IntersectionObserver) new IntersectionObserver((l) => {
    vista = l[l.length - 1].isIntersecting;
    if (vista) sveglia();
  }).observe(cv);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) sveglia();
  });
  function passo(t) {
    var _a, _b, _c;
    rafId = 0;
    if (!viva) return;
    let ancora = false;
    if (!tocco && Math.abs(giro) > 1e-3) {
      giro *= 0.93;
      camera();
      ancora = true;
    }
    if (anim) {
      (_a = anim.t0) != null ? _a : anim.t0 = t;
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
        const D = davanti(), T = inTab(anim.n), G = cam.aspect < 1 ? 3 : 3.3;
        if (s < 1.15) {
          const k = dolce((s - 0.55) / 0.6);
          m.position.lerpVectors(anim.da, D.p, k);
          m.position.y += Math.sin(k * Math.PI) * 1.6;
          m.quaternion.slerpQuaternions(anim.qd, D.q, k);
          m.scale.setScalar(0.9 + (G - 0.9) * k);
        } else if (s < 2.7) {
          if (!anim.scoppio) {
            anim.scoppio = true;
            scop = { t0: t, c: TINTE[blocco(anim.n)], p: D.p.clone(), q: cam.quaternion.clone() };
            for (let i = 0; i < NB; i++) bot.setColorAt(i, col.set(i % 3 ? scop.c : TINTE[i % 6]));
            bot.instanceColor.needsUpdate = true;
            anello.material.color.set(scop.c);
          }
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
      (_b = volo.t0) != null ? _b : volo.t0 = t;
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
    if (scop) {
      const s = (t - scop.t0) / 1e3;
      if (s > 0.95) {
        scop = null;
        bot.visible = anello.visible = false;
      } else {
        ancora = true;
        const e = 1 - (1 - s / 0.95) ** 3, k = cam.position.distanceTo(scop.p) / 13;
        bot.visible = anello.visible = true;
        anello.position.copy(scop.p);
        anello.quaternion.copy(scop.q);
        anello.scale.setScalar(k * (1.4 + e * 3.4));
        anello.material.opacity = 1 - e;
        bd.forEach((b, i) => {
          O.position.set(b[0] * (0.45 + e), b[1] * (0.45 + e) - s * s * 1.2, b[2]).multiplyScalar(k).applyQuaternion(scop.q).add(scop.p);
          O.rotation.set(s * 6 + i, i, 0);
          O.scale.setScalar(k * Math.max(0.01, 1.25 * (1 - e)));
          O.updateMatrix();
          bot.setMatrixAt(i, O.matrix);
        });
        bot.instanceMatrix.needsUpdate = true;
      }
    }
    if (pista) {
      ancora = true;
      const q = Math.max(0, t - pista) / battito, bt = Math.floor(q), fr = q - bt;
      cielo.color.set(TINTE[bt % 6]).lerp(col.set("#ffffff"), 0.45);
      sole.color.set(TINTE[(bt + 3) % 6]).lerp(col.set("#ffffff"), 0.5);
      cielo.intensity = 1.4 + 0.9 * (1 - fr) ** 2;
      fari.forEach((f2, i) => {
        f2.visible = true;
        f2.material.color.set(TINTE[(bt + i) % 6]);
        f2.material.opacity = 0.2 + 0.26 * (1 - fr) ** 2;
        f2.rotation.z = Math.sin(q * Math.PI / 4 + i * 1.3) * 0.5;
        f2.rotation.x = 0.12 + Math.sin(q * Math.PI / 8 + i) * 0.16;
      });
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
    const g = t / (pista ? 1500 : 9e3) % 1;
    if (!calmo) for (const l of luci) l.rotation = g * Math.PI * 2;
    ren.shadowMap.needsUpdate = ancora || !!tocco || fresco;
    fresco = false;
    const t0 = performance.now();
    ren.render(sc, cam);
    costo = costo * 0.9 + (performance.now() - t0) * 0.1;
    if (ancora) {
      ultimo = ultimo && t - ultimo < 400 ? (media = media * 0.92 + (t - ultimo) * 0.08, t) : t;
      sveglia();
    } else {
      ultimo = 0;
      if (!calmo && !riposo && media < 34 && costo < 9 && !document.hidden) riposo = setTimeout(() => {
        riposo = 0;
        if (vista) giraLuci();
      }, 70);
    }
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
      scop = null;
      bot.visible = anello.visible = false;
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
    disco(si, bpm = 128) {
      if (calmo) return;
      battito = 6e4 / bpm;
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
      var _a;
      viva = false;
      (_a = api.alGuasto) == null ? void 0 : _a.call(api);
    }, 6e3);
  });
  cv.addEventListener("webglcontextrestored", () => {
    clearTimeout(persoT);
    misura();
  });
  const ro = new ResizeObserver(misura);
  ro.observe(cv);
  misura();
  disponi();
  sveglia();
  return api;
}
