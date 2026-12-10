-- 005 · Agenda et Calendly (10/12/2026)
-- Chaque membre de l'équipe peut avoir son lien de réservation Calendly et l'adresse de son agenda.
alter table public.profils
  add column if not exists calendly_url text check (calendly_url is null or calendly_url ~ '^https://calendly\.com/[A-Za-z0-9_\-/]+$'),
  add column if not exists agenda_email text check (agenda_email is null or agenda_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$');

-- Le client voit le lien de réservation de son expert (sinon celui de 2G CONSULTING).
drop function if exists public.mon_expert(uuid);
create function public.mon_expert(d uuid)
returns table(prenom text, nom text, email text, calendly_url text)
language sql stable security definer set search_path = public as $$
  select p.prenom, p.nom, p.email,
         coalesce(p.calendly_url, 'https://calendly.com/samghouzali/echange-decouverte')
  from public.dossiers x join public.profils p on p.id = x.expert_id
  where x.id = d and x.client_id = auth.uid()
$$;
revoke all on function public.mon_expert(uuid) from public, anon;
grant execute on function public.mon_expert(uuid) to authenticated;

update public.profils
   set calendly_url = 'https://calendly.com/samghouzali/echange-decouverte',
       agenda_email = 'sghouzali@2gconsulting.fr'
 where email = 'sghouzali@2gconsulting.fr';
