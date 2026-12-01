---
target: src/pages/index.astro
p3_count: 0
url: 
pr: 
title: "Reparações e Assistência 24H em Aveiro | O Meu Faz-Tudo"
total_score: 18
max_score: 32
na_heuristics: 7,10
p0_count: 0
p1_count: 2
p2_count: 3
heuristics: [{"n":1,"score":2},{"n":2,"score":3},{"n":3,"score":3},{"n":4,"score":2},{"n":5,"score":2},{"n":6,"score":2},{"n":8,"score":2},{"n":9,"score":2}]
target_identity: "file:/app/applet/src/pages/index.astro"
target_fingerprint: "sha256:a6722228c1cb65bb4d7f6ca0d9757aa5295dc2ba71e72d8c4de22b6cb2f50664"
target_path: /app/applet/src/pages/index.astro
timestamp: 2026-12-01T08-44-36Z
slug: src-pages-index-astro
closed: true
---
⚠️ DEGRADED: single-context (no sub-agent tool exposed)

## Design Health Score

Avaliação heurística de `src/pages/index.astro` (superfície de conversão/aterragem — heurísticas 7 e 10 marcadas como `n/a`, máximo aplicável recalculado para `/32`):

| # | Heurística | Pontuação | Principal problema |
|---|------------|-----------|--------------------|
| 1 | Visibilidade do estado do sistema | 2 | Barra ativa no cabeçalho (`aria-current`) e slider `BeforeAfter` com `aria-valuetext` funcionam bem, mas não há indicação clara de links externos WhatsApp nem estado interativo nos marcadores do mapa. |
| 2 | Correspondência entre sistema e mundo real | 3 | Português europeu natural e transparência honesta nas fotografias ilustrativas, mas faltam fotografias reais de intervenções, tempos médios de resposta 24H e referência de deslocação/orçamento. |
| 3 | Controlo e liberdade do utilizador | 3 | Navegação fixa, `<dialog>` nativo com Escape e `<details>` na FAQ dão boa saída, embora todos os CTAs WhatsApp abram separador externo sem aviso e os cartões do Hero saiam logo da página inicial. |
| 4 | Consistência e padrões | 2 | Conflito de hierarquia: cabeçalho destaca `btn-gold`, Hero destaca `btn-wa` verde, `Coverage` destaca `btn-gold` (`Ver contactos`), `FinalCta` mistura 3 variantes e `StickyCta` adiciona FAB flutuante no desktop. Raios de borda também variam (`rounded-xl`, `2xl`, `[1.5rem]`, `full`). |
| 5 | Prevenção de erros | 2 | Links `tel:` e divulgação prévia ajudam, mas não existe triagem entre "Urgência 24H" e "Orçamento programado", e as pílulas/pontos de localidades em `Coverage` parecem clicáveis sem terem ação. |
| 6 | Reconhecimento em vez de memorização | 2 | Opções visíveis em toda a página, porém o primeiro ecrã acumula demasiados pontos de decisão simultâneos (cabeçalho + 2 CTAs + 6 cartões de serviço + cartão Aveiro + badge flutuante) e rótulos mobile a `10px–11px`. |
| 7 | Flexibilidade e eficiência de uso | n/a | Superfície de persuasão/aterragem de visita única; atalhos de teclado e fluxos em lote não se aplicam. |
| 8 | Design estético e minimalista | 2 | Estética de template SaaS escuro (`bg-grid`, orb desfocado, `text-metal`, cartão 2×3 à direita, badge `-bottom-5 -left-5`), repetição dos 6 serviços logo abaixo do Hero e repetição dupla de cartões `01–04` (`WhyUs` + `Process`) com 7 kickers `.eyebrow`. |
| 9 | Ajudar utilizadores a reconhecer e recuperar de erros | 2 | Slider `BeforeAfter` acessível e página `404` disponível, mas falta cópia de contacto/alternativa imediata caso o WhatsApp Web falhe no computador. |
| 10 | Ajuda e documentação | n/a | Superfície de persuasão; dúvidas pré-orçamento são cobertas diretamente pela secção inline `Faq.astro`. |
| **Total** | | **18/32 (56%)** | **Acceptable** — base sólida, mas requer melhorias estruturais e visuais significativas |

