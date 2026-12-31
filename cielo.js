const Cielo = /* @__PURE__ */ (() => {
  const COL = ["#ff5468", "#5aa2ff", "#ffc83d", "#2fe0b0", "#b57bff", "#ff8a2a", "#ffffff"], G = 26;
  let cv, x, W = 0, H = 0, k = 1, fondo = null, razzi = [], p = [], scritta = null, raf = 0, prima = 0, prossimo = 0, coda = 0, fermo = false, vede = true, limite = 420, lenti = 0, quadri = 0, passoMin = 30, stelle = [];
  const caso = (a, b) => a + Math.random() * (b - a), scegli = (l) => l[Math.floor(Math.random() * l.length)];
  function misura() {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const s = Math.min(devicePixelRatio || 1, 2, 1150 / w) * (limite < 300 ? 0.7 : 1), nw = Math.round(w * s), nh = Math.round(h * s);
    if (nw === W && nh === H) return;
    const rx = W ? nw / W : 1, ry = H ? nh / H : 1;
    for (const q of [...p, ...razzi]) {
      q.x *= rx;
      q.y *= ry;
    }
    W = cv.width = nw;
    H = cv.height = nh;
    k = H / 100;
    dipingi();
    if (scritta) scritta.punti = null;
    if (fermo) quadro(0);
  }
  function dipingi() {
    fondo = document.createElement("canvas");
    fondo.width = W;
    fondo.height = H;
    const f = fondo.getContext("2d"), g = f.createLinearGradient(0, 0, 0, H * 0.72);
    g.addColorStop(0, "#0a0f33");
    g.addColorStop(0.55, "#2a1a5e");
    g.addColorStop(1, "#7a2c5e");
    f.fillStyle = g;
    f.fillRect(0, 0, W, H);
    let s = 11;
    const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    stelle = [];
    for (let i = 0; i < 110; i++) {
      const q = { x: r() * W, y: r() * H * 0.5, d: (0.22 + r() * 0.4) * k, f: r() * 6 };
      f.globalAlpha = 0.35 + r() * 0.5;
      f.fillStyle = "#fff";
      f.fillRect(q.x, q.y, q.d, q.d);
      if (i % 6 === 0) stelle.push(q);
    }
    f.globalAlpha = 1;
    for (const [base, alt, c] of [[0.55, 0.07, "#2b1748"], [0.6, 0.05, "#180d30"]]) {
      f.fillStyle = c;
      f.beginPath();
      f.moveTo(0, H);
      for (let i = 0; i <= 40; i++) {
        const u = i / 40 * W / H * 3;
        f.lineTo(i / 40 * W, H * (base - alt * (0.5 + 0.5 * Math.sin(u * 1.3 + base * 40)) - alt * 0.3 * Math.sin(u * 3.1)));
      }
      f.lineTo(W, H);
      f.fill();
    }
    for (let i = 0; i < 190; i++) {
      const v = r() ** 1.5, z = (0.45 + v * 0.75) * k;
      f.globalAlpha = 0.35 + r() * 0.5;
      f.fillStyle = r() < 0.8 ? "#ffd98a" : "#ff9a5a";
      f.fillRect(r() * W, H * (0.575 + v * 0.4), z, z * 1.2);
    }
    f.globalAlpha = 1;
  }
  function lancia(px, py, forte) {
    if (razzi.length > 9) return;
    const alto = W < H, dietro = !scritta && Math.random() < 0.75, ty = H * (py != null ? py : dietro && alto ? caso(0.03, 0.13) : caso(0.08, 0.36)), tx = W * (px != null ? px : dietro && !alto ? scegli([caso(0.02, 0.19), caso(0.81, 0.98)]) : caso(0.05, 0.95));
    razzi.push({ x: tx + caso(-6, 6) * k, y: H * 0.62, tx, ty, vy: -Math.sqrt(2 * G * 1.6 * k * (H * 0.62 - ty)), c: scegli(COL), forte });
  }
  function scoppia(r) {
    const tipo = Math.random(), n = Math.min(Math.round((r.forte ? 90 : 60) * limite / 420), limite + 160 - p.length), c2 = Math.random() < 0.4 ? scegli(COL) : r.c, v = caso(20, 30) * (r.forte ? 1.25 : 1) * k;
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + caso(-0.05, 0.05), q = tipo < 0.28 ? 1 : Math.sqrt(Math.random()) * 0.9 + 0.12, salice = tipo > 0.78;
      p.push({ x: r.x, y: r.y, vx: Math.cos(a) * v * q, vy: Math.sin(a) * v * q - 3 * k, c: salice ? "#ffd98a" : i % 2 ? r.c : c2, t: 0, d: caso(1.1, 1.7) * (salice ? 1.5 : 1), g: salice ? 0.5 : 0.3, s: salice ? 0.11 : 0.05 });
    }
  }
  function prepara(q) {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const f = c.getContext("2d"), u = Math.min(H * 0.34, W / 3.35), F = 'Unbounded,"Arial Black",sans-serif';
    f.textAlign = "center";
    f.textBaseline = "middle";
    const gr = f.createLinearGradient(0, H * 0.2, 0, H * 0.62);
    gr.addColorStop(0, "#fff6c8");
    gr.addColorStop(0.5, "#ffd02e");
    gr.addColorStop(1, "#ff8a1f");
    f.fillStyle = gr;
    f.font = `800 ${u * 0.4}px ${F}`;
    f.fillText(q.su, W / 2, H * 0.4 - u * 0.52);
    f.font = `800 ${u * 0.8}px ${F}`;
    f.fillText(q.giu, W / 2, H * 0.4 + u * 0.28);
    q.tela = c;
    const d = f.getImageData(0, 0, W, H).data, tutti = [], salto = Math.max(3, Math.round(u / 26));
    for (let yy = 0; yy < H; yy += salto) for (let xx = 0; xx < W; xx += salto) if (d[(yy * W + xx) * 4 + 3] > 128) tutti.push([xx, yy]);
    const n = Math.min(tutti.length, limite < 300 ? 260 : 520);
    q.punti = [];
    for (let i = 0; i < n; i++) {
      const [a, b] = tutti[Math.floor(i * tutti.length / n)], g = caso(0, 6.283), r = caso(0.2, 0.7) * W;
      q.punti.push({ a, b, x: W / 2 + Math.cos(g) * r, y: H * 0.4 + Math.sin(g) * r, r: caso(0, 0.5), f: caso(0, 6), c: scegli(["#fff", "#ffd02e", "#ffb347"]) });
    }
  }
  const dolce = (t) => 1 - (1 - t) ** 3;
  function disegnaScritta(dt) {
    var _a;
    const q = scritta;
    if (!q) return;
    if (!q.punti) prepara(q);
    q.t += dt;
    const fine = q.durata, via2 = Math.max(0, Math.min(1, (fine - q.t) / 0.7)), pieno = Math.max(0, Math.min(1, (q.t - 1.1) / 0.5)) * via2;
    if (pieno > 0) {
      x.globalCompositeOperation = "source-over";
      x.globalAlpha = pieno;
      x.drawImage(q.tela, 0, 0);
      x.globalCompositeOperation = "lighter";
    }
    const s = Math.max(1.6, 0.55 * k);
    for (const o of q.punti) {
      const u = dolce(Math.max(0, Math.min(1, (q.t - o.r) / 1.1)));
      if (!u) continue;
      x.globalAlpha = via2 * (u < 1 ? 0.95 : 0.25 + 0.55 * Math.max(0, Math.sin(q.t * 3 + o.f)));
      x.fillStyle = o.c;
      x.fillRect(o.x + (o.a - o.x) * u - s / 2, o.y + (o.b - o.y) * u - s / 2, s, s);
    }
    if (q.t >= fine) {
      scritta = null;
      (_a = q.fatto) == null ? void 0 : _a.call(q);
    }
  }
  function quadro(dt) {
    x.globalCompositeOperation = "source-over";
    x.globalAlpha = 1;
    x.drawImage(fondo, 0, 0);
    x.globalCompositeOperation = "lighter";
    x.fillStyle = "#fff";
    for (const q of stelle) {
      x.globalAlpha = 0.3 + 0.3 * Math.sin(prima / 700 + q.f);
      x.fillRect(q.x - q.d * 0.5, q.y - q.d * 0.5, q.d * 2, q.d * 2);
    }
    x.lineCap = "round";
    x.lineWidth = Math.max(1.2, 0.5 * k);
    razzi = razzi.filter((r) => {
      r.y += r.vy * dt;
      r.vy += G * 1.6 * k * dt;
      r.x += (r.tx - r.x) * dt * 1.4;
      if (r.vy >= -2 * k || r.y <= r.ty) {
        scoppia(r);
        return false;
      }
      x.globalAlpha = 0.85;
      x.strokeStyle = "#ffe9b0";
      x.beginPath();
      x.moveTo(r.x, r.y);
      x.lineTo(r.x, r.y + 3.2 * k);
      x.stroke();
      return true;
    });
    p = p.filter((q) => {
      q.t += dt;
      if (q.t >= q.d) return false;
      const fr = Math.exp(-1.5 * dt);
      q.vx *= fr;
      q.vy = q.vy * fr + G * q.g * k * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      const u = q.t / q.d;
      x.globalAlpha = (1 - u) ** 0.8 * (u > 0.6 && Math.random() < 0.3 ? 0.4 : 1);
      x.strokeStyle = q.c;
      x.beginPath();
      x.moveTo(q.x, q.y);
      x.lineTo(q.x - q.vx * q.s - 0.01, q.y - q.vy * q.s);
      x.stroke();
      return true;
    });
    disegnaScritta(dt);
    x.globalAlpha = 1;
  }
  function giro(t) {
    raf = 0;
    if (fermo || !vede || document.hidden) {
      prima = 0;
      return;
    }
    raf = requestAnimationFrame(giro);
    if (!W) {
      misura();
      if (!W) return;
    }
    const ms = prima ? t - prima : 33;
    if (ms < passoMin) return;
    const dt = Math.min(0.06, ms / 1e3);
    prima = t;
    if (ms < 400) {
      quadri++;
      if (ms > 52) lenti++;
      if (quadri >= 60) {
        if (lenti > 30) {
          if (limite > 300) {
            limite = 240;
            W = 0;
            misura();
          } else {
            limite = 130;
            passoMin = 60;
          }
        }
        quadri = lenti = 0;
      }
    }
    if (t > prossimo) {
      lancia(void 0, void 0, coda > 0);
      if (coda > 0) coda--;
      prossimo = t + (coda > 0 ? caso(160, 380) : caso(900, 2100));
    }
    quadro(dt);
  }
  const via = () => {
    if (!raf && !fermo) {
      prima = 0;
      raf = requestAnimationFrame(giro);
    }
  };
  return {
    avvia(el, calmo) {
      cv = el;
      x = cv.getContext("2d");
      if (!x) return false;
      fermo = calmo;
      misura();
      if (window.ResizeObserver) new ResizeObserver(() => {
        misura();
        via();
      }).observe(cv);
      addEventListener("resize", () => {
        misura();
        via();
      });
      if (window.IntersectionObserver) new IntersectionObserver((l) => {
        vede = l[l.length - 1].isIntersecting;
        if (vede) via();
      }).observe(cv);
      document.addEventListener("visibilitychange", via);
      via();
      return true;
    },
    raffica(n = 8) {
      if (fermo || !x) return;
      coda = Math.min(40, coda + n);
      prossimo = 0;
      via();
    },
    scrivi(su, giu, secondi, fatto) {
      if (fermo || !x) return fatto == null ? void 0 : fatto();
      scritta = { su, giu, durata: secondi, t: 0, punti: null, fatto };
      via();
    },
    zitto() {
      if (scritta) scritta.durata = Math.min(scritta.durata, scritta.t + 0.5);
    },
    // Dal 1° dicembre vale l'anno che arriva, fino all'Epifania quello appena iniziato; poi niente auguri.
    anno(d = /* @__PURE__ */ new Date()) {
      return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getMonth() === 0 && d.getDate() <= 6 ? d.getFullYear() : 0;
    },
    stato: () => ({ W, H, p: p.length, razzi: razzi.length, limite, passoMin, scritta: !!scritta, gira: !!raf })
  };
})();
