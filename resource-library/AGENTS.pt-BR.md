# AGENTS.pt-BR.md — como um agente de IA deve usar esta biblioteca

> 🇬🇧 English: [AGENTS.md](AGENTS.md) (versão de referência; em caso de divergência, vale a em inglês)

Você está trabalhando com `resource-library/`, um catálogo persistente de recursos de design/UI/UX/desenvolvimento web, independente de ferramenta. **Não dependa da memória da conversa: os arquivos são a fonte da verdade.** Comece por `registry.json`.

## 0. Regras inegociáveis
1. **Nunca modifique os projetos existentes do usuário sem pedido explícito.** Copie arquivos da biblioteca *para dentro* de um projeto só quando solicitado; nunca edite a biblioteca enquanto trabalha em um projeto.
2. **Confira `license`, `status`, `origin` e `verification` antes de usar qualquer entrada.** Informe o que usou e sob qual licença.
3. **Nunca use uma fonte com `status: "reference-only"`** (fontes proprietárias de marcas). Use a `free_alternative` dela.
4. **Não copie código/assets de terceiros** cujo `origin` é `third-party-reference` (ex.: transitions.dev). Instale no projeto de destino com o comando `install` da entrada, depois de ler a fonte e a licença. Quando não houver rede ou instalação, use as entradas `anim.*`/`fx.*` (código original).
5. **Segurança:** antes de rodar qualquer `install`, `npx`, script ou instalador de um recurso, leia o código; nunca execute instaladores que gravem em configurações globais sem aprovação do usuário. Ferramentas que executam código arbitrário (ex.: `tool.blender-mcp`) exigem aviso explícito ao usuário.
6. **Licenças condicionais não são "grátis" sem ressalvas.** Leia `license.notes` (em PT: `i18n.pt.license_notes`) de itens com classe `restricted`, `source-available`, `free-with-conditions`, `free+paid` ou `mixed` e repasse a condição ao usuário (ex.: GSAP só é gratuito se o usuário final não pagar; Remotion exige licença de empresa acima de 3 funcionários; Hunyuan3D não vale na UE/Reino Unido/Coreia do Sul; pesos do FLUX.1-dev são não comerciais).
7. Valores com `verification: "transcribed-from-image"` foram **transcritos** de imagens, não são autoritativos; foram conferidos contra pixels, OKLCH impresso e contraste (`tools/test.mjs`, `tools/verify-swatches.py`).

## 1. Encontrar recursos
```bash
node tools/lookup.mjs --q "abas" --lang pt                        # busca por texto, saída em português
node tools/lookup.mjs --type animation --cost light               # só movimento leve
node tools/lookup.mjs --type font --commercial --status ready     # fontes seguras para uso comercial
node tools/lookup.mjs --id system.clean-product --deps            # entrada + árvore de dependências
node tools/lookup.mjs --type library --q table                    # bibliotecas de terceiros (tabelas)
```
Ou abra `catalog/index.html` (estático) e use o seletor **EN | PT**.

## 2. Do pedido do usuário à entrada
| O usuário diz | Faça |
|---|---|
| "use a paleta do recurso X / da 6ª publicação" | `sources/publications.json` liga publicações → ids. Paletas: `palette.volkan-clean`, `palette.arklink`, `palette.abu-gradients`, `palette.yassine-gradients`, `palette.damini-font-color`. Importe `design-tokens/tokens.css`; use `var(--v-<rampa>-<passo>)` ou os papéis semânticos (`var(--bg)`, `--ink`, `--accent`). |
| "implemente a animação Y" | `anim.*`: copie `animations/<pasta>/recipe.css` (+`recipe.js`) e a marcação de `demo.html`. Todas respeitam `prefers-reduced-motion`. |
| "use a combinação tipográfica Z" | `pair.*` → `dependencies` são ids de fontes → trechos `install`. |
| "landing page profissional" | `system.clean-product` (+ `examples/landing.html`). |
| "um fundo com gradiente / halftone" | `gradient.abu.*`, `fx.mesh-gradient`, `fx.halftone` (originais; as 20 imagens halftone de terceiros NÃO estão na biblioteca). |
| "gradiente vivo em celular fraco" | `shader.fluid-gradient`: use `quality` 0,3-0,5 e `fps` 24-30; pausa fora da tela, desenha 1 quadro com movimento reduzido e cai para CSS sem WebGL. Sem WebGL, prefira `fx.mesh-gradient` com `data-static`. |
| "gradientes para visualização de dados/acessíveis" | `palette.scientific-colormaps` (`--cm-*`): mapas seguros para daltonismo; evite o Turbo (arco-íris) quando a acessibilidade importar. |
| "só animações para dispositivos fracos" | `--cost light` e `mobile_ok: true`; evite `moderate`/`heavy`. Prefira as alternativas originais (`alternative_to`): `anim.bottom-sheet` no lugar de `lib.vaul`, `anim.scroll-snap-carousel` no lugar de `lib.swiper`. |
| "preciso de tabela/formulário/editor/carrossel…" | `lookup --type library --q <termo>`. Entradas `lib.*` de terceiros: instale no projeto de destino; confira licença e `alternative_to`. |
| "audite minha UI contra o visual genérico de IA" | `tool.unslop-anything` (MIT). Detector somente leitura: `npx unslop-anything detect <caminho> --platform web`. |
| "redesenhe meu projeto com a biblioteca" | Pergunte o escopo, leia o projeto, proponha tokens + fontes + receitas; aplique só após confirmação. |

