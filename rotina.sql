-- A rotina fixa da semana + o campo de descricao longa do Calendario.
-- Rode tudo de uma vez no SQL Editor do Supabase.

alter table public.calendario add column if not exists detalhe text default '';

create table if not exists public.rotina_semana (
  dia      smallint primary key check (dia between 0 and 6),  -- 0 = domingo
  titulo   text not null default '',
  passos   text not null default '',
  criado_em timestamptz not null default now()
);

alter table public.rotina_semana enable row level security;

drop policy if exists "rotina lê" on public.rotina_semana;
create policy "rotina lê" on public.rotina_semana
  for select to anon, authenticated using (true);

drop policy if exists "rotina escreve" on public.rotina_semana;
create policy "rotina escreve" on public.rotina_semana
  for all to authenticated using (public.sou_a_dona()) with check (public.sou_a_dona());

-- A rotina da Emy. Linha que comeca com ## e um subtitulo; o resto vira check.
insert into public.rotina_semana (dia, titulo, passos) values
(0, 'Curadoria',
'## Gump
Separar os melhores ganchos. A meta é 20; se achar 20, está ótimo.
Anotar quais são as melhores demos para gravar.
Anotar como vai gravar cada demo no computador (copiar o link do perfil e por aí vai).
## TikTok Shop fitness
Separar os melhores ganchos. A meta é 20: 10 ganchos falados + 10 vídeos de demonstração.
Para cada gancho falado, anotar a ideia do corpo: "no corpo eu falo o quê?".
Separar 2 ganchos falados para cada equipamento: barra fixa, TRX e argolas.
Separar os ganchos da creatina e da sapatilha Fiber.
Anotar quais exercícios vai fazer nas demonstrações.
## Referências
Salvar vídeos de outras criadoras para estudar o que está funcionando.
## Pole
Definir o tema da semana. Ele decide os 3 posts do Instagram e o vídeo do YouTube.'),

(1, 'Administrativo + gravação Gump',
'Revisar a curadoria de domingo.
Resolver o administrativo, se tiver: contas, documentos.
Bloco 1: gravar 10 reações + 5 demos.
Trocar a blusa.
Bloco 2: gravar mais 10 reações + 5 demos.
Salvar no iCloud Drive, na pasta da semana: reação 1, reação 2… demo 1, demo 2…
Conferir o total: 20 reações + 10 demos.
Mandar para o Claude multiplicar e editar, com a meta de 40 vídeos.
Programar uma semana de conteúdo.
Instagram: post de pole.'),

(2, 'Gravação TikTok Shop fitness',
'## Equipamentos, 5 vídeos de cada
Barra fixa: 3 demonstrações com música + 2 falados.
TRX: 3 demonstrações com música + 2 falados.
Argolas: 3 demonstrações com música + 2 falados.
Nos falados, explicar algo do produto: como treinar em casa.
## Outros produtos
Creatina: 5 a 6 ganchos + alguns corpos.
Sapatilha Fiber: 5 a 6 ganchos + alguns corpos.
## Fechamento
Dar check em cada vídeo gravado.
Salvar no iCloud Drive, na pasta da semana: demo 1, demo 2…
Mandar para o Claude multiplicar e editar.
Programar 7 dias.'),

(3, 'Folga / pendências',
'Fazer o que não deu para terminar na segunda ou na terça.
Se estiver tudo em dia, a quarta fica tranquila.
Instagram: post de pole.'),

(4, 'UGC + roteiro do pole',
'Meta: 5 abordagens UGC.
Bolar o roteiro do pole bem certinho.
Deixar pronto o que vai gravar: o vídeo do YouTube e os 3 Reels.'),

(5, 'Gravação do pole',
'Gravar o vídeo do YouTube.
Gravar os 3 Reels da semana.
Instagram: post de pole.'),

(6, 'YouTube',
'Postar o vídeo do YouTube.')
on conflict (dia) do nothing;
