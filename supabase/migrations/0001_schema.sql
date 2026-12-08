-- Socle V1 Capcom DB : schéma Postgres isolé `capcom`, tables, triggers, RLS et bucket public `capcom-visuels`.

create schema if not exists capcom;

grant usage on schema capcom to anon, authenticated, service_role;
alter default privileges in schema capcom grant all on tables to service_role;
alter default privileges in schema capcom grant all on routines to service_role;
alter default privileges in schema capcom grant all on sequences to service_role;

-- Plateformes Capcom
create type capcom.categorie_objet as enum (
  'arcade',
  'nes-snes',
  'playstation',
  'nintendo',
  'sega',
  'xbox-pc'
);

-- Franchises / séries Capcom
create type capcom.ere_capcom as enum (
  'street-fighter',
  'mega-man',
  'resident-evil',
  'monster-hunter',
  'devil-may-cry',
  'ace-attorney',
  'ghosts-n-goblins',
  'vs-fighting',
  'autre'
);

-- Régions / marchés
create type capcom.marche as enum ('JAP', 'US', 'EU');

-- Rôles applicatifs
create type capcom.role_compte as enum ('proprietaire', 'collectionneur');

-- Profils utilisateurs
create table capcom.profils (
  user_id uuid primary key references auth.users (id) on delete cascade,
  pseudo text not null,
  role capcom.role_compte not null default 'collectionneur',
  cree_le timestamptz not null default now()
);

-- Vérifie si la session courante est propriétaire du catalogue Capcom DB.
create or replace function capcom.est_proprietaire()
returns boolean
language sql
stable
security definer
set search_path = capcom
as $$
  select exists (
    select 1
    from capcom.profils
    where user_id = auth.uid()
      and role = 'proprietaire'
  );
$$;

grant execute on function capcom.est_proprietaire() to anon, authenticated, service_role;

-- Catalogue des jeux Capcom
create table capcom.objets (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (
    slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 140
  ),
  categorie capcom.categorie_objet not null,
  ere capcom.ere_capcom not null,
  marche capcom.marche not null,
  titre text not null,
  titre_original text,
  editeur text,
  edition text,
  numero integer check (numero is null or numero > 0),
  annee integer check (annee is null or annee between 1984 and 2100),
  date_sortie date,
  reference text,
  details text,
  lien_officiel text check (
    lien_officiel is null or lien_officiel ~* '^https?://.+'
  ),
  image_path text check (
    image_path is null or image_path ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  ),
  image_url text check (
    image_url is null or image_url ~* '^https?://.+'
  ),
  cree_le timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_objets_categorie on capcom.objets (categorie);
create index idx_objets_ere on capcom.objets (ere);
create index idx_objets_annee on capcom.objets (annee);

-- Possessions privées (« Je l'ai »)
create table capcom.possessions (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  objet_id uuid not null references capcom.objets (id) on delete cascade,
  cree_le timestamptz not null default now(),
  primary key (user_id, objet_id)
);

-- Liste de souhaits privée
create table capcom.souhaits (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  objet_id uuid not null references capcom.objets (id) on delete cascade,
  cree_le timestamptz not null default now(),
  primary key (user_id, objet_id)
);

-- Exclusion mutuelle possessions <-> souhaits
create or replace function capcom.retirer_souhait_si_possede()
returns trigger
language plpgsql
security definer
set search_path = capcom
as $$
begin
  delete from capcom.souhaits
  where user_id = new.user_id
    and objet_id = new.objet_id;
  return new;
end;
$$;

create trigger trg_possessions_retire_souhait
after insert on capcom.possessions
for each row execute function capcom.retirer_souhait_si_possede();

create or replace function capcom.retirer_possession_si_souhaite()
returns trigger
language plpgsql
security definer
set search_path = capcom
as $$
begin
  delete from capcom.possessions
  where user_id = new.user_id
    and objet_id = new.objet_id;
  return new;
end;
$$;

create trigger trg_souhaits_retire_possession
after insert on capcom.souhaits
for each row execute function capcom.retirer_possession_si_souhaite();

-- Droits SQL explicites
grant select on capcom.objets to anon, authenticated;
grant insert, update, delete on capcom.objets to authenticated;
grant select on capcom.profils to authenticated;
grant select, insert, delete on capcom.possessions to authenticated;
grant select, insert, delete on capcom.souhaits to authenticated;
grant all on all tables in schema capcom to service_role;

-- Row Level Security (RLS)
alter table capcom.profils enable row level security;
alter table capcom.objets enable row level security;
alter table capcom.possessions enable row level security;
alter table capcom.souhaits enable row level security;

create policy capcom_profils_select_propre
  on capcom.profils for select to authenticated
  using (user_id = auth.uid());

create policy capcom_objets_lecture_publique
  on capcom.objets for select to anon, authenticated
  using (true);

create policy capcom_objets_insert_proprietaire
  on capcom.objets for insert to authenticated
  with check (capcom.est_proprietaire());

create policy capcom_objets_update_proprietaire
  on capcom.objets for update to authenticated
  using (capcom.est_proprietaire())
  with check (capcom.est_proprietaire());

create policy capcom_objets_delete_proprietaire
  on capcom.objets for delete to authenticated
  using (capcom.est_proprietaire());

create policy capcom_possessions_select_propre
  on capcom.possessions for select to authenticated
  using (user_id = auth.uid());

create policy capcom_possessions_insert_propre
  on capcom.possessions for insert to authenticated
  with check (user_id = auth.uid());

create policy capcom_possessions_delete_propre
  on capcom.possessions for delete to authenticated
  using (user_id = auth.uid());

create policy capcom_souhaits_select_propre
  on capcom.souhaits for select to authenticated
  using (user_id = auth.uid());

create policy capcom_souhaits_insert_propre
  on capcom.souhaits for insert to authenticated
  with check (user_id = auth.uid());

create policy capcom_souhaits_delete_propre
  on capcom.souhaits for delete to authenticated
  using (user_id = auth.uid());

-- Bucket public de stockage des jaquettes Capcom DB
insert into storage.buckets (id, name, public)
values ('capcom-visuels', 'capcom-visuels', true)
on conflict (id) do nothing;

create policy capcom_visuels_lecture_publique
  on storage.objects for select to public
  using (bucket_id = 'capcom-visuels');

create policy capcom_visuels_ecriture_proprietaire
  on storage.objects for insert to authenticated
  with check (bucket_id = 'capcom-visuels' and capcom.est_proprietaire());

create policy capcom_visuels_maj_proprietaire
  on storage.objects for update to authenticated
  using (bucket_id = 'capcom-visuels' and capcom.est_proprietaire())
  with check (bucket_id = 'capcom-visuels' and capcom.est_proprietaire());

create policy capcom_visuels_suppression_proprietaire
  on storage.objects for delete to authenticated
  using (bucket_id = 'capcom-visuels' and capcom.est_proprietaire());
