// PEGGASE · création des comptes (clients par l'équipe, experts par la direction) · v1 10/12/2026
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const ORIGINES = ["https://crm.peggase.com", "https://sghouzali-byte.github.io", "http://localhost:8080"];
const URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

function cors(req: Request) {
  const o = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGINES.includes(o) ? o : ORIGINES[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
const rep = (req: Request, s: number, b: unknown) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors(req), "Content-Type": "application/json" } });

function claims(jwt: string): Record<string, unknown> {
  try { return JSON.parse(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); } catch { return {}; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return rep(req, 405, { erreur: "Méthode refusée" });

  const jeton = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const admin = createClient(URL, SERVICE, { auth: { persistSession: false } });

  // Qui appelle ?
  let roleAppelant = "";
  const c = claims(jeton);
  if (c.role === "service_role") {
    roleAppelant = "direction"; // amorçage par l'administrateur technique uniquement
  } else {
    const { data: u, error } = await admin.auth.getUser(jeton);
    if (error || !u?.user) return rep(req, 401, { erreur: "Connexion requise" });
    if (c.aal !== "aal2") return rep(req, 403, { erreur: "Code de confirmation requis" });
    const { data: p } = await admin.from("profils").select("role").eq("id", u.user.id).single();
    roleAppelant = p?.role ?? "";
  }
  if (!["expert", "direction"].includes(roleAppelant)) return rep(req, 403, { erreur: "Accès réservé à l'équipe" });

  let corps: { email?: string; prenom?: string; nom?: string; telephone?: string; role?: string; action?: string };
  try { corps = await req.json(); } catch { return rep(req, 400, { erreur: "Requête invalide" }); }

  // Lien de connexion de secours : réservé à l'administrateur technique (clé de service), jamais au navigateur.
  if (corps.action === "lien") {
    if (c.role !== "service_role") return rep(req, 403, { erreur: "Réservé à l'administration technique" });
    const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email: String(corps.email ?? "").trim().toLowerCase(), options: { redirectTo: "https://crm.peggase.com" } });
    if (error) return rep(req, 400, { erreur: error.message });
    return rep(req, 200, { code: data.properties?.email_otp });
  }
  const email = String(corps.email ?? "").trim().toLowerCase();
  const role = corps.role ?? "client";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return rep(req, 400, { erreur: "Adresse e-mail invalide" });
  if (!["client", "expert", "direction"].includes(role)) return rep(req, 400, { erreur: "Rôle invalide" });
  if (role !== "client" && roleAppelant !== "direction") return rep(req, 403, { erreur: "Seule la direction crée un compte de l'équipe" });

  // Compte existant ?
  const { data: existant } = await admin.from("profils").select("id, role").eq("email", email).maybeSingle();
  let id = existant?.id as string | undefined;
  if (!id) {
    const { data, error } = await admin.auth.admin.createUser({ email, email_confirm: true });
    if (error || !data.user) return rep(req, 400, { erreur: "Création impossible : " + (error?.message ?? "inconnue") });
    id = data.user.id;
  }
  const maj: Record<string, unknown> = {};
  if (corps.prenom) maj.prenom = String(corps.prenom).slice(0, 80);
  if (corps.nom) maj.nom = String(corps.nom).slice(0, 80).toUpperCase();
  if (corps.telephone) maj.telephone = String(corps.telephone).slice(0, 30);
  if (!existant || roleAppelant === "direction") maj.role = existant && role === "client" ? existant.role : role;
  if (Object.keys(maj).length) {
    const { error } = await admin.from("profils").update(maj).eq("id", id);
    if (error) return rep(req, 400, { erreur: "Profil non mis à jour : " + error.message });
  }
  return rep(req, 200, { id, email, existant: !!existant });
});
