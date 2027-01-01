const Regole = /* @__PURE__ */ (() => {
  const PREMI = [
    { id: "ambo", nome: "Ambo", k: 2, art: "all'ambo" },
    { id: "terno", nome: "Terno", k: 3, art: "al terno" },
    { id: "quaterna", nome: "Quaterna", k: 4, art: "alla quaterna" },
    { id: "cinquina", nome: "Cinquina", k: 5, art: "alla cinquina" },
    { id: "tombola", nome: "Tombola", k: 15, art: "alla tombola" },
    { id: "tombolino", nome: "Tombolino", k: 15, art: "al tombolino" }
  ];
  const premi = (tino) => tino ? PREMI : PREMI.slice(0, 5);
  const QUOTE = { no: [5, 10, 15, 20, 50], si: [5, 10, 15, 20, 35, 15] };
  const tabellone = () => {
    const c = [];
    for (let b = 0; b < 3; b++) for (let m = 0; m < 2; m++)
      c.push({ id: "T" + (c.length + 1), righe: [0, 1, 2].map((r) => [1, 2, 3, 4, 5].map((i) => b * 30 + r * 10 + m * 5 + i)) });
    return { id: "T", nome: "Tabellone", cartelle: c };
  };
  const conta = (riga, usciti) => riga.reduce((s, n) => s + (usciti.has(n) ? 1 : 0), 0);
  function vincite(estratti, giocatori, tino) {
    const P = premi(tino), out = [], usciti = /* @__PURE__ */ new Set(), piene = /* @__PURE__ */ new Set();
    for (let i = 0; i < estratti.length && out.length < P.length; i++) {
      usciti.add(estratti[i]);
      while (out.length < P.length) {
        const p = P[out.length], v = [];
        for (const g of giocatori) for (const c of g.cartelle) {
          const q = c.righe.map((r) => conta(r, usciti));
          if (p.k < 15) q.forEach((x, r) => {
            if (x >= p.k) v.push({ g: g.id, c: c.id, r });
          });
          else if (q[0] + q[1] + q[2] === 15 && !piene.has(c.id)) v.push({ g: g.id, c: c.id, r: null });
        }
        if (!v.length) break;
        if (p.k === 15) v.forEach((x) => piene.add(x.c));
        out.push({ premio: p.id, i, numero: estratti[i], v });
      }
    }
    return out;
  }
  function manca(g, p, usciti, piene) {
    let m = Infinity;
    for (const c of g.cartelle) {
      const q = c.righe.map((r) => conta(r, usciti));
      if (p.k < 15) for (const x of q) m = Math.min(m, p.k - x);
      else if (!piene.has(c.id)) m = Math.min(m, 15 - q[0] - q[1] - q[2]);
    }
    return m;
  }
  function esitoSfida(s, giocatori, estratti) {
    if (s.t === "q") {
      let p = 0, d = 0;
      for (let i = s.i; i < estratti.length; i++) {
        estratti[i] % 2 ? d++ : p++;
        if (p > 1 || d > 1) return { i, v: p > 1 ? s.p : s.d, pari: p, disp: d, n: estratti[i] };
      }
      return { i: -1, v: [], pari: p, disp: d };
    }
    const di = (id) => {
      var _a, _b;
      return new Set(((_b = (_a = giocatori.find((g) => g.id === id)) == null ? void 0 : _a.cartelle) != null ? _b : []).flatMap((c) => c.righe.flat()));
    }, A = di(s.a), B = di(s.b);
    for (let i = s.i; i < estratti.length; i++) {
      const n = estratti[i], x = A.has(n), y = B.has(n);
      if (x !== y) return { i, v: [x ? s.a : s.b], n };
    }
    return { i: -1, v: [] };
  }
  const ENTRO = 55;
  function estratto(usciti, ritardatari) {
    const us = new Set(usciti), tardi = [], altri = [];
    for (let n = 1; n < 91; n++) if (!us.has(n)) (ritardatari.has(n) ? tardi : altri).push(n);
    const posti = ENTRO - usciti.length, l = !altri.length || posti > 0 && tardi.length && caso(posti) < tardi.length ? tardi : posti > 0 && tardi.length ? altri : [...tardi, ...altri];
    return l[caso(l.length)];
  }
  const ritardi = (rimasti) => {
    const u = rimasti.slice(-2);
    return new Set(u.length < 2 ? [] : u[0].filter((n) => u[1].includes(n)));
  };
  function decisivi(giocatori, p, usciti, piene) {
    const m = /* @__PURE__ */ new Map(), metti = (n, id) => {
      if (!m.has(n)) m.set(n, /* @__PURE__ */ new Set());
      m.get(n).add(id);
    };
    for (const g of giocatori) for (const c of g.cartelle) {
      if (p.k === 15) {
        if (piene.has(c.id)) continue;
        const f = c.righe.flat().filter((n) => !usciti.has(n));
        if (f.length === 1) metti(f[0], g.id);
      } else for (const r of c.righe) {
        const f = r.filter((n) => !usciti.has(n));
        if (r.length - f.length === p.k - 1) f.forEach((n) => metti(n, g.id));
      }
    }
    return m;
  }
  function probabilita(giocatori, estratti, p, piene, giri = 1500) {
    const c = calcolo(giocatori, estratti, p, piene, giri);
    c.avanza(giri);
    return c.esito();
  }
  function calcolo(giocatori, estratti, p, piene, giri) {
    const G = giocatori.filter((g) => g.cartelle.length), usciti = new Set(estratti), posto = new Uint8Array(91), resto = [];
    for (let n = 1; n < 91; n++) if (!usciti.has(n)) resto.push(n);
    let h = 2166136261;
    const mesci = (x) => {
      h = Math.imul(h ^ x, 16777619) >>> 0;
    };
    estratti.forEach(mesci);
    mesci(p.k);
    const file = [];
    G.forEach((g, i) => g.cartelle.forEach((c) => {
      if (p.k === 15) {
        if (piene && piene.has(c.id)) return;
        const f = c.righe.flat().filter((n) => !usciti.has(n));
        f.forEach(mesci);
        file.push([i, f.length, f]);
      } else c.righe.forEach((r) => {
        const f = r.filter((n) => !usciti.has(n)), manca2 = p.k - r.length + f.length;
        f.forEach(mesci);
        file.push([i, manca2, f]);
      });
    }));
    const punti = new Float64Array(G.length), o = {};
    if (!file.length || !resto.length) return { avanza: () => true, esito: () => o };
    const caso32 = () => {
      h = h + 1831565813 >>> 0;
      let t = h;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    const R = resto.length, tmp = [];
    let z = 0;
    const avanza = (quanti) => {
      for (const fino = Math.min(giri, z + quanti); z < fino; z++) {
        for (let i = R - 1; i >= 0; i--) {
          const j = Math.floor(caso32() * (i + 1)), x = resto[j];
          resto[j] = resto[i];
          resto[i] = x;
          posto[x] = i + 1;
        }
        let meglio = 99, chi = [];
        for (const [g, k, f] of file) {
          let t = 0;
          if (k <= 0) t = 0;
          else if (k === f.length) {
            for (let i = 0; i < f.length; i++) {
              const x = posto[f[i]];
              if (x > t) {
                t = x;
                if (t > meglio) break;
              }
            }
          } else {
            tmp.length = 0;
            for (let i = 0; i < f.length; i++) tmp.push(posto[f[i]]);
            tmp.sort((a, b) => a - b);
            t = tmp[k - 1];
          }
          if (t < meglio) {
            meglio = t;
            chi = [g];
          } else if (t === meglio && !chi.includes(g)) chi.push(g);
        }
        for (const g of chi) punti[g] += 1 / chi.length;
      }
      return z >= giri;
    };
    return { avanza, esito: () => {
      G.forEach((g, i) => {
        o[g.id] = punti[i] / giri;
      });
      return o;
    } };
  }
  const colonna = (n) => n === 90 ? 8 : Math.floor(n / 10);
  function controlla(righe) {
    const err = [], celle = /* @__PURE__ */ new Set(), avv = [], visti = /* @__PURE__ */ new Map();
    righe.forEach((r, i) => {
      let tot = 0;
      r.forEach((n, j) => {
        const k = i * 5 + j;
        if (n === null) {
          celle.add(k);
          return;
        }
        if (!Number.isInteger(n) || n < 1 || n > 90) {
          celle.add(k);
          err.push("I numeri vanno da 1 a 90.");
          return;
        }
        tot++;
        if (visti.has(n)) {
          celle.add(k);
          celle.add(visti.get(n));
          err.push(`Il ${n} c'è due volte.`);
        }
        visti.set(n, k);
      });
      if (r.some((n) => n === null)) err.push(`Riga ${i + 1}: mancano ${5 - r.filter((n) => n !== null).length} numeri.`.replace("mancano 1 numeri", "manca 1 numero"));
      const col = r.filter((n) => n >= 1 && n <= 90).map(colonna);
      const dop = col.find((c, x) => col.indexOf(c) !== x);
      if (dop !== void 0) avv.push(`Riga ${i + 1}: due numeri nella stessa colonna (${r.filter((n) => n && colonna(n) === dop).join(" e ")}). Ricontrolla.`);
    });
    return { err: [...new Set(err)], celle, avv };
  }
  function disponi(riga) {
    const o = Array(9).fill(null);
    let prima = -1;
    [...riga].sort((a, b) => a - b).forEach((n, i) => {
      const c = Math.max(prima + 1, Math.min(colonna(n), 4 + i));
      o[c] = n;
      prima = c;
    });
    return o;
  }
  const caso = (n) => {
    const a = new Uint32Array(1), lim = Math.floor(2 ** 32 / n) * n;
    do
      crypto.getRandomValues(a);
    while (a[0] >= lim);
    return a[0] % n;
  };
  const mescola = (a) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = caso(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  function cartellaACaso() {
    for (; ; ) {
      const cols = [0, 1, 2].map(() => mescola([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5));
      if (new Set(cols.flat()).size < 9) continue;
      const righe = [[], [], []];
      for (let c = 0; c < 9; c++) {
        const dove = [0, 1, 2].filter((r) => cols[r].includes(c)), da = c ? c * 10 : 1, a = c === 8 ? 90 : c * 10 + 9;
        const num = mescola(Array.from({ length: a - da + 1 }, (_, i) => da + i)).slice(0, dove.length).sort((x, y) => x - y);
        dove.forEach((r, i) => righe[r].push(num[i]));
      }
      return righe;
    }
  }
  function daFoto(j) {
    const l = Array.isArray(j) ? j : Array.isArray(j == null ? void 0 : j.cartelle) ? j.cartelle : [];
    const num = (x) => {
      const n = typeof x === "string" ? parseInt(x, 10) : x;
      return Number.isInteger(n) && n >= 1 && n <= 90 ? n : null;
    };
    return l.slice(0, 24).map((c) => {
      let r = Array.isArray(c) ? c : c == null ? void 0 : c.righe;
      if (!Array.isArray(r)) return null;
      if (r.length === 15 && !r.some(Array.isArray)) r = [r.slice(0, 5), r.slice(5, 10), r.slice(10)];
      const note = [];
      const righe = [0, 1, 2].map((i) => {
        let a = Array.isArray(r[i]) ? r[i] : [];
        if (a.length === 9) a = a.filter((x) => x !== null && x !== 0 && x !== "");
        a = a.map(num);
        if (a.length > 5) note.push(`Riga ${i + 1}: dalla foto ho letto ${a.length} numeri invece di 5.`);
        a = a.slice(0, 5);
        while (a.length < 5) a.push(null);
        return a;
      });
      if (righe.flat().every((x) => x === null)) return null;
      return { nome: typeof (c == null ? void 0 : c.nome) === "string" ? c.nome.trim().slice(0, 30) : "", righe, dubbi: (Array.isArray(c == null ? void 0 : c.dubbi) ? c.dubbi : []).map(num).filter(Boolean), note };
    }).filter(Boolean);
  }
  function montepremi(prezzo, cartelle, tino) {
    const tot = Math.round(prezzo * 100) * cartelle, q = QUOTE[tino ? "si" : "no"].map((x) => Math.floor(tot * x / 100));
    q[4] += tot - q.reduce((a, b) => a + b, 0);
    return { tot, quote: q };
  }
  return { premi, tabellone, vincite, manca, decisivi, probabilita, calcolo, esitoSfida, estratto, ritardi, controlla, disponi, caso, mescola, cartellaACaso, daFoto, montepremi };
})();
if (typeof module !== "undefined") module.exports = Regole;
