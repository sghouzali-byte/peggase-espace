/* PEGGASE · couche réelle du CRM et de Mon espace (10/12/2026).
   Charge l'état depuis Supabase, le traduit au format des écrans validés, puis renvoie chaque action à la base.
   La sécurité reste dans la base (règles RLS) : ce fichier ne contient aucun secret et ne décide d'aucun droit. */
(function () {
  "use strict";
  var C = window.PEGGASE_CONFIG, api = window.PEGGASE_API, sb = api.client;
  var MOI = null, PROFIL = null, EQUIPE = false, INDEX = {}, RES_ID = {}, RES_CODE = {}, PREV = null, FILES = {}, occupe = Promise.resolve();
  var UI = ["v", "dev", "r", "tab", "cr", "cid", "ptab", "psel", "cmp", "q", "dlg", "viewer", "bellOpen", "bellE", "g", "rdvObj", "focusChat", "lotFav0"];

  function ms(t) { return t ? new Date(t).getTime() : 0; }
  function iso(t) { return new Date(t).toISOString(); }
  function jour(t) { var x = new Date(t); return x.getFullYear() + "-" + ("0" + (x.getMonth() + 1)).slice(-2) + "-" + ("0" + x.getDate()).slice(-2); }
  function uuid() { return crypto.randomUUID(); }
  function ok(r) { if (r && r.error) throw r.error; return r ? r.data : null; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function nomDe(c) { return ((c && c.prenom ? c.prenom + " " : "") + (c && c.nom ? c.nom : "")).trim() || "Client"; }
  function initiales(n) { return n.replace(/[^A-Za-zÀ-ÿ\s-]/g, "").split(/[\s-]+/).filter(Boolean).map(function (z) { return z[0]; }).join("").slice(0, 2).toUpperCase() || "?"; }
  function alerte(t) { if (window.PEGGASE_APP) window.PEGGASE_APP.toast(t); else console.warn(t); }

  var STAGE = { nouveau: "recherche", qualifie: "recherche", recherche: "recherche", selection: "selection", reservation: "reserve", livraison: "livraison", clos: "livraison" };
  var STATUT = { recherche: "recherche", selection: "selection", reserve: "reservation", livraison: "livraison" };
  var ST_E = { a_faire: "afaire", en_cours: "cours", faite: "fait" }, ST_B = { afaire: "a_faire", cours: "en_cours", fait: "faite" };
  var REP_E = { souhaite: "interesse", visite: "rdv", ecarte: "ecarte", question: "" }, REP_B = { interesse: "souhaite", rdv: "visite", ecarte: "ecarte" };
  var MODE_E = { telephone: "Téléphone", visio: "Visio", bureau: "Au bureau", visite: "Visite" };
  function modeB(l) { l = String(l || "").toLowerCase(); return /visio/.test(l) ? "visio" : /t[ée]l[ée]phone/.test(l) ? "telephone" : /visite/.test(l) ? "visite" : "bureau"; }
  function goC(c) { return ["cr", { props: "props", msgs: "msgs", suivi: "suivi", rdv: "rdv", docs: "docs" }[c] || "home"]; }
  function goE(c, ref) { return ["dossier", ref, { msgs: "echanges", dossier: "proposition", projet: "projet", agenda: "projet" }[c] || "projet"]; }

  /* ---------- Chargement ---------- */
  function charger() {
    var q = [
      sb.from("dossiers").select("id, reference, relation, statut, qualifie, type_projet, origine, created_at, contacts(id, prenom, nom, profil_id), criteres_recherche(details), dossier_etapes(etape, statut, actions_faites), dossier_acces(profil_id, niveau, revoque_le, profils!dossier_acces_profil_id_fkey(prenom, nom, email)), dossier_evenements(texte, created_at)").order("created_at"),
      sb.from("propositions").select("id, reference, dossier_id, message, statut, envoyee_le, proposition_lots(id, ordre, lot_id, prix_propose, offre_commerciale, avantages, limites, avis_expert, pourquoi, reponse_client, vu_par_client_le, lots(numero, residences(code)))").order("created_at"),
      sb.from("options_reservations").select("id, dossier_id, lot_id, proposition_lot_id, type, statut, fin"),
      sb.from("conversations").select("id, dossier_id, sujet, created_at, messages(id, auteur_id, contenu, created_at, lu_par_client_le, lu_par_equipe_le)").order("created_at"),
      EQUIPE ? sb.from("notes_internes").select("id, dossier_id, conversation_id, auteur_id, contenu, created_at") : Promise.resolve({ data: [] }),
      sb.from("favoris").select("id, dossier_id, lot_id, residence_id"),
      sb.from("rendez_vous").select("id, dossier_id, debut, mode, statut, objet, created_at"),
      EQUIPE ? sb.from("taches").select("id, dossier_id, titre, echeance, faite, responsable_id").order("created_at") : Promise.resolve({ data: [] }),
      sb.from("notifications").select("id, dossier_id, type, titre, cible, lu_le, created_at").order("created_at", { ascending: false }).limit(60),
      sb.from("documents_dossier").select("id, dossier_id, message_id, nom, mime, taille_octets, chemin_stockage, visibilite"),
      sb.from("residences").select("id, code"),
      sb.from("documents_officiels").select("chemin_stockage, type, lot_id, lots(numero, residences(code))").in("type", ["plan_logement", "plan_local"]),
      EQUIPE ? sb.rpc("index_lots") : Promise.resolve({ data: [] })
    ];
    return Promise.all(q).then(function (R) {
      R.forEach(function (r, i) { if (r.error) { r.error.message = "lecture " + i + " : " + r.error.message; throw r.error; } });
      var dos = R[0].data, props = R[1].data, opts = R[2].data, convs = R[3].data, notes = R[4].data, favs = R[5].data, rdv = R[6].data,
        taches = R[7].data, notifs = R[8].data, docs = R[9].data, res = R[10].data, plans = R[11].data;
      RES_ID = {}; RES_CODE = {}; res.forEach(function (r) { RES_ID[r.code] = r.id; RES_CODE[r.id] = r.code; });
      (R[12].data || []).forEach(function (x) { INDEX[x.cle] = x.id; });
      var REF = {}, CLI = {}, NOMS = {};
      dos.forEach(function (d) { REF[d.id] = d.reference; CLI[d.id] = d.contacts && d.contacts.profil_id; (d.dossier_acces || []).forEach(function (a) { if (a.profils) NOMS[a.profil_id] = a.profils.prenom || ""; }); });
      NOMS[MOI.id] = MOI.prenom;
      var S = { v: EQUIPE ? "crm" : "cli", dev: "desk", r: "dash", tab: "projet", cr: "home", cid: dos[0] ? dos[0].reference : "", ptab: "det", psel: null, cmp: [], lotFav: [], q: "", g: {}, scen: "reel",
        dossiers: [], props: [], threads: [], nC: {}, nE: [], tasks: [], rdv: [], favs: {} };
      "qual rech sel prop notif plan quest rep suivi".split(" ").forEach(function (k) { S.g[k] = 1; });
      var cleLot = {};
      props.forEach(function (p) { (p.proposition_lots || []).forEach(function (pl) { if (pl.lots && pl.lots.residences) cleLot[pl.lot_id] = pl.lots.residences.code + "|" + pl.lots.numero; }); });
      dos.forEach(function (d) {
        var c = (d.criteres_recherche && (d.criteres_recherche.details || (d.criteres_recherche[0] || {}).details)) || {};
        var crit = Object.assign({ zone: "Île-de-France", deps: [], ty: [], budget: 0, surf: 0, ext: false, park: false, liv: "", usage: "Habiter" }, c);
        var et = (d.dossier_etapes || []).slice().sort(function (a, b) { return a.etape - b.etape; });
        var steps = [0, 1, 2, 3, 4].map(function (i) { var e = et[i]; return { st: e ? ST_E[e.statut] : "afaire", done: e ? (e.actions_faites || []).slice() : [] }; });
        var nom = nomDe(d.contacts);
        S.dossiers.push({ id: d.reference, _id: d.id, nom: nom, ini: initiales(nom), type: d.type_projet || (crit.usage === "Investir" ? "Investissement locatif" : "Résidence principale"),
          origine: d.origine || "", at: ms(d.created_at), crit: crit, stage: STAGE[d.statut] || "recherche", qual: !!d.qualifie, sel: [], steps: steps,
          ev: (d.dossier_evenements || []).map(function (e) { return { at: ms(e.created_at), t: e.texte }; }).sort(function (a, b) { return b.at - a.at; }) });
        S.nC[d.reference] = []; S.favs[d.reference] = [];
      });
      props.forEach(function (p) {
        var ref = REF[p.dossier_id]; if (!ref) return;
        var L = (p.proposition_lots || []).slice().sort(function (a, b) { return a.ordre - b.ordre; });
        var vus = L.filter(function (x) { return x.vu_par_client_le; });
        S.props.push({ id: p.reference, _id: p.id, dos: ref, msg: p.message || "", sent: p.statut === "envoyee" ? ms(p.envoyee_le) : 0,
          seen: L.length && vus.length === L.length ? Math.max.apply(null, vus.map(function (x) { return ms(x.vu_par_client_le); })) : 0,
          lots: L.map(function (x) {
            var o = opts.filter(function (z) { return z.lot_id === x.lot_id && z.dossier_id === p.dossier_id && (z.statut === "active" || z.statut === "signee"); })[0];
            return { key: cleLot[x.lot_id] || "", _pl: x.id, _lot: x.lot_id, prix: x.prix_propose ? String(Math.round(x.prix_propose)) : "", verif: true, plus: x.avantages || "", moins: x.limites || "",
              obs: x.avis_expert || "", why: x.pourquoi || "", rep: REP_E[x.reponse_client] || "", st: o ? (o.type === "option" ? "option" : "reserve") : "", optUntil: o && o.fin ? ms(o.fin + "T12:00") : 0, offre: x.offre_commerciale || "", _opt: o ? o.id : null };
          }) });
        S.props[S.props.length - 1].lots.forEach(function (x) { if (x.st === "reserve") { var D = S.dossiers.filter(function (z) { return z.id === ref; })[0]; if (D) D.retenu = x.key; } });
      });
      convs.forEach(function (c) {
        var ref = REF[c.dossier_id]; if (!ref) return; var cli = CLI[c.dossier_id];
        var m = (c.messages || []).map(function (x) {
          var dj = docs.filter(function (z) { return z.message_id === x.id; })[0];
          return { _id: x.id, f: x.auteur_id === cli ? "cl" : "ex", t: x.contenu, at: ms(x.created_at), att: dj ? { n: dj.nom, s: dj.taille_octets, t: dj.mime, path: dj.chemin_stockage } : null, _lc: x.lu_par_client_le, _le: x.lu_par_equipe_le };
        });
        notes.filter(function (n) { return n.conversation_id === c.id; }).forEach(function (n) { m.push({ _id: n.id, f: "int", t: n.contenu, at: ms(n.created_at) }); });
        m.sort(function (a, b) { return a.at - b.at; });
        S.threads.push({ id: c.id, _id: c.id, dos: ref, ctx: c.sujet, msgs: m,
          uC: m.some(function (x) { return x.f === "ex" && !x._lc; }), uE: m.some(function (x) { return x.f === "cl" && !x._le; }) });
      });
      dos.forEach(function (d) {
        var libres = notes.filter(function (n) { return n.dossier_id === d.id && !n.conversation_id; });
        if (libres.length) S.threads.push({ id: "N-" + d.id, _pseudo: d.id, dos: d.reference, ctx: "Notes de l'équipe", msgs: libres.map(function (n) { return { _id: n.id, f: "int", t: n.contenu, at: ms(n.created_at) }; }).sort(function (a, b) { return a.at - b.at; }) });
      });
      favs.forEach(function (f) {
        var ref = REF[f.dossier_id]; if (!ref) return;
        if (f.residence_id && RES_CODE[f.residence_id]) S.favs[ref].push(RES_CODE[f.residence_id]);
        if (f.lot_id) S.props.forEach(function (p) { if (p.dos === ref && p.sent) p.lots.forEach(function (x, i) { if (x._lot === f.lot_id) S.lotFav.push(ref + ":" + p.id + ":" + i); }); });
      });
      rdv.forEach(function (r) { var ref = REF[r.dossier_id]; if (ref) S.rdv.push({ id: r.id, _id: r.id, dos: ref, at: r.debut ? ms(r.debut) : ms(r.created_at) + 3 * 864e5, mode: MODE_E[r.mode] || "Au bureau", obj: r.objet || "Rendez-vous", st: r.statut }); });
      taches.forEach(function (t) { S.tasks.push({ id: t.id, _id: t.id, dos: REF[t.dossier_id] || "", t: t.titre, due: t.echeance ? ms(t.echeance + "T09:00") : Date.now(), who: NOMS[t.responsable_id] || MOI.prenom, done: t.faite }); });
      notifs.forEach(function (n) {
        var ref = REF[n.dossier_id] || "", o = { _id: n.id, at: ms(n.created_at), t: n.titre, read: !!n.lu_le };
        if (EQUIPE) { o.go = goE(n.cible, ref); S.nE.push(o); } else if (ref) { o.go = goC(n.cible); (S.nC[ref] = S.nC[ref] || []).push(o); }
      });
      var chemins = plans.filter(function (p) { return p.lots && p.lots.residences; });
      if (!chemins.length) return { S: S, plans: {} };
      return sb.storage.from("referentiel").createSignedUrls(chemins.map(function (p) { return p.chemin_stockage; }), 3600).then(function (r) {
        var P = {}; (r.data || []).forEach(function (u, i) { if (u.signedUrl) P[chemins[i].lots.residences.code + "|" + chemins[i].lots.numero] = u.signedUrl; });
        return { S: S, plans: P };
      });
    });
  }

  /* ---------- Expert affiché au client ---------- */
  function expertDe(S0) {
    return sb.from("dossier_acces").select("niveau, profils!dossier_acces_profil_id_fkey(prenom, nom, email)").is("revoque_le", null).eq("niveau", "responsable").limit(1).then(function (r) {
      var p = r.data && r.data[0] && r.data[0].profils;
      if (!p) return { nom: "Votre conseiller dédié", img: "img/expert.svg" };
      return { nom: ((p.prenom || "") + " " + String(p.nom || "").toUpperCase()).trim(), img: p.email === "sghouzali@2gconsulting.fr" ? "img/samir.jpg" : "img/expert.svg" };
    });
  }

  /* ---------- Envoi des changements ---------- */
  function dosId(S, ref) { var D = S.dossiers.filter(function (x) { return x.id === ref; })[0]; return D && D._id; }
  function evNouveaux(a, b) { var k = {}; (b || []).forEach(function (e) { k[e.at + "|" + e.t] = 1; }); return (a || []).filter(function (e) { return !k[e.at + "|" + e.t]; }); }

  async function pousser(S, P) {
    var me = MOI.id, T = [];
    // 1. Dossiers créés dans le CRM
    for (const D of S.dossiers) {
      if (D._id) continue;
      var cid = uuid(), did = uuid(), mots = D.nom.split(" ");
      ok(await sb.from("contacts").insert({ id: cid, prenom: mots[0], nom: mots.slice(1).join(" ") || mots[0], fictif: true }));
      ok(await sb.from("dossiers").insert({ id: did, reference: D.id, contact_id: cid, origine: D.origine, type_projet: D.type, qualifie: !!D.qual, statut: STATUT[D.stage] || "recherche", cree_par: me }));
      ok(await sb.from("criteres_recherche").insert({ dossier_id: did, details: D.crit, budget_max: +D.crit.budget || null, typologies: D.crit.ty || [], surface_min: +D.crit.surf || null }));
      D._id = did;
      for (const e of D.ev) ok(await sb.from("dossier_evenements").insert({ dossier_id: did, texte: e.t }));
    }
    // 2. Dossiers modifiés
    for (const D of S.dossiers) {
      var O = P.dossiers.filter(function (x) { return x._id === D._id; })[0]; if (!O) continue;
      if (JSON.stringify(D.crit) !== JSON.stringify(O.crit)) {
        var row = { dossier_id: D._id, details: D.crit, budget_max: +D.crit.budget || null, typologies: D.crit.ty || [], surface_min: +D.crit.surf || null };
        ok(await sb.from("criteres_recherche").upsert(row, { onConflict: "dossier_id" }));
      }
      if (EQUIPE && (D.qual !== O.qual || D.stage !== O.stage)) ok(await sb.from("dossiers").update({ qualifie: !!D.qual, statut: STATUT[D.stage] || "recherche" }).eq("id", D._id));
      for (const e of evNouveaux(D.ev, O.ev)) T.push(sb.from("dossier_evenements").insert({ dossier_id: D._id, texte: String(e.t).slice(0, 300) }));
      if (EQUIPE) for (let i = 0; i < 5; i++) {
        var a = D.steps[i], b = O.steps[i];
        if (a.st !== b.st || JSON.stringify(a.done) !== JSON.stringify(b.done)) ok(await sb.from("dossier_etapes").update({ statut: ST_B[a.st], actions_faites: a.done }).eq("dossier_id", D._id).eq("etape", i + 1));
      }
    }
    // 3. Propositions
    for (const p of S.props) {
      var did2 = dosId(S, p.dos);
      if (!p._id) {
        if (!p.sent) continue;
        var manquants = p.lots.filter(function (x) { return !INDEX[x.key]; });
        if (manquants.length) { alerte("Logement absent du référentiel : " + manquants.map(function (x) { return x.key; }).join(", ")); continue; }
        var pid = uuid();
        ok(await sb.from("propositions").insert({ id: pid, dossier_id: did2, titre: "Proposition de " + p.lots.length + " logement(s)", message: p.msg, cree_par: me }));
        ok(await sb.from("proposition_lots").insert(p.lots.map(function (x, i) { return { proposition_id: pid, lot_id: INDEX[x.key], ordre: i + 1, prix_propose: +x.prix || null, offre_commerciale: x.offre || null, avantages: x.plus || null, limites: x.moins || null, avis_expert: x.obs || null, pourquoi: x.why || null }; })));
        ok(await sb.from("propositions").update({ statut: "envoyee" }).eq("id", pid));
        continue;
      }
      var Op = P.props.filter(function (x) { return x._id === p._id; })[0]; if (!Op) continue;
      if (!EQUIPE && p.seen && !Op.seen) for (const x of p.lots) T.push(sb.rpc("marquer_vu", { p_lot: x._pl }));
      for (let i = 0; i < p.lots.length; i++) {
        var x = p.lots[i], y = Op.lots[i] || {};
        if (!EQUIPE && x.rep !== y.rep && REP_B[x.rep]) ok(await sb.rpc("repondre_lot", { p_lot: x._pl, p_reponse: REP_B[x.rep] }));
        if (EQUIPE && x.st !== y.st) {
          if (y._opt) ok(await sb.from("options_reservations").update({ statut: "annulee" }).eq("id", y._opt));
          if (x.st) ok(await sb.from("options_reservations").insert({ dossier_id: did2, lot_id: x._lot, proposition_lot_id: x._pl, type: x.st === "option" ? "option" : "reservation",
            fin: x.st === "option" ? jour(x.optUntil || Date.now() + 7 * 864e5) : null, confirmation_ecrite_promoteur: true,
            preuve: "Confirmation écrite du promoteur déclarée par " + MOI.prenom + " " + MOI.nom + " dans le CRM le " + new Date().toLocaleDateString("fr-FR"), saisi_par: me }));
        } else if (EQUIPE && x._opt && x.optUntil !== y.optUntil && x.optUntil) ok(await sb.from("options_reservations").update({ fin: jour(x.optUntil) }).eq("id", x._opt));
      }
    }
    // 4. Échanges, notes internes et pièces jointes
    for (const th of S.threads) {
      var Ot = P.threads.filter(function (x) { return x.id === th.id; })[0], did3 = dosId(S, th.dos), conv = th._id || null;
      if (!th._id && !th._pseudo && th.msgs.some(function (m) { return !m._id && m.f !== "int"; })) {
        conv = uuid(); ok(await sb.from("conversations").insert({ id: conv, dossier_id: did3, sujet: th.ctx, cree_par: me })); th._id = conv;
      }
      for (const m of th.msgs) {
        if (m._id) continue;
        if (m.f === "int") { ok(await sb.from("notes_internes").insert({ dossier_id: did3, conversation_id: conv, auteur_id: me, contenu: m.t })); continue; }
        var mid = uuid();
        ok(await sb.from("messages").insert({ id: mid, conversation_id: conv, auteur_id: me, contenu: m.t || ("Pièce jointe : " + (m.att ? m.att.n : "")) }));
        var f = m.att && FILES[m.att.n];
        if (f) {
          var chemin = did3 + "/" + Date.now() + "-" + f.name.replace(/[^\w.\-]+/g, "_");
          var up = await sb.storage.from("documents").upload(chemin, f, { upsert: false });
          if (up.error) alerte("Pièce jointe non envoyée : " + up.error.message);
          else ok(await sb.from("documents_dossier").insert({ dossier_id: did3, message_id: mid, nom: f.name, chemin_stockage: chemin, mime: f.type, taille_octets: f.size, visibilite: "client", depose_par: me }));
          delete FILES[m.att.n];
        }
      }
      if (Ot && th._id && ((!EQUIPE && Ot.uC && !th.uC) || (EQUIPE && Ot.uE && !th.uE))) T.push(sb.rpc("marquer_lus", { p_conversation: th._id }));
    }
    // 5. Favoris
    var avant = {}, apres = {}; P.lotFav.forEach(function (k) { avant[k] = 1; }); S.lotFav.forEach(function (k) { apres[k] = 1; });
    function lotDeFav(k) { var z = k.split(":"), p = S.props.filter(function (q) { return q.id === z[1] && q.dos === z[0]; })[0]; return p && p.lots[+z[2]] ? { dos: dosId(S, z[0]), lot: p.lots[+z[2]]._lot } : null; }
    for (const k of Object.keys(apres)) if (!avant[k]) { var q = lotDeFav(k); if (q) ok(await sb.from("favoris").insert({ dossier_id: q.dos, auteur_id: me, lot_id: q.lot })); }
    for (const k of Object.keys(avant)) if (!apres[k]) { var q2 = lotDeFav(k); if (q2) T.push(sb.from("favoris").delete().eq("dossier_id", q2.dos).eq("lot_id", q2.lot)); }
    for (const ref of Object.keys(S.favs)) {
      var A = P.favs[ref] || [], Bf = S.favs[ref] || [], did4 = dosId(S, ref);
      Bf.filter(function (c) { return A.indexOf(c) < 0 && RES_ID[c]; }).forEach(function (c) { T.push(sb.from("favoris").insert({ dossier_id: did4, auteur_id: me, residence_id: RES_ID[c] })); });
      A.filter(function (c) { return Bf.indexOf(c) < 0 && RES_ID[c]; }).forEach(function (c) { T.push(sb.from("favoris").delete().eq("dossier_id", did4).eq("residence_id", RES_ID[c])); });
    }
    // 6. Rendez-vous
    for (const r of S.rdv) {
      if (!r._id) {
        if (!EQUIPE) ok(await sb.rpc("demander_rdv", { p_dossier: dosId(S, r.dos), p_mode: modeB(r.mode), p_objet: r.obj, p_souhait: iso(r.at) }));
        else ok(await sb.from("rendez_vous").insert({ dossier_id: dosId(S, r.dos), debut: iso(r.at), mode: modeB(r.mode), statut: r.st === "demande" ? "demande" : "confirme", objet: r.obj, source: "crm", demande_par: me }));
        continue;
      }
      var Or = P.rdv.filter(function (x) { return x._id === r._id; })[0];
      if (EQUIPE && Or && Or.st !== r.st) ok(await sb.from("rendez_vous").update({ statut: r.st }).eq("id", r._id));
    }
    // 7. Tâches (équipe ; celles du client sont créées par la base)
    if (EQUIPE) for (const t of S.tasks) {
      if (!t._id) { ok(await sb.from("taches").insert({ dossier_id: dosId(S, t.dos) || null, responsable_id: me, titre: t.t, echeance: jour(t.due), faite: !!t.done, origine: "crm" })); continue; }
      var Ota = P.tasks.filter(function (x) { return x._id === t._id; })[0];
      if (Ota && Ota.done !== t.done) T.push(sb.from("taches").update({ faite: t.done }).eq("id", t._id));
    }
    // 8. Notifications lues
    var lues = [];
    (EQUIPE ? [S.nE] : Object.keys(S.nC).map(function (k) { return S.nC[k]; })).forEach(function (L) { L.forEach(function (n) { if (n._id && n.read) lues.push(n._id); }); });
    var dejaLues = {}; (EQUIPE ? [P.nE] : Object.keys(P.nC).map(function (k) { return P.nC[k]; })).forEach(function (L) { L.forEach(function (n) { if (n._id && n.read) dejaLues[n._id] = 1; }); });
    lues = lues.filter(function (id) { return !dejaLues[id]; });
    if (lues.length) T.push(sb.from("notifications").update({ lu_le: new Date().toISOString() }).in("id", lues));
    var res = await Promise.all(T);
    res.forEach(function (r) { if (r && r.error) alerte("Une mise à jour n'a pas été enregistrée : " + r.error.message); });
  }

  /* ---------- Rechargement en gardant l'écran courant ---------- */
  function fusion(courant, nouveau) {
    UI.forEach(function (k) { if (courant[k] !== undefined) nouveau[k] = courant[k]; });
    courant.props.forEach(function (p) { if (!p._id && !p.sent) nouveau.props.push(p); });
    courant.dossiers.forEach(function (D) { var N = nouveau.dossiers.filter(function (x) { return x.id === D.id; })[0]; if (N) N.sel = D.sel || []; });
    if (nouveau.dossiers.length && !nouveau.dossiers.some(function (x) { return x.id === nouveau.cid; })) nouveau.cid = nouveau.dossiers[0].id;
    return nouveau;
  }
  function recharger() {
    return charger().then(function (r) {
      R.plans = Object.assign(R.plans, r.plans);
      var cur = window.PEGGASE_APP ? window.PEGGASE_APP.etat() : r.S;
      var n = fusion(cur, r.S); PREV = clone(n);
      if (window.PEGGASE_APP) window.PEGGASE_APP.remplacer(n);
    });
  }
  var attente = null;
  function plusTard() { clearTimeout(attente); attente = setTimeout(function () { occupe = occupe.then(recharger).catch(function (e) { alerte("Actualisation impossible : " + e.message); }); }, 400); }

  var R = {
    etat: null, plans: {}, expert: { nom: "", img: "img/expert.svg" }, moi: { prenom: "" },
    enregistrer: function (S) {
      var instantane = clone(S), prev = PREV;
      occupe = occupe.then(function () { return pousser(instantane, prev); })
        .catch(function (e) { alerte("Action refusée ou non enregistrée : " + (e.message || e)); })
        .then(recharger).catch(function (e) { alerte("Actualisation impossible : " + e.message); });
    },
    deconnexion: function () { api.deconnexion().then(function () { location.href = "connexion.html"; }); },
    barre: function (S, esc, I) {
      var role = { admin: "Administrateur", expert: "Expert", collaborateur: "Collaborateur", client: "Espace client" }[PROFIL.role] || "";
      var sel = !EQUIPE && S.dossiers.length > 1 ? '<label class="sr" for="cid">Projet</label><select id="cid" data-cid>' + S.dossiers.map(function (D) { return '<option value="' + esc(D.id) + '"' + (D.id === S.cid ? " selected" : "") + ">" + esc(D.id) + "</option>"; }).join("") + "</select>" : "";
      return '<div class="demo"><span class="tag">' + I.lock + "Environnement de test · données fictives</span>" + sel + '<span class="sp"></span><span class="who-in">' + esc(((MOI.prenom || "") + " " + (MOI.nom || "")).trim() || MOI.email || "") + " · " + role + '</span><button class="lnk" data-logout>Se déconnecter</button></div>';
    }
  };

  /* Pièces jointes : on garde le fichier choisi pour l'envoyer au stockage privé. */
  document.addEventListener("change", function (e) { var t = e.target; if (t && t.type === "file" && t.files && t.files[0]) FILES[t.files[0].name] = t.files[0]; }, true);

  /* ---------- Démarrage ---------- */
  function ecran(msg) { var a = document.getElementById("app"); if (a) a.innerHTML = '<div class="boot"><p>' + msg + "</p></div>"; }
  api.client.auth.getSession().then(function (r) {
    if (!r.data.session) { location.replace("connexion.html"); return; }
    return api.monProfil().then(function (p) {
      if (!p || !p.actif) { ecran("Votre accès n'est pas actif."); return; }
      PROFIL = p; MOI = p; EQUIPE = p.role !== "client";
      return api.niveauSecurite().then(function (n) {
        if (EQUIPE && n.currentLevel !== "aal2") { location.replace("connexion.html"); return; }
        return charger().then(function (x) {
          R.etat = x.S; R.plans = x.plans; R.moi = { prenom: p.prenom || "", nom: p.nom || "" }; PREV = clone(x.S);
          R.roleLabel = { admin: "Administrateur", expert: "Expert immobilier", collaborateur: "Collaborateur", client: "Client" }[p.role] || "";
          return (EQUIPE ? Promise.resolve({ nom: ((p.prenom || "") + " " + String(p.nom || "").toUpperCase()).trim(), img: p.email === "sghouzali@2gconsulting.fr" ? "img/samir.jpg" : "img/expert.svg" }) : expertDe(x.S)).then(function (ex) {
            R.expert = ex; window.PEGGASE_REEL = R;
            var s = document.createElement("script"); s.src = "js/app.js?v=" + (C.version || "1"); document.body.appendChild(s);
            api.ecouterNotifications(function () { plusTard(); });
          });
        });
      });
    });
  }).catch(function (e) { ecran("Chargement impossible. Réessayez dans un instant. (" + (e.message || e) + ")"); });
})();
