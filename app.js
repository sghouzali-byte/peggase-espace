/* PEGGASE · CRM et Mon espace · v2 « habillage » 10/12/2026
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
// Les 5 étapes PEGGASE, vues par le client
const ETAPES = [["Sélectionner",["nouveau","qualifie","en_selection","propositions_envoyees","option"]],["Financer",["reservation","financement"]],["Sécuriser",["acte"]],["Personnaliser",[]],["Réceptionner",["livraison","clos_gagne"]]];
const REP = { interesse:"Intéressé", question:"Une question", refus:"Pas pour moi" };
const MODES = { telephone:"Téléphone", visio:"Visio", bureau:"Au bureau" };

const ICONES = {
  accueil:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  dossiers:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  taches:'<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',
  equipe:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  maison:'<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>',
  envoi:'<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
  agenda:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  cle:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  message:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  doc:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
  etoile:'<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
  fleche:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  retour:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  activite:'<path d="M3 12h4l3 8 4-16 3 8h4"/>',
  bouclier:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  sortie:'<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>'
};
const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONES[n] || ""}</svg>`;
/* Agenda et Calendly */
const CAL_2G = "https://calendly.com/samghouzali/echange-decouverte";
const gDate = (d) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
function lienAgenda(r, titre, compte) {
  const debut = new Date(r.debut), fin = r.fin ? new Date(r.fin) : new Date(debut.getTime() + 45 * 60000);
  const u = new URL("https://calendar.google.com/calendar/render");
  u.searchParams.set("action", "TEMPLATE");
  u.searchParams.set("text", titre);
  u.searchParams.set("dates", gDate(debut) + "/" + gDate(fin));
  u.searchParams.set("details", "Rendez-vous " + (MODES[r.mode] || "").toLowerCase() + " · PEGGASE by 2G CONSULTING\nhttps://crm.peggase.com/");
  if (compte) u.searchParams.set("authuser", compte);
  return u.toString();
}
function lienReservation(url, p) {
  const u = new URL(url || CAL_2G);
  const nom = [p?.prenom, p?.nom].filter(Boolean).join(" ");
  if (nom) u.searchParams.set("name", nom);
  if (p?.email) u.searchParams.set("email", p.email);
  u.searchParams.set("a1", "Point de suivi sur mon dossier");
  return u.toString();
}
const ouvrirAgenda = (email) => "https://calendar.google.com/calendar/u/0/r" + (email ? "?authuser=" + encodeURIComponent(email) : "");
const creneau = (href) => `<a class="creneau" href="${esc(href)}" target="_blank" rel="noopener">Choisir un créneau →</a>`;
const LOGO = (cls = "") => `<svg class="${cls}" viewBox="0 -4 539 76" role="img" aria-label="PEGGASE"><use href="#peg-logo"/></svg>`;

const $app = document.getElementById("app"), $toast = document.getElementById("toast");
let moi = null, session = null;

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const nomDe = (p) => p ? [p.prenom, p.nom].filter(Boolean).join(" ") || p.email || "—" : "—";
const init = (p) => { const n = nomDe(p).split(/\s+/).filter(Boolean); return ((n[0] || "?")[0] + (n[1] ? n[1][0] : "")).toUpperCase(); };
const jour = (d) => d ? new Date(d.length === 10 ? d + "T12:00:00" : d).toLocaleDateString("fr-FR", { day:"2-digit", month:"short", year:"numeric" }) : "—";
const heure = (d) => d ? new Date(d).toLocaleString("fr-FR", { day:"2-digit", month:"short", hour:"2-digit", minute:"2-digit" }) : "—";
const hm = (d) => new Date(d).toLocaleTimeString("fr-FR", { hour:"2-digit", minute:"2-digit" });
const euros = (n) => n == null || n === "" ? "Prix sur demande" : Number(n).toLocaleString("fr-FR", { style:"currency", currency:"EUR", maximumFractionDigits:0 });
const aujourdhui = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const estEquipe = () => moi && (moi.role === "expert" || moi.role === "direction");
const salut = () => (new Date().getHours() >= 18 ? "Bonsoir" : "Bonjour");
const dateBloc = (d) => { const x = new Date(d); return `<span class="date"><small>${esc(x.toLocaleDateString("fr-FR",{weekday:"short"}))}</small><b>${x.getDate()}</b><small>${esc(x.toLocaleDateString("fr-FR",{month:"short"}))}</small></span>`; };

function toast(t, ko = false) { $toast.textContent = t; $toast.className = "toast on" + (ko ? " ko" : ""); clearTimeout(toast.t); toast.t = setTimeout(() => { $toast.className = "toast"; }, 3200); }
function erreur(e) { console.error(e); toast(e?.message ? "Action refusée : " + e.message : "Action refusée", true); }
async function q(p) { const { data, error } = await p; if (error) throw error; return data; }
const form = (el) => Object.fromEntries(new FormData(el).entries());
const occupe = (b, o) => { if (b) b.disabled = o; };
const $ = (id) => document.getElementById(id);