## Design Specificity Verdict

**Avaliação LLM (antes do detector):** O texto e o domínio estão bem ancorados em Aveiro (canalização, eletricidade, AVAC, raio de 30 km), mas a composição visual é intercambiável com qualquer template escuro de SaaS ou ferramenta de desenvolvimento pintado a preto e dourado. Em vez de transmitir presença física, ofício técnico e confiança para entrar em casa do cliente, o `Hero.astro` recorre a uma grelha CSS abstrata (`bg-grid`), um brilho radial desfocado (`blur-[130px]`), texto em gradiente (`text-metal`), um painel 2×3 de ícones dentro de um cartão e um badge flutuante colado ao canto inferior esquerdo (`-bottom-5 -left-5`). Toda a fotografia real fica escondida até à sexta secção (`BeforeAfterFeature`), onde a própria descrição admite tratar-se de "exemplos ilustrativos", enfraquecendo a credibilidade no momento decisivo. Além disso, o utilizador vê os mesmos 6 serviços duas vezes em menos de dois ecrãs (`Hero` e `ServicesGrid`) e passa por duas grelhas consecutivas numeradas `01–04` (`WhyUs` e `Process`).

**Análise determinística (`impeccable detect`):**
- **`src/` (2 ocorrências, exit code 2):**
  - `overused-font` (`warning`, `slop`) em `src/styles/fonts.css:11` (`Plus Jakarta Sans` — apanhado pelo detector e não sinalizado na leitura inicial).
  - `codex-grid-background` (`advisory`, `slop`) em `src/styles/global.css:99` (`@utility bg-grid` com grelha linear-gradient decorativa — confirma o diagnóstico LLM).
- **`dist/index.html` (36 ocorrências no alvo; 194 ocorrências em 17 ficheiros de `dist/`):**
  - `undersized-ui-text` (12 em `index.html`; 67 em `dist/`): texto funcional a `10px` (`"Assistência 24H"`, `"6 especialidades"`, `"Base em Aveiro"`, `"Resposta rápida"`, 3× `"Antes"`/`"Depois"`, `"Canalização · Aveiro"`, `"AVAC · Vagos"`) — concorda com a avaliação LLM.
  - `gradient-text` (8 em `index.html`; 35 em `dist/`): `.text-metal` (`background-clip: text` + gradiente dourado que desce até `#8c6d1f`) no `<h1>` e nos `<h2>` de `SectionHeading` — concorda com a avaliação LLM.
  - `kicker-above-heading` (7 em `index.html`; 37 em `dist/`): rótulos `.eyebrow` em maiúsculas espaçadas acima de todos os `<h2>` (`Serviços`, `Porquê escolher-nos`, `Como funciona`, `Antes e depois`, `Onde estamos`, `Perguntas frequentes`, `Próximo passo`) — concorda com a avaliação LLM.
  - `hero-eyebrow-chip` (1 em `index.html`; 15 em `dist/`): `<Badge icon="clock" tone="gold">` imediatamente acima do `<h1>` em `Hero.astro:17` — detalhe adicional de assinatura genérica apanhado pelo detector.
  - `cramped-padding` (8 em `index.html`; 39 em `dist/` — **falsos positivos de HTML estático**): o scanner estático reportou falta de padding em 4 elementos `<section class="section ...">` (porque não resolve `@apply py-20 sm:py-24 lg:py-28` definido em `@layer components` no `global.css`), nos 3 contentores de fotografia `aspect-[4/3]` `.ba` em `BeforeAfter.astro` (onde os rótulos `Antes`/`Depois` são overlays intencionais a `top-3`) e no contentor `<svg>` de `CoverageMap.astro` (mapa full-bleed seguido de rodapé `px-4 py-3`).