## 3. Checklist por entrada
- `status`: `ready` (usar agora) · `needs-setup` (instalação/conta) · `reference-only` (não usar direto).
- `license.commercial_use`: `true` / `false` / `null` (desconhecido ou depende → pergunte ao usuário). `license.class`: `open-source`, `free-commercial`, `free+paid`, `free-with-conditions`, `source-available`, `restricted`, `proprietary`, `mixed`, `unspecified`.
- `dependencies`: resolva recursivamente (`lookup --deps`).
- `cost_class`: `light` / `moderate` / `heavy`; em bibliotecas, `cost_basis: estimate` significa estimativa a partir do npm — meça no projeto antes de prometer desempenho.
- `files`: caminhos relativos a esta pasta. Entradas de terceiros não têm arquivos, de propósito.

## 4. Verifique o que construir
- Rode `node tools/test.mjs` e `node tools/browser-test.cjs` após alterar a biblioteca.
- Nos projetos de destino: abra a página, exercite a interação, confira o console, a largura mobile e `prefers-reduced-motion`.
- Nunca declare algo concluído sem executar.

## 5. Adicionar novos recursos/links
Siga `documentation/ADDING-SOURCES.pt-BR.md`: investigar → extrair → verificar → implementar (código original se a licença não for permissiva) → arquivos de dados → `node tools/build.mjs` → `node tools/test.mjs` → atualizar `sources/publications.json`. **Evite duplicatas** (`lookup --q <nome>`; compare URL da publicação, repositório e valores hex; confira se uma rampa já existe, p. ex. igual ao Tailwind). Não apague entradas; marque `status: "deprecated"` + `notes`.
**Toda entrada nova precisa de tradução PT** (`i18n/pt.json` para texto manual; os testes falham se faltar).

## 5.0 Ferramentas que raspam, contatam ou perfilam pessoas
Ferramentas como `app.garimpo` (raspagem do Google Maps + prospecção fria por WhatsApp + respostas por IA) **nunca** devem ser instaladas ou executadas sem pedido explícito do usuário, e só depois de mostrar a ele os riscos jurídicos/de termos de uso em `license.notes` (termos das plataformas, regras antispam, consentimento pela LGPD/GDPR, clientes de WhatsApp não oficiais). Não use para contatar quem não aceitou receber mensagens.
Licenças `restricted` / não comerciais bloqueiam trabalho comercial (ex.: `ai-skill.onetake` = PolyForm Noncommercial): pare e pergunte antes de usar em cliente ou empresa. Ferramentas que lidam com credenciais ou documentos fiscais/financeiros (ex.: `app.nota-aberta`: certificado digital A1, notas reais) nunca devem rodar com dados reais sem pedido explícito do usuário; licenças copyleft como a AGPL-3.0 (`app.nota-aberta`) obrigam a publicar o código se você oferecer o programa como serviço: avise o usuário antes de reaproveitar.
Instalar skills automaticamente (`ai-skill.find-skills`, `tool.skills-cli`) é risco de cadeia de suprimentos: nunca deixe um agente instalar uma skill sem a aprovação do usuário para aquela skill específica.

## 5.1 Skills de agentes de terceiros
Entradas `ai-skill.*` de terceiros são instruções que rodam com as permissões do agente: leia o SKILL.md e os scripts antes de instalar, nunca instale sem autorização do usuário e avise sobre a nota JURÍDICA do `ai-skill.website-cloner` (clonar sites de outras pessoas).

## 6. Convenções
- `registry.json`, `design-tokens/{tokens.css,tokens.json,tokens.dtcg.json,palettes.generated.json,fonts.css,tailwind.preset.cjs,dist/}` e `catalog/data.js` são **gerados**: edite as fontes e rode o build.
- IDs: `palette.*`, `color.<paleta>.<rampa>`, `gradient.*`, `font.*`, `pair.*`, `anim.*`, `fx.*`, `shader.*`, `app.*`, `prompt-pack.*`, `ui.*`, `system.*`, `tool.*`, `ai-skill.*`, `lib.*`, `kit.*`, `site.*`, `model.*`, `asset.*`.
- Sem dependências de runtime. Node ≥ 18.