/* ================= Connexion ================= */
function cadreConnexion(droite) {
  $app.innerHTML = `<div class="cnx"><aside class="cnx-g">${LOGO("logo")}
    <div><h2>Votre projet immobilier, au même endroit.</h2>
    <ul><li>${ic("maison")} Les logements sélectionnés pour vous</li><li>${ic("message")} Vos échanges avec votre expert</li><li>${ic("agenda")} Vos rendez-vous et vos documents</li><li>${ic("bouclier")} Un espace privé, hébergé en France</li></ul></div>
    <small>PEGGASE by 2G CONSULTING · 142 rue de Rivoli, 75001 Paris</small></aside>
    <section class="cnx-d">${droite}</section></div>`;
}
function ecranEmail(msg = "") {
  cadreConnexion(`<form id="f-email" novalidate><h1>Votre espace</h1>
    <p class="sous">Entrez votre adresse e-mail. Vous recevez un code de connexion à usage unique.</p>
    <div class="champ" style="margin-top:22px"><label for="email">Adresse e-mail</label><input id="email" name="email" type="email" autocomplete="email" required></div>
    <button class="btn" style="width:100%">Recevoir mon code ${ic("fleche")}</button>
    <p class="erreur" id="err">${esc(msg)}</p>
    <p class="aide">Votre compte est ouvert par votre expert 2G CONSULTING. Aucun mot de passe à retenir.</p>
    <button type="button" class="lien" id="deja">J'ai déjà un code</button></form>`);
  $("deja").onclick = () => { const e = $("email").value.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) { $("err").textContent = "Entrez d'abord votre adresse e-mail."; return; } ecranCode(e); };
  $("f-email").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const email = ev.target.email.value.trim().toLowerCase(), b = ev.target.querySelector("button");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { $("err").textContent = "Adresse e-mail invalide."; return; }
    occupe(b, true);
    const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    occupe(b, false);
    if (error && !/signups not allowed|not found|user/i.test(error.message)) { $("err").textContent = "Envoi impossible pour le moment. Réessayez dans quelques minutes."; return; }
    ecranCode(email);
  });
}
function ecranCode(email) {
  cadreConnexion(`<form id="f-code"><h1>Votre code</h1>
    <p class="sous">Si un compte existe pour <b>${esc(email)}</b>, un e-mail vient d'y être envoyé. Saisissez le code qu'il contient, ou cliquez simplement sur son lien.</p>
    <div class="champ" style="margin-top:22px"><label for="code">Code reçu par e-mail</label><input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required></div>
    <button class="btn" style="width:100%">Me connecter ${ic("fleche")}</button><p class="erreur" id="err"></p>
    <button type="button" class="lien" id="retour">Changer d'adresse</button></form>`);
  $("retour").onclick = () => ecranEmail();
  $("f-code").addEventListener("submit", async (ev) => {
    ev.preventDefault(); const b = ev.target.querySelector("button"); occupe(b, true);
    const { error } = await sb.auth.verifyOtp({ email, token: ev.target.code.value.replace(/\s/g, ""), type: "email" });
    occupe(b, false);
    if (error) { $("err").textContent = "Code incorrect ou expiré."; return; }
    demarrer();
  });
}
async function ecranMfa() {
  const { data: f } = await sb.auth.mfa.listFactors();
  const totp = (f?.totp || []).find((x) => x.status === "verified");
  if (totp) {
    cadreConnexion(`<form id="f-mfa"><h1>Second code</h1><p class="sous">L'espace de l'équipe demande un second code. Ouvrez votre application d'authentification.</p>
      <div class="champ" style="margin-top:22px"><label for="c">Code à 6 chiffres</label><input id="c" name="c" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></div>
      <button class="btn" style="width:100%">Confirmer ${ic("fleche")}</button><p class="erreur" id="err"></p><button type="button" class="lien" id="sortir">Se déconnecter</button></form>`);
    $("sortir").onclick = deconnecter;
    $("f-mfa").addEventListener("submit", async (ev) => { ev.preventDefault();
      const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: totp.id, code: ev.target.c.value.trim() });
      if (error) { $("err").textContent = "Code incorrect."; return; } demarrer(); });
    return;
  }
  for (const x of f?.totp || []) await sb.auth.mfa.unenroll({ factorId: x.id });
  const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "PEGGASE " + Date.now() });
  if (error) { cadreConnexion(`<div class="boite"><p class="erreur">Installation du second code impossible : ${esc(error.message)}</p></div>`); return; }
  cadreConnexion(`<form id="f-enr"><h1>Protégez votre accès</h1>
    <p class="sous">Vous voyez les dossiers des clients : un second code est obligatoire. Scannez ce QR code avec Google Authenticator ou Microsoft Authenticator.</p>
    <div class="qr"><img alt="QR code à scanner" src="${esc(data.totp.qr_code)}"></div>
    <p class="aide">Ou saisissez cette clé à la main :</p><p class="secret">${esc(data.totp.secret)}</p>
    <div class="champ" style="margin-top:16px"><label for="c">Code affiché par l'application</label><input id="c" name="c" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></div>
    <button class="btn" style="width:100%">Activer ${ic("fleche")}</button><p class="erreur" id="err"></p></form>`);
  $("f-enr").addEventListener("submit", async (ev) => { ev.preventDefault();
    const { error: e2 } = await sb.auth.mfa.challengeAndVerify({ factorId: data.id, code: ev.target.c.value.trim() });
    if (e2) { $("err").textContent = "Code incorrect. Vérifiez l'heure de votre téléphone."; return; }
    toast("Second code activé."); demarrer(); });
}
async function deconnecter() { await sb.auth.signOut(); moi = null; history.replaceState(null, "", location.pathname); ecranEmail(); }

async function demarrer() {
  const { data } = await sb.auth.getSession();
  session = data.session;
  if (!session) {
    const perime = /error_code=otp_expired|error=access_denied/.test(location.hash);
    if (perime) history.replaceState(null, "", location.pathname);
    return ecranEmail(perime ? "Ce lien de connexion n'est plus valable. Demandez un nouveau code." : "");
  }
  try { moi = await q(sb.from("profils").select("*").eq("id", session.user.id).single()); }
  catch (e) { return ecranEmail("Profil introuvable. Contactez votre expert."); }
  if (estEquipe()) { const { data: a } = await sb.auth.mfa.getAuthenticatorAssuranceLevel(); if (a?.currentLevel !== "aal2") return ecranMfa(); }
  router();
}

/* ================= Coquille ================= */
function coquille(actif, contenu) {
  const liens = estEquipe()
    ? [["accueil","accueil","Tableau de bord"],["dossiers","dossiers","Dossiers clients"],["taches","taches","Tâches et relances"],["agenda","agenda","Mon agenda"], ...(moi.role === "direction" ? [["equipe","equipe","Équipe et comptes"]] : [])]
    : [["accueil","accueil","Mon tableau de bord"],["accueil#propositions","maison","Mes propositions"],["accueil#echanges","message","Mes échanges"],["accueil#rdv","agenda","Mes rendez-vous"],["accueil#documents","doc","Mes documents"]];
  $app.innerHTML = `<div class="shell"><aside class="side">
    <a class="brand" href="#/accueil">${LOGO()}<small>${estEquipe() ? "CRM professionnel" : "by 2G CONSULTING"}</small></a>
    <nav aria-label="Navigation de l'espace">${liens.map(([k, i, t]) => `<a class="it" href="#/${k}" ${k === actif ? 'aria-current="page"' : ""}>${ic(i)}${t}</a>`).join("")}</nav>
    <div class="pied"><b>${esc(nomDe(moi))}</b>${estEquipe() ? (moi.role === "direction" ? "Direction" : "Expert immobilier") : "Espace client"}<button id="sortir">Se déconnecter</button></div>
    </aside><main class="main">${contenu}</main></div>`;
  $("sortir").onclick = deconnecter;
  window.scrollTo(0, 0);
}
const enTete = (titre, sousTitre, droite = "") => `<div class="topbar"><div class="hello"><h1>${titre}</h1>${sousTitre ? `<p>${sousTitre}</p>` : ""}</div>
  <div class="ligne">${droite}<div class="me-chip"><span class="av champ">${esc(init(moi))}</span><span><b>${esc(nomDe(moi))}</b><small>${estEquipe() ? (moi.role === "direction" ? "Direction" : "Expert immobilier") : "Client"}</small></span></div></div></div>`;

