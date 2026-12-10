-- Correctifs du 10/12/2026 (appliqués en base)
-- 1. Second code obligatoire pour l'équipe (aal2)
create or replace function public.aal2() returns boolean language sql stable as $$ select coalesce(auth.jwt()->>'aal','') = 'aal2' $$;
create or replace function public.est_equipe() returns boolean language sql stable security definer set search_path = public as $$ select public.aal2() and coalesce((select role in ('expert','direction') from public.profils where id = auth.uid()), false) $$;
-- (est_direction, voit_dossier, gere_dossier réécrites avec aal2 : voir l'historique de la session)
-- 2. Création de dossier refusée : la lecture d'un dossier ne passe plus par une sous-requête sur la même table
drop policy if exists dossiers_lire on public.dossiers;
create policy dossiers_lire on public.dossiers for select to authenticated using (client_id = auth.uid() or (expert_id = auth.uid() and public.est_equipe()) or public.est_direction());
drop policy if exists dossiers_modifier on public.dossiers;
create policy dossiers_modifier on public.dossiers for update to authenticated using ((expert_id = auth.uid() and public.est_equipe()) or public.est_direction()) with check ((expert_id = auth.uid() and public.est_equipe()) or public.est_direction());
