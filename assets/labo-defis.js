/* Labo — défis : panne de câble, tickets helpdesk, quiz sous-réseaux chronométré, quiz R&T. */
{
const { $, $$, esc, toast } = UI;
const { Net, sleep, toIp, maskOf, netOf, store } = LAB;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/* ---------- Sous-onglets ---------- */
const DT = [["panne", "⌁ Trouvez la panne"], ["ticket", "✉ Tickets helpdesk"], ["subq", "/ Quiz sous-réseaux"], ["quiz", "? Quiz R&T"]];
let curD = "panne";
$("#dTabs").innerHTML = DT.map(([k, l]) => `<button class="chip" role="tab" data-d="${k}" aria-pressed="${k === curD}">${l}</button>`).join("");
$$("#dTabs .chip").forEach(b => b.addEventListener("click", () => {
  curD = b.dataset.d;
  $$("#dTabs .chip").forEach(x => x.setAttribute("aria-pressed", x === b));
  $$(".dpane").forEach(p => { p.hidden = p.id !== "d-" + curD; });
  if (curD === "panne") gNet.draw();
  UI.fx($("#d-" + curD));
}));

/* ================= 1. Trouvez la panne ================= */
const G_NODES = [
  { id: "adm", x: .04, y: .5, k: "pc", name: "PC admin" }, { id: "swa", x: .22, y: .5, k: "switch", name: "SW-A" }, { id: "rh", x: .22, y: .88, k: "pc", name: "Poste RH" },
  { id: "r1", x: .42, y: .5, k: "router", name: "R1" }, { id: "swb", x: .62, y: .2, k: "switch", name: "SW-B" }, { id: "web", x: .9, y: .06, k: "server", name: "SRV-WEB" },
  { id: "dns", x: .9, y: .34, k: "server", name: "SRV-DNS" }, { id: "r2", x: .62, y: .74, k: "router", name: "R2" }, { id: "swc", x: .78, y: .74, k: "switch", name: "SW-C" },
  { id: "mail", x: .96, y: .6, k: "server", name: "SRV-MAIL" }, { id: "nas", x: .96, y: .92, k: "server", name: "NAS" }
];
const G_LINKS = [["adm", "swa"], ["swa", "rh"], ["swa", "r1"], ["r1", "swb"], ["swb", "web"], ["swb", "dns"], ["r1", "r2"], ["r2", "swc"], ["swc", "mail"], ["swc", "nas"]];
const gLog = $("#gLog"), glog = (t, c = "") => { gLog.insertAdjacentHTML("beforeend", `<span class="${c}">${esc(t)}</span>\n`); gLog.scrollTop = gLog.scrollHeight; };
let G = { round: 1, lives: 3, pings: 0, score: 0, mode: "ping", broken: null, busy: false, playing: false };
let gBest = store.get("ef-game-best", 0);
const gNet = Net($("#gStage"), $("#gSvg"), { linkClick: true, onNode: id => gPing(id), onLink: k => gFix(k) });
gNet.set(G_NODES, G_LINKS);
function hud() { $("#gRound").textContent = `${Math.min(G.round, 3)}/3`; $("#gLives").textContent = "♥".repeat(G.lives) || "0"; $("#gPings").textContent = G.pings; $("#gScore").textContent = G.score; $("#gBest").textContent = `Record : ${gBest || "—"}`; }
function setMode(m) { G.mode = m; $("#mPing").setAttribute("aria-pressed", m === "ping"); $("#mFix").setAttribute("aria-pressed", m === "fix"); $("#gStage").classList.toggle("repair", m === "fix"); $("#gCap").textContent = m === "ping" ? "Mode ping : cliquez une machine" : "Mode réparation : cliquez le câble coupé"; }
function newRound() {
  const c = G_LINKS.filter(([a, b]) => a !== "adm" && b !== "adm"), l = c[Math.floor(Math.random() * c.length)];
  G.broken = gNet.key(l[0], l[1]); G.pings = 0; gNet.status = { adm: "ok" }; gNet.linkState = {}; gNet.draw(); setMode("ping"); hud();
  glog(`\n── Manche ${G.round}/3 ── un lien est tombé. Pingez depuis le PC admin.`, "am");
}
function startGame() { G = { round: 1, lives: 3, pings: 0, score: 0, mode: "ping", broken: null, busy: false, playing: true }; gLog.innerHTML = ""; $("#gOver").classList.remove("on"); newRound(); }
function endGame(win) {
  G.playing = false; if (G.score > gBest) { gBest = G.score; store.set("ef-game-best", gBest); } hud();
  $("#oTitle").textContent = win ? "Réseau rétabli !" : "Plus de vies";
  $("#oText").textContent = win ? `Score final : ${G.score} points. Record : ${gBest}.` : `Score : ${G.score} points. La panne était sur le lien ${G.broken.replace("|", " ↔ ").toUpperCase()}.`;
  $("#oBtn").textContent = "Rejouer"; $("#gOver").classList.add("on");
}
async function gPing(id) {
  if (!G.playing || G.busy) return;
  if (G.mode !== "ping") return toast("Passez en mode ping pour tester une machine");
  if (id === "adm") return glog("Le PC admin est votre point de départ.", "dim");
  G.busy = true; G.pings++; hud();
  const n = gNet.node(id), path = gNet.path("adm", id);
  let cut = path.length;
  for (let i = 0; i < path.length - 1; i++) if (gNet.key(path[i], path[i + 1]) === G.broken) { cut = i + 1; break; }
  glog(`$ ping ${n.name}`, "dim");
  if (cut === path.length) { await gNet.travel(path, "#ffb547", .07); await gNet.travel([...path].reverse(), "#3cffa0", .07); gNet.status[id] = "ok"; glog(`✓ ${n.name} répond (${(.4 + Math.random()).toFixed(2)} ms)`, "ok"); }
  else { await gNet.travel(path.slice(0, cut), "#ffb547", .07); gNet.status[id] = "bad"; glog(`✗ ${n.name} : délai d'attente dépassé`, "er"); }
  gNet.draw(); G.busy = false;
}
async function gFix(k) {
  if (!G.playing || G.busy) return;
  if (G.mode !== "fix") return toast("Passez en mode réparation pour changer un câble");
  const [a, b] = k.split("|").map(id => gNet.node(id).name);
  if (k === G.broken) {
    const pts = Math.max(20, 100 - 12 * Math.max(0, G.pings - 1));
    G.score += pts; gNet.linkState[k] = "ok"; gNet.draw(); glog(`✚ Câble ${a} ↔ ${b} remplacé : panne réparée ! +${pts} points`, "ok");
    G.round++; hud();
    if (G.round > 3) { await sleep(700); endGame(true); } else { G.busy = true; await sleep(1200); G.busy = false; newRound(); }
  } else {
    G.lives--; gNet.linkState[k] = "bad"; gNet.draw(); hud(); glog(`✗ Le câble ${a} ↔ ${b} fonctionnait. −1 vie`, "er");
    setTimeout(() => { delete gNet.linkState[k]; gNet.draw(); }, 900);
    if (G.lives <= 0) { await sleep(600); endGame(false); }
  }
}
$("#mPing").addEventListener("click", () => setMode("ping")); $("#mFix").addEventListener("click", () => setMode("fix"));
$("#gNew").addEventListener("click", startGame); $("#oBtn").addEventListener("click", startGame);
glog("Un lien du réseau est coupé.\n1. En mode ping, cliquez des machines : celles qui ne répondent pas sont derrière la coupure.\n2. Passez en mode réparation et cliquez le câble fautif.", "dim");
hud();

/* ================= 2. Tickets helpdesk ================= */
const NAMES = ["Mme Martin (Comptabilité)", "M. Bernard (RH)", "Mme Petit (Accueil)", "M. Durand (Logistique)", "Mme Leroy (Direction)", "M. Moreau (Atelier)", "Mme Girard (Achats)"];
const TICKETS = [
  () => { const g = 1, bad = 254, ip = rnd(20, 90); return {
    t: "Plus d'Internet, mais l'imprimante marche", txt: "Depuis ce matin je n'ai plus Internet, par contre j'arrive toujours à imprimer sur l'imprimante du service.",
    tools: { "ipconfig": `Adresse IPv4 . . . : 192.168.10.${ip}\nMasque . . . . . . : 255.255.255.0\nPasserelle . . . . : 192.168.10.${bad}\nServeurs DNS . . . : 192.168.10.53`,
      "ping imprimante (192.168.10.30)": "Réponse de 192.168.10.30 : octets=32 temps<1ms TTL=64 (×4)",
      "ping 192.168.10.1 (routeur)": "Réponse de 192.168.10.1 : octets=32 temps=1ms TTL=255 (×4)",
      [`ping 192.168.10.${bad}`]: "Délai d'attente de la demande dépassé. (×4)",
      "tracert 8.8.8.8": `1  *  *  *  Délai d'attente dépassé\n2  *  *  *  Délai d'attente dépassé` },
    ok: "La passerelle par défaut est fausse : la remettre à 192.168.10.1", bad: ["Le câble réseau est défectueux", "Le serveur DNS est en panne", "Le pilote de la carte réseau est à réinstaller"],
    why: `Le réseau local fonctionne (l'imprimante répond) mais la passerelle configurée, .${bad}, n'existe pas. Le vrai routeur est en .${g}.` }; },
  () => ({
    t: "Les sites web ne s'ouvrent plus", txt: "Aucun site ne s'ouvre dans le navigateur, mais bizarrement Teams fonctionne encore.",
    tools: { "ipconfig": "Adresse IPv4 . . . : 192.168.10.44\nMasque . . . . . . : 255.255.255.0\nPasserelle . . . . : 192.168.10.1\nServeurs DNS . . . : 192.168.10.53", "ping 8.8.8.8": "Réponse de 8.8.8.8 : octets=32 temps=12ms TTL=117 (×4)",
      "ping www.google.fr": "La requête Ping n'a pas pu trouver l'hôte www.google.fr.", "nslookup www.google.fr": "DNS request timed out.\n    timeout was 2 seconds.\nServeur :  UnKnown\nAddress:  192.168.10.53", "ping 192.168.10.53": "Délai d'attente de la demande dépassé. (×4)" },
    ok: "Le serveur DNS 192.168.10.53 ne répond plus : relancer le service ou basculer sur le DNS secondaire", bad: ["La passerelle par défaut est mal configurée", "Le pare-feu bloque le port 443", "L'adresse IP du poste est en conflit"],
    why: "Internet répond par IP (8.8.8.8) : le routage fonctionne. Seule la résolution de noms échoue, car le serveur DNS est injoignable." }),
  () => ({
    t: "Pas de réseau au nouveau poste", txt: "On vient de brancher un nouveau PC dans la salle de réunion, il n'a accès à rien.",
    tools: { "ipconfig": "Adresse IPv4 autoconfigurée : 169.254.12.7\nMasque . . . . . . : 255.255.0.0\nPasserelle . . . . : (aucune)", "ipconfig /renew": "Une erreur s'est produite lors du renouvellement de l'interface Ethernet :\nimpossible de contacter votre serveur DHCP.",
      "show interfaces status (switch)": "Fa0/14  connected  20  a-full  a-100  10/100BaseTX", "console du serveur DHCP": "Étendue 192.168.20.0/24 (VLAN 20)\nAdresses utilisées : 200 / 200 (100 %)\nDurée du bail : 8 jours" },
    ok: "L'étendue DHCP du VLAN 20 est pleine : l'agrandir ou réduire la durée des baux", bad: ["Le port du switch est dans le mauvais VLAN", "Le câble est débranché", "Il faut fixer une adresse en 169.254.x.x"],
    why: "Une adresse en 169.254.x.x (APIPA) signifie que le DHCP n'a pas répondu. Le port est bon (connecté, VLAN 20) : le serveur n'a simplement plus d'adresse libre." }),
  () => { const port = rnd(5, 20); return {
    t: "Plus rien depuis mon changement de bureau", txt: "J'ai déménagé dans le bureau d'à côté ce matin et je n'accède plus aux dossiers RH ni à Internet.",
    tools: { "ipconfig": "Adresse IPv4 . . . : 192.168.10.88\nMasque . . . . . . : 255.255.255.0\nPasserelle . . . . : 192.168.10.1", "fiche du service RH": "Réseau RH : VLAN 20 — 192.168.20.0/24",
      "show vlan brief (switch)": `10  COMPTA    active  Fa0/2, Fa0/3, Fa0/${port}\n20  RH        active  Fa0/6, Fa0/7, Fa0/8`, "show mac address-table (switch)": `10   3c52.821a.9b44   DYNAMIC   Fa0/${port}` },
    ok: `Le port Fa0/${port} est dans le VLAN 10 (Compta) : le passer en VLAN 20`, bad: ["Le DHCP du VLAN 20 est en panne", "Il faut redémarrer le routeur", "Le poste a un virus"],
    why: `Le poste a reçu une adresse du réseau Compta (192.168.10.x) au lieu du réseau RH : sa nouvelle prise arrive sur le port Fa0/${port}, configuré en VLAN 10.` }; },
  () => ({
    t: "« Câble réseau débranché »", txt: "Mon PC affiche une croix rouge sur l'icône réseau avec le message « câble réseau débranché ».",
    tools: { "ipconfig": "Carte Ethernet Ethernet :\n   Statut du média. . . : Média déconnecté", "show interfaces status (switch)": "Fa0/9   notconnect  10  auto  auto  10/100BaseTX\nFa0/10  connected   10  a-full a-100 10/100BaseTX",
      "inspection visuelle": "La LED de la carte réseau est éteinte. Le cordon passe sous la roulette du fauteuil.", "plan de brassage": "Prise murale B-12 → panneau P2-09 → switch Fa0/9" },
    ok: "Problème physique : remplacer le cordon réseau (puis vérifier la prise B-12)", bad: ["Le port Fa0/9 est dans le mauvais VLAN", "Le DHCP n'a plus d'adresses", "La passerelle est mauvaise"],
    why: "« Média déconnecté », LED éteinte et port notconnect : aucun signal en couche 1. On commence toujours par le bas du modèle OSI." }),
  () => { const ip = rnd(40, 80); return {
    t: "La connexion coupe par moments", txt: `Windows m'affiche un « conflit d'adresse IP » et le réseau se coupe plusieurs fois par jour.`,
    tools: { "ipconfig /all": `DHCP activé . . . : Non\nAdresse IPv4 . . . : 192.168.10.${ip} (fixée à la main)\nAdresse physique . : 3C-52-82-1A-4F-07`, "arp -a": `192.168.10.${ip}   a4-bb-6d-20-11-9c   dynamique`,
      "observateur d'événements": `Conflit d'adresse IP avec le système a4:bb:6d:20:11:9c pour 192.168.10.${ip}.`, "console DHCP": `Bail : 192.168.10.${ip} → IMPR-RDC (a4:bb:6d:20:11:9c)` },
    ok: "Adresse en double : repasser le poste en DHCP (ou lui donner une IP hors de l'étendue)", bad: ["Le switch est saturé", "Le câble est défectueux", "Le serveur DNS est en panne"],
    why: `L'utilisateur a fixé 192.168.10.${ip} à la main, mais le DHCP a donné la même adresse à l'imprimante IMPR-RDC.` }; },
  () => ({
    t: "Je ne vois pas le serveur de fichiers", txt: "J'accède à Internet et aux PC de mes collègues proches, mais pas au serveur de fichiers 192.168.10.200.",
    tools: { "ipconfig": "Adresse IPv4 . . . : 192.168.10.37\nMasque . . . . . . : 255.255.255.128\nPasserelle . . . . : 192.168.10.1", "ping 192.168.10.200": "Délai d'attente de la demande dépassé. (×4)",
      "ping 192.168.10.12 (collègue)": "Réponse de 192.168.10.12 : octets=32 temps<1ms TTL=128 (×4)", "route print": "Destination  Masque           Passerelle\n0.0.0.0      0.0.0.0          192.168.10.1\n192.168.10.0 255.255.255.128  On-link" },
    ok: "Le masque est faux : le remettre à 255.255.255.0", bad: ["Le serveur de fichiers est éteint", "La passerelle est mauvaise", "Le port du switch est désactivé"],
    why: "Avec un /25, le poste croit que 192.168.10.200 est sur un autre réseau et l'envoie à la passerelle au lieu de le joindre directement. Avec le bon /24, tout est en local." })
];
let K;
function newTickets() { K = { list: shuffle(TICKETS).slice(0, 5).map(f => f()), i: 0, act: 0, okN: 0, score: 0, answered: false }; K.list.forEach(t => { t.opts = shuffle([t.ok, ...t.bad]); t.user = NAMES[rnd(0, NAMES.length - 1)]; t.id = rnd(4100, 4999); }); showTicket(); }
function kHud() { $("#kNum").textContent = `${Math.min(K.i + 1, 5)}/5`; $("#kAct").textContent = K.act; $("#kOk").textContent = K.okN; $("#kScore").textContent = K.score; }
function showTicket() {
  if (K.i >= K.list.length) {
    const best = Math.max(store.get("ef-ticket-best", 0), K.score); store.set("ef-ticket-best", best);
    $("#kCard").innerHTML = `<p class="eyebrow">// fin de journée</p><h3>${K.okN}/5 tickets résolus</h3><p style="color:var(--muted)">Score : <b style="color:var(--cy)">${K.score}</b> points · record : ${best}</p><button class="btn primary" id="kAgain">Nouvelle journée</button>`;
    $("#kTools").innerHTML = ""; $("#kFix").innerHTML = ""; $("#kLog").textContent = "";
    $("#kAgain").addEventListener("click", newTickets); kHud(); return;
  }
  const t = K.list[K.i]; K.act = 0; K.answered = false;
  $("#kCard").innerHTML = `<div class="tid"><span>Ticket #${t.id}</span><span class="prio">priorité normale</span></div><h3>${esc(t.t)}</h3><blockquote>« ${esc(t.txt)} »</blockquote><p class="who">${esc(t.user)}</p>`;
  $("#kTools").innerHTML = Object.keys(t.tools).map(k => `<button data-k="${esc(k)}">${esc(k)}</button>`).join("");
  $("#kLog").innerHTML = `<span class="dim">Lancez des outils de diagnostic. Moins vous en utilisez, plus le ticket rapporte.</span>\n`;
  $("#kFix").innerHTML = t.opts.map((o, i) => `<button data-i="${i}">${esc(o)}</button>`).join("");
  $$("#kTools button").forEach(b => b.addEventListener("click", () => {
    if (K.answered) return;
    if (!b.classList.contains("on")) { K.act++; b.classList.add("on"); kHud(); }
    $("#kLog").insertAdjacentHTML("beforeend", `<span class="cy">C:\\&gt; ${esc(b.dataset.k)}</span>\n${esc(t.tools[b.dataset.k])}\n\n`); $("#kLog").scrollTop = $("#kLog").scrollHeight;
  }));
  $$("#kFix button").forEach(b => b.addEventListener("click", () => {
    if (K.answered) return; K.answered = true;
    const good = t.opts[+b.dataset.i] === t.ok;
    $$("#kFix button").forEach(x => { if (t.opts[+x.dataset.i] === t.ok) x.classList.add("good"); });
    if (!good) b.classList.add("wrong");
    const pts = good ? (K.act === 0 ? 40 : Math.max(40, 100 - 15 * Math.max(0, K.act - 2))) : 0;
    if (good) { K.okN++; K.score += pts; }
    $("#kFix").insertAdjacentHTML("beforeend", `<p class="expl" style="padding:12px 14px;border-radius:10px;background:rgba(34,229,255,.06);color:var(--muted);font-size:15px"><b style="color:${good ? "var(--ok)" : "var(--red)"}">${good ? `Ticket résolu : +${pts} points.` : "Mauvais diagnostic."}</b> ${esc(t.why)}${!good || K.act ? "" : " (Diagnostiquer sans outil, c'est risqué : 40 points seulement.)"}</p><button class="btn primary" id="kNext" style="justify-self:start">${K.i < 4 ? "Ticket suivant →" : "Voir le bilan"}</button>`);
    $("#kNext").addEventListener("click", () => { K.i++; showTicket(); });
    kHud();
  }));
  kHud();
}
newTickets();

/* ================= 3. Quiz sous-réseaux chronométré ================= */
const Q = { on: false, time: 60, ok: 0, streak: 0, cur: null, timer: null };
let qBest = store.get("ef-subq-best", 0);
const QT = [
  ["Adresse réseau", (ip, c) => toIp(netOf(ip, c))],
  ["Adresse de broadcast", (ip, c) => toIp((netOf(ip, c) | (~maskOf(c) >>> 0)) >>> 0)],
  ["Nombre d'hôtes utilisables", (ip, c) => String(2 ** (32 - c) - 2)],
  ["Masque en décimal pointé", (ip, c) => toIp(maskOf(c))]
];
function qIntro() {
  $("#qBest").textContent = qBest || "—";
  $("#qBox").innerHTML = `<p class="eyebrow">// 60 secondes</p><h3>Combien de sous-réseaux pouvez-vous calculer ?</h3><p style="color:var(--muted)">Adresse réseau, broadcast, nombre d'hôtes ou masque : répondez le plus vite possible. Entrée pour valider, « Passer » si vous séchez.</p><button class="btn primary" id="qStart" style="justify-self:start">Démarrer</button>`;
  $("#qStart").addEventListener("click", qStart);
}
function qStart() {
  Object.assign(Q, { on: true, time: 60, ok: 0, streak: 0 }); qHud();
  $("#qBox").innerHTML = `<p class="eyebrow" id="qType"></p><div class="q" id="qQ"></div><div class="qrow"><input id="qIn" autocomplete="off" spellcheck="false" inputmode="decimal" aria-label="Votre réponse"><button class="btn primary" id="qOkBtn">Valider</button><button class="btn ghost" id="qSkip">Passer</button></div><p class="fb" id="qFb" aria-live="polite"></p>`;
  $("#qIn").addEventListener("keydown", e => { if (e.key === "Enter") qCheck(); });
  $("#qOkBtn").addEventListener("click", qCheck);
  $("#qSkip").addEventListener("click", () => { $("#qFb").className = "fb er"; $("#qFb").textContent = `Réponse : ${Q.cur.a}`; Q.streak = 0; qHud(); qNext(); });
  qNext(); $("#qIn").focus();
  clearInterval(Q.timer); Q.timer = setInterval(() => { Q.time--; qHud(); if (Q.time <= 0) qEnd(); }, 1000);
}
function qNext() {
  const c = rnd(17, 30), ip = ((rnd(1, 223) << 24) | (rnd(0, 255) << 16) | (rnd(0, 255) << 8) | rnd(1, 254)) >>> 0, t = QT[rnd(0, 3)];
  Q.cur = { a: t[1](ip, c) };
  $("#qType").textContent = "// " + t[0].toLowerCase(); $("#qQ").textContent = `${toIp(ip)}/${c}`; $("#qIn").value = "";
}
function qCheck() {
  if (!Q.on) return;
  const v = $("#qIn").value.trim().replace(/\s/g, "");
  if (!v) return;
  if (v === Q.cur.a) { Q.ok++; Q.streak++; $("#qFb").className = "fb ok"; $("#qFb").textContent = Q.streak >= 3 ? `Juste ! Série de ${Q.streak}` : "Juste !"; qNext(); }
  else { Q.streak = 0; $("#qFb").className = "fb er"; $("#qFb").textContent = `Non : c'était ${Q.cur.a}`; qNext(); }
  qHud();
}
function qHud() { $("#qTime").textContent = Q.time; $("#qOk").textContent = Q.ok; $("#qStreak").textContent = Q.streak; $("#qBest").textContent = qBest || "—"; }
function qEnd() {
  clearInterval(Q.timer); Q.on = false;
  const rec = Q.ok > qBest; if (rec) { qBest = Q.ok; store.set("ef-subq-best", qBest); }
  $("#qBox").innerHTML = `<p class="eyebrow">// temps écoulé</p><h3>${Q.ok} bonne${Q.ok > 1 ? "s" : ""} réponse${Q.ok > 1 ? "s" : ""}${rec ? " : nouveau record !" : ""}</h3><p style="color:var(--muted)">Astuce : pour un /26, le pas est de 64 (256 − 192) ; les réseaux commencent à .0, .64, .128, .192.</p><button class="btn primary" id="qStart" style="justify-self:start">Rejouer</button>`;
  $("#qStart").addEventListener("click", qStart); qHud();
}
qIntro();

/* ================= 4. Quiz R&T ================= */
const QUIZ = [
  ["Quel port utilise SSH par défaut ?", ["22", "23", "21", "443"], "Telnet utilise le 23, mais il transmet tout en clair : on lui préfère SSH sur le port 22."],
  ["À quelle couche du modèle OSI travaille un routeur ?", ["3 — Réseau", "2 — Liaison", "4 — Transport", "1 — Physique"], "Le routeur décide du chemin à partir des adresses IP, qui sont de couche 3."],
  ["Quel protocole trouve l'adresse MAC qui correspond à une adresse IP ?", ["ARP", "DNS", "DHCP", "ICMP"], "ARP envoie en broadcast « qui a cette IP ? » et la machine concernée répond avec sa MAC."],
  ["Combien d'hôtes utilisables dans un /26 ?", ["62", "64", "30", "126"], "2^(32−26) = 64 adresses, moins l'adresse réseau et le broadcast : 62."],
  ["Quel port utilise HTTPS ?", ["443", "80", "8080", "53"], "HTTP utilise le 80, HTTPS (HTTP chiffré par TLS) le 443."],
  ["Quel service attribue automatiquement une adresse IP aux postes ?", ["DHCP", "DNS", "NAT", "SNMP"], "DHCP suit l'échange DORA : Discover, Offer, Request, Ack."],
  ["Sur quel port écoute un serveur DNS ?", ["53", "67", "25", "110"], "Le DNS utilise le port 53, en UDP pour les requêtes classiques et en TCP pour les transferts de zone."],
  ["Quelle norme étiquette les VLAN sur un lien trunk ?", ["IEEE 802.1Q", "IEEE 802.11", "IEEE 802.3af", "IEEE 802.1X"], "802.1Q ajoute 4 octets dans la trame Ethernet, dont un identifiant de VLAN sur 12 bits."],
  ["Laquelle de ces adresses est privée (RFC 1918) ?", ["172.20.5.4", "172.32.1.1", "11.0.0.1", "192.169.1.1"], "Les plages privées sont 10.0.0.0/8, 172.16.0.0/12 (172.16 à 172.31) et 192.168.0.0/16."],
  ["Quelle affirmation sur TCP est juste ?", ["Il établit une connexion et acquitte les données", "Il est plus léger qu'UDP", "Il ne garantit pas l'ordre des paquets", "Il fonctionne en couche 3"], "TCP ouvre une connexion (SYN, SYN-ACK, ACK), numérote et acquitte les segments : c'est fiable, mais plus lourd qu'UDP."],
  ["Quel protocole utilise la commande ping ?", ["ICMP", "UDP", "ARP", "TCP"], "Ping envoie un ICMP Echo Request et attend un Echo Reply."],
  ["Quel masque correspond à un /20 ?", ["255.255.240.0", "255.255.255.240", "255.255.248.0", "255.255.224.0"], "20 bits à 1 : 255.255 pour les 16 premiers, puis 11110000 = 240."],
  ["Quel outil permet de superviser un parc et d'alerter en cas de panne ?", ["Zabbix", "Wireshark", "PuTTY", "GNS3"], "Zabbix collecte des métriques (souvent via agents ou SNMP) et déclenche des alertes. Je l'ai déployé en SAÉ 502."],
  ["Dans la fibre FTTH, que désigne le « H » ?", ["Home : la fibre va jusqu'au logement", "Hub : la fibre s'arrête au répartiteur", "High speed : le très haut débit", "Hybrid : fibre et cuivre"], "Fiber To The Home : la fibre arrive jusque chez l'abonné, contrairement au FTTB (building) ou au FTTO (office)."]
];
let Z;
function zStart() { Z = { qs: shuffle(QUIZ).slice(0, 10).map(([q, opts, e]) => ({ q, good: opts[0], opts: shuffle(opts), e })), i: 0, res: [] }; zShow(); }
function zShow() {
  const prog = `<div class="qprog">${Z.qs.map((_, k) => `<i class="${Z.res[k] === true ? "ok" : Z.res[k] === false ? "ko" : k === Z.i ? "cur" : ""}"></i>`).join("")}</div>`;
  if (Z.i >= Z.qs.length) {
    const n = Z.res.filter(Boolean).length, best = Math.max(store.get("ef-quiz-best", 0), n); store.set("ef-quiz-best", best);
    $("#zBox").innerHTML = prog + `<p class="eyebrow">// résultat</p><h3>${n}/10 ${n >= 8 ? "— excellent !" : n >= 5 ? "— pas mal du tout" : "— à réviser"}</h3><p style="color:var(--muted)">Record : ${best}/10</p><button class="btn primary" id="zAgain" style="justify-self:start">Rejouer</button>`;
    $("#zAgain").addEventListener("click", zStart); return;
  }
  const q = Z.qs[Z.i];
  $("#zBox").innerHTML = prog + `<p class="eyebrow">// question ${Z.i + 1} sur 10</p><h3>${esc(q.q)}</h3><div class="opts">${q.opts.map((o, k) => `<button data-k="${k}">${esc(o)}</button>`).join("")}</div><div id="zAfter"></div>`;
  $$("#zBox .opts button").forEach(b => b.addEventListener("click", () => {
    if (Z.res[Z.i] !== undefined) return;
    const ok = q.opts[+b.dataset.k] === q.good; Z.res[Z.i] = ok;
    $$("#zBox .opts button").forEach(x => { x.disabled = true; if (q.opts[+x.dataset.k] === q.good) x.classList.add("good"); });
    if (!ok) b.classList.add("wrong");
    $("#zAfter").innerHTML = `<p class="expl"><b style="color:${ok ? "var(--ok)" : "var(--red)"}">${ok ? "Exact." : "Raté."}</b> ${esc(q.e)}</p><button class="btn primary" id="zNext" style="margin-top:12px">${Z.i < 9 ? "Question suivante →" : "Voir le résultat"}</button>`;
    $("#zNext").addEventListener("click", () => { Z.i++; zShow(); }); $("#zNext").focus();
  }));
}
zStart();
LAB.onShow.defis = () => gNet.draw();
}
