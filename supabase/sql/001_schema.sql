-- PEGGASE CRM + Mon espace — schéma v1 (10/12/2026)
-- Projet Supabase « peggase » (eu-west-3, Paris). Données fictives uniquement avant validation de Sam.

create extension if not exists pgcrypto;

-- 1. Profils (un par compte de connexion)
create table public.profils (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'client' check (role in ('client','expert','direction')),
  prenom text, nom text, email text, telephone text,
  created_at timestamptz not null default now()
);

-- 2. Dossiers (projets d'acquisition)
create table public.dossiers (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.profils(id) on delete set null,
  expert_id uuid references public.profils(id) on delete set null,
  titre text not null,
  statut text not null default 'nouveau' check (statut in ('nouveau','qualifie','en_selection','propositions_envoyees','option','reservation','financement','acte','livraison','clos_gagne','clos_perdu')),
  raison_cloture text,
  origine jsonb not null default '{}'::jsonb,
  criteres jsonb not null default '{}'::jsonb,
  prochaine_action text,
  prochaine_action_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.propositions (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.dossiers(id) on delete cascade,
  titre text not null,
  message text,
  statut text not null default 'brouillon' check (statut in ('brouillon','envoyee','vue')),
  envoyee_le timestamptz,
  created_at timestamptz not null default now()
);

create table public.logements_proposes (
  id uuid primary key default gen_random_uuid(),
  proposition_id uuid not null references public.propositions(id) on delete cascade,
  residence text not null, lot text, typologie text, surface numeric, etage text, prix numeric,
  commentaire_expert text,
  reponse_client text check (reponse_client in ('interesse','question','refus')),
  message_client text,
  reponse_le timestamptz
);

create table public.echanges (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.dossiers(id) on delete cascade,
  auteur_id uuid references public.profils(id) on delete set null,
  contenu text not null,
  created_at timestamptz not null default now()
);

create table public.notes_internes (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.dossiers(id) on delete cascade,
  auteur_id uuid references public.profils(id) on delete set null,
  contenu text not null,
  created_at timestamptz not null default now()
);

create table public.rendez_vous (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.dossiers(id) on delete cascade,
  debut timestamptz not null, fin timestamptz,
  mode text check (mode in ('telephone','visio','bureau')),
  statut text not null default 'prevu' check (statut in ('prevu','fait','annule')),
  created_at timestamptz not null default now()
);

create table public.taches (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.dossiers(id) on delete cascade,
  responsable_id uuid references public.profils(id) on delete set null,
  titre text not null, echeance date,
  faite boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.dossiers(id) on delete cascade,
  nom text not null,
  chemin_stockage text not null unique,
  visibilite text not null default 'interne' check (visibilite in ('client','interne')),
  depose_par uuid references public.profils(id) on delete set null,
  created_at timestamptz not null default now()
);

create index on public.dossiers(client_id); create index on public.dossiers(expert_id);
create index on public.propositions(dossier_id); create index on public.logements_proposes(proposition_id);
create index on public.echanges(dossier_id); create index on public.notes_internes(dossier_id);
create index on public.rendez_vous(dossier_id); create index on public.taches(dossier_id);
create index on public.documents(dossier_id);