async function router() {
  if (!moi) return;
  const h = (location.hash || "#/accueil").replace(/^#\/?/, "");
  const [page, id] = h.split(/[\/#?]/);
  try {
    if (!estEquipe()) return await vueClient(h.split("#")[1]);
    if (page === "dossier" && id) return await vueDossier(id);
    if (page === "dossiers") return await vueDossiers();
    if (page === "taches") return await vueTaches();
    if (page === "agenda") return await vueAgenda();
    if (page === "equipe" && moi.role === "direction") return await vueEquipe();
    return await vueTableau();
  } catch (e) { erreur(e); coquille("", `<p class="charge">Impossible d'afficher cette page.</p>`); }
}
window.addEventListener("hashchange", router);

/* ================= Équipe : tableau de bord ================= */
async function vueTableau() {
  const maintenant = new Date().toISOString();
  const [dossiers, profils, props, rdv, taches, reps] = await Promise.all([
    q(sb.from("dossiers").select("*").order("prochaine_action_date", { ascending: true })),
    q(sb.from("profils").select("id,prenom,nom,email,role")),
    q(sb.from("propositions").select("id,statut")),
    q(sb.from("rendez_vous").select("*").eq("statut", "prevu").gte("debut", maintenant).order("debut").limit(5)),
    q(sb.from("taches").select("*").eq("faite", false).order("echeance").limit(8)),
    q(sb.from("logements_proposes").select("id,residence,lot,reponse_client,message_client,reponse_le,proposition_id,propositions(dossier_id)").not("reponse_client", "is", null).order("reponse_le", { ascending: false }).limit(5))]);
  const P = Object.fromEntries(profils.map((p) => [p.id, p])), D = Object.fromEntries(dossiers.map((d) => [d.id, d]));
  const ouverts = dossiers.filter((d) => !d.statut.startsWith("clos"));
  const envoyees = props.filter((p) => p.statut !== "brouillon").length;
  const enRetard = taches.filter((t) => t.echeance && t.echeance < aujourdhui()).length;
  const prio = ouverts.slice(0, 5);
  coquille("accueil", enTete(`${salut()} ${esc(moi.prenom || "")},`, "Voici la synthèse de votre activité immobilière.") + `
  <div class="kpis">
    <a class="kpi fonce" href="#/dossiers"><span class="ic">${ic("dossiers")}</span><span><b>${ouverts.length}</b><span>Dossiers actifs</span></span></a>
    <a class="kpi" href="#/dossiers"><span class="ic">${ic("envoi")}</span><span><b>${envoyees}</b><span>Propositions envoyées</span></span></a>
    <a class="kpi" href="#/accueil"><span class="ic">${ic("agenda")}</span><span><b>${rdv.length}</b><span>Rendez-vous à venir</span></span></a>
    <a class="kpi" href="#/taches"><span class="ic">${ic("taches")}</span><span><b>${taches.length}</b><span>${enRetard ? `dont <span class="retard">${enRetard} en retard</span>` : "Tâches ouvertes"}</span></span></a>
  </div>
  <div class="trois">
    <section class="carte"><div class="th"><h2>${ic("etoile")} Dossiers prioritaires</h2><a href="#/dossiers">Tous ${ic("fleche")}</a></div>
      <ul class="liste">${prio.length ? prio.map((d) => { const r = d.prochaine_action_date && d.prochaine_action_date < aujourdhui();
        return `<li class="clic" data-d="${esc(d.id)}" tabindex="0"><span class="q"><span class="av">${esc(init(P[d.client_id]))}</span><span><b>${esc(nomDe(P[d.client_id]))}</b><span>${esc(d.titre)}</span><span class="${r ? "retard" : ""}">${esc(d.prochaine_action || "Prochaine action à définir")} · ${esc(jour(d.prochaine_action_date))}</span><span class="statut ${esc(d.statut)}" style="margin-top:6px">${esc(LIB[d.statut])}</span></span></span></li>`; }).join("") : `<li class="vide">Aucun dossier ouvert. Créez le premier.</li>`}</ul></section>
    <section class="carte"><div class="th"><h2>${ic("agenda")} Mes rendez-vous</h2></div>
      <ul class="liste">${rdv.length ? rdv.map((r) => `<li class="clic" data-d="${esc(r.dossier_id)}" tabindex="0"><span class="q">${dateBloc(r.debut)}<span><b>${esc(D[r.dossier_id]?.titre || "Dossier")}</b><span>${esc(MODES[r.mode] || "")} · ${esc(hm(r.debut))}</span></span></span></li>`).join("") : `<li class="vide">Aucun rendez-vous à venir.</li>`}</ul></section>
    <section class="carte"><div class="th"><h2>${ic("taches")} Tâches et relances</h2><a href="#/taches">Toutes ${ic("fleche")}</a></div>
      <ul class="liste" id="tl">${taches.length ? taches.map((t) => `<li><span class="q"><input type="checkbox" class="cb" data-t="${esc(t.id)}" aria-label="Marquer comme faite : ${esc(t.titre)}"><span><b>${esc(t.titre)}</b><span>${esc(D[t.dossier_id]?.titre || "")}</span></span></span><span class="${t.echeance && t.echeance < aujourdhui() ? "retard" : "aide"}">${esc(jour(t.echeance))}</span></li>`).join("") : `<li class="vide">Rien en attente.</li>`}</ul></section>
  </div>
  <div class="deux" style="margin-top:18px">
    <section class="carte"><div class="th"><h2>${ic("activite")} Dernières réponses des clients</h2></div>
      <ul class="liste">${reps.length ? reps.map((x) => `<li class="clic" data-d="${esc(x.propositions?.dossier_id)}" tabindex="0"><span class="q"><span><b>${esc(x.residence)} · lot ${esc(x.lot || "—")}</b><span>${esc(D[x.propositions?.dossier_id]?.titre || "")}${x.message_client ? " · « " + esc(x.message_client) + " »" : ""}</span></span></span><span class="badge ${esc(x.reponse_client)}">${esc(REP[x.reponse_client])}</span></li>`).join("") : `<li class="vide">Les réponses de vos clients aux logements proposés apparaîtront ici.</li>`}</ul></section>
    <div class="actions-r" style="margin-top:0;grid-template-columns:repeat(2,minmax(0,1fr))">
      <a class="ar p" href="#/dossiers?nouveau"><span class="ic">${ic("plus")}</span>Nouveau dossier</a>
      <a class="ar" href="#/dossiers"><span class="ic">${ic("dossiers")}</span>Rechercher un dossier</a>
      <a class="ar" href="#/taches"><span class="ic">${ic("taches")}</span>Mes relances</a>
      ${moi.role === "direction" ? `<a class="ar" href="#/equipe"><span class="ic">${ic("equipe")}</span>Ajouter un expert</a>` : `<a class="ar" href="https://www.peggase.com" rel="noopener"><span class="ic">${ic("maison")}</span>Le site PEGGASE</a>`}
    </div>
  </div>`);
  ouvrirLignes();
  $("tl").addEventListener("change", async (e) => { const c = e.target.closest("[data-t]"); if (!c) return;
    try { await q(sb.from("taches").update({ faite: c.checked }).eq("id", c.dataset.t)); c.closest("li").classList.toggle("fait", c.checked); toast(c.checked ? "Tâche faite." : "Tâche rouverte."); } catch (er) { erreur(er); } });
}
function ouvrirLignes() {
  $app.querySelectorAll("[data-d]").forEach((el) => { const go = () => { if (el.dataset.d && el.dataset.d !== "undefined") location.hash = "#/dossier/" + el.dataset.d; };
    el.addEventListener("click", (e) => { if (!e.target.closest("input,button,a")) go(); }); el.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); }); });
}

