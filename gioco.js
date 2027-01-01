var _a;
{
  let sano2 = function(x) {
    var _a2, _b;
    const s = vuoto();
    if (!x || typeof x !== "object") return s;
    if (Array.isArray(x.estratti)) s.estratti = [...new Set(x.estratti)].filter((n) => Number.isInteger(n) && n > 0 && n < 91);
    if (Array.isArray(x.gioc)) s.gioc = x.gioc.filter((g) => g && Array.isArray(g.cartelle)).map((g) => {
      var _a3;
      return { id: String(g.id), nome: String(g.nome), foto: FOTO_OK.test((_a3 = g.foto) != null ? _a3 : "") ? g.foto : "", cartelle: g.cartelle.filter((c) => Array.isArray(c.righe) && c.righe.length === 3 && !Regole.controlla(c.righe).err.length).map((c) => ({ id: String(c.id), righe: c.righe })) };
    });
    for (const g of s.gioc) g.nome = g.nome.replace(/\bSamia\b/gi, "Samya");
    const uno = /* @__PURE__ */ new Map();
    s.gioc = s.gioc.filter((g) => {
      const k = g.nome.toLowerCase(), p = uno.get(k);
      if (!p || !/samya/.test(k)) {
        uno.set(k, g);
        return true;
      }
      p.cartelle.push(...g.cartelle);
      p.foto || (p.foto = g.foto);
      return false;
    });
    for (const k in s.opz) if (typeof ((_a2 = x.opz) == null ? void 0 : _a2[k]) === typeof s.opz[k]) s.opz[k] = x.opz[k];
    const ids = (l) => Array.isArray(l) ? l.map(String) : [];
    if (Array.isArray(x.sfide)) s.sfide = x.sfide.filter((f) => f && Number.isInteger(f.i) && f.i >= 0 && f.i <= s.estratti.length).slice(0, 8).map((f) => f.t === "q" ? { t: "q", i: f.i, p: ids(f.p), d: ids(f.d) } : { t: "d", i: f.i, a: String(f.a), b: String(f.b) });
    if (Array.isArray(x.albo)) s.albo = x.albo.filter((a) => a && a.t > Date.now() - 16 * 36e5 && Array.isArray(a.p)).slice(-40).map((a) => ({ t: +a.t, ...Array.isArray(a.f) ? { f: a.f.filter((n) => Number.isInteger(n) && n > 0 && n < 91) } : {}, p: a.p.filter((q) => Array.isArray(q) && Array.isArray(q[1])).map((q) => [String(q[0]), q[1].map(String)]) }));
    s.seq = Number.isInteger(x.seq) ? x.seq : 9999;
    if (x.rima && x.rima.n === s.estratti.at(-1) && Array.isArray(x.rima.voce) && !x.rima.voce.some((k) => String(k).startsWith("r_"))) s.rima = { n: x.rima.n, g: String(x.rima.g), testo: String(x.rima.testo), voce: x.rima.voce };
    if (s.opz.tono !== "donna") s.opz.tono = "uomo";
    if (!["tanto", "poco", "numeri"].includes(s.opz.parla)) s.opz.parla = "tanto";
    s.bozza = Array.isArray((_b = x.bozza) == null ? void 0 : _b.schede) ? x.bozza : null;
    return s;
  }, toast2 = function(t) {
    var _a2;
    ((_a2 = document.querySelector("dialog[open]")) != null ? _a2 : document.body).append($("toast"));
    $("toast").textContent = t;
    $("toast").hidden = false;
    clearTimeout(toT);
    toT = setTimeout(() => $("toast").hidden = true, 3800);
  }, pesca2 = function(l) {
    let q = l.filter((x2) => !usate.has(x2[1]));
    if (!q.length) {
      l.forEach((x2) => usate.delete(x2[1]));
      q = l;
    }
    const x = scegli(q);
    usate.add(x[1]);
    try {
      localStorage.setItem(DETTE, JSON.stringify([...usate]));
    } catch {
    }
    return x;
  }, creaRima2 = function(n) {
    if (!tanto() || !S.opz.rime || !F.gen.length) return null;
    const ce = S.gioc.filter((g2) => g2.cartelle.some((c) => c.righe.flat().includes(n)));
    if (!ce.length) return null;
    const min = Math.min(...ce.map((g2) => {
      var _a2;
      return (_a2 = detti[g2.id]) != null ? _a2 : 0;
    })), g = scegli(ce.filter((g2) => {
      var _a2;
      return ((_a2 = detti[g2.id]) != null ? _a2 : 0) === min;
    }));
    detti[g.id] = min + 1;
    const mia = rimaNome(g);
    if (mia) return { n, g: g.id, testo: mia[0], voce: [mia[1]] };
    const [t, k] = pesca2(lecite(F.gen, "g_"));
    return { n, g: g.id, testo: `${g.nome}! ${t}`, voce: [k] };
  }, voceVincita2 = function(p, ids) {
    const chi = ids.map((id) => S.gioc.find((g) => g.id === id)), noti = chi.map((g) => nomeNoto(g.nome));
    if (chi.length === 1 && noti[0]) return [`w_${p}_${noti[0]}`];
    const l = noti.filter(Boolean);
    if (chi.length === 1 || !l.length) return ["s_" + p];
    return ["s_" + p, "v_insieme", ...l.flatMap((k, i) => i && i === l.length - 1 && l.length === chi.length ? ["v_e", "a_" + k] : ["a_" + k]), "v_dividono"];
  }, sfotto2 = function() {
    var _a2;
    if (!S.opz.sfotti) return [];
    const p = Regole.premi(S.opz.tino)[vinte.length];
    if (!p) return [];
    const us = new Set(S.estratti), piene = new Set(vinte.filter((w) => w.v[0].r === null).flatMap((w) => w.v.map((x) => x.c))), l = Regole.mescola(S.gioc.filter((g) => g.cartelle.length)).map((g) => [g, Regole.manca(g, p, us, piene)]).sort((x, y) => x[1] - y[1]);
    if (l.length < 2) return [];
    const b = (_a2 = l.find(([g]) => nomeNoto(g.nome))) == null ? void 0 : _a2[0];
    if (!b) return [];
    const dietro = l.filter(([g]) => g !== b).slice(-3), a = scegli(dietro)[0], f = sfida(a, b);
    if (!f) return [];
    return [() => primoPiano2(a.id, f.testo, 0, b), ...f.voce, viaPrimoPiano2];
  }, fattoDopo2 = function(w, p) {
    if (p.k > 5) return [];
    const us = new Set(S.estratti), suoi = new Set(w.v.map((x) => x.g));
    return S.gioc.filter((g) => !suoi.has(g.id) && livello(g, us) >= p.k);
  }, tardi2 = function() {
    const us = new Set(S.estratti), prima = new Set(S.estratti.slice(0, -1)), P = Regole.premi(S.opz.tino), ult = S.estratti.length - 1;
    const l = S.gioc.map((g) => [g, livello(g, us), livello(g, prima)]).filter(([g, a, b]) => {
      const i = P.findIndex((p) => p.k === a), w = vinte[i];
      return a > b && a > 1 && i >= 0 && w && w.i < ult && !w.v.some((x) => x.g === g.id) && !vinte.some((q2) => q2.i === ult && q2.v.some((x) => x.g === g.id));
    });
    if (!l.length) return [];
    const mx = Math.max(...l.map((x) => x[1])), q = l.filter((x) => x[1] === mx).map((x) => x[0]), pr = P.find((p) => p.k === mx).nome.toLowerCase(), noti = q.map((g) => nomeNoto(g.nome)).filter(Boolean).slice(0, 4), nomi = elenco(q.map((g) => g.nome));
    return [() => primoPiano2(q[0].id, `Anche ${nomi}: ${pr}! In ritardo, ma con stile!`, 0, q[1]), ...noti.map((k, i) => i === noti.length - 1 ? "l_" + k : "a_" + k), viaPrimoPiano2];
  }, primoPiano2 = function(id, testo, n = 0, altro = null) {
    const g = S.gioc.find((g2) => g2.id === id);
    if (!g) return;
    scena == null ? void 0 : scena.primo(id);
    if (n) $("fumetto").style.cssText = coloreN(n);
    $("fumetto").innerHTML = (n ? `<b>${n}</b>` : "") + (altro ? `<div class="sfida">${ava(g)}<b>${altro && n === 0 && testo.startsWith("Anche ") ? "e" : "contro"}</b>${ava(altro)}</div>` : scena ? "" : ava(g)) + `<p>${testo.split(" ").map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(" ")}</p>`;
    $("fumetto").hidden = false;
  }, viaPrimoPiano2 = function() {
    $("fumetto").hidden = true;
    scena == null ? void 0 : scena.torna();
  }, disegnaGiocatori2 = function() {
    const aperti = new Set([...document.querySelectorAll("#gioc details[open]:not([data-v])")].map((d) => d.dataset.g));
    $("vuoto").hidden = S.gioc.length > 0;
    const chiN = Object.values(F.nomi).map((x) => x.n);
    $("bTutti").hidden = !chiN.length;
    $("bTutti").textContent = `Aggiungi ${chiN.slice(0, -1).join(", ")} e ${chiN.at(-1)}`;
    $("gioc").innerHTML = inGioco().map((g) => `<article data-g="${esc(g.id)}" style="--foglio:${foglioDi(g.id)}"><div class="testaG"><label class="avaB">${ava(g)}<input type="file" accept="image/*" data-a="viso" aria-label="Foto di ${esc(g.nome)}"></label><div><h3>${esc(g.nome)}</h3><span class="stato"></span></div></div>
<div class="cartelle">${g.cartelle.map((c, i) => `<div class="cartella" data-c="${esc(c.id)}"><div class="gr">${celle(c)}</div><div class="piede"><span>Cartella ${i + 1}</span><button data-a="mod" aria-label="Correggi cartella ${i + 1} di ${esc(g.nome)}">Correggi</button></div></div>`).join("") || "<p>Ancora senza cartelle: aggiungile qui sotto.</p>"}</div>
${g.id === "T" ? "" : `<details data-g="${esc(g.id)}"${aperti.has(g.id) || !g.cartelle.length ? " open" : ""}${g.cartelle.length ? "" : " data-v"}><summary>Aggiungi o togli</summary><div class="azioni"><button data-a="scatta" class="oro">Scatta le cartelle</button><label class="foto">Foto già fatta<input type="file" accept="image/*" multiple data-a="foto" aria-label="Foto delle cartelle di ${esc(g.nome)}"></label><button data-a="mano">Scrivi i numeri</button><button data-a="caso">Cartella a caso</button><button data-a="via">Togli ${esc(g.nome)}</button></div>${F.idx && !nomeNoto(g.nome) ? "<p>Questo nome non è ancora registrato: la voce dice la rima senza nome.</p>" : ""}</details>`}</article>`).join("");
    scena == null ? void 0 : scena.giocatori(inGioco().map((g) => ({ id: g.id, foto: g.foto || "", lettera: iniziali(g.nome), colore: foglioDi(g.id) })));
    if (ruolo !== "tel") Audio3.prepara(S.gioc.map((g) => nomeNoto(g.nome)).filter(Boolean));
    aggiorna2();
  }, aggiorna2 = function(ultimoNuovo = false) {
    var _a2, _b;
    const usciti = new Set(S.estratti), ult = S.estratti.at(-1), P = Regole.premi(S.opz.tino);
    vinte = Regole.vincite(S.estratti, inGioco(), S.opz.tino);
    const piene = new Set(vinte.filter((w) => w.v[0].r === null).flatMap((w) => w.v.map((x) => x.c)));
    const prossimo = P[vinte.length];
    document.querySelectorAll("#gioc i[data-n]").forEach((e) => {
      const n = +e.dataset.n;
      e.classList.toggle("si", usciti.has(n));
      e.classList.toggle("ora", ultimoNuovo && n === ult);
    });
    for (const g of inGioco()) {
      const el = document.querySelector(`#gioc article[data-g="${CSS.escape(g.id)}"] .stato`);
      if (!el) continue;
      const suoi = vinte.filter((w) => w.v.some((x) => x.g === g.id)).map((w) => P.find((p) => p.id === w.premio).nome);
      let t = suoi.length ? "Vinto: " + suoi.join(", ") : "";
      if (prossimo && g.cartelle.length && !finita()) {
        const m = Regole.manca(g, prossimo, usciti, piene);
        if (m < Infinity) t += (t ? ". " : "") + (m === 1 ? `Manca 1 numero ${prossimo.art}!` : `Mancano ${m} ${prossimo.art}`);
      }
      el.textContent = t;
    }
    for (const f of [() => disegnaCorsa2(prossimo, usciti, piene, ultimoNuovo, ult), disegnaNumeri2, disegnaSfida2]) try {
      f();
    } catch (e) {
      console.error(e);
    }
    const M = montepremi();
    $("listaPremi").innerHTML = P.map((p, i) => {
      const w = vinte[i];
      return `<div class="${w ? "preso" : i === vinte.length && !finita() ? "corso" : ""}" style="${tinta([3, 1, 4, 5, 0, 2][i])}"><b>${p.nome}</b><span>${w ? esc(elenco(nomiDi(w))) + ` con ${con(w.numero)}` : i === vinte.length ? "In gioco adesso" : "Da vincere"}</span>${M ? `<span>${euro(M.quote[i])}${w && nomiDi(w).length > 1 ? ", " + euro(Math.floor(M.quote[i] / nomiDi(w).length)) + " a testa" : ""}</span>` : ""}${w && fattoDopo2(w, p).length ? `<small>Dopo: ${esc(elenco(fattoDopo2(w, p).map((g) => g.nome)))}</small>` : ""}</div>`;
    }).join("");
    document.querySelectorAll("#griglia i").forEach((e, i) => {
      e.className = usciti.has(i + 1) ? i + 1 === ult ? "si ult" : "si" : "";
    });
    $("quanti").textContent = S.estratti.length ? `Usciti ${S.estratti.length} su 90` : "Numeri usciti";
    $("ordine").innerHTML = S.estratti.length ? "Dal più recente: " + [...S.estratti].reverse().map((n, i) => i ? n : `<b>${n}</b>`).join(", ") : "Nessuno, per ora. Premi Estrai per cominciare.";
    if (ult) $("chiamata").style.cssText = coloreN(ult);
    $("cNum").textContent = ult != null ? ult : "";
    $("cNum").classList.remove("nuovo");
    if (ultimoNuovo) {
      void $("cNum").offsetWidth;
      $("cNum").classList.add("nuovo");
    }
    const r = ((_a2 = S.rima) == null ? void 0 : _a2.n) === ult && S.rima, chi = r && S.gioc.find((g) => g.id === r.g);
    if (chi) $("cTxt").innerHTML = ava(chi) + `<span>${esc(r.testo)}</span>`;
    else $("cTxt").textContent = ult ? ((_b = F.sopra) == null ? void 0 : _b[ult - 1]) ? F.sopra[ult - 1] : `Numero ${S.estratti.length} di 90` : "Tutto pronto: si comincia?";
    $("cTxt").classList.toggle("rima", !!chi);
    chip();
    bottoni2();
    if (ruolo === "tv") {
      if (ultimoNuovo) {
        const l = S.gioc.filter((g) => g.cartelle.some((c) => c.righe.flat().includes(ult)));
        Rete.vetrina(l.length ? scegli(l).id : void 0);
      } else Rete.vetrina();
    }
  }, conto2 = function(premio, estratti) {
    const p = Regole.premi(true).find((x) => x.id === premio), piene = premio === "tombolino" ? pieneOra() : null, k = JSON.stringify([premio, estratti, S.gioc.map((g) => [g.id, g.cartelle.map((c) => c.righe)])]);
    if (!serbo.has(k)) {
      if (serbo.size > 12) serbo.delete(serbo.keys().next().value);
      serbo.set(k, { c: Regole.calcolo(S.gioc, estratti, p, piene, GIRI), o: null });
    }
    return serbo.get(k);
  }, quote2 = function(premio, estratti = S.estratti) {
    if (!estratti.length && allaPari()) {
      const G = conCartelle();
      return Object.fromEntries(G.map((g) => [g.id, 1 / G.length]));
    }
    const x = conto2(premio, estratti);
    if (!x.o) {
      x.c.avanza(GIRI);
      x.o = x.c.esito();
    }
    return x.o;
  }, stelle2 = function() {
    var _a2;
    const m = /* @__PURE__ */ new Map();
    for (const f of S.sfide) for (const id of esito(f).v) m.set(id, ((_a2 = m.get(id)) != null ? _a2 : 0) + 1);
    return m;
  }, nuovaSfida2 = function() {
    const G = conCartelle(), n = S.estratti.length, u = S.sfide.at(-1);
    if (!S.opz.sfide || !tanto() || G.length < 2 || finita() || S.sfide.length > 4 || vinte.some((w) => w.premio === "tombola")) return null;
    const e = u && esito(u);
    if (e && e.i < 0 || n < (e ? e.i + 8 : 5)) return null;
    const us = new Set(S.estratti), T = Regole.premi(false)[4];
    if (G.some((g) => Regole.manca(g, T, us, /* @__PURE__ */ new Set()) < 2)) return null;
    if (S.sfide.length % 2 && G.length > 3) {
      const m = Regole.mescola(G.map((g) => g.id)), h = Math.ceil(m.length / 2);
      return { t: "q", i: n, p: m.slice(0, h), d: m.slice(h) };
    }
    const fatte = (id) => S.sfide.filter((f) => f.a === id || f.b === id).length, o = Regole.mescola([...G]).sort((a, b) => fatte(a.id) - fatte(b.id));
    return { t: "d", i: n, a: o[0].id, b: o[1].id };
  }, apreSfida2 = function(f) {
    if (f.t === "q") return [nuvola("Sfida a squadre! Pari contro dispari: la prima squadra che arriva a due numeri vince la stella!", "barza"), "x_q", viaPrimoPiano2];
    return [() => primoPiano2(f.a, `Sfida lampo! ${nomeDi(f.a)} contro ${nomeDi(f.b)}: il primo che segna un numero vince la stella!`, 0, S.gioc.find((g) => g.id === f.b)), "x_s", ...vociNomi(f.a, f.b), "x_d", viaPrimoPiano2];
  }, chiudeSfida2 = function(f, e) {
    const festa = () => Cielo.raffica(5);
    if (f.t === "q") return [festa, nuvola(e.pari > e.disp ? `Vincono i pari! Una stella a ${elenco(e.v.map(nomeDi))}!` : `Vincono i dispari! Una stella a ${elenco(e.v.map(nomeDi))}!`, "barza"), e.pari > e.disp ? "x_p" : "x_n", viaPrimoPiano2];
    const k = nomeNoto(nomeDi(e.v[0]));
    return [festa, () => primoPiano2(e.v[0], `La stella va a ${nomeDi(e.v[0])}, con ${con(e.n)}!`), ...k ? ["a_" + k] : [], scegli(["x_v0", "x_v1"]), viaPrimoPiano2];
  }, disegnaSfida2 = function() {
    const el = $("sfida"), f = S.sfide.at(-1), e = f && esito(f), n = S.estratti.length, via = !f || finita() || e.i >= 0 && n - e.i > 3;
    if (via) {
      el.hidden = true;
      sfidaVista = "";
      return;
    }
    const G = (id) => S.gioc.find((g) => g.id === id), vinta = e.i >= 0, faccia = (id) => G(id) ? `<span class="${vinta && e.v.includes(id) ? "vinta" : vinta ? "persa" : ""}">${ava(G(id))}</span>` : "";
    const h = f.t === "q" ? `<h3>${vinta ? e.pari > e.disp ? "Vincono i pari!" : "Vincono i dispari!" : "Pari contro dispari"}</h3><div class="sq"><div><b>Pari ${e.pari}</b><p>${f.p.map(faccia).join("")}</p></div><div><b>Dispari ${e.disp}</b><p>${f.d.map(faccia).join("")}</p></div></div><small>${vinta ? "Una stella a tutta la squadra" : "Vince chi arriva a due"}</small>` : `<h3>${vinta ? `Stella a ${esc(nomeDi(e.v[0]))}!` : "Sfida lampo"}</h3><div class="du">${faccia(f.a)}<b>contro</b>${faccia(f.b)}</div><small>${vinta ? `Con ${con(e.n)}` : `${esc(nomeDi(f.a))} o ${esc(nomeDi(f.b))}: chi segna per primo?`}</small>`;
    if (h !== sfidaVista) {
      sfidaVista = h;
      el.innerHTML = h;
      el.classList.toggle("fatta", vinta);
    }
    el.hidden = false;
  }, prossimoColpo2 = function(p, usciti, piene) {
    const d = Regole.decisivi(inGioco(), p, usciti, piene), n = [...d.keys()].sort((a, b) => a - b), x = n.length / (90 - usciti.size), nome = p.nome.toLowerCase();
    return { n, x, testo: !n.length ? "" : n.length < 4 ? `Con ${oppure(n.map(con))} è ${nome}!` : `${n.length} numeri su ${90 - usciti.size} fanno ${nome}!` };
  }, disegnaCorsa2 = function(p, usciti, piene, nuovo, ult) {
    var _a2;
    const G = p && !finita() ? inGioco().filter((g) => g.cartelle.length) : [];
    $("gara").hidden = !G.length;
    if (!G.length) {
      $("garaL").innerHTML = "";
      righeC.clear();
      return;
    }
    const st = S.opz.stat && G.length > 1, Q = st ? quote2(p.id) : {}, T = st && p.k < 15 ? quote2("tombola") : null, tv = ruolo === "tv", SS = stelle2(), inizio = !S.estratti.length, pari = allaPari();
    if (st && (passo.chi !== p.id || passo.n !== S.estratti.length)) passo = { chi: p.id, n: S.estratti.length, prima: passo.chi === p.id && passo.n === S.estratti.length - 1 ? passo.ora : null, ora: Q };
    $("garaT").textContent = `Corsa ${p.art}`;
    const c = st ? prossimoColpo2(p, usciti, piene) : null;
    $("garaS").textContent = st && inizio ? pari ? `Si parte alla pari: ${pc(1 / G.length)} per tutti.` : `Per partire alla pari servono ${Math.max(...G.map((g) => g.cartelle.length))} cartelle a testa.` : (c == null ? void 0 : c.n.length) ? `${c.testo} ${pc(c.x)[0] === "m" ? "Meno di 1%" : pc(c.x)} al prossimo numero.` : st ? "Chi ha più probabilità di vincere." : "";
    if (T && !inizio) {
      const f = [...G].sort((a, b) => T[b.id] - T[a.id])[0];
      $("garaS").textContent += ` In testa per la tombola: ${f.nome}, ${pc(T[f.id])}.`;
    }
    let l = G.map((g) => {
      var _a3;
      return { g, m: Regole.manca(g, p, usciti, piene), q: (_a3 = Q[g.id]) != null ? _a3 : 0 };
    }).filter((x) => x.m < 99).sort((a, b) => b.q - a.q || a.m - b.m);
    const tutti = l.length;
    if (tv) l = l.slice(0, 18);
    const ul = $("garaL"), dove = new Map([...righeC].map(([id, e]) => [id, e.getBoundingClientRect()])), suoi = nuovo ? new Set(S.gioc.filter((g) => g.cartelle.some((c2) => c2.righe.flat().includes(ult))).map((g) => g.id)) : null, mx = Math.max(...l.map((x) => x.q), 0.01);
    ul.className = (l.length > 12 ? "due tre" : l.length > 10 ? "due sei" : l.length > 4 ? "due" : "") + (st ? "" : " senza");
    for (const [id, e] of righeC) if (!l.some((x) => x.g.id === id)) {
      e.remove();
      righeC.delete(id);
    }
    for (const { g, m, q } of l) {
      let e = righeC.get(g.id);
      if (!e || !e.isConnected) {
        e = document.createElement("li");
        e.innerHTML = '<span class="av"></span><div class="cor"><p><b></b><small></small></p><i><u></u></i></div><strong></strong>';
        righeC.set(g.id, e);
      }
      const a = ava(g);
      if (e._a !== a) {
        e._a = a;
        e.querySelector(".av").innerHTML = a;
      }
      e.style.setProperty("--foglio", foglioDi(g.id));
      e.querySelector("b").innerHTML = esc(g.nome) + (SS.get(g.id) ? ` <q aria-label="stelle">★${SS.get(g.id)}</q>` : "");
      e.querySelector("small").textContent = m === 1 ? "manca 1" : "mancano " + m;
      const prima = (_a2 = passo.prima) == null ? void 0 : _a2[g.id], v = prima === void 0 ? 0 : q - prima, su = v >= 0.02 ? "su" : v <= -0.02 ? "giu" : "";
      e.querySelector("u").style.width = Math.max(2, q / mx * 100) + "%";
      e.querySelector("strong").innerHTML = st ? `${esc(pcC(q))}${su ? `<em class="${su}" aria-label="${su === "su" ? "in salita" : "in discesa"}"></em>` : ""}` : "";
      e.className = (m === 1 ? "quasi" : "") + ((suoi == null ? void 0 : suoi.has(g.id)) ? " salta" : "");
      ul.append(e);
    }
    if (nuovo && !calmo) for (const [id, e] of righeC) {
      const a = dove.get(id);
      if (!a || !e.animate) continue;
      const b = e.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
      if (dx || dy) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.3,1.2,.4,1)" });
    }
  }, storia2 = function() {
    const k = JSON.stringify([S.estratti, S.gioc.map((g) => [g.id, g.cartelle.map((c) => c.righe)])]);
    if (film.k === k) return film.p;
    const w = vinte.find((x) => x.premio === "tombola"), fine = w ? w.i : S.estratti.length, E = [...S.estratti], G = S.gioc.map((g) => ({ id: g.id, cartelle: g.cartelle })), T = Regole.premi(false)[4];
    film = { k, p: (async () => {
      let ora = performance.now();
      const o = [];
      if (allaPari()) o.push([0, quote2("tombola", [])]);
      for (let i = Math.min(5, fine); i <= fine; i++) {
        o.push([i, Regole.probabilita(G, E.slice(0, i), T, null, 400)]);
        if (performance.now() - ora > 10) {
          await attendi(0);
          ora = performance.now();
        }
      }
      return o;
    })() };
    return film.p;
  }, rimonta2 = function(st, w) {
    const id = w.v[0].g, n = S.gioc.filter((g) => g.cartelle.length).length, l = st.filter((x) => x[0] >= 25 && x[0] < w.i);
    if (n < 3 || !l.length || new Set(w.v.map((x) => x.g)).size > 1) return null;
    const m = l.reduce((a, b) => {
      var _a2, _b;
      return ((_a2 = b[1][id]) != null ? _a2 : 1) < ((_b = a[1][id]) != null ? _b : 1) ? b : a;
    });
    return m[1][id] <= 0.5 / n ? { n: m[0], q: m[1][id] } : null;
  }, classifica2 = function() {
    var _a2;
    const m = /* @__PURE__ */ new Map();
    for (const a of [...S.albo.map((a2) => a2.p), albino()]) for (const [q, chi] of a) for (const x of chi) {
      const y = (_a2 = m.get(x)) != null ? _a2 : [0, 0];
      y[q === "stella" ? 1 : 0]++;
      m.set(x, y);
    }
    return [...m].sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1]);
  }, disegnaNumeri2 = function() {
    const el = $("numeri"), w = vinte.find((x) => x.premio === "tombola");
    if (!finita() || !w || !S.opz.stat || S.gioc.filter((g) => g.cartelle.length).length < 2) {
      el.hidden = true;
      disegnato = "";
      return;
    }
    const k = JSON.stringify([S.estratti, S.gioc.map((g) => [g.nome, g.cartelle.length]), S.albo.length]);
    if (disegnato === k && !el.hidden) return;
    disegnato = k;
    storia2().then((st) => {
      var _a2;
      if (disegnato !== k || !finita()) return;
      const G = S.gioc.filter((g) => g.cartelle.length), ids = [...new Set(w.v.map((x) => x.g))], us = new Set(S.estratti.slice(0, w.i + 1)), T = Regole.premi(false)[4];
      let capo = "", giri = 0;
      const testa = {};
      for (const [i, q] of st) {
        const o = G.map((g) => g.id).sort((a, b) => q[b] - q[a]);
        if (!capo) capo = o[0];
        else if (o[0] !== capo && q[o[0]] - q[capo] > 0.03) {
          capo = o[0];
          giri++;
        }
        testa[capo] = ((_a2 = testa[capo]) != null ? _a2 : 0) + 1;
      }
      const primo = Object.entries(testa).sort((a, b) => b[1] - a[1])[0], nomeG = (id) => {
        var _a3, _b;
        return (_b = (_a3 = G.find((g) => g.id === id)) == null ? void 0 : _a3.nome) != null ? _b : "";
      }, r = rimonta2(st, w), resto = G.filter((g) => !ids.includes(g.id)).map((g) => [g, Regole.manca(g, T, us, /* @__PURE__ */ new Set())]).sort((a, b) => a[1] - b[1]), vicini = resto.filter((x) => {
        var _a3;
        return x[1] === ((_a3 = resto[0]) == null ? void 0 : _a3[1]);
      }).map((x) => x[0].nome);
      const fatti = [[`${w.i + 1}`, "numeri usciti per la tombola"], [`${giri}`, giri === 1 ? "cambio in testa" : "cambi in testa"], primo && [nomeG(primo[0]), `in testa più a lungo, per ${primo[1]} ${primo[1] === 1 ? "numero" : "numeri"}`], r ? [pc(r.q), `la probabilità di ${nomeG(ids[0])} dopo ${r.n} numeri: che rimonta!`] : null, vicini.length ? [elenco(vicini.slice(0, 4)), resto[0][1] === 1 ? vicini.length > 1 ? "a un solo numero dalla tombola" : "a un solo numero dalla tombola" : `ancora ${resto[0][1]} numeri alla tombola`] : null].filter(Boolean);
      const ss = [...stelle2()].sort((a, b) => b[1] - a[1]);
      if (ss.length) {
        const top = ss.filter((x) => x[1] === ss[0][1]).map((x) => nomeG(x[0]));
        if (top.length < 5) fatti.push([elenco(top), ss[0][1] === 1 ? "una stella nelle sfide lampo" : `${ss[0][1]} stelle nelle sfide lampo`]);
      }
      const L = 600, H = 210, x0 = st[0][0], x1 = Math.max(x0 + 1, w.i + 1), mx = Math.min(1, Math.max(0.3, ...st.flatMap(([, q]) => Object.values(q)))), X = (i) => 40 + (i - x0) / (x1 - x0) * (L - 50), Y = (q) => H - 26 - q / mx * (H - 40);
      const linea = (g) => {
        const P = st.map(([i, q]) => {
          var _a3;
          return [i, (_a3 = q[g.id]) != null ? _a3 : 0];
        });
        P.push([w.i + 1, ids.includes(g.id) ? Math.min(mx, 1 / ids.length) : 0]);
        return `<path d="M${P.map(([i, q]) => X(i).toFixed(1) + " " + Y(q).toFixed(1)).join("L")}" fill="none" stroke="${foglioDi(g.id)}" stroke-width="${ids.includes(g.id) ? 6 : 2.5}" stroke-linejoin="round" stroke-linecap="round" opacity="${ids.includes(g.id) ? 1 : 0.8}"/>`;
      };
      const assi = [0, 0.5, 1].map((f) => f * mx).map((q) => `<line x1="40" x2="${L - 8}" y1="${Y(q)}" y2="${Y(q)}" stroke="#fff" opacity=".16"/><text x="34" y="${Y(q) + 5}" text-anchor="end">${Math.round(q * 100)}%</text>`).join("") + `<text x="40" y="${H - 4}">${x0} numeri</text><text x="${L - 8}" y="${H - 4}" text-anchor="end">${w.i + 1} numeri</text>`;
      const cl = classifica2(), quante = S.albo.length + 1;
      el.innerHTML = `<h2>La partita in numeri</h2><div class="fatti">${fatti.map(([a, b]) => `<p><b>${esc(a)}</b><span>${esc(b)}</span></p>`).join("")}</div><h3>Chi era favorito per la tombola</h3><svg viewBox="0 0 ${L} ${H}" role="img" aria-label="Andamento delle probabilità di fare tombola. Ha vinto ${esc(elenco(ids.map(nomeG)))}.">${assi}${[...G].sort((a, b) => ids.includes(a.id) - ids.includes(b.id)).map(linea).join("")}</svg><p class="leg">${G.map((g) => `<span class="${ids.includes(g.id) ? "vinc" : ""}" style="--foglio:${foglioDi(g.id)}">${esc(g.nome)}</span>`).join("")}</p>${quante > 1 ? `<h3>Classifica della serata, dopo ${quante} partite</h3><ol class="ser">${cl.slice(0, 12).map(([n, x]) => `<li><b>${esc(n)}</b> ${x[0]} ${x[0] === 1 ? "premio" : "premi"}${x[1] ? `, ${x[1]} ${x[1] === 1 ? "stella" : "stelle"}` : ""}</li>`).join("")}</ol>` : ""}`;
      el.hidden = false;
    });
  }, teso2 = function() {
    const p = Regole.premi(S.opz.tino)[vinte.length];
    if (!S.opz.stat || !p || p.k < 5) return null;
    const c = prossimoColpo2(p, new Set(S.estratti), pieneOra());
    if (!c.n.length || p.k === 5 && c.x < 0.15) return null;
    const k = `teso_${p.id}_${c.x >= 0.2 ? 2 : 1}`;
    let voce = null;
    if (p.k === 15 && tanto() && F.tensione && !avvisi.has(k)) {
      avvisi.add(k);
      voce = pesca2(F.tensione.t.map((t, j) => [t, "t_t" + j]))[1];
    }
    return { testo: c.testo, voce };
  }, scossa2 = function() {
    const G = S.gioc.filter((g) => g.cartelle.length), n = S.estratti.length;
    if (!S.opz.stat || !F.tensione || G.length < 3 || n < 25 || finita() || vinte.some((w) => w.premio === "tombola")) return [];
    const q = quote2("tombola"), o = G.sort((a2, b2) => q[b2.id] - q[a2.id]), [a, b] = o;
    if (!capoT || !q[capoT]) {
      capoT = a.id;
      return [];
    }
    const cambio = a.id !== capoT && q[a.id] - q[capoT] > 0.04;
    if (cambio) capoT = a.id;
    if (n - ultimaScossa < 8) return [];
    if (cambio && sorpassi < 3) {
      sorpassi++;
      ultimaScossa = n;
      return [() => primoPiano2(a.id, `Sorpasso! ${a.nome} adesso ha il ${pc(q[a.id])} per la tombola!`), pesca2(F.tensione.s.map((t, j) => [t, "t_s" + j]))[1], viaPrimoPiano2];
    }
    if (vinte.length === 4 && !avvisi.has("testa") && q[b.id] > 0.2 && q[a.id] - q[b.id] < 0.04) {
      avvisi.add("testa");
      ultimaScossa = n;
      return [() => primoPiano2(a.id, `${a.nome} ${pc(q[a.id])}, ${b.nome} ${pc(q[b.id])}: testa a testa!`, 0, b), pesca2(F.tensione.p.map((t, j) => [t, "t_p" + j]))[1], viaPrimoPiano2];
    }
    return [];
  }, bottoni2 = function() {
    const f = finita();
    $("estrai").textContent = f ? "Nuova partita" : "Estrai";
    if (presenta) $("estrai").textContent = "Salta";
    $("estrai").disabled = occupato && !presenta;
    $("auto").textContent = autoOn ? "Pausa" : "Auto";
    $("auto").setAttribute("aria-pressed", autoOn);
    $("auto").disabled = f;
    $("ripeti").disabled = !S.estratti.length || occupato;
    $("annulla").disabled = !S.estratti.length || occupato || autoOn;
    $("nuovaP").disabled = !S.estratti.length || occupato;
    $("bVoce").textContent = S.opz.voce ? "Voce sì" : "Voce no";
    $("bVoce").setAttribute("aria-pressed", S.opz.voce);
    if (ruolo) Rete.bottoni();
  }, cambiato2 = function() {
    const prima = JSON.stringify(vinte.map((w) => [w.premio, w.v]));
    salva();
    disegnaGiocatori2();
    if (S.estratti.length && prima !== JSON.stringify(vinte.map((w) => [w.premio, w.v]))) toast2("Vincite ricalcolate con le cartelle di adesso.");
  }, commento2 = function(n) {
    var _a2, _b;
    if (!tanto()) return [];
    daRidere++;
    const t = tardi2(), q = quasi2();
    if (t.length || q.length) {
      zitto = 0;
      return q.length ? q : tardiDetti < 2 && Regole.caso(2) ? (tardiDetti++, t) : [t[0], () => attendi(1700), viaPrimoPiano2];
    }
    const sc = scossa2();
    if (sc.length) {
      zitto = 0;
      ultimoTipo = "scossa";
      return sc;
    }
    if (n === 67) {
      zitto = 0;
      return [];
    }
    if (Regole.caso(100) >= [30, 60, 100][Math.min(zitto, 2)]) {
      zitto++;
      return [];
    }
    zitto = 0;
    const ce = S.gioc.some((g) => g.cartelle.some((c) => c.righe.flat().includes(n))), l = [];
    if ((_a2 = F.sopra) == null ? void 0 : _a2[n - 1]) l.push(["sopra", 5]);
    if (ce && S.opz.rime) l.push(["nome", 4]);
    if (!ce && S.opz.rime && S.gioc.length && F.vuoti.length) l.push(["vuoto", 3]);
    if (S.opz.sfotti && S.estratti.length > 6) l.push(["sfotto", 2]);
    if (S.opz.ride && ((_b = F.ride) == null ? void 0 : _b.length) && daRidere > 9) l.push(["ride", 3]);
    for (const [tipo] of mischiaPesi(l.filter((x) => x[0] !== ultimoTipo))) {
      let r = [];
      if (tipo === "nome") {
        S.rima = creaRima2(n);
        if (S.rima) {
          salva();
          aggiorna2(true);
          r = [() => primoPiano2(S.rima.g, S.rima.testo, S.rima.n), ...S.rima.voce, viaPrimoPiano2];
        }
      } else if (tipo === "sopra") r = [nuvola(F.sopra[n - 1], "", `<b>${n}</b>`), "q_" + n, viaPrimoPiano2];
      else if (tipo === "vuoto") {
        const [x, k] = pesca2(lecite(F.vuoti, "z_"));
        r = [nuvola(x, "barza"), k, viaPrimoPiano2];
      } else if (tipo === "sfotto") r = sfotto2();
      else {
        const [x, k] = pesca2(F.ride.map((t2, j) => [t2, "j_" + j]));
        daRidere = 0;
        r = [nuvola(x, "barza", '<b class="ah">Ah ah!</b>'), k, () => attendi(250), viaPrimoPiano2];
      }
      if (r.length) {
        ultimoTipo = tipo;
        return r;
      }
    }
    return [];
  }, quasi2 = function() {
    var _a2;
    const p = Regole.premi(S.opz.tino)[vinte.length];
    if (!p || p.k < 5) return [];
    const us = new Set(S.estratti), piene = new Set(vinte.filter((w) => w.v[0].r === null).flatMap((w) => w.v.map((x) => x.c)));
    for (const g of S.gioc) {
      const k = nomeNoto(g.nome), id = p.id + g.id;
      if (k && !avvisi.has(id) && Regole.manca(g, p, us, piene) === 1) {
        avvisi.add(id);
        const [t, c] = pesca2(((_a2 = F.manca) != null ? _a2 : []).map((t2, j) => [t2, `m_${k}_${j}`]));
        return [() => primoPiano2(g.id, t.replace("{N}", g.nome)), c, viaPrimoPiano2];
      }
    }
    return [];
  }, ferma2 = function() {
    if (ruolo === "tel") return;
    autoOn = false;
    clearTimeout(autoT);
    tieniAcceso(false);
    bottoni2();
  }, apri2 = function(d) {
    if (!d.open) d.showModal();
    d.scrollTop = 0;
  }, chiedi2 = function(tit, txt, ok) {
    $("sTit").textContent = tit;
    $("sTxt").textContent = txt;
    $("sOk").textContent = ok;
    let si = false;
    apri2($("dSi"));
    $("sOk").onclick = () => {
      si = true;
      $("dSi").close();
    };
    $("sNo").onclick = () => $("dSi").close();
    return new Promise((r) => $("dSi").addEventListener("close", () => r(si), { once: true }));
  }, chiediNuova2 = function() {
    if (occupato) return;
    ferma2();
    const n = S.estratti.length;
    $("nTxt").textContent = finita() || !n ? "Giocate con le stesse cartelle o le cambiate?" : `La partita è a metà: i ${n} numeri usciti si azzerano.`;
    $("nNo").textContent = finita() ? "Chiudi" : "No, continua questa";
    apri2($("dNuova"));
  }, ricomincia2 = function(nuove) {
    if (ruolo === "tel") return Rete.cmd(nuove ? "nuove" : "rivincita");
    ferma2();
    Audio3.zitto();
    if (vinte.length) S.albo = [...S.albo, { t: Date.now(), p: albino(), ...vinte.some((w) => w.premio === "tombola") ? { f: Array.from({ length: 90 }, (_, i) => i + 1).filter((n) => !S.estratti.includes(n)) } : {} }].slice(-40);
    S.sfide = [];
    capoT = null;
    sorpassi = 0;
    ultimaScossa = -99;
    S.estratti = [];
    S.rima = null;
    detti = {};
    avvisi.clear();
    tardiDetti = 0;
    daRidere = zitto = 0;
    ultimoTipo = "";
    viaPrimoPiano2();
    presentati = false;
    if (nuove) for (const g of S.gioc) g.cartelle = [];
    salva();
    disegnaGiocatori2();
    scena == null ? void 0 : scena.sistema([]);
    if (nuove) {
      toast2("Giocatori pronti: fotografa le cartelle nuove di ognuno.");
      $("partecipanti").scrollIntoView({ behavior: calmo ? "auto" : "smooth" });
    } else {
      toast2("Si rigioca: stessi giocatori, stesse cartelle.");
      scrollTo({ top: 0, behavior: calmo ? "auto" : "smooth" });
      if (S.opz.pres && S.gioc.some((g) => g.cartelle.length)) {
        occupato = true;
        presentazione("v_rivincita").catch((e) => console.warn(e)).finally(() => {
          occupato = false;
          bottoni2();
          if (autoOn) estrai();
        });
      } else if (tanto()) Audio3.parla("v_rivincita");
    }
  }, prossimoNome2 = function() {
    for (let i = 1; ; i++) if (!trova("Giocatore " + i)) return "Giocatore " + i;
  }, mettiCartella2 = function(nome, righe) {
    nome = nome.trim().replace(/\s+/g, " ") || prossimoNome2();
    let g = trova(nome);
    if (!g) {
      g = { id: nuovoId(), nome, foto: "", cartelle: [] };
      S.gioc.push(g);
    }
    if (righe) g.cartelle.push({ id: nuovoId(), righe: righe.map((r) => [...r].sort((a, b) => a - b)) });
    return g;
  }, mostraViso2 = function(f) {
    viso = f;
    $("visoP").innerHTML = f ? `<img src="${f}" alt="">` : "Foto";
  }, dai2 = function(g) {
    if (viso && g) g.foto = viso;
    mostraViso2("");
    $("nome").value = "";
  }, aCaso2 = function(nome, nuovo) {
    const g = mettiCartella2(nome, Regole.cartellaACaso());
    if (nuovo) dai2(g);
    cambiato2();
    toast2(`Cartella a caso per ${g.nome}.`);
  }, apriEditor2 = function(schede, { foto = [], sub = "", modifica = null, modulo = false, nome = "" } = {}) {
    var _a2;
    S.bozza = { schede, modifica, sub, modulo, nome: nome || ((_a2 = schede[0]) == null ? void 0 : _a2.nome) || "" };
    $("edDi").hidden = !!modifica;
    $("edNome").value = S.bozza.nome;
    urlFoto.forEach((u) => URL.revokeObjectURL(u));
    urlFoto = foto.map((f) => URL.createObjectURL(f));
    $("foto").innerHTML = urlFoto.map((u, i) => `<img src="${u}" alt="Foto ${i + 1} delle cartelle">`).join("");
    $("foto").hidden = !foto.length;
    $("edTit").textContent = modifica ? "Correggi la cartella" : "Controlla i numeri";
    $("edSub").textContent = sub;
    $("edPiu").hidden = !!modifica;
    $("edOk").textContent = modifica ? "Salva" : "Metti in gioco";
    disegnaEditor2();
    disegnaChi2();
    apri2($("dEd"));
  }, disegnaEditor2 = function() {
    const B = S.bozza;
    $("edLista").innerHTML = B.schede.map((c, i) => `<div class="ed" data-i="${i}">${B.modifica ? "" : `<h3>Cartella ${i + 1}${B.schede.length > 1 ? " di " + B.schede.length : ""}</h3>`}${ritagli.has(c) ? `<img class="rit" src="${ritagli.get(c)}" alt="Cartella ${i + 1} ritagliata dalla foto">` : ""}
${c.righe.map((r, y) => `<div class="riga">${r.map((n, x) => `<input data-k="${y * 5 + x}" inputmode="numeric" maxlength="2" aria-label="Riga ${y + 1}, numero ${x + 1}" value="${n != null ? n : ""}">`).join("")}</div>`).join("")}<p></p><button data-togli class="nudo">Togli questa cartella</button></div>`).join("");
    B.schede.forEach((_, i) => valuta2(i));
  }, valuta2 = function(i, severo = false) {
    var _a2, _b;
    const c = S.bozza.schede[i], el = $("edLista").children[i], R = Regole.controlla(c.righe), usato = c.righe.flat().some((n) => n !== null);
    el.querySelectorAll("[data-k]").forEach((e) => {
      var _a3;
      const k = +e.dataset.k, n = c.righe[Math.floor(k / 5)][k % 5];
      e.classList.toggle("err", R.celle.has(k) && (n !== null || severo || c.letta));
      e.classList.toggle("dub", !!((_a3 = c.dubbi) == null ? void 0 : _a3.includes(n)) && !R.celle.has(k));
    });
    const t = [...usato || severo ? R.err : [], ...R.avv, ...(_a2 = c.note) != null ? _a2 : []];
    if (!t.length && ((_b = c.dubbi) == null ? void 0 : _b.length)) t.push("Controlla quelli in giallo: nella foto si leggono male.");
    el.querySelector("p").textContent = t.length ? t.join(" ") : R.err.length ? "Scrivi i 5 numeri di ogni riga." : "Cartella completa.";
    return !R.err.length;
  }, disegnaChi2 = function() {
    const B = S.bozza, no = !B || B.modifica;
    $("edChi").hidden = no;
    if (no) return;
    const v = $("edNome").value.trim().toLowerCase(), l = [...S.gioc.map((g) => g.nome), ...Object.values(F.nomi).map((x) => x.n).filter((n) => !S.gioc.some((g) => nomeNoto(g.nome) === nomeNoto(n)))];
    $("edChi").innerHTML = l.map((n) => `<button type="button" aria-pressed="${n.toLowerCase() === v}">${esc(n)}</button>`).join("");
  }, raddrizza2 = function(s, q, L = 720) {
    const lato = (a2, b2) => Math.hypot(q[a2][0] - q[b2][0], q[a2][1] - q[b2][1]), H = Math.round(Math.min(L * 0.75, L * (lato(0, 3) + lato(1, 2)) / (lato(0, 1) + lato(3, 2)))), o = document.createElement("canvas");
    o.width = L;
    o.height = H;
    const x = o.getContext("2d"), D = x.createImageData(L, H), [p0, p1, p2, p3] = q;
    const dx1 = p1[0] - p2[0], dx2 = p3[0] - p2[0], sx = p0[0] - p1[0] + p2[0] - p3[0], dy1 = p1[1] - p2[1], dy2 = p3[1] - p2[1], sy = p0[1] - p1[1] + p2[1] - p3[1], z = dx1 * dy2 - dx2 * dy1 || 1e-9, g = (sx * dy2 - dx2 * sy) / z, k = (dx1 * sy - sx * dy1) / z, a = p1[0] - p0[0] + g * p1[0], b = p3[0] - p0[0] + k * p3[0], d = p1[1] - p0[1] + g * p1[1], e = p3[1] - p0[1] + k * p3[1];
    for (let y = 0; y < H; y++) for (let i = 0; i < L; i++) {
      const u = (i + 0.5) / L, v = (y + 0.5) / H, w = g * u + k * v + 1, X = Math.max(0, Math.min(s.width - 1, Math.round((a * u + b * v + p0[0]) / w))), Y = Math.max(0, Math.min(s.height - 1, Math.round((d * u + e * v + p0[1]) / w))), j = (Y * s.width + X) * 4, t = (y * L + i) * 4;
      D.data[t] = s.data[j];
      D.data[t + 1] = s.data[j + 1];
      D.data[t + 2] = s.data[j + 2];
      D.data[t + 3] = 255;
    }
    x.putImageData(D, 0, 0);
    return o.toDataURL("image/jpeg", 0.85);
  }, inserisci2 = function(schede, nome) {
    const gia = new Set(S.gioc.flatMap((g2) => g2.cartelle.map((c) => chiaveC(c.righe)))), nuove = [];
    let g = null, doppie = 0;
    const cera = !!trova(nome);
    for (const s of schede) {
      const k = chiaveC(s.righe);
      if (gia.has(k)) {
        doppie++;
        continue;
      }
      gia.add(k);
      g = mettiCartella2(g ? g.nome : nome, s.righe);
      nuove.push(k);
    }
    return { g, nuove, doppie, cera };
  }, avvia2 = function() {
    var _a2, _b, _c, _d;
    let x;
    try {
      x = JSON.parse(localStorage.getItem(CHIAVE));
    } catch {
    }
    S = sano2(x);
    $("griglia").innerHTML = Array.from({ length: 90 }, (_, i) => `<i style="${coloreN(i + 1)}">${i + 1}</i>`).join("");
    const b = S.bozza;
    S.bozza = null;
    disegnaGiocatori2();
    if (((_a2 = b == null ? void 0 : b.schede) == null ? void 0 : _a2.length) && b.schede.every((s) => Array.isArray(s.righe))) apriEditor2(b.schede, { sub: (_b = b.sub) != null ? _b : "", modifica: (_c = b.modifica) != null ? _c : null, nome: (_d = b.nome) != null ? _d : "" });
    scena == null ? void 0 : scena.sistema(S.estratti);
    Rete.avvia();
    Auguri.avvia();
  };
  var sano = sano2, toast = toast2, pesca = pesca2, creaRima = creaRima2, voceVincita = voceVincita2, sfotto = sfotto2, fattoDopo = fattoDopo2, tardi = tardi2, primoPiano = primoPiano2, viaPrimoPiano = viaPrimoPiano2, disegnaGiocatori = disegnaGiocatori2, aggiorna = aggiorna2, conto = conto2, quote = quote2, stelle = stelle2, nuovaSfida = nuovaSfida2, apreSfida = apreSfida2, chiudeSfida = chiudeSfida2, disegnaSfida = disegnaSfida2, prossimoColpo = prossimoColpo2, disegnaCorsa = disegnaCorsa2, storia = storia2, rimonta = rimonta2, classifica = classifica2, disegnaNumeri = disegnaNumeri2, teso = teso2, scossa = scossa2, bottoni = bottoni2, cambiato = cambiato2, commento = commento2, quasi = quasi2, ferma = ferma2, apri = apri2, chiedi = chiedi2, chiediNuova = chiediNuova2, ricomincia = ricomincia2, prossimoNome = prossimoNome2, mettiCartella = mettiCartella2, mostraViso = mostraViso2, dai = dai2, aCaso = aCaso2, apriEditor = apriEditor2, disegnaEditor = disegnaEditor2, valuta = valuta2, disegnaChi = disegnaChi2, raddrizza = raddrizza2, inserisci = inserisci2, avvia = avvia2;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const euro = (c) => (c / 100).toLocaleString("it-IT", { style: "currency", currency: "EUR" });
  const attendi = (ms) => new Promise((r) => setTimeout(r, ms));
  const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const FOGLI = ["#ffb3c0", "#a9cdff", "#ffe08a", "#9ee8cf", "#d5b5ff", "#ffc896", "#a6ecf2", "#e9e4fb", "#f5a3ff", "#c4ec74", "#ff9a85", "#7fd0ff"];
  const TINTE = ["#ff5468", "#3d8bff", "#ffc83d", "#23c79a", "#a45cff", "#ff8a2a"], blocco = (n) => Math.floor((n - 1) / 30) * 2 + ((n - 1) % 10 > 4 ? 1 : 0), tinta = (i) => `--t:${TINTE[i]};--i:${i === 0 || i === 1 || i === 4 ? "#fff" : "#170b38"}`, coloreN = (n) => tinta(blocco(n));
  const FOTO_OK = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
  const CHIAVE = "tombola-3d-v1";
  const vuoto = () => ({ gioc: [], estratti: [], opz: { sec: 7, voce: true, tono: "uomo", parla: "tanto", rime: true, sfotti: true, ride: true, pres: true, musica: true, suoni: true, tino: false, prezzo: 0, stat: true, sfide: true }, sfide: [], albo: [], seq: 1, bozza: null, rima: null });
  const tanto = () => S.opz.parla === "tanto";
  let S = vuoto(), vinte = [], occupato = false, autoOn = false, autoT = 0, scena = null;
  let ruolo = "";
  const salva = () => {
    if (ruolo === "tel") {
      Rete.spingi();
      return;
    }
    try {
      localStorage.setItem(ruolo === "tv" ? CHIAVE + "-tv" : CHIAVE, JSON.stringify(S));
    } catch {
    }
    if (ruolo === "tv") Rete.avvisa();
  };
  const nuovoId = () => "x" + S.seq++ + Math.floor(Math.random() * 1e8).toString(36);
  const inGioco = () => S.gioc;
  const finita = () => vinte.length === Regole.premi(S.opz.tino).length || S.estratti.length === 90;
  let F = { smorfia: [], nomi: {}, gen: [], vuoti: [] };
  let tavoloVisto = true;
  const chip = () => {
    $("chip").textContent = $("cNum").textContent;
    $("chip").style.cssText = $("chiamata").style.cssText;
    $("chip").hidden = tavoloVisto || !$("cNum").textContent;
  };
  try {
    const vista = new IntersectionObserver((e) => {
      tavoloVisto = e.at(-1).isIntersecting;
      chip();
    }, { threshold: 0.45 });
    vista.observe($("scena"));
  } catch {
  }
  let toT = 0;
  document.querySelectorAll("dialog").forEach((d) => d.addEventListener("close", () => document.body.append($("toast"))));
  const Audio3 = (() => {
    let ctx = null, turno = 0, ora = null;
    const pacchi = /* @__PURE__ */ new Map(), cache = /* @__PURE__ */ new Map();
    const pronto = fetch("frasi.json", { cache: "no-cache" }).then((r) => r.json()).then((j) => {
      var _a2, _b;
      F = { ...F, ...j };
      for (const o of $("oTono").options) if (!Object.keys((_b = (_a2 = F.idx) == null ? void 0 : _a2[o.value]) != null ? _b : {}).length) o.disabled = true;
    });
    pronto.then(() => avvisa == null ? void 0 : avvisa()).catch(() => {
    });
    let avvisa = null;
    function sblocca() {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      try {
        ctx != null ? ctx : ctx = new A();
        if (ctx.state !== "running") ctx.resume().catch(() => {
        });
      } catch {
      }
    }
    const pacco = (f) => {
      if (!pacchi.has(f)) {
        const p = fetch(f).then((r) => {
          if (!r.ok) throw 0;
          return r.arrayBuffer();
        });
        p.catch(() => pacchi.delete(f));
        pacchi.set(f, p);
      }
      return pacchi.get(f);
    };
    const dove = (k) => {
      var _a2, _b, _c, _d;
      return (_d = ((_b = (_a2 = F.idx) == null ? void 0 : _a2[S.opz.tono]) == null ? void 0 : _b.n1) ? F.idx[S.opz.tono] : (_c = F.idx) == null ? void 0 : _c.uomo) == null ? void 0 : _d[k];
    };
    const clip = async (k) => {
      const id = S.opz.tono + k;
      if (cache.has(id)) return cache.get(id);
      const [f, o, l] = dove(k), byte = await pacco(F.file[f]), b = await new Promise((si, no) => {
        var _a2;
        const p = ctx.decodeAudioData(byte.slice(o, o + l), si, no);
        (_a2 = p == null ? void 0 : p.catch) == null ? void 0 : _a2.call(p, no);
      });
      if (cache.size > 160) cache.clear();
      cache.set(id, b);
      return b;
    };
    const prepara2 = (nomi) => pronto.then(() => {
      for (const k of ["n1", ...nomi.map((n) => "a_" + n)]) {
        const d = dove(k);
        if (d) pacco(F.file[d[0]]).catch(() => {
        });
      }
    }).catch(() => {
    });
    const zitto2 = () => {
      turno++;
      try {
        ora == null ? void 0 : ora.stop();
      } catch {
      }
      ora = null;
      abbassa(false);
    };
    async function parla(...pezzi) {
      if (ruolo === "tel" && !$("dOpz").open) return;
      zitto2();
      const t = turno;
      if (!S.opz.voce) return;
      await Promise.race([pronto.catch(() => {
      }), attendi(2500)]);
      if (ctx && ctx.state !== "running") await Promise.race([ctx.resume().catch(() => {
      }), attendi(700)]);
      for (const k of pezzi) {
        if (t !== turno) return;
        if (typeof k === "function") {
          k();
          continue;
        }
        if (!ctx || ctx.state !== "running" || !dove(k)) {
          if (!/^[nasvtx]/.test(k)) await attendi(k === "v_six" || k[0] === "j" ? 3e3 : 1800);
          continue;
        }
        let b;
        try {
          b = await Promise.race([clip(k), attendi(4e3).then(() => {
            throw 0;
          })]);
        } catch {
          if (!/^[nasvtx]/.test(k)) await attendi(1800);
          continue;
        }
        if (t !== turno) return;
        await new Promise((r) => {
          const s = ctx.createBufferSource();
          s.buffer = b;
          s.connect(ctx.destination);
          s.onended = r;
          ora = s;
          abbassa(true);
          s.start();
          setTimeout(r, b.duration * 1e3 + 400);
        });
        if (t === turno) abbassa(false);
      }
    }
    function nota(f, t, d, vol = 0.16) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(1e-3, t + d);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + d);
    }
    const puo = () => S.opz.suoni && ctx && ctx.state === "running";
    function scuoti() {
      if (ruolo === "tel") return;
      if (!puo()) return;
      const T = ctx.currentTime;
      const n = ctx.createBuffer(1, ctx.sampleRate * 0.03, ctx.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
      for (let i = 0; i < 22; i++) {
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        s.buffer = n;
        f.type = "bandpass";
        f.frequency.value = 900 + Math.random() * 1800;
        f.Q.value = 5;
        g.gain.value = 0.25 + Math.random() * 0.4;
        s.connect(f).connect(g).connect(ctx.destination);
        s.start(T + i * 0.034 + Math.random() * 0.02);
      }
    }
    function cuore() {
      if (ruolo === "tel" || !puo()) return;
      const T = ctx.currentTime + 0.05;
      for (let i = 0; i < 4; i++) for (const [d, v] of [[0, 0.75], [0.2, 0.5]]) {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = T + i * 0.72 + d;
        o.type = "triangle";
        o.frequency.setValueAtTime(120, t);
        o.frequency.exponentialRampToValueAtTime(48, t + 0.16);
        g.gain.setValueAtTime(1e-4, t);
        g.gain.exponentialRampToValueAtTime(v * (parlando ? 0.4 : 1), t + 0.015);
        g.gain.exponentialRampToValueAtTime(1e-4, t + 0.24);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.26);
      }
    }
    function festa(liv, qui) {
      if (ruolo === "tel" && !qui) return;
      if (qui ? (ctx == null ? void 0 : ctx.state) !== "running" : !puo()) return;
      const T = ctx.currentTime, s = [523, 659, 784, 1047, 784, 1047, 1319, 1568];
      for (let i = 0; i < 3 + Math.min(liv, 5); i++) nota(s[i], T + i * 0.12, 0.5);
    }
    const BRANI = [{ da: 0, lungo: 29.53846, bpm: 130 }, { da: 29.78846, lungo: 30.72, bpm: 125 }, { da: 60.75846, lungo: 31.47542, bpm: 122 }];
    let disco = null, brano = null, vuoleMusica = 0;
    async function musica(quale = 0, vol = 0.6) {
      if (ruolo === "tel") return;
      const t = ++vuoleMusica, B = BRANI[quale];
      fermaMusica(0.1, false);
      if (!S.opz.musica || !S.opz.suoni && vol < 0.5 || !ctx) return;
      if (ctx.state !== "running") await Promise.race([ctx.resume().catch(() => {
      }), attendi(700)]);
      if (t !== vuoleMusica || ctx.state !== "running") return;
      try {
        brano != null ? brano : brano = await new Promise(async (si, no) => {
          var _a2;
          try {
            const p = ctx.decodeAudioData(await (await fetch("dance2.mp3")).arrayBuffer(), si, no);
            (_a2 = p == null ? void 0 : p.catch) == null ? void 0 : _a2.call(p, no);
          } catch (e) {
            no(e);
          }
        });
        if (t !== vuoleMusica) return;
        const s = ctx.createBufferSource(), v = ctx.createGain();
        s.buffer = brano;
        s.loop = true;
        s.loopStart = B.da + 0.06;
        s.loopEnd = Math.min(B.da + 0.06 + B.lungo, brano.duration);
        v.gain.value = 1e-4;
        s.connect(v).connect(ctx.destination);
        s.start(0, B.da + (B.da ? 0.06 : 0));
        v.gain.setTargetAtTime(parlando ? vol * 0.3 : vol, ctx.currentTime, 0.08);
        disco = { s, v, vol };
      } catch {
        brano = null;
      }
    }
    function fermaMusica(coda = 0.5, annulla = true) {
      if (annulla) vuoleMusica++;
      if (!disco) return;
      const { s, v } = disco;
      disco = null;
      try {
        v.gain.cancelScheduledValues(ctx.currentTime);
        v.gain.setTargetAtTime(1e-4, ctx.currentTime, coda / 3);
        s.stop(ctx.currentTime + coda + 0.1);
      } catch {
      }
    }
    let parlando = false;
    const abbassa = (si) => {
      parlando = si;
      if (disco) disco.v.gain.setTargetAtTime(si ? disco.vol * 0.3 : disco.vol, ctx.currentTime, 0.12);
    };
    return { sblocca, parla, prepara: prepara2, bpm: (i) => BRANI[i].bpm, ha: (k) => !!dove(k), acceso: () => (ctx == null ? void 0 : ctx.state) === "running", zitto: zitto2, scuoti, cuore, festa, musica, fermaMusica, dormi: () => {
      var _a2;
      try {
        (_a2 = ctx == null ? void 0 : ctx.suspend) == null ? void 0 : _a2.call(ctx).catch(() => {
        });
      } catch {
      }
    }, alPronto: (f) => {
      avvisa = f;
      if (F.idx) f();
    } };
  })();
  const chiaveNome = (s) => s.normalize("NFD").toLowerCase().replace(/[^a-z]/g, "");
  const nomeNoto = (nome) => {
    for (const p of nome.split(/[\s'.,-]+/).map(chiaveNome)) for (const k in F.nomi) if (p && (p === k || F.nomi[k].v.includes(p))) return k;
    return null;
  };
  const scegli = (a) => a[Regole.caso(a.length)];
  const minus = (s) => s[0].toLowerCase() + s.slice(1);
  let detti = {}, avvisi = /* @__PURE__ */ new Set();
  const DETTE = "tombola-dette-2";
  let usate = /* @__PURE__ */ new Set();
  try {
    usate = new Set((_a = JSON.parse(localStorage.getItem(DETTE))) != null ? _a : []);
  } catch {
  }
  const lecite = (l, pre) => l.map((t, j) => [t, `${pre}${j}`]);
  const rimaNome = (g) => {
    const k = nomeNoto(g.nome);
    if (!k) return null;
    const [t, c] = pesca2(lecite(F.nomi[k].r, `b_${k}_`));
    return [t.replace("{N}", g.nome), c];
  };
  const sfida = (a, b) => {
    var _a2;
    const kb = nomeNoto(b.nome);
    if (!kb || !((_a2 = F.sfotti) == null ? void 0 : _a2.length)) return null;
    const ka = nomeNoto(a.nome), [t, c] = pesca2(F.sfotti.map((t2, j) => [t2, `d_${kb}_${j}`]));
    return { testo: `${a.nome}! ${t.replace("{N}", b.nome)}`, voce: [...ka ? ["a_" + ka] : [], c] };
  };
  const livello = (g, us) => Math.max(0, ...g.cartelle.flatMap((c) => c.righe.map((r) => r.filter((n) => us.has(n)).length)));
  const elenco = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " e " + a.at(-1);
  const iniziali = (n) => {
    const t = n.replace(/^Prova /, "");
    if (!t) return "?";
    const due = t[0].toUpperCase() + t.slice(1, 2).toLowerCase();
    const simili = S.gioc.map((g) => g.nome).filter((x) => x !== n && x.slice(0, 2).toLowerCase() === t.slice(0, 2).toLowerCase());
    if (!simili.length) return due;
    for (let i = 2; i < t.length; i++) if (simili.every((x) => {
      var _a2;
      return ((_a2 = x[i]) != null ? _a2 : "").toLowerCase() !== t[i].toLowerCase();
    })) return t[0].toUpperCase() + t[i].toLowerCase();
    return due;
  };
  const ava = (g, c = "") => `<span class="ava ${c}" style="--foglio:${foglioDi(g.id)}">${g.foto ? `<img src="${g.foto}" alt="">` : esc(iniziali(g.nome))}</span>`;
  const foglioDi = (id) => FOGLI[Math.max(0, S.gioc.findIndex((g) => g.id === id)) % FOGLI.length];
  const celle = (c, rv) => c.righe.map((r, i) => Regole.disponi(r).map((n) => n === null ? '<i class="v"></i>' : `<i data-n="${n}" style="${coloreN(n)}"${rv === i || rv === "tutte" ? ' class="vinta"' : ""}>${n}</i>`).join("")).join("");
  const pc = (x) => x < 5e-3 ? "meno di 1%" : x > 0.995 ? "più di 99%" : Math.round(x * 100) + "%";
  const pcC = (x) => x < 5e-3 ? "<1%" : x > 0.995 ? ">99%" : Math.round(x * 100) + "%";
  const oppure = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " o " + a.at(-1);
  const pieneOra = () => new Set(vinte.filter((w) => w.v[0].r === null).flatMap((w) => w.v.map((x) => x.c)));
  const conCartelle = () => S.gioc.filter((g) => g.cartelle.length);
  const allaPari = () => {
    const G = conCartelle();
    return G.length > 1 && G.every((g) => g.cartelle.length === G[0].cartelle.length);
  };
  const GIRI = 2500;
  let serbo = /* @__PURE__ */ new Map();
  async function preparaQuote(n) {
    if (!S.opz.stat || conCartelle().length < 2) return;
    const E = [...S.estratti, n], v = Regole.vincite(E, S.gioc, S.opz.tino).length, p = Regole.premi(S.opz.tino)[v];
    if (!p) return;
    for (const id of /* @__PURE__ */ new Set([p.id === "tombolino" ? "tombola" : p.id, "tombola"])) {
      if (v > 4) return;
      const x = conto2(id, E);
      for (; ; ) {
        const t = performance.now();
        let fine = false;
        while (!fine && performance.now() - t < 5) fine = x.c.avanza(20);
        if (fine) break;
        await attendi(8);
      }
    }
  }
  const esito = (f) => Regole.esitoSfida(f, S.gioc, S.estratti);
  const nomeDi = (id) => {
    var _a2, _b;
    return (_b = (_a2 = S.gioc.find((g) => g.id === id)) == null ? void 0 : _a2.nome) != null ? _b : "";
  };
  const vociNomi = (a, b) => {
    const k = [a, b].map((id) => nomeNoto(nomeDi(id)));
    return k.every(Boolean) ? ["a_" + k[0], "x_c", "a_" + k[1]] : ["x_u"];
  };
  async function recita(l) {
    if (S.opz.voce) await Promise.race([Audio3.parla(...l), attendi(18e3)]);
    else for (const f of l) if (typeof f === "function") {
      f();
      if (f !== viaPrimoPiano2) await attendi(f === l[0] && l.length > 4 ? 50 : 2800);
    }
    Audio3.zitto();
    viaPrimoPiano2();
  }
  let sfidaVista = "";
  let righeC = /* @__PURE__ */ new Map(), passo = { chi: "", n: -1, prima: null, ora: null };
  let film = { k: "", p: null };
  const albino = () => [...vinte.map((w) => [w.premio, nomiDi(w)]), ...S.sfide.map(esito).filter((e) => e.v.length).map((e) => ["stella", e.v.map(nomeDi)])];
  let disegnato = "";
  let capoT = null, sorpassi = 0, ultimaScossa = -99;
  const con = (n) => n === 1 || n === 8 || n === 11 || n > 79 && n < 90 ? "l'" + n : "il " + n;
  const maiu = (s) => s[0].toUpperCase() + s.slice(1);
  const nomiDi = (w) => [...new Set(w.v.map((x) => x.g))].map((id) => {
    var _a2, _b;
    return (_b = (_a2 = inGioco().find((g) => g.id === id)) == null ? void 0 : _a2.nome) != null ? _b : "";
  });
  const montepremi = () => S.opz.prezzo > 0 ? Regole.montepremi(S.opz.prezzo, inGioco().reduce((s, g) => s + g.cartelle.length, 0), S.opz.tino) : null;
  const sei7 = (n) => n === 67 && tanto() ? [() => {
    $("fumetto").innerHTML = '<div class="sei7"><i>6</i><i>7</i></div><p><span style="--i:0">Six</span> <span style="--i:2">seven!</span></p>';
    $("fumetto").hidden = false;
  }, "v_six", "v_67", () => {
    $("fumetto").hidden = true;
  }] : [];
  const frasi = (n) => {
    var _a2;
    return ((_a2 = S.rima) == null ? void 0 : _a2.n) === n ? ["n" + n, ...sei7(n), () => primoPiano2(S.rima.g, S.rima.testo, S.rima.n), ...S.rima.voce, viaPrimoPiano2] : ["n" + n, ...sei7(n)];
  };
  const nuvola = (t, cl = "", capo = "") => () => {
    scena == null ? void 0 : scena.torna();
    if (S.estratti.length) $("fumetto").style.cssText = coloreN(S.estratti.at(-1));
    $("fumetto").innerHTML = `${capo}<p class="${cl}">${t.split(" ").map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(" ")}</p>`;
    $("fumetto").hidden = false;
  };
  let presenta = null, presentati = false;
  async function presentazione(...prima) {
    const lista = S.gioc.filter((g) => g.cartelle.length);
    if (!lista.length) return;
    presentati = true;
    let salta = false;
    presenta = () => {
      salta = true;
      Audio3.zitto();
    };
    bottoni2();
    viaPrimoPiano2();
    $("cNum").textContent = "";
    $("cTxt").textContent = "Ecco i giocatori!";
    document.documentElement.classList.add("annuncio");
    const el = $("sfila"), voce = S.opz.voce && S.opz.parla !== "numeri", entro = (p) => Promise.race([p, attendi(9e3)]), punti = (i) => lista.length < 25 ? `<div class="contaG">${lista.map((_, j) => `<i class="${j <= i ? "si" : ""}"></i>`).join("")}</div>` : "";
    try {
      if (voce) Audio3.musica(1, 0.42);
      if (voce) await entro(Audio3.parla(...prima, pesca2(["v_inizio", "v_inizio2", "v_inizio3"].map((k) => ["", k]))[1]));
      else await attendi(500);
      for (const [i, g] of lista.entries()) {
        if (salta) break;
        const k = nomeNoto(g.nome), e = k && lista.length < 9 ? [0, 1].map((j) => `e_${k}_${j}`).filter(Audio3.ha) : [], c = e.length ? scegli(e) : k ? "a_" + k : null, n = g.cartelle.length;
        el.style.cssText = tinta(i % 6);
        el.innerHTML = `${punti(i)}<b class="nomeG">${esc(g.nome)}</b><span class="fraseG">${n === 1 ? "Gioca con 1 cartella" : `Gioca con ${n} cartelle`}</span>`;
        el.hidden = false;
        scena == null ? void 0 : scena.primo(g.id);
        await Promise.all([c && voce ? entro(Audio3.parla(c)) : null, attendi(c && voce ? 1300 : 1700)]);
      }
      el.hidden = true;
      scena == null ? void 0 : scena.torna();
      if (!salta && voce) await entro(Audio3.parla(S.opz.stat && allaPari() && !S.estratti.length && Audio3.ha("x_a") && !detti.pari ? (detti.pari = 1, "x_a") : scegli(["v_gioca", "v_gioca2"].filter(Audio3.ha))));
    } finally {
      presenta = null;
      document.documentElement.classList.remove("annuncio");
      el.hidden = true;
      el.innerHTML = "";
      Audio3.fermaMusica(1.2);
      viaPrimoPiano2();
      aggiorna2();
    }
    if (!salta) await attendi(400);
  }
  let sveglia = null;
  async function tieniAcceso(si) {
    var _a2;
    try {
      if (si) sveglia = await ((_a2 = navigator.wakeLock) == null ? void 0 : _a2.request("screen"));
      else {
        await (sveglia == null ? void 0 : sveglia.release());
        sveglia = null;
      }
    } catch {
    }
  }
  let paritaVista = "";
  const chiaveP = () => conCartelle().map((g) => g.id + g.cartelle.length).join();
  const daPareggiare = () => ruolo !== "tv" && !S.estratti.length && !presenta && !occupato && !leggendo && conCartelle().length > 1 && !allaPari() && chiaveP() !== paritaVista && !document.querySelector("dialog[open]");
  async function pareggia() {
    if (autoOn) ferma2();
    const G = conCartelle(), mx = Math.max(...G.map((g) => g.cartelle.length)), meno = G.filter((g) => g.cartelle.length < mx);
    paritaVista = chiaveP();
    $("sNo").textContent = "No, giochiamo così";
    const si = await chiedi2("Partenza alla pari?", `Non tutti hanno ${mx} cartelle: ${elenco(meno.map((g) => `${g.nome} ne ha ${g.cartelle.length}`))}. Vuoi che il gioco aggiunga quelle che mancano, a caso? Così partono tutti con la stessa probabilità.`, "Sì, pareggia");
    $("sNo").textContent = "No, torna indietro";
    if (!si) return toast2("Va bene così. Premi Estrai per cominciare.");
    for (const g of meno) while (g.cartelle.length < mx) mettiCartella2(g.nome, Regole.cartellaACaso());
    cambiato2();
    toast2(`Fatto: ${mx} cartelle a testa. Premi Estrai per cominciare.`);
  }
  async function estrai() {
    Auguri.via();
    if (daPareggiare()) return pareggia();
    if (ruolo === "tel") return Rete.cmd("estrai");
    if (presenta) return presenta();
    if (occupato) return;
    if (leggendo && !autoOn) return toast2("Sto leggendo la foto: aspetta un attimo.");
    if (document.querySelector("dialog[open]") || leggendo) {
      if (autoOn) {
        clearTimeout(autoT);
        autoT = setTimeout(estrai, 1e3);
      }
      return;
    }
    if (finita()) return chiediNuova2();
    occupato = true;
    bottoni2();
    const inizio = Date.now();
    try {
      if (!S.estratti.length && !presentati && S.opz.pres) await presentazione();
      viaPrimoPiano2();
      const n = Regole.estratto(S.estratti, Regole.ritardi(S.albo.filter((a) => a.f).map((a) => a.f))), primaV = vinte.length;
      Audio3.zitto();
      $("cNum").textContent = "";
      const T = teso2();
      if (T) {
        document.documentElement.classList.add("teso");
        $("cTxt").textContent = T.testo;
        Audio3.cuore();
        if (T.voce && S.opz.voce) await Promise.race([Audio3.parla(T.voce), attendi(6e3)]);
        else await attendi(1300);
      } else $("cTxt").textContent = "Rimescolo…";
      Audio3.scuoti();
      preparaQuote(n).catch(() => {
      });
      const cera = scena;
      scena == null ? void 0 : scena.estrai(n);
      await attendi(scena && !calmo ? 1150 : 500);
      document.documentElement.classList.remove("teso");
      S.estratti.push(n);
      S.rima = null;
      salva();
      aggiorna2(true);
      if (scena && scena !== cera) scena.sistema(S.estratti);
      scena == null ? void 0 : scena.salta(S.gioc.filter((g) => g.cartelle.some((c) => c.righe.flat().includes(n))).map((g) => g.id));
      const sf = S.sfide.at(-1), es = sf && esito(sf), chiusa = !!es && es.i === S.estratti.length - 1 && tanto(), dopo = vinte.length > primaV ? [] : chiusa ? [] : commento2(n);
      if (S.opz.voce) await Promise.race([Audio3.parla("n" + n, ...sei7(n), ...dopo), attendi(18e3).then(() => {
      })]);
      else {
        if (n === 67 && tanto()) {
          sei7(n)[0]();
          await attendi(2200);
          viaPrimoPiano2();
        }
        const f = dopo.find((x) => typeof x === "function");
        if (f) {
          await attendi(900);
          f();
          await attendi(2900);
        }
      }
      Audio3.zitto();
      viaPrimoPiano2();
      if (vinte.length > primaV) {
        if (S.opz.voce) await attendi(150);
        await annuncia(vinte.slice(primaV));
      }
      if (chiusa && !finita()) await recita(chiudeSfida2(sf, es));
      else if (vinte.length === primaV && !dopo.length) {
        const f = nuovaSfida2();
        if (f) {
          S.sfide.push(f);
          salva();
          aggiorna2();
          await recita(apreSfida2(f));
        }
      }
    } catch (e) {
      console.warn(e);
      ferma2();
      salva();
      aggiorna2();
    } finally {
      document.documentElement.classList.remove("teso");
      occupato = false;
      bottoni2();
    }
    if (autoOn && !finita()) {
      clearTimeout(autoT);
      autoT = setTimeout(estrai, Math.max(500, S.opz.sec * 1e3 - (Date.now() - inizio)));
    } else if (autoOn) ferma2();
  }
  let daRidere = 0, zitto = 0, ultimoTipo = "";
  let tardiDetti = 0;
  const mischiaPesi = (l) => l.map((x) => [x, -Math.log((Regole.caso(9999) + 1) / 1e4) / x[1]]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  async function annuncia(nuove) {
    var _a2;
    const w = nuove.at(-1), P = Regole.premi(S.opz.tino), p = P.find((x) => x.id === w.premio), chi = nomiDi(w), M = montepremi(), fine = finita();
    $("vTit").textContent = p.nome + "!";
    const q = M && M.quote[P.indexOf(p)];
    $("vSub").textContent = `Con ${con(w.numero)}` + (q ? chi.length > 1 ? `. ${euro(q)} da dividere: ${euro(Math.floor(q / chi.length))} a testa` : `. Vince ${euro(q)}` : chi.length > 1 ? ". Premio da dividere" : "");
    const G = inGioco(), us = new Set(S.estratti);
    $("vLista").innerHTML = [...new Set(w.v.map((x) => x.g))].map((id) => {
      const g = G.find((g2) => g2.id === id);
      return `<div class="vinc"><div class="moneta">${ava(g, "grande")}</div><p class="chi">${esc(g.nome)}</p>` + [...new Set(w.v.filter((x) => x.g === id).map((x) => x.c))].map((cid) => {
        const c = g.cartelle.find((c2) => c2.id === cid), r = w.v.filter((x) => x.c === cid).map((x) => x.r);
        return `<div class="cartella" style="--foglio:${foglioDi(id)}"><div class="gr">${celle(c, r[0] === null ? "tutte" : r[0])}</div><div class="piede"><span>Cartella ${g.cartelle.indexOf(c) + 1}${r[0] === null ? "" : ", riga " + r.map((x) => x + 1).join(" e ")}</span></div></div>`;
      }).join("") + "</div>";
    }).join("");
    $("vLista").className = "v" + Math.min(4, new Set(w.v.map((x) => x.g)).size);
    $("vLista").querySelectorAll("i[data-n]").forEach((e) => {
      if (us.has(+e.dataset.n)) e.classList.add("si");
    });
    $("vNuova").hidden = !fine;
    $("vOk").textContent = fine ? "Chiudi" : autoOn ? "Continua" : "Avanti";
    const ids = [...new Set(w.v.map((x) => x.g))], una = tanto() && ids.length === 1 && rimaNome(G.find((g) => g.id === ids[0]));
    $("vRima").textContent = una ? una[0] : "";
    const altri = S.gioc.filter((x) => !ids.includes(x.id) && x.cartelle.length).slice(0, 12);
    $("vPista").innerHTML = altri.map((x, i) => `<span style="--d:${i % 4}">${ava(x)}</span>`).join("");
    $("vPista").hidden = !altri.length;
    const st = p.id === "tombola" && S.opz.stat ? storia2() : null;
    viaPrimoPiano2();
    Cielo.raffica(p.k > 5 ? 22 : 10);
    scena == null ? void 0 : scena.festa(p.k, ids);
    Audio3.festa(P.indexOf(p));
    const pezzo = p.k === 15 ? 0 : (_a2 = [2, 1, 0, 1][P.indexOf(p)]) != null ? _a2 : 2;
    $("dVinci").style.setProperty("--b", 60 / Audio3.bpm(pezzo) + "s");
    Audio3.musica(pezzo);
    scena == null ? void 0 : scena.disco(true, Audio3.bpm(pezzo));
    if (scena && !calmo) {
      scena.primo(ids[0], true);
      await attendi(1500);
      scena == null ? void 0 : scena.torna();
    }
    apri2($("dVinci"));
    const vince = G.find((g) => g.id === ids[0]), perde = tanto() && S.opz.sfotti && Regole.caso(2) && ids.length === 1 && altri.length ? scegli(altri) : null, presa = perde && sfida(perde, vince);
    const film2 = st && await Promise.race([st, attendi(2500)]), rim = film2 && rimonta2(film2, w);
    if (rim) $("vRima").textContent = `Che rimonta! Dopo ${rim.n} numeri aveva ${rim.q < 5e-3 ? "meno dell’1%" : "solo il " + pc(rim.q)} di probabilità.`;
    else if (presa) $("vRima").textContent = presa.testo;
    if (S.opz.parla !== "numeri") Audio3.parla(...voceVincita2(p.id, ids), ...rim && tanto() && F.tensione ? [pesca2(F.tensione.r.map((t, j) => [t, "t_r" + j]))[1]] : presa ? presa.voce : []);
    if (ruolo === "tv") Rete.avvisa();
    const daSolo = ruolo === "tv" ? setTimeout(() => $("dVinci").close(), fine ? 3e4 : 14e3) : 0;
    await new Promise((r) => $("dVinci").addEventListener("close", r, { once: true }));
    clearTimeout(daSolo);
    Audio3.zitto();
    Audio3.fermaMusica();
    scena == null ? void 0 : scena.disco(false);
    if (fine) {
      ferma2();
      if (S.opz.voce && tanto()) Audio3.parla(pesca2([["", "v_fine"], ["", "v_fine2"]])[1]);
    }
  }
  const trova = (nome) => S.gioc.find((g) => g.nome.toLowerCase() === nome.toLowerCase());
  let viso = "";
  let urlFoto = [];
  const ritagli = /* @__PURE__ */ new WeakMap();
  $("edLista").addEventListener("input", (e) => {
    const i = +e.target.closest(".ed").dataset.i, c = S.bozza.schede[i];
    const k = +e.target.dataset.k, v = e.target.value.replace(/\D/g, "");
    e.target.value = v;
    c.righe[Math.floor(k / 5)][k % 5] = v ? +v : null;
    if (c.dubbi) c.dubbi = c.dubbi.filter((d) => c.righe.flat().includes(d));
    c.note = [];
    valuta2(i);
    if (v.length === 2 && k < 14) e.target.closest(".ed").querySelector(`[data-k="${k + 1}"]`).focus();
  });
  $("edLista").addEventListener("paste", (e) => {
    var _a2, _b;
    const n = ((_b = (_a2 = e.clipboardData) == null ? void 0 : _a2.getData("text")) != null ? _b : "").match(/\d+/g);
    if (!("k" in e.target.dataset) || !n || n.length < 2) return;
    e.preventDefault();
    const i = +e.target.closest(".ed").dataset.i, c = S.bozza.schede[i], k0 = +e.target.dataset.k;
    n.slice(0, 15 - k0).forEach((x, j) => c.righe[Math.floor((k0 + j) / 5)][(k0 + j) % 5] = +x);
    disegnaEditor2();
  });
  $("edLista").addEventListener("focusin", (e) => {
    if ("k" in e.target.dataset) e.target.select();
  });
  $("edLista").addEventListener("click", (e) => {
    if (!("togli" in e.target.dataset)) return;
    S.bozza.schede.splice(+e.target.closest(".ed").dataset.i, 1);
    S.bozza.schede.length ? disegnaEditor2() : $("edNo").click();
  });
  $("edPiu").onclick = () => {
    const s = S.bozza.schede;
    s.push(schedaVuota(""));
    disegnaEditor2();
    $("edLista").lastElementChild.scrollIntoView({ block: "nearest" });
  };
  const schedaVuota = (nome) => ({ nome, righe: [0, 1, 2].map(() => Array(5).fill(null)) });
  $("edOk").onclick = () => {
    const B = S.bozza, ok = B.schede.map((_, i) => valuta2(i, true)), k = ok.indexOf(false);
    if (k >= 0) {
      $("edLista").children[k].scrollIntoView({ block: "center" });
      toast2("Sistema prima i numeri segnati in rosso.");
      return;
    }
    if (B.modifica) {
      const g = S.gioc.find((g2) => g2.id === B.modifica.g), c = g == null ? void 0 : g.cartelle.find((c2) => c2.id === B.modifica.c);
      if (c) c.righe = B.schede[0].righe.map((r) => [...r].sort((a, b) => a - b));
    } else {
      const chiavi = new Set(S.gioc.flatMap((g) => g.cartelle.map((c) => c.righe.flat().sort().join())));
      let doppie = 0;
      const messi = /* @__PURE__ */ new Set(), di = $("edNome").value.trim() || prossimoNome2();
      for (const s of B.schede) {
        const f = [...s.righe.flat()].sort().join();
        if (chiavi.has(f)) {
          doppie++;
          continue;
        }
        chiavi.add(f);
        messi.add(mettiCartella2(di, s.righe));
      }
      const m = B.schede.length - doppie;
      toast2((m === 1 ? "1 cartella in gioco" : `${m} cartelle in gioco`) + (doppie ? `, ${doppie} già presente e saltata.`.replace(/^, (\d\d|[2-9]) già presente e saltata/, ", $1 già presenti e saltate") : "."));
      if (B.modulo) {
        if (messi.size === 1) dai2([...messi][0]);
        else $("nome").value = "";
      }
    }
    $("dEd").close();
    cambiato2();
  };
  $("edNome").oninput = (e) => {
    if (S.bozza) S.bozza.nome = e.target.value;
    disegnaChi2();
  };
  $("edChi").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    $("edNome").value = b.textContent;
    if (S.bozza) S.bozza.nome = b.textContent;
    disegnaChi2();
  };
  $("edNo").onclick = () => $("dEd").close();
  $("dEd").addEventListener("close", () => {
    if ($("dEd").open) return;
    S.bozza = null;
    salva();
  });
  const Lettura = /* @__PURE__ */ (() => {
    let w = null, seq = 0, pronto = null, stop = 0, soloPagina = false, riposo = 0;
    const attese = /* @__PURE__ */ new Map();
    const chiama = (m, tr = []) => new Promise((si, no) => {
      const id = ++seq;
      attese.set(id, [si, no]);
      w.postMessage({ ...m, id }, tr);
    });
    const chiudi = (e) => {
      for (const [, no] of attese.values()) no(e);
      attese.clear();
      try {
        w == null ? void 0 : w.terminate();
      } catch {
      }
      w = null;
    };
    const smonta = (e) => {
      stop++;
      clearTimeout(riposo);
      chiudi(e);
      pronto = null;
    };
    const entro = (p, ms) => Promise.race([p, attendi(ms).then(() => {
      throw new Error("lento");
    })]);
    const vivo = (g) => {
      if (g !== stop) throw new Error("fermato");
    };
    async function avvia3() {
      const g = stop, pesi = await fetch("lettore.json").then((r) => {
        if (!r.ok) throw new Error("pesi");
        return r.json();
      }).then((j) => {
        const s = atob(j.pesi), b = new Uint8Array(s.length);
        for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i);
        return b.buffer;
      });
      vivo(g);
      if (!soloPagina) try {
        w = new Worker("lettore.js");
        w.onerror = () => chiudi(new Error("worker"));
        w.onmessage = (e) => {
          const a = attese.get(e.data.id);
          if (!a) return;
          attese.delete(e.data.id);
          e.data.ok ? a[0](e.data) : a[1](new Error(e.data.errore));
        };
        await entro(chiama({ tipo: "carica", buf: pesi.slice(0) }), 2e4);
        w.onerror = () => smonta(new Error("worker"));
        return "sotto";
      } catch (e) {
        vivo(g);
        chiudi(e);
        soloPagina = true;
      }
      if (typeof Lettore === "undefined") await new Promise((si, no) => {
        const s = document.createElement("script");
        s.src = "lettore.js";
        s.onload = si;
        s.onerror = no;
        document.head.append(s);
      });
      await Lettore.carica(pesi);
      vivo(g);
      return "pagina";
    }
    async function leggi(d, l, h) {
      clearTimeout(riposo);
      const g = stop;
      pronto != null ? pronto : pronto = avvia3();
      let m;
      try {
        m = await pronto;
      } catch (e) {
        if (g === stop) pronto = null;
        throw e;
      }
      vivo(g);
      if (m === "pagina") {
        await attendi(60);
        vivo(g);
        return Lettore.foto(d, l, h);
      }
      try {
        return (await entro(chiama({ tipo: "foto", buf: d.buffer, w: l, h }, [d.buffer]), 9e4)).schede;
      } catch (e) {
        if (e.message === "lento") smonta(e);
        throw e;
      }
    }
    const riposa = () => {
      clearTimeout(riposo);
      riposo = setTimeout(() => {
        if (!attese.size && !soloPagina) smonta(new Error("riposo"));
      }, 12e4);
    };
    return { leggi, riposa, scalda: () => {
      pronto != null ? pronto : pronto = avvia3();
      const p = pronto;
      p.then(riposa).catch(() => {
        if (pronto === p) pronto = null;
      });
    }, smonta };
  })();
  async function prepara(f, max = 2200) {
    var _a2;
    let url;
    try {
      let im;
      try {
        im = await createImageBitmap(f, { imageOrientation: "from-image" });
      } catch {
        url = URL.createObjectURL(f);
        im = new Image();
        im.src = url;
        await im.decode();
      }
      const w = im.width, h = im.height, k = Math.min(1, max / Math.max(w, h)), c = document.createElement("canvas");
      c.width = Math.round(w * k);
      c.height = Math.round(h * k);
      const x = c.getContext("2d");
      x.fillStyle = "#fff";
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(im, 0, 0, c.width, c.height);
      (_a2 = im.close) == null ? void 0 : _a2.call(im);
      const b = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.92));
      c.width = c.height = 0;
      return b != null ? b : f;
    } catch {
      return f;
    } finally {
      if (url) URL.revokeObjectURL(url);
    }
  }
  let leggendo = null;
  const Voti = /* @__PURE__ */ (() => {
    const piatta = (s) => s.righe.flat();
    function aggiungi(G, l, i) {
      for (const s of l) {
        const us = new Set(piatta(s));
        let k = -1, m = 8;
        G.forEach((g, j) => {
          if (g.some((q) => q.i === i)) return;
          const c = Math.max(...g.map((q) => piatta(q.s).filter((n) => us.has(n)).length));
          if (c > m) {
            m = c;
            k = j;
          }
        });
        k < 0 ? G.push([{ i, s }]) : G[k].push({ i, s });
      }
    }
    function decidi(g, controlla) {
      var _a2;
      const righe = [], dubbi = [];
      let ok = g.length > 1;
      for (let r = 0; r < 3; r++) {
        const v = /* @__PURE__ */ new Map();
        for (const { s } of g) for (const n of s.righe[r]) if (n !== null) {
          const o = (_a2 = v.get(n)) != null ? _a2 : [0, 0];
          o[0]++;
          if (!s.dubbi.includes(n)) o[1]++;
          v.set(n, o);
        }
        const l = [...v].sort((a, b2) => b2[1][1] - a[1][1] || b2[1][0] - a[1][0]), top = l.slice(0, 5);
        while (top.length < 5) top.push([null, [0, 0]]);
        righe.push(top.map((x) => x[0]).sort((a, b2) => a - b2));
        for (const [n, [, t]] of top) if (t < 2) {
          ok = false;
          if (n !== null) dubbi.push(n);
        }
        if (l[5] && l[5][1][1] >= top[4][1][1]) {
          ok = false;
          dubbi.push(top[4][0]);
        }
      }
      const R = controlla(righe);
      if (!R.err.length && !R.avv.length && ok) return { righe, dubbi: [], sicura: true };
      const b = [...g].sort((a, c) => a.s.dubbi.length - c.s.dubbi.length)[0].s, val = !R.err.length ? righe : b.righe;
      return { righe: val, dubbi: [.../* @__PURE__ */ new Set([...dubbi, ...val === righe ? [] : b.dubbi])].filter((n) => val.flat().includes(n)), sicura: false, viste: g.length };
    }
    return { aggiungi, decidi };
  })();
  const chiaveC = (righe) => [...righe.flat()].sort((a, b) => a - b).join();
  const Scatto = (() => {
    const d = $("dCam"), V = $("cV");
    let flusso = null, stato = "", nome = "", modulo = false, fisso = false, ultimo = null, dubbie = [], giro = 0;
    const chiudiCam = () => {
      try {
        flusso == null ? void 0 : flusso.getTracks().forEach((t) => t.stop());
      } catch {
      }
      flusso = null;
      V.srcObject = null;
    };
    const metti = (s, testo) => {
      stato = s;
      d.dataset.s = s;
      $("cMsg").textContent = testo;
    };
    const puo = () => {
      var _a2, _b;
      try {
        const p = (_a2 = document.permissionsPolicy) != null ? _a2 : document.featurePolicy;
        if ((p == null ? void 0 : p.allowsFeature) && !p.allowsFeature("camera")) return false;
      } catch {
      }
      return !!((_b = navigator.mediaDevices) == null ? void 0 : _b.getUserMedia);
    };
    function nomi() {
      const v = $("cNome").value.trim().toLowerCase(), l = [...S.gioc.map((g) => g.nome), ...Object.values(F.nomi).map((x) => x.n).filter((n) => !S.gioc.some((g) => nomeNoto(g.nome) === nomeNoto(n)))];
      $("cChi").innerHTML = l.map((n) => `<button type="button" aria-pressed="${n.toLowerCase() === v}">${esc(n)}</button>`).join("");
    }
    async function vivo() {
      var _a2, _b;
      const io = ++giro;
      $("cFoto").innerHTML = "";
      ultimo = null;
      dubbie = [];
      $("cNome").value = nome;
      $("cDi").hidden = fisso;
      nomi();
      metti("vivo", fisso ? `Cartelle di ${nome}: inquadrale tutte e scatta.` : "Inquadra tutte le cartelle di un giocatore e scatta.");
      $("cScatta").disabled = true;
      Lettura.scalda();
      if (!d.open) d.showModal();
      d.focus({ preventScroll: true });
      try {
        chiudiCam();
        const f = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 2560 }, height: { ideal: 1440 } } });
        if (io !== giro || !d.open) {
          f.getTracks().forEach((t2) => t2.stop());
          return;
        }
        flusso = f;
        V.srcObject = f;
        await V.play().catch(() => {
        });
        const t = f.getVideoTracks()[0];
        t.addEventListener("ended", () => {
          if (flusso === f && stato === "vivo") vivo();
        });
        try {
          if ((_b = (_a2 = t.getCapabilities) == null ? void 0 : _a2.call(t).focusMode) == null ? void 0 : _b.includes("continuous")) await t.applyConstraints({ advanced: [{ focusMode: "continuous" }] });
        } catch {
        }
        for (let i = 0; i < 60 && !V.videoWidth; i++) await attendi(50);
        if (io === giro) $("cScatta").disabled = !V.videoWidth;
      } catch (e) {
        console.info("fotocamera", e == null ? void 0 : e.name);
        if (io === giro) metti("nocam", "Il gioco non riesce ad aprire la fotocamera. Usa quella del telefono: la foto entra da sola.");
      }
    }
    const ferma22 = () => {
      giro++;
      leggendo == null ? void 0 : leggendo.abort();
      leggendo = null;
      chiudiCam();
    };
    const chiudi = () => {
      ferma22();
      d.close();
    };
    const tela = (fonte, w, h, max = 2400) => {
      const k = Math.min(1, max / Math.max(w, h)), c = document.createElement("canvas");
      c.width = Math.round(w * k);
      c.height = Math.round(h * k);
      const x = c.getContext("2d", { willReadFrequently: true });
      x.fillStyle = "#fff";
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(fonte, 0, 0, c.width, c.height);
      return c;
    };
    const dati = (c) => c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
    function variante(c, gradi, k) {
      const a = gradi * Math.PI / 180, z = Math.min(1, k), W = Math.round(c.width * z), H = Math.round(c.height * z), o = document.createElement("canvas");
      o.width = W;
      o.height = H;
      const x = o.getContext("2d", { willReadFrequently: true });
      x.fillStyle = "#777";
      x.fillRect(0, 0, W, H);
      x.translate(W / 2, H / 2);
      x.rotate(a);
      x.scale(k, k);
      x.drawImage(c, -c.width / 2, -c.height / 2);
      return { c: o, torna: ([X, Y]) => {
        const u = (X - W / 2) / k, v = (Y - H / 2) / k;
        return [u * Math.cos(a) + v * Math.sin(a) + c.width / 2, -u * Math.sin(a) + v * Math.cos(a) + c.height / 2];
      } };
    }
    const VAR = [[1.4, 0.9], [-1.8, 0.8], [0.7, 1.08]];
    async function leggiSicuro(base, altre, vivo2) {
      const G = [];
      let n = 0;
      for (; n < altre.length + 1; n++) {
        const q = n ? altre[n - 1]() : { c: base, torna: (p) => p }, t = dati(q.c), l = await Lettura.leggi(t.data, q.c.width, q.c.height);
        if (!vivo2()) return [];
        if (q.c !== base) q.c.width = q.c.height = 0;
        for (const s of l) s.quad = s.quad.map(q.torna);
        Voti.aggiungi(G, l, n);
        if (n && (!G.length && n > 1 || G.length && G.every((g) => Voti.decidi(g, Regole.controlla).sicura))) break;
      }
      return G.map((g) => ({ ...Voti.decidi(g, Regole.controlla), quad: g[0].s.quad, volte: g.length })).filter((s) => s.sicura || s.volte > 1 || !Regole.controlla(s.righe).err.length);
    }
    function segna(base, l) {
      const k = Math.min(1, 1300 / Math.max(base.width, base.height)), c = document.createElement("canvas");
      c.width = Math.round(base.width * k);
      c.height = Math.round(base.height * k);
      const x = c.getContext("2d");
      x.drawImage(base, 0, 0, c.width, c.height);
      x.lineJoin = "round";
      l.forEach((s, i) => {
        const col = s.sicura ? "#2fbf4a" : "#ffd02e", P = s.quad.map((p) => [p[0] * k, p[1] * k]), m = P.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]), r = Math.max(15, Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) * 0.075);
        x.beginPath();
        P.forEach((p, j) => x[j ? "lineTo" : "moveTo"](...p));
        x.closePath();
        x.globalAlpha = 0.2;
        x.fillStyle = col;
        x.fill();
        x.globalAlpha = 1;
        x.strokeStyle = col;
        x.lineWidth = Math.max(4, r * 0.28);
        x.stroke();
        x.beginPath();
        x.arc(m[0], m[1], r, 0, 7);
        x.fillStyle = col;
        x.fill();
        x.strokeStyle = s.sicura ? "#fff" : "#2b080c";
        x.fillStyle = "#2b080c";
        x.lineWidth = r * 0.24;
        x.lineCap = "round";
        if (s.sicura) {
          x.beginPath();
          x.moveTo(m[0] - r * 0.42, m[1]);
          x.lineTo(m[0] - r * 0.1, m[1] + r * 0.34);
          x.lineTo(m[0] + r * 0.46, m[1] - r * 0.34);
          x.stroke();
        } else {
          x.font = `900 ${r * 1.4}px sans-serif`;
          x.textAlign = "center";
          x.textBaseline = "middle";
          x.fillText("?", m[0], m[1] + r * 0.06);
        }
      });
      c.setAttribute("role", "img");
      c.setAttribute("aria-label", `${l.filter((s) => s.sicura).length} cartelle lette`);
      $("cFoto").append(c);
    }
    async function elabora(lotti) {
      var _a2, _b, _c;
      const io = ++giro, ctl = leggendo = new AbortController(), ok = () => io === giro && !ctl.signal.aborted;
      ctl.signal.addEventListener("abort", () => Lettura.smonta(new Error("fermato")));
      $("cFoto").innerHTML = "";
      metti("leggo", "Leggo le cartelle e ricontrollo ogni numero…");
      if (!d.open) d.showModal();
      const tutte = [];
      let errore = "";
      for (let i = 0; i < lotti.length && ok(); i++) {
        try {
          if (lotti.length > 1) $("cMsg").textContent = `Leggo la foto ${i + 1} di ${lotti.length} e ricontrollo ogni numero…`;
          await attendi(40);
          const q = await lotti[i]();
          if (!ok()) return;
          if (!q) {
            errore || (errore = "Questa foto non si apre: prova con un altro scatto.");
            continue;
          }
          if (lotti.length === 1) {
            $("cFoto").innerHTML = "";
            $("cFoto").append(tela(q.base, q.base.width, q.base.height, 1300));
          }
          const l = await leggiSicuro(q.base, q.altre, ok);
          if (!ok()) return;
          if (lotti.length === 1) $("cFoto").innerHTML = "";
          segna(q.base, l);
          if (!l.length) errore || (errore = "Non ho trovato cartelle: avvicinati, con buona luce e tutte le cartelle dentro.");
          const tutta = l.some((s) => !s.sicura) ? dati(q.base) : null;
          for (const s of l) {
            const us = new Set(s.righe.flat()), k = tutte.findIndex((q2) => q2.i !== i && q2.s.righe.flat().filter((n2) => us.has(n2)).length > 12), v = { i, s, rit: "" };
            if (!s.sicura) try {
              v.rit = raddrizza2(tutta, s.quad);
            } catch {
            }
            if (k < 0) tutte.push(v);
            else if (!tutte[k].s.sicura && s.sicura) tutte[k] = v;
          }
          q.base.width = q.base.height = 0;
        } catch (e) {
          if (!ok()) return;
          console.warn(e);
          errore || (errore = lotti.length > 1 ? `La foto ${i + 1} non è stata letta: rifalla.` : "La foto non è stata letta: riprova.");
        }
      }
      if (!ok()) return;
      Lettura.riposa();
      leggendo = null;
      while (occupato) {
        await attendi(200);
        if (io !== giro) return;
      }
      const buone = tutte.filter((v) => v.s.sicura).map((v) => v.s);
      dubbie = tutte.filter((v) => !v.s.sicura).map((v) => {
        const s = { nome, righe: v.s.righe, dubbi: v.s.dubbi, letta: true, note: [] };
        if (v.rit) ritagli.set(s, v.rit);
        return s;
      });
      ultimo = buone.length ? inserisci2(buone, nome) : null;
      if (ultimo == null ? void 0 : ultimo.g) {
        nome = ultimo.g.nome;
        if (modulo) dai2(ultimo.g);
        cambiato2();
      } else if (modulo && ultimo) $("nome").value = "";
      const n = (_a2 = ultimo == null ? void 0 : ultimo.nuove.length) != null ? _a2 : 0, dp = (_b = ultimo == null ? void 0 : ultimo.doppie) != null ? _b : 0, t = [];
      if (n) t.push(`${n === 1 ? "1 cartella inserita" : n + " cartelle inserite"} per ${nome}.`);
      if (dp) t.push(dp === 1 ? "1 era già in gioco." : `${dp} erano già in gioco.`);
      if (dubbie.length) t.push(dubbie.length === 1 ? "1 si legge male: controllala tu." : `${dubbie.length} si leggono male: controllale tu.`);
      if (!tutte.length || errore && lotti.length > 1) t.push(errore);
      $("cVedi").hidden = !dubbie.length;
      $("cVedi").textContent = dubbie.length === 1 ? "Controlla la cartella" : `Controlla le ${dubbie.length} cartelle`;
      $("cAnn").hidden = !n;
      $("cAltro").hidden = !n || !puo();
      $("cAncora").textContent = tutte.length ? "Altre cartelle" : "Riprova";
      $("cFine").classList.toggle("oro", !dubbie.length);
      metti("esito", t.join(" "));
      try {
        if (n) (_c = navigator.vibrate) == null ? void 0 : _c.call(navigator, 60);
      } catch {
      }
    }
    async function scatta() {
      if (stato !== "vivo" || !V.videoWidth) return;
      const io = giro;
      if (!fisso) nome = $("cNome").value.trim();
      metti("scatto", "Tieni fermo…");
      d.classList.add("flash");
      setTimeout(() => d.classList.remove("flash"), 220);
      const L = [];
      for (let i = 0; i < 5; i++) {
        if (io !== giro) return;
        try {
          L.push(tela(V, V.videoWidth, V.videoHeight));
        } catch (e) {
          console.warn(e);
        }
        if (i < 4) await attendi(190);
      }
      if (io !== giro) return;
      chiudiCam();
      elabora([async () => L.length ? { base: L[0], altre: L.slice(1).map((c) => () => ({ c, torna: (p) => p })) } : null]);
    }
    const daFile = (f) => async () => {
      var _a2;
      let im = null, url = "";
      try {
        try {
          im = await createImageBitmap(f, { imageOrientation: "from-image" });
        } catch {
          url = URL.createObjectURL(f);
          im = new Image();
          im.src = url;
          await im.decode();
        }
        if (!im.width) return null;
        const base = tela(im, im.width, im.height, 2600);
        return { base, altre: VAR.map(([a, k]) => () => variante(base, a, k)) };
      } catch {
        return null;
      } finally {
        if (url) URL.revokeObjectURL(url);
        (_a2 = im == null ? void 0 : im.close) == null ? void 0 : _a2.call(im);
      }
    };
    function file(lista, n, m) {
      const f = [...lista].slice(0, 12);
      if (!f.length) return;
      ferma2();
      if (lista.length > 12) toast2("Leggo le prime 12 foto: le altre mandale dopo.");
      ferma22();
      nome = n;
      modulo = m;
      fisso = !!n && !m;
      elabora(f.map(daFile));
    }
    function apriCam(n, m) {
      if (libero()) return;
      nome = n;
      modulo = m;
      fisso = !!n && !m;
      if (puo()) vivo();
      else {
        $("fScatto").click();
      }
    }
    $("cScatta").onclick = scatta;
    $("cChiudi").onclick = $("cFine").onclick = chiudi;
    $("cNome").oninput = nomi;
    $("cChi").onclick = (e) => {
      const b = e.target.closest("button");
      if (b) {
        $("cNome").value = b.textContent;
        nomi();
      }
    };
    $("cAncora").onclick = () => {
      modulo = modulo && !(ultimo == null ? void 0 : ultimo.g);
      if (puo()) vivo();
      else $("fScatto").click();
    };
    $("cAltro").onclick = () => {
      nome = "";
      fisso = false;
      modulo = false;
      vivo();
    };
    $("cAnn").onclick = () => {
      if (!ultimo) return;
      const via = new Set(ultimo.nuove), k = nome.toLowerCase();
      for (const g of S.gioc) g.cartelle = g.cartelle.filter((c) => !via.has(chiaveC(c.righe)));
      if (!ultimo.cera) S.gioc = S.gioc.filter((g) => g.nome.toLowerCase() !== k || g.cartelle.length || g.foto);
      cambiato2();
      ultimo = null;
      $("cAnn").hidden = $("cAltro").hidden = true;
      $("cAncora").textContent = "Riprova";
      $("cMsg").textContent = "Tolte. Puoi rifare la foto.";
    };
    $("cVedi").onclick = () => {
      const l = dubbie, m = modulo && !(ultimo == null ? void 0 : ultimo.g);
      chiudi();
      apriEditor2(l, { modulo: m, nome, sub: "Queste si leggono male: confronta i numeri in giallo con la foto." });
    };
    $("fScatto").onchange = (e) => {
      const f = [...e.target.files];
      e.target.value = "";
      file(f, nome, modulo);
    };
    d.addEventListener("close", () => {
      if (d.open) return;
      ferma22();
      $("cFoto").innerHTML = "";
      stato = "";
    });
    document.addEventListener("visibilitychange", () => {
      if (!d.open) return;
      if (document.hidden) {
        if (stato === "vivo") {
          giro++;
          chiudiCam();
        }
      } else if (stato === "vivo" && !flusso) {
        if (!fisso) nome = $("cNome").value.trim();
        vivo();
      }
    });
    return { apri: apriCam, file, aperto: () => d.open };
  })();
  async function ritaglia(f) {
    const b = await prepara(f), url = URL.createObjectURL(b), im = new Image();
    im.src = url;
    try {
      await im.decode();
    } catch {
      URL.revokeObjectURL(url);
      toast2("Questa foto non si apre: prova con un altro scatto.");
      return null;
    }
    const c = $("rCv"), x = c.getContext("2d"), L = c.width, base = L / Math.min(im.width, im.height);
    let z = 1, px = im.width / 2, py = im.height > im.width ? im.width / 2 + (im.height - im.width) * 0.3 : im.height / 2, da = null;
    const disegna = () => {
      const m = L / (base * z) / 2;
      px = Math.max(m, Math.min(im.width - m, px));
      py = Math.max(m, Math.min(im.height - m, py));
      x.drawImage(im, px - m, py - m, 2 * m, 2 * m, 0, 0, L, L);
    };
    $("rZoom").value = 1;
    $("rZoom").oninput = (e) => {
      z = +e.target.value;
      disegna();
    };
    c.onpointerdown = (e) => {
      da = [e.clientX, e.clientY];
      try {
        c.setPointerCapture(e.pointerId);
      } catch {
      }
    };
    c.onpointermove = (e) => {
      if (!da) return;
      const k = L / c.clientWidth / (base * z);
      px -= (e.clientX - da[0]) * k;
      py -= (e.clientY - da[1]) * k;
      da = [e.clientX, e.clientY];
      disegna();
    };
    c.onpointerup = c.onpointercancel = () => {
      da = null;
    };
    disegna();
    let r = null;
    $("rOk").onclick = () => {
      const o = document.createElement("canvas");
      o.width = o.height = 224;
      o.getContext("2d").drawImage(c, 0, 0, 224, 224);
      r = o.toDataURL("image/jpeg", 0.86);
      $("dRit").close();
    };
    $("rNo").onclick = () => $("dRit").close();
    while (occupato || document.querySelector("dialog[open]")) await attendi(200);
    apri2($("dRit"));
    await new Promise((s) => $("dRit").addEventListener("close", s, { once: true }));
    URL.revokeObjectURL(url);
    return FOTO_OK.test(r != null ? r : "") ? r : null;
  }
  addEventListener("pointerdown", Audio3.sblocca, true);
  addEventListener("keydown", Audio3.sblocca, true);
  addEventListener("click", Audio3.sblocca, true);
  $("estrai").onclick = () => {
    if (ruolo === "tel") return Rete.estrai();
    clearTimeout(autoT);
    estrai();
  };
  $("auto").onclick = () => {
    if (ruolo === "tel") return Rete.cmd("auto");
    if (autoOn) return ferma2();
    autoOn = true;
    tieniAcceso(true);
    bottoni2();
    if (!occupato) estrai();
  };
  $("ripeti").onclick = () => {
    if (ruolo === "tel") return Rete.cmd("ripeti");
    if (occupato) return;
    const n = S.estratti.at(-1);
    if (n) {
      if (!S.opz.voce) toast2("La voce è spenta: accendila in alto.");
      Audio3.parla(...frasi(n));
    }
  };
  $("annulla").onclick = () => {
    if (ruolo === "tel") return Rete.cmd("annulla");
    if (occupato || !S.estratti.length) return;
    Audio3.zitto();
    viaPrimoPiano2();
    const n = S.estratti.pop();
    S.rima = null;
    S.sfide = S.sfide.filter((f) => f.i <= S.estratti.length);
    salva();
    aggiorna2();
    scena == null ? void 0 : scena.sistema(S.estratti);
    toast2(`${maiu(con(n))} è tornato nel panariello.`);
  };
  $("nuovaP").onclick = () => {
    if (!occupato) {
      ferma2();
      chiediNuova2();
    }
  };
  $("vOk").onclick = () => $("dVinci").close();
  $("vNuova").onclick = () => {
    $("dVinci").addEventListener("close", () => setTimeout(chiediNuova2, 150), { once: true });
    $("dVinci").close();
  };
  $("bVoce").onclick = () => {
    S.opz.voce = !S.opz.voce;
    if (!S.opz.voce) {
      Audio3.zitto();
      viaPrimoPiano2();
    }
    salva();
    bottoni2();
  };
  const libero = () => {
    if (occupato) {
      toast2("Aspetta che finisca la chiamata.");
      return true;
    }
    ferma2();
    return false;
  };
  $("nuovo").onsubmit = (e) => {
    var _a2;
    e.preventDefault();
    if (libero()) return;
    const nome = $("nome").value.trim().replace(/\s+/g, " ");
    if (!nome && !viso) {
      $("nome").focus();
      toast2("Scrivi prima il nome.");
      return;
    }
    const gia = nome && trova(nome), g = mettiCartella2(nome, null);
    dai2(g);
    cambiato2();
    $("nome").blur();
    toast2(gia ? `${g.nome} c'era già.` : `${g.nome} è in gioco: aggiungi le sue cartelle.`);
    (_a2 = document.querySelector(`#gioc article[data-g="${CSS.escape(g.id)}"]`)) == null ? void 0 : _a2.scrollIntoView({ block: "center", behavior: calmo ? "auto" : "smooth" });
  };
  $("fViso").onchange = async (e) => {
    ferma2();
    const f = e.target.files[0];
    e.target.value = "";
    if (f) {
      const r = await ritaglia(f);
      if (r) mostraViso2(r);
    }
  };
  $("nome").addEventListener("focus", Lettura.scalda, { once: true });
  $("nRiv").onclick = () => {
    $("dNuova").close();
    ricomincia2(false);
  };
  $("nNuove").onclick = () => {
    $("dNuova").close();
    ricomincia2(true);
  };
  $("nNo").onclick = () => $("dNuova").close();
  $("fFoto").onchange = (e) => {
    const f = [...e.target.files];
    e.target.value = "";
    Scatto.file(f, $("nome").value.trim(), true);
  };
  $("bScatta").onclick = () => Scatto.apri($("nome").value.trim(), true);
  $("bMano").onclick = () => {
    if (libero()) return;
    apriEditor2([schedaVuota($("nome").value.trim())], { modulo: true, sub: "Scrivi i 5 numeri di ogni riga, come sulla cartella." });
  };
  $("bCaso").onclick = () => libero() || aCaso2($("nome").value, true);
  $("bProva").onclick = () => {
    if (libero()) return;
    for (const n of ["Roberto", "Nora", "Carlo"]) mettiCartella2(n, Regole.cartellaACaso());
    cambiato2();
    toast2("Aggiunti 3 partecipanti finti. Premi Estrai.");
  };
  $("bTutti").onclick = () => {
    if (libero()) return;
    for (const k in F.nomi) if (!S.gioc.some((g) => nomeNoto(g.nome) === k)) mettiCartella2(F.nomi[k].n, null);
    cambiato2();
    toast2("Aggiunti tutti: ora metti foto e cartelle di ognuno.");
  };
  $("gioc").addEventListener("click", async (e) => {
    const a = e.target.dataset.a, g = S.gioc.find((g2) => {
      var _a2;
      return g2.id === ((_a2 = e.target.closest("article")) == null ? void 0 : _a2.dataset.g);
    });
    if (!a || !g || a === "foto" || a === "viso") return;
    if (occupato) {
      toast2("Aspetta che finisca la chiamata.");
      return;
    }
    ferma2();
    if (a === "scatta") return Scatto.apri(g.nome, false);
    if (a === "caso") aCaso2(g.nome);
    if (a === "mano") apriEditor2([schedaVuota(g.nome)], { sub: "Scrivi i 5 numeri di ogni riga, come sulla cartella." });
    if (a === "mod") {
      const c = g.cartelle.find((c2) => c2.id === e.target.closest(".cartella").dataset.c);
      apriEditor2([{ nome: g.nome, righe: c.righe.map((r) => [...r]) }], { modifica: { g: g.id, c: c.id }, sub: `Cartella di ${g.nome}` });
      $("edLista").querySelector("[data-togli]").hidden = true;
    }
    if (a === "via" && await chiedi2(`Togliere ${g.nome}?`, "Spariscono anche le sue cartelle.", "Togli")) {
      S.gioc = S.gioc.filter((x) => x !== g);
      cambiato2();
    }
  });
  $("gioc").addEventListener("change", async (e) => {
    if (e.target.dataset.a !== "viso") return;
    const f = e.target.files[0], id = e.target.closest("article").dataset.g;
    e.target.value = "";
    ferma2();
    const r = f && await ritaglia(f), g = S.gioc.find((g2) => g2.id === id);
    if (r && g) {
      g.foto = r;
      salva();
      disegnaGiocatori2();
      toast2(`Foto di ${g.nome} salvata.`);
    }
  });
  $("gioc").addEventListener("change", (e) => {
    if (e.target.dataset.a !== "foto") return;
    const f = [...e.target.files], g = S.gioc.find((g2) => g2.id === e.target.closest("article").dataset.g);
    e.target.value = "";
    if (g) Scatto.file(f, g.nome, false);
  });
  $("bOpz").onclick = () => {
    if (occupato) return;
    ferma2();
    const o = S.opz;
    $("oSec").value = String(o.sec);
    $("oTono").value = o.tono;
    $("oParla").value = o.parla;
    quantoParla();
    $("oRim").checked = o.rime;
    $("oPres").checked = o.pres;
    $("oSfo").checked = o.sfotti;
    $("oRide").checked = o.ride;
    $("oMus").checked = o.musica;
    $("oSuo").checked = o.suoni;
    $("oTino").checked = o.tino;
    $("oPre").value = o.prezzo;
    $("oStat").checked = o.stat;
    $("oSfide").checked = o.sfide;
    apri2($("dOpz"));
  };
  $("oSenti").onclick = () => {
    const era = S.opz.voce, tono = S.opz.tono;
    S.opz.voce = true;
    S.opz.tono = $("oTono").value;
    Audio3.parla("n23", ...{ tanto: ["b_roberto_0", "w_ambo_carlo"], poco: ["w_ambo_carlo"], numeri: ["n45"] }[$("oParla").value]);
    $("oSenti").textContent = "Riascolta";
    provaV != null ? provaV : provaV = [era, tono];
  };
  let provaV = null;
  const quantoParla = () => {
    const no = $("oParla").value !== "tanto";
    for (const k of ["oRim", "oSfo", "oRide", "oPres"]) {
      $(k).disabled = no;
      $(k).closest("label").style.opacity = no ? 0.45 : "";
    }
  };
  $("oParla").onchange = quantoParla;
  if (document.fullscreenEnabled) {
    $("oFull").hidden = false;
    $("oFull").onclick = () => {
      (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => toast2("Qui lo schermo intero non è permesso."));
      $("dOpz").close();
    };
  }
  $("oOk").onclick = () => $("dOpz").close();
  $("dOpz").addEventListener("close", () => {
    if (provaV) {
      S.opz.voce = provaV[0];
      provaV = null;
    }
    Audio3.zitto();
    viaPrimoPiano2();
    const p = Math.round((parseFloat(String($("oPre").value).replace(",", ".")) || 0) * 100) / 100;
    S.opz.parla = $("oParla").value;
    if (!tanto()) S.rima = null;
    Object.assign(S.opz, { sec: +$("oSec").value || 7, tono: $("oTono").value === "donna" ? "donna" : "uomo", rime: $("oRim").checked, pres: $("oPres").checked, sfotti: $("oSfo").checked, ride: $("oRide").checked, musica: $("oMus").checked, suoni: $("oSuo").checked, tino: $("oTino").checked, stat: $("oStat").checked, sfide: $("oSfide").checked, prezzo: Math.min(100, Math.max(0, p)) });
    cambiato2();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      Audio3.dormi();
      return;
    }
    Audio3.sblocca();
    if (autoOn) tieniAcceso(true);
  });
  const Auguri = (() => {
    const el = $("scena");
    let aperta = false, detto = 0, T = 0;
    function via() {
      if (!aperta) return;
      aperta = false;
      clearTimeout(T);
      el.classList.remove("apre");
      document.documentElement.classList.remove("apertura");
      Cielo.zitto();
    }
    function mezzanotte(d = /* @__PURE__ */ new Date()) {
      if (d.getMonth() || d.getDate() !== 1 || d.getHours() || d.getMinutes() > 9 || detto === d.getFullYear()) return;
      if (document.hidden) return;
      detto = d.getFullYear();
      $("auguri").textContent = `Buon ${detto}!`;
      $("auguri").hidden = false;
      Cielo.raffica(40);
      if (!calmo) scena == null ? void 0 : scena.festa(15, S.gioc.map((g) => g.id));
      setTimeout(() => {
        $("auguri").hidden = true;
      }, 14e3);
    }
    return {
      via,
      mezzanotte,
      avvia() {
        var _a2;
        if (!Cielo.avvia($("cielo"), calmo)) return;
        setInterval(mezzanotte, 1e3);
        const anno = Cielo.anno();
        if (!anno || calmo || S.estratti.length || ruolo === "tel") return;
        aperta = true;
        el.classList.add("apre");
        document.documentElement.classList.add("apertura");
        const parti = () => {
          if (aperta) Cielo.scrivi("Buon", String(anno), 5.6, via);
          Cielo.raffica(16);
        };
        T = setTimeout(via, 9e3);
        Promise.race([((_a2 = document.fonts) == null ? void 0 : _a2.load) ? document.fonts.load("800 40px Unbounded", "Buon 2027").catch(() => {
        }) : null, attendi(1500)]).then(parti);
        for (const k of ["pointerdown", "keydown"]) addEventListener(k, via, { once: true, capture: true });
      }
    };
  })();
  const Festa = (() => {
    var _a2, _b;
    const MEMO = CHIAVE + "-festa";
    let si = null, cam = "", giro = 0, traccia = null;
    try {
      const m = JSON.parse(localStorage.getItem(MEMO));
      si = (_a2 = m == null ? void 0 : m.si) != null ? _a2 : null;
      cam = (_b = m == null ? void 0 : m.cam) != null ? _b : "";
    } catch {
    }
    const ricorda = () => {
      try {
        localStorage.setItem(MEMO, JSON.stringify({ si, cam }));
      } catch {
      }
    };
    const chiudi = () => {
      try {
        traccia == null ? void 0 : traccia.stop();
      } catch {
      }
      traccia = null;
    };
    const luce = async (v) => {
      try {
        await traccia.applyConstraints({ advanced: [{ torch: v }] });
        return true;
      } catch {
        return false;
      }
    };
    const apriCam = async (v) => {
      var _a3;
      const t = (await navigator.mediaDevices.getUserMedia({ video: v, audio: false })).getVideoTracks()[0];
      await attendi(250);
      if ((_a3 = t.getCapabilities) == null ? void 0 : _a3.call(t).torch) return t;
      t.stop();
      return null;
    };
    async function torcia() {
      var _a3, _b2, _c;
      if (!((_a3 = navigator.mediaDevices) == null ? void 0 : _a3.getUserMedia) || Scatto.aperto()) return null;
      let t = null;
      if (cam) {
        try {
          t = await apriCam({ deviceId: { exact: cam } });
        } catch {
        }
        if (t) return t;
      }
      try {
        t = await apriCam({ facingMode: "environment" });
      } catch (e) {
        if ((e == null ? void 0 : e.name) === "NotAllowedError") return null;
      }
      if (!t) {
        let l = [];
        try {
          l = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "videoinput" && !/front|anteriore/i.test(d.label));
        } catch {
        }
        for (const d of l) {
          try {
            t = await apriCam({ deviceId: { exact: d.deviceId } });
          } catch {
          }
          if (t) break;
        }
      }
      if (t) {
        cam = (_c = (_b2 = t.getSettings) == null ? void 0 : _b2.call(t).deviceId) != null ? _c : "";
        ricorda();
      }
      return t;
    }
    async function via(tit, chi, liv, volte = 8) {
      var _a3;
      ferma3();
      const io = ++giro;
      $("lampoT").textContent = tit;
      $("lampoC").textContent = chi;
      $("lampo").hidden = false;
      $("lampo").classList.toggle("va", !calmo);
      try {
        (_a3 = navigator.vibrate) == null ? void 0 : _a3.call(navigator, Array.from({ length: volte }, () => [420, 280]).flat());
      } catch {
      }
      for (let i = 0; i < Math.ceil(volte / 3); i++) setTimeout(() => {
        if (io === giro) Audio3.festa(liv, true);
      }, i * 2100);
      let ok = false;
      const t = await torcia();
      if (io !== giro) {
        try {
          t == null ? void 0 : t.stop();
        } catch {
        }
        return ok;
      }
      traccia = t;
      for (let i = 0; i < volte && io === giro; i++) {
        if (traccia) ok = await luce(true) || ok;
        await attendi(350);
        if (traccia) await luce(false);
        await attendi(350);
      }
      if (io === giro) ferma3();
      return ok;
    }
    function ferma3() {
      var _a3;
      giro++;
      if (traccia) {
        const t = traccia;
        traccia = null;
        Promise.resolve(t.applyConstraints({ advanced: [{ torch: false }] })).catch(() => {
        }).then(() => {
          try {
            t.stop();
          } catch {
          }
        });
      }
      try {
        (_a3 = navigator.vibrate) == null ? void 0 : _a3.call(navigator, 0);
      } catch {
      }
      $("lampo").hidden = true;
    }
    const testo = () => {
      $("festaB").textContent = si ? "Festa sul telefono: sì" : "Festa sul telefono: no";
    };
    async function accendi() {
      si = true;
      ricorda();
      testo();
      Audio3.sblocca();
      tieniAcceso(true);
      if ($("dFesta").open) $("dFesta").close();
      if ($("dTv").open) $("dTv").close();
      const t = await via("Prova!", "Alla vincita fa così", 3, 3), cosa = [navigator.vibrate ? "vibra" : "", "suona", t ? "accende la torcia" : "lampeggia lo schermo"].filter(Boolean);
      toast2("Pronto: alla vincita " + elenco(cosa) + "." + (t ? "" : " La torcia qui non è disponibile."));
    }
    $("fSi").onclick = accendi;
    $("fNo").onclick = () => {
      si = false;
      ricorda();
      testo();
      $("dFesta").close();
    };
    $("festaB").onclick = () => {
      if (!si) return accendi();
      si = false;
      ricorda();
      testo();
      ferma3();
      tieniAcceso(false);
    };
    $("lampo").onclick = ferma3;
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) ferma3();
      else if (ruolo === "tel" && si) tieniAcceso(true);
    });
    testo();
    return { ferma: ferma3, vince: (tit, chi, liv) => {
      if (si && !document.hidden) via(tit, chi, liv);
    }, chiedi: () => {
      if (si === null && !document.querySelector("dialog[open]")) apri2($("dFesta"));
      else if (si) tieniAcceso(true);
    } };
  })();
  const Rete = (() => {
    const MEMO = CHIAVE + "-filo", qui = /^http/.test(location.protocol) && !/claude/.test(location.hostname);
    const BASE = qui ? location.href.split(/[?#]/)[0].replace(/(index\.html|tv\/?)$/, "") : "https://csemprionio-afk.github.io/tombola/";
    const avvio = Date.now();
    let codice = "", rev = 0, avvT = 0;
    const impronta = (f) => f ? f.length + "." + f.slice(-14) : "";
    const ricorda = () => {
      try {
        ruolo ? localStorage.setItem(MEMO, JSON.stringify({ ruolo, codice, t: Date.now() })) : localStorage.removeItem(MEMO);
      } catch {
      }
    };
    const telefoni = /* @__PURE__ */ new Map();
    let fatti = [], coda = [], svT = 0, vetT = 0, vetI = 0;
    const ultimi = {};
    const collegati = () => [...telefoni.values()].filter((t) => Date.now() - t < 45e3).length;
    const stato = () => ({ t: "stato", r: ++rev, avvio, s: { gioc: S.gioc.map(({ foto: foto2, ...g }) => ({ ...g, f: impronta(foto2) })), estratti: S.estratti, opz: S.opz, rima: S.rima, albo: S.albo, sfide: S.sfide }, auto: autoOn, occ: occupato, vinci: $("dVinci").open ? $("vTit").textContent : "", salta: !!presenta, visti: fatti.slice(-60) });
    const avvisa = () => {
      if (ruolo !== "tv") return;
      clearTimeout(avvT);
      avvT = setTimeout(() => Filo.manda(stato()), 90);
    };
    function daTelefono(m) {
      const nuovo = !telefoni.has(m.da) || Date.now() - telefoni.get(m.da) > 45e3;
      telefoni.set(m.da, Date.now());
      if (nuovo) {
        toast2("Telefono collegato!");
        schermata();
      }
      if (m.t === "ciao") return avvisa();
      if (m.t === "dammi") {
        const g = S.gioc.find((g2) => g2.id === m.id);
        if (g == null ? void 0 : g.foto) Filo.manda({ t: "foto", id: g.id, foto: g.foto });
        return;
      }
      if (m.t !== "op" || !m.id) return;
      if (fatti.includes(m.id)) return avvisa();
      if (m.op === "cmd") {
        fatti.push(m.id);
        comando(m.c);
        avvisa();
      } else if (!coda.some((o) => o.id === m.id)) {
        coda.push(m);
        svuota();
      }
    }
    function svuota() {
      clearTimeout(svT);
      if (occupato) {
        svT = setTimeout(svuota, 300);
        return;
      }
      while (coda.length) {
        const m = coda.shift();
        fatti.push(m.id);
        try {
          applica(m);
        } catch (e) {
          console.warn(e);
        }
      }
      avvisa();
    }
    function applica(m) {
      var _a2, _b, _c, _d;
      if (m.op === "opz") {
        S.opz = sano2({ opz: { ...S.opz, ...m.opz } }).opz;
        if (!tanto()) S.rima = null;
        return cambiato2();
      }
      const chi = m.da + ((_b = m.gid) != null ? _b : (_a2 = m.g) == null ? void 0 : _a2.id);
      if (((_c = ultimi[chi]) != null ? _c : 0) > m.k) return;
      ultimi[chi] = m.k;
      if (m.op === "via") {
        S.gioc = S.gioc.filter((g2) => g2.id !== m.gid);
        return cambiato2();
      }
      if (m.op !== "gioc") return;
      const n = sano2({ gioc: [m.g] }).gioc[0];
      if (!n || !n.nome) return;
      let g = S.gioc.find((x) => x.id === n.id), prima2 = (_d = g == null ? void 0 : g.cartelle.length) != null ? _d : 0;
      if (g) {
        g.nome = n.nome;
        g.cartelle = n.cartelle;
      } else if (g = trova(n.nome)) {
        prima2 = g.cartelle.length;
        const ce = new Set(g.cartelle.map((c) => c.righe.flat().join()));
        g.cartelle.push(...n.cartelle.filter((c) => !ce.has(c.righe.flat().join())));
      } else {
        if (S.gioc.length > 39) return;
        g = n;
        S.gioc.push(g);
        toast2(`Benvenuto al tavolo: ${g.nome}!`);
      }
      if ("foto" in m.g) g.foto = n.foto;
      cambiato2();
      if (g.cartelle.length > prima2) {
        toast2(`${g.nome}: ${g.cartelle.length === 1 ? "1 cartella" : g.cartelle.length + " cartelle"} in gioco.`);
        vetrina(g.id);
      }
    }
    function comando(c) {
      if (c === "estrai") {
        if ($("dVinci").open) return $("dVinci").close();
        if (presenta) return presenta();
        if (!finita()) {
          clearTimeout(autoT);
          estrai();
        }
      } else if (c === "auto") {
        if ($("dVinci").open) $("dVinci").close();
        $("auto").onclick();
      } else if (c === "ripeti" || c === "annulla") $(c).onclick();
      else if (c === "rivincita" || c === "nuove") {
        ferma2();
        if ($("dVinci").open) $("dVinci").close();
        if (presenta) presenta();
        const via = () => occupato ? setTimeout(via, 200) : ricomincia2(c === "nuove");
        via();
      }
    }
    function vetrina(id) {
      if (ruolo !== "tv") return;
      clearTimeout(vetT);
      const l = S.gioc.filter((g2) => g2.cartelle.length), el = $("vetrina");
      if (!l.length) {
        el.innerHTML = '<p class="vuota">Dal telefono: scrivi il nome, fotografa le cartelle e compaiono qui.</p>';
        return;
      }
      const n = S.estratti.at(-1), ha = (c2) => c2.righe.flat().includes(n);
      let i = l.findIndex((g2) => g2.id === id);
      if (i < 0) i = ++vetI % l.length;
      vetI = i;
      const g = l[i], us = new Set(S.estratti);
      const c = [...g.cartelle].sort((a, b) => ha(b) - ha(a)).slice(0, 6);
      el.style.setProperty("--foglio", foglioDi(g.id));
      el.innerHTML = `<div class="testaG">${ava(g)}<h3>${esc(g.nome)}</h3><span>${g.cartelle.length > 6 ? `6 di ${g.cartelle.length} cartelle` : g.cartelle.length === 1 ? "1 cartella" : g.cartelle.length + " cartelle"}</span></div><div class="cartelle n${c.length}">${c.map((c2) => `<div class="cartella"><div class="gr">${celle(c2)}</div></div>`).join("")}</div>`;
      el.querySelectorAll("i[data-n]").forEach((e) => {
        const x = +e.dataset.n;
        if (us.has(x)) e.classList.add("si");
        if (x === n) e.classList.add("ora");
      });
      vetT = setTimeout(vetrina, 8e3);
    }
    function schermata() {
      if (ruolo !== "tv") return;
      const n = collegati(), link = BASE + "?c=" + codice;
      if ($("tvQr").dataset.c !== codice) {
        const q = qrcode(0, "M");
        q.addData(link);
        q.make();
        $("tvQr").dataset.c = codice;
        $("tvQr").innerHTML = $("tvQr2").innerHTML = q.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
        $("tvCod").textContent = $("tvCod2").textContent = codice.slice(0, 3) + " " + codice.slice(3);
      }
      $("tvInv").hidden = n > 0 || S.gioc.length > 0 && S.estratti.length > 0;
      $("tvAng").hidden = !$("tvInv").hidden;
      $("tvTel").textContent = Filo.attivo() ? n ? n === 1 ? "1 telefono collegato" : n + " telefoni collegati" : "Aspetto il primo telefono…" : "Mi collego a internet…";
      $("tvTel2").textContent = n ? n === 1 ? "1 telefono" : n + " telefoni" : "Inquadrami!";
      $("tvOk").hidden = Audio3.acceso() || !S.opz.voce;
      cambiaIntero();
    }
    let ombra = /* @__PURE__ */ new Map(), ombraOpz = "", attese = [], k = 0, vivo = 0, tvAvvio = 0, tvRev = 0, prima = true, remoto = {}, applico = false, locali = [], sceglie = 0, rimandato = false;
    const foto = {};
    const corpo = (g) => JSON.stringify([g.nome, g.cartelle]);
    const manda = (o) => {
      var _a2;
      o.quando = Date.now();
      o.volte = ((_a2 = o.volte) != null ? _a2 : 0) + 1;
      const { quando, volte, nata, ...m } = o;
      Filo.manda({ t: "op", ...m });
    };
    function op(o) {
      o = { id: Filo.caso(10), k: Date.now() * 100 + ++k % 100, nata: Date.now(), ...o };
      attese.push(o);
      manda(o);
      return o;
    }
    function cmd(c) {
      if (!collegato()) return toast2("Cerco ancora la TV: aspetta un attimo.");
      op({ op: "cmd", c });
      if (c === "estrai") {
        remoto.occ = true;
        bottoniTel();
      }
    }
    function spingi() {
      if (applico) return;
      for (const g of S.gioc) {
        const o2 = ombra.get(g.id), c = corpo(g), f = impronta(g.foto);
        if (o2 && o2.c === c && o2.f === f) continue;
        const vecchia = attese.find((a) => a.op === "gioc" && a.g.id === g.id), m = { id: g.id, nome: g.nome, cartelle: g.cartelle };
        if ((o2 == null ? void 0 : o2.f) !== f || vecchia && "foto" in vecchia.g) m.foto = g.foto;
        attese = attese.filter((a) => a !== vecchia);
        if (g.foto) foto[g.id] = g.foto;
        ombra.set(g.id, { c, f });
        op({ op: "gioc", g: m });
      }
      for (const id of [...ombra.keys()]) if (!S.gioc.some((g) => g.id === id)) {
        ombra.delete(id);
        attese = attese.filter((a) => a.op !== "gioc" || a.g.id !== id);
        op({ op: "via", gid: id });
      }
      const o = JSON.stringify(S.opz);
      if (o !== ombraOpz) {
        ombraOpz = o;
        attese = attese.filter((a) => a.op !== "opz");
        op({ op: "opz", opz: { ...S.opz } });
      }
    }
    function daTv(m) {
      var _a2, _b;
      if (m.t === "foto") {
        const g = S.gioc.find((g2) => g2.id === m.id);
        if (FOTO_OK.test((_a2 = m.foto) != null ? _a2 : "")) {
          foto[m.id] = m.foto;
          if (g && !g.foto) {
            g.foto = m.foto;
            ombra.set(g.id, { c: corpo(g), f: impronta(g.foto) });
            ridisegna();
          }
        }
        return;
      }
      if (m.t !== "stato" || m.avvio < tvAvvio || m.avvio === tvAvvio && m.r <= tvRev) return;
      const appena = !collegato();
      tvAvvio = m.avvio;
      tvRev = m.r;
      vivo = Date.now();
      attese = attese.filter((a) => !m.visti.includes(a.id));
      const x = sano2({ gioc: m.s.gioc, estratti: m.s.estratti, opz: m.s.opz, rima: m.s.rima, albo: m.s.albo, sfide: m.s.sfide }), segnoP = JSON.stringify(S.gioc.map((g) => [g.id, corpo(g), impronta(g.foto)])), eraE = S.estratti.length, erano = vinte.length, partita = JSON.stringify([S.estratti, S.opz, S.rima]);
      x.gioc.forEach((g, i) => {
        var _a3, _b2;
        const f = (_b2 = (_a3 = m.s.gioc.find((q) => String(q.id) === g.id)) == null ? void 0 : _a3.f) != null ? _b2 : "";
        if (f && impronta(foto[g.id]) === f) g.foto = foto[g.id];
        else if (f && !(chieste[g.id + f] > Date.now() - 4e3)) {
          chieste[g.id + f] = Date.now();
          Filo.manda({ t: "dammi", id: g.id });
        }
      });
      ombra = new Map(x.gioc.map((g, i) => {
        var _a3, _b2;
        return [g.id, { c: corpo(g), f: (_b2 = (_a3 = m.s.gioc.find((q) => String(q.id) === g.id)) == null ? void 0 : _a3.f) != null ? _b2 : "" }];
      }));
      ombraOpz = JSON.stringify(x.opz);
      for (const a of attese) {
        if (a.op === "gioc") {
          const y = { id: a.g.id, nome: a.g.nome, cartelle: a.g.cartelle, foto: (_b = foto[a.g.id]) != null ? _b : "" }, i = x.gioc.findIndex((g) => g.id === y.id);
          i < 0 ? x.gioc.push(y) : x.gioc[i] = y;
          ombra.set(y.id, { c: corpo(y), f: impronta(y.foto) });
        } else if (a.op === "via") {
          x.gioc = x.gioc.filter((g) => g.id !== a.gid);
          ombra.delete(a.gid);
        } else if (a.op === "opz") {
          x.opz = { ...a.opz };
          ombraOpz = JSON.stringify(x.opz);
        }
      }
      const vecchi = new Map(S.gioc.map((g) => [g.id, g]));
      x.gioc = x.gioc.map((n) => {
        const o = vecchi.get(n.id);
        if (!o) return n;
        const vc = new Map(o.cartelle.map((c) => [c.id, c]));
        o.nome = n.nome;
        o.foto = n.foto;
        o.cartelle = n.cartelle.map((c) => {
          const k2 = vc.get(c.id);
          if (!k2) return c;
          k2.righe = c.righe;
          return k2;
        });
        return o;
      });
      applico = true;
      const seq = S.seq;
      S.gioc = x.gioc;
      S.estratti = x.estratti;
      S.opz = x.opz;
      S.rima = x.rima;
      S.seq = seq;
      const vinceva = remoto.vinci;
      autoOn = !!m.auto;
      remoto = { occ: m.occ, vinci: m.vinci, salta: m.salta };
      applico = false;
      if (segnoP !== JSON.stringify(S.gioc.map((g) => [g.id, corpo(g), impronta(g.foto)]))) ridisegna();
      else if (partita !== JSON.stringify([S.estratti, S.opz, S.rima])) aggiorna2(S.estratti.length === eraE + 1);
      else bottoni2();
      if (S.estratti.length !== eraE) {
        scena == null ? void 0 : scena.sistema(S.estratti);
        if (S.estratti.length === eraE + 1) {
          const n = S.estratti.at(-1);
          scena == null ? void 0 : scena.salta(S.gioc.filter((g) => g.cartelle.some((c) => c.righe.flat().includes(n))).map((g) => g.id));
        }
      }
      if (!prima && vinte.length > erano && S.estratti.length === eraE + 1) {
        const w = vinte.at(-1), P = Regole.premi(S.opz.tino).find((p) => p.id === w.premio);
        toast2(`${P.nome}! ${elenco(nomiDi(w))}`);
      }
      if (m.vinci && !vinceva && !prima && vinte.length) {
        const w = vinte.at(-1);
        Festa.vince(m.vinci, elenco(nomiDi(w)), vinte.length);
      } else if (!m.vinci && vinceva) Festa.ferma();
      if (prima) {
        prima = false;
        setTimeout(Festa.chiedi, 900);
        if (!S.gioc.length && locali.length) {
          S.gioc = locali.map((g) => ({ ...g }));
          disegnaGiocatori2();
          salva();
          toast2("Collegato! I tuoi giocatori sono già sulla TV.");
        } else toast2("Collegato alla TV! Aggiungi giocatori e cartelle da qui.");
        if ($("dTv").open) $("dTv").close();
      }
      if (appena) barra();
    }
    const chieste = {};
    function ridisegna() {
      if (Date.now() - sceglie < 12e4) {
        rimandato = true;
        aggiorna2();
        return;
      }
      disegnaGiocatori2();
    }
    $("gioc").addEventListener("click", (e) => {
      if (ruolo === "tel" && e.target.type === "file") sceglie = Date.now();
    }, true);
    const scelta = () => {
      if (!sceglie) return;
      setTimeout(() => {
        sceglie = 0;
        if (rimandato) {
          rimandato = false;
          disegnaGiocatori2();
        }
      }, 1200);
    };
    $("gioc").addEventListener("change", scelta);
    addEventListener("focus", () => setTimeout(scelta, 2500));
    const collegato = () => Date.now() - vivo < 24e3;
    function bottoniTel() {
      const f = finita(), c = collegato();
      $("estrai").textContent = remoto.vinci ? "Continua" : remoto.salta ? "Salta" : f ? "Nuova partita" : "Estrai";
      $("estrai").disabled = !c || remoto.occ && !remoto.vinci && !remoto.salta;
      $("auto").disabled = !c || f;
      $("ripeti").disabled = !c || !S.estratti.length || remoto.occ;
      $("annulla").disabled = !c || !S.estratti.length || remoto.occ || autoOn;
      $("nuovaP").disabled = !c || !S.estratti.length;
    }
    function barra() {
      const tel2 = ruolo === "tel", c = tel2 && collegato();
      document.documentElement.classList.toggle("tel", tel2);
      $("filoBar").hidden = !tel2;
      $("filoBar").classList.toggle("ok", !!c);
      $("filoTxt").textContent = c ? "Collegato alla TV: voce e musica sono lì." : Filo.attivo() ? "Cerco la TV… controlla che il gioco sia aperto lì." : "Mi collego…";
      $("bTv").textContent = tel2 ? "TV sì" : "TV";
      if (tel2) bottoniTel();
    }
    function giro() {
      if (ruolo === "tv") {
        Filo.manda(stato());
        schermata();
      }
      if (ruolo === "tel") {
        const ora = Date.now();
        if (!collegato() || ora - ultimoCiao > 14e3) {
          ultimoCiao = ora;
          Filo.manda({ t: "ciao" });
        }
        for (const a of [...attese]) {
          if (a.op === "cmd" && ora - a.nata > 9e3) {
            attese = attese.filter((x) => x !== a);
            remoto.occ = false;
            toast2("La TV non ha risposto: riprova.");
          } else if (ora - a.quando > 2200 * Math.min(4, a.volte)) manda(a);
        }
        barra();
      }
    }
    let ultimoCiao = 0, nascosto = 0;
    const apriFilo = () => Filo.apri(codice, (m) => ruolo === "tv" ? daTelefono(m) : daTv(m), () => {
      ruolo === "tv" ? (avvisa(), schermata()) : (Filo.manda({ t: "ciao" }), barra());
    });
    function tv(c) {
      var _a2;
      if (!Filo.possibile()) return toast2("Questo schermo non riesce a collegarsi: prova con un altro browser.");
      if (document.querySelector("dialog[open]")) document.querySelector("dialog[open]").close();
      ruolo = "tv";
      codice = c || Filo.codiceNuovo();
      let x;
      try {
        x = JSON.parse(localStorage.getItem(CHIAVE + "-tv"));
      } catch {
      }
      S = sano2(x != null ? x : { opz: S.opz });
      S.bozza = null;
      ricorda();
      document.documentElement.classList.add("tv");
      $("tvStrato").hidden = false;
      disegnaGiocatori2();
      scena == null ? void 0 : scena.sistema(S.estratti);
      (_a2 = scena == null ? void 0 : scena.misura) == null ? void 0 : _a2.call(scena);
      dispatchEvent(new Event("resize"));
      schermata();
      vetrina();
      apriFilo();
      tieniAcceso(true);
    }
    function tel(c) {
      c = Filo.pulito(c);
      if (c.length !== 6) return toast2("Il codice ha 6 lettere: guardalo sulla TV.");
      if (!Filo.possibile()) return toast2("Questo telefono non riesce a collegarsi: prova con Chrome o Safari.");
      ferma2();
      Audio3.zitto();
      if (!ruolo) locali = S.gioc.filter((g) => g.cartelle.length || g.foto);
      ruolo = "tel";
      codice = c;
      prima = true;
      vivo = tvAvvio = tvRev = 0;
      attese = [];
      ombra = /* @__PURE__ */ new Map();
      S = sano2({ opz: S.opz });
      ombraOpz = JSON.stringify(S.opz);
      ricorda();
      disegnaGiocatori2();
      scena == null ? void 0 : scena.sistema([]);
      barra();
      apriFilo();
    }
    function scollega() {
      Filo.chiudi();
      ruolo = "";
      ricorda();
      location.replace(location.href.split(/[?#]/)[0].replace(/tv\/?$/, ""));
    }
    $("bTv").onclick = () => {
      if (occupato) return;
      ferma2();
      const t = ruolo === "tel";
      $("tvNo").hidden = t;
      $("tvSi").hidden = !t;
      $("tvStato").textContent = `Codice ${codice}. ${collegato() ? "La TV risponde." : "La TV non risponde ancora."}`;
      $("tvInd").textContent = BASE.replace(/^https?:\/\//, "") + "tv";
      apri2($("dTv"));
    };
    $("tvForm").onsubmit = (e) => {
      e.preventDefault();
      tel($("tvC").value);
      if (ruolo === "tel") $("dTv").close();
    };
    $("tvQuesto").onclick = () => {
      $("dTv").close();
      tv();
    };
    $("tvVia").onclick = scollega;
    $("tvChiudi").onclick = () => $("dTv").close();
    $("filoVia").onclick = () => $("bTv").onclick();
    const D = document, E = D.documentElement, intero = () => !!(D.fullscreenElement || D.webkitFullscreenElement), puoIntero = () => {
      var _a2, _b;
      return !!(E.requestFullscreen || E.webkitRequestFullscreen) && ((_b = (_a2 = D.fullscreenEnabled) != null ? _a2 : D.webkitFullscreenEnabled) != null ? _b : true);
    };
    let uscito = false, chiesto = false;
    function aTutto() {
      var _a2;
      if (ruolo !== "tv" || intero() || !puoIntero()) return;
      chiesto = true;
      try {
        const r = E.requestFullscreen ? E.requestFullscreen({ navigationUI: "hide" }) : E.webkitRequestFullscreen();
        (_a2 = r == null ? void 0 : r.catch) == null ? void 0 : _a2.call(r, () => {
        });
      } catch {
      }
    }
    const cambiaIntero = (e) => {
      if (e && !intero() && chiesto) uscito = true;
      $("tvInt").hidden = ruolo !== "tv" || intero() || !puoIntero();
    };
    for (const k2 of ["fullscreenchange", "webkitfullscreenchange"]) D.addEventListener(k2, cambiaIntero);
    $("tvInt").onclick = () => aTutto();
    addEventListener("pointerup", () => {
      if (!uscito) aTutto();
    }, true);
    addEventListener("keydown", (e) => {
      if (ruolo === "tv" && !e.repeat && (/^f$/i.test(e.key) && !e.ctrlKey && !e.metaKey || !uscito && /^(Enter| |MediaPlayPause)$/.test(e.key))) aTutto();
    }, true);
    addEventListener("keydown", (e) => {
      if (ruolo !== "tv" || !/^(Enter| |MediaPlayPause)$/.test(e.key) || e.repeat) return;
      e.preventDefault();
      const muto = !Audio3.acceso() || !$("tvOk").hidden;
      Audio3.sblocca();
      setTimeout(schermata, 500);
      if (muto && S.opz.voce || !S.gioc.some((g) => g.cartelle.length)) return;
      comando(finita() && !$("dVinci").open && !occupato ? "rivincita" : "estrai");
    }, true);
    addEventListener("click", () => {
      if (ruolo === "tv") setTimeout(schermata, 500);
    }, true);
    document.addEventListener("visibilitychange", () => {
      if (!ruolo) return;
      if (document.hidden) {
        nascosto = Date.now();
        return;
      }
      if (Date.now() - nascosto > 4e3 || !Filo.attivo()) apriFilo();
    });
    return {
      spingi,
      avvisa,
      cmd,
      vetrina,
      bottoni: () => ruolo === "tel" ? bottoniTel() : avvisa(),
      estrai: () => finita() && !remoto.vinci ? chiediNuova2() : cmd("estrai"),
      avvia() {
        if (/claude/.test(location.hostname) || typeof Filo === "undefined" || typeof qrcode === "undefined") {
          $("bTv").hidden = true;
          return;
        }
        const q = new URLSearchParams(location.search), c = Filo.pulito(q.get("c"));
        let m;
        try {
          m = JSON.parse(localStorage.getItem(MEMO));
        } catch {
        }
        if (m && Date.now() - m.t > 16 * 36e5) m = null;
        if (c.length === 6) {
          history.replaceState(null, "", location.pathname);
          tel(c);
        } else if (q.has("tv") || window.TOMBOLA_TV) tv((m == null ? void 0 : m.ruolo) === "tv" ? m.codice : "");
        else if ((m == null ? void 0 : m.ruolo) === "tel") tel(m.codice);
        else if ((m == null ? void 0 : m.ruolo) === "tv") tv(m.codice);
        setInterval(giro, 2500);
        setInterval(ricorda, 6e4);
      }
    };
  })();
  Audio3.alPronto(() => {
    disegnaGiocatori2();
  });
  avvia2();
  const senza3D = () => {
    document.documentElement.classList.add("piatto");
    $("attesa").hidden = true;
  };
  import("./scena.js?v=bf689816").then((m) => m.crea($("cv"), calmo)).then((s) => {
    scena = s;
    $("attesa").hidden = true;
    disegnaGiocatori2();
    s.sistema(S.estratti);
    s.alGuasto = () => {
      scena = null;
      senza3D();
    };
  }).catch((e) => {
    console.warn("3D", e);
    senza3D();
  });
}
