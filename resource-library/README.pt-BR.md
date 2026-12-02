# resource-library (Português)

> 🇬🇧 English version: [README.md](README.md) · Agentes de IA: [AGENTS.pt-BR.md](AGENTS.pt-BR.md)

Uma biblioteca persistente, reutilizável e legível por agentes de IA, com recursos de design, UI/UX e desenvolvimento web coletados de publicações públicas, mais implementações originais e um catálogo visual ao vivo. Ela fica **fora dos seus projetos** e nunca mexe neles.

> Conteúdo atual: 32 fontes analisadas: publicações do X e dois repositórios do GitHub enviados por você (inspecionados somente para leitura) → **254 entradas no catálogo** (9 paletas, 43 rampas de cor, 30 gradientes, 34 fontes, 8 combinações tipográficas, 15 animações, 3 efeitos e 1 shader WebGL originais, 2 componentes de UI, 1 design system, mais bibliotecas, kits de UI, skills de agentes, aplicativos, sites, ferramentas e modelos de IA de terceiros, apenas referenciados). Veja o relatório completo em `documentation/REPORT.md` (em inglês). O catálogo carrega os dados em 3 arquivos (`data.js`, `data-detail.js` e `data-pt.js`) sob demanda, para abrir rápido em dispositivos fracos.

## Idioma
O catálogo tem um seletor **EN | PT** no cabeçalho (a escolha fica salva no navegador; `catalog/index.html?lang=pt` força o português). A interface e **todas as 254 descrições, aplicações e notas de licença** estão traduzidas. O registro (`registry.json`) guarda o inglês como texto principal e o português em `i18n.pt` de cada entrada. Para consultar em português pela linha de comando: `node tools/lookup.mjs --q abas --lang pt`.

## Início rápido
```bash
node tools/build.mjs          # regenera registry.json, design tokens e dados do catálogo
node tools/test.mjs           # 8.100+ verificações estáticas (paletas, contraste WCAG, licenças, registro, traduções)
node tools/browser-test.cjs   # 82 verificações no Chromium do catálogo e de cada demo ao vivo (inclusive o shader WebGL) (precisa do Playwright)
node tools/lookup.mjs --q tabs --lang pt
python3 -m http.server -d . 8080   # depois abra http://localhost:8080/catalog/
```
O catálogo também abre direto do arquivo (`catalog/index.html`).

## Estrutura
| Caminho | O que é |
|---|---|
| `registry.json` | **Catálogo de tudo** (id, tipo, categoria, tags, dependências, arquivos, licença, uso, situação, traduções). Gerado. |
| `AGENTS.md` / `AGENTS.pt-BR.md` | Instruções para agentes de IA: leia primeiro. |
| `colors/` | Fontes das paletas (Volkan, Arklink, gradientes do abu, rampas do Yassine, pares fonte+cor do Damini, colormaps científicos, gradientes metálicos, rampas do MONABLIZUIUX). |
| `typography/` | `fonts.json` (32 fontes + combinações). |
| `design-tokens/` | `tokens.css` (claro/escuro), `fonts.css`, `tokens.json`, `tokens.dtcg.json`, preset do Tailwind, `dist/sd/` (Style Dictionary); `semantic.json` escrito à mão. |
| `animations/` | 14 receitas **originais** de movimento/interação. |
| `effects/` | 2 efeitos originais: `halftone` (canvas + CSS) e `mesh-gradient`. |
| `ui-components/` | `color-ramp-card`, `font-specimen-card`. |
| `integrations/` | `external.json` (bibliotecas, kits, sites, ferramentas e modelos de terceiros — referenciados, não copiados) e `style-dictionary/` (configuração testada). |
| `ai-skills/` | Skill de agente para esta biblioteca + referências a skills externas. |
| `sources/` | `publications.json` (o que foi analisado, acesso e limites) e `inbox.json` (fila de novos links). |
| `catalog/` | Aplicativo web estático: busca, filtros, demos ao vivo, paletas, testador de fontes, favoritos, claro/escuro, exportações, **EN/PT**. |
| `i18n/` | `pt.json`: traduções para português das entradas do registro. |
| `examples/` | `landing.html`: uma página feita só com recursos da biblioteca. |
| `tools/` | `build.mjs`, `test.mjs`, `browser-test.cjs`, `lookup.mjs`, `verify-swatches.py`, `color.mjs`. |
| `licenses/` | Resumo das licenças por classe de recurso. |
| `shaders/` | 1 shader WebGL **original**: `fluid-gradient` (feito para pouca energia/GPU fraca). |
| `3d-models/ icons/ assets/ templates/` | Reservadas: nenhum recurso original desse tipo ainda. |

## Usar em outro projeto
```html
<link rel="stylesheet" href="/caminho/resource-library/design-tokens/tokens.css">
<link rel="stylesheet" href="/caminho/resource-library/design-tokens/fonts.css">
<html data-theme="light">  <!-- ou "dark"; o padrão segue prefers-color-scheme -->
```
Tailwind: `presets: [require('/caminho/resource-library/design-tokens/tailwind.preset.cjs')]`.
Movimento: copie `animations/<nome>/recipe.css` (+ `.js`) e a marcação de `demo.html`.
Ou peça ao seu agente: *"use a resource-library; aplique `anim.tabs-sliding` na minha página de preços"*.

## Níveis de confiança
`origin`: `original-implementation` (escrito aqui, MIT) · `transcribed-from-image` (dados lidos de imagens de publicações e conferidos) · `image-claim` (o autor da publicação afirma; não verificado) · `third-party-reference` (só link, nunca copiado).
`status`: `ready` (pronto) · `needs-setup` (requer instalação) · `reference-only` (só referência).

## Adicionar links novos (X, GitHub, YouTube, Instagram, Dribbble, Behance, CodePen, Figma, sites…)
Acrescente uma linha em `sources/inbox.json` (ou use **+ Adicionar fonte** no catálogo) e peça ao agente para "processar a fila da biblioteca". Veja `documentation/ADDING-SOURCES.pt-BR.md`.