/* ================= Équipe : dossiers ================= */
async function vueDossiers() {
  const [dossiers, profils] = await Promise.all([q(sb.from("dossiers").select("*").order("updated_at", { ascending: false })), q(sb.from("profils").select("id,prenom,nom,email,role"))]);
  const P = Object.fromEntries(profils.map((p) => [p.id, p]));
  const clients = profils.filter((p) => p.role === "client").sort((a, b) => nomDe(a).localeCompare(nomDe(b)));
  const experts = profils.filter((p) => p.role !== "client");
  coquille("dossiers", enTete("Dossiers clients", `${dossiers.filter((d) => !d.statut.startsWith("clos")).length} dossier(s) ouvert(s)`, `<button class="btn fr" id="nouveau">${ic("plus")} Nouveau dossier</button>`) + `
    <div id="creation"></div>
    <div class="filtres"><input id="cherche" type="search" placeholder="Rechercher un client ou un dossier" aria-label="Rechercher">
    <select id="fstat" aria-label="Filtrer par statut"><option value="">Tous les dossiers ouverts</option><option value="tous">Tous, y compris clos</option>${STATUTS.map(([k, t]) => `<option value="${k}">${t}</option>`).join("")}</select></div>
    <div class="carte" style="padding:8px 10px"><table><thead><tr><th>Client</th><th>Dossier</th><th>Statut</th><th>Prochaine action</th><th>Expert</th></tr></thead><tbody id="lignes"></tbody></table></div>`);
  const dessiner = () => {
    const t = $("cherche").value.trim().toLowerCase(), s = $("fstat").value;
    const rows = dossiers.filter((d) => (s === "tous" || (s ? d.statut === s : !d.statut.startsWith("clos"))) && (!t || (d.titre + " " + nomDe(P[d.client_id])).toLowerCase().includes(t)));
    $("lignes").innerHTML = rows.length ? rows.map((d) => { const r = d.prochaine_action_date && d.prochaine_action_date < aujourdhui();
      return `<tr class="clic" data-d="${esc(d.id)}" tabindex="0"><td data-l="Client"><span class="ligne"><span class="av">${esc(init(P[d.client_id]))}</span><b style="color:var(--prof)">${esc(nomDe(P[d.client_id]))}</b></span></td><td data-l="Dossier">${esc(d.titre)}</td>
      <td data-l="Statut"><span class="statut ${esc(d.statut)}">${esc(LIB[d.statut])}</span></td>
      <td data-l="Prochaine action">${d.prochaine_action ? esc(d.prochaine_action) + `<br><span class="${r ? "retard" : "aide"}">${esc(jour(d.prochaine_action_date))}</span>` : '<span class="retard">À définir</span>'}</td>
      <td data-l="Expert">${esc(nomDe(P[d.expert_id]))}</td></tr>`; }).join("") : `<tr><td colspan="5" class="vide">Aucun dossier ici.</td></tr>`;
    ouvrirLignes();
  };
  dessiner(); $("cherche").oninput = dessiner; $("fstat").onchange = dessiner;
  $("nouveau").onclick = () => formulaireDossier(clients, experts);
  if (/nouveau/.test(location.hash)) formulaireDossier(clients, experts);
}
function formulaireDossier(clients, experts) {
  const zone = $("creation");
  zone.innerHTML = `<form class="carte" id="f-dos" style="margin-bottom:18px"><div class="th"><h2>${ic("plus")} Nouveau dossier</h2></div>
    <div class="grille"><div class="champ"><label for="client">Client</label><select id="client" name="client"><option value="__nouveau">Nouveau client…</option>${clients.map((c) => `<option value="${esc(c.id)}">${esc(nomDe(c))} · ${esc(c.email)}</option>`).join("")}</select></div>
      <div class="champ"><label for="titre">Titre du dossier</label><input id="titre" name="titre" required placeholder="Ex. T3 Montreuil, résidence principale"></div></div>
    <div class="grille" id="nouv-client"><div class="champ"><label for="email">E-mail du client</label><input id="email" name="email" type="email"></div>
      <div class="champ"><label for="prenom">Prénom</label><input id="prenom" name="prenom"></div><div class="champ"><label for="nom">Nom</label><input id="nom" name="nom"></div>
      <div class="champ"><label for="tel">Téléphone</label><input id="tel" name="telephone" type="tel"></div></div>
    <div class="grille"><div class="champ"><label for="budget">Budget (€)</label><input id="budget" name="budget" inputmode="numeric" placeholder="Ex. 320000"></div>
      <div class="champ"><label for="secteurs">Secteurs</label><input id="secteurs" name="secteurs" placeholder="Villes, départements"></div>
      <div class="champ"><label for="typo">Typologie</label><input id="typo" name="typologie" placeholder="Ex. T3"></div>
      <div class="champ"><label for="orig">Origine</label><input id="orig" name="origine" placeholder="Site, Leadpoint, recommandation…"></div>
      ${moi.role === "direction" ? `<div class="champ"><label for="exp">Expert</label><select id="exp" name="expert">${experts.map((x) => `<option value="${esc(x.id)}" ${x.id === moi.id ? "selected" : ""}>${esc(nomDe(x))}</option>`).join("")}</select></div>` : ""}</div>
    <div class="ligne"><button class="btn">Créer le dossier</button><button type="button" class="btn sec" id="annuler">Annuler</button></div></form>`;
  const sel = $("client"), bloc = $("nouv-client");
  sel.onchange = () => { bloc.style.display = sel.value === "__nouveau" ? "" : "none"; };
  $("annuler").onclick = () => { zone.innerHTML = ""; };
  $("titre").focus();
  $("f-dos").addEventListener("submit", async (ev) => {
    ev.preventDefault(); const v = form(ev.target), b = ev.target.querySelector("button"); occupe(b, true);
    try {
      let clientId = v.client;
      if (clientId === "__nouveau") {
        const { data, error } = await sb.functions.invoke("gerer-compte", { body: { email: v.email, prenom: v.prenom, nom: v.nom, telephone: v.telephone, role: "client" } });
        if (error) throw new Error((await error.context?.json?.().catch(() => null))?.erreur || error.message);
        clientId = data.id;
      }
      const d = await q(sb.from("dossiers").insert({ titre: v.titre, client_id: clientId, expert_id: v.expert || moi.id, statut: "nouveau",
        criteres: { budget: v.budget || null, secteurs: v.secteurs || null, typologie: v.typologie || null },
        origine: { source: v.origine || null, saisi_par: moi.id }, prochaine_action: "Qualifier le projet", prochaine_action_date: aujourdhui() }).select("id").single());
      toast("Dossier créé."); location.hash = "#/dossier/" + d.id;
    } catch (e) { erreur(e); } finally { occupe(b, false); }
  });
}

