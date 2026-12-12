// Configuration publique du projet Supabase PEGGASE (Paris, eu-west-3).
// La clé « publishable » est faite pour être visible dans le navigateur : sans connexion, elle ne donne accès à rien.
// Ne jamais mettre ici une clé secrète.
window.PEGGASE_CONFIG = Object.freeze({
  version: "2026-12-10-1",
  supabaseUrl: "https://htmvebpszlexhbsqcdjd.supabase.co",
  supabaseKey: "sb_publishable_jE3OLXhuEv2CCRWvAckm9w_OK5NBPPP",
  urlRetour: location.origin + "/connexion.html",   // doit figurer dans la liste autorisée de Supabase Auth
  espaceClient: "app.html",
  crm: "app.html"
});
