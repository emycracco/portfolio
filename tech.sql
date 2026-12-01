-- ============================================================
--  PORTFOLIO TECH  (emycracco.com.br/tech)
--
--  Cole este arquivo inteiro no SQL Editor do Supabase e clique
--  em Run. Ele pode ser rodado de novo sem estragar nada.
--
--  Sao tres tabelas:
--    tech_apps    = os aplicativos para os quais voce ja gravou
--    tech_videos  = os videos de mais views, que abrem a pagina
--    tech_textos  = os textos da pagina (sobre mim, total de views)
--
--  Tudo isso voce edita na aba "Portfolio Tech" do painel.
-- ============================================================


-- ------------------------------------------------------------
--  1. OS APLICATIVOS
--  nome      = como o app se chama
--  logo      = endereco da imagem do logo (ex: /logos/app.png)
--  link      = a conta do TikTok onde os videos estao
--  elogio_*  = o que o app falou de voce, em cada idioma
--  views     = quantas views voce gerou para ele (ex: 8M)
-- ------------------------------------------------------------
create table if not exists public.tech_apps (
  id         uuid primary key default gen_random_uuid(),
  nome       text not null,
  logo       text not null default '',
  link       text not null default '',
  elogio_pt  text not null default '',
  elogio_en  text not null default '',
  views      text not null default '',
  ordem      int  not null default 0,
  visivel    boolean not null default true,
  criado_em  timestamptz not null default now()
);


-- ------------------------------------------------------------
--  2. OS VIDEOS DE MAIS VIEWS
--  capa  = endereco do print do video (ex: /tech/video1.jpg)
--  link  = o video no TikTok ou no YouTube
--  views = o numero que aparece embaixo do print (ex: 8M)
-- ------------------------------------------------------------
create table if not exists public.tech_videos (
  id         uuid primary key default gen_random_uuid(),
  titulo     text not null default '',
  capa       text not null default '',
  link       text not null default '',
  views      text not null default '',
  ordem      int  not null default 0,
  visivel    boolean not null default true,
  criado_em  timestamptz not null default now()
);


-- ------------------------------------------------------------
--  3. OS TEXTOS DA PAGINA
--  Cada linha e um pedaco de texto, nos dois idiomas.
-- ------------------------------------------------------------
create table if not exists public.tech_textos (
  chave      text primary key,
  valor_pt   text not null default '',
  valor_en   text not null default ''
);


-- ------------------------------------------------------------
--  4. A TRANCA (RLS)
--  Quem visita a pagina SO LE. Quem escreve e so voce, logada.
-- ------------------------------------------------------------
alter table public.tech_apps   enable row level security;
alter table public.tech_videos enable row level security;
alter table public.tech_textos enable row level security;

-- Apaga regras antigas, para este arquivo poder rodar de novo
-- sem dar erro de "ja existe".
do $$
declare r record;
begin
  for r in
    select policyname, schemaname, tablename
    from pg_policies
    where schemaname = 'public'
      and tablename in ('tech_apps','tech_videos','tech_textos')
  loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;

-- Leitura liberada: e uma pagina publica, igual aos cupons.
create policy "todo mundo le tech_apps"   on public.tech_apps   for select to anon, authenticated using (true);
create policy "todo mundo le tech_videos" on public.tech_videos for select to anon, authenticated using (true);
create policy "todo mundo le tech_textos" on public.tech_textos for select to anon, authenticated using (true);

-- Escrita: so a dona.
create policy "dona cria tech_apps"    on public.tech_apps   for insert to authenticated with check (public.sou_a_dona());
create policy "dona edita tech_apps"   on public.tech_apps   for update to authenticated using (public.sou_a_dona()) with check (public.sou_a_dona());
create policy "dona apaga tech_apps"   on public.tech_apps   for delete to authenticated using (public.sou_a_dona());

create policy "dona cria tech_videos"  on public.tech_videos for insert to authenticated with check (public.sou_a_dona());
create policy "dona edita tech_videos" on public.tech_videos for update to authenticated using (public.sou_a_dona()) with check (public.sou_a_dona());
create policy "dona apaga tech_videos" on public.tech_videos for delete to authenticated using (public.sou_a_dona());

create policy "dona cria tech_textos"  on public.tech_textos for insert to authenticated with check (public.sou_a_dona());
create policy "dona edita tech_textos" on public.tech_textos for update to authenticated using (public.sou_a_dona()) with check (public.sou_a_dona());
create policy "dona apaga tech_textos" on public.tech_textos for delete to authenticated using (public.sou_a_dona());


-- ------------------------------------------------------------
--  5. OS TEXTOS QUE JA COMECAM PREENCHIDOS
--  Voce troca todos eles pelo painel depois.
-- ------------------------------------------------------------
insert into public.tech_textos (chave, valor_pt, valor_en) values
  ('chamada',
   'Conteúdo que faz o seu aplicativo ser baixado',
   'Content that gets your app downloaded'),
  ('sobre',
   'Sou a Emellyn, criadora de conteúdo UGC em Curitiba, no Brasil. Gravo para marcas desde 2025 e agora trabalho com aplicativos. Estudo e aplico ganchos que já funcionaram, psicologia de audiência e métricas, para fazer vídeo que não é só bonito: é vídeo feito para a pessoa baixar o app. Entrego rápido, aceito direção e testo variação de gancho no mesmo roteiro.',
   'I am Emellyn, a UGC creator based in Curitiba, Brazil. I have been creating for brands since 2025 and now work with apps. I study and apply proven hooks, audience psychology and key metrics, so the content does not only look good: it is made to get the app installed. I deliver fast, take direction well, and test hook variations on the same script.'),
  -- O bloco de views so aparece na pagina quando estes dois
  -- estiverem preenchidos. Enquanto estiverem vazios, a pagina
  -- nem mostra que existe. Preencha quando tiver numero.
  ('total_numero', '', ''),
  ('total_views',
   'de views somadas no TikTok e no Instagram',
   'views across TikTok and Instagram'),
  ('convite',
   'Quer um vídeo assim para o seu aplicativo? Me chama.',
   'Want content like this for your app? Text me.')
on conflict (chave) do nothing;