/* ================= Équipe : un dossier ================= */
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
  const P = Object.fromEntries(profils.map((p) => [p.id, p])), cl = P[d.client_id], cr = d.criteres || {};
  coquille("dossiers", `<a class="fil-ariane" href="#/dossiers">${ic("retour")} Dossiers clients</a>
  <div class="entete"><span class="av">${esc(init(cl))}</span><div><h1>${esc(nomDe(cl))}</h1><p>${esc(d.titre)} · ${esc(cl?.email || "")}${cl?.telephone ? " · " + esc(cl.telephone) : ""}</p>
    <div class="crit"><span>${esc(cr.budget ? euros(cr.budget) : "Budget à préciser")}</span><span>${esc(cr.secteurs || "Secteurs à préciser")}</span><span>${esc(cr.typologie || "Typologie à préciser")}</span><span>Origine : ${esc(d.origine?.source || "non renseignée")}</span></div></div>
    <span class="statut ${esc(d.statut)}">${esc(LIB[d.statut])}</span></div>
  <div class="deux"><div class="pile">
    <section class="carte"><div class="th"><h2>${ic("activite")} Suivi</h2></div><form id="f-suivi"><div class="grille">
      <div class="champ"><label for="st">Statut</label><select id="st" name="statut">${STATUTS.map(([k, t]) => `<option value="${k}" ${k === d.statut ? "selected" : ""}>${t}</option>`).join("")}</select></div>
      <div class="champ"><label for="pa">Prochaine action</label><input id="pa" name="prochaine_action" value="${esc(d.prochaine_action || "")}" required></div>
      <div class="champ"><label for="pd">Pour le</label><input id="pd" name="prochaine_action_date" type="date" value="${esc(d.prochaine_action_date || "")}" required></div></div>
      <div class="champ" id="raison" ${d.statut === "clos_perdu" ? "" : 'style="display:none"'}><label for="rc">Raison de la clôture</label><input id="rc" name="raison_cloture" value="${esc(d.raison_cloture || "")}"></div>
      <button class="btn petit">Enregistrer</button></form></section>
    <section class="carte"><div class="th"><h2>${ic("maison")} Propositions</h2><button class="btn petit fr" id="np">${ic("plus")} Nouvelle proposition</button></div>
      <div id="zone-prop"></div>${props.length ? props.map(blocPropositionEquipe).join("") : '<p class="vide">Aucune proposition pour le moment.</p>'}</section>
    <section class="carte"><div class="th"><h2>${ic("message")} Échanges avec le client</h2><span class="aide">Visibles dans son espace</span></div>
      <div class="fil">${ech.length ? ech.map((m) => `<div class="msg ${m.auteur_id === d.client_id ? "" : "moi"}">${esc(m.contenu)}<small>${esc(nomDe(P[m.auteur_id]))} · ${esc(heure(m.created_at))}</small></div>`).join("") : '<p class="vide">Aucun message.</p>'}</div>
      <form id="f-msg" class="ligne"><input name="contenu" aria-label="Message au client" placeholder="Écrire au client" required style="flex:1"><button class="btn petit">Envoyer</button></form></section>
  </div><div class="pile">
    <section class="carte"><div class="th"><h2>${ic("taches")} Tâches</h2></div>
      <ul class="liste" id="taches">${taches.length ? taches.map((t) => `<li class="${t.faite ? "fait" : ""}"><span class="q"><input type="checkbox" class="cb" data-t="${esc(t.id)}" ${t.faite ? "checked" : ""} aria-label="Faite : ${esc(t.titre)}"><span><b>${esc(t.titre)}</b></span></span><span class="${!t.faite && t.echeance && t.echeance < aujourdhui() ? "retard" : "aide"}">${esc(jour(t.echeance))}</span></li>`).join("") : '<li class="vide">Aucune tâche.</li>'}</ul>
      <details class="aj"><summary>Ajouter une tâche</summary><form id="f-tache"><div class="grille"><div class="champ"><label for="tt">Nouvelle tâche</label><input id="tt" name="titre" required></div><div class="champ"><label for="te">Échéance</label><input id="te" name="echeance" type="date" value="${aujourdhui()}"></div></div><button class="btn petit sec">Ajouter</button></form></details></section>
    <section class="carte"><div class="th"><h2>${ic("agenda")} Rendez-vous</h2></div>
      <ul class="liste">${rdv.length ? rdv.map((r) => `<li><span class="q">${dateBloc(r.debut)}<span><b>${esc(MODES[r.mode] || "")}</b><span>${esc(hm(r.debut))} · <a href="${esc(lienAgenda(r, "PEGGASE · " + (d?.titre || "Rendez-vous client"), moi.agenda_email))}" target="_blank" rel="noopener">Ajouter à mon agenda</a></span></span></span><select data-r="${esc(r.id)}" aria-label="Statut du rendez-vous" style="max-width:120px;min-height:36px;padding:4px 10px"><option value="prevu" ${r.statut === "prevu" ? "selected" : ""}>Prévu</option><option value="fait" ${r.statut === "fait" ? "selected" : ""}>Fait</option><option value="annule" ${r.statut === "annule" ? "selected" : ""}>Annulé</option></select></li>`).join("") : '<li class="vide">Aucun rendez-vous.</li>'}</ul>
      <details class="aj"><summary>Ajouter un rendez-vous</summary><form id="f-rdv"><div class="grille"><div class="champ"><label for="rd">Date et heure</label><input id="rd" name="debut" type="datetime-local" required></div><div class="champ"><label for="rm">Mode</label><select id="rm" name="mode"><option value="telephone">Téléphone</option><option value="visio">Visio</option><option value="bureau">Au bureau</option></select></div></div><button class="btn petit sec">Ajouter</button></form></details></section>
    <section class="carte"><div class="th"><h2>${ic("doc")} Documents</h2></div>
      <ul class="liste">${docs.length ? docs.map((x) => `<li><span class="q"><span><b>${esc(x.nom)}</b><span>${x.visibilite === "client" ? "Visible par le client" : "Interne"} · ${esc(jour(x.created_at))}</span></span></span><span class="ligne"><button class="lien" data-dl="${esc(x.chemin_stockage)}">Ouvrir</button><button class="lien" data-vis="${esc(x.id)}" data-v="${esc(x.visibilite)}">${x.visibilite === "client" ? "Rendre interne" : "Montrer au client"}</button></span></li>`).join("") : '<li class="vide">Aucun document.</li>'}</ul>
      <details class="aj"><summary>Déposer un document</summary><form id="f-doc"><div class="champ"><label for="fi">Fichier (PDF ou image, 10 Mo au plus)</label><input id="fi" name="fichier" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" required></div>
      <div class="champ"><label for="vi">Visibilité</label><select id="vi" name="visibilite"><option value="interne">Interne</option><option value="client">Visible par le client</option></select></div><button class="btn petit sec">Déposer</button></form></details></section>
    <section class="carte note"><div class="th"><h2>${ic("bouclier")} Notes internes</h2><span class="aide">Jamais visibles par le client</span></div>
      <form id="f-note" style="margin-bottom:10px"><textarea name="contenu" aria-label="Nouvelle note interne" required></textarea><button class="btn petit sec" style="margin-top:8px">Ajouter la note</button></form>
      <ul class="liste">${notes.map((n) => `<li><div>${esc(n.contenu)}</div><span class="aide">${esc(nomDe(P[n.auteur_id]))} · ${esc(heure(n.created_at))}</span></li>`).join("")}</ul></section>
  </div></div>`);
  const recharger = () => vueDossier(id);
  const st = $("st"); st.onchange = () => { $("raison").style.display = st.value === "clos_perdu" ? "" : "none"; };
  $("f-suivi").addEventListener("submit", async (ev) => { ev.preventDefault(); const v = form(ev.target);
    try { await q(sb.from("dossiers").update({ statut: v.statut, prochaine_action: v.prochaine_action, prochaine_action_date: v.prochaine_action_date, raison_cloture: v.raison_cloture || null }).eq("id", id)); toast("Suivi enregistré."); recharger(); } catch (e) { erreur(e); } });
  $("f-msg").addEventListener("submit", async (ev) => { ev.preventDefault(); try { await q(sb.from("echanges").insert({ dossier_id: id, auteur_id: moi.id, contenu: ev.target.contenu.value.trim() })); recharger(); } catch (e) { erreur(e); } });
  $("f-note").addEventListener("submit", async (ev) => { ev.preventDefault(); try { await q(sb.from("notes_internes").insert({ dossier_id: id, auteur_id: moi.id, contenu: ev.target.contenu.value.trim() })); recharger(); } catch (e) { erreur(e); } });
  $("f-tache").addEventListener("submit", async (ev) => { ev.preventDefault(); const v = form(ev.target); try { await q(sb.from("taches").insert({ dossier_id: id, responsable_id: moi.id, titre: v.titre, echeance: v.echeance || null })); recharger(); } catch (e) { erreur(e); } });
  $("taches").addEventListener("change", async (e) => { const c = e.target.closest("[data-t]"); if (!c) return; try { await q(sb.from("taches").update({ faite: c.checked }).eq("id", c.dataset.t)); recharger(); } catch (er) { erreur(er); } });
  $("f-rdv").addEventListener("submit", async (ev) => { ev.preventDefault(); const v = form(ev.target); try { await q(sb.from("rendez_vous").insert({ dossier_id: id, debut: new Date(v.debut).toISOString(), mode: v.mode })); toast("Rendez-vous ajouté."); recharger(); } catch (e) { erreur(e); } });
  $app.querySelectorAll("select[data-r]").forEach((s) => s.onchange = async () => { try { await q(sb.from("rendez_vous").update({ statut: s.value }).eq("id", s.dataset.r)); toast("Rendez-vous mis à jour."); } catch (e) { erreur(e); } });
  $("f-doc").addEventListener("submit", async (ev) => { ev.preventDefault();
    const f = ev.target.fichier.files[0], vis = ev.target.visibilite.value, b = ev.target.querySelector("button");
    if (!f) return; if (f.size > 10 * 1024 * 1024) return toast("Fichier trop lourd (10 Mo au plus).", true);
    const propre = f.name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-").slice(-80);
    const chemin = `${id}/${crypto.randomUUID()}-${propre}`; occupe(b, true);
    try { const doc = await q(sb.from("documents").insert({ dossier_id: id, nom: f.name.slice(0, 120), chemin_stockage: chemin, visibilite: vis, depose_par: moi.id }).select("id").single());
      const { error } = await sb.storage.from("documents").upload(chemin, f, { contentType: f.type, upsert: false });
      if (error) { await sb.from("documents").delete().eq("id", doc.id); throw error; }
      toast("Document déposé."); recharger(); } catch (e) { erreur(e); } finally { occupe(b, false); } });
  $app.querySelectorAll("[data-dl]").forEach((b) => b.onclick = () => ouvrirDoc(b.dataset.dl));
  $app.querySelectorAll("[data-vis]").forEach((b) => b.onclick = async () => { try { await q(sb.from("documents").update({ visibilite: b.dataset.v === "client" ? "interne" : "client" }).eq("id", b.dataset.vis)); recharger(); } catch (e) { erreur(e); } });
  $("np").onclick = () => formulaireProposition(id, recharger);
  brancherPropositions(recharger);
}
function carteLogement(x, client) {
  return `<div class="lgt"><b style="color:var(--prof)">${esc(x.residence)}</b><span class="aide">Lot ${esc(x.lot || "—")}${x.typologie ? " · " + esc(x.typologie) : ""}${x.surface ? " · " + esc(x.surface) + " m²" : ""}${x.etage ? " · étage " + esc(x.etage) : ""}</span>
    <span class="prix">${esc(euros(x.prix))}</span>${x.commentaire_expert ? `<span>${esc(x.commentaire_expert)}</span>` : ""}
    ${x.reponse_client ? `<span class="rep">${client ? "Votre réponse : " : ""}<span class="badge ${esc(x.reponse_client)}">${esc(REP[x.reponse_client])}</span>${!client && x.message_client ? " « " + esc(x.message_client) + " »" : ""}</span>` : ""}`;
}
function blocPropositionEquipe(p) {
  const l = p.logements_proposes || [];
  return `<div class="prop"><div class="ligne" style="justify-content:space-between"><h3>${esc(p.titre)}</h3><span class="badge">${p.statut === "brouillon" ? "Brouillon, invisible pour le client" : "Publiée le " + esc(jour(p.envoyee_le))}</span></div>
    ${p.message ? `<p>${esc(p.message)}</p>` : ""}
    <div class="logements">${l.map((x) => carteLogement(x, false) + `${!x.reponse_client && p.statut !== "brouillon" ? '<span class="aide">Pas encore de réponse</span>' : ""}${p.statut === "brouillon" ? `<button class="lien" data-suppl="${esc(x.id)}" style="justify-self:start">Retirer</button>` : ""}</div>`).join("")}</div>
    ${p.statut === "brouillon" ? `<details><summary>Ajouter un logement</summary><form class="f-lgt" data-p="${esc(p.id)}"><div class="grille">
      <div class="champ"><label>Résidence</label><input name="residence" required></div><div class="champ"><label>Lot</label><input name="lot"></div>
      <div class="champ"><label>Typologie</label><input name="typologie" placeholder="T3"></div><div class="champ"><label>Surface (m²)</label><input name="surface" inputmode="decimal"></div>
      <div class="champ"><label>Étage</label><input name="etage"></div><div class="champ"><label>Prix (€)</label><input name="prix" inputmode="numeric"></div></div>
      <div class="champ"><label>Commentaire pour le client</label><textarea name="commentaire_expert"></textarea></div><button class="btn petit sec">Ajouter</button></form></details>
      <div class="ligne" style="margin-top:10px"><button class="btn petit fr" data-envoi="${esc(p.id)}" ${l.length ? "" : "disabled"}>Publier dans l'espace du client</button><button class="lien" data-supp="${esc(p.id)}">Supprimer le brouillon</button></div>` : ""}</div>`;
}
function brancherPropositions(recharger) {
  const num = (s) => s ? Number(String(s).replace(/\s/g, "").replace(",", ".")) || null : null;
  $app.querySelectorAll(".f-lgt").forEach((f) => f.addEventListener("submit", async (ev) => { ev.preventDefault(); const v = form(f);
    try { await q(sb.from("logements_proposes").insert({ proposition_id: f.dataset.p, residence: v.residence, lot: v.lot || null, typologie: v.typologie || null, surface: num(v.surface), etage: v.etage || null, prix: num(v.prix), commentaire_expert: v.commentaire_expert || null })); recharger(); } catch (e) { erreur(e); } }));
  $app.querySelectorAll("[data-envoi]").forEach((b) => b.onclick = async () => { try { await q(sb.from("propositions").update({ statut: "envoyee", envoyee_le: new Date().toISOString() }).eq("id", b.dataset.envoi)); toast("Proposition visible dans l'espace du client."); recharger(); } catch (e) { erreur(e); } });
  $app.querySelectorAll("[data-supp]").forEach((b) => b.onclick = async () => { try { await q(sb.from("propositions").delete().eq("id", b.dataset.supp)); recharger(); } catch (e) { erreur(e); } });
  $app.querySelectorAll("[data-suppl]").forEach((b) => b.onclick = async () => { try { await q(sb.from("logements_proposes").delete().eq("id", b.dataset.suppl)); recharger(); } catch (e) { erreur(e); } });
}
function formulaireProposition(id, recharger) {
  $("zone-prop").innerHTML = `<form id="f-prop" style="margin:4px 0 18px"><div class="champ"><label for="pt">Titre</label><input id="pt" name="titre" required placeholder="Ex. Sélection du 10 décembre"></div>
    <div class="champ"><label for="pm">Message au client</label><textarea id="pm" name="message"></textarea></div><button class="btn petit">Créer le brouillon</button></form>`;
  $("pt").focus();
  $("f-prop").addEventListener("submit", async (ev) => { ev.preventDefault(); const v = form(ev.target); try { await q(sb.from("propositions").insert({ dossier_id: id, titre: v.titre, message: v.message || null })); recharger(); } catch (e) { erreur(e); } });
}
async function ouvrirDoc(chemin) {
  const { data, error } = await sb.storage.from("documents").createSignedUrl(chemin, 60);
  if (error) return erreur(error);
  const a = document.createElement("a"); a.href = data.signedUrl; a.target = "_blank"; a.rel = "noopener"; a.click();
}

