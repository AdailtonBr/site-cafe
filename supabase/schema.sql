-- ============================================================
-- Schema do site-cafe
-- Rodar no Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- ============================================================

create table if not exists public.coffees (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null,
  descricao   text not null,
  preco       numeric(10, 2) not null check (preco >= 0),
  tags        text[] not null default '{}',
  imagem      text not null,
  created_at  timestamptz not null default now()
);

-- Índice único case-insensitive em "nome" — bloqueia cadastros duplicados
-- (ex: "Latte" e "latte" são considerados iguais)
create unique index if not exists coffees_nome_unique_ci on public.coffees (lower(nome));

alter table public.coffees enable row level security;

drop policy if exists "coffees_read_public" on public.coffees;
create policy "coffees_read_public"
  on public.coffees for select
  to anon, authenticated
  using (true);

drop policy if exists "coffees_write_auth" on public.coffees;
create policy "coffees_write_auth"
  on public.coffees for all
  to authenticated
  using (true)
  with check (true);

-- ============================================================
-- Storage: bucket público para imagens uploadadas pelo admin
-- ============================================================
insert into storage.buckets (id, name, public)
values ('coffee-images', 'coffee-images', true)
on conflict (id) do nothing;

drop policy if exists "coffee_images_read_public" on storage.objects;
create policy "coffee_images_read_public"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'coffee-images');

drop policy if exists "coffee_images_upload_auth" on storage.objects;
create policy "coffee_images_upload_auth"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'coffee-images');

drop policy if exists "coffee_images_delete_auth" on storage.objects;
create policy "coffee_images_delete_auth"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'coffee-images');

-- ============================================================
-- Seed inicial: 14 cafés do Figma
-- ============================================================
insert into public.coffees (nome, descricao, preco, tags, imagem) values
  ('Expresso Tradicional', 'O tradicional café feito com água quente e grãos moídos',           9.90, array['tradicional'],                         'expresso-tradicional.png'),
  ('Expresso Americano',   'Expresso diluído, menos intenso que o tradicional',                 9.90, array['tradicional'],                         'expresso-americano.png'),
  ('Expresso Cremoso',     'Café expresso tradicional com espuma cremosa',                      9.90, array['tradicional'],                         'expresso-cremoso.png'),
  ('Expresso Gelado',      'Bebida preparada com café expresso e cubos de gelo',                9.90, array['tradicional','gelado'],                'expresso-gelado.png'),
  ('Café com Leite',       'Meio a meio de expresso tradicional com leite vaporizado',          9.90, array['tradicional','com leite'],             'cafe-com-leite.png'),
  ('Latte',                'Uma dose de café expresso com o dobro de leite e espuma cremosa',   9.90, array['tradicional','com leite'],             'latte.png'),
  ('Capuccino',            'Bebida com canela feita de doses iguais de café, leite e espuma',   9.90, array['tradicional','com leite'],             'capuccino.png'),
  ('Macchiato',            'Café expresso misturado com um pouco de leite quente e espuma',     9.90, array['tradicional','com leite'],             'macchiato.png'),
  ('Mocaccino',            'Café expresso com calda de chocolate, pouco leite e espuma',        9.90, array['tradicional','com leite'],             'mocaccino.png'),
  ('Chocolate Quente',     'Bebida feita com chocolate dissolvido no leite quente e café',      9.90, array['especial','com leite'],                'chocolate-quente.png'),
  ('Cubano',               'Drink gelado feito com café expresso, rum, creme de leite e hortelã', 9.90, array['especial','alcoólico','gelado'],     'cubano.png'),
  ('Havaiano',             'Bebida adocicada preparada com café e leite de coco',               9.90, array['especial'],                            'havaiano.png'),
  ('Árabe',                'Bebida preparada com grãos de café árabe e especiarias',            9.90, array['especial'],                            'arabe.png'),
  ('Irlandês',             'Bebida à base de café, uísque irlandês, açúcar e chantilly',        9.90, array['especial','alcoólico'],                'irlandes.png')
on conflict do nothing;