**Visual overlays:** Não há overlay visual disponível no browser porque não existe nenhum binário Chrome/Chromium/Edge/Brave nem ferramenta de automação browser neste ambiente (`IMPECCABLE_BROWSER=unset`). Sinal alternativo usado: análise estática `impeccable detect --json` em `src/` e no HTML compilado `dist/index.html` / `dist/`.

## Overall Impression

O site tem copy honesta, estrutura HTML acessível e boa adaptação base ao telemóvel, mas sofre de **sobrecarga no primeiro ecrã** (3 falhas na checklist cognitiva: *Single focus*, *Visual hierarchy* e *Minimal choices*) e de **identidade visual genérica de SaaS escuro**. A maior oportunidade única é substituir o painel abstrato do Hero por fotografia técnica autêntica e uma hierarquia clara de decisão — separando a urgência 24H do pedido de orçamento programado — enquanto se eliminam as repetições estruturais (`Hero` vs `ServicesGrid`, `WhyUs` `01–04` vs `Process` `01–04`).

## What's Working

1. **Base de acessibilidade consciente:** `global.css` documenta o contraste AA do botão WhatsApp (`text-ink-950` sobre `#25d366`), aplica `focus-visible` consistente, respeita `prefers-reduced-motion`, oculta dígitos decorativos ao leitor de ecrã via `.deco-number::before` e inclui *skip link* (`Saltar para o conteúdo`).
2. **Interatividade semântico-nativa sem peso desnecessário:** `BeforeAfter.astro` usa `<input type="range">` nativo com `aria-valuetext` atualizado em tempo real, `MobileMenu.astro` usa `<dialog>` com fecho por Escape/backdrop e `Faq.astro` usa `<details>` nativo.
3. **Voz da marca e ergonomia mobile:** Frases como *"O problema é seu, mas a solução é nossa."* e a barra fixa inferior em telemóveis (`StickyCta.astro` com `env(safe-area-inset-bottom)`) demonstram atenção real ao contexto de emergência em casa.

## Priority Issues

### 1. [P1] Hero abstrato estilo template SaaS e duplicação imediata dos 6 serviços
- **What:** `Hero.astro` ocupa a coluna principal direita com uma grelha CSS (`bg-grid`), brilho radial (`blur-[130px]`), um cartão 2×3 de ícones (`O que resolvemos`), um cartão secundário de localização e um badge flutuante (`-bottom-5 -left-5`), repetindo logo de seguida os mesmos 6 serviços em `ServicesGrid.astro`.
- **Why it matters:** Quem precisa de deixar entrar um técnico em casa procura prova física e humana (equipa, ferramentas, rigor de acabamento), não uma interface abstrata de software. Repetir os mesmos 6 serviços duas vezes seguidas dilui a atenção e aumenta a carga cognitiva logo na abertura (4+ pontos de escolha simultâneos).
- **Fix:** Substituir o painel 2×3 da direita em `Hero.astro` por uma fotografia editorial forte de intervenção real ou comparativo visual imediato, remover o badge sobreposto `-bottom-5 -left-5` e os fundos `bg-grid`/`blur-[130px]`, deixando o catálogo completo exclusivamente para `ServicesGrid.astro`.
- **Suggested command:** `$impeccable bolder` e `$impeccable layout`

### 2. [P1] Hierarquia de CTAs e cores de destaque contraditória (WhatsApp vs Dourado vs Ghost)
- **What:** O botão principal do `Header.astro` é dourado (`Pedir orçamento`), o botão principal do `Hero.astro` é verde WhatsApp (`Pedir orçamento no WhatsApp` vs `Pedir orçamento grátis` ghost), o de `Coverage.astro` é dourado (`Ver contactos e mapa`), o `FinalCta.astro` coloca 3 botões lado a lado (`wa` + `gold` + `ghost`) e o `StickyCta.astro` adiciona ainda um botão circular verde flutuante no desktop.
- **Why it matters:** Um utilizador em pânico com uma fuga de água não sabe em 5 segundos se deve ligar, abrir o WhatsApp ou preencher o formulário; os três canais competem pelo mesmo título ("orçamento") com cores primárias diferentes.
- **Fix:** Definir um único CTA primário em dourado (`#f5b800`) para orçamento e um canal secundário claramente etiquetado para urgência imediata (`Ligar 24H` / `WhatsApp direto`), removendo o título "orçamento" duplicado no botão verde e avaliando se o FAB flutuante no desktop é necessário quando o `Header` já é fixo.
- **Suggested command:** `$impeccable clarify` e `$impeccable colorize`