/* ================= Équipe : tâches ================= */
async function vueTaches() {
  const [taches, dossiers] = await Promise.all([q(sb.from("taches").select("*").eq("faite", false).order("echeance")), q(sb.from("dossiers").select("id,titre"))]);
  const D = Object.fromEntries(dossiers.map((d) => [d.id, d]));
  const retard = taches.filter((t) => t.echeance && t.echeance < aujourdhui()).length;
  coquille("taches", enTete("Tâches et relances", `${taches.length} tâche(s) ouverte(s)${retard ? `, dont ${retard} en retard` : ""}`) + `
  <section class="carte"><ul class="liste" id="tl">${taches.length ? taches.map((t) => `<li><span class="q"><input type="checkbox" class="cb" data-t="${esc(t.id)}" aria-label="Faite : ${esc(t.titre)}"><span><b>${esc(t.titre)}</b><span><a href="#/dossier/${esc(t.dossier_id)}">${esc(D[t.dossier_id]?.titre || "Dossier")}</a></span></span></span><span class="${t.echeance && t.echeance < aujourdhui() ? "retard" : "aide"}">${esc(jour(t.echeance))}</span></li>`).join("") : '<li class="vide">Rien en attente.</li>'}</ul></section>`);
  $("tl").addEventListener("change", async (e) => { const c = e.target.closest("[data-t]"); if (!c) return; try { await q(sb.from("taches").update({ faite: c.checked }).eq("id", c.dataset.t)); c.closest("li").classList.toggle("fait", c.checked); toast("Tâche faite."); } catch (er) { erreur(er); } });
}

