-- ============================================================
-- Migration 001: Bloquear nomes duplicados em coffees
-- Rodar no SQL Editor do Supabase (uma única vez)
-- ============================================================

-- Antes de criar o índice, é preciso garantir que não há duplicatas existentes.
-- Esta query lista qualquer duplicação atual (idealmente devolve 0 linhas):
--
--   select lower(nome) as nome_lower, count(*) from public.coffees
--   group by lower(nome) having count(*) > 1;
--
-- Se aparecer alguma duplicata, apague manualmente as repetidas antes de seguir.

create unique index if not exists coffees_nome_unique_ci
  on public.coffees (lower(nome));