### 3. [P2] Microtexto abaixo de 11px, títulos em gradiente (`text-metal`) e tipografia genérica
- **What:** Vários rótulos funcionais descem para `10px` (`text-[10px]` em `Header.astro`, `Hero.astro`, `BeforeAfter.astro`, `BeforeAfterFeature.astro`, `Footer.astro`) e `11px` (`Badge.astro`, `StickyCta.astro`). Ao mesmo tempo, `.text-metal` aplica `color: transparent` com gradiente até `#8c6d1f` sobre fundo `#09090b`, e `fonts.css` usa `Plus Jakarta Sans` como fonte principal.
- **Why it matters:** Texto a `10px` em alto contraste escuro perde legibilidade em telemóveis ao sol ou em movimento; o extremo escuro `#8c6d1f` do gradiente `.text-metal` reduz o contraste dos caracteres finais do `<h1>` e dos `<h2>`; e `Plus Jakarta Sans` + `text-metal` dão à marca um aspeto genérico gerado por IA.
- **Fix:** Elevar todos os rótulos UI para pelo menos `11px–12px` (`text-xs`), substituir `.text-metal` por cor sólida (`text-gold-400` ou branco com acento pontual) e considerar substituir `Plus Jakarta Sans` por uma fonte de corpo com mais carácter técnico-editorial mantendo `Oswald`.
- **Suggested command:** `$impeccable typeset` e `$impeccable audit`

### 4. [P2] Monotonia estrutural: 7 kickers `.eyebrow`, chip no Hero e cartões `01–04` repetidos
- **What:** Todas as secções repetem o padrão hairline + `.eyebrow` + `<h2>` com `.text-metal` (7 instâncias detetadas), o Hero abre com um chip em pílula (`hero-eyebrow-chip`), e tanto `WhyUs.astro` como `Process.astro` usam grelhas idênticas de 4 cartões escuros numerados `01–04` com `.deco-number`.
- **Why it matters:** A jornada emocional a meio da página perde ritmo — `Porquê escolher-nos` e `Como funciona` parecem a mesma secção visual, enquanto o excesso de micro-rótulos acima dos títulos cria ruído antes de cada frase principal.
- **Fix:** Remover o chip acima do `<h1>` no Hero e suprimir os `.eyebrow` redundantes nas secções em que o `<h2>` se explica sozinho; diferenciar `Process.astro` visualmente (ex.: linha temporal horizontal compacta ou lista numerada sem caixas de cartão iguais às de `WhyUs.astro`).
- **Suggested command:** `$impeccable distill` e `$impeccable quieter`

### 5. [P2] Quebra de confiança na prova social ("exemplos ilustrativos") e mapa/pílulas inertes
- **What:** `BeforeAfterFeature.astro` declara explicitamente *"Estes são exemplos ilustrativos do tipo de intervenções..."* logo acima dos 3 sliders comparativos, e `Coverage.astro` + `CoverageMap.astro` exibem ~10 pílulas de localidades e marcadores SVG que não respondem ao clique nem indicam tempo de deslocação.
- **Why it matters:** No pico emocional onde o cliente decide confiar a chave de casa à empresa, admitir que as imagens são ilustrativas gera desconfiança; e elementos com aspeto de filtro/botão que nada fazem frustram utilizadores metódicos.
- **Fix:** Enquadrar a secção de forma positiva e verificável (substituir progressivamente por fotografias reais com descrição técnica concreta de Aveiro, ou indicar casos-tipo com transparência sem soar a placeholder) e tornar os concelhos em `Coverage` simples lista tipográfica ou filtros reais com informação de deslocação.
- **Suggested command:** `$impeccable clarify` e `$impeccable polish`

