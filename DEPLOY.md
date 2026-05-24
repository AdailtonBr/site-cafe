# Deploy gratuito do site-cafe

Stack: **Vercel** (frontend) + **Supabase** (banco + auth, já configurado).

---

## 1. Antes de tudo: rodar o SQL no Supabase

1. Abra https://supabase.com/dashboard → seu projeto → **SQL Editor**
2. Clique em **New query**, cole todo o conteúdo de `supabase/schema.sql` e rode (Ctrl+Enter)
3. Vá em **Table Editor** e confira que a tabela `coffees` tem 14 linhas

## 2. Criar o usuário admin

1. No painel do Supabase, vá em **Authentication → Users → Add user → Create new user**
2. Email: o que preferir (ex: `admin@cafedelivery.com`)
3. Senha: o que preferir (mínimo 6 caracteres). Marque **Auto Confirm User**
4. Esse será o login da rota `/admin/login`

## 3. Subir o código no GitHub

```bash
git init
git add .
git commit -m "site-cafe inicial"
gh repo create site-cafe --public --source=. --push
```

Se não tiver `gh`, crie o repo no site do GitHub e rode `git remote add origin <url>` + `git push -u origin main`.

> Confira que `.env.local` está no `.gitignore` (já está) — **nunca** comite chaves no repo.

## 4. Deploy na Vercel

1. Acesse https://vercel.com e faça login com GitHub
2. Clique em **Add New → Project** → selecione o repo `site-cafe`
3. Framework Preset: **Vite** (auto-detecta)
4. Em **Environment Variables**, adicione:
   - `VITE_SUPABASE_URL` = `https://pasrhdyhqevpwncvtbpb.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `sb_publishable_rTkAjxoi6H3uH1UTjz_nwA_QJjkEdTa`
5. Clique em **Deploy**. Em ~1 min você terá uma URL pública tipo `site-cafe.vercel.app`

## 5. Configurar SPA fallback (rotas)

Como o app usa React Router (`/checkout`, `/admin`, etc), por padrão a Vercel devolve 404 ao acessar rotas direto.

Crie um arquivo `vercel.json` na raiz do projeto:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/" }]
}
```

Já incluído neste projeto.

## 6. Configurar URL de redirect no Supabase Auth

1. No Supabase: **Authentication → URL Configuration**
2. Em **Site URL**, coloque a URL da Vercel (ex: `https://site-cafe.vercel.app`)
3. Em **Redirect URLs** adicione a mesma URL

Pronto. Cada push para `main` faz redeploy automático.

---

## Custos

- Vercel free: ilimitado para projetos pessoais
- Supabase free: 500 MB DB, 50k MAU, dorme após 1 semana sem acesso (basta abrir o painel pra acordar)
