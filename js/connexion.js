// Page de connexion PEGGASE : lien e-mail pour les clients, mot de passe + second facteur pour l'équipe.
(function () {
  "use strict";
  var C = window.PEGGASE_CONFIG, $ = function (id) { return document.getElementById(id); };
  var msg = $("msg"), facteur = null;
  function dire(t, ok) { msg.textContent = t; msg.className = "msg " + (ok ? "ok" : "err"); }
  function occupe(form, oui) { form.querySelectorAll("button.btn").forEach(function (b) { b.disabled = oui; }); }
  function onglet(cli) {
    $("t-cli").setAttribute("aria-selected", cli); $("t-eq").setAttribute("aria-selected", !cli);
    $("p-cli").hidden = !cli; $("p-eq").hidden = cli; msg.className = "msg";
  }
  $("t-cli").onclick = function () { onglet(true); };
  $("t-eq").onclick = function () { onglet(false); };

  if (!window.PEGGASE_API) { dire("Connexion indisponible pour le moment. Réessayez dans un instant."); return; }
  var api = window.PEGGASE_API;

  // Redirection selon le rôle réel lu en base (jamais d'après la page).
  function aiguiller() {
    return api.monProfil().then(function (p) {
      if (!p || !p.actif) { dire("Votre accès n'est pas actif. Écrivez-nous à contact@2gconsulting.fr."); return api.deconnexion(); }
      if (p.role === "client") { location.href = C.espaceClient; return; }
      return api.niveauSecurite().then(function (n) {
        if (n.currentLevel === "aal2") location.href = C.crm; else etapeCode();
      });
    });
  }

  // Client : lien par e-mail (inscriptions fermées : aucun compte créé ici).
  $("p-cli").addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.currentTarget, em = $("em-cli").value.trim();
    if (!/^\S+@\S+\.\S+$/.test(em)) { dire("Indiquez une adresse e-mail valide."); return; }
    occupe(f, true);
    api.lienClient(em).then(function () {
      dire("Si cette adresse correspond à un espace PEGGASE, un lien de connexion vient d'être envoyé. Pensez à vérifier vos courriers indésirables.", true);
    }).catch(function () {
      // Même message dans tous les cas : on ne révèle pas si l'adresse existe.
      dire("Si cette adresse correspond à un espace PEGGASE, un lien de connexion vient d'être envoyé.", true);
    }).finally(function () { occupe(f, false); });
  });

  // Équipe : mot de passe puis code.
  function etapeCode() {
    $("etape-mdp").hidden = true; $("etape-code").hidden = false;
    return api.facteurs().then(function (fs) {
      var v = (fs.totp || []).filter(function (x) { return x.status === "verified"; })[0];
      if (v) { facteur = v.id; $("enrol").hidden = true; $("code").focus(); return; }
      return api.enrolerTotp().then(function (n) { facteur = n.id; $("qr").src = n.totp.qr_code; $("enrol").hidden = false; $("code").focus(); });
    });
  }
  $("p-eq").addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.currentTarget; occupe(f, true); msg.className = "msg";
    var p = $("etape-code").hidden
      ? api.connexionEquipe($("em-eq").value.trim(), $("mdp").value).then(aiguiller)
      : (/^\d{6}$/.test($("code").value) ? api.verifierCode(facteur, $("code").value).then(aiguiller) : Promise.reject(new Error("code")));
    p.catch(function (x) {
      dire(x && x.message === "code" ? "Le code doit comporter 6 chiffres." : "Identifiants ou code incorrects.");
    }).finally(function () { occupe(f, false); });
  });
  // Mot de passe oublié ou première connexion : lien de réinitialisation par e-mail.
  $("oubli").onclick = function () {
    var em = $("em-eq").value.trim();
    if (!/^\S+@\S+\.\S+$/.test(em)) { dire("Indiquez d'abord votre adresse e-mail professionnelle."); return; }
    api.client.auth.resetPasswordForEmail(em, { redirectTo: C.urlRetour }).finally(function () {
      dire("Si cette adresse correspond à un compte de l'équipe, un lien pour choisir votre mot de passe vient d'être envoyé.", true);
    });
  };
  function etapeNouveau() {
    onglet(false); $("etape-mdp").hidden = true; $("etape-code").hidden = true; $("etape-nouveau").hidden = false; $("mdp2").focus();
  }
  $("enreg").onclick = function () {
    var a = $("mdp2").value, b = $("mdp3").value;
    if (a.length < 12) { dire("Le mot de passe doit comporter au moins 12 caractères."); return; }
    if (a !== b) { dire("Les deux mots de passe ne sont pas identiques."); return; }
    api.client.auth.updateUser({ password: a }).then(function (r) {
      if (r.error) throw r.error;
      $("etape-nouveau").hidden = true; dire("Mot de passe enregistré.", true); return aiguiller();
    }).catch(function () { dire("Le lien a expiré. Demandez-en un nouveau."); });
  };
  var recuperation = /type=recovery/.test(location.hash + location.search);
  api.client.auth.onAuthStateChange(function (ev) { if (ev === "PASSWORD_RECOVERY") { recuperation = true; etapeNouveau(); } });
  $("retour").onclick = function () { api.deconnexion(); $("etape-code").hidden = true; $("etape-mdp").hidden = false; msg.className = "msg"; };

  // Retour depuis le lien e-mail : la session est lue dans l'adresse, puis on aiguille.
  api.client.auth.getSession().then(function (r) { if (!r.data.session) return; if (recuperation) etapeNouveau(); else aiguiller(); });
})();
