/* PEGGASE · CRM et Mon espace · v1 10/12/2026
   Base : Supabase « peggase » (Paris). Clé publique uniquement : la sécurité repose sur les règles d'accès de la base. */
{
const SB_URL = "https://htmvebpszlexhbsqcdjd.supabase.co";
const SB_KEY = "sb_publishable_jE3OLXhuEv2CCRWvAckm9w_OK5NBPPP";
const sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: "peggase-espace" } });

const STATUTS = [
  ["nouveau","Nouveau"],["qualifie","Qualifié"],["en_selection","En sélection"],["propositions_envoyees","Propositions envoyées"],
  ["option","Option"],["reservation","Réservation"],["financement","Financement"],["acte","Acte"],["livraison","Livraison"],
  ["clos_gagne","Clos gagné"],["clos_perdu","Clos perdu"]];
const LIB = Object.fromEntries(STATUTS);
const ETAPES_CLIENT = [["qualifie","Votre projet"],["en_selection","Sélection"],["propositions_envoyees","Propositions"],["reservation","Réservation"],["financement","Financement"],["acte","Acte"],["livraison","Remise des clés"]];
const REP = { interesse:"Intéressé", question:"Une question", refus:"Pas pour moi" };
const MODES = { telephone:"Téléphone", visio:"Visio", bureau:"Au bureau" };

const $app = document.getElementById("app"), $nav = document.getElementById("nav"), $moi = document.getElementById("moi"), $toast = document.getElementById("toast");
let moi = null;      // profil
let session = null;

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const nomDe = (p) => p ? [p.prenom, p.nom].filter(Boolean).join(" ") || p.email || "—" : "—";
const jour = (d) => d ? new Date(d.length === 10 ? d + "T12:00:00" : d).toLocaleDateString("fr-FR", { day:"2-digit", month:"short", year:"numeric" }) : "—";
const heure = (d) => d ? new Date(d).toLocaleString("fr-FR", { day:"2-digit", month:"short", hour:"2-digit", minute:"2-digit" }) : "—";
const euros = (n) => n == null || n === "" ? "Prix sur demande" : Number(n).toLocaleString("fr-FR", { style:"currency", currency:"EUR", maximumFractionDigits:0 });
const aujourdhui = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const estEquipe = () => moi && (moi.role === "expert" || moi.role === "direction");

function toast(t, ko = false) {
  $toast.textContent = t; $toast.className = "toast on" + (ko ? " ko" : "");
  clearTimeout(toast.t); toast.t = setTimeout(() => { $toast.className = "toast"; }, 3200);
}
function erreur(e) { console.error(e); toast(e?.message ? "Action refusée : " + e.message : "Action refusée", true); }
async function q(promesse) { const { data, error } = await promesse; if (error) throw error; return data; }
function form(el) { return Object.fromEntries(new FormData(el).entries()); }
function occupe(btn, oui) { if (btn) { btn.disabled = oui; } }

