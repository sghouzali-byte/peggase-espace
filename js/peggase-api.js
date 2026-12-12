// PEGGASE — couche d'accès aux données (CRM et Mon espace).
// Toute la sécurité est dans la base (règles RLS) : ce fichier ne fait que des appels autorisés ou refusés par Supabase.
// Dépendance : supabase-js v2 (UMD, window.supabase), chargé avant ce fichier.
(function () {
  "use strict";
  var C = window.PEGGASE_CONFIG;
  var sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" }
  });

  function ok(r) { if (r.error) { var e = new Error(r.error.message || "Erreur"); e.code = r.error.code; throw e; } return r.data; }
  function moi() { return sb.auth.getUser().then(function (r) { return r.data.user; }); }

  var api = {
    client: sb,

    // ---------- Connexion ----------
    // Clients : lien de connexion par e-mail. Aucun compte n'est créé ici (inscriptions fermées).
    lienClient: function (email) {
      return sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: false, emailRedirectTo: C.urlRetour } }).then(ok);
    },
    // Équipe : mot de passe, puis second facteur obligatoire.
    connexionEquipe: function (email, mdp) { return sb.auth.signInWithPassword({ email: email, password: mdp }).then(ok); },
    niveauSecurite: function () { return sb.auth.mfa.getAuthenticatorAssuranceLevel().then(ok); },
    facteurs: function () { return sb.auth.mfa.listFactors().then(ok); },
    enrolerTotp: function () { return sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "PEGGASE " + new Date().toISOString().slice(0, 10) }).then(ok); },
    verifierCode: function (factorId, code) { return sb.auth.mfa.challengeAndVerify({ factorId: factorId, code: code }).then(ok); },
    deconnexion: function () { return sb.auth.signOut({ scope: "global" }); },
    surChangement: function (fn) { return sb.auth.onAuthStateChange(function (ev, session) { fn(ev, session); }); },

    // ---------- Profil ----------
    monProfil: function () {
      return moi().then(function (u) { if (!u) return null; return sb.from("profils").select("id, role, prenom, nom, email, actif").eq("id", u.id).single().then(ok); });
    },

    // ---------- Dossiers (le client ne reçoit que le sien, l'expert ceux qui lui sont confiés) ----------
    dossiers: function () {
      return sb.from("dossiers").select("id, reference, relation, statut, prochaine_action, prochaine_action_le, updated_at, contacts(prenom, nom, email, telephone)").order("updated_at", { ascending: false }).then(ok);
    },
    dossier: function (id) {
      return sb.from("dossiers").select("*, contacts(*), criteres_recherche(*), dossier_etapes(etape, statut, actions_faites, maj_le), dossier_acces(profil_id, niveau, revoque_le, profils!dossier_acces_profil_id_fkey(prenom, nom))").eq("id", id).single().then(ok);
    },
    etapes: function () { return sb.from("etapes").select("*").order("num").then(ok); },
    compteurs: function (dossierId) { return sb.rpc("compteurs", { p_dossier: dossierId }).then(ok); },

    // ---------- Propositions ----------
    propositions: function (dossierId) {
      return sb.from("propositions").select("id, titre, message, statut, envoyee_le, proposition_lots(id, ordre, prix_propose, frais_notaire_estimes, offre_commerciale, avantages, limites, avis_expert, pourquoi, reponse_client, reponse_message, reponse_le, vu_par_client_le, lots(id, numero, nature, typologie, surface, etage, exposition, exterieurs, prix_ttc, tva_taux, disponibilite, releve_le, residences(id, code, nom_commercial, ville, code_postal, livraison_prevue, tva_reduite)))")
        .eq("dossier_id", dossierId).order("created_at", { ascending: false }).then(ok);
    },
    marquerVu: function (propositionLotId) { return sb.rpc("marquer_vu", { p_lot: propositionLotId }).then(ok); },
    // reponse : souhaite | question | visite | ecarte
    repondre: function (propositionLotId, reponse, message) { return sb.rpc("repondre_lot", { p_lot: propositionLotId, p_reponse: reponse, p_message: message || null }).then(ok); },
    optionsReservations: function (dossierId) { return sb.from("options_reservations").select("id, lot_id, type, statut, debut, fin, created_at").eq("dossier_id", dossierId).then(ok); },

    // ---------- Favoris et comparatif ----------
    favoris: function (dossierId) { return sb.from("favoris").select("id, lot_id, residence_id, created_at").eq("dossier_id", dossierId).then(ok); },
    ajouterFavori: function (dossierId, cible) {
      return moi().then(function (u) { return sb.from("favoris").insert({ dossier_id: dossierId, auteur_id: u.id, lot_id: cible.lot_id || null, residence_id: cible.residence_id || null }).then(ok); });
    },
    retirerFavori: function (favoriId) { return sb.from("favoris").delete().eq("id", favoriId).then(ok); },
    enregistrerComparatif: function (dossierId, lotIds) {
      return moi().then(function (u) { return sb.from("comparatifs").insert({ dossier_id: dossierId, auteur_id: u.id, lot_ids: lotIds }).then(ok); });
    },

    // ---------- Échanges ----------
    conversations: function (dossierId) {
      return sb.from("conversations").select("id, sujet, proposition_lot_id, created_at, messages(id, auteur_id, contenu, created_at, lu_par_client_le, lu_par_equipe_le)").eq("dossier_id", dossierId).order("created_at").then(ok);
    },
    nouvelleConversation: function (dossierId, sujet, propositionLotId) {
      return moi().then(function (u) { return sb.from("conversations").insert({ dossier_id: dossierId, sujet: sujet, proposition_lot_id: propositionLotId || null, cree_par: u.id }).select("id").single().then(ok); });
    },
    ecrire: function (conversationId, texte) {
      return moi().then(function (u) { return sb.from("messages").insert({ conversation_id: conversationId, auteur_id: u.id, contenu: texte }).then(ok); });
    },
    marquerLus: function (conversationId) { return sb.rpc("marquer_lus", { p_conversation: conversationId }).then(ok); },

    // ---------- Documents du dossier (stockage privé, liens temporaires) ----------
    documents: function (dossierId) { return sb.from("documents_dossier").select("id, nom, mime, taille_octets, visibilite, created_at, chemin_stockage").eq("dossier_id", dossierId).order("created_at", { ascending: false }).then(ok); },
    lienDocument: function (chemin) { return sb.storage.from("documents").createSignedUrl(chemin, 300).then(ok); },
    deposer: function (dossierId, fichier, visibilite) {
      var chemin = dossierId + "/" + Date.now() + "-" + fichier.name.replace(/[^\w.\-]+/g, "_");
      return sb.storage.from("documents").upload(chemin, fichier, { upsert: false }).then(ok).then(function () {
        return moi().then(function (u) {
          return sb.from("documents_dossier").insert({ dossier_id: dossierId, nom: fichier.name, chemin_stockage: chemin, mime: fichier.type, taille_octets: fichier.size, visibilite: visibilite || "client", depose_par: u.id }).then(ok);
        });
      });
    },
    plansLot: function (lotId) { return sb.from("documents_officiels").select("id, type, titre, chemin_stockage, version, provenance, recupere_le").eq("lot_id", lotId).then(ok); },
    lienPlan: function (chemin) { return sb.storage.from("referentiel").createSignedUrl(chemin, 300).then(ok); },

    // ---------- Rendez-vous ----------
    rendezVous: function (dossierId) { return sb.from("rendez_vous").select("id, debut, fin, mode, statut, objet, source").eq("dossier_id", dossierId).order("debut", { nullsFirst: false }).then(ok); },
    demanderRdv: function (dossierId, mode, objet, souhait) { return sb.rpc("demander_rdv", { p_dossier: dossierId, p_mode: mode, p_objet: objet, p_souhait: souhait || null }).then(ok); },

    // ---------- Notifications (temps réel) ----------
    notifications: function () { return sb.from("notifications").select("id, dossier_id, type, titre, cible, lu_le, created_at").order("created_at", { ascending: false }).limit(50).then(ok); },
    marquerNotifLue: function (id) { return sb.from("notifications").update({ lu_le: new Date().toISOString() }).eq("id", id).then(ok); },
    ecouterNotifications: function (fn) {
      return moi().then(function (u) {
        return sb.channel("notif-" + u.id).on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: "destinataire_id=eq." + u.id }, function (p) { fn(p.new); }).subscribe();
      });
    },

    // ---------- Équipe uniquement (refusé par la base pour un client) ----------
    notes: function (dossierId) { return sb.from("notes_internes").select("id, contenu, auteur_id, created_at").eq("dossier_id", dossierId).order("created_at").then(ok); },
    ajouterNote: function (dossierId, texte) { return moi().then(function (u) { return sb.from("notes_internes").insert({ dossier_id: dossierId, auteur_id: u.id, contenu: texte }).then(ok); }); },
    taches: function () { return sb.from("taches").select("id, dossier_id, titre, echeance, faite, origine").eq("faite", false).order("echeance").then(ok); },
    creerProposition: function (dossierId, titre, message, lots) {
      return moi().then(function (u) {
        return sb.from("propositions").insert({ dossier_id: dossierId, titre: titre, message: message, cree_par: u.id }).select("id").single().then(ok).then(function (p) {
          var lignes = lots.map(function (l, i) { return Object.assign({ proposition_id: p.id, ordre: i + 1 }, l); });
          return sb.from("proposition_lots").insert(lignes).then(ok).then(function () { return p; });
        });
      });
    },
    envoyerProposition: function (propositionId) { return sb.from("propositions").update({ statut: "envoyee" }).eq("id", propositionId).then(ok); },
    // Uniquement avec la confirmation écrite du promoteur (refusé sinon par la base).
    poserOption: function (o) { return moi().then(function (u) { return sb.from("options_reservations").insert(Object.assign({ saisi_par: u.id }, o)).then(ok); }); },
    majEtape: function (dossierId, etape, statut, actionsFaites) {
      var maj = { statut: statut }; if (actionsFaites) maj.actions_faites = actionsFaites;
      return sb.from("dossier_etapes").update(maj).eq("dossier_id", dossierId).eq("etape", etape).then(ok);
    },
    confirmerRdv: function (id, debut, statut) { return sb.from("rendez_vous").update({ debut: debut, statut: statut || "confirme" }).eq("id", id).then(ok); }
  };
  window.PEGGASE_API = api;
})();
