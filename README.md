# O Meu Faz-Tudo — website

Website oficial da **O Meu Faz-Tudo**: manutenção residencial, reparações técnicas e
assistência 24H em Aveiro e arredores.

Construído em Astro (SSG) com Tailwind CSS 4 e uma única ilha Preact — o formulário de
orçamento. Sem backend próprio, sem base de dados e sem custos fixos de alojamento.

---

## Requisitos

- Node.js **22.12 ou superior** (ver `.nvmrc`)
- npm 10+

## Comandos

```bash
npm install        # instala dependências
npm run dev        # servidor local em http://localhost:4321
npm run build      # gera o site estático em dist/
npm run preview    # pré-visualiza o build
npm run check      # verificação de tipos e templates Astro
npm run assets     # regenera logótipos, ilustrações, OG images e QR code
```

> Em processadores x86-64 antigos (sem AVX2) o compilador nativo do Astro não arranca.
> O script `scripts/fix-native-binding.mjs` corre automaticamente antes de `dev`, `build`
> e `check` e muda, nesse caso, para o binding WASM. Em hardware compatível não faz nada.

---

## Variáveis de ambiente

Copie `.env.example` para `.env` e preencha os valores. Enquanto os valores começarem por
`mock` (ou estiverem vazios), o formulário funciona em **modo de simulação**: as fotografias
e o pedido são processados localmente, sem enviar nada para fora.

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `PUBLIC_SITE_URL` | sim | Domínio final, com `https://` e sem barra final. |
| `PUBLIC_WHATSAPP_NUMBER` | sim | Número no formato internacional, apenas dígitos (`351914019917`). |
| `PUBLIC_PHONE` | sim | Número para links `tel:` (`+351914019917`). |
| `PUBLIC_WEB3FORMS_ACCESS_KEY` | produção | Chave de acesso do Web3Forms. |
| `PUBLIC_CLOUDINARY_CLOUD_NAME` | produção | Nome do cloud Cloudinary. |
| `PUBLIC_CLOUDINARY_UPLOAD_PRESET` | produção | Nome do preset *unsigned* de upload. |

> As variáveis são `PUBLIC_` porque são usadas no browser. Não coloque aqui segredos:
> chaves do Web3Forms e presets Cloudinary *unsigned* são, por desenho, públicos.

### Web3Forms

1. Criar uma conta em <https://web3forms.com> e uma nova *Access Key* associada ao email
   que deve receber os pedidos.
2. Colocar a chave em `PUBLIC_WEB3FORMS_ACCESS_KEY`.
3. O plano gratuito cobre 250 submissões por mês e não permite anexos — por isso as
   fotografias seguem para o Cloudinary e o email recebe apenas os respetivos links.

O formulário já inclui *honeypot*, armadilha temporal e validação no cliente. O Web3Forms
aplica ainda o seu próprio filtro de spam.

### Cloudinary

1. Criar um *upload preset* **unsigned**.
2. Configurar o preset com:
   - Formatos: `jpg, png, webp, heic`
   - Tamanho máximo: **5 MB**
   - Pasta: `omeufaztudo/leads`
   - Transformação de entrada: `c_limit,w_1600,q_auto:good`
3. Preencher `PUBLIC_CLOUDINARY_CLOUD_NAME` e `PUBLIC_CLOUDINARY_UPLOAD_PRESET`.

O browser comprime previamente as imagens para WebP (lado máximo de 1600 px), pelo que o
limite do preset raramente é atingido. Se uma fotografia falhar, o pedido é enviado na
mesma e o email indica quantas falharam.

---

## Estrutura

```
src/
├─ assets/            imagens processadas pelo Astro (antes/depois) e fontes
├─ components/
│  ├─ form/           ilha Preact do formulário
│  ├─ interactive/    comparador antes/depois, filtros, mapa
│  ├─ layout/         header, menu móvel, footer, CTA fixo
│  ├─ sections/       blocos de página
│  ├─ seo/            meta tags, JSON-LD, breadcrumbs
│  └─ ui/             botões, ícones, cartões, tipografia
├─ content/
│  ├─ servicos/       um ficheiro Markdown por serviço
│  └─ trabalhos/      um ficheiro JSON por trabalho
├─ data/              navegação, serviços, zonas, FAQ, contactos
├─ layouts/           BaseLayout e PageLayout
├─ lib/               SEO, WhatsApp, validação, Cloudinary, Web3Forms
├─ pages/             rotas do site
└─ styles/            tokens Tailwind e fontes
```

### Editar conteúdos

- **Serviços** — `src/content/servicos/*.md`. O frontmatter define título, slug, ícone,
  resumo, SEO, lista de inclusões e FAQ. O corpo em Markdown aparece na página do serviço.
- **Trabalhos** — `src/content/trabalhos/*.json`. As imagens `antes`/`depois` são
  processadas pelo Astro (`astro:assets`).
- **Contactos, horários e zonas** — `src/data/site.ts` e `src/data/locations.ts`.
- **Textos de navegação e FAQ global** — `src/data/navigation.ts` e `src/data/faq.ts`.

### Imagens e identidade

`npm run assets` regenera, a partir dos scripts em `scripts/`:

- logótipos e ícones (`public/brand`, `favicon*`, `apple-touch-icon.png`);
- ilustrações antes/depois (`src/assets/images/trabalhos/`);
- imagens Open Graph (`public/og/`);
- QR code de WhatsApp (`public/qr/`).

As ilustrações da galeria são **esquemas gerados por código**, não fotografias de
trabalhos reais. O site identifica-as como exemplos ilustrativos. Ao substituir por
fotografias reais, atualize também os textos de contexto em `/trabalhos/` e na secção
«Antes e depois» da página inicial.

---

## Deploy

O resultado do build é totalmente estático (`dist/`), pelo que qualquer alojamento
estático serve. Configuração recomendada para **Cloudflare Pages**:

- *Build command*: `npm run build`
- *Output directory*: `dist`
- *Node version*: `22` (via `.nvmrc` ou variável `NODE_VERSION`)

Defina as variáveis de ambiente no painel do projeto. Depois do primeiro deploy, aponte o
domínio e atualize `PUBLIC_SITE_URL` se necessário.

Para **Vercel**, o preset «Astro» deteta a configuração automaticamente; o diretório de
saída é `dist`.

### Cabeçalhos

`public/_headers` define cabeçalhos de segurança e cache para Cloudflare Pages/Netlify.
Noutros alojamentos, configure os equivalentes no servidor.

---

## SEO

- `sitemap-index.xml` e `robots.txt` são gerados no build.
- JSON-LD: `HomeAndConstructionBusiness`, `WebSite`, `WebPage`, `Service`, `FAQPage` e
  `BreadcrumbList`.
- Cada página tem título, descrição, canonical e imagens Open Graph próprias.
- `trailingSlash: 'always'` — todos os URLs canónicos terminam em `/`.

---

## Nota legal

Os textos de `/privacidade/` e `/termos/` são modelos de base. Antes de publicar, confirme
e complete os dados da entidade (designação, NIF, sede), os prazos de conservação e os
subcontratantes efetivamente utilizados. Esta nota não constitui aconselhamento jurídico.