/* ---------------- Connexion ---------------- */
function ecranEmail(msg = "") {
  $nav.innerHTML = ""; $moi.innerHTML = "";
  $app.innerHTML = `<section class="connexion"><div class="carte">
    <h1>Votre espace PEGGASE</h1>
    <p class="sous">Entrez votre adresse e-mail. Vous recevez un code de connexion à usage unique.</p>
    <form id="f-email" style="margin-top:20px" novalidate>
      <div class="champ"><label for="email">Adresse e-mail</label>
      <input id="email" name="email" type="email" autocomplete="email" required></div>
      <button class="btn" style="width:100%">Recevoir mon code</button>
      <p class="erreur" id="err">${esc(msg)}</p>
    </form>
    <p class="aide" style="margin-top:14px">Votre compte est ouvert par votre expert 2G CONSULTING. Aucun mot de passe à retenir.</p>
    <button class="lien" id="deja">J'ai déjà un code</button>
  </div></section>`;
  document.getElementById("deja").onclick = () => {
    const email = document.getElementById("email").value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { document.getElementById("err").textContent = "Entrez d'abord votre adresse e-mail."; return; }
    ecranCode(email);
  };
  document.getElementById("f-email").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const email = ev.target.email.value.trim().toLowerCase(), b = ev.target.querySelector("button");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { document.getElementById("err").textContent = "Adresse e-mail invalide."; return; }
    occupe(b, true);
    const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    occupe(b, false);
    // Même message que le compte existe ou non : on ne révèle pas qui a un compte.
    if (error && !/signups not allowed|not found|user/i.test(error.message)) { document.getElementById("err").textContent = "Envoi impossible pour le moment. Réessayez dans quelques minutes."; return; }
    ecranCode(email);
  });
}
function ecranCode(email) {
  $app.innerHTML = `<section class="connexion"><div class="carte">
    <h1>Votre code</h1>
    <p class="sous">Si un compte existe pour <b>${esc(email)}</b>, un e-mail vient d'y être envoyé. Saisissez le code qu'il contient, ou cliquez simplement sur son lien de connexion.</p>
    <form id="f-code" style="margin-top:20px">
      <div class="champ"><label for="code">Code reçu par e-mail</label>
      <input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required></div>
      <button class="btn" style="width:100%">Me connecter</button>
      <p class="erreur" id="err"></p>
    </form>
    <button class="lien" id="retour">Changer d'adresse</button>
  </div></section>`;
  document.getElementById("retour").onclick = () => ecranEmail();
  document.getElementById("f-code").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const b = ev.target.querySelector("button"); occupe(b, true);
    const { error } = await sb.auth.verifyOtp({ email, token: ev.target.code.value.replace(/\s/g, ""), type: "email" });
    occupe(b, false);
    if (error) { document.getElementById("err").textContent = "Code incorrect ou expiré."; return; }
    demarrer();
  });
}
async function ecranMfa() {
  const { data: f } = await sb.auth.mfa.listFactors();
  const totp = (f?.totp || []).find((x) => x.status === "verified");
  if (totp) {
    $app.innerHTML = `<section class="connexion"><div class="carte">
      <h1>Code de confirmation</h1>
      <p class="sous">L'espace de l'équipe demande un second code. Ouvrez votre application d'authentification.</p>
      <form id="f-mfa" style="margin-top:20px"><div class="champ"><label for="c">Code à 6 chiffres</label>
      <input id="c" name="c" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></div>
      <button class="btn" style="width:100%">Confirmer</button><p class="erreur" id="err"></p></form>
      <button class="lien" id="sortir">Se déconnecter</button></div></section>`;
    document.getElementById("sortir").onclick = deconnecter;
    document.getElementById("f-mfa").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: totp.id, code: ev.target.c.value.trim() });
      if (error) { document.getElementById("err").textContent = "Code incorrect."; return; }
      demarrer();
    });
    return;
  }
  // Première fois : on installe le second code
  for (const x of f?.totp || []) await sb.auth.mfa.unenroll({ factorId: x.id });
  const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "PEGGASE " + Date.now() });
  if (error) { $app.innerHTML = `<p class="charge">Installation du second code impossible : ${esc(error.message)}</p>`; return; }
  $app.innerHTML = `<section class="connexion"><div class="carte">
    <h1>Protégez votre accès</h1>
    <p class="sous">Vous voyez les dossiers des clients : un second code est obligatoire. Scannez ce QR code avec une application d'authentification (Google Authenticator, Microsoft Authenticator…).</p>
    <div class="qr"><img alt="QR code à scanner" src="${esc(data.totp.qr_code)}"></div>
    <p class="aide">Ou saisissez cette clé à la main :</p><p class="secret">${esc(data.totp.secret)}</p>
    <form id="f-enr" style="margin-top:16px"><div class="champ"><label for="c">Code affiché par l'application</label>
    <input id="c" name="c" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></div>
    <button class="btn" style="width:100%">Activer</button><p class="erreur" id="err"></p></form></div></section>`;
  document.getElementById("f-enr").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const { error: e2 } = await sb.auth.mfa.challengeAndVerify({ factorId: data.id, code: ev.target.c.value.trim() });
    if (e2) { document.getElementById("err").textContent = "Code incorrect. Vérifiez l'heure de votre téléphone."; return; }
    toast("Second code activé."); demarrer();
  });
}
async function deconnecter() { await sb.auth.signOut(); moi = null; location.hash = ""; ecranEmail(); }

async function demarrer() {
  const { data } = await sb.auth.getSession();
  session = data.session;
  if (!session) {
    const lienPerime = /error_code=otp_expired|error=access_denied/.test(location.hash);
    if (lienPerime) history.replaceState(null, "", location.pathname);
    return ecranEmail(lienPerime ? "Ce lien de connexion n'est plus valable. Demandez un nouveau code." : "");
  }
  try { moi = await q(sb.from("profils").select("*").eq("id", session.user.id).single()); }
  catch (e) { return ecranEmail("Profil introuvable. Contactez votre expert."); }
  if (estEquipe()) {
    const { data: a } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (a?.currentLevel !== "aal2") return ecranMfa();
  }
  $moi.innerHTML = `<span>${esc(nomDe(moi))}</span><button class="lien" id="sortir">Se déconnecter</button>`;
  document.getElementById("sortir").onclick = deconnecter;
  router();
}

/* ---------------- Routage ---------------- */
function navigation(actif) {
  const liens = estEquipe()
    ? [["dossiers","Dossiers"],["taches","Tâches"], ...(moi.role === "direction" ? [["equipe","Équipe"]] : [])]
    : [["accueil","Mon projet"]];
  $nav.innerHTML = liens.map(([k, t]) => `<a href="#/${k}" ${k === actif ? 'aria-current="page"' : ""}>${t}</a>`).join("");
}
async function router() {
  if (!moi) return;
  const [, page, id] = (location.hash || "#/").split("/");
  try {
    if (!estEquipe()) { navigation("accueil"); return await vueClient(); }
    if (page === "dossier" && id) { navigation("dossiers"); return await vueDossier(id); }
    if (page === "taches") { navigation("taches"); return await vueTaches(); }
    if (page === "equipe" && moi.role === "direction") { navigation("equipe"); return await vueEquipe(); }
    navigation("dossiers"); return await vueDossiers();
  } catch (e) { erreur(e); $app.innerHTML = `<p class="charge">Impossible d'afficher cette page.</p>`; }
}
window.addEventListener("hashchange", router);