/* ================= Équipe : mon agenda ================= */
async function vueAgenda() {
  const [rdv, dossiers] = await Promise.all([
    q(sb.from("rendez_vous").select("*").eq("statut", "prevu").gte("debut", new Date(Date.now() - 3600000).toISOString()).order("debut").limit(30)),
    q(sb.from("dossiers").select("id,titre"))]);
  const D = Object.fromEntries(dossiers.map((d) => [d.id, d]));
  const cal = moi.calendly_url, mail = moi.agenda_email;
  coquille("agenda", enTete("Mon agenda", "Votre lien de réservation, votre agenda et vos prochains rendez-vous.") + `
  <div class="kpis kpis-3">
    <a class="kpi fonce" href="${esc(ouvrirAgenda(mail))}" target="_blank" rel="noopener"><span class="ic">${ic("agenda")}</span><span><b style="font-size:17px">Ouvrir mon agenda</b><span>${esc(mail || "Adresse à renseigner")}</span></span></a>
    <a class="kpi" href="https://calendly.com/app/scheduled_events/user/me" target="_blank" rel="noopener"><span class="ic">${ic("taches")}</span><span><b style="font-size:17px">Mes réservations Calendly</b><span>Rendez-vous pris en ligne</span></span></a>
    <button class="kpi" id="copier" type="button" ${cal ? "" : "disabled"}><span class="ic">${ic("message")}</span><span><b style="font-size:17px">Copier mon lien</b><span>${esc(cal ? cal.replace("https://", "") : "Lien à renseigner")}</span></span></button>
  </div>
  <div class="deux"><section class="carte"><div class="th"><h2>${ic("agenda")} Prochains rendez-vous</h2><span class="aide">${rdv.length} prévu(s)</span></div>
    <ul class="liste">${rdv.length ? rdv.map((r) => { const t = D[r.dossier_id]?.titre || "Dossier"; return `<li><span class="q">${dateBloc(r.debut)}<span><b><a href="#/dossier/${esc(r.dossier_id)}" style="color:inherit;text-decoration:none">${esc(t)}</a></b><span>${esc(MODES[r.mode] || "")} · ${esc(hm(r.debut))}</span></span></span><a class="lien" href="${esc(lienAgenda(r, "PEGGASE · " + t, mail))}" target="_blank" rel="noopener">Ajouter à mon agenda</a></li>`; }).join("") : '<li class="vide">Aucun rendez-vous à venir.</li>'}</ul></section>
  <section class="carte"><div class="th"><h2>${ic("user")} Mes liens</h2></div>
    <p class="aide" style="margin-top:0">Vos clients voient votre lien de réservation dans leur espace, avec leur nom et leur e-mail déjà remplis.</p>
    <form id="f-liens"><div class="champ"><label for="lc">Lien Calendly</label><input id="lc" name="calendly_url" type="url" placeholder="https://calendly.com/…" value="${esc(cal || "")}" pattern="https://calendly\.com/.+"></div>
    <div class="champ"><label for="la">Adresse de mon agenda</label><input id="la" name="agenda_email" type="email" placeholder="prenom@2gconsulting.fr" value="${esc(mail || "")}"></div>
    <button class="btn petit">Enregistrer</button></form>
    ${cal ? `<div style="margin-top:16px">${creneau(cal)}</div><p class="aide" style="margin-top:4px">Aperçu du lien vu par vos clients.</p>` : ""}</section></div>`);
  const b = $("copier"); if (b && cal) b.onclick = async () => { try { await navigator.clipboard.writeText(cal); toast("Lien copié."); } catch { toast(cal); } };
  $("f-liens").addEventListener("submit", async (ev) => { ev.preventDefault(); const v = form(ev.target);
    try { moi = await q(sb.from("profils").update({ calendly_url: v.calendly_url.trim() || null, agenda_email: v.agenda_email.trim().toLowerCase() || null }).eq("id", moi.id).select("*").single()); toast("Liens enregistrés."); vueAgenda(); } catch (e) { erreur(e); } });
}

/* ================= Direction : équipe ================= */
async function vueEquipe() {
  const profils = await q(sb.from("profils").select("*").order("role").order("nom"));
  coquille("equipe", enTete("Équipe et comptes", "Seule la direction voit cette page.") + `
  <div class="deux"><section class="carte" style="padding:8px 10px"><table><thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th></tr></thead><tbody>
  ${profils.map((p) => `<tr><td data-l="Nom"><span class="ligne"><span class="av">${esc(init(p))}</span><b style="color:var(--prof)">${esc(nomDe(p))}</b></span></td><td data-l="E-mail">${esc(p.email)}</td><td data-l="Rôle">${p.id === moi.id ? `<span class="statut">${esc(p.role)}</span>` : `<select data-p="${esc(p.id)}" aria-label="Rôle de ${esc(nomDe(p))}" style="max-width:150px">${["client","expert","direction"].map((r) => `<option ${r === p.role ? "selected" : ""}>${r}</option>`).join("")}</select>`}</td></tr>`).join("")}
  </tbody></table></section>
  <form class="carte" id="f-membre"><div class="th"><h2>${ic("plus")} Ajouter un membre</h2></div>
    <div class="champ"><label for="me">E-mail</label><input id="me" name="email" type="email" required></div>
    <div class="grille"><div class="champ"><label for="mp">Prénom</label><input id="mp" name="prenom" required></div><div class="champ"><label for="mn">Nom</label><input id="mn" name="nom" required></div></div>
    <div class="champ"><label for="mr">Rôle</label><select id="mr" name="role"><option value="expert">Expert</option><option value="direction">Direction</option></select></div>
    <button class="btn petit">Créer le compte</button><p class="aide" style="margin-top:10px">Le membre se connecte avec un code par e-mail, puis installe son second code.</p></form></div>`);
  $app.querySelectorAll("select[data-p]").forEach((s) => s.onchange = async () => { try { await q(sb.from("profils").update({ role: s.value }).eq("id", s.dataset.p)); toast("Rôle mis à jour."); } catch (e) { erreur(e); vueEquipe(); } });
  $("f-membre").addEventListener("submit", async (ev) => { ev.preventDefault(); const v = form(ev.target);
    try { const { error } = await sb.functions.invoke("gerer-compte", { body: v }); if (error) throw new Error((await error.context?.json?.().catch(() => null))?.erreur || error.message); toast("Compte créé."); vueEquipe(); } catch (e) { erreur(e); } });
}

/* ================= Client : Mon espace ================= */
const VISUEL = `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F5BD3"/><stop offset="1" stop-color="#102B72"/></linearGradient></defs>
  <rect width="400" height="220" fill="url(#ciel)"/><circle cx="320" cy="60" r="26" fill="#D7C19A" opacity=".85"/>
  <g fill="#fff" opacity=".95"><rect x="70" y="70" width="120" height="150" rx="4"/><rect x="200" y="100" width="90" height="120" rx="4" opacity=".8"/></g>
  <g fill="#102B72" opacity=".55">${[0,1,2,3,4].map((r) => [0,1,2,3].map((c) => `<rect x="${82 + c * 27}" y="${84 + r * 26}" width="16" height="14" rx="2"/>`).join("")).join("")}${[0,1,2,3].map((r) => [0,1,2].map((c) => `<rect x="${212 + c * 26}" y="${114 + r * 26}" width="14" height="12" rx="2"/>`).join("")).join("")}</g>
  <path d="M0 210h400v10H0z" fill="#0C2160"/></svg>`;
