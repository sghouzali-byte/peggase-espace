/* PEGGASE · démonstration CRM (expert) et Mon espace (client), direction artistique du 10/12/2026.
   Catalogue réel (window.PG_RES, window.PG_LOTS, relevé window.PG_MAJ). Clients, échanges, rendez-vous et prix saisis = DONNÉES FICTIVES.
   Aucune authentification, aucun envoi, aucun serveur : l'état est gardé dans ce navigateur seulement. */
(function () {
  "use strict";
  var d = document, w = window, app = d.getElementById("app");
  var RES = w.PG_RES || [], LOTS = w.PG_LOTS || {}, MAJ = w.PG_MAJ || "";
  var KEY = "peggase-demo-v5";
  var TY = ["Studio", "T2", "T3", "T4", "T5"];
  var REEL = w.PEGGASE_REEL || null;
  var EXPN = REEL ? REEL.expert.nom : "Samir GHOUZALI", EXPI = REEL ? REEL.expert.img : "img/samir.jpg", MOI = REEL ? REEL.moi.prenom : "Samir";
  var PLANS = REEL ? REEL.plans : { "92-01|A404": "img/plan-92-01-A404.webp", "93-01|083": "img/plan-93-01-083.webp" };
  var STEPS = [
    { k: "sel", t: "Sélectionner", o: "Choisir le logement qui correspond à votre projet et à votre budget.", a: ["Critères et budget validés", "Propositions étudiées", "Logement retenu"], docs: ["Récapitulatif de vos critères", "Propositions de votre expert"] },
    { k: "fin", t: "Financer", o: "Valider votre plan de financement et les aides possibles (PTZ, TVA réduite, BRS…).", a: ["Simulation de financement", "Étude de votre capacité d'emprunt", "Accord de principe de la banque", "Offre de prêt reçue"], docs: ["Simulation de financement", "Liste des pièces à fournir", "Accord de principe"] },
    { k: "sec", t: "Sécuriser", o: "Réserver votre logement, puis signer l'acte chez le notaire.", a: ["Contrat de réservation signé", "Dépôt de garantie versé", "Acte authentique signé chez le notaire"], docs: ["Contrat de réservation", "Notice descriptive", "Projet d'acte"] },
    { k: "per", t: "Personnaliser", o: "Choisir vos options et vos finitions avec le promoteur.", a: ["Choix des options et finitions", "Échange avec l'architecte d'intérieur"], docs: ["Catalogue des options", "Avenant de personnalisation"] },
    { k: "rec", t: "Réceptionner", o: "Recevoir votre logement et lever les éventuelles réserves.", a: ["Visite de pré-livraison", "Remise des clés", "Levée des réserves"], docs: ["Procès-verbal de livraison", "Liste des réserves"] }
  ];
  var GUIDE = [
    ["qual", "Qualification", "Dossier de Sophie M., onglet Projet : vérifiez ses critères et enregistrez."],
    ["rech", "Recherche", "Onglet Recherche : le catalogue réel est filtré selon ses critères."],
    ["sel", "Sélection", "Ajoutez 2 ou 3 logements à la sélection."],
    ["prop", "Proposition", "Onglet Proposition : prix confirmé, case de vérification, avantages, limites."],
    ["notif", "Notification", "Transmettez, puis passez en vue client : la cloche s'allume."],
    ["plan", "Plans", "Côté client : ouvrez « Plan du logement » ou la perspective."],
    ["quest", "Question", "Côté client : posez une question sur un logement."],
    ["rep", "Réponse", "Vue expert, Messagerie : répondez (la note interne reste invisible)."],
    ["suivi", "Suivi", "Onglet Suivi : cochez une action et faites avancer l'étape."]
  ];

  /* ---------- Fraîcheur du catalogue (règle PEGGASE du 04/12/2026) ---------- */
  function age() { var p = MAJ.split("/"); if (p.length < 3) return 99; return Math.floor((Date.now() - new Date(+p[2], +p[1] - 1, +p[0]).getTime()) / 864e5); }
  var AGE = age();
  function dispo() { return AGE >= 8 ? "Disponibilité à confirmer" : "Disponible au " + MAJ; }
  function des(r) { return AGE >= 10 ? "Prix sur demande" : "dès " + eur(r.min); }

  /* ---------- État ---------- */
  function steps(n, partial) { return STEPS.map(function (s, i) { return { st: i < n ? "fait" : i === n ? "cours" : "afaire", done: i < n ? s.a.map(function (_, j) { return j; }) : i === n ? (partial || []) : [] }; }); }
  function firstLot(ref, ty) { var L = LOTS[ref] || []; for (var i = 0; i < L.length; i++) if (!ty || String(L[i][1]).indexOf(ty) === 0) return ref + "|" + L[i][0]; return L[0] ? ref + "|" + L[0][0] : ""; }
  function fresh() {
    var now = Date.now(), cKey = firstLot("78-01", "T4") || firstLot("78-05", "T4");
    var S = {
      v: "crm", dev: "desk", r: "dash", tab: "projet", cr: "home", cid: "D-1024", ptab: "det", psel: null, cmp: [], lotFav: [], q: "",
      g: {}, dossiers: [
        { id: "D-1024", nom: "Sophie M.", ini: "SM", type: "Résidence principale", origine: "Formulaire Contact · « Acheter un logement neuf »", at: now - 864e5 * 2,
          crit: { zone: "Île-de-France", deps: ["92", "93", "94"], ty: ["T3"], budget: 420000, surf: 60, ext: true, park: true, liv: "2029", usage: "Habiter" },
          stage: "recherche", qual: false, sel: [], steps: steps(0), ev: [{ at: now - 864e5 * 2, t: "Demande reçue depuis le site" }] },
        { id: "D-1031", nom: "Karim B.", ini: "KB", type: "Investissement locatif", origine: "Fiche résidence 77-01 · « Recevoir la grille et les plans »", at: now - 864e5,
          crit: { zone: "Île-de-France", deps: ["77"], ty: ["T2"], budget: 230000, surf: 0, ext: false, park: false, liv: "", usage: "Investir" },
          stage: "recherche", qual: false, sel: [], steps: steps(0), ev: [{ at: now - 864e5, t: "Demande reçue depuis une fiche résidence" }] },
        { id: "D-0987", nom: "Claire D.", ini: "CD", type: "Résidence principale", origine: "Recommandation (parrainage)", at: now - 864e5 * 20,
          crit: { zone: "Île-de-France", deps: ["78"], ty: ["T4"], budget: 380000, surf: 80, ext: true, park: true, liv: "", usage: "Habiter" },
          stage: "reserve", qual: true, sel: [], retenu: cKey, steps: steps(2, [0]), ev: [{ at: now - 864e5 * 3, t: "Contrat de réservation signé" }, { at: now - 864e5 * 9, t: "Accord de principe de la banque reçu" }] }
      ],
      props: [], threads: [], nC: {}, nE: [{ at: now - 3600e3, t: "Nouvelle demande : Sophie M.", go: ["dossier", "D-1024"] }],
      tasks: [{ id: 1, dos: "D-1024", t: "Qualifier le projet de Sophie M.", due: now + 864e5, who: MOI, done: false }, { id: 2, dos: "D-1031", t: "Envoyer la grille de 77-01 à Karim B.", due: now + 864e5 * 2, who: MOI, done: false }, { id: 3, dos: "D-0987", t: "Relancer Claire D. pour la notice signée", due: now - 864e5, who: MOI, done: false }],
      rdv: [{ id: 1, dos: "D-0987", at: now + 864e5 * 8, mode: "Chez le notaire", obj: "Signature de l'acte authentique", st: "confirme" }],
      favs: { "D-1024": ["92-01", "93-01"], "D-1031": ["77-01"], "D-0987": ["78-01"] }
    };
    if (cKey) S.props.push({ id: "P-100", dos: "D-0987", lots: [{ key: cKey, prix: "379000", verif: true, obs: "Logement retenu lors du rendez-vous.", plus: "Grand séjour, extérieur", moins: "", rep: "interesse", st: "reserve", offre: "" }], msg: "Voici le logement retenu ensemble.", sent: now - 864e5 * 15, seen: now - 864e5 * 15, fict: true });
    S.dossiers.forEach(function (D) { S.nC[D.id] = []; });
    return S;
  }
  /* Scénario « dossiers renseignés » : même catalogue réel, échanges et prix fictifs, pour juger le rendu en conditions d'usage. */
  function full() {
    var S = fresh(), now = Date.now(), H = 36e5, J = 864e5;
    var So = S.dossiers[0], Ka = S.dossiers[1];
    function pickLots(D, n) { var seen = {}, out = []; matches(D).forEach(function (x) { if (out.length < n && !seen[x.r.ref]) { seen[x.r.ref] = 1; out.push(x.key); } }); return out; }
    So.qual = true; So.steps = steps(1, [0, 1]); So.ev = [{ at: now - 2 * H, t: "Simulation de financement réalisée" }, { at: now - 26 * H, t: "Proposition P-101 consultée" }, { at: now - 2 * J, t: "Proposition P-101 transmise (3 logements)" }, { at: now - 5 * J, t: "Qualification enregistrée" }, { at: now - 6 * J, t: "Demande reçue depuis le site" }];
    var L = pickLots(So, 3), px = ["389000", "402000", "415000"], plus = ["Grand séjour, extérieur plein sud", "Dernier étage, belle hauteur sous plafond", "Résidence au calme, proche des transports"], moins = ["Livraison un peu plus tardive", "Cuisine ouverte uniquement", "Parking en sus selon le lot"];
    if (L.length) S.props.push({ id: "P-101", dos: So.id, fict: true, sent: now - 2 * J, seen: now - 26 * H, msg: "Bonjour Sophie, voici trois logements qui correspondent à votre projet, vérifiés auprès des promoteurs ce matin. Je reste disponible pour en parler.", lots: L.map(function (k, i) { return { key: k, prix: px[i], verif: true, plus: plus[i], moins: moins[i], obs: ["Le meilleur rapport surface et prix de la sélection.", "Très bel étage, à visiter rapidement.", "Une alternative solide si le calendrier compte moins."][i], rep: i === 0 ? "interesse" : "", st: i === 0 ? "option" : "", optUntil: i === 0 ? now + 6 * J : 0, offre: "" }; }) });
    var l0 = L[0] ? lot(L[0]) : null, r0 = l0 ? res(l0.ref) : null;
    if (l0) {
      var ctx0 = "Proposition P-101 · " + r0.ville + " · lot " + l0.lot;
      S.threads.push({ id: "T1", dos: So.id, ctx: ctx0, msgs: [{ f: "cl", t: "Bonjour Samir, le stationnement est-il en sous-sol ? Et peut-on avoir le plan du logement ?", at: now - 25 * H }, { f: "int", t: "Vérifier avec le promoteur si la place est boxable.", at: now - 24 * H }, { f: "ex", t: "Bonjour Sophie, oui, la place est en sous-sol et incluse dans le prix. Le plan du logement est maintenant dans votre espace, onglet Plans et documents.", at: now - 23 * H }, { f: "cl", t: "Parfait, merci. Ce logement me plaît beaucoup.", at: now - 22 * H }] });
    }
    S.threads.push({ id: "T2", dos: So.id, ctx: "Mon projet", uC: true, msgs: [{ f: "cl", t: "Pouvons-nous faire un point sur mon financement et le PTZ ?", at: now - 5 * H }, { f: "cl", t: "Je vous joins ma simulation bancaire.", att: { n: "simulation-banque.pdf", s: 184320, t: "application/pdf" }, at: now - 5 * H + 6e4 }, { f: "int", t: "Vérifier l'éligibilité PTZ avant le rendez-vous.", at: now - 4 * H }, { f: "ex", t: "Bien sûr. J'ai organisé un échange avec notre courtière partenaire. Vous le retrouvez dans vos rendez-vous.", at: now - 2 * H }] });
    S.rdv.push({ id: 2, dos: So.id, at: now + 8 * J, mode: "Visio", obj: "Échange financement avec notre courtière partenaire", st: "confirme" }, { id: 3, dos: So.id, at: now + 3 * J, mode: "Au bureau (Paris 1er)", obj: "Visite du lot " + (l0 ? l0.lot : ""), st: "confirme" });
    S.nC[So.id] = [{ at: now - 2 * H, t: "Votre expert vous a répondu : Mon projet", go: ["cr", "msgs"], read: false }, { at: now - 2 * H, t: "Votre suivi a avancé : Simulation de financement", go: ["cr", "suivi"], read: false }, { at: now - 2 * J, t: "Nouvelle proposition de votre expert : 3 logement(s)", go: ["cr", "props"], read: true }];
    S.lotFav = ["D-1024:P-101:0"]; S.cmp = ["P-101:0", "P-101:1"]; S.psel = "P-101:0";
    Ka.qual = true; Ka.ev.unshift({ at: now - 4 * H, t: "Qualification enregistrée" });
    var K = pickLots(Ka, 2);
    if (K.length) S.props.push({ id: "P-102", dos: Ka.id, fict: true, sent: now - 3 * H, seen: 0, msg: "Bonjour Karim, voici deux T2 adaptés à un investissement locatif.", lots: K.map(function (k, i) { return { key: k, prix: ["189000", "198500"][i], verif: true, plus: "Bonne demande locative", moins: "", obs: "", rep: "" }; }) });
    S.threads.push({ id: "T3", dos: Ka.id, ctx: "Mon projet", uE: true, msgs: [{ f: "cl", t: "Bonjour, quel loyer peut-on espérer pour un T2 à Melun ?", at: now - 50 * 6e4 }] });
    S.rdv.push({ id: 4, dos: Ka.id, at: now + 2 * J + 4 * H, mode: "Téléphone", obj: "Point investissement locatif", st: "demande" });
    S.tasks = [{ id: 1, dos: So.id, t: "Envoyer le plan du lot " + (l0 ? l0.lot : "") + " à Sophie M.", due: now - 20 * H, who: MOI, done: true }, { id: 2, dos: Ka.id, t: "Répondre à Karim B. sur le loyer estimé", due: now + 2 * H, who: MOI, done: false }, { id: 3, dos: "D-0987", t: "Relancer Claire D. pour la notice signée", due: now - J, who: MOI, done: false }, { id: 4, dos: Ka.id, t: "Confirmer le rendez-vous de Karim B.", due: now + J, who: MOI, done: false }, { id: 5, dos: So.id, t: "Qualifier le projet de Sophie M.", due: now - 5 * J, who: MOI, done: true }];
    S.nC[So.id].unshift({ at: now - 20 * H, t: "Votre expert a posé une option sur le lot " + (l0 ? l0.lot : ""), go: ["cr", "props"], read: true });
    S.nE = [{ at: now - 50 * 6e4, t: "Karim B. pose une question · Mon projet", go: ["dossier", Ka.id, "echanges"], read: false }, { at: now - 22 * H, t: "Sophie M. souhaite le lot " + (l0 ? l0.lot : ""), go: ["dossier", So.id, "proposition"], read: true }];
    "qual rech sel prop notif plan quest rep".split(" ").forEach(function (k) { S.g[k] = now; });
    S.scen = "full";
    return S;
  }
  var S;
  if (REEL) S = REEL.etat; else { try { S = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { S = null; }
  if (!S || !S.dossiers) S = full(); }
  function save() { if (REEL) { REEL.enregistrer(S); return; } try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* stockage indisponible : la démonstration continue sans mémoire */ } }

  /* ---------- Outils ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function eur(n) { n = +n; return n ? Math.round(n).toLocaleString("fr-FR").replace(/[\s  ]/g, " ") + " €" : "—"; }
  function m2(n) { return String(n).replace(".", ",") + " m²"; }
  function dt(t) { var x = new Date(t); return x.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) + " à " + x.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", " h "); }
  function day(t) { return new Date(t).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }); }
  function ago(t) { var m = Math.round((Date.now() - t) / 6e4); if (m < 1) return "À l'instant"; if (m < 60) return "Il y a " + m + " min"; var h = Math.round(m / 60); if (h < 24) return "Il y a " + h + " h"; var j = Math.round(h / 24); return j === 1 ? "Hier" : "Il y a " + j + " j"; }
  function ic(p) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + p + "</svg>"; }
  var I = {
    home: ic('<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>'), folder: ic('<path d="M3.5 6.5h6l2 2h9v10.5h-17Z"/>'),
    bld: ic('<rect x="5" y="3.5" width="14" height="17" rx="1.2"/><path d="M8.5 7.5h2M13.5 7.5h2M8.5 11h2M13.5 11h2M8.5 14.5h2M13.5 14.5h2M10.5 20.5v-3h3v3"/>'),
    send: ic('<path d="M21 3 10 14M21 3l-7 18-4-7-7-4Z"/>'), msg: ic('<path d="M4 5.5h16v10.5H10l-5 4v-4H4Z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"/>'),
    task: ic('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>'), doc: ic('<path d="M7 3.5h7l4 4V20.5H6V4.5Z"/><path d="M14 3.5V8h4M9 12.5h6M9 16h6"/>'),
    chart: ic('<path d="M4 20h16M7 16.5v-5M12 16.5V7M17 16.5v-8"/>'), cog: ic('<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'),
    layers: ic('<path d="m12 3.5 9 4.5-9 4.5-9-4.5Z"/><path d="m3 12 9 4.5 9-4.5M3 16l9 4.5 9-4.5"/>'), bell: ic('<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
    heart: ic('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z"/>'), cal: ic('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>'),
    search: ic('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'), plan: ic('<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M3.5 12H11V3.5M11 16v4.5M15 12h5.5"/>'),
    plus: ic('<path d="M12 5v14M5 12h14"/>'), check: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>'), x: ic('<path d="m6 6 12 12M18 6 6 18"/>'), lock: ic('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'),
    user: ic('<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>'), users: ic('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 4.5a3 3 0 0 1 0 6M21 20c0-2.6-1.6-4.6-4-5.3"/>'),
    pin: ic('<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>'), arrow: ic('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    edit: ic('<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>'), phone: ic('<path d="M6.5 3.5h3l1.5 4.5-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4.5 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z"/>'),
    mail: ic('<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>'), star: ic('<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9Z"/>'),
    shield: ic('<path d="M12 3.5 19 6v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6Z"/><path d="m9 12 2 2 4-4"/>'), key: ic('<circle cx="8" cy="15" r="4"/><path d="m11 12 8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>'),
    coins: ic('<ellipse cx="12" cy="6.5" rx="7" ry="3"/><path d="M5 6.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5M5 11.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>'), bed: ic('<path d="M3.5 18.5v-11M3.5 14h17v4.5M20.5 14v-3a2.5 2.5 0 0 0-2.5-2.5h-7V14"/><circle cx="7" cy="11" r="1.8"/>'),
    scale: ic('<path d="M12 4v16M7 20h10M5 7h14M5 7l-2.5 6a2.5 2.5 0 0 0 5 0Zm14 0-2.5 6a2.5 2.5 0 0 0 5 0Z"/>'), eye: ic('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>'),
    stairs: ic('<path d="M4 19.5h4v-4h4v-4h4v-4h4"/>'), sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
    car: ic('<path d="M5 16.5v2M19 16.5v2M3.5 16.5V12l2-5h13l2 5v4.5Z"/><path d="M3.5 12h17M7 14.3h.01M17 14.3h.01"/>'), hand: ic('<path d="m3 12 4-4 4 1 3-2 7 6-3 3"/><path d="m7 8 5 5M10 15.5l2 2M12.5 13l2.5 2.5M3 12l6 6"/>'),
    target: ic('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>'), pulse: ic('<path d="M3 12h4l2-5 4 10 2-5h6"/>'), dl: ic('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'), clip: ic('<path d="M20 11.5 12.5 19a5 5 0 0 1-7-7l8-8a3.3 3.3 0 0 1 4.7 4.7l-8 8a1.7 1.7 0 0 1-2.4-2.4l7.3-7.3"/>'), dots: ic('<path d="M6 12h.01M12 12h.01M18 12h.01"/>'),
    help: ic('<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.5M12 17h.01"/>'), spark: ic('<path d="M12 3c.6 4.3 2.7 6.4 7 7-4.3.6-6.4 2.7-7 7-.6-4.3-2.7-6.4-7-7 4.3-.6 6.4-2.7 7-7Z"/>')
  };
  var LOGO = '<svg viewBox="0 -4 539 76" aria-hidden="true"><use href="#peg-logo"/></svg>';
  function res(ref) { for (var i = 0; i < RES.length; i++) if (RES[i].ref === ref) return RES[i]; return null; }
  function lot(key) { if (!key) return null; var p = key.split("|"), L = LOTS[p[0]] || []; for (var i = 0; i < L.length; i++) if (L[i][0] === p[1]) return { ref: p[0], lot: L[i][0], typo: L[i][1], surf: L[i][2], etage: L[i][3], bat: L[i][4], orient: L[i][5], ext: L[i][6], park: L[i][7] }; return null; }
  function dos(id) { for (var i = 0; i < S.dossiers.length; i++) if (S.dossiers[i].id === id) return S.dossiers[i]; return null; }
  function me() { return dos(S.cid) || S.dossiers[0]; }
  function first(D) { return D.nom.split(" ")[0]; }
  function toast(t) { var x = d.createElement("div"); x.className = "toast"; x.setAttribute("role", "status"); x.textContent = t; d.body.appendChild(x); setTimeout(function () { x.remove(); }, 2800); }
  function notifC(id, t, go) { (S.nC[id] = S.nC[id] || []).unshift({ at: Date.now(), t: t, go: go, read: false }); }
  function notifE(t, go) { S.nE.unshift({ at: Date.now(), t: t, go: go, read: false }); }
  function ev(D, t) { D.ev.unshift({ at: Date.now(), t: t }); }
  function mark(k) { if (!S.g[k]) S.g[k] = Date.now(); }
  function threadsOf(id) { return S.threads.filter(function (t) { return t.dos === id; }); }
  function unreadE() { return S.threads.filter(function (t) { return t.uE; }).length; }
  function unreadNE() { return S.nE.filter(function (n) { return !n.read; }).length; }
  function unreadC(D) { return (S.nC[D.id] || []).filter(function (n) { return !n.read; }).length; }
  function propsOf(id) { return S.props.filter(function (p) { return p.dos === id; }); }
  function sentOf(id) { return propsOf(id).filter(function (p) { return p.sent; }); }
  function itemsOf(D) { var a = []; sentOf(D.id).forEach(function (p) { p.lots.forEach(function (x, i) { var l = lot(x.key); if (l) a.push({ p: p, i: i, x: x, l: l, r: res(l.ref), k: p.id + ":" + i }); }); }); return a; }
  function curStep(D) { var c = 0; D.steps.forEach(function (s, i) { if (s.st === "cours") c = i; }); if (D.steps.every(function (s) { return s.st === "fait"; })) c = 4; return c; }
  function pct(D, i) { var n = STEPS[i].a.length; return D.steps[i].st === "fait" ? 100 : Math.round(D.steps[i].done.length / n * 100); }
  function stageLabel(s) { return { recherche: "En recherche", selection: "Logement sélectionné", reserve: "Réservation en cours", livraison: "En attente de livraison" }[s] || s; }
  function rdvOf(id) { return S.rdv.filter(function (r) { return r.dos === id; }).sort(function (a, b) { return a.at - b.at; }); }
  function retained(D) { if (D.retenu) return D.retenu; var it = itemsOf(D).filter(function (x) { return x.x.rep === "interesse"; }); return it.length ? it[it.length - 1].x.key : ""; }
  function newProps(D) { return itemsOf(D).filter(function (x) { return !x.p.seen; }).length; }
  function demoLbl(t) { return '<span class="demo-l">' + I.lock + (t || "Fictif") + "</span>"; }

  /* ---------- Rendu général ---------- */
  function render() {
    var gi = 0; for (; gi < GUIDE.length; gi++) if (!S.g[GUIDE[gi][0]]) break;
    var h = REEL ? REEL.barre(S, esc, I, stageLabel) : '<div class="demo"><span class="tag">' + I.lock + "Démonstration privée · données fictives</span>" +
      '<div class="seg" role="group" aria-label="Environnement"><button data-v="crm" aria-pressed="' + (S.v === "crm") + '">CRM expert</button><button data-v="cli" aria-pressed="' + (S.v === "cli") + '">Mon espace client</button></div>' +
      (S.v === "cli" ? '<label class="sr" for="cid">Client affiché</label><select id="cid" data-cid>' + S.dossiers.map(function (D) { return '<option value="' + D.id + '"' + (D.id === S.cid ? " selected" : "") + ">" + esc(D.nom) + " · " + esc(stageLabel(D.stage)) + "</option>"; }).join("") + '</select><div class="seg" role="group" aria-label="Appareil"><button data-dev="desk" aria-pressed="' + (S.dev === "desk") + '">Ordinateur</button><button data-dev="phone" aria-pressed="' + (S.dev === "phone") + '">Téléphone</button></div>' : "") +
      '<span class="sp"></span><label class="sr" for="scen">Scénario</label><select id="scen" data-scen><option value="full"' + (S.scen === "full" ? " selected" : "") + '>Dossiers renseignés</option><option value="guide"' + (S.scen !== "full" ? " selected" : "") + '>Parcours guidé (vierge)</option></select><button class="lnk" data-reset>Recommencer</button></div>';
    if (!REEL) h += '<nav class="guide" aria-label="Parcours de démonstration"><b>Parcours</b>' + GUIDE.map(function (g, i) { return '<button data-guide="' + i + '" class="' + (S.g[g[0]] ? "done" : i === gi ? "cur" : "") + '"><i>' + (S.g[g[0]] ? "✓" : i + 1) + "</i>" + g[1] + "</button>"; }).join("") +
      '<span class="hint">' + (gi < GUIDE.length ? GUIDE[gi][2] : "Parcours complet : client et expert partagent le même dossier.") + "</span></nav>";
    h += '<div class="stage">' + (S.v === "crm" ? crm() : cli()) + "</div>";
    h += dialogs();
    app.innerHTML = h;
    bind();
  }

  /* =========================================================
     CRM EXPERT
     ========================================================= */
  function crm() {
    if (S.r.indexOf("dossier:") === 0) S.nE.forEach(function (n) { if (n.go && n.go[0] === "dossier" && "dossier:" + n.go[1] === S.r && (n.go[2] || "projet") === S.tab) n.read = true; });
    if (S.r === "msgs") S.nE.forEach(function (n) { if (n.go && n.go[2] === "echanges") n.read = true; });
    var main = S.r === "dash" ? dash() : S.r === "dossiers" ? dossiers(false) : S.r === "prospects" ? dossiers(true) : S.r.indexOf("dossier:") === 0 ? dossier(dos(S.r.slice(8))) : S.r === "catalogue" ? catalogue() : S.r === "props" ? propsList() : S.r === "msgs" ? msgs() : S.r === "rdv" ? rdvPage() : S.r === "tasks" ? '<div class="card">' + taskList(S.tasks) + "</div>" : S.r === "stats" ? stats() : S.r === "admin" ? admin() : null;
    var openT = S.tasks.filter(function (t) { return !t.done; }).length;
    var nav = [["dash", I.home, "Tableau de bord"], ["dossiers", I.users, "Dossiers clients"], ["prospects", I.user, "Prospects", S.dossiers.filter(function (D) { return !D.qual; }).length, "c"], ["catalogue", I.bld, "Catalogue immobilier"], ["props", I.send, "Propositions"], ["msgs", I.msg, "Messagerie", unreadE()], ["rdv", I.cal, "Rendez-vous", S.rdv.filter(function (r) { return r.st === "demande"; }).length], ["tasks", I.task, "Tâches et relances", openT, "c"], ["docs", I.folder, "Documents", 0, 0, "simulé"], ["stats", I.chart, "Statistiques"]];
    var cur = S.r.indexOf("dossier:") === 0 ? "dossiers" : S.r;
    var h = '<div class="shell crm" style="--side-img:url(img/r92-02.webp)"><aside class="side" aria-label="Menu du CRM"><a class="brand" href="#" data-noop aria-label="PEGGASE, CRM professionnel">' + LOGO + "<small>CRM professionnel</small></a>" +
      nav.map(function (n) { return navBtn("data-r", n, cur); }).join("") + "<hr>" + navBtn("data-r", ["admin", I.cog, "Administration"], cur) + '</aside><div style="min-width:0;display:flex;flex-direction:column"><div class="mtop crmtop"><a class="brand" href="#" data-noop aria-label="PEGGASE, CRM professionnel">' + LOGO + '<small>CRM PROFESSIONNEL</small></a><span class="sp"></span><button class="ico" data-bellE aria-label="Notifications">' + I.bell + (unreadNE() ? "<b>" + unreadNE() + "</b>" : "") + '</button></div><main class="main" style="flex:1">';
    h += '<div class="top"><div><h1>' + ({ dash: "Bonjour " + MOI + ",", dossiers: "Dossiers clients", prospects: "Prospects", catalogue: "Catalogue immobilier", props: "Propositions", msgs: "Messagerie", rdv: "Rendez-vous", tasks: "Tâches et relances", docs: "Documents", stats: "Statistiques", admin: "Administration" }[cur] || "Dossier client") + "</h1>" +
      (S.r === "dash" ? "<p>Voici la synthèse de votre activité immobilière.</p>" : "") + '</div><div class="qs"><label class="sr" for="qs">Rechercher</label>' + I.search + '<input id="qs" data-qs placeholder="Rechercher un client, une ville, une référence…" autocomplete="off" value="' + esc(S.q) + '"><div class="dd" id="qsd" hidden></div></div><span class="sp"></span>' +
      '<button class="ico" data-bellE aria-label="Notifications (' + unreadNE() + ' non lues)">' + I.bell + (unreadNE() ? "<b>" + unreadNE() + "</b>" : "") + "</button>" + (S.bellE ? bellE() : "") +
      '<span class="me"><img src="' + EXPI + '" alt=""><span><b>' + esc(REEL ? (REEL.moi.prenom + " " + (REEL.moi.nom || "").charAt(0) + ".") : "Samir G.") + '</b>' + (REEL ? REEL.roleLabel : "Expert immobilier") + '</span></span></div>';
    if (main !== null) h += main;
    else h += '<div class="card"><p class="empty">Module prévu, non construit dans cette démonstration. Les documents clients exigent un stockage privé et une connexion sécurisée : rien n\'est stocké ici.</p></div>';
    return h + '</main><nav class="mnav" aria-label="Navigation du CRM">' + [["dash", I.home, "Accueil"], ["dossiers", I.users, "Dossiers"], ["msgs", I.msg, "Messages", unreadE()], ["rdv", I.cal, "Agenda"], ["tasks", I.task, "Tâches", S.tasks.filter(function (t) { return !t.done; }).length]].map(function (n) { return '<button class="' + (cur === n[0] ? "on" : "") + '" data-r="' + n[0] + '">' + n[1] + n[2] + (n[3] ? '<span class="n">' + n[3] + "</span>" : "") + "</button>"; }).join("") + "</nav></div></div>";
  }
  function navBtn(attr, n, cur) { return '<button class="nv' + (cur === n[0] ? " on" : "") + '" ' + attr + '="' + n[0] + '"' + (cur === n[0] ? ' aria-current="page"' : "") + ">" + n[1] + "<span>" + n[2] + "</span>" + (n[3] ? '<span class="n' + (n[4] ? " c" : "") + '">' + n[3] + "</span>" : n[5] ? '<span class="sim">' + n[5] + "</span>" : "") + "</button>"; }
  function bellE() { return '<div class="pop" style="right:150px"><h3>Notifications</h3>' + (S.nE.length ? S.nE.slice(0, 7).map(function (n, i) { return '<button class="' + (n.read ? "" : "unr") + '" data-ne="' + i + '">' + esc(n.t) + "<small>" + ago(n.at) + "</small></button>"; }).join("") : '<p class="empty">Rien de nouveau.</p>') + "</div>"; }
  function status(D) {
    var q = threadsOf(D.id).filter(function (t) { return t.uE; }).length;
    if (q) return '<span class="pill fr">' + I.msg + "Question reçue</span>";
    if (D.stage === "reserve") return '<span class="pill ok">' + I.check + "Réservation</span>";
    if (itemsOf(D).some(function (x) { return x.x.rep === "interesse"; })) return '<span class="pill fr">' + I.heart + "Logement souhaité</span>";
    if (sentOf(D.id).length) return '<span class="pill bl">' + I.send + "Proposition envoyée</span>";
    return D.qual ? '<span class="pill cp">' + I.search + "À proposer</span>" : '<span class="pill cp">' + I.cal + "À qualifier</span>";
  }
  function lastAt(D) { var t = D.ev[0] ? D.ev[0].at : D.at; threadsOf(D.id).forEach(function (th) { th.msgs.forEach(function (m) { if (m.at > t) t = m.at; }); }); return t; }
  function rowDos(D) { return '<li class="click" data-r="dossier:' + D.id + '"><span class="av">' + esc(D.ini) + '</span><div class="t"><b>' + esc(D.nom) + "</b><small>" + esc(D.type) + " · " + esc(D.crit.ty.join(", ")) + " · " + esc(D.crit.deps.join(", ")) + " · " + eur(D.crit.budget) + "</small></div>" + status(D) + '<span class="w">' + ago(lastAt(D)) + "</span></li>"; }
  function dash() {
    var sent = S.props.filter(function (p) { return p.sent; }).length, rdvN = S.rdv.length, resa = S.dossiers.filter(function (D) { return D.stage === "reserve"; }).length;
    var nLots = Object.keys(LOTS).reduce(function (a, k) { return a + LOTS[k].length; }, 0), nRes = RES.filter(function (r) { return (LOTS[r.ref] || []).length; }).length;
    var pri = S.dossiers.slice().sort(function (a, b) { return lastAt(b) - lastAt(a); });
    var feed = []; S.dossiers.forEach(function (D) { D.ev.forEach(function (e) { feed.push({ at: e.at, t: e.t + " · " + D.nom }); }); }); feed.sort(function (a, b) { return b.at - a.at; });
    var items = []; S.props.forEach(function (p) { if (p.sent) items = items.concat(p.lots); });
    var answered = items.filter(function (x) { return x.rep; }).length, rate = items.length ? Math.round(answered / items.length * 100) : 0;
    var vals = [S.dossiers.length, sent, rdvN, resa], mx = Math.max.apply(null, vals.concat([1]));
    var C = 2 * Math.PI * 52;
    return '<div class="kpis"><button class="kpi dark" style="--kimg:url(img/r92-03.webp)" data-r="dossiers"><span class="kic">' + I.users + "</span><span><b>" + S.dossiers.length + "</b><span>Dossiers actifs</span><small>Données fictives</small></span></button>" +
      '<button class="kpi" data-r="props"><span class="kic">' + I.send + "</span><span><b>" + sent + "</b><span>Propositions envoyées</span><small>Depuis le CRM</small></span></button>" +
      '<button class="kpi" data-r="rdv"><span class="kic">' + I.cal + "</span><span><b>" + rdvN + "</b><span>Rendez-vous</span><small>" + S.rdv.filter(function (r) { return r.st === "demande"; }).length + " à confirmer</small></span></button>" +
      '<button class="kpi" data-r="dossiers"><span class="kic">' + I.hand + "</span><span><b>" + resa + "</b><span>Réservations en cours</span><small>Statut posé par l'expert</small></span></button></div>" +
      '<div class="g mt gd1"><div class="card"><div class="ch"><h2>' + I.star + 'Mes dossiers prioritaires</h2><span class="sp"></span><button class="more" data-r="dossiers">Tous les dossiers ' + I.arrow + '</button></div><ul class="rows">' + pri.map(rowDos).join("") + "</ul></div>" +
      '<div class="card"><div class="ch"><h2>' + I.cal + 'Mes rendez-vous</h2><span class="sp"></span><button class="more" data-r="rdv">Agenda ' + I.arrow + "</button></div>" + rdvList(S.rdv.slice().sort(function (a, b) { return a.at - b.at; }).slice(0, 3), true) + "</div>" +
      '<div class="card"><div class="ch"><h2>' + I.task + "Tâches et relances (" + S.tasks.filter(function (t) { return !t.done; }).length + ')</h2></div>' + taskList(S.tasks.slice().sort(function (a, b) { return a.done - b.done || a.due - b.due; }).slice(0, 5)) + "</div></div>" +
      '<div class="g mt gd2"><div class="quick">' +
      '<button class="qa" data-r="catalogue"><span class="kic">' + I.bld + "</span>Rechercher un bien" + I.arrow.replace('class="i"', 'class="i ar"') + "</button>" +
      '<button class="qa hot" data-go=\'["dossier","D-1024","recherche"]\'><span class="kic">' + I.plus + "</span>Créer une proposition" + I.arrow.replace('class="i"', 'class="i ar"') + "</button>" +
      '<button class="qa" data-dlg="prospect"><span class="kic">' + I.user + "</span>Nouveau prospect" + I.arrow.replace('class="i"', 'class="i ar"') + "</button>" +
      '<button class="qa" data-dlg="rdvE"><span class="kic">' + I.cal + "</span>Planifier un rendez-vous" + I.arrow.replace('class="i"', 'class="i ar"') + "</button>" +
      '<button class="qa" data-r="docs"><span class="kic">' + I.folder + "</span>Ajouter un document" + I.arrow.replace('class="i"', 'class="i ar"') + "</button></div>" +
      '<div class="card"><div class="ch"><h2>' + I.pulse + 'Dernières activités</h2></div><ul class="rows feed" style="list-style:none;margin:0;padding:0">' + feed.slice(0, 4).map(function (f) { return "<li>" + I.spark + "<span>" + esc(f.t) + "</span><small>" + ago(f.at) + "</small></li>"; }).join("") + "</ul></div></div>" +
      '<div class="g mt gd3"><div class="card"><div class="ch"><h2>' + I.chart + 'Mon activité <small style="font-weight:500;color:var(--muted);font-size:12.5px">calculée sur la démonstration</small></h2></div><div class="bars">' + vals.map(function (v) { return "<div><b>" + v + '</b><i style="height:' + Math.max(4, Math.round(v / mx * 120)) + 'px"></i></div>'; }).join("") + '</div><div class="blab"><span>Dossiers</span><span>Propositions</span><span>RDV</span><span>Réservations</span></div><div style="height:14px"></div></div>' +
      '<div class="card"><div class="ch"><h2>' + I.target + 'Réponses aux propositions</h2></div><div class="cb ring"><svg viewBox="0 0 120 120" role="img" aria-label="' + rate + ' % des logements proposés ont reçu une réponse"><circle cx="60" cy="60" r="52" fill="none" stroke="#F4EDE0" stroke-width="10"/><circle cx="60" cy="60" r="52" fill="none" stroke="#C21868" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (C * rate / 100).toFixed(1) + " " + C.toFixed(1) + '" transform="rotate(-90 60 60)"/><text x="60" y="67" text-anchor="middle" font-size="24" font-weight="800" fill="#102B72" font-family="Manrope">' + rate + ' %</text></svg><div class="nums"><div><b>' + items.length + "</b><small>Logements proposés</small></div><div><b>" + answered + "</b><small>Réponses du client</small></div><div><b>" + items.filter(function (x) { return x.rep === "interesse"; }).length + "</b><small>Logements souhaités</small></div></div></div></div>" +
      '<button class="cat" style="--kimg:url(img/r95-02.webp)" data-r="catalogue"><span class="pill">Catalogue réel</span><b>' + nLots + " logements dans " + nRes + " résidences</b><small>Relevé du " + MAJ + " · " + dispo() + "</small><span class=\"go\">" + I.arrow + "</span></button></div>";
  }
  function rdvList(a, expert) {
    if (!a.length) return '<p class="empty">Aucun rendez-vous pour l\'instant.</p>';
    return a.map(function (r) { var x = new Date(r.at), D = dos(r.dos); return '<div class="rdv"><div class="d"><small>' + x.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "") + "</small><b>" + x.getDate() + "</b><small>" + x.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "") + '</small></div><div class="t"><b>' + esc(r.obj) + (expert ? " · " + esc(D.nom) : "") + "</b><small>" + esc(r.mode) + " · " + x.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", " h ") + "</small></div>" + (r.st === "demande" ? (expert ? '<button class="btn sm" data-rok="' + r.id + '">Confirmer</button>' : '<span class="pill cp">Demandé</span>') : '<span class="pill ok">Confirmé</span>') + "</div>"; }).join("");
  }
  function taskList(a) {
    if (!a.length) return '<p class="empty">Aucune tâche.</p>';
    return a.map(function (t) { var late = !t.done && t.due < Date.now(); return '<label class="chk' + (t.done ? " d" : "") + (late ? " late" : "") + '"><input type="checkbox" data-tdone="' + t.id + '"' + (t.done ? " checked" : "") + "><span>" + esc(t.t) + "</span><small>" + (late ? "En retard" : new Date(t.due).toDateString() === new Date().toDateString() ? "Aujourd'hui" : new Date(t.due).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })) + "</small></label>"; }).join("");
  }
  function dossiers(onlyP) {
    var a = S.dossiers.filter(function (D) { return !onlyP || !D.qual; });
    return '<div class="card"><div class="ch"><h2>' + (onlyP ? "Demandes à qualifier" : "Prospects et acquéreurs") + '</h2><span class="sp"></span><button class="btn sm" data-dlg="prospect">' + I.plus + "Nouveau prospect</button></div>" + (a.length ? '<ul class="rows">' + a.map(rowDos).join("") + "</ul>" : '<p class="empty">Aucune demande à qualifier.</p>') + '</div><p class="note mt">Chaque demande du site crée un dossier avec son origine. Tous les dossiers affichés ici sont fictifs.</p>';
  }

  function dossier(D) {
    if (!D) return '<p class="empty">Dossier introuvable.</p>';
    var tabs = [["projet", "Projet"], ["recherche", "Recherche"], ["proposition", "Proposition"], ["echanges", "Échanges", threadsOf(D.id).filter(function (t) { return t.uE; }).length], ["suivi", "Suivi d'acquisition"], ["historique", "Historique"]];
    var h = '<p class="crumb"><button data-r="dossiers">Dossiers clients</button> › ' + esc(D.nom) + '</p><div class="card"><div class="ch" style="border:0"><span class="av">' + esc(D.ini) + '</span><div><h2>' + esc(D.nom) + " " + demoLbl("Données fictives") + '</h2><small style="color:var(--muted)">' + esc(D.type) + " · " + esc(stageLabel(D.stage)) + " · origine : " + esc(D.origine) + '</small></div><span class="sp"></span>' + status(D) + '<button class="btn gh sm" data-task="' + D.id + '">' + I.plus + 'Relance</button><button class="btn gh sm" data-dlg="rdvE">' + I.cal + "Rendez-vous</button></div></div>" +
      '<div class="tabs" role="tablist">' + tabs.map(function (t) { return '<button role="tab" aria-selected="' + (S.tab === t[0]) + '" class="' + (S.tab === t[0] ? "on" : "") + '" data-tab="' + t[0] + '">' + t[1] + (t[2] ? '<span class="n">' + t[2] + "</span>" : "") + "</button>"; }).join("") + '</div><div style="height:16px"></div>';
    if (S.tab === "projet") h += tProjet(D);
    else if (S.tab === "recherche") h += tRecherche(D);
    else if (S.tab === "proposition") h += tProposition(D);
    else if (S.tab === "echanges") h += tEchanges(D, true);
    else if (S.tab === "suivi") h += tSuivi(D);
    else h += '<div class="card"><ul class="rows feed" style="list-style:none;margin:0;padding:0">' + D.ev.map(function (e) { return "<li>" + I.spark + "<span>" + esc(e.t) + "</span><small>" + dt(e.at) + "</small></li>"; }).join("") + "</ul></div>";
    return h;
  }
  function tProjet(D) {
    var c = D.crit;
    return '<div class="g g2"><div class="card"><div class="ch"><h2>Critères et qualification</h2></div><div class="cb"><form id="qual" class="fg">' + critFields(c) +
      '</form><div style="margin-top:14px;display:flex;gap:10px;align-items:center"><button class="btn" data-qual="' + D.id + '">' + I.check + "Enregistrer la qualification</button>" + (D.qual ? '<span class="pill ok">' + I.check + "Qualifié</span>" : "") + "</div></div></div>" +
      '<div class="card"><div class="ch"><h2>Contexte</h2></div><div class="cb" style="display:grid;gap:10px"><p class="note ch2"><b>Origine :</b> ' + esc(D.origine) + '.</p><p style="margin:0;font-size:13px">Les critères viennent du formulaire du site. L\'expert les corrige ici, sans rien ressaisir ailleurs. Le client les voit dans « Mon projet ».</p><p style="margin:0;font-size:13px"><b>Favoris du client :</b> ' + ((S.favs[D.id] || []).map(function (k) { var r = res(k); return r ? esc(r.ville) + " (" + k + ")" : ""; }).join(", ") || "aucun") + "</p></div></div></div>";
  }
  function critFields(c) {
    return '<div class="f"><label for="q-usage">Projet</label><select id="q-usage" name="usage">' + ["Habiter", "Investir"].map(function (u) { return "<option" + (c.usage === u ? " selected" : "") + ">" + u + "</option>"; }).join("") + "</select></div>" +
      '<div class="f"><label for="q-bud">Budget maximum (€)</label><input id="q-bud" name="budget" inputmode="numeric" value="' + c.budget + '"></div>' +
      '<div class="f"><span class="lab">Départements</span><div class="chips" data-multi="deps">' + ["75", "77", "78", "91", "92", "93", "94", "95"].map(function (x) { return '<button type="button" aria-pressed="' + (c.deps.indexOf(x) > -1) + '" data-val="' + x + '">' + x + "</button>"; }).join("") + "</div></div>" +
      '<div class="f"><span class="lab">Typologies</span><div class="chips" data-multi="ty">' + TY.map(function (x) { return '<button type="button" aria-pressed="' + (c.ty.indexOf(x) > -1) + '" data-val="' + x + '">' + x + "</button>"; }).join("") + "</div></div>" +
      '<div class="f"><label for="q-surf">Surface minimum (m²)</label><input id="q-surf" name="surf" inputmode="numeric" value="' + (c.surf || "") + '"></div>' +
      '<div class="f"><span class="lab">Souhaits</span><div class="chips"><button type="button" data-flag="ext" aria-pressed="' + !!c.ext + '">Extérieur</button><button type="button" data-flag="park" aria-pressed="' + !!c.park + '">Parking</button></div></div>';
  }
  function readCrit(f, c) {
    c.usage = f.usage.value; c.budget = +String(f.budget.value).replace(/[^\d]/g, "") || 0; c.surf = +String(f.surf.value).replace(/[^\d]/g, "") || 0;
    c.deps = [].map.call(f.querySelectorAll('[data-multi="deps"] [aria-pressed="true"]'), function (b) { return b.dataset.val; });
    c.ty = [].map.call(f.querySelectorAll('[data-multi="ty"] [aria-pressed="true"]'), function (b) { return b.dataset.val; });
    c.ext = f.querySelector('[data-flag="ext"]').getAttribute("aria-pressed") === "true"; c.park = f.querySelector('[data-flag="park"]').getAttribute("aria-pressed") === "true";
  }
  function matches(D) {
    var c = D.crit, out = [];
    RES.forEach(function (r) {
      if (r.zone !== "idf") return;
      if (c.deps.length && c.deps.indexOf(r.dep) < 0) return;
      if (c.budget && r.min && r.min > c.budget) return;
      (LOTS[r.ref] || []).forEach(function (a) {
        var t = String(a[1]).split(" ")[0];
        if (c.ty.length && c.ty.indexOf(t) < 0) return;
        if (c.surf && (a[2] || 0) < c.surf) return;
        if (c.ext && !a[6]) return;
        if (c.park && !a[7]) return;
        out.push({ r: r, a: a, key: r.ref + "|" + a[0] });
      });
    });
    return out;
  }
  function tRecherche(D) {
    var m = matches(D), by = {};
    m.forEach(function (x) { (by[x.r.ref] = by[x.r.ref] || { r: x.r, l: [] }).l.push(x); });
    var G = Object.keys(by).map(function (k) { return by[k]; });
    return '<div class="g g2"><div class="card"><div class="ch"><h2>' + m.length + " logements dans " + G.length + ' résidences</h2><span class="sp"></span><span class="pill bl">Catalogue réel · relevé ' + MAJ + '</span></div><div class="cb" style="padding-bottom:4px"><p class="note ch2">' + dispo() + ". Prix par logement à confirmer auprès du promoteur avant toute proposition.</p></div>" +
      (G.length ? G.map(function (g) {
        return '<div class="rs">' + (g.r.img ? '<img src="' + esc(g.r.img) + '" alt="" loading="lazy">' : '<span class="noimg">' + esc(g.r.ville) + "</span>") + "<div><b>" + esc(g.r.ville) + "</b> <small>" + esc(g.r.depn) + " · Réf. " + esc(g.r.ref) + " · livraison " + esc(g.r.liv) + " · " + des(g.r) + '</small><div class="tw"><table class="tbl" style="margin-top:6px"><tbody>' +
          g.l.slice(0, 6).map(function (x) { var on = D.sel.indexOf(x.key) > -1; return "<tr><td><b>Lot " + esc(x.a[0]) + "</b></td><td>" + esc(x.a[1]) + "</td><td>" + m2(x.a[2]) + "</td><td>" + esc(x.a[3]) + "</td><td>" + esc(x.a[6] || "—") + '</td><td style="text-align:right"><button class="btn sm ' + (on ? "gh" : "") + '" data-pick="' + x.key + '">' + (on ? "Retirer" : "Sélectionner") + "</button></td></tr>"; }).join("") +
          (g.l.length > 6 ? '<tr><td colspan="6" style="color:var(--muted)">+ ' + (g.l.length - 6) + " autres logements</td></tr>" : "") + "</tbody></table></div></div></div>";
      }).join("") : '<p class="empty">Aucun logement ne correspond. Élargissez les critères dans l\'onglet Projet.</p>') + "</div>" +
      '<div class="card" style="align-self:start;position:sticky;top:70px"><div class="ch"><h2>Sélection (' + D.sel.length + ')</h2></div><div class="cb">' + (D.sel.length ? D.sel.map(function (k) { var l = lot(k), r = res(l.ref); return '<div class="lotc" style="display:flex;gap:10px;align-items:center"><div style="flex:1"><b style="color:var(--ink)">' + esc(r.ville) + " · lot " + esc(l.lot) + "</b><br><small>" + esc(l.typo) + " · " + m2(l.surf) + " · " + esc(l.etage) + '</small></div><button class="x" data-pick="' + k + '" aria-label="Retirer">' + I.x + "</button></div>"; }).join("") + '<button class="btn wide mt" data-tab="proposition">Préparer la proposition ' + I.arrow + "</button>" : '<p class="empty">Sélectionnez des logements à gauche.</p>') + "</div></div></div>";
  }
  function draft(D) { var p = propsOf(D.id).filter(function (x) { return !x.sent; })[0]; if (!p) { p = { id: "P-" + (101 + S.props.length), dos: D.id, lots: [], msg: "Bonjour " + first(D) + ", voici les logements qui correspondent à votre projet. Je reste disponible pour en parler.", sent: 0 }; S.props.push(p); } D.sel.forEach(function (k) { if (!p.lots.some(function (x) { return x.key === k; })) p.lots.push({ key: k, prix: "", verif: false, obs: "", plus: "", moins: "", offre: "", rep: "" }); }); p.lots = p.lots.filter(function (x) { return D.sel.indexOf(x.key) > -1; }); return p; }
  function tProposition(D) {
    var sent = sentOf(D.id);
    if (!D.sel.length) return '<div class="card"><p class="empty">Commencez par sélectionner des logements dans l\'onglet Recherche.</p></div>' + sentList(sent);
    var p = draft(D); mark("prop"); save();
    var ok = p.lots.every(function (x) { return x.verif && x.prix; });
    return '<div class="card"><div class="ch"><h2>Proposition ' + p.id + '</h2><span class="pill cp">Brouillon</span><span class="sp"></span></div><div class="cb"><p class="note ch2" style="margin-bottom:12px">Méthode 2G : prix confirmé par le promoteur le jour de l\'envoi, avantages et limites, ton neutre. Rien ne part sans la case de vérification.</p>' +
      p.lots.map(function (x, i) { var l = lot(x.key), r = res(l.ref); return '<div class="lotc"><div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">' + (r.img ? '<img src="' + esc(r.img) + '" alt="" style="width:72px;height:52px;border-radius:8px;object-fit:cover">' : "") + '<div><b style="color:var(--ink)">' + esc(r.ville) + " · lot " + esc(l.lot) + " · " + esc(l.typo) + "</b><br><small>" + m2(l.surf) + " · " + esc(l.etage) + (l.bat ? " · bât. " + esc(l.bat) : "") + " · " + esc(l.ext || "sans extérieur") + (l.park ? " · parking" : "") + " · livraison " + esc(r.liv) + "</small></div></div>" +
        '<div class="fg"><div class="f"><label for="px' + i + '">Prix TTC confirmé (saisie fictive)</label><input id="px' + i + '" data-pf="' + i + '|prix" inputmode="numeric" placeholder="ex. 395000" value="' + esc(x.prix) + '"></div><div class="f"><span class="lab">Vérification</span><label class="ckl"><input type="checkbox" data-pf="' + i + '|verif"' + (x.verif ? " checked" : "") + ">Prix et disponibilité confirmés auprès du promoteur aujourd'hui</label></div>" +
        '<div class="f"><label for="pl' + i + '">Avantages</label><textarea id="pl' + i + '" data-pf="' + i + '|plus" placeholder="ex. Extérieur, étage élevé">' + esc(x.plus) + '</textarea></div><div class="f"><label for="mo' + i + '">Limites</label><textarea id="mo' + i + '" data-pf="' + i + '|moins" placeholder="ex. Livraison plus tardive">' + esc(x.moins) + "</textarea></div>" +
        '<div class="f"><label for="of' + i + '">Offre commerciale du promoteur (si confirmée)</label><input id="of' + i + '" data-pf="' + i + '|offre" placeholder="Laisser vide si aucune" value="' + esc(x.offre || "") + '"></div><div class="f"><label for="ob' + i + '">Avis de l\'expert (visible par le client)</label><input id="ob' + i + '" data-pf="' + i + '|obs" value="' + esc(x.obs) + '"></div></div></div>'; }).join("") +
      '<div class="f mt"><label for="pmsg">Message d\'accompagnement</label><textarea id="pmsg" data-pmsg>' + esc(p.msg) + "</textarea></div>" +
      '<div style="display:flex;gap:12px;align-items:center;margin-top:14px;flex-wrap:wrap"><button class="btn" data-send="' + p.id + '"' + (ok ? "" : " disabled") + ">" + I.send + "Transmettre dans Mon espace</button><small>" + (ok ? "Prêt à transmettre." : "Saisissez un prix et cochez la vérification pour chaque logement.") + "</small></div></div></div>" + sentList(sent);
  }
  function sentList(a) {
    if (!a.length) return "";
    return '<div class="card mt"><div class="ch"><h2>Propositions transmises</h2><span class="sp"></span>' + legend() + '</div>' + a.map(function (p) {
      var D = dos(p.dos);
      return '<div class="sent"><div class="sent-h"><span class="av">' + I.send + '</span><div class="t"><b>' + p.id + " · " + esc(D.nom) + " · " + p.lots.length + " logement" + (p.lots.length > 1 ? "s" : "") + (p.fict ? " " + demoLbl() : "") + "</b><small>Transmise " + dt(p.sent).toLowerCase() + (p.seen ? " · consultée" : " · pas encore consultée") + "</small></div></div>" +
        p.lots.map(function (x, i) { var l = lot(x.key), r = l ? res(l.ref) : null, it = { x: x, l: l, r: r, p: p, k: p.id + ":" + i }; return l ? '<div class="sent-l"><b>' + esc(r.ville) + " · lot " + esc(l.lot) + "</b><span>" + eur(x.prix) + '</span><span class="pills">' + (lotPills(it, D) || '<span class="pill">Sans réponse</span>') + '</span><label class="sr" for="st' + p.id + i + '">Statut du lot</label><select id="st' + p.id + i + '" data-lst="' + p.id + "|" + i + '"><option value=""' + (!x.st ? " selected" : "") + '>Statut promoteur : aucun</option><option value="option"' + (x.st === "option" ? " selected" : "") + '>Optionné</option><option value="reserve"' + (x.st === "reserve" ? " selected" : "") + ">Réservé</option></select>" + (x.st === "option" ? '<label class="sr" for="op' + p.id + i + '">Fin d\'option</label><input type="date" id="op' + p.id + i + '" data-lopt="' + p.id + "|" + i + '" value="' + (x.optUntil ? new Date(x.optUntil).toISOString().slice(0, 10) : "") + '">' : "") + "</div>" : ""; }).join("") + "</div>";
    }).join("") + '<p class="note" style="margin:0 16px 16px">Seul l\'expert pose « Optionné » ou « Réservé », après confirmation écrite du promoteur. Le client voit le statut et reçoit une notification.</p></div>';
  }
  function tEchanges(D, expert) {
    var T = threadsOf(D.id);
    if (expert) T.forEach(function (t) { t.uE = false; });
    if (!T.length) return '<div class="card"><p class="empty">Aucun échange pour l\'instant. Les questions du client arrivent ici, rattachées à leur contexte.</p></div>';
    return T.map(function (t) { var n = visible(t, expert).length, ni = t.msgs.length - n; return '<div class="card chat" style="margin-bottom:14px"><div class="ch"><span class="pill cp">' + esc(t.ctx) + '</span><span class="sp"></span><small style="color:var(--muted)">' + n + " message" + (n > 1 ? "s" : "") + (expert && ni ? " · " + ni + " note" + (ni > 1 ? "s" : "") + " interne" + (ni > 1 ? "s" : "") : "") + "</small></div>" + threadBody(t, D, expert) + composer(t.id, expert) + "</div>"; }).join("");
  }
  function threadBody(t, D, expert) {
    return '<div class="thread">' + visible(t, expert).map(function (m) {
      var mine = expert ? m.f !== "cl" : m.f === "cl";
      return '<div class="msg ' + (m.f === "int" ? "int" : mine ? "mine" : "") + '">' + (m.f === "ex" && !expert ? '<div class="who"><img src="' + EXPI + '" alt="">' + EXPN + '</div>' : "") + (m.f === "int" ? "<b>Note interne, invisible pour le client.</b> " : "") + esc(m.t) + attHtml(m) + "<small>" + (m.f === "cl" ? (expert ? esc(D.nom) + " · " : "Vous · ") : m.f === "int" ? MOI + ", note interne · " : expert ? "Vous · " : "") + dt(m.at) + "</small></div>";
    }).join("") + "</div>";
  }
  function visible(t, expert) { return t.msgs.filter(function (m) { return expert || m.f !== "int"; }); }
  function composer(id, expert) { return '<form class="composer" data-reply="' + id + '">' + clip(id) + '<label class="sr" for="r' + id + '">Votre message</label><input id="r' + id + '" placeholder="' + (expert ? "Répondre au client…" : "Écrire un message…") + '" autocomplete="off">' + (expert ? '<button type="button" class="btn gh sm" data-internal="' + id + '">Note interne</button>' : "") + '<button class="send" aria-label="Envoyer">' + I.send + "</button></form>"; }
  function stepper(D, compact) {
    return '<div class="steps">' + STEPS.map(function (s, i) { var x = D.steps[i], c = x.st === "fait" ? "done" : x.st === "cours" ? "cur" : ""; return '<div class="st ' + c + '"><i>' + (x.st === "fait" ? I.check : i + 1) + "</i><b>" + s.t + "</b><small>" + (x.st === "fait" ? "Terminé" : x.st === "cours" ? "En cours (" + pct(D, i) + " %)" : "À venir") + "</small></div>"; }).join("") + "</div>";
  }
  function tSuivi(D) {
    return '<div class="card">' + stepper(D) + '</div><div class="g g3 mt">' + STEPS.map(function (s, i) {
      var x = D.steps[i];
      return '<div class="card"><div class="ch"><h2>' + (i + 1) + ". " + s.t + '</h2><span class="sp"></span><span class="pill ' + (x.st === "fait" ? "ok" : x.st === "cours" ? "fr" : "") + '">' + ({ fait: "Terminé", cours: "En cours", afaire: "À venir" }[x.st]) + "</span></div>" +
        s.a.map(function (a, j) { var on = x.done.indexOf(j) > -1; return '<label class="chk' + (on ? " d" : "") + '"><input type="checkbox" data-step="' + i + "|" + j + '"' + (on ? " checked" : "") + "><span>" + esc(a) + "</span></label>"; }).join("") +
        '<div class="cb" style="display:flex;gap:6px;padding-top:6px">' + (x.st !== "cours" ? '<button class="btn gh sm" data-stst="' + i + '|cours">Mettre en cours</button>' : "") + (x.st !== "fait" ? '<button class="btn bl sm" data-stst="' + i + '|fait">Marquer terminé</button>' : "") + "</div></div>";
    }).join("") + '</div><p class="note mt">Aucun statut n\'avance tout seul : seul l\'expert le met à jour, à partir d\'une information réelle (signature, accord de prêt…).</p>';
  }
  function catalogue() {
    var n = Object.keys(LOTS).reduce(function (a, k) { return a + LOTS[k].length; }, 0);
    return '<div class="card"><div class="ch"><h2>' + RES.length + " résidences · " + n + ' logements relevés</h2><span class="sp"></span><span class="pill bl">Relevé du ' + MAJ + '</span><span class="pill cp">' + dispo() + "</span></div>" +
      RES.map(function (r) { var L = LOTS[r.ref] || []; return '<div class="rs">' + (r.img ? '<img src="' + esc(r.img) + '" alt="" loading="lazy">' : '<span class="noimg">' + esc(r.ville) + "</span>") + '<div style="display:flex;gap:12px;align-items:center"><div style="flex:1"><b>' + esc(r.ville) + "</b><br><small>" + esc(r.depn) + " · Réf. " + esc(r.ref) + " · " + esc((r.ty || []).join(" · ")) + " · livraison " + esc(r.liv) + (r.tva ? " · TVA réduite possible" : "") + '</small></div><div style="text-align:right"><b>' + des(r) + "</b><br><small>" + (L.length ? L.length + " logements" : "Grille sur demande") + "</small></div></div></div>"; }).join("") + '</div><p class="note mt">Noms des promoteurs et des programmes masqués. Mise à jour chaque vendredi : au-delà de 8 jours, disponibilité « à confirmer » ; au-delà de 10 jours, prix masqués.</p>';
  }
  function propsList() { var a = S.props.filter(function (p) { return p.sent; }); return a.length ? sentList(a) : '<div class="card"><p class="empty">Aucune proposition transmise pour l\'instant.</p></div>'; }
  function msgs() { return S.threads.length ? S.dossiers.map(function (D) { return threadsOf(D.id).length ? '<h3 style="margin:6px 0 10px;color:var(--ink)">' + esc(D.nom) + "</h3>" + tEchanges(D, true) : ""; }).join("") : '<div class="card"><p class="empty">Aucun échange. Les questions posées dans Mon espace arrivent ici.</p></div>'; }
  function rdvPage() { return '<div class="card"><div class="ch"><h2>Agenda</h2><span class="sp"></span><button class="btn sm" data-dlg="rdvE">' + I.plus + "Planifier</button></div>" + rdvList(S.rdv.slice().sort(function (a, b) { return a.at - b.at; }), true) + '</div><p class="note mt">Démonstration : rien n\'est écrit dans un vrai agenda. En production, liaison prévue avec l\'agenda de l\'expert.</p>'; }
  function stats() {
    var st = ["recherche", "selection", "reserve", "livraison"], mx = Math.max(1, S.dossiers.length);
    return '<div class="g g2"><div class="card"><div class="ch"><h2>Dossiers par étape</h2>' + demoLbl("Calculé sur la démonstration") + '</div><div class="cb">' + st.map(function (k) { var n = S.dossiers.filter(function (D) { return D.stage === k; }).length; return '<div style="display:grid;grid-template-columns:170px 1fr 30px;gap:10px;align-items:center;margin:8px 0"><span>' + stageLabel(k) + '</span><div class="pbar"><i style="width:' + Math.round(n / mx * 100) + '%"></i></div><b style="color:var(--ink)">' + n + "</b></div>"; }).join("") + "</div></div>" +
      '<div class="card"><div class="ch"><h2>Origine des demandes</h2>' + demoLbl("Calculé sur la démonstration") + '</div><ul class="rows">' + S.dossiers.map(function (D) { return '<li><div class="t"><b>' + esc(D.nom) + "</b><small>" + esc(D.origine) + "</small></div></li>"; }).join("") + '</ul></div></div><p class="note mt">Les vrais indicateurs viendront des dossiers réels une fois le CRM en service.</p>';
  }
  function admin() { return featStatus() + '<div class="card mt"><div class="ch"><h2>Rôles et droits prévus</h2></div><div class="tw"><table class="tbl"><thead><tr><th>Rôle</th><th>Dossiers</th><th>Catalogue</th><th>Notes internes</th><th>Documents clients</th></tr></thead><tbody><tr><td><b>Direction</b></td><td>Tous</td><td>Lecture et mise à jour</td><td>Oui</td><td>Oui</td></tr><tr><td><b>Expert</b></td><td>Ses dossiers</td><td>Lecture</td><td>Oui</td><td>Ses dossiers</td></tr><tr><td><b>Partenaire (courtier, notaire)</b></td><td>Dossiers partagés</td><td>Non</td><td>Non</td><td>Pièces partagées</td></tr><tr><td><b>Client</b></td><td>Son dossier</td><td>Public et propositions</td><td>Jamais</td><td>Les siens</td></tr></tbody></table></div><div class="cb"><p class="note fr">Cette démonstration n\'a aucune authentification réelle. À poser avant toute donnée réelle : connexion sécurisée, base hébergée en Europe, stockage privé des documents, journal des accès, sauvegardes.</p></div></div>'; }

  /* =========================================================
     MON ESPACE CLIENT
     ========================================================= */
  function featStatus() {
    var R = [["Catalogue (32 résidences, 723 logements, relevé daté)", "Réel", "Données du référentiel V10, règle de fraîcheur appliquée"], ["Recherche par critères et sélection", "Réel", "Filtre le catalogue réel"], ["Plans officiels (2 lots)", "Réel", "Plans du promoteur, rattachés au bon lot, diffusion client après accord"], ["Fiche de présentation et « Pourquoi ce logement »", "Réel", "Calculée à partir des critères et du lot"], ["Clients, prix saisis, échanges, rendez-vous", "Simulé", "Données fictives, gardées dans ce navigateur"], ["Notifications client et expert", "Simulé", "Aucun e-mail ni SMS envoyé"], ["Pièces jointes", "Simulé", "Nom et taille seulement, fichier non transmis"], ["Options et réservations", "Simulé", "Saisie manuelle de l'expert, sans lien promoteur"], ["Connexion client et expert", "À construire", "Aucune authentification dans la démonstration"], ["Stockage des documents personnels", "À construire", "Stockage privé hébergé en Europe"], ["Agenda et e-mails", "À construire", "Liaison avec l'agenda et la messagerie de l'expert"]];
    return '<div class="card"><div class="ch"><h2>État des fonctions</h2></div><div class="tw"><table class="tbl"><thead><tr><th>Fonction</th><th>État</th><th>Précision</th></tr></thead><tbody>' + R.map(function (r) { return "<tr><td><b>" + r[0] + '</b></td><td><span class="pill ' + ({ "Réel": "ok", "Simulé": "cp", "À construire": "" }[r[1]]) + '">' + r[1] + "</span></td><td>" + r[2] + "</td></tr>"; }).join("") + "</tbody></table></div></div>";
  }
  function cli() {
    var D = me(), c = curStep(D), cur0 = S.cr;
    (S.nC[D.id] || []).forEach(function (n) { if (n.go && n.go[0] === "cr" && (n.go[1] === cur0 || (cur0 === "props" && n.go[1] === "props"))) n.read = true; });
    var body = cur0 === "home" ? null : cur0 === "props" ? cProps(D) : cur0 === "projet" ? cProjet(D) : cur0 === "favs" ? cFavs(D) : cur0 === "msgs" ? cMsgs(D) : cur0 === "docs" ? cDocs(D, c) : cur0 === "rdv" ? cRdv(D) : cSuivi(D, c);
    var nU = unreadC(D), nP = newProps(D), nM = threadsOf(D.id).filter(function (t) { return t.uC; }).length;
    var r0 = res((retained(D) || (itemsOf(D)[0] ? itemsOf(D)[0].x.key : "") || "").split("|")[0]) || res((S.favs[D.id] || [])[0]) || res("92-01");
    var nav = [["home", I.home, "Mon tableau de bord"], ["projet", I.folder, "Mon projet"], ["props", I.bld, "Mes propositions", nP], ["favs", I.heart, "Mes favoris", favCount(D), "c"], ["msgs", I.msg, "Mes échanges", nM], ["docs", I.folder, "Mes documents"], ["rdv", I.cal, "Mes rendez-vous"], ["suivi", I.layers, "Mon acquisition"]];
    var cur = S.cr;
    var h = '<div class="shell cli' + (S.dev === "phone" ? " phone" : "") + '" style="--side-img:url(img/r95-03.webp)"><aside class="side" aria-label="Mon espace"><a class="brand" href="#" data-noop aria-label="PEGGASE by 2G Consulting">' + LOGO + "<small>by 2G Consulting</small></a>" +
      nav.map(function (n) { return navBtn("data-cr", n, cur); }).join("") + '<hr><button class="nv' + (cur === "expert" ? " on" : "") + '" data-cr="msgs">' + I.user + "<span>Mon expert</span></button>" +
      '<div class="sexp"><div class="row"><img src="' + EXPI + '" alt=""><div><small>Mon expert</small><b>' + EXPN + '</b><small>Votre conseiller dédié</small></div></div><button class="btn wh" data-cr="msgs">' + I.msg + "Échanger avec lui</button></div></aside>" +
      '<div style="min-width:0;display:flex;flex-direction:column"><div class="mtop"><a class="brand" href="#" data-noop aria-label="PEGGASE, Mon espace">' + LOGO + '<small>MON ESPACE</small></a><span class="sp"></span><button class="ico" data-bell aria-label="Notifications (' + nU + ' non lues)">' + I.bell + (nU ? "<b>" + nU + "</b>" : "") + "</button></div>" +
      '<main class="main" style="flex:1">';
    var title = { home: ["Bonjour " + esc(first(D)) + ",", "Votre projet immobilier avance, nous sommes à vos côtés."], projet: ["Mon projet", "Vos critères, partagés avec votre expert."], favs: ["Mes favoris", "Les résidences et logements que vous suivez."], msgs: ["Mes échanges", "Vos questions et les réponses de votre expert."], docs: ["Mes documents", "Plans, notices et pièces de votre dossier."], rdv: ["Mes rendez-vous", "Vos rendez-vous avec votre expert et nos partenaires."], suivi: ["Mon suivi d'acquisition", "Mon projet immobilier, étape par étape, jusqu'aux clés."] }[cur];
    if (title) h += '<div class="top"><div><h1>' + title[0] + "</h1><p>" + title[1] + '</p></div><span class="sp"></span><button class="ico" data-bell aria-label="Notifications (' + nU + ' non lues)">' + I.bell + (nU ? "<b>" + nU + "</b>" : "") + '</button>' + (S.bellOpen ? bellC(D) : "") + '<span class="me"><span class="av">' + esc(D.ini) + "</span><span><b>" + esc(D.nom) + "</b>" + demoLbl() + "</span></span></div>";
    else if (S.bellOpen) h += '<div class="top" style="margin:0;height:0">' + bellC(D) + "</div>";
    h += body === null ? cHome(D, c, r0) : body;
    h += "</main>" + '<nav class="mnav" aria-label="Navigation Mon espace">' + [["home", I.home, "Accueil"], ["props", I.bld, "Propositions", nP], ["msgs", I.msg, "Échanges", nM], ["suivi", I.layers, "Acquisition"], ["rdv", I.cal, "Rendez-vous"]].map(function (n) { return '<button class="' + (cur === n[0] ? "on" : "") + '" data-cr="' + n[0] + '">' + n[1] + n[2] + (n[3] ? '<span class="n">' + n[3] + "</span>" : "") + "</button>"; }).join("") + "</nav></div></div>";
    return h;
  }
  function bellC(D) { var N = S.nC[D.id] || []; return '<div class="pop"><h3>Vos notifications</h3>' + (N.length ? N.slice(0, 7).map(function (n, i) { return '<button class="' + (n.read ? "" : "unr") + '" data-cn="' + i + '">' + esc(n.t) + "<small>" + ago(n.at) + "</small></button>"; }).join("") : '<p class="empty">Aucune notification.</p>') + "</div>"; }
  function crit(D) { var c = D.crit; return { usage: c.usage === "Habiter" ? "Résidence principale" : "Investissement locatif", ty: c.ty.join(", ") + (c.surf ? " · dès " + c.surf + " m²" : ""), zone: c.zone + (c.deps.length ? " (" + c.deps.join(", ") + ")" : "") }; }
  function cHome(D, c, r0) {
    var used = itemsOf(D).map(function (x) { return x.r.ref; }); r0 = ((S.favs[D.id] || []).map(res).filter(function (r) { return r && r.img && used.indexOf(r.ref) < 0; })[0]) || res("95-02");
    var K = crit(D), it = itemsOf(D).filter(function (x) { return x.x.rep !== "ecarte"; }), L = it.filter(function (x) { return x.x.rep === "interesse"; })[0] || it[it.length - 1];
    var h = '<div class="hero"><div class="ph">' + (r0 && r0.img ? '<img src="' + esc(r0.img) + '" alt="">' : "") + '</div><div class="tx"><span class="eyebrow">Mon projet immobilier</span><h2>' + (D.crit.usage === "Habiter" ? "Ma future résidence principale" : "Mon investissement locatif") + '</h2><div class="meta"><span>' + I.pin + esc(K.zone) + "</span><span>" + I.layers + esc(K.ty) + "</span><span>" + I.coins + "Budget " + eur(D.crit.budget) + '</span></div><button class="btn ch" data-dlg="projet">' + I.edit + "Modifier mon projet</button></div></div>";
    h += '<div class="card mt"><div class="ch"><h2>Mon suivi d\'acquisition</h2><span class="sp"></span><small style="color:var(--ink);font-weight:600">Étape ' + (c + 1) + " sur 5</small></div>" + stepper(D) + "</div>";
    h += '<div class="g g2 mt"><div class="card"><div class="ch"><h2>' + I.star + "Ma dernière proposition</h2><span class=\"sp\"></span>" + (L && !L.p.seen ? '<span class="pill frf">Nouvelle proposition</span>' : "") + "</div><div class=\"cb\">" + (L ? propCard(L) : '<p class="empty">' + (D.qual ? "Votre expert prépare une sélection de logements pour vous." : "Votre expert étudie votre projet. Vos premières propositions arriveront ici.") + '</p><div style="text-align:center"><button class="btn gh sm" data-cr="projet">Revoir mes critères</button></div>') + "</div></div>" +
      '<div class="g" style="align-content:start"><div class="card"><div class="cb expc"><div class="row"><img src="' + EXPI + '" alt=""><div><b>Mon expert PEGGASE</b><b style="font-weight:600">' + EXPN + '</b><small>Votre conseiller dédié · 2G CONSULTING</small></div></div><div class="rds"><button class="rd" data-cr="msgs" aria-label="Écrire un message">' + I.msg + '</button><a class="rd" href="mailto:contact@2gconsulting.fr" aria-label="Envoyer un e-mail">' + I.mail + "</a></div></div></div>" +
      '<div class="card"><div class="ch"><h2>' + I.cal + 'Mes prochaines actions</h2></div><div class="cb" style="padding-top:4px"><ul class="todo">' + STEPS[c].a.map(function (a, j) { return { a: a, on: D.steps[c].done.indexOf(j) > -1 || D.steps[c].st === "fait" }; }).sort(function (p, q) { return p.on - q.on; }).slice(0, 3).map(function (z) { return '<li><span class="ck' + (z.on ? " on" : "") + '">' + (z.on ? I.check : "") + "</span><div><b>" + esc(z.a) + "</b><small>" + (z.on ? "Réalisé" : "Avec votre expert") + "</small></div></li>"; }).join("") + '</ul><button class="more" data-cr="suivi" style="margin-top:6px">Tout mon suivi ' + I.arrow + "</button></div></div></div></div>";
    var R = rdvOf(D.id).filter(function (r) { return r.at > Date.now(); });
    h += '<div class="tiles mt">' + tile("props", I.bld, "Mes propositions", itemsOf(D).length + " logement" + (itemsOf(D).length > 1 ? "s" : "") + (newProps(D) ? " · " + newProps(D) + " nouveau" + (newProps(D) > 1 ? "x" : "") : ""), newProps(D)) + tile("favs", I.heart, "Mes favoris", favCount(D) + " favori" + (favCount(D) > 1 ? "s" : "")) + tile("msgs", I.msg, "Mes échanges", threadsOf(D.id).filter(function (t) { return t.uC; }).length ? "Nouvelle réponse" : threadsOf(D.id).length + " conversation(s)", threadsOf(D.id).filter(function (t) { return t.uC; }).length) + tile("docs", I.folder, "Mes documents", "Plans, notices, pièces") + tile("rdv", I.cal, "Mes rendez-vous", R.length ? "Prochain : " + new Date(R[0].at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : "Aucun prévu") + tile("suivi", I.layers, "Mon acquisition", "Étape " + (c + 1) + " sur 5") + "</div>";
    return h;
  }
  function tile(cr, icon, t, s, n) { return '<button class="tile" data-cr="' + cr + '">' + icon + "<b>" + t + "</b><small>" + esc(s) + "</small>" + (n ? '<span class="n">' + n + "</span>" : "") + I.arrow.replace('class="i"', 'class="i ar"') + "</button>"; }
  function propCard(L) {
    var l = L.l, r = L.r, x = L.x;
    return '<div class="prop1"><div><div class="im">' + (r.img ? '<img src="' + esc(r.img) + '" alt="Perspective de la résidence à ' + esc(r.ville) + '">' : "") + "</div></div><div><h3>" + esc(r.ville) + '</h3><div class="loc">' + esc(r.depn) + " · Réf. " + esc(r.ref) + '</div><div class="ty">' + esc(l.typo) + " · " + m2(l.surf) + " · lot " + esc(l.lot) + '</div><div class="pills">' + lotPills(L) + '</div><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="price">' + eur(x.prix) + "</span>" + (r.tva ? '<span class="pill cp">TVA 5,5 % possible</span>' : "") + "</div><small style=\"color:var(--muted)\">Prix confirmé par votre expert le " + new Date(L.p.sent).toLocaleDateString("fr-FR") + (L.p.fict ? " · montant fictif" : "") + '</small><ul class="ticks" style="margin-top:10px">' + [l.ext ? l.ext : "", l.park ? "Parking" : "", l.etage ? "Étage : " + l.etage : "", "Livraison : " + r.liv].filter(Boolean).map(function (t) { return "<li>" + I.check + esc(t) + "</li>"; }).join("") + "</ul></div>" +
      '<div class="acts"><button class="btn" data-askl="' + L.k + '">' + I.mail + 'Poser une question</button><button class="btn ol" data-rdvl="' + L.k + '">' + I.cal + 'Demander un rendez-vous</button><button class="btn ol" data-psel="' + L.k + '">' + I.eye + "Voir la présentation complète</button></div></div>" +
      '<div class="thumbs"><button class="thumb" data-view="' + L.k + '|plan"><span class="tv">' + (PLANS[x.key] ? '<img src="' + PLANS[x.key] + '" alt="" style="object-fit:contain;background:#fff">' : I.plan) + '</span>Plan du logement</button><button class="thumb" data-view="' + L.k + '|persp"><span class="tv">' + (r.img ? '<img src="' + esc(r.img) + '" alt="">' : I.bld) + '</span>Perspective</button><button class="thumb" data-docreq="' + L.k + '"><span class="tv">' + I.doc + "</span>Notice et grille</button></div>";
  }

  /* Statuts d'un logement proposé : favori (client), souhaité (client), optionné et réservé (expert uniquement). */
  function lotPills(x, D) {
    var a = [];
    if (x.x.st === "reserve") a.push('<span class="pill ok">' + I.key + "Réservé</span>");
    else if (x.x.st === "option") a.push('<span class="pill cp">' + I.lock + "Optionné" + (x.x.optUntil ? " jusqu'au " + new Date(x.x.optUntil).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : "") + "</span>");
    if (x.x.rep === "interesse") a.push('<span class="pill bl">' + I.check + "Souhaité</span>");
    if (x.x.rep === "rdv") a.push('<span class="pill bl">' + I.cal + "Visite demandée</span>");
    if (x.x.rep === "ecarte") a.push('<span class="pill">' + I.x + "Écarté</span>");
    if (S.lotFav.indexOf((D || me()).id + ":" + x.k) > -1) a.push('<span class="pill fav">' + I.heart + "Favori</span>");
    return a.join("");
  }
  function legend() { return '<p class="legend"><span class="pill fav">' + I.heart + 'Favori</span> vous le suivez <span class="pill bl">' + I.check + 'Souhaité</span> vous l\'avez demandé <span class="pill cp">' + I.lock + 'Optionné</span> bloqué pour vous par votre expert <span class="pill ok">' + I.key + "Réservé</span> contrat signé</p>"; }
  function dispoLot(x) {
    if (x.x.st === "reserve") return "Réservé pour vous";
    if (x.x.st === "option") return "Optionné pour vous" + (x.x.optUntil ? " jusqu'au " + new Date(x.x.optUntil).toLocaleDateString("fr-FR") : "");
    var j = Math.floor((Date.now() - x.p.sent) / 864e5);
    return j >= 8 ? "À reconfirmer (vérifiée le " + new Date(x.p.sent).toLocaleDateString("fr-FR") + ")" : "Confirmée auprès du promoteur le " + new Date(x.p.sent).toLocaleDateString("fr-FR");
  }
  function why(D, x) {
    var c = D.crit, l = x.l, r = x.r, p = +x.x.prix, ok = [], ko = [], t = String(l.typo).split(" ")[0];
    if (c.budget && p) { if (p <= c.budget) ok.push("Dans votre budget : " + eur(c.budget - p) + " sous votre plafond de " + eur(c.budget)); else ko.push("Au-dessus de votre budget de " + eur(p - c.budget)); }
    if (c.ty.length) (c.ty.indexOf(t) > -1 ? ok : ko).push("Typologie " + (c.ty.indexOf(t) > -1 ? "demandée" : "différente") + " : " + l.typo);
    if (c.surf) (l.surf >= c.surf ? ok : ko).push("Surface de " + m2(l.surf) + " pour " + c.surf + " m² minimum");
    if (c.deps.length) (c.deps.indexOf(r.dep) > -1 ? ok : ko).push("Secteur " + (c.deps.indexOf(r.dep) > -1 ? "recherché" : "voisin") + " : " + r.depn);
    if (c.ext) (l.ext ? ok : ko).push(l.ext ? "Extérieur souhaité : " + l.ext : "Pas d'extérieur");
    if (c.park) (l.park ? ok : ko).push(l.park ? "Stationnement : " + l.park : "Pas de stationnement");
    if (r.tva && c.usage === "Habiter") ok.push("TVA 5,5 % possible, sous conditions de ressources");
    return { ok: ok, ko: ko };
  }
  function attHtml(m) { return m.att ? '<span class="att">' + I.doc + '<span><b>' + esc(m.att.n) + "</b><small>" + Math.max(1, Math.round(m.att.s / 1024)) + " Ko · démonstration : fichier non transmis</small></span></span>" : ""; }
  function clip(id) { return '<label class="clip" title="Joindre un fichier">' + I.clip + '<span class="sr">Joindre un fichier</span><input type="file" name="pj" class="sr" data-pj></label><span class="pjn" id="pjn-' + id + '"></span>'; }
  function readAtt(f) { var i = f.querySelector("input[type=file]"); if (!i || !i.files || !i.files[0]) return null; var x = i.files[0]; return { n: x.name, s: x.size, t: x.type }; }
  function favCount(D) { return (S.favs[D.id] || []).length + S.lotFav.filter(function (k) { return k.indexOf(D.id + ":") === 0; }).length; }
  function isLF(k) { return S.lotFav.indexOf(S.cid + ":" + k) > -1; }
  function cProps(D) {
    var it = itemsOf(D), K = crit(D);
    it.forEach(function (x) { if (!x.p.seen) { x.p.seen = Date.now(); notifE(D.nom + " a ouvert la proposition " + x.p.id, ["dossier", D.id, "proposition"]); ev(D, "Proposition " + x.p.id + " consultée"); } });
    var sel = it.filter(function (x) { return x.k === S.psel; })[0] || it[0];
    var h = '<div class="banner"><img src="img/r78-03.webp" alt=""><div><span class="eyebrow">Mes propositions immobilières</span><h1>Nos propositions pour votre projet</h1><p>Chaque logement est choisi pour vos critères. Votre expert vous explique pourquoi.</p></div></div>' +
      '<div class="filters"><span class="fpill">' + I.pin + esc(K.zone) + '</span><span class="fpill">' + I.bed + esc(D.crit.ty.join(", ")) + '</span><span class="fpill">' + I.coins + "≤ " + eur(D.crit.budget) + "</span>" + (D.crit.ext ? '<span class="fpill">' + I.sun + "Extérieur</span>" : "") + (D.crit.park ? '<span class="fpill">' + I.car + "Parking</span>" : "") + '<button class="btn gh sm" data-dlg="projet">' + I.edit + "Modifier mes critères</button></div>";
    if (!it.length) return h + '<div class="card"><p class="empty">Votre expert ne vous a pas encore envoyé de proposition. Dans la démonstration, préparez-en une depuis le CRM.</p></div>';
    var cmp = S.cmp.filter(function (k) { return it.some(function (x) { return x.k === k; }); });
    var th = sel ? threadFor(D, sel) : null;
    h += '<div class="g gp"><div><div class="cnt"><b>' + it.length + " logement" + (it.length > 1 ? "s" : "") + " proposé" + (it.length > 1 ? "s" : "") + "</b>" + legend() + '</div><div class="cards">' + it.map(function (x, n) {
      return '<div class="pc' + (sel && x.k === sel.k ? " on" : "") + '"><div class="im">' + (x.r.img ? '<img src="' + esc(x.r.img) + '" alt="" loading="lazy">' : "") + '<span class="tg"><span class="pill">' + (x.r.tva ? "TVA 5,5 % possible" : "TVA 20 %") + '</span></span><button class="hrt' + (isLF(x.k) ? " on" : "") + '" data-lfav="' + x.k + '" aria-label="' + (isLF(x.k) ? "Retirer des favoris" : "Ajouter aux favoris") + '" aria-pressed="' + isLF(x.k) + '">' + I.heart + '</button></div><div class="bd"><h3><span class="num">' + (n + 1) + "</span>" + esc(x.r.ville) + " · lot " + esc(x.l.lot) + '</h3><div class="ln"><span>' + I.bed + esc(x.l.typo) + " · " + m2(x.l.surf) + "</span><span>" + I.cal + esc(x.r.liv) + '</span></div><div class="pills">' + lotPills(x, D) + '</div>' +
        '<div class="ft"><div><small>Prix confirmé</small><b>' + eur(x.x.prix) + '</b></div><label class="cmpb"><input type="checkbox" data-cmp="' + x.k + '"' + (cmp.indexOf(x.k) > -1 ? " checked" : "") + '>Comparer</label><button class="go" data-psel="' + x.k + '" aria-label="Voir la présentation du lot ' + esc(x.l.lot) + '">' + I.arrow + "</button></div></div></div>";
    }).join("") + "</div>";
    if (sel) {
      var tabs = [["det", "Présentation"], ["plans", "Plans et visuels"], ["budget", "Budget et financement"], ["quartier", "Situation"]];
      if (["det", "plans", "budget", "quartier"].indexOf(S.ptab) < 0) S.ptab = "det";
      h += '<div class="abar"><div class="abar-t"><b>' + esc(sel.r.ville) + " · lot " + esc(sel.l.lot) + "</b><small>" + esc(sel.l.typo) + " · " + eur(sel.x.prix) + '</small></div><div class="abar-b">' +
        (sel.x.rep === "interesse" ? '<span class="pill bl">' + I.check + "Demande transmise</span>" : '<button class="btn fr" data-rep="' + sel.k + '|interesse">' + I.heart + "Demander ce logement</button>") +
        '<button class="btn" data-askl="' + sel.k + '">' + I.msg + 'Question</button><button class="btn ol" data-rdvl="' + sel.k + '">' + I.cal + 'Visite</button><button class="btn ol" data-dlg="cmp"' + (cmp.length < 2 ? " disabled" : "") + ">" + I.scale + "Comparer (" + cmp.length + ')</button><button class="btn gh sm" data-rep="' + sel.k + '|ecarte" aria-label="Écarter ce logement">' + I.x + "</button></div></div>";
      h += '<div class="tabs" role="tablist">' + tabs.map(function (t) { return '<button role="tab" aria-selected="' + (S.ptab === t[0]) + '" class="' + (S.ptab === t[0] ? "on" : "") + '" data-ptab="' + t[0] + '">' + t[1] + "</button>"; }).join("") + '</div><div class="det">' + ptab(sel, D) + "</div>";
    }
    h += '</div><div class="g side-col" style="align-content:start">';
    h += '<div class="card cmpc"><div class="ch"><h2>' + I.scale + "Comparatif (" + cmp.length + ')</h2></div><div class="cb">' + (cmp.length ? cmp.map(function (k) { var x = it.filter(function (y) { return y.k === k; })[0], n = it.indexOf(x) + 1; return '<div class="cmprow"><span class="num">' + n + "</span><b>" + esc(x.r.ville) + " · lot " + esc(x.l.lot) + "</b><span>" + eur(x.x.prix) + '</span><button class="x" data-cmp-x="' + k + '" aria-label="Retirer du comparatif">' + I.x + "</button></div>"; }).join("") + '<button class="btn ol wide mt" data-dlg="cmp"' + (cmp.length < 2 ? " disabled" : "") + ">" + I.chart + "Comparer les logements</button>" : '<p class="empty" style="padding:8px">Cochez « Comparer » sur deux ou trois logements.</p>') + "</div></div>";
    if (sel) h += '<div class="card chat"><div class="ch"><h2>' + I.msg + 'Échanger avec mon expert</h2></div><div class="cb" style="padding:10px 16px 0"><span class="pill cp">' + esc(sel.r.ville) + " · lot " + esc(sel.l.lot) + "</span></div>" + (th ? threadBody(th, D, false) : '<div class="thread"><div class="msg"><div class="who"><img src="' + EXPI + '" alt="">' + EXPN + '</div>' + esc(sel.p.msg) + "<small>" + dt(sel.p.sent) + "</small></div></div>") + '<form class="composer" data-chat="' + sel.k + '">' + clip("chq") + '<label class="sr" for="chq">Votre message</label><input id="chq" placeholder="Écrire un message…" autocomplete="off"><button class="send" aria-label="Envoyer">' + I.send + "</button></form></div>";
    return h + "</div></div>";
  }
  function threadFor(D, x) { var ctx = ctxOf(x); return S.threads.filter(function (t) { return t.dos === D.id && t.ctx === ctx; })[0] || null; }
  function ctxOf(x) { return "Proposition " + x.p.id + " · " + x.r.ville + " · lot " + x.l.lot; }
  function ptab(x, D) {
    var l = x.l, r = x.r, p = +x.x.prix; D = D || me();
    var media = '<button class="media" data-view="' + x.k + '|persp">' + (r.img ? '<img src="' + esc(r.img) + '" alt="Perspective de la résidence à ' + esc(r.ville) + '">' : "") + '<span class="lb">Perspective non contractuelle</span></button>';
    var pk = PLANS[x.x.key], plan = pk ? '<button class="media plan" data-view="' + x.k + '|plan"><img class="plan-img" src="' + pk + '" alt="Plan du lot ' + esc(l.lot) + '"><span class="lb">Plan du ' + esc(l.typo.split(" ")[0]) + "</span></button>" : '<button class="planbox" data-view="' + x.k + '|plan">' + I.plan + "<b>Plan du " + esc(l.typo.split(" ")[0]) + "</b>Plan officiel en cours d'intégration</button>";
    if (S.ptab === "det") {
      var W = why(D, x), row = function (k, v) { return "<div><dt>" + k + "</dt><dd>" + v + "</dd></div>"; };
      return '<div class="pres"><div class="whyb"><h3>' + I.target + "Pourquoi ce logement pour vous</h3><ul>" + W.ok.map(function (t) { return "<li>" + I.check + esc(t) + "</li>"; }).join("") + W.ko.map(function (t) { return '<li class="ko">' + I.x + esc(t) + "</li>"; }).join("") + "</ul>" + (x.x.obs ? '<div class="avis"><img src="' + EXPI + '" alt=""><p><b>L\'avis de votre expert</b>' + esc(x.x.obs) + "</p></div>" : "") + '</div><dl class="sheet">' +
        row("Localisation", esc(r.ville) + " · " + esc(r.depn) + (r.ds ? "<small>" + esc(r.ds) + "</small>" : "")) +
        row("Caractéristiques", esc(l.typo) + " · " + m2(l.surf) + " · étage " + esc(l.etage || "—") + (l.bat ? ", bât. " + esc(l.bat) : "") + "<small>" + esc(l.ext || "Sans extérieur") + " · " + esc(l.park || "Sans stationnement") + (l.orient ? " · orientation " + esc(l.orient) : "") + "</small>") +
        row("Livraison", esc(r.liv)) +
        row("Prix", "<b>" + eur(p) + "</b>" + (x.p.fict ? "<small>Montant fictif de démonstration</small>" : "")) +
        row("TVA", r.tva ? "5,5 % possible, sous conditions de ressources et de zone" : "20 %") +
        row("Frais de notaire", "Environ " + eur(p * 0.02) + " à " + eur(p * 0.03) + "<small>2 à 3 % du prix dans le neuf, estimation</small>") +
        row("Offre commerciale", x.x.offre ? esc(x.x.offre) : "Aucune offre communiquée par le promoteur à ce jour") +
        row("Disponibilité", esc(dispoLot(x))) +
        row("Avantages", esc(x.x.plus || "À préciser par votre expert")) +
        row("Limites", esc(x.x.moins || "Aucune signalée")) + "</dl></div>";
    }
    if (S.ptab === "plans") return media + plan + '<div><ul class="doclist"><li>' + I.plan + "<span>Plan du logement</span>" + (pk ? '<span class="pill ok">Disponible</span>' : '<span class="pill cp">En attente</span>') + "</li><li>" + I.bld + '<span>Perspective</span><span class="pill ok">Disponible</span></li><li>' + I.doc + '<span>Notice descriptive</span><span class="pill">Sur demande</span></li><li>' + I.doc + '<span>Plan de masse</span><span class="pill">Sur demande</span></li></ul><button class="btn ol sm mt" data-docreq="' + x.k + '">' + I.doc + "Demander les documents</button></div>";
    if (S.ptab === "budget") return '<div style="grid-column:1/-1"><div class="kv"><div><small>Prix confirmé</small><b>' + eur(p) + "</b></div><div><small>Frais de notaire estimés (2 à 3 %)</small><b>" + eur(p * 0.02) + " à " + eur(p * 0.03) + "</b></div><div><small>Total estimé</small><b>" + eur(p * 1.02) + " à " + eur(p * 1.03) + "</b></div><div><small>TVA</small><b>" + (r.tva ? "5,5 % possible, sous conditions" : "20 %") + '</b></div></div><p class="note" style="margin-top:10px">Calcul : prix × 1,02 et prix × 1,03. Estimation indicative. Notre courtière partenaire affine votre plan de financement.</p></div>';
    return '<div style="grid-column:1/-1" class="kv"><div><small>Ville</small><b>' + esc(r.ville) + "</b></div><div><small>Département</small><b>" + esc(r.depn) + '</b></div><div style="grid-column:1/-1"><small>À savoir</small><b style="font-weight:600">' + esc(r.ds || "Votre expert vous présente le quartier en rendez-vous.") + "</b></div></div>";
  }
  function cProjet(D) {
    var K = crit(D);
    return '<div class="g g2"><div class="card"><div class="ch"><h2>Mes critères</h2><span class="sp"></span><button class="btn ch sm" data-dlg="projet">' + I.edit + 'Modifier</button></div><div class="cb kv"><div><small>Projet</small><b>' + esc(K.usage) + "</b></div><div><small>Secteur</small><b>" + esc(K.zone) + "</b></div><div><small>Typologie</small><b>" + esc(K.ty) + "</b></div><div><small>Budget maximum</small><b>" + eur(D.crit.budget) + "</b></div><div><small>Extérieur</small><b>" + (D.crit.ext ? "Souhaité" : "Indifférent") + "</b></div><div><small>Parking</small><b>" + (D.crit.park ? "Souhaité" : "Indifférent") + '</b></div></div></div><div class="card"><div class="ch"><h2>Comment votre expert les utilise</h2></div><div class="cb"><p style="margin:0 0 10px">Votre expert cherche dans les programmes de tous les promoteurs sous mandat, pas seulement dans la sélection du site.</p><p class="note ch2">Toute modification lui est signalée. Il peut vous proposer un secteur voisin si la typologie voulue y tient mieux dans votre budget.</p></div></div></div>';
  }
  function cFavs(D) {
    var F = S.favs[D.id] || [], LF = S.lotFav.filter(function (k) { return k.indexOf(D.id + ":") === 0; }).map(function (k) { return k.slice(D.id.length + 1); }), it = itemsOf(D);
    return '<div class="card"><div class="ch"><h2>' + I.heart + 'Résidences suivies</h2><span class="sp"></span><small style="color:var(--muted)">Synchronisées depuis le site une fois connecté</small></div><div class="cb"><div class="cards">' + (F.length ? F.map(function (k) { var r = res(k); return r ? '<div class="pc"><div class="im">' + (r.img ? '<img src="' + esc(r.img) + '" alt="" loading="lazy">' : "") + '<button class="hrt on" data-rfav="' + k + '" aria-label="Retirer des favoris" aria-pressed="true">' + I.heart + '</button></div><div class="bd"><h3>' + esc(r.ville) + '</h3><div class="ln"><span>' + I.pin + esc(r.depn) + "</span><span>" + I.cal + esc(r.liv) + '</span></div><div class="ft"><div><small>' + dispo() + "</small><b>" + des(r) + '</b></div><button class="btn sm" data-askres="' + k + '">Demander les plans</button></div></div></div>' : ""; }).join("") : '<p class="empty">Aucune résidence suivie.</p>') + "</div></div></div>" +
      '<div class="card mt"><div class="ch"><h2>' + I.bld + 'Logements proposés gardés</h2></div><div class="cb">' + (LF.length ? LF.map(function (k) { var x = it.filter(function (y) { return y.k === k; })[0]; return x ? '<div class="cmprow"><span class="num">' + I.heart + "</span><b>" + esc(x.r.ville) + " · lot " + esc(x.l.lot) + " · " + esc(x.l.typo) + '</b><span class="pills">' + lotPills(x, D) + "</span><span>" + eur(x.x.prix) + '</span><button class="btn gh sm" data-psel="' + k + '">Voir</button></div>' : ""; }).join("") : '<p class="empty">Ajoutez un logement proposé à vos favoris avec le cœur.</p>') + "</div></div>";
  }
  function cMsgs(D) {
    var T = threadsOf(D.id); T.forEach(function (t) { t.uC = false; });
    return tEchanges(D, false) + '<form class="card composer" data-newq>' + clip("nq") + '<label class="sr" for="nq">Nouvelle question</label><input id="nq" placeholder="Une question générale sur votre projet ?" autocomplete="off"><button class="send" aria-label="Envoyer">' + I.send + "</button></form>";
  }
  function cDocs(D, c) {
    return '<div class="g g2"><div class="card"><div class="ch"><h2>' + I.folder + 'Documents de votre projet</h2></div><div class="cb"><ul class="doclist">' + STEPS.map(function (s, i) { return s.docs.map(function (dname) { return "<li>" + I.doc + "<span>" + esc(dname) + ' <small style="color:var(--muted)">· ' + s.t + '</small></span><span class="pill ' + (i < c ? "ok" : i === c ? "cp" : "") + '">' + (i < c ? "Étape terminée" : i === c ? "Étape en cours" : "À venir") + "</span></li>"; }).join(""); }).join("") + '</ul></div></div><div class="card"><div class="ch"><h2>' + I.shield + 'Vos pièces restent protégées</h2></div><div class="cb"><p class="note fr">Les documents personnels (identité, financement, contrat) ne seront déposés qu\'avec une connexion sécurisée et un stockage privé. Cette démonstration n\'en contient aucun.</p><p style="margin:12px 0 0;font-size:13px">En attendant, votre expert vous transmet chaque document par e-mail ou en rendez-vous.</p></div></div></div>';
  }
  function cRdv(D) {
    var R = rdvOf(D.id);
    return '<div class="g g2"><div class="card"><div class="ch"><h2>' + I.cal + 'Mes rendez-vous</h2><span class="sp"></span><button class="btn sm" data-dlg="rdvC">' + I.plus + "Demander un rendez-vous</button></div>" + rdvList(R, false) + '</div><div class="card"><div class="ch"><h2>Comment ça se passe</h2></div><div class="cb"><p style="margin:0 0 10px">Rendez-vous par téléphone, en visio ou au bureau, 142 rue de Rivoli à Paris.</p><p class="note ch2">Votre demande arrive chez votre expert, qui vous confirme le créneau. Aucun rendez-vous n\'est confirmé automatiquement.</p></div></div></div>';
  }
  function cSuivi(D, c) {
    var s = STEPS[c], x = D.steps[c], P = pct(D, c), rk = retained(D), l = lot(rk), r = l ? res(l.ref) : null;
    var it = rk ? itemsOf(D).filter(function (y) { return y.x.key === rk; })[0] : null;
    var R = rdvOf(D.id).filter(function (q) { return q.at > Date.now(); });
    var lastEx = null; threadsOf(D.id).forEach(function (t) { t.msgs.forEach(function (m) { if (m.f === "ex" && (!lastEx || m.at > lastEx.at)) lastEx = m; }); });
    var h = '<div class="g ga"><div><div class="card">' + stepper(D) + '</div><div class="g g3 mt"><div class="card"><div class="cb stepc"><div class="hd"><span class="ic">' + [I.search, I.coins, I.shield, I.edit, I.key][c] + "</span><div><small style=\"color:var(--muted)\">Étape " + (c + 1) + " / 5</small><h3>" + s.t + '</h3></div><span class="pct">' + P + ' %</span></div><div class="pbar"><i style="width:' + P + '%"></i></div><p style="margin:0;font-size:13.5px">Objectif : ' + esc(s.o) + "</p>" +
      (R.length ? '<button class="due" data-cr="rdv">' + I.cal + "<span><b>Prochaine échéance</b><small>" + esc(R[0].obj) + "<br><b style=\"color:var(--ink)\">" + day(R[0].at) + "</b></small></span></button>" : '<button class="due" data-dlg="rdvC">' + I.cal + "<span><b>Aucune échéance fixée</b><small>Demander un rendez-vous à votre expert</small></span></button>") + "</div></div>" +
      '<div class="card"><div class="ch"><h2>' + I.task + "Actions de l'étape</h2></div>" + s.a.map(function (a, j) { var on = x.done.indexOf(j) > -1 || x.st === "fait"; return '<div class="chk"><span class="tick' + (on ? " on" : "") + '">' + (on ? I.check : "") + "</span><span>" + esc(a) + "</span></div>"; }).join("") + '<p class="note" style="margin:8px 14px 14px">Votre expert coche chaque action quand elle est réellement faite.</p></div>' +
      '<div class="card stepdocs"><div class="ch"><h2>' + I.folder + "Documents de l'étape</h2></div><div class=\"cb\"><ul class=\"doclist\">" + s.docs.map(function (dname) { return "<li>" + I.doc + "<span>" + esc(dname) + '<br><small style="color:var(--muted)">Transmis par votre expert</small></span></li>'; }).join("") + "</ul></div></div></div>" +
      '<div class="g mt gh2"><div class="card"><div class="ch"><h2>' + I.cal + 'Prochaines échéances</h2></div>' + rdvList(R, false) + '</div><div class="card"><div class="cb expc"><div class="row"><img src="' + EXPI + '" alt=""><div><b>Mon expert PEGGASE</b><b style="font-weight:600">' + EXPN + '</b><small>Votre conseiller dédié</small></div></div><div class="rds" style="justify-content:flex-start"><button class="rd" data-cr="msgs" aria-label="Écrire">' + I.msg + "</button></div>" + (lastEx ? '<div class="msg" style="max-width:none">' + esc(lastEx.t) + "<small>" + dt(lastEx.at) + "</small></div>" : '<p class="note">Votre expert vous écrit ici à chaque étape.</p>') + "</div></div></div></div>";
    h += '<div class="g" style="align-content:start"><div class="card bien"><div class="im">' + (r && r.img ? '<img src="' + esc(r.img) + '" alt="">' : "") + (l ? '<span class="pill" style="left:10px;background:#fff;color:var(--ink)">' + esc(l.typo.split(" ")[0]) + " · " + m2(l.surf) + '</span>' : "") + '</div><div class="ch" style="border:0;flex-wrap:wrap"><h2>' + I.bld + 'Mon bien</h2><span class="pills">' + (it ? lotPills(it, D) : "") + '</span></div><div class="cb" style="padding-top:0">' + (l ? '<ul class="specs"><li>' + I.pin + esc(r.ville) + " · " + esc(r.depn) + "</li><li>" + I.layers + "Lot " + esc(l.lot) + " · " + esc(l.typo) + "</li><li>" + I.cal + "Livraison " + esc(r.liv) + "</li>" + (it ? "<li>" + I.coins + eur(it.x.prix) + (it.p.fict ? " (montant fictif)" : "") + "</li>" : "") + "<li>" + I.spark + (r.tva ? "TVA 5,5 % possible, sous conditions" : "TVA 20 %") + "</li></ul>" : '<p class="empty" style="padding:8px">Aucun logement retenu pour l\'instant. Il apparaîtra ici dès que vous l\'aurez choisi avec votre expert.</p>') + "</div></div>" +
      '<div class="card conseil"><div class="cb" style="text-align:center;display:grid;gap:10px;padding:20px"><b style="font-size:18px;color:var(--ink)">' + I.spark.replace('class="i"', 'class="i" style="color:var(--champ-d)"') + " Besoin d'un conseil ?</b><p style=\"margin:0\">Une question sur le financement, les aides ou la prochaine étape ?</p><button class=\"btn wide\" data-cr=\"msgs\">" + I.msg + "Échanger avec mon expert " + I.arrow + "</button></div></div></div></div>";
    h += '<div class="reassure"><div>' + I.shield + "Un accompagnement personnalisé</div><div>" + I.layers + "Vos documents au même endroit</div><div>" + I.bell + "Des notifications pour ne rien manquer</div><div>" + I.key + "Un suivi clair jusqu'à la remise des clés</div></div>";
    return h;
  }

  /* ---------- Dialogues ---------- */
  function dialogs() {
    if (S.viewer) return viewer();
    if (!S.dlg) return "";
    var D = me(), box = "";
    if (S.dlg === "projet") box = '<div class="box sm"><div class="ch"><h2>Modifier mon projet</h2><span class="sp"></span><button class="x" data-close aria-label="Fermer">' + I.x + '</button></div><div class="cb"><form id="cprojet" class="fg">' + critFields(D.crit) + '</form><div style="display:flex;gap:10px;margin-top:14px"><button class="btn" data-savecrit>' + I.check + 'Enregistrer</button><button class="btn gh" data-close>Annuler</button></div><p class="note" style="margin-top:10px">Votre expert est prévenu de chaque modification.</p></div></div>';
    else if (S.dlg === "prospect") box = '<div class="box sm"><div class="ch"><h2>Nouveau prospect ' + demoLbl() + '</h2><span class="sp"></span><button class="x" data-close aria-label="Fermer">' + I.x + '</button></div><div class="cb"><form id="nprosp" class="fg"><div class="f"><label for="np-n">Prénom et initiale (fictifs)</label><input id="np-n" name="nom" placeholder="ex. Léa P." required></div><div class="f"><label for="np-o">Origine</label><select id="np-o" name="orig"><option>Appel entrant</option><option>Recommandation (parrainage)</option><option>Salon ou événement</option><option>Lead Leadpoint</option></select></div>' + critFields({ usage: "Habiter", budget: 300000, deps: [], ty: [], surf: 0, ext: false, park: false }) + '</form><div style="display:flex;gap:10px;margin-top:14px"><button class="btn" data-newp>' + I.plus + 'Créer le dossier</button><button class="btn gh" data-close>Annuler</button></div><p class="note" style="margin-top:10px">Aucune donnée personnelle réelle dans cette démonstration.</p></div></div>';
    else if (S.dlg === "rdvE" || S.dlg === "rdvC") { var ex = S.dlg === "rdvE"; var dd = new Date(Date.now() + 864e5 * 3); box = '<div class="box sm"><div class="ch"><h2>' + (ex ? "Planifier un rendez-vous" : "Demander un rendez-vous") + '</h2><span class="sp"></span><button class="x" data-close aria-label="Fermer">' + I.x + '</button></div><div class="cb"><form id="frdv" class="fg">' + (ex ? '<div class="f" style="grid-column:1/-1"><label for="rv-d">Client</label><select id="rv-d" name="dos">' + S.dossiers.map(function (x) { return '<option value="' + x.id + '"' + (S.r === "dossier:" + x.id ? " selected" : "") + ">" + esc(x.nom) + "</option>"; }).join("") + "</select></div>" : "") + '<div class="f"><label for="rv-j">Date souhaitée</label><input id="rv-j" name="jour" type="date" value="' + dd.toISOString().slice(0, 10) + '"></div><div class="f"><label for="rv-h">Heure</label><input id="rv-h" name="heure" type="time" value="10:00"></div><div class="f"><label for="rv-m">Format</label><select id="rv-m" name="mode"><option>Téléphone</option><option>Visio</option><option>Au bureau (Paris 1er)</option></select></div><div class="f"><label for="rv-o">Objet</label><input id="rv-o" name="obj" value="' + esc(S.rdvObj || (ex ? "Point sur le projet" : "Échange sur mon projet")) + '"></div></form><div style="display:flex;gap:10px;margin-top:14px"><button class="btn" data-saverdv="' + (ex ? "e" : "c") + '">' + I.cal + (ex ? "Planifier" : "Envoyer ma demande") + '</button><button class="btn gh" data-close>Annuler</button></div><p class="note" style="margin-top:10px">' + (ex ? "Démonstration : rien n'est écrit dans un vrai agenda." : "Votre expert vous confirme le créneau. Rien n'est confirmé automatiquement.") + "</p></div></div>"; }
    else if (S.dlg === "cmp") {
      var it = itemsOf(D).filter(function (x) { return S.cmp.indexOf(x.k) > -1; });
      var rows = [["Ville", function (x) { return x.r.ville; }], ["Lot", function (x) { return x.l.lot; }], ["Typologie", function (x) { return x.l.typo; }], ["Surface", function (x) { return m2(x.l.surf); }], ["Étage", function (x) { return x.l.etage || "—"; }], ["Extérieur", function (x) { return x.l.ext || "Aucun"; }], ["Parking", function (x) { return x.l.park ? "Inclus" : "Non"; }], ["Livraison", function (x) { return x.r.liv; }], ["Prix confirmé", function (x) { return eur(x.x.prix); }], ["Prix au m²", function (x) { return eur(x.x.prix / x.l.surf); }], ["TVA", function (x) { return x.r.tva ? "5,5 % possible" : "20 %"; }]];
      box = '<div class="box"><div class="ch"><h2>' + I.scale + 'Comparer les logements</h2><span class="sp"></span><button class="x" data-close aria-label="Fermer">' + I.x + '</button></div><div class="tw"><table class="tbl"><thead><tr><th></th>' + it.map(function (x) { return '<th style="min-width:150px">' + (x.r.img ? '<img src="' + esc(x.r.img) + '" alt="" style="width:100%;height:80px;object-fit:cover;border-radius:10px;margin-bottom:6px">' : "") + esc(x.r.ville) + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (rw) { return "<tr><td style=\"color:var(--muted);font-weight:600\">" + rw[0] + "</td>" + it.map(function (x) { return "<td><b>" + esc(rw[1](x)) + "</b></td>"; }).join("") + "</tr>"; }).join("") + '</tbody></table></div><div class="cb"><p class="note">Prix au m² = prix confirmé ÷ surface.</p></div></div>';
    }
    return '<div class="dlg" role="dialog" aria-modal="true" aria-label="Fenêtre">' + box + "</div>";
  }
  function viewer() {
    var v = S.viewer, x = itemsOf(me()).filter(function (y) { return y.k === v.k; })[0]; if (!x) { S.viewer = null; return ""; }
    return '<div class="dlg" role="dialog" aria-modal="true" aria-label="Plans et visuels"><div class="box"><div class="ch"><h2>' + esc(x.r.ville) + " · lot " + esc(x.l.lot) + '</h2><span class="sp"></span><div class="seg"><button data-vt="persp" aria-pressed="' + (v.t !== "plan") + '">Perspective</button><button data-vt="plan" aria-pressed="' + (v.t === "plan") + '">Plan du logement</button></div><button class="x" data-close aria-label="Fermer">' + I.x + '</button></div><div class="viewer">' +
      (v.t === "plan" && PLANS[x.x.key] ? '<img src="' + PLANS[x.x.key] + '" alt="Plan du lot ' + esc(x.l.lot) + '" style="background:#fff;max-height:70vh;width:auto;max-width:100%">' : v.t === "plan" ? '<div class="planbox" style="cursor:default">' + I.plan + "<b>Plan officiel en cours d'intégration</b>Le plan de ce lot est publié par le promoteur. Il s'affichera ici dès l'accord de diffusion. Votre expert vous l'envoie sur simple demande.<span class=\"btn sm\" data-askl=\"" + x.k + '" role="button" tabindex="0" style="margin-top:6px">Demander le plan</span></div>' : x.r.img ? '<img src="' + esc(x.r.img) + '" alt="Perspective de la résidence à ' + esc(x.r.ville) + '">' : "") +
      '</div><div class="cb" style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)"><span>' + (v.t === "plan" && PLANS[x.x.key] ? "Plan du promoteur, document non contractuel" : "Perspective non contractuelle") + "</span><span>Relevé du " + MAJ + "</span></div></div></div>";
  }

  /* ---------- Actions ---------- */
  function go(arr) { if (!arr || !arr.length) return; if (arr[0] === "dossier") { S.v = "crm"; S.r = "dossier:" + arr[1]; S.tab = arr[2] || "projet"; } else if (arr[0] === "cr") { S.v = "cli"; if (arr[2]) S.cid = arr[2]; S.cr = arr[1]; } }
  function itemByK(k) { return itemsOf(me()).filter(function (y) { return y.k === k; })[0]; }
  function setRep(k, rep) {
    var x = itemByK(k); if (!x) return; var D = me(); x.x.rep = rep;
    var lab = { interesse: "souhaite", ecarte: "a écarté", rdv: "demande un rendez-vous pour" }[rep];
    notifE(D.nom + " " + lab + " le lot " + x.l.lot + " (" + x.r.ville + ")", ["dossier", D.id, "proposition"]); ev(D, "Réponse client : " + lab + " le lot " + x.l.lot);
    if (rep === "interesse") S.tasks.push({ id: Date.now(), dos: D.id, t: "Confirmer la disponibilité du lot " + x.l.lot + " à " + x.r.ville, due: Date.now() + 864e5, who: MOI, done: false });
    toast(rep === "ecarte" ? "Logement écarté. Votre expert est prévenu." : "Votre expert est prévenu.");
  }
  function bind() {
    app.onclick = function (e) {
      var t = e.target.closest("button,[data-r],[data-cr],[data-askl],a[data-noop],input[data-step],input[data-cmp]"); if (!t) return;
      if (t.matches("a[data-noop]")) { e.preventDefault(); return; }
      var a = t.dataset;
      if (a.logout !== undefined) { REEL.deconnexion(); return; }
      if (a.v) { S.v = a.v; S.bellOpen = S.bellE = false; }
      else if (a.dev) S.dev = a.dev;
      else if (a.reset !== undefined) { S = S.scen === "full" ? full() : fresh(); toast("Démonstration remise à zéro."); }
      else if (a.guide) { var GM = { qual: ["dossier", "D-1024", "projet"], rech: ["dossier", "D-1024", "recherche"], sel: ["dossier", "D-1024", "recherche"], prop: ["dossier", "D-1024", "proposition"], notif: ["cr", "home"], plan: ["cr", "props"], quest: ["cr", "props"], rep: ["dossier", "D-1024", "echanges"], suivi: ["dossier", "D-1024", "suivi"] }; S.cid = "D-1024"; S.dlg = null; S.viewer = null; go(GM[GUIDE[+a.guide][0]]); }
      else if (a.r) { S.r = a.r; S.bellE = false; if (a.r.indexOf("dossier:") === 0) S.tab = "projet"; S.q = ""; }
      else if (a.tab) { S.tab = a.tab; if (a.tab === "recherche") mark("rech"); }
      else if (a.go) go(JSON.parse(a.go));
      else if (a.qual) { var Dq = dos(a.qual); readCrit(d.getElementById("qual"), Dq.crit); Dq.qual = true; ev(Dq, "Qualification enregistrée"); S.tasks.forEach(function (x) { if (x.dos === Dq.id && /Qualifier/.test(x.t)) x.done = true; }); mark("qual"); toast("Qualification enregistrée. L'onglet Recherche filtre le catalogue."); }
      else if (a.pick) { var D = dos(S.r.slice(8)), i = D.sel.indexOf(a.pick); if (i > -1) D.sel.splice(i, 1); else { D.sel.push(a.pick); mark("sel"); } }
      else if (a.send) sendProp(a.send);
      else if (a.internal) { var inp = d.getElementById("r" + a.internal); if (inp.value.trim()) { thread(a.internal).msgs.push({ f: "int", t: inp.value.trim(), at: Date.now() }); toast("Note interne enregistrée, invisible pour le client."); } }
      else if (a.step) { var p2 = a.step.split("|"), D2 = dos(S.r.slice(8)), s = D2.steps[+p2[0]], j = +p2[1], ix = s.done.indexOf(j); if (ix > -1) s.done.splice(ix, 1); else { s.done.push(j); ev(D2, "Action réalisée : " + STEPS[+p2[0]].a[j]); notifC(D2.id, "Votre suivi a avancé : " + STEPS[+p2[0]].a[j], ["cr", "suivi"]); mark("suivi"); } }
      else if (a.stst) { var q = a.stst.split("|"), D3 = dos(S.r.slice(8)); D3.steps[+q[0]].st = q[1]; if (q[1] === "fait") D3.steps[+q[0]].done = STEPS[+q[0]].a.map(function (_, z) { return z; }); ev(D3, "Étape " + STEPS[+q[0]].t + (q[1] === "fait" ? " terminée" : " en cours")); notifC(D3.id, "Étape " + STEPS[+q[0]].t + (q[1] === "fait" ? " terminée" : " commencée"), ["cr", "suivi"]); if (q[1] === "fait" && +q[0] < 4 && D3.steps[+q[0] + 1].st === "afaire") D3.steps[+q[0] + 1].st = "cours"; mark("suivi"); }
      else if (a.task) { S.tasks.push({ id: Date.now(), dos: a.task, t: "Relancer " + dos(a.task).nom, due: Date.now() + 864e5 * 2, who: MOI, done: false }); toast("Relance programmée dans 2 jours."); }
      else if (a.tdone || a.cmp) return;
      else if (a.cr) { S.v = "cli"; S.cr = a.cr; S.bellOpen = false; S.dlg = null; S.viewer = null; if (a.cr === "props") mark("notif"); }
      else if (a.bell !== undefined) { S.bellOpen = !S.bellOpen; if (S.bellOpen) mark("notif"); }
      else if (a.bellE !== undefined) S.bellE = !S.bellE;
      else if (a.cn) { var n = S.nC[me().id][+a.cn]; n.read = true; S.bellOpen = false; go(n.go); }
      else if (a.ne) { var n2 = S.nE[+a.ne]; n2.read = true; S.bellE = false; go(n2.go); }
      else if (a.view) { var v = a.view.split("|"); S.viewer = { k: v[0], t: v[1] }; S.dlg = null; mark("plan"); }
      else if (a.vt) S.viewer.t = a.vt;
      else if (a.close !== undefined) { S.viewer = null; S.dlg = null; S.rdvObj = ""; }
      else if (a.dlg) { S.dlg = a.dlg; S.rdvObj = ""; }
      else if (a.rep) { var rr = a.rep.split("|"); setRep(rr[0], rr[1]); }
      else if (a.psel) { S.psel = a.psel; S.ptab = "det"; S.cr = "props"; }
      else if (a.ptab) S.ptab = a.ptab;
      else if (a.lfav) { var key = S.cid + ":" + a.lfav, ii = S.lotFav.indexOf(key); if (ii > -1) S.lotFav.splice(ii, 1); else { S.lotFav.push(key); var xx = itemByK(a.lfav); if (xx) notifE(me().nom + " a ajouté le lot " + xx.l.lot + " à ses favoris", ["dossier", me().id, "proposition"]); } }
      else if (a.rfav) { var F = S.favs[me().id] || []; F.splice(F.indexOf(a.rfav), 1); }
      else if (a.cmpX) S.cmp.splice(S.cmp.indexOf(a.cmpX), 1);
      else if (a.askl) { var xa = itemByK(a.askl); S.viewer = null; S.psel = a.askl; S.cr = "props"; S.v = "cli"; S.focusChat = true; if (xa) S.ptab = S.ptab || "det"; }
      else if (a.rdvl) { var xr = itemByK(a.rdvl); S.dlg = "rdvC"; S.rdvObj = xr ? "Visite et échange sur le lot " + xr.l.lot + " (" + xr.r.ville + ")" : ""; if (xr) setRep(a.rdvl, "rdv"); }
      else if (a.docreq) { var xd = itemByK(a.docreq); if (xd) ask(me(), ctxOf(xd), "Pouvez-vous m'envoyer la notice descriptive et la grille de prix à jour ?"); }
      else if (a.askres) { var rq = res(a.askres); ask(me(), "Résidence " + rq.ville + " (réf. " + rq.ref + ")", "Pouvez-vous m'envoyer les plans disponibles de cette résidence ?"); }
      else if (a.savecrit !== undefined) { var Dc = me(); readCrit(d.getElementById("cprojet"), Dc.crit); ev(Dc, "Critères modifiés par le client"); notifE(Dc.nom + " a modifié ses critères", ["dossier", Dc.id, "projet"]); S.dlg = null; toast("Projet mis à jour. Votre expert est prévenu."); }
      else if (a.newp !== undefined) { var f = d.getElementById("nprosp"), nm = f.nom.value.trim(); if (!nm) { f.nom.focus(); return; } var id = "D-" + (1040 + S.dossiers.length), ND = { id: id, nom: nm, ini: nm.replace(/[^A-Za-zÀ-ÿ\s]/g, "").split(/\s+/).filter(Boolean).map(function (z) { return z[0]; }).join("").slice(0, 2).toUpperCase() || "?", type: "", origine: f.orig.value + " (saisie fictive)", at: Date.now(), crit: { zone: "Île-de-France" }, stage: "recherche", qual: false, sel: [], steps: steps(0), ev: [{ at: Date.now(), t: "Dossier créé dans le CRM" }] }; readCrit(f, ND.crit); ND.type = ND.crit.usage === "Habiter" ? "Résidence principale" : "Investissement locatif"; S.dossiers.push(ND); S.nC[id] = []; S.favs[id] = []; S.tasks.push({ id: Date.now(), dos: id, t: "Qualifier le projet de " + nm, due: Date.now() + 864e5, who: MOI, done: false }); S.dlg = null; S.r = "dossier:" + id; S.tab = "projet"; toast("Dossier créé, avec une tâche de qualification."); }
      else if (a.saverdv) { var fr = d.getElementById("frdv"), did = a.saverdv === "e" ? fr.dos.value : me().id, at = new Date(fr.jour.value + "T" + (fr.heure.value || "10:00")).getTime() || Date.now() + 864e5 * 3, Dr = dos(did), R = { id: Date.now(), dos: did, at: at, mode: fr.mode.value, obj: fr.obj.value || "Rendez-vous", st: a.saverdv === "e" ? "confirme" : "demande" }; S.rdv.push(R); ev(Dr, (R.st === "demande" ? "Rendez-vous demandé : " : "Rendez-vous planifié : ") + R.obj); if (R.st === "demande") { notifE(Dr.nom + " demande un rendez-vous", ["dossier", did, "projet"]); S.tasks.push({ id: Date.now() + 1, dos: did, t: "Confirmer le rendez-vous de " + Dr.nom, due: Date.now() + 864e5, who: MOI, done: false }); toast("Demande envoyée. Votre expert vous confirme le créneau."); } else { notifC(did, "Rendez-vous confirmé : " + R.obj + " le " + day(at), ["cr", "rdv"]); toast("Rendez-vous planifié. Le client est notifié."); } S.dlg = null; }
      else if (a.rok) { var R2 = S.rdv.filter(function (x) { return String(x.id) === a.rok; })[0]; R2.st = "confirme"; notifC(R2.dos, "Votre rendez-vous est confirmé : " + day(R2.at), ["cr", "rdv"]); ev(dos(R2.dos), "Rendez-vous confirmé"); toast("Rendez-vous confirmé. Le client est notifié."); }
      else if (a.dd) { var z = a.dd.split("|"); if (z[0] === "d") { S.r = "dossier:" + z[1]; S.tab = "projet"; } else { S.r = "catalogue"; } S.q = ""; }
      else return;
      save(); render();
      if (S.focusChat) { S.focusChat = false; var c = d.getElementById("chq"); if (c) { c.focus(); c.scrollIntoView({ block: "center" }); } }
    };
    app.onchange = function (e) {
      var t = e.target;
      if (t.dataset.pf !== undefined) { var D = dos(S.r.slice(8)), p = draft(D), k = t.dataset.pf.split("|"); p.lots[+k[0]][k[1]] = t.type === "checkbox" ? t.checked : k[1] === "prix" ? t.value.replace(/[^\d]/g, "") : t.value; save(); render(); }
      else if (t.dataset.pmsg !== undefined) { draft(dos(S.r.slice(8))).msg = t.value; save(); }
      else if (t.dataset.tdone) { var T = S.tasks.filter(function (x) { return String(x.id) === t.dataset.tdone; })[0]; T.done = t.checked; if (T.done) ev(dos(T.dos), "Tâche terminée : " + T.t); save(); render(); }
      else if (t.dataset.cmp) { var i = S.cmp.indexOf(t.dataset.cmp); if (i > -1) S.cmp.splice(i, 1); else { if (S.cmp.length >= 3) { t.checked = false; toast("Trois logements au plus dans le comparatif."); return; } S.cmp.push(t.dataset.cmp); } save(); render(); }
      else if (t.dataset.scen !== undefined) { var v0 = S.v; S = t.value === "full" ? full() : fresh(); S.v = v0; save(); render(); }
      else if (t.dataset.lst) { var z = t.dataset.lst.split("|"), P = S.props.filter(function (q) { return q.id === z[0]; })[0], X = P.lots[+z[1]], L0 = lot(X.key), Dz = dos(P.dos); X.st = t.value; if (!X.st) X.optUntil = 0; ev(Dz, "Lot " + L0.lot + " : " + ({ option: "optionné", reserve: "réservé" }[X.st] || "statut retiré")); if (X.st) { notifC(Dz.id, X.st === "option" ? "Votre expert a posé une option sur le lot " + L0.lot : "Le lot " + L0.lot + " est réservé pour vous", ["cr", "props"]); if (X.st === "reserve") Dz.retenu = X.key; } toast(X.st ? "Statut enregistré. Le client est notifié." : "Statut retiré."); save(); render(); }
      else if (t.dataset.lopt) { var z2 = t.dataset.lopt.split("|"), P2 = S.props.filter(function (q) { return q.id === z2[0]; })[0]; P2.lots[+z2[1]].optUntil = t.value ? new Date(t.value + "T12:00").getTime() : 0; save(); render(); }
      else if (t.dataset.pj !== undefined) { var fo = t.closest("form"), sp = fo && fo.querySelector(".pjn"); if (sp) sp.textContent = t.files[0] ? t.files[0].name : ""; return; }
      else if (t.dataset.cid !== undefined) { S.cid = t.value; S.cr = "home"; S.psel = null; save(); render(); }
    };
    app.oninput = function (e) {
      var t = e.target; if (t.dataset.qs === undefined) return;
      S.q = t.value; var q = t.value.trim().toLowerCase(), dd = d.getElementById("qsd");
      if (!q) { dd.hidden = true; return; }
      var A = S.dossiers.filter(function (D) { return (D.nom + " " + D.id + " " + D.type).toLowerCase().indexOf(q) > -1; }).slice(0, 5).map(function (D) { return '<button data-dd="d|' + D.id + '"><span class="av" style="width:30px;height:30px;font-size:11px">' + esc(D.ini) + "</span><span><b>" + esc(D.nom) + "</b><br><small>Dossier · " + esc(stageLabel(D.stage)) + "</small></span></button>"; });
      var B = RES.filter(function (r) { return (r.ville + " " + r.ref + " " + r.depn).toLowerCase().indexOf(q) > -1; }).slice(0, 5).map(function (r) { return '<button data-dd="r|' + r.ref + '">' + I.bld + "<span><b>" + esc(r.ville) + "</b><br><small>Résidence · réf. " + esc(r.ref) + " · " + (LOTS[r.ref] || []).length + " logements</small></span></button>"; });
      dd.innerHTML = (A.concat(B).join("") || '<p class="empty">Aucun résultat.</p>'); dd.hidden = false;
    };
    app.onsubmit = function (e) {
      e.preventDefault(); var f = e.target;
      var TX = f.querySelector('input:not([type="file"])'), AT = readAtt(f);
      if (f.dataset.reply) { var v = TX.value.trim(); if (!v && !AT) return; var th = thread(f.dataset.reply), D = dos(th.dos); if (S.v === "crm") { th.msgs.push({ f: "ex", t: v, att: AT, at: Date.now() }); th.uC = true; notifC(D.id, "Votre expert vous a répondu : " + th.ctx, ["cr", "msgs"]); ev(D, "Réponse envoyée au client"); mark("rep"); toast("Réponse envoyée. Le client est notifié."); } else { th.msgs.push({ f: "cl", t: v, att: AT, at: Date.now() }); th.uE = true; notifE(D.nom + " a écrit · " + th.ctx, ["dossier", D.id, "echanges"]); mark("quest"); toast("Message envoyé à votre expert."); } }
      else if (f.dataset.chat) { var q2 = TX.value.trim(); if (!q2 && !AT) return; var x = itemByK(f.dataset.chat); ask(me(), ctxOf(x), q2, AT); }
      else if (f.dataset.newq !== undefined) { var q = TX.value.trim(); if (!q && !AT) return; ask(me(), "Mon projet", q, AT); }
      else return;
      save(); render();
    };
    app.querySelectorAll("[data-multi] button,[data-flag]").forEach(function (b) { b.addEventListener("click", function (e) { e.stopPropagation(); b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); }); });
    d.onkeydown = function (e) { if (e.key === "Escape" && (S.viewer || S.dlg || S.bellOpen || S.bellE)) { S.viewer = null; S.dlg = null; S.bellOpen = S.bellE = false; save(); render(); } };
    var dl = app.querySelector(".dlg"); if (dl) { var fo = dl.querySelector("input,select,button"); if (fo) fo.focus(); dl.addEventListener("click", function (e) { if (e.target === dl) { S.viewer = null; S.dlg = null; save(); render(); } }); }
  }
  function thread(id) { return S.threads.filter(function (t) { return t.id === id; })[0]; }
  function ask(D, ctx, q, att) { var th = S.threads.filter(function (t) { return t.dos === D.id && t.ctx === ctx; })[0]; if (!th) { th = { id: "T" + (S.threads.length + 1), dos: D.id, ctx: ctx, msgs: [] }; S.threads.push(th); } th.msgs.push({ f: "cl", t: q, att: att || null, at: Date.now() }); th.uE = true; notifE(D.nom + (att ? " a envoyé une pièce jointe · " : " pose une question · ") + ctx, ["dossier", D.id, "echanges"]); ev(D, "Question du client · " + ctx); mark("quest"); toast("Question envoyée. Votre expert est prévenu."); }
  function sendProp(id) {
    var p = S.props.filter(function (x) { return x.id === id; })[0], D = dos(p.dos);
    if (!p.lots.every(function (x) { return x.verif && x.prix; })) return;
    p.sent = Date.now(); D.sel = []; ev(D, "Proposition " + p.id + " transmise (" + p.lots.length + " logements)"); notifC(D.id, "Nouvelle proposition de votre expert : " + p.lots.length + " logement(s)", ["cr", "props", D.id]);
    S.tasks.push({ id: Date.now(), dos: D.id, t: "Faire le point sur la proposition " + p.id + " avec " + D.nom, due: Date.now() + 864e5 * 3, who: MOI, done: false });
    toast("Proposition transmise. " + D.nom + " reçoit une notification dans Mon espace.");
  }
  if (REEL) w.PEGGASE_APP = { remplacer: function (n) { S = n; render(); }, etat: function () { return S; }, toast: toast };
  render();
})();