/* ---------------- Équipe : liste des dossiers ---------------- */
async function vueDossiers() {
  const [dossiers, profils] = await Promise.all([
    q(sb.from("dossiers").select("*").order("updated_at", { ascending: false })),
    q(sb.from("profils").select("id,prenom,nom,email,role"))]);
  const P = Object.fromEntries(profils.map((p) => [p.id, p]));
  const clients = profils.filter((p) => p.role === "client").sort((a, b) => nomDe(a).localeCompare(nomDe(b)));
  const experts = profils.filter((p) => p.role !== "client");
  $app.innerHTML = `<div class="tete"><div><h1>Dossiers</h1><p class="sous">${dossiers.filter(d => !d.statut.startsWith("clos")).length} dossier(s) ouvert(s)</p></div>
    <button class="btn" id="nouveau">Nouveau dossier</button></div>
    <div id="creation"></div>
    <div class="filtres"><input id="cherche" type="search" placeholder="Rechercher un client ou un dossier" aria-label="Rechercher">
    <select id="fstat" aria-label="Filtrer par statut"><option value="">Tous les dossiers ouverts</option><option value="tous">Tous, y compris clos</option>${STATUTS.map(([k, t]) => `<option value="${k}">${t}</option>`).join("")}</select></div>
    <div class="carte" style="padding:6px 8px"><table><thead><tr><th>Dossier</th><th>Client</th><th>Statut</th><th>Prochaine action</th><th>Expert</th></tr></thead><tbody id="lignes"></tbody></table></div>`;
  const dessiner = () => {
    const t = document.getElementById("cherche").value.trim().toLowerCase(), s = document.getElementById("fstat").value;
    const rows = dossiers.filter((d) => (s === "tous" || (s ? d.statut === s : !d.statut.startsWith("clos")))
      && (!t || (d.titre + " " + nomDe(P[d.client_id])).toLowerCase().includes(t)));
    document.getElementById("lignes").innerHTML = rows.length ? rows.map((d) => {
      const retard = d.prochaine_action_date && d.prochaine_action_date < aujourdhui();
      return `<tr class="clic" data-id="${esc(d.id)}" tabindex="0"><td data-l="Dossier"><b>${esc(d.titre)}</b></td><td data-l="Client">${esc(nomDe(P[d.client_id]))}</td>
      <td data-l="Statut"><span class="statut ${esc(d.statut)}">${esc(LIB[d.statut])}</span></td>
      <td data-l="Prochaine action">${d.prochaine_action ? esc(d.prochaine_action) + `<br><span class="${retard ? "retard" : "aide"}">${esc(jour(d.prochaine_action_date))}</span>` : '<span class="retard">À définir</span>'}</td>
      <td data-l="Expert">${esc(nomDe(P[d.expert_id]))}</td></tr>`; }).join("")
      : `<tr><td colspan="5" class="vide">Aucun dossier ici.</td></tr>`;
  };
  dessiner();
  document.getElementById("cherche").oninput = dessiner; document.getElementById("fstat").onchange = dessiner;
  document.getElementById("lignes").addEventListener("click", (e) => { const tr = e.target.closest("tr[data-id]"); if (tr) location.hash = "#/dossier/" + tr.dataset.id; });
  document.getElementById("lignes").addEventListener("keydown", (e) => { const tr = e.target.closest("tr[data-id]"); if (tr && e.key === "Enter") location.hash = "#/dossier/" + tr.dataset.id; });
  document.getElementById("nouveau").onclick = () => formulaireDossier(clients, experts);
}
function formulaireDossier(clients, experts) {
  const zone = document.getElementById("creation");
  zone.innerHTML = `<form class="carte" id="f-dos" style="margin-bottom:20px"><h2>Nouveau dossier</h2>
    <div class="grille">
      <div class="champ"><label for="client">Client</label><select id="client" name="client"><option value="__nouveau">Nouveau client…</option>${clients.map((c) => `<option value="${esc(c.id)}">${esc(nomDe(c))} · ${esc(c.email)}</option>`).join("")}</select></div>
      <div class="champ"><label for="titre">Titre du dossier</label><input id="titre" name="titre" required placeholder="Ex. T3 Montreuil, résidence principale"></div>
    </div>
    <div class="grille" id="nouv-client">
      <div class="champ"><label for="email">E-mail du client</label><input id="email" name="email" type="email"></div>
      <div class="champ"><label for="prenom">Prénom</label><input id="prenom" name="prenom"></div>
      <div class="champ"><label for="nom">Nom</label><input id="nom" name="nom"></div>
      <div class="champ"><label for="tel">Téléphone</label><input id="tel" name="telephone" type="tel"></div>
    </div>
    <div class="grille">
      <div class="champ"><label for="budget">Budget</label><input id="budget" name="budget" inputmode="numeric" placeholder="Ex. 320000"></div>
      <div class="champ"><label for="secteurs">Secteurs</label><input id="secteurs" name="secteurs" placeholder="Villes, départements"></div>
      <div class="champ"><label for="typo">Typologie</label><input id="typo" name="typologie" placeholder="Ex. T3"></div>
      <div class="champ"><label for="orig">Origine</label><input id="orig" name="origine" placeholder="Site, Leadpoint, recommandation…"></div>
      ${moi.role === "direction" ? `<div class="champ"><label for="exp">Expert</label><select id="exp" name="expert">${experts.map((x) => `<option value="${esc(x.id)}" ${x.id === moi.id ? "selected" : ""}>${esc(nomDe(x))}</option>`).join("")}</select></div>` : ""}
    </div>
    <div class="ligne"><button class="btn">Créer le dossier</button><button type="button" class="btn sec" id="annuler">Annuler</button></div></form>`;
  const sel = document.getElementById("client"), bloc = document.getElementById("nouv-client");
  sel.onchange = () => { bloc.style.display = sel.value === "__nouveau" ? "" : "none"; };
  document.getElementById("annuler").onclick = () => { zone.innerHTML = ""; };
  document.getElementById("f-dos").addEventListener("submit", async (ev) => {
    ev.preventDefault(); const v = form(ev.target), b = ev.target.querySelector("button"); occupe(b, true);
    try {
      let clientId = v.client;
      if (clientId === "__nouveau") {
        const { data, error } = await sb.functions.invoke("gerer-compte", { body: { email: v.email, prenom: v.prenom, nom: v.nom, telephone: v.telephone, role: "client" } });
        if (error) throw new Error((await error.context?.json?.().catch(() => null))?.erreur || error.message);
        clientId = data.id;
      }
      const d = await q(sb.from("dossiers").insert({
        titre: v.titre, client_id: clientId, expert_id: v.expert || moi.id, statut: "nouveau",
        criteres: { budget: v.budget || null, secteurs: v.secteurs || null, typologie: v.typologie || null },
        origine: { source: v.origine || null, saisi_par: moi.id },
        prochaine_action: "Qualifier le projet", prochaine_action_date: aujourdhui() }).select("id").single());
      toast("Dossier créé."); location.hash = "#/dossier/" + d.id;
    } catch (e) { erreur(e); } finally { occupe(b, false); }
  });
}