async function vueClient(ancre) {
  const dossiers = await q(sb.from("dossiers").select("*").order("created_at", { ascending: false }));
  if (!dossiers.length) { coquille("accueil", enTete(`${salut()} ${esc(moi.prenom || "")},`, "Votre expert 2G CONSULTING prépare votre dossier. Il apparaîtra ici très bientôt.")); return; }
  const d = dossiers[0], cr = d.criteres || {};
  const [props, ech, rdv, docs, exp] = await Promise.all([
    q(sb.from("propositions").select("*, logements_proposes(*)").eq("dossier_id", d.id).order("envoyee_le", { ascending: false })),
    q(sb.from("echanges").select("*").eq("dossier_id", d.id).order("created_at")),
    q(sb.from("rendez_vous").select("*").eq("dossier_id", d.id).neq("statut", "annule").order("debut")),
    q(sb.from("documents").select("*").eq("dossier_id", d.id).order("created_at", { ascending: false })),
    q(sb.rpc("mon_expert", { d: d.id }))]);
  const expert = exp?.[0];
  let cours = ETAPES.findIndex(([, s]) => s.includes(d.statut)); if (d.statut === "clos_gagne") cours = 5; if (cours < 0) cours = 0;
  const avenir = rdv.filter((r) => r.statut === "prevu" && new Date(r.debut) >= new Date());
  coquille(ancre ? "accueil#" + ancre : "accueil", enTete(`${salut()} ${esc(moi.prenom || "")},`, "Votre projet immobilier avance. Nous sommes à vos côtés.") + `
  <section class="projet"><div class="vis">${VISUEL}</div><div class="txt"><small>Mon projet immobilier</small><h2>${esc(d.titre)}</h2>
    <div class="crit"><span>${esc(cr.secteurs || "Secteurs à préciser")}</span><span>${esc(cr.typologie || "")}</span><span>${cr.budget ? "Budget " + esc(euros(cr.budget)) : ""}</span></div></div></section>
  <section class="carte" style="margin-bottom:18px"><div class="th"><h2>${ic("cle")} Mon suivi d'acquisition</h2><span class="aide">${cours >= 5 ? "Projet réalisé" : `Étape ${cours + 1} sur 5`}</span></div>
    <div class="etapes">${ETAPES.map(([t], i) => `<div class="et ${i < cours ? "ok" : i === cours ? "cours" : ""}"><i>${i < cours ? "✓" : i + 1}</i><b>${t}</b><span>${i < cours ? "Terminé" : i === cours ? "En cours" : "À venir"}</span></div>`).join("")}</div></section>
  <div class="deux"><div class="pile">
    <section class="carte" id="propositions"><div class="th"><h2>${ic("maison")} Mes propositions</h2></div>${props.length ? props.map((p) => `<div class="prop"><h3>${esc(p.titre)}</h3><p class="aide">Reçue le ${esc(jour(p.envoyee_le))}</p>${p.message ? `<p>${esc(p.message)}</p>` : ""}
      <div class="logements">${(p.logements_proposes || []).map((x) => carteLogement(x, true) + `<form class="f-rep" data-l="${esc(x.id)}"><textarea name="message" aria-label="Votre message sur ce logement" placeholder="Un mot pour votre expert (facultatif)" style="min-height:58px"></textarea>
        <div class="actions"><button class="btn petit" value="interesse">Intéressé</button><button class="btn petit sec" value="question">Une question</button><button class="btn petit sec" value="refus">Pas pour moi</button></div></form></div>`).join("")}</div></div>`).join("") : '<p class="vide">Votre expert vous enverra ici une sélection de logements choisis pour vous.</p>'}</section>
    <section class="carte" id="echanges"><div class="th"><h2>${ic("message")} Mes échanges</h2></div><div class="fil">${ech.length ? ech.map((m) => `<div class="msg ${m.auteur_id === moi.id ? "moi" : ""}">${esc(m.contenu)}<small>${m.auteur_id === moi.id ? "Vous" : "Votre expert"} · ${esc(heure(m.created_at))}</small></div>`).join("") : '<p class="vide">Aucun message pour le moment.</p>'}</div>
      <form id="f-msg" class="ligne"><input name="contenu" aria-label="Votre message" placeholder="Écrire à votre expert" required style="flex:1"><button class="btn petit">Envoyer</button></form></section>
  </div><div class="pile">
    <section class="carte"><div class="th"><h2>${ic("user")} Mon expert</h2></div><div class="expert"><span class="av champ">${esc(init(expert || {}))}</span><span><b style="color:var(--prof)">${esc(expert ? nomDe(expert) : "Votre expert")}</b><br><span class="aide">Expert immobilier · 2G CONSULTING</span>${expert?.email ? `<br><a href="mailto:${esc(expert.email)}">${esc(expert.email)}</a>` : ""}</span></div>
      <p class="aide" style="margin:14px 0 4px">Un point avec votre expert ? Réservez en ligne, par téléphone ou en visio.</p>${creneau(lienReservation(expert?.calendly_url, moi))}
      <a class="btn sec petit" href="#/accueil#echanges" style="margin-top:14px;width:100%">${ic("message")} Échanger avec mon expert</a></section>
    <section class="carte" id="rdv"><div class="th"><h2>${ic("agenda")} Mes rendez-vous</h2></div><ul class="liste">${avenir.length ? avenir.map((r) => `<li><span class="q">${dateBloc(r.debut)}<span><b>${esc(MODES[r.mode] || "Rendez-vous")}</b><span>${esc(hm(r.debut))} · <a href="${esc(lienAgenda(r, "Rendez-vous avec mon expert PEGGASE"))}" target="_blank" rel="noopener">Ajouter à mon agenda</a></span></span></span></li>`).join("") : '<li class="vide">Aucun rendez-vous prévu.</li>'}</ul>
      <div style="margin-top:12px">${creneau(lienReservation(expert?.calendly_url, moi))}</div></section>
    <section class="carte" id="documents"><div class="th"><h2>${ic("doc")} Mes documents</h2></div><ul class="liste">${docs.length ? docs.map((x) => `<li><span class="q"><span><b>${esc(x.nom)}</b><span>${esc(jour(x.created_at))}</span></span></span><button class="lien" data-dl="${esc(x.chemin_stockage)}">Ouvrir</button></li>`).join("") : '<li class="vide">Aucun document partagé.</li>'}</ul></section>
  </div></div>`);
  $app.querySelectorAll(".f-rep").forEach((f) => f.addEventListener("submit", async (ev) => { ev.preventDefault();
    try { await q(sb.rpc("repondre_logement", { p_logement: f.dataset.l, p_reponse: ev.submitter?.value, p_message: f.message.value.trim() || null })); toast("Réponse transmise à votre expert."); vueClient(); } catch (e) { erreur(e); } }));
  $("f-msg").addEventListener("submit", async (ev) => { ev.preventDefault(); try { await q(sb.from("echanges").insert({ dossier_id: d.id, auteur_id: moi.id, contenu: ev.target.contenu.value.trim() })); vueClient("echanges"); } catch (e) { erreur(e); } });
  $app.querySelectorAll("[data-dl]").forEach((b) => b.onclick = () => ouvrirDoc(b.dataset.dl));
  if (ancre) { const el = $(ancre); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }
}

sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") { moi = null; ecranEmail(); } });
demarrer();
}