## Persona Red Flags

- **Jordan (Visitante de primeira viagem com avaria em casa):**
  - Ao abrir a página vê `Pedir orçamento` dourado no topo direito, `Pedir orçamento no WhatsApp` verde no Hero e `Pedir orçamento grátis` ao lado — todos prometem o mesmo sem explicar qual responde mais rápido a uma urgência 24H vs uma marcação.
  - Navega pelo painel `O que resolvemos` no Hero e, segundos depois ao fazer scroll, encontra exatamente os mesmos 6 serviços outra vez em `ServicesGrid`, dando a sensação de repetição sem avanço.
  - Lê *"Estes são exemplos ilustrativos"* antes de ver a galeria, gerando dúvida se a equipa já executou obras reais na zona.

- **Riley (Testador rigoroso de limites):**
  - Clica nas pílulas de `Aveiro`, `Ílhavo`, `Águeda` e nos círculos do `CoverageMap.astro`, descobrindo que são totalmente inertes apesar da aparência interativa (`rounded-full` e pontos dourados no mapa).
  - Clica num botão WhatsApp (`target="_blank"`) num computador sem aplicação WhatsApp configurada e não encontra opção rápida para copiar o número de telefone ou mensagem no próprio local.
  - Em larguras `640px–1023px`, observa o badge `absolute -bottom-5 -left-5` (`24H / 7 dias`) a invadir a borda esquerda do cartão do Hero e, no desktop, vê o FAB verde flutuante no canto inferior direito sobrepor espaço de leitura.

- **Casey (Utilizador móvel distraído com uma mão):**
  - Em ecrãs de `390px`, tem de percorrer 2 botões em coluna, 3 bullets, 6 cartões de serviço e o bloco de Aveiro ainda dentro do `Hero.astro` antes sequer de chegar ao `TrustStrip` ou à secção `Antes e depois`.
  - Os textos da barra fixa inferior (`Ligar`, `WhatsApp`, `Orçamento`) estão a `11px` e os subtítulos/etiquetas dos cartões a `10px`, difíceis de ler com uma mão em movimento ou baixa luminosidade.
  - A nuvem de ~10 pílulas de localidades em `Coverage` ocupa várias linhas verticais sem permitir selecionar o concelho diretamente para pré-preencher `/orcamento/`.

## Minor Observations

- `Hero.astro` usa `rounded-xl` e `rounded-[var(--radius-card)]`, `WhyUs.astro` mistura `.card` (`1rem`) com `rounded-2xl`, `FinalCta.astro` usa `rounded-[1.5rem]`, e `Coverage` / `Badge` usam `rounded-full`: padronizar 2 raios principais (`--radius-card` e `--radius-btn`) trará coesão imediata.
- A barra fixa móvel (`StickyCta.astro`) tem `WhatsApp` a verde e `Orçamento` a dourado, mas omite um indicador claro de que o serviço é 24H ao lado de `Ligar`.
- O `<select>` ou atalho por serviço ao clicar num cartão do Hero/ServicesGrid leva a `/servicos/[slug]/`, obrigando a dois saltos quando o cliente já sabe que quer pedir orçamento (embora `ServicesGrid` mostre um cartão WhatsApp final).

## Questions to Consider

- "E se a coluna direita do Hero mostrasse uma fotografia real de intervenção ou um comparador Antes/Depois interativo logo à chegada, em vez de repetir o menu de 6 serviços?"
- "Como mudaria a conversão se o dourado assumisse exclusivamente o pedido de orçamento e o contacto imediato (Telefone 24H / WhatsApp) tivesse um papel explícito de urgência, em vez de ambos competirem como botão principal?"
- "O que aconteceria ao ritmo da página se `Porquê escolher-nos` e `Como funciona` tivessem formatos visuais distintos — removendo metade dos cartões `01–04` e os 7 rótulos `.eyebrow` acima dos títulos?"