/* ---------------- Équipe : un dossier ---------------- */
async function vueDossier(id) {
  const d = await q(sb.from("dossiers").select("*").eq("id", id).single());
  const [profils, props, ech, notes, taches, rdv, docs] = await Promise.all([
    q(sb.from("profils").select("id,prenom,nom,email,telephone,role")),
    q(sb.from("propositions").select("*, logements_proposes(*)").eq("dossier_id", id).order("created_at", { ascending: false })),
    q(sb.from("echanges").select("*").eq("dossier_id", id).order("created_at")),
    q(sb.from("notes_internes").select("*").eq("dossier_id", id).order("created_at", { ascending: false })),
    q(sb.from("taches").select("*").eq("dossier_id", id).order("faite").order("echeance")),
    q(sb.from("rendez_vous").select("*").eq("dossier_id", id).order("debut")),
    q(sb.from("documents").select("*").eq("dossier_id", id).order("created_at", { ascending: false }))]);
  const P = Object.fromEntries(profils.map((p) => [p.id, p])), cl = P[d.client_id];
  const cr = d.criteres || {};
  $app.innerHTML = `<p><a href="#/dossiers">← Dossiers</a></p>
  <div class="tete"><div><h1>${esc(d.titre)}</h1><p class="sous">${esc(nomDe(cl))} · ${esc(cl?.email || "")}${cl?.telephone ? " · " + esc(cl.telephone) : ""}</p>
  <p class="aide">Budget ${esc(cr.budget ? euros(cr.budget) : "non renseigné")} · ${esc(cr.secteurs || "secteurs à préciser")} · ${esc(cr.typologie || "typologie à préciser")} · origine ${esc(d.origine?.source || "non renseignée")}</p></div>
  <span class="statut ${esc(d.statut)}">${esc(LIB[d.statut])}</span></div>
  <div class="deux"><div class="pile">
    <section class="carte"><h2>Suivi</h2><form id="f-suivi"><div class="grille">
      <div class="champ"><label for="st">Statut</label><select id="st" name="statut">${STATUTS.map(([k, t]) => `<option value="${k}" ${k === d.statut ? "selected" : ""}>${t}</option>`).join("")}</select></div>
      <div class="champ"><label for="pa">Prochaine action</label><input id="pa" name="prochaine_action" value="${esc(d.prochaine_action || "")}" required></div>
      <div class="champ"><label for="pd">Pour le</label><input id="pd" name="prochaine_action_date" type="date" value="${esc(d.prochaine_action_date || "")}" required></div>
    </div><div class="champ" id="raison" ${d.statut === "clos_perdu" ? "" : 'style="display:none"'}><label for="rc">Raison de la clôture</label><input id="rc" name="raison_cloture" value="${esc(d.raison_cloture || "")}"></div>
    <button class="btn petit">Enregistrer</button></form></section>

    <section class="carte"><div class="ligne" style="justify-content:space-between"><h2 style="margin:0">Propositions</h2><button class="btn petit sec" id="np">Nouvelle proposition</button></div>
      <div id="zone-prop"></div>
      ${props.length ? props.map((p) => blocPropositionEquipe(p)).join("") : '<p class="vide">Aucune proposition pour le moment.</p>'}</section>

    <section class="carte"><h2>Échanges avec le client</h2><p class="aide" style="margin-top:-8px">Le client voit ces messages dans son espace.</p>
      <div class="fil" id="fil">${ech.length ? ech.map((m) => `<div class="msg ${m.auteur_id === d.client_id ? "" : "moi"}">${esc(m.contenu)}<small>${esc(nomDe(P[m.auteur_id]))} · ${esc(heure(m.created_at))}</small></div>`).join("") : '<p class="vide">Aucun message.</p>'}</div>
      <form id="f-msg" class="ligne"><input name="contenu" aria-label="Message au client" placeholder="Écrire au client" required style="flex:1"><button class="btn petit">Envoyer</button></form></section>
  </div><div class="pile">
    <section class="carte"><h2>Tâches</h2><ul class="liste" id="taches">${taches.length ? taches.map((t) => `<li class="${t.faite ? "fait" : ""}"><span><b>${esc(t.titre)}</b><br><span class="${!t.faite && t.echeance && t.echeance < aujourdhui() ? "retard" : "aide"}">${esc(jour(t.echeance))}</span></span><button class="lien" data-t="${esc(t.id)}" data-f="${t.faite ? 1 : 0}">${t.faite ? "Rouvrir" : "Fait"}</button></li>`).join("") : '<li class="vide" style="border:0">Aucune tâche.</li>'}</ul>
      <form id="f-tache" style="margin-top:12px"><div class="grille"><div class="champ"><label for="tt">Nouvelle tâche</label><input id="tt" name="titre" required></div><div class="champ"><label for="te">Échéance</label><input id="te" name="echeance" type="date" value="${aujourdhui()}"></div></div><button class="btn petit sec">Ajouter</button></form></section>

    <section class="carte"><h2>Rendez-vous</h2><ul class="liste">${rdv.length ? rdv.map((r) => `<li><span><b>${esc(heure(r.debut))}</b> · ${esc(MODES[r.mode] || "")}</span><select data-r="${esc(r.id)}" aria-label="Statut du rendez-vous"><option value="prevu" ${r.statut === "prevu" ? "selected" : ""}>Prévu</option><option value="fait" ${r.statut === "fait" ? "selected" : ""}>Fait</option><option value="annule" ${r.statut === "annule" ? "selected" : ""}>Annulé</option></select></li>`).join("") : '<li class="vide" style="border:0">Aucun rendez-vous.</li>'}</ul>
      <form id="f-rdv" style="margin-top:12px"><div class="grille"><div class="champ"><label for="rd">Date et heure</label><input id="rd" name="debut" type="datetime-local" required></div><div class="champ"><label for="rm">Mode</label><select id="rm" name="mode"><option value="telephone">Téléphone</option><option value="visio">Visio</option><option value="bureau">Au bureau</option></select></div></div><button class="btn petit sec">Ajouter</button></form></section>

    <section class="carte"><h2>Documents</h2><ul class="liste">${docs.length ? docs.map((x) => `<li><span><b>${esc(x.nom)}</b><br><span class="aide">${x.visibilite === "client" ? "Visible par le client" : "Interne"} · ${esc(jour(x.created_at))}</span></span><span class="ligne"><button class="lien" data-dl="${esc(x.chemin_stockage)}">Ouvrir</button><button class="lien" data-vis="${esc(x.id)}" data-v="${esc(x.visibilite)}">${x.visibilite === "client" ? "Rendre interne" : "Montrer au client"}</button></span></li>`).join("") : '<li class="vide" style="border:0">Aucun document.</li>'}</ul>
      <form id="f-doc" style="margin-top:12px"><div class="champ"><label for="fi">Fichier (PDF, image, 10 Mo au plus)</label><input id="fi" name="fichier" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" required></div>
      <div class="champ"><label for="vi">Visibilité</label><select id="vi" name="visibilite"><option value="interne">Interne</option><option value="client">Visible par le client</option></select></div><button class="btn petit sec">Déposer</button></form></section>

    <section class="carte note"><h2>Notes internes</h2><p class="aide" style="margin-top:-8px">Jamais visibles par le client.</p>
      <form id="f-note" style="margin:10px 0"><textarea name="contenu" aria-label="Nouvelle note interne" required></textarea><button class="btn petit sec" style="margin-top:8px">Ajouter la note</button></form>
      <ul class="liste">${notes.map((n) => `<li style="display:block;background:#fff"><div>${esc(n.contenu)}</div><span class="aide">${esc(nomDe(P[n.auteur_id]))} · ${esc(heure(n.created_at))}</span></li>`).join("")}</ul></section>
  </div></div>`;
  const recharger = () => vueDossier(id);
  const st = document.getElementById("st"); st.onchange = () => { document.getElementById("raison").style.display = st.value === "clos_perdu" ? "" : "none"; };
  document.getElementById("f-suivi").addEventListener("submit", async (ev) => { ev.preventDefault(); const v = form(ev.target);
    try { await q(sb.from("dossiers").update({ statut: v.statut, prochaine_action: v.prochaine_action, prochaine_action_date: v.prochaine_action_date, raison_cloture: v.raison_cloture || null }).eq("id", id)); toast("Suivi enregistré."); recharger(); } catch (e) { erreur(e); } });
  document.getElementById("f-msg").addEventListener("submit", async (ev) => { ev.preventDefault();
    try { await q(sb.from("echanges").insert({ dossier_id: id, auteur_id: moi.id, contenu: ev.target.contenu.value.trim() })); recharger(); } catch (e) { erreur(e); } });
  document.getElementById("f-note").addEventListener("submit", async (ev) => { ev.preventDefault();
    try { await q(sb.from("notes_internes").insert({ dossier_id: id, auteur_id: moi.id, contenu: ev.target.contenu.value.trim() })); recharger(); } catch (e) { erreur(e); } });
  document.getElementById("f-tache").addEventListener("submit", async (ev) => { ev.preventDefault(); const v = form(ev.target);
    try { await q(sb.from("taches").insert({ dossier_id: id, responsable_id: moi.id, titre: v.titre, echeance: v.echeance || null })); recharger(); } catch (e) { erreur(e); } });
  document.getElementById("taches").addEventListener("click", async (e) => { const b = e.target.closest("[data-t]"); if (!b) return;
    try { await q(sb.from("taches").update({ faite: b.dataset.f !== "1" }).eq("id", b.dataset.t)); recharger(); } catch (er) { erreur(er); } });
  document.getElementById("f-rdv").addEventListener("submit", async (ev) => { ev.preventDefault(); const v = form(ev.target);
    try { await q(sb.from("rendez_vous").insert({ dossier_id: id, debut: new Date(v.debut).toISOString(), mode: v.mode })); toast("Rendez-vous ajouté."); recharger(); } catch (e) { erreur(e); } });
  $app.querySelectorAll("select[data-r]").forEach((s) => s.onchange = async () => { try { await q(sb.from("rendez_vous").update({ statut: s.value }).eq("id", s.dataset.r)); toast("Rendez-vous mis à jour."); } catch (e) { erreur(e); } });
  document.getElementById("f-doc").addEventListener("submit", async (ev) => { ev.preventDefault();
    const f = ev.target.fichier.files[0], vis = ev.target.visibilite.value, b = ev.target.querySelector("button");
    if (!f) return; if (f.size > 10 * 1024 * 1024) return toast("Fichier trop lourd (10 Mo au plus).", true);
    const propre = f.name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-").slice(-80);
    const chemin = `${id}/${crypto.randomUUID()}-${propre}`; occupe(b, true);
    try {
      const doc = await q(sb.from("documents").insert({ dossier_id: id, nom: f.name.slice(0, 120), chemin_stockage: chemin, visibilite: vis, depose_par: moi.id }).select("id").single());
      const { error } = await sb.storage.from("documents").upload(chemin, f, { contentType: f.type, upsert: false });
      if (error) { await sb.from("documents").delete().eq("id", doc.id); throw error; }
      toast("Document déposé."); recharger();
    } catch (e) { erreur(e); } finally { occupe(b, false); } });
  $app.querySelectorAll("[data-dl]").forEach((b) => b.onclick = () => ouvrirDoc(b.dataset.dl));
  $app.querySelectorAll("[data-vis]").forEach((b) => b.onclick = async () => { try { await q(sb.from("documents").update({ visibilite: b.dataset.v === "client" ? "interne" : "client" }).eq("id", b.dataset.vis)); recharger(); } catch (e) { erreur(e); } });
  document.getElementById("np").onclick = () => formulaireProposition(id, recharger);
  brancherPropositions(recharger);
}
function blocPropositionEquipe(p) {
  const l = p.logements_proposes || [];
  return `<div class="prop"><div class="ligne" style="justify-content:space-between"><h3>${esc(p.titre)}</h3>
    <span class="badge">${p.statut === "brouillon" ? "Brouillon, invisible pour le client" : "Envoyée le " + esc(jour(p.envoyee_le))}</span></div>
    ${p.message ? `<p>${esc(p.message)}</p>` : ""}
    <div class="logements">${l.map((x) => `<div class="lgt"><b>${esc(x.residence)}</b><span class="aide">Lot ${esc(x.lot || "—")} · ${esc(x.typologie || "")} ${x.surface ? "· " + esc(x.surface) + " m²" : ""} ${x.etage ? "· étage " + esc(x.etage) : ""}</span>
      <span class="prix">${esc(euros(x.prix))}</span>${x.commentaire_expert ? `<span>${esc(x.commentaire_expert)}</span>` : ""}
      ${x.reponse_client ? `<span class="rep"><span class="badge ${esc(x.reponse_client)}">${esc(REP[x.reponse_client])}</span> ${esc(x.message_client || "")}</span>` : (p.statut !== "brouillon" ? '<span class="aide">Pas encore de réponse</span>' : "")}
      ${p.statut === "brouillon" ? `<button class="lien" data-suppl="${esc(x.id)}">Retirer</button>` : ""}</div>`).join("")}</div>
    ${p.statut === "brouillon" ? `<details><summary>Ajouter un logement</summary><form class="f-lgt" data-p="${esc(p.id)}"><div class="grille">
      <div class="champ"><label>Résidence</label><input name="residence" required></div><div class="champ"><label>Lot</label><input name="lot"></div>
      <div class="champ"><label>Typologie</label><input name="typologie" placeholder="T3"></div><div class="champ"><label>Surface (m²)</label><input name="surface" inputmode="decimal"></div>
      <div class="champ"><label>Étage</label><input name="etage"></div><div class="champ"><label>Prix (€)</label><input name="prix" inputmode="numeric"></div></div>
      <div class="champ"><label>Commentaire pour le client</label><textarea name="commentaire_expert"></textarea></div><button class="btn petit sec">Ajouter</button></form></details>
      <div class="ligne" style="margin-top:10px"><button class="btn petit" data-envoi="${esc(p.id)}" ${l.length ? "" : "disabled"}>Publier dans l'espace du client</button><button class="lien" data-supp="${esc(p.id)}">Supprimer le brouillon</button></div>` : ""}</div>`;
}
function brancherPropositions(recharger) {
  $app.querySelectorAll(".f-lgt").forEach((f) => f.addEventListener("submit", async (ev) => { ev.preventDefault(); const v = form(f);
    const num = (s) => s ? Number(String(s).replace(/\s/g, "").replace(",", ".")) || null : null;
    try { await q(sb.from("logements_proposes").insert({ proposition_id: f.dataset.p, residence: v.residence, lot: v.lot || null, typologie: v.typologie || null, surface: num(v.surface), etage: v.etage || null, prix: num(v.prix), commentaire_expert: v.commentaire_expert || null })); recharger(); } catch (e) { erreur(e); } }));
  $app.querySelectorAll("[data-envoi]").forEach((b) => b.onclick = async () => {
    try { await q(sb.from("propositions").update({ statut: "envoyee", envoyee_le: new Date().toISOString() }).eq("id", b.dataset.envoi)); toast("Proposition visible dans l'espace du client."); recharger(); } catch (e) { erreur(e); } });
  $app.querySelectorAll("[data-supp]").forEach((b) => b.onclick = async () => { try { await q(sb.from("propositions").delete().eq("id", b.dataset.supp)); recharger(); } catch (e) { erreur(e); } });
  $app.querySelectorAll("[data-suppl]").forEach((b) => b.onclick = async () => { try { await q(sb.from("logements_proposes").delete().eq("id", b.dataset.suppl)); recharger(); } catch (e) { erreur(e); } });
}
function formulaireProposition(id, recharger) {
  const z = document.getElementById("zone-prop");
  z.innerHTML = `<form id="f-prop" style="margin:12px 0 18px"><div class="champ"><label for="pt">Titre</label><input id="pt" name="titre" required placeholder="Ex. Sélection du 10 décembre"></div>
    <div class="champ"><label for="pm">Message au client</label><textarea id="pm" name="message"></textarea></div><button class="btn petit">Créer le brouillon</button></form>`;
  document.getElementById("f-prop").addEventListener("submit", async (ev) => { ev.preventDefault(); const v = form(ev.target);
    try { await q(sb.from("propositions").insert({ dossier_id: id, titre: v.titre, message: v.message || null })); recharger(); } catch (e) { erreur(e); } });
}
async function ouvrirDoc(chemin) {
  const { data, error } = await sb.storage.from("documents").createSignedUrl(chemin, 60);
  if (error) return erreur(error);
  const a = document.createElement("a"); a.href = data.signedUrl; a.target = "_blank"; a.rel = "noopener"; a.click();
}

