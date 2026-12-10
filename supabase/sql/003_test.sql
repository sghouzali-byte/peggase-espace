begin;
create temp table res(compte text, test text, valeur text);
grant all on res to authenticated, anon;

insert into auth.users (id, instance_id, aud, role, email, created_at, updated_at) values
 ('11111111-1111-1111-1111-111111111111','00000000-0000-0000-0000-000000000000','authenticated','authenticated','client.a@test.peggase.invalid',now(),now()),
 ('22222222-2222-2222-2222-222222222222','00000000-0000-0000-0000-000000000000','authenticated','authenticated','client.b@test.peggase.invalid',now(),now()),
 ('33333333-3333-3333-3333-333333333333','00000000-0000-0000-0000-000000000000','authenticated','authenticated','expert@test.peggase.invalid',now(),now());
update public.profils set role='expert' where id='33333333-3333-3333-3333-333333333333';

insert into public.dossiers (id, client_id, expert_id, titre) values
 ('aaaaaaaa-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','33333333-3333-3333-3333-333333333333','Dossier fictif A'),
 ('bbbbbbbb-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222',null,'Dossier fictif B');
insert into public.propositions (id, dossier_id, titre, statut) values
 ('cccccccc-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001','Proposition envoyee','envoyee'),
 ('cccccccc-0000-0000-0000-000000000002','aaaaaaaa-0000-0000-0000-000000000001','Proposition brouillon','brouillon');
insert into public.logements_proposes (id, proposition_id, residence, lot) values
 ('dddddddd-0000-0000-0000-000000000001','cccccccc-0000-0000-0000-000000000001','Residence fictive','A12');
insert into public.notes_internes (dossier_id, contenu) values ('aaaaaaaa-0000-0000-0000-000000000001','note interne');
insert into public.documents (dossier_id, nom, chemin_stockage, visibilite) values
 ('aaaaaaaa-0000-0000-0000-000000000001','Plan','aaaaaaaa-0000-0000-0000-000000000001/plan.pdf','client'),
 ('aaaaaaaa-0000-0000-0000-000000000001','Interne','aaaaaaaa-0000-0000-0000-000000000001/interne.pdf','interne');

-- Client A
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}',true);
insert into res select 'client A','dossiers visibles (attendu 1)', count(*)::text from public.dossiers;
insert into res select 'client A','propositions visibles (attendu 1)', count(*)::text from public.propositions;
insert into res select 'client A','notes internes (attendu 0)', count(*)::text from public.notes_internes;
insert into res select 'client A','documents (attendu 1)', count(*)::text from public.documents;
insert into res select 'client A','profils visibles (attendu 1)', count(*)::text from public.profils;
select public.repondre_logement('dddddddd-0000-0000-0000-000000000001','interesse','Je veux visiter');
insert into res select 'client A','tache creee par sa reponse (lecture 0, client ne voit pas les taches)', count(*)::text from public.taches;
do $$ begin update public.profils set role='direction' where id=auth.uid(); insert into res values ('client A','se passer direction','ACCEPTE (FAILLE)'); exception when others then insert into res values ('client A','se passer direction','refuse'); end $$;
do $$ begin insert into public.dossiers (titre, expert_id) values ('pirate', auth.uid()); insert into res values ('client A','creer un dossier','ACCEPTE (FAILLE)'); exception when others then insert into res values ('client A','creer un dossier','refuse'); end $$;
with u as (update public.dossiers set titre='x' where id='aaaaaaaa-0000-0000-0000-000000000001' returning 1) insert into res select 'client A','modifier son dossier (attendu 0)', count(*)::text from u;

-- Client B
select set_config('request.jwt.claims','{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}',true);
insert into res select 'client B','dossiers visibles (attendu 1)', count(*)::text from public.dossiers;
insert into res select 'client B','voit le dossier A (attendu 0)', count(*)::text from public.dossiers where id='aaaaaaaa-0000-0000-0000-000000000001';
insert into res select 'client B','documents du dossier A (attendu 0)', count(*)::text from public.documents;
do $$ begin perform public.repondre_logement('dddddddd-0000-0000-0000-000000000001','refus',null); insert into res values ('client B','repondre a la place de A','ACCEPTE (FAILLE)'); exception when others then insert into res values ('client B','repondre a la place de A','refuse'); end $$;

-- Expert
select set_config('request.jwt.claims','{"sub":"33333333-3333-3333-3333-333333333333","role":"authenticated"}',true);
insert into res select 'expert','dossiers visibles (attendu 1)', count(*)::text from public.dossiers;
insert into res select 'expert','propositions dont brouillon (attendu 2)', count(*)::text from public.propositions;
insert into res select 'expert','notes internes (attendu 1)', count(*)::text from public.notes_internes;
insert into res select 'expert','documents (attendu 2)', count(*)::text from public.documents;
insert into res select 'expert','taches dont reponse client (attendu 1)', count(*)::text from public.taches;
insert into res select 'expert','reponse du client remontee', coalesce(reponse_client,'aucune') from public.logements_proposes;

-- Anonyme
select set_config('request.jwt.claims','{"role":"anon"}',true);
set local role anon;
do $$ begin perform count(*) from public.dossiers; insert into res values ('anonyme','lire les dossiers','ACCEPTE (FAILLE)'); exception when others then insert into res values ('anonyme','lire les dossiers','refuse'); end $$;
reset role;
select compte, test, valeur from res;
