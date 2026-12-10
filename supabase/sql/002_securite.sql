-- PEGGASE — fonctions d'accès et règles RLS v1 (10/12/2026)

create or replace function public.mon_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profils where id = auth.uid()
$$;

create or replace function public.est_direction() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'direction' from public.profils where id = auth.uid()), false)
$$;

create or replace function public.voit_dossier(d uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.dossiers x where x.id = d
    and (x.client_id = auth.uid() or x.expert_id = auth.uid() or public.est_direction()))
$$;

create or replace function public.gere_dossier(d uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.dossiers x where x.id = d
    and ((x.expert_id = auth.uid() and public.mon_role() in ('expert','direction')) or public.est_direction()))
$$;

-- Tout nouveau compte est client. Seule la direction change un rôle.
create or replace function public.nouveau_profil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profils (id, email, role) values (new.id, new.email, 'client');
  return new;
end $$;
create trigger apres_inscription after insert on auth.users
  for each row execute function public.nouveau_profil();

create or replace function public.proteger_role() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and not public.est_direction()
     and auth.uid() is not null then
    raise exception 'Changement de rôle réservé à la direction';
  end if;
  return new;
end $$;
create trigger role_protege before update on public.profils
  for each row execute function public.proteger_role();

create or replace function public.maj_date() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger dossiers_maj before update on public.dossiers
  for each row execute function public.maj_date();

-- Réponse d'un client à un logement proposé (seule écriture permise au client sur une proposition)
create or replace function public.repondre_logement(p_logement uuid, p_reponse text, p_message text default null)
returns void language plpgsql security definer set search_path = public as $$
declare d uuid;
begin
  select pr.dossier_id into d from public.logements_proposes l
    join public.propositions pr on pr.id = l.proposition_id
   where l.id = p_logement and pr.statut <> 'brouillon';
  if d is null or not exists (select 1 from public.dossiers where id = d and client_id = auth.uid()) then
    raise exception 'Accès refusé';
  end if;
  if p_reponse not in ('interesse','question','refus') then raise exception 'Réponse invalide'; end if;
  update public.logements_proposes set reponse_client = p_reponse, message_client = p_message, reponse_le = now()
   where id = p_logement;
  insert into public.taches (dossier_id, responsable_id, titre, echeance)
    select d, expert_id, 'Réponse client à traiter : ' || p_reponse, current_date + 1 from public.dossiers where id = d;
end $$;

-- Activer RLS partout
alter table public.profils enable row level security;
alter table public.dossiers enable row level security;
alter table public.propositions enable row level security;
alter table public.logements_proposes enable row level security;
alter table public.echanges enable row level security;
alter table public.notes_internes enable row level security;
alter table public.rendez_vous enable row level security;
alter table public.taches enable row level security;
alter table public.documents enable row level security;

-- Aucun accès anonyme
revoke all on all tables in schema public from anon;
revoke execute on all functions in schema public from anon, public;
grant execute on function public.mon_role(), public.est_direction(), public.voit_dossier(uuid),
  public.gere_dossier(uuid), public.repondre_logement(uuid, text, text) to authenticated;

-- profils
create policy profils_lire on public.profils for select to authenticated
  using (id = auth.uid() or public.mon_role() in ('expert','direction'));
create policy profils_modifier on public.profils for update to authenticated
  using (id = auth.uid() or public.est_direction()) with check (id = auth.uid() or public.est_direction());

-- dossiers
create policy dossiers_lire on public.dossiers for select to authenticated using (public.voit_dossier(id));
create policy dossiers_creer on public.dossiers for insert to authenticated
  with check (public.mon_role() in ('expert','direction') and (expert_id = auth.uid() or public.est_direction()));
create policy dossiers_modifier on public.dossiers for update to authenticated
  using (public.gere_dossier(id)) with check (expert_id = auth.uid() or public.est_direction());
create policy dossiers_supprimer on public.dossiers for delete to authenticated using (public.est_direction());

-- propositions : le client ne voit pas les brouillons
create policy propositions_lire on public.propositions for select to authenticated
  using (public.gere_dossier(dossier_id) or (statut <> 'brouillon' and public.voit_dossier(dossier_id)));
create policy propositions_ecrire on public.propositions for all to authenticated
  using (public.gere_dossier(dossier_id)) with check (public.gere_dossier(dossier_id));

create policy logements_lire on public.logements_proposes for select to authenticated
  using (exists (select 1 from public.propositions p where p.id = proposition_id
    and (public.gere_dossier(p.dossier_id) or (p.statut <> 'brouillon' and public.voit_dossier(p.dossier_id)))));
create policy logements_ecrire on public.logements_proposes for all to authenticated
  using (exists (select 1 from public.propositions p where p.id = proposition_id and public.gere_dossier(p.dossier_id)))
  with check (exists (select 1 from public.propositions p where p.id = proposition_id and public.gere_dossier(p.dossier_id)));

-- échanges : client et expert
create policy echanges_lire on public.echanges for select to authenticated using (public.voit_dossier(dossier_id));
create policy echanges_ecrire on public.echanges for insert to authenticated
  with check (public.voit_dossier(dossier_id) and auteur_id = auth.uid());

-- notes internes et tâches : équipe seulement
create policy notes_equipe on public.notes_internes for all to authenticated
  using (public.gere_dossier(dossier_id)) with check (public.gere_dossier(dossier_id));
create policy taches_equipe on public.taches for all to authenticated
  using (public.gere_dossier(dossier_id)) with check (public.gere_dossier(dossier_id));

-- rendez-vous
create policy rdv_lire on public.rendez_vous for select to authenticated using (public.voit_dossier(dossier_id));
create policy rdv_ecrire on public.rendez_vous for all to authenticated
  using (public.gere_dossier(dossier_id)) with check (public.gere_dossier(dossier_id));

-- documents : le client ne voit que les documents marqués « client »
create policy documents_lire on public.documents for select to authenticated
  using (public.gere_dossier(dossier_id) or (visibilite = 'client' and public.voit_dossier(dossier_id)));
create policy documents_ecrire on public.documents for all to authenticated
  using (public.gere_dossier(dossier_id)) with check (public.gere_dossier(dossier_id));

-- Stockage privé : fichiers rangés sous <dossier_id>/<fichier>
insert into storage.buckets (id, name, public) values ('documents', 'documents', false)
  on conflict (id) do nothing;
create policy docs_fichiers_lire on storage.objects for select to authenticated
  using (bucket_id = 'documents' and exists (select 1 from public.documents d
    where d.chemin_stockage = name
      and (public.gere_dossier(d.dossier_id) or (d.visibilite = 'client' and public.voit_dossier(d.dossier_id)))));
create policy docs_fichiers_deposer on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and public.gere_dossier(((storage.foldername(name))[1])::uuid));
create policy docs_fichiers_supprimer on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and public.gere_dossier(((storage.foldername(name))[1])::uuid));