/* ---------------- Équipe : tâches ---------------- */
async function vueTaches() {
  const [taches, dossiers] = await Promise.all([q(sb.from("taches").select("*").eq("faite", false).order("echeance")), q(sb.from("dossiers").select("id,titre"))]);
  const D = Object.fromEntries(dossiers.map((d) => [d.id, d]));
  $app.innerHTML = `<div class="tete"><div><h1>Tâches</h1><p class="sous">${taches.length} tâche(s) ouverte(s)</p></div></div>
  <div class="carte" style="padding:6px 8px"><table><thead><tr><th>Tâche</th><th>Dossier</th><th>Échéance</th><th></th></tr></thead><tbody>
  ${taches.length ? taches.map((t) => `<tr><td data-l="Tâche"><b>${esc(t.titre)}</b></td><td data-l="Dossier"><a href="#/dossier/${esc(t.dossier_id)}">${esc(D[t.dossier_id]?.titre || "Dossier")}</a></td>
  <td data-l="Échéance" class="${t.echeance && t.echeance < aujourdhui() ? "retard" : ""}">${esc(jour(t.echeance))}</td><td><button class="lien" data-t="${esc(t.id)}">Fait</button></td></tr>`).join("") : '<tr><td colspan="4" class="vide">Rien en attente.</td></tr>'}
  </tbody></table></div>`;
  $app.querySelectorAll("[data-t]").forEach((b) => b.onclick = async () => { try { await q(sb.from("taches").update({ faite: true }).eq("id", b.dataset.t)); vueTaches(); } catch (e) { erreur(e); } });
}

