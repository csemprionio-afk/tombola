const Filo = (() => {
  const SERVIZI = window.FILO_SERVIZI || ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt", "wss://test.mosquitto.org:8081/mqtt"];
  const LETTERE = "ABCDEFGHJKLMNPQRSTUVWXYZ", te = new TextEncoder(), td = new TextDecoder();
  const caso = (n) => {
    const a = crypto.getRandomValues(new Uint8Array(n));
    return [...a].map((x) => LETTERE[x % 24]).join("");
  };
  const codiceNuovo = () => caso(6), pulito = (c) => String(c || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6);
  let linee = [], chiave = null, tema = "", visti = /* @__PURE__ */ new Set(), suMsg = () => {
  }, suStato = () => {
  }, chiuso = true, giro = 0;
  const io = caso(8);
  const lungo = (n) => {
    const o = [];
    do {
      let b = n % 128;
      n = Math.floor(n / 128);
      if (n) b |= 128;
      o.push(b);
    } while (n);
    return o;
  };
  const testo = (s) => {
    const b = te.encode(s);
    return [b.length >> 8, b.length & 255, ...b];
  };
  function pacco(tipo, ...pezzi) {
    const tot = pezzi.reduce((t, p) => t + p.length, 0), capo = [tipo, ...lungo(tot)], o = new Uint8Array(capo.length + tot);
    o.set(capo);
    let i = capo.length;
    for (const p of pezzi) {
      o.set(p, i);
      i += p.length;
    }
    return o;
  }
  function linea(url, g) {
    const L = { ok: false, ws: null, cuore: 0, prova: 0 };
    let buf = new Uint8Array(0), attesa = 1500, sicura = 0;
    const apri2 = () => {
      if (chiuso || g !== giro) return;
      let ws;
      try {
        ws = new WebSocket(url, "mqtt");
      } catch (e) {
        return riprova();
      }
      L.ws = ws;
      ws.binaryType = "arraybuffer";
      buf = new Uint8Array(0);
      sicura = setTimeout(() => {
        if (!L.ok) ws.close();
      }, 9e3);
      ws.onopen = () => ws.send(pacco(16, testo("MQTT"), [4, 2, 0, 40], testo("tmb" + io + Math.floor(Math.random() * 1e6))));
      ws.onmessage = (e) => {
        const n = new Uint8Array(e.data), u = new Uint8Array(buf.length + n.length);
        u.set(buf);
        u.set(n, buf.length);
        buf = u;
        leggi(ws);
      };
      ws.onclose = ws.onerror = () => {
        if (L.ws !== ws) return;
        L.ws = null;
        clearTimeout(sicura);
        clearInterval(L.cuore);
        const era = L.ok;
        L.ok = false;
        if (era) suStato();
        riprova();
      };
    };
    const riprova = () => {
      if (chiuso || g !== giro) return;
      clearTimeout(L.prova);
      L.prova = setTimeout(apri2, attesa);
      attesa = Math.min(attesa * 1.6, 2e4);
    };
    const leggi = (ws) => {
      for (; ; ) {
        if (buf.length < 2) return;
        let n = 0, m = 1, i = 1, b;
        do {
          if (i >= buf.length) return;
          b = buf[i++];
          n += (b & 127) * m;
          m *= 128;
        } while (b & 128 && i < 5);
        if (buf.length < i + n) return;
        const tipo = buf[0] >> 4, corpo = buf.slice(i, i + n), q = buf[0] >> 1 & 3;
        buf = buf.slice(i + n);
        if (tipo === 2) {
          if (corpo[1] !== 0) {
            ws.close();
            return;
          }
          ws.send(pacco(130, [0, 1], testo(tema), [0]));
        } else if (tipo === 9) {
          L.ok = true;
          clearTimeout(sicura);
          attesa = 1500;
          clearInterval(L.cuore);
          L.cuore = setInterval(() => {
            try {
              ws.send(new Uint8Array([192, 0]));
            } catch (e) {
            }
          }, 25e3);
          suStato();
        } else if (tipo === 3) {
          const t = corpo[0] << 8 | corpo[1];
          arriva(corpo.slice(2 + t + (q ? 2 : 0)));
        }
      }
    };
    L.manda = (b) => {
      if (L.ok && L.ws && L.ws.readyState === 1) {
        try {
          L.ws.send(pacco(48, testo(tema), b));
          return true;
        } catch (e) {
        }
      }
      return false;
    };
    L.chiudi = () => {
      clearTimeout(L.prova);
      clearInterval(L.cuore);
      clearTimeout(sicura);
      const w = L.ws;
      L.ws = null;
      L.ok = false;
      try {
        w && w.close();
      } catch (e) {
      }
    };
    apri2();
    return L;
  }
  async function prepara(codice) {
    const base = await crypto.subtle.importKey("raw", te.encode(codice), "PBKDF2", false, ["deriveBits"]);
    const bit = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", salt: te.encode("tombola-3d-stanza"), iterations: 12e4, hash: "SHA-256" }, base, 512));
    chiave = await crypto.subtle.importKey("raw", bit.slice(0, 32), "AES-GCM", false, ["encrypt", "decrypt"]);
    tema = "tombola3d/" + [...bit.slice(32, 48)].map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  async function arriva(b) {
    if (b.length < 29) return;
    const nome = b.slice(0, 12).join();
    if (visti.has(nome)) return;
    visti.add(nome);
    if (visti.size > 600) visti = new Set([...visti].slice(300));
    let m;
    try {
      m = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, chiave, b.slice(12))));
    } catch (e) {
      return;
    }
    if (m && m.da !== io) suMsg(m);
  }
  async function manda(m) {
    if (!chiave || chiuso) return false;
    const iv = crypto.getRandomValues(new Uint8Array(12)), g = giro, c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, chiave, te.encode(JSON.stringify({ ...m, da: io }))));
    if (g !== giro) return false;
    const o = new Uint8Array(12 + c.length);
    o.set(iv);
    o.set(c, 12);
    visti.add(iv.join());
    return linee.map((l) => l.manda(o)).some((x) => x);
  }
  async function apri(codice, msg, stato) {
    chiudi();
    chiuso = false;
    const g = ++giro;
    suMsg = msg;
    suStato = stato;
    await prepara(codice);
    if (g !== giro) return;
    linee = SERVIZI.map((u) => linea(u, g));
  }
  function chiudi() {
    chiuso = true;
    giro++;
    linee.forEach((l) => l.chiudi());
    linee = [];
    chiave = null;
  }
  return { apri, chiudi, manda, codiceNuovo, pulito, caso, io, attivo: () => linee.some((l) => l.ok), possibile: () => !!(window.WebSocket && window.crypto && crypto.subtle) };
})();
