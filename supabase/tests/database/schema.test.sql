-- Tests pgTAP du socle Capcom DB (schéma dédié `capcom`) : tables, seed, droits, RLS et possessions privées.
begin;
create extension if not exists pgtap with schema extensions;
select plan(31);

select has_table('capcom', 'objets', 'table capcom.objets');
select has_table('capcom', 'profils', 'table capcom.profils');
select has_table('capcom', 'possessions', 'table capcom.possessions');
select has_table('capcom', 'souhaits', 'table capcom.souhaits');
select is((select count(*)::int from capcom.objets), 665, '665 jeux Capcom au catalogue complet (1984–2026)');
select is(
  (select count(*)::int from capcom.objets where categorie = 'arcade'),
  156,
  '156 jeux Arcade'
);
select is(
  (select count(*)::int from capcom.objets where categorie = 'nes-snes'),
  64,
  '64 jeux NES / SNES'
);
select is(
  (select count(*)::int from capcom.objets where categorie = 'playstation'),
  212,
  '212 jeux PlayStation'
);
select is(
  (select count(*)::int from capcom.objets where categorie = 'nintendo'),
  125,
  '125 jeux Nintendo'
);
select is(
  (select count(*)::int from capcom.objets where categorie = 'sega'),
  38,
  '38 jeux Sega'
);
select is(
  (select count(*)::int from capcom.objets where categorie = 'xbox-pc'),
  70,
  '70 jeux Xbox / PC'
);
select is(
  (select count(*)::int from capcom.objets where ere = 'street-fighter'),
  52,
  '52 jeux Street Fighter'
);
select is(
  (select count(*)::int from capcom.objets where ere = 'mega-man'),
  78,
  '78 jeux Mega Man'
);
select is(
  (select count(*)::int from capcom.objets where ere = 'resident-evil'),
  45,
  '45 jeux Resident Evil'
);
select is(
  (select public from storage.buckets where id = 'capcom-visuels'),
  true,
  'bucket public capcom-visuels créé'
);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'proprietaire@test.local'),
  ('00000000-0000-0000-0000-0000000000b2', 'autre@test.local');
insert into capcom.profils (user_id, pseudo, role) values
  ('00000000-0000-0000-0000-0000000000a1', 'Patron', 'proprietaire'),
  ('00000000-0000-0000-0000-0000000000b2', 'Ryu', 'collectionneur');

-- Le propriétaire coche un jeu et peut ajouter un jeu.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';
select lives_ok(
  $$insert into capcom.possessions (objet_id) select id from capcom.objets where slug = 'street-fighter-2-world-warrior-arcade-jap'$$,
  'le propriétaire coche un jeu'
);
select throws_ok(
  $$insert into capcom.possessions (objet_id) select id from capcom.objets where slug = 'street-fighter-2-world-warrior-arcade-jap'$$,
  '23505', null, 'un jeu ne se coche qu''une fois'
);
select lives_ok(
  $$insert into capcom.objets (slug, categorie, ere, marche, titre, editeur, annee, image_path, lien_officiel)
    values ('capcom-test-proprietaire-ps5-jap', 'playstation', 'autre', 'JAP', 'Jeu Test Capcom', 'Capcom', 2026, 'capcom-test-v1', 'https://www.capcom-games.com/')$$,
  'le propriétaire peut ajouter un jeu avec visuel et lien officiel'
);
select throws_ok(
  $$insert into capcom.objets (slug, categorie, ere, marche, titre, image_path)
    values ('visuel-invalide', 'arcade', 'street-fighter', 'JAP', 'Invalide', '../hack')$$,
  '23514', null, 'image_path rejette les chemins hors format'
);
select throws_ok(
  $$insert into capcom.objets (slug, categorie, ere, marche, titre, lien_officiel)
    values ('lien-invalide', 'arcade', 'street-fighter', 'JAP', 'Invalide', 'javascript:alert(1)')$$,
  '23514', null, 'lien_officiel exige http(s)://'
);

-- Le propriétaire ajoute le jeu en liste de souhaits : cela retire automatiquement sa possession.
select lives_ok(
  $$insert into capcom.souhaits (objet_id) select id from capcom.objets where slug = 'street-fighter-2-world-warrior-arcade-jap'$$,
  'le propriétaire ajoute un jeu en liste de souhaits'
);
select is_empty('select * from capcom.possessions', 'ajouter en liste de souhaits retire la possession');
select throws_ok(
  $$insert into capcom.souhaits (objet_id) select id from capcom.objets where slug = 'street-fighter-2-world-warrior-arcade-jap'$$,
  '23505', null, 'un jeu ne s''ajoute qu''une fois en liste de souhaits'
);
-- Re-cocher « Je l'ai » retire automatiquement de la liste de souhaits.
select lives_ok(
  $$insert into capcom.possessions (objet_id) select id from capcom.objets where slug = 'street-fighter-2-world-warrior-arcade-jap'$$,
  're-cocher un jeu fonctionne'
);
select is_empty('select * from capcom.souhaits', 'cocher un jeu le retire de la liste de souhaits');
-- Un second jeu reste en liste de souhaits pour tester l'isolation RLS.
insert into capcom.souhaits (objet_id)
  select id from capcom.objets where slug = 'capcom-test-proprietaire-ps5-jap';

-- Un autre compte ne peut ni voir les possessions/souhaits du propriétaire ni modifier le catalogue.
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000b2", "role": "authenticated"}';
select is_empty('select * from capcom.possessions', 'un autre compte ne voit pas les possessions');
select is_empty('select * from capcom.souhaits', 'un autre compte ne voit pas les souhaits');
select throws_ok(
  $$insert into capcom.objets (slug, categorie, ere, marche, titre)
    values ('objet-interdit', 'arcade', 'mega-man', 'JAP', 'Interdit')$$,
  '42501', null, 'un collectionneur ne peut pas écrire dans objets'
);

-- Un visiteur voit le catalogue public mais ne peut pas lire les possessions ni les souhaits.
set local role anon;
set local request.jwt.claims = '{"role": "anon"}';
select is((select count(*)::int from capcom.objets), 666, 'un visiteur lit le catalogue public');
select throws_ok(
  $$select * from capcom.possessions$$,
  '42501', null, 'un visiteur n''a aucun accès à capcom.possessions'
);
select throws_ok(
  $$select * from capcom.souhaits$$,
  '42501', null, 'un visiteur n''a aucun accès à capcom.souhaits'
);

select * from finish();
rollback;