/* ---------------- Direction : équipe et comptes ---------------- */
async function vueEquipe() {
  const profils = await q(sb.from("profils").select("*").order("role").order("nom"));
  $app.innerHTML = `<div class="tete"><div><h1>Équipe et comptes</h1><p class="sous">Seule la direction voit cette page.</p></div></div>
  <form class="carte" id="f-membre" style="margin-bottom:20px"><h2>Ajouter un membre de l'équipe</h2><div class="grille">
    <div class="champ"><label for="me">E-mail</label><input id="me" name="email" type="email" required></div>
    <div class="champ"><label for="mp">Prénom</label><input id="mp" name="prenom" required></div>
    <div class="champ"><label for="mn">Nom</label><input id="mn" name="nom" required></div>
    <div class="champ"><label for="mr">Rôle</label><select id="mr" name="role"><option value="expert">Expert</option><option value="direction">Direction</option></select></div></div>
    <button class="btn petit">Créer le compte</button></form>
  <div class="carte" style="padding:6px 8px"><table><thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th></tr></thead><tbody>
  ${profils.map((p) => `<tr><td data-l="Nom">${esc(nomDe(p))}</td><td data-l="E-mail">${esc(p.email)}</td><td data-l="Rôle">${p.id === moi.id ? esc(p.role) : `<select data-p="${esc(p.id)}" aria-label="Rôle de ${esc(nomDe(p))}">${["client","expert","direction"].map((r) => `<option ${r === p.role ? "selected" : ""}>${r}</option>`).join("")}</select>`}</td></tr>`).join("")}
  </tbody></table></div>`;
  $app.querySelectorAll("select[data-p]").forEach((s) => s.onchange = async () => { try { await q(sb.from("profils").update({ role: s.value }).eq("id", s.dataset.p)); toast("Rôle mis à jour."); } catch (e) { erreur(e); vueEquipe(); } });
  document.getElementById("f-membre").addEventListener("submit", async (ev) => { ev.preventDefault(); const v = form(ev.target);
    try { const { error } = await sb.functions.invoke("gerer-compte", { body: v }); if (error) throw new Error((await error.context?.json?.().catch(() => null))?.erreur || error.message); toast("Compte créé."); vueEquipe(); } catch (e) { erreur(e); } });
}

/* ---------------- Client : Mon espace ---------------- */
async function vueClient() {
  const dossiers = await q(sb.from("dossiers").select("*").order("created_at", { ascending: false }));
  if (!dossiers.length) { $app.innerHTML = `<div class="tete"><div><h1>Bonjour ${esc(moi.prenom || "")}</h1><p class="sous">Votre expert 2G CONSULTING prépare votre dossier. Il apparaîtra ici.</p></div></div>`; return; }
  const d = dossiers[0];
  const [props, ech, rdv, docs] = await Promise.all([
    q(sb.from("propositions").select("*, logements_proposes(*)").eq("dossier_id", d.id).order("envoyee_le", { ascending: false })),
    q(sb.from("echanges").select("*").eq("dossier_id", d.id).order("created_at")),
    q(sb.from("rendez_vous").select("*").eq("dossier_id", d.id).neq("statut", "annule").order("debut")),
    q(sb.from("documents").select("*").eq("dossier_id", d.id).order("created_at", { ascending: false }))]);
  const rang = ETAPES_CLIENT.findIndex(([k]) => k === d.statut);
  const ordre = STATUTS.map(([k]) => k), pos = ordre.indexOf(d.statut);
  $app.innerHTML = `<div class="tete"><div><h1>Bonjour ${esc(moi.prenom || "")}</h1><p class="sous">${esc(d.titre)}</p>
    <div class="etapes" aria-label="Avancement de votre projet">${ETAPES_CLIENT.map(([k, t]) => `<span class="${ordre.indexOf(k) <= pos && rang !== -2 ? "ok" : ""}">${t}</span>`).join("")}</div></div></div>
  <div class="deux"><div class="pile">
    <section class="carte"><h2>Vos propositions</h2>${props.length ? props.map((p) => `<div class="prop"><h3>${esc(p.titre)}</h3><p class="aide">Reçue le ${esc(jour(p.envoyee_le))}</p>${p.message ? `<p>${esc(p.message)}</p>` : ""}
      <div class="logements">${(p.logements_proposes || []).map((x) => `<div class="lgt"><b>${esc(x.residence)}</b><span class="aide">Lot ${esc(x.lot || "—")} · ${esc(x.typologie || "")} ${x.surface ? "· " + esc(x.surface) + " m²" : ""} ${x.etage ? "· étage " + esc(x.etage) : ""}</span>
        <span class="prix">${esc(euros(x.prix))}</span>${x.commentaire_expert ? `<span>${esc(x.commentaire_expert)}</span>` : ""}
        ${x.reponse_client ? `<span class="rep">Votre réponse : <span class="badge ${esc(x.reponse_client)}">${esc(REP[x.reponse_client])}</span></span>` : ""}
        <form class="f-rep" data-l="${esc(x.id)}"><textarea name="message" aria-label="Votre message sur ce logement" placeholder="Un mot pour votre expert (facultatif)" style="min-height:60px"></textarea>
        <div class="actions"><button class="btn petit" name="r" value="interesse">Intéressé</button><button class="btn petit sec" name="r" value="question">Une question</button><button class="btn petit sec" name="r" value="refus">Pas pour moi</button></div></form></div>`).join("")}</div></div>`).join("") : '<p class="vide">Votre expert vous enverra ici une sélection de logements.</p>'}</section>
    <section class="carte"><h2>Messages avec votre expert</h2><div class="fil">${ech.length ? ech.map((m) => `<div class="msg ${m.auteur_id === moi.id ? "moi" : ""}">${esc(m.contenu)}<small>${m.auteur_id === moi.id ? "Vous" : "Votre expert"} · ${esc(heure(m.created_at))}</small></div>`).join("") : '<p class="vide">Aucun message.</p>'}</div>
      <form id="f-msg" class="ligne"><input name="contenu" aria-label="Votre message" placeholder="Écrire à votre expert" required style="flex:1"><button class="btn petit">Envoyer</button></form></section>
  </div><div class="pile">
    <section class="carte"><h2>Rendez-vous</h2><ul class="liste">${rdv.length ? rdv.map((r) => `<li><span><b>${esc(heure(r.debut))}</b><br><span class="aide">${esc(MODES[r.mode] || "")}${r.statut === "fait" ? " · passé" : ""}</span></span></li>`).join("") : '<li class="vide" style="border:0">Aucun rendez-vous prévu.</li>'}</ul></section>
    <section class="carte"><h2>Documents</h2><ul class="liste">${docs.length ? docs.map((x) => `<li><span>${esc(x.nom)}</span><button class="lien" data-dl="${esc(x.chemin_stockage)}">Ouvrir</button></li>`).join("") : '<li class="vide" style="border:0">Aucun document partagé.</li>'}</ul></section>
  </div></div>`;
  let choix = "";
  $app.querySelectorAll(".f-rep button").forEach((b) => b.onclick = () => { choix = b.value; });
  $app.querySelectorAll(".f-rep").forEach((f) => f.addEventListener("submit", async (ev) => { ev.preventDefault();
    try { await q(sb.rpc("repondre_logement", { p_logement: f.dataset.l, p_reponse: choix || ev.submitter?.value, p_message: f.message.value.trim() || null })); toast("Réponse transmise à votre expert."); vueClient(); } catch (e) { erreur(e); } }));
  document.getElementById("f-msg").addEventListener("submit", async (ev) => { ev.preventDefault();
    try { await q(sb.from("echanges").insert({ dossier_id: d.id, auteur_id: moi.id, contenu: ev.target.contenu.value.trim() })); vueClient(); } catch (e) { erreur(e); } });
  $app.querySelectorAll("[data-dl]").forEach((b) => b.onclick = () => ouvrirDoc(b.dataset.dl));
}

sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") { moi = null; ecranEmail(); } });
demarrer();
}
