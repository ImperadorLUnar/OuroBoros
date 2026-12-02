"""Gera documentation/RESOURCE-LIBRARY-GUIDE.html a partir de registry.json e sources/publications.json.
Depois rode: node tools/print-guide.cjs  (gera o PDF)."""
import json, html, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + '/'
reg = json.load(open(ROOT + 'registry.json'))
R = reg['resources']
pubs = json.load(open(ROOT + 'sources/publications.json'))['publications']
E = lambda s: html.escape(str(s))

def cnt(f):
    d = {}
    for x in R:
        k = f(x); d[k] = d.get(k, 0) + 1
    return d

types = cnt(lambda x: x['type'])
status = cnt(lambda x: x['status'])
pricing = cnt(lambda x: x.get('pricing'))
cost = cnt(lambda x: x.get('cost_class'))
n = len(R)
n_pub = len(pubs)

TYPE_GROUPS = [
    ('Cores e gradientes', ['color-palette', 'color-ramp', 'gradient'], 'Paletas, rampas 50–900 com HEX/RGB/HSL/OKLCH e gradientes com paradas HEX.'),
    ('Tipografia', ['font', 'font-pairing'], 'Fontes (OFL, ITF FFL e fontes de marca só como referência) e combinações prontas.'),
    ('Movimento, efeitos e shader (originais)', ['animation', 'effect', 'shader'], 'Receitas de CSS/JS e um shader WebGL escritos do zero, com fallback para movimento reduzido.'),
    ('Componentes e sistemas (originais)', ['ui-component', 'design-system'], 'Dois componentes e o sistema de tokens claro/escuro.'),
    ('Bibliotecas de terceiros', ['library'], 'Pacotes npm listados com licença e tamanho estimado. Não são copiados: instale no projeto.'),
    ('Kits de UI e sites', ['ui-kit', 'website', 'design-tool'], 'Kits de componentes, sites de referência e ferramentas de design. Muitos têm camada paga.'),
    ('Ferramentas, skills, apps e modelos de IA', ['tool', 'ai-skill', 'ai-model', 'asset', 'app', 'prompt-pack'], 'Ferramentas de linha de comando, 17 skills de agentes (instruções que rodam com as permissões do seu agente), um aplicativo completo (Garimpo), um pacote de prompts, modelos de IA e um ativo referenciado (sem arquivos).'),
]

def pub_rows():
    rows = []
    for p in pubs:
        rows.append(f"<tr><td>{E(p['author'])}</td><td>{E(p.get('posted',''))}</td><td>{E(p.get('type',''))}</td><td class='small'>{E(p.get('summary',''))}</td></tr>")
    return '\n'.join(rows)

def tg_rows():
    rows = []
    for title, ts, desc in TYPE_GROUPS:
        total = sum(types.get(t, 0) for t in ts)
        rows.append(f"<tr><td><strong>{E(title)}</strong></td><td class='num'>{total}</td><td class='small'>{E(desc)}</td></tr>")
    return '\n'.join(rows)

CSS = """
@page { size: A4; margin: 18mm 16mm 18mm 16mm; }
* { box-sizing: border-box; }
body { font-family: 'Inter', 'DejaVu Sans', Arial, sans-serif; color: #1f1e1c; font-size: 10.5pt; line-height: 1.5; margin: 0; }
h1 { font-size: 24pt; margin: 0 0 6pt; color: #1f1e1c; letter-spacing: -0.01em; }
h2 { font-size: 16pt; margin: 0 0 8pt; padding-bottom: 4pt; border-bottom: 2px solid #3a4fd1; color: #1f1e1c; page-break-after: avoid; }
h3 { font-size: 12pt; margin: 14pt 0 4pt; color: #3245ac; page-break-after: avoid; }
p { margin: 0 0 7pt; }
.section { page-break-before: always; }
.section:first-of-type { page-break-before: auto; }
.cover { height: 250mm; display: flex; flex-direction: column; justify-content: center; page-break-after: always; }
.cover .kicker { font-size: 11pt; color: #3a4fd1; letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 14pt; }
.cover .sub { font-size: 14pt; color: #545250; max-width: 150mm; margin-top: 10pt; }
.cover .meta { margin-top: 60pt; font-size: 9.5pt; color: #6d6c67; }
.box { border-left: 4px solid #3a4fd1; background: #f3f5fd; padding: 8pt 12pt; margin: 10pt 0; border-radius: 0 6pt 6pt 0; page-break-inside: avoid; }
.warn { border-left-color: #c23b3b; background: #fbeeee; }
.ok { border-left-color: #6e8a6a; background: #eef6ec; }
table { width: 100%; border-collapse: collapse; margin: 6pt 0 10pt; font-size: 9.5pt; page-break-inside: auto; }
tr { page-break-inside: avoid; }
th, td { text-align: left; vertical-align: top; padding: 4pt 6pt; border-bottom: 1px solid #e4e2dc; }
th { background: #f0efea; font-weight: 600; }
td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
.small { font-size: 9pt; color: #545250; }
code, pre, .mono { font-family: 'JetBrains Mono', 'DejaVu Sans Mono', monospace; }
code { font-size: 9pt; background: #f0efea; padding: 0 3pt; border-radius: 3pt; }
pre { background: #1f1e1c; color: #f3f1ec; padding: 8pt 10pt; border-radius: 6pt; font-size: 8.5pt; line-height: 1.45; white-space: pre-wrap; page-break-inside: avoid; }
pre .c { color: #9a958a; }
.tree { font-size: 8.5pt; line-height: 1.35; background: #faf9f6; color: #1f1e1c; border: 1px solid #e4e2dc; padding: 8pt 10pt; border-radius: 6pt; white-space: pre; page-break-inside: avoid; }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8pt; margin: 8pt 0 12pt; }
.kpi { border: 1px solid #e4e2dc; border-radius: 8pt; padding: 8pt; text-align: left; }
.kpi b { display: block; font-size: 18pt; color: #3a4fd1; }
.kpi span { font-size: 8.5pt; color: #545250; }
.toc a { color: #1f1e1c; text-decoration: none; }
.toc li { margin: 3pt 0; }
ol, ul { margin: 4pt 0 8pt 16pt; padding: 0; }
li { margin: 2pt 0; }
.pill { display: inline-block; font-size: 8pt; padding: 1pt 6pt; border-radius: 99pt; background: #ecebe6; margin-right: 3pt; }
"""

def cmd(title, lines, note=''):
    body = '\n'.join(lines)
    out = f"<h3>{E(title)}</h3><pre>{E(body)}</pre>"
    if note: out += f"<p class='small'>{E(note)}</p>"
    return out

html_doc = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Guia da Biblioteca de Recursos</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap">
<style>{CSS}</style></head><body>

<section class="cover">
  <div class="kicker">Guia completo · versão 7</div>
  <h1>Biblioteca de Recursos de Design e Desenvolvimento Web</h1>
  <p class="sub">Um acervo organizado de paletas, fontes, animações, componentes, bibliotecas e ferramentas, com licenças conferidas, exemplos testados e instruções para pessoas e agentes de IA.</p>
  <div class="meta">Catálogo com {n} entradas · {n_pub} publicações analisadas · 2 de dezembro de 2026<br>
  Pasta: <code>resource-library/</code> · Branch: <code>ccr-ba73fa26-u774hg</code><br>
  Documento gerado a partir dos dados do repositório. Os números deste guia vêm de <code>registry.json</code> e <code>sources/publications.json</code>.</div>
</section>

<section class="section">
<h2>Sumário</h2>
<ol class="toc">
  <li>Por que a biblioteca existe</li>
  <li>O que ela contém</li>
  <li>Como os dados são organizados e o que significam</li>
  <li>Estrutura de pastas</li>
  <li>Como usar: catálogo, projetos e agentes de IA</li>
  <li>Comandos</li>
  <li>Possibilidades de uso (exemplos concretos)</li>
  <li>Licenças e cuidados obrigatórios</li>
  <li>Desempenho, acessibilidade e dispositivos fracos</li>
  <li>Verificação e testes</li>
  <li>Como adicionar novas fontes</li>
  <li>Limites conhecidos e o que não foi feito</li>
  <li>Manutenção, idioma e próximos passos</li>
  <li>Glossário</li>
  <li>Apêndice A · Publicações analisadas</li>
  <li>Apêndice B · Referências de arquivos</li>
</ol>
</section>

<section class="section">
<h2>1. Por que a biblioteca existe</h2>
<p>Recursos bons para design e desenvolvimento web aparecem o tempo todo em publicações: uma paleta num carrossel, uma fonte citada numa lista, uma animação num vídeo de 20 segundos. O problema é que eles se perdem. Quando é preciso usar um deles num projeto real, surgem perguntas que as publicações não respondem: a licença permite uso comercial? a fonte é gratuita de verdade? a animação funciona em celular fraco? qual é a biblioteca de verdade por trás do vídeo?</p>
<p>A biblioteca foi criada para resolver isso de forma sistemática. Em vez de guardar links soltos, ela:</p>
<ul>
  <li><strong>Investiga</strong> cada publicação (texto, imagens, repositórios, licenças e páginas de preço), sem depender de memória.</li>
  <li><strong>Registra</strong> cada recurso com origem, autor, licença, custo, dependências e status, em um formato que pessoas e agentes de IA conseguem consultar.</li>
  <li><strong>Implementa</strong> o que pode ser implementado com segurança: receitas originais de movimento, componentes, tokens e exemplos, com testes.</li>
  <li><strong>Deixa claro o que é o quê</strong>: o que é código original, o que é dado transcrito de imagem, o que é afirmação de um autor e o que é só referência.</li>
  <li><strong>Protege o usuário</strong>: não copia código de terceiros sem licença, não usa fontes proprietárias, sinaliza restrições e riscos de segurança, e nunca altera projetos existentes sem pedido.</li>
</ul>
<div class="box"><strong>Em uma frase:</strong> é um arquivo de referência pessoal, consultável por pessoas e por agentes, que transforma recursos espalhados em decisões de projeto com licença, custo e instruções de uso.</div>
<h3>Princípios de projeto</h3>
<ul>
  <li><strong>Arquivos são a fonte da verdade.</strong> O que importa está em arquivos versionados, não na memória de uma conversa.</li>
  <li><strong>Independente de projetos.</strong> Nada aqui depende de um projeto específico; você copia ou referencia só o necessário.</li>
  <li><strong>Sem dependências de execução.</strong> Os scripts usam Node 18+ puro; o catálogo é HTML, CSS e JavaScript estáticos.</li>
  <li><strong>Transparência de origem.</strong> Cada dado diz de onde veio e quão verificado está.</li>
  <li><strong>Leve por padrão.</strong> Pensada para celulares de entrada e computadores fracos; itens pesados são marcados.</li>
</ul>
</section>

<section class="section">
<h2>2. O que ela contém</h2>
<div class="kpis">
  <div class="kpi"><b>{n}</b><span>entradas no catálogo</span></div>
  <div class="kpi"><b>{n_pub}</b><span>publicações analisadas</span></div>
  <div class="kpi"><b>{status.get('ready',0)}</b><span>prontas para uso imediato</span></div>
  <div class="kpi"><b>{pricing.get('free',0)}</b><span>de uso gratuito</span></div>
</div>
<table>
  <tr><th>Grupo</th><th class="num">Entradas</th><th>O que é</th></tr>
  {tg_rows()}
</table>
<h3>Recursos originais (escritos aqui)</h3>
<ul>
  <li><strong>15 receitas de movimento e interação</strong> (<code>animations/</code>): abas deslizantes, toast, dropdown, modal, toggle, acordeão, skeleton, tremor de erro, check de sucesso, números animados, troca de texto, tilt 3D, bottom sheet, carrossel com scroll-snap e botão com compressão e anel de impacto (squash &amp; stretch).</li>
  <li><strong>3 efeitos</strong> (<code>effects/</code>): <code>halftone</code> (converte qualquer imagem em pontos), <code>mesh-gradient</code> (fundo de gradiente em malha, com modo estático) e <code>glass-surface</code> (vidro fosco "liquid glass" em CSS puro, com fallback opaco para quem pede menos transparência).</li>
  <li><strong>1 shader WebGL</strong> (<code>shaders/</code>): <code>fluid-gradient</code>, um gradiente fluido que renderiza em fração do tamanho, limita o FPS, pausa fora da tela, desenha um único quadro com movimento reduzido e cai para um gradiente CSS sem WebGL.</li>
  <li><strong>2 componentes</strong> (<code>ui-components/</code>): cartão de rampa de cor e cartão de espécime de fonte.</li>
  <li><strong>Cores e gradientes transcritos</strong>: 8 paletas, 43 rampas e 30 gradientes (incluindo 10 colormaps científicos verificados contra matplotlib e seaborn).</li>
  <li><strong>Sistema de tokens</strong> (<code>design-tokens/</code>): variáveis CSS claras e escuras, papéis semânticos com contraste WCAG verificado, escalas de espaçamento, raio, movimento e sombra, e preset do Tailwind.</li>
  <li><strong>Catálogo web</strong> (<code>catalog/</code>) e <strong>ferramentas</strong> (<code>tools/</code>), além de skill para agentes (<code>ai-skills/</code>).</li>
</ul>
<h3>Recursos de terceiros (referenciados, não copiados)</h3>
<p>Bibliotecas npm, kits de UI, sites, ferramentas de linha de comando, modelos de IA e uma coleção de transições. Cada um tem sua licença, seu preço e seu status registrados. Para usá-los, você instala no projeto de destino, depois de ler o pacote.</p>
<h3>Distribuição por situação</h3>
<table>
  <tr><th>Situação</th><th class="num">Entradas</th><th>Significado</th></tr>
  <tr><td>ready</td><td class="num">{status.get('ready',0)}</td><td>Pode ser usado agora (original, dado conferido ou fonte livre).</td></tr>
  <tr><td>needs-setup</td><td class="num">{status.get('needs-setup',0)}</td><td>Exige instalação, conta ou leitura de termos antes do uso.</td></tr>
  <tr><td>reference-only</td><td class="num">{status.get('reference-only',0)}</td><td>Só para consulta: fontes proprietárias de marcas, itens sem arquivos disponíveis.</td></tr>
</table>
<h3>Distribuição por preço</h3>
<table>
  <tr><th>Preço</th><th class="num">Entradas</th></tr>
  <tr><td>free (gratuito)</td><td class="num">{pricing.get('free',0)}</td></tr>
  <tr><td>freemium (gratuito com camada paga)</td><td class="num">{pricing.get('freemium',0)}</td></tr>
  <tr><td>paid (pago)</td><td class="num">{pricing.get('paid',0)}</td></tr>
  <tr><td>proprietary (fontes de marca)</td><td class="num">{pricing.get('proprietary',0)}</td></tr>
  <tr><td>unknown ou outros</td><td class="num">{pricing.get('unknown',0) + pricing.get('free (Pro skill paid)',0)}</td></tr>
</table>
</section>

<section class="section">
<h2>3. Como os dados são organizados e o que significam</h2>
<p>Cada entrada do <code>registry.json</code> tem os mesmos campos principais. Entender esses campos é a forma mais rápida de decidir se um recurso serve ao seu projeto.</p>
<table>
  <tr><th>Campo</th><th>O que significa</th></tr>
  <tr><td><code>id</code></td><td>Identificador único, com prefixo por tipo (<code>anim.</code>, <code>fx.</code>, <code>lib.</code>, <code>kit.</code>, <code>site.</code>, <code>model.</code>, <code>color.</code>, <code>gradient.</code>, <code>font.</code>, <code>pair.</code>, <code>system.</code>, <code>ui.</code>, <code>tool.</code>, <code>asset.</code>).</td></tr>
  <tr><td><code>type</code> · <code>category</code></td><td>Tipo do recurso e área (cores, tipografia, movimento, integrações…).</td></tr>
  <tr><td><code>status</code></td><td>Situação de uso: <em>ready</em>, <em>needs-setup</em> ou <em>reference-only</em>.</td></tr>
  <tr><td><code>origin</code></td><td>De onde veio: <em>original-implementation</em> (escrito aqui), <em>transcribed-from-image</em> (valores lidos de imagens e conferidos), <em>image-claim</em> (afirmação do autor, não verificada), <em>third-party-reference</em> (só link).</td></tr>
  <tr><td><code>verification</code></td><td>Como foi conferido: por exemplo <em>tested-in-chromium</em>, <em>pixel-cross-checked</em>, <em>verified-from-repo</em>, <em>verified-license-file</em>.</td></tr>
  <tr><td><code>license</code></td><td>SPDX (<code>spdx</code>), classe (<code>class</code>), uso comercial (<code>commercial_use</code>: true, false ou null) e notas com as condições.</td></tr>
  <tr><td><code>pricing</code> · <code>cost_class</code></td><td>Preço (free, freemium, paid, proprietary) e custo computacional (light, moderate, heavy).</td></tr>
  <tr><td><code>dependencies</code> · <code>files</code></td><td>Ids de outras entradas necessárias e caminhos dos arquivos neste repositório. Entradas de terceiros não têm arquivos, de propósito.</td></tr>
  <tr><td><code>alternative_to</code></td><td>Recurso original que pode substituir uma biblioteca pesada (ex.: <code>anim.bottom-sheet</code> no lugar de <code>lib.vaul</code>).</td></tr>
  <tr><td><code>i18n.pt</code></td><td>Tradução para português da descrição, aplicações e notas.</td></tr>
  <tr><td><code>reduced_motion</code> · <code>mobile_ok</code></td><td>Se a receita respeita <code>prefers-reduced-motion</code> e se funciona em celular.</td></tr>
</table>
<div class="box warn"><strong>Atenção com a classe de licença.</strong> Campos como <code>open-source</code> com <code>commercial_use: true</code> não dispensam a leitura das notas. Entradas com <code>restricted</code>, <code>source-available</code>, <code>free-with-conditions</code>, <code>free+paid</code> ou <code>mixed</code> trazem condições que precisam ser repassadas ao usuário final do seu projeto.</div>
<h3>Custo computacional</h3>
<table>
  <tr><th>Classe</th><th class="num">Entradas</th><th>Como interpretar</th></tr>
  <tr><td>light</td><td class="num">{cost.get('light',0)}</td><td>CSS puro, animação só com transform/opacity, bibliotecas pequenas e sem dependências.</td></tr>
  <tr><td>moderate</td><td class="num">{cost.get('moderate',0)}</td><td>Bibliotecas de UI completas ou efeitos com mais camadas de pintura.</td></tr>
  <tr><td>heavy</td><td class="num">{cost.get('heavy',0)}</td><td>Dependem de GPU, de muita memória ou de ferramentas de renderização (3D, IA, vídeo).</td></tr>
</table>
<p class="small">Para bibliotecas de terceiros, a classe de custo é uma <strong>estimativa</strong> a partir de tamanho e papel no projeto (campo <code>cost_basis</code>). Meça no projeto de destino antes de prometer desempenho.</p>
</section>

<section class="section">
<h2>4. Estrutura de pastas</h2>
<p>A raiz da biblioteca fica em <code>resource-library/</code>, fora de qualquer projeto. Pastas marcadas com (vazia) estão reservadas para expansões futuras.</p>
<pre class="tree">resource-library/
├── README.md · README.pt-BR.md        leitura inicial (EN e PT)
├── AGENTS.md · AGENTS.pt-BR.md        instruções para agentes de IA (leia antes de usar)
├── registry.json                      catálogo de tudo (gerado)
├── LICENSE                            MIT (código original desta biblioteca)
│
├── catalog/                           catálogo visual (abra catalog/index.html)
│   ├── index.html · app.css · app.js  interface
│   ├── i18n.js                        textos da interface (EN/PT)
│   └── data.js · data-detail.js · data-pt.js   dados carregados sob demanda (gerados)
│
├── colors/                            fontes das paletas (JSON)
│   ├── volkan-clean-palette.json · arklink-palette.json
│   ├── abu-gradients.json · yassine-gradient-palettes.json
│   ├── damini-font-color-pairs.json · scientific-colormaps.json
│   └── metal-gradients.json · monablizuiux-palettes.json
├── typography/fonts.json              32 fontes + combinações
├── design-tokens/                     tokens (gerados) e semantic.json (escrito à mão)
│   ├── tokens.css · fonts.css · tokens.json · tokens.dtcg.json
│   ├── tailwind.preset.cjs · palettes.generated.json
│   └── dist/sd/                       saída do Style Dictionary (CSS, SCSS, JS)
├── animations/                        14 receitas originais (recipe.css, recipe.js, demo.html)
│   └── recipes.json
├── effects/                           3 efeitos originais (halftone, mesh-gradient, glass-surface)
├── shaders/                           1 shader WebGL original (fluid-gradient)
├── ui-components/                     color-ramp-card, font-specimen-card, components.json
├── systems/                           notas sobre sistemas de design
├── integrations/
│   ├── external.json                  terceiros: bibliotecas, kits, sites, ferramentas, modelos
│   └── style-dictionary/              configuração testada (npm install --ignore-scripts)
├── ai-skills/resource-library/SKILL.md   skill para agentes usarem esta biblioteca
├── examples/landing.html              página feita só com recursos da biblioteca
├── i18n/pt.json                       traduções para português (fonte manual)
├── licenses/LICENSES.md               licenças por grupo de recurso
├── sources/
│   ├── publications.json              publicações analisadas, acesso e limites
│   └── inbox.json                     fila de novos links
├── documentation/
│   ├── REPORT.md                      relatório técnico de todas as rodadas
│   ├── ADDING-SOURCES.md · .pt-BR.md  como adicionar fontes
│   └── RESOURCE-LIBRARY-GUIDE.pdf     este guia
├── tools/                             build.mjs · test.mjs · browser-test.cjs · lookup.mjs
│                                      verify-swatches.py · color.mjs
├── 3d-models/ icons/ assets/ templates/   (vazias, reservadas)
</pre>
<h3>Arquivos que não devem ser editados à mão</h3>
<p><code>registry.json</code>, <code>design-tokens/tokens.css</code> e demais arquivos de <code>design-tokens/</code> (exceto <code>semantic.json</code>), <code>catalog/data*.js</code> e <code>design-tokens/dist/</code> são <strong>gerados</strong>. Edite as fontes (JSON em <code>colors/</code>, <code>typography/</code>, <code>animations/</code>, <code>integrations/external.json</code>, <code>i18n/pt.json</code> e <code>design-tokens/semantic.json</code>) e rode <code>node tools/build.mjs</code>.</p>
</section>

<section class="section">
<h2>5. Como usar</h2>
<h3>5.1 Consultar o catálogo</h3>
<ol>
  <li>Abra <code>catalog/index.html</code> direto no navegador (funciona por <code>file://</code>), ou sirva a pasta com um servidor local.</li>
  <li>Use a busca (tecla <kbd>/</kbd> foca o campo), os filtros laterais (tipo, licença, custo, preço, situação e tags) e os favoritos.</li>
  <li>Clique em um card para abrir os detalhes: demo ao vivo, código (CSS, JS, HTML), paleta com cópia de HEX, testador de fonte, licença, origem e instalação.</li>
  <li>Use o seletor <strong>EN | PT</strong> no cabeçalho. A escolha fica salva; <code>?lang=pt</code> na URL força o português.</li>
  <li>Exporte o registro filtrado (JSON ou CSV), os tokens (CSS ou JSON) ou os favoritos.</li>
</ol>
<h3>5.2 Ver no celular</h3>
<p>O celular precisa estar na mesma rede Wi-Fi que o computador:</p>
<pre>python3 -m http.server 8080 -d resource-library
# no celular, abra:  http://IP_DO_COMPUTADOR:8080/catalog/</pre>
<p class="small">Arquivos abertos por <code>file://</code> não funcionam no celular. Em alguns navegadores, o botão de copiar só funciona em HTTPS ou localhost.</p>
<h3>5.3 Usar tokens e cores em um projeto</h3>
<pre>&lt;link rel="stylesheet" href="/caminho/resource-library/design-tokens/tokens.css"&gt;
&lt;link rel="stylesheet" href="/caminho/resource-library/design-tokens/fonts.css"&gt;   &lt;!-- Google Fonts, display=swap --&gt;
&lt;html data-theme="light"&gt;   &lt;!-- ou "dark"; sem atributo, segue prefers-color-scheme --&gt;

/* uso */
.botao {{ background: var(--accent); color: var(--accent-ink); border-radius: var(--radius-pill); }}
.hero  {{ background: var(--grad-ember-glow); }}           /* gradiente abu */
.card  {{ background: var(--yg-mint-breeze-100); }}       /* rampa Yassine */</pre>
<p>Papéis semânticos disponíveis: <code>--bg</code>, <code>--surface</code>, <code>--surface-2</code>, <code>--surface-3</code>, <code>--border</code>, <code>--ink</code>, <code>--ink-muted</code>, <code>--accent</code>, <code>--accent-ink</code>, <code>--accent-2</code>, <code>--success</code>, <code>--warning</code>, <code>--danger</code>, <code>--info</code>. Nomes das rampas: <code>--v-*</code> (Volkan), <code>--ark-*</code> (Arklink), <code>--yg-*</code> (Yassine), <code>--dm-*</code> (Damini), <code>--grad-*</code> (abu), <code>--cm-*</code> (colormaps), <code>--metal-*</code> (metais), <code>--mz-*</code> (MONABLIZUIUX).</p>
<h3>5.4 Usar com Tailwind CSS</h3>
<pre>// tailwind.config.js
module.exports = {{
  presets: [require('/caminho/resource-library/design-tokens/tailwind.preset.cjs')],
  content: ['./src/**/*.{{html,js,jsx,ts,tsx}}'],
}}</pre>
<h3>5.5 Copiar uma animação</h3>
<ol>
  <li>Escolha a receita em <code>animations/&lt;nome&gt;/</code> (ex.: <code>tabs-sliding</code>).</li>
  <li>Copie <code>recipe.css</code> e, se existir, <code>recipe.js</code> para o projeto.</li>
  <li>Use a marcação de <code>demo.html</code> como ponto de partida.</li>
  <li>Teste no navegador: interação, console sem erros, largura de celular e <code>prefers-reduced-motion</code>.</li>
</ol>
<h3>5.6 Usar componentes e efeitos</h3>
<p><code>ui-components/color-ramp-card</code> e <code>font-specimen-card</code> exportam funções (<code>renderRamp</code>, <code>renderSpecimen</code>) que recebem um elemento e os dados. Os efeitos <code>fx.halftone</code> e <code>fx.mesh-gradient</code> têm marcação e JS próprios em <code>effects/</code>.</p>
<h3>5.7 Instalar bibliotecas de terceiros</h3>
<p>Entradas <code>lib.*</code>, <code>kit.*</code> e <code>tool.*</code> têm o campo <code>install</code>. Antes de instalar:</p>
<ol>
  <li>Leia o campo <code>license</code> e as notas (<code>i18n.pt.license_notes</code>).</li>
  <li>Verifique o campo <code>alternative_to</code>: há uma versão original, sem dependência, para alguns casos.</li>
  <li>Instale dentro do projeto de destino, nunca dentro desta biblioteca.</li>
</ol>
<h3>5.8 Usar com agentes de IA</h3>
<p>Peça ao agente que leia <code>AGENTS.md</code> (ou <code>AGENTS.pt-BR.md</code>) primeiro. Exemplos de pedidos que funcionam:</p>
<ul>
  <li><em>"Use a paleta do recurso X no meu site e deixe o accent em indigo."</em></li>
  <li><em>"Implemente a animação de abas deslizantes na tela de configurações, respeitando movimento reduzido."</em></li>
  <li><em>"Liste as bibliotecas de tabela que são MIT e leves."</em></li>
  <li><em>"Audite minha UI contra o visual genérico de IA com o unslop-anything."</em></li>
  <li><em>"Processe a fila da biblioteca (sources/inbox.json)."</em></li>
</ul>
<div class="box"><strong>Regra de ouro para agentes:</strong> não altere projetos existentes sem pedido, não copie código de terceiros sem licença, não use fontes <em>reference-only</em>, e informe as condições de licença antes de usar um recurso comercialmente.</div>
<h3>5.9 Instalar a skill em um projeto</h3>
<p>A skill fica em <code>ai-skills/resource-library/SKILL.md</code>. Para instalar em um projeto, copie a pasta para <code>&lt;projeto&gt;/.claude/skills/</code>. Faça isso só quando você pedir.</p>
</section>

<section class="section">
<h2>6. Comandos</h2>
<p>Todos os comandos rodam a partir da pasta <code>resource-library/</code>. Requisitos: Node.js 18 ou superior; Python 3 com Pillow (apenas para a verificação de cores); Playwright com Chromium (apenas para os testes de navegador).</p>
{cmd('Gerar os arquivos a partir das fontes', ['node tools/build.mjs'], 'Regenera registry.json, design tokens, dados do catálogo e os arquivos de dados divididos. Pode ser rodado várias vezes com o mesmo resultado.')}
{cmd('Testes estáticos', ['node tools/test.mjs'], 'Verifica paletas contra o OKLCH impresso, contraste WCAG dos papéis semânticos, integridade do registro, licenças, saída do Style Dictionary, traduções e tamanho dos dados. Sai com código 1 se algo falhar. Última execução: 8.154 verificações, todas aprovadas.')}
{cmd('Testes de navegador', ['node tools/browser-test.cjs', 'node tools/browser-test.cjs --shots pasta/capturas'], 'Abre o catálogo no Chromium, testa busca, filtros, favoritos, tema, idioma, cada demo ao vivo, leitor de tela (aria), reduced motion e largura de celular de 360 px. Com --shots, salva capturas. Última execução: 82 verificações, todas aprovadas.')}
{cmd('Consultar o registro', [
  'node tools/lookup.mjs --q "abas"                       # busca por texto',
  'node tools/lookup.mjs --q "abas" --lang pt             # busca e resultados em português',
  'node tools/lookup.mjs --type animation --cost light    # só animações leves',
  'node tools/lookup.mjs --type font --commercial --status ready',
  'node tools/lookup.mjs --id system.clean-product --deps # entrada + dependências',
  'node tools/lookup.mjs --type library --json            # saída em JSON para ferramentas'],
  'Filtros: --q, --type, --category, --tag, --cost, --status, --commercial, --id, --deps, --json, --lang.')}
{cmd('Conferir cores transcritas contra as imagens originais', [
  'python3 -I tools/verify-swatches.py pasta/com/imagens/baixadas',
  '# arquivos esperados: abu_uiuxdesign_N.jpg, YassineZaanouni_N.jpg, UxDamini__N.jpg,',
  '#                     aecyydesign_N.jpg, MONABLIZUIUX_N.jpg'],
  'As imagens das publicações não ficam no repositório. Baixe-as pelo espelho público da publicação e aponte a pasta. Última execução: 420 valores, 0 divergências.')}
{cmd('Style Dictionary (opcional)', [
  'cd integrations/style-dictionary',
  'npm install --ignore-scripts',
  'npm run build     # gera design-tokens/dist/sd/ (CSS, SCSS, JS, JSON)'],
  'Use --ignore-scripts: o pacote não precisa de scripts de instalação, e a flag evita que qualquer script rode.')}
{cmd('Servir o catálogo', ['python3 -m http.server 8080 -d resource-library', '# abra http://localhost:8080/catalog/'], 'Para celular, troque localhost pelo IP do computador na mesma rede.')}
{cmd('Auditar a UI de um projeto (ferramenta de terceiros, somente leitura)', ['npx unslop-anything detect ./src --platform web', 'npx unslop-anything detect --list-rules'], 'Revise o código do pacote antes. Não rode o instalador dele sem pedido, porque ele grava nas pastas de skills dos agentes.')}
{cmd('Transições do transitions.dev (terceiros, por projeto)', ['npx transitions-dev add --free --dir src/transitions', 'npx transitions-dev list'], 'Os gratuitos não exigem conta. Confira a versão: o npm (0.3.0) e o repositório (0.5.0) divergem.')}
<h3>Atalhos do catálogo</h3>
<table>
  <tr><th>Atalho</th><th>Ação</th></tr>
  <tr><td><kbd>/</kbd></td><td>Foca a busca</td></tr>
  <tr><td><kbd>Esc</kbd></td><td>Fecha o painel de detalhes</td></tr>
  <tr><td><kbd>Tab</kbd></td><td>Navega dentro do painel aberto (foco preso)</td></tr>
  <tr><td>Enter ou Espaço no ★</td><td>Favorita ou desfavorita</td></tr>
</table>
</section>

<section class="section">
<h2>7. Possibilidades de uso (exemplos concretos)</h2>
<p>Os exemplos abaixo usam apenas o que já está construído e testado.</p>
<h3>7.1 Trocar a paleta de um projeto</h3>
<p>Importe <code>tokens.css</code> e use os papéis semânticos. O modo escuro vem pronto. Resultado: o accent, o fundo e o texto mudam em um lugar só.</p>
<h3>7.2 Landing page com tipografia editorial</h3>
<p>Use o par <code>pair.editorial-clean</code> (Instrument Serif nos títulos, Inter no corpo). O arquivo <code>examples/landing.html</code> já combina abas de preço, acordeão, toast e tema escuro, e foi testado no navegador sem erros.</p>
<h3>7.3 Microinterações em um painel</h3>
<p>Para configurações e dashboards: <code>anim.tabs-sliding</code> para abas, <code>anim.skeleton-shimmer</code> para carregamento, <code>anim.toast</code> para confirmação de salvamento, <code>anim.number-roll</code> para indicadores numéricos.</p>
<h3>7.4 Interface para celular fraco</h3>
<p>Filtre por <code>--cost light --status ready</code>. Para gaveta inferior, use <code>anim.bottom-sheet</code> em vez de uma biblioteca de gavetas. Para listas longas, a referência é <code>lib.tanstack-virtual</code> (renderiza só as linhas visíveis).</p>
<h3>7.5 Fundo de hero com gradiente ou halftone</h3>
<p>Use <code>--grad-ember-glow</code> (gradiente abu) ou <code>fx.mesh-gradient</code> com o modo estático para poupar bateria. Para pontos estilo pôster, <code>fx.halftone</code> converte sua própria imagem.</p>
<h3>7.6 Escolher uma combinação de cor e fonte</h3>
<p>A paleta <code>palette.damini-font-color</code> associa cada cor a uma fonte do Google. Quatro rampas são idênticas às do Tailwind, o que é útil para saber de onde vem cada uma.</p>
<h3>7.7 Gerar tokens para outras plataformas</h3>
<p>O Style Dictionary transforma os tokens em CSS, SCSS e JS (<code>integrations/style-dictionary</code>). Os 140 valores de cor e os 28 papéis semânticos foram conferidos sem divergência.</p>
<h3>7.8 Pesquisar uma biblioteca antes de comprar</h3>
<p>Use <code>lookup --type library --q table --commercial</code> para listar bibliotecas de tabela com uso comercial. A página de detalhes mostra licença, dependências, tamanho estimado e notas de cada uma.</p>
<h3>7.9 Auditar um redesign contra o visual genérico</h3>
<p><code>tool.unslop-anything</code> (MIT) lê o código e aponta padrões como gradiente roxo e cartões aninhados. É somente leitura se você usar o modo <code>detect</code>. Ele encontrou um problema real de acessibilidade num demo desta biblioteca, que foi corrigido.</p>
<h3>7.10 Produção de vídeo e 3D (com cuidado)</h3>
<p>Há referências para Remotion, GSAP, Three.js, FFmpeg, Whisper e modelos de geração de imagem e vídeo. Essas entradas são <strong>referências com custo alto</strong>: exigem GPU, conta, instalação ou licença própria. Antes de usar, leia a seção 8.</p>
<h3>7.11 Gradiente vivo sem pesar no celular</h3>
<p><code>shader.fluid-gradient</code> usa WebGL com qualidade ajustável (<code>quality</code> 0,3 a 1), limite de FPS, pausa quando a aba ou o elemento saem de vista e um quadro único com movimento reduzido. Sem WebGL, cai para um gradiente CSS. É uma alternativa original e leve às bibliotecas pagas de shaders.</p>
<h3>7.12 Gradientes seguros para daltonismo</h3>
<p>Os 10 colormaps (<code>--cm-*</code>) foram feitos para leitura uniforme e, em sua maioria, para daltonismo. Use Viridis, Cividis, Magma ou Mako em gráficos e fundos de dados. Evite o Turbo (arco-íris) quando a acessibilidade importar.</p>
<h3>7.13 Vidro "liquid glass" sem WebGL</h3>
<p><code>fx.glass-surface</code> entrega o visual de vidro fosco só com CSS: desfoque, brilho que segue o ponteiro e, opcionalmente, refração de lente (Chromium). Cai para uma superfície opaca sem <code>backdrop-filter</code>, com <code>prefers-reduced-transparency</code> e com mais contraste. É a alternativa leve aos componentes de vidro em WebGL2 (<code>kit.liquid-glass</code>).</p>
<h3>7.14 Pedir uma nova fonte de pesquisa</h3>
<p>Coloque o link em <code>sources/inbox.json</code> (ou use <strong>+ Adicionar fonte</strong> no catálogo) e peça ao agente para processar a fila. O fluxo está descrito na seção 11.</p>
</section>

<section class="section">
<h2>8. Licenças e cuidados obrigatórios</h2>
<p>Esta biblioteca não concede licença sobre os recursos de terceiros. Ela registra as licenças e aponta as condições. Estes são os principais cuidados:</p>
<table>
  <tr><th>Recurso</th><th>Condição principal</th></tr>
  <tr><td>GSAP</td><td>Gratuito enquanto o usuário final não pagar pelo produto. Se houver cobrança, é preciso um plano Business. Não vale em ferramentas que concorram com o construtor visual do Webflow.</td></tr>
  <tr><td>Remotion</td><td>Gratuito para pessoas físicas, empresas de até 3 funcionários e organizações sem fins lucrativos. Acima disso, é preciso licença de empresa.</td></tr>
  <tr><td>Hunyuan3D-2</td><td>Não é código aberto. Não se aplica na União Europeia, no Reino Unido e na Coreia do Sul. Serviços com mais de 1 milhão de usuários ativos mensais precisam de licença separada.</td></tr>
  <tr><td>FLUX (modelos)</td><td>O código é Apache-2.0, mas o modelo FLUX.1 [dev] é de uso não comercial. Verifique a variante antes de usar.</td></tr>
  <tr><td>React Bits</td><td>MIT + Commons Clause: pode usar nos seus produtos, mas não pode vender o software em si.</td></tr>
  <tr><td>GPL/AGPL (ComfyUI, Blender MCP, plugin Scenario, Upscayl)</td><td>Copyleft. Obras derivadas e serviços podem ter obrigações de publicar o código.</td></tr>
  <tr><td>Fontes ITF FFL (General Sans, Satoshi)</td><td>Uso comercial liberado, mas não redistribua os arquivos. Use pelo link da Fontshare.</td></tr>
  <tr><td>Fontes de marca (Cursor, OpenAI, Anthropic, Google, xAI, Perplexity, Mistral, ElevenLabs)</td><td>Proprietárias, <em>reference-only</em>. Use a alternativa gratuita indicada.</td></tr>
  <tr><td>Paletas (Volkan, Arklink, abu, Yassine, Damini)</td><td>Os autores não declaram licença. Valores de cor são fatos, mas mantenha a atribuição. A identidade da marca Arklink não deve ser imitada.</td></tr>
  <tr><td>Halftone de 20 imagens da Califórnia</td><td>Não obtidas, sem licença declarada. Não estão na biblioteca.</td></tr>
  <tr><td>yt-dlp</td><td>A ferramenta é de domínio público, mas baixar conteúdo de terceiros pode violar termos e direitos. Não recomendado para material de referência de outros autores.</td></tr>
  <tr><td>onetake (skill de vídeo)</td><td><strong>Não é gratuito para uso comercial</strong> (PolyForm Noncommercial 1.0.0). Trabalho para clientes ou empresas exige a licença paga "Pro".</td></tr>
  <tr><td>Lemo-Opuscar (99 estilos de filme)</td><td>Licença por caminho: código MIT, filmes CC BY 4.0, docs e prompts CC BY-NC 4.0. Ficam de fora o personagem "Clawd" (da Anthropic), seis faixas de narração e logos/interfaces de terceiros.</td></tr>
  <tr><td>Nota Aberta (emissor de notas fiscais)</td><td>Desde 27/11/2026 o código é <strong>AGPL-3.0</strong> (ou licença comercial paga; antes era MIT): oferecer como serviço obriga a abrir o código. Pede o seu <strong>certificado A1</strong> e emite documentos fiscais reais: só com revisão do contador. Não é parecer jurídico ou tributário.</td></tr>
  <tr><td>AI Canvas Icons</td><td>Só o estilo Line é grátis (com crédito de uma linha); o uso comercial dele <strong>não foi verificado</strong>. Os outros estilos são Premium.</td></tr>
  <tr><td>animos, Details MCP</td><td>Serviços proprietários com plano grátis e plano pago; direitos comerciais e limites do plano grátis precisam ser conferidos nos termos.</td></tr>
  <tr><td>ZapFlow OS (CRM local para WhatsApp)</td><td>Software MIT com Termos de Uso próprios: você é o controlador de dados (LGPD); o modo QR code (Baileys) não é oficial e o número pode ser banido; escuta em 0.0.0.0 por padrão (use HOST=127.0.0.1); a IA envia o texto das conversas ao provedor escolhido; a pasta <code>data/</code> guarda banco, sessão e chave e nunca deve ser publicada. Só inspecionado, nunca executado. Não é parecer jurídico.</td></tr>
  <tr><td>Garimpo (prospecção por WhatsApp; produto separado do ZapFlow OS)</td><td>Software MIT, mas feito para prospecção <strong>fria</strong>: raspa o Google Maps (com contorno de captcha), pode usar um cliente de WhatsApp <strong>não oficial</strong> (Baileys) e uma skill manda a IA escrever "como uma pessoa real". Termos das plataformas, regras antispam e a LGPD podem se aplicar. A biblioteca só o cataloga; não o executa nem o recomenda para envio em massa. Não é parecer jurídico.</td></tr>
  <tr><td>Find Skills / CLI de skills</td><td>Os números do post conferem com o skills.sh, mas a página mostra um alerta "Warn" do Snyk que o post omite. Deixar um agente instalar skills sozinho amplia o risco de cadeia de suprimentos: aprove cada instalação.</td></tr>
  <tr><td>Skills de agentes de terceiros (10 do @BenjaminUIX)</td><td>São instruções que rodam com as permissões do seu agente: leia o SKILL.md e os scripts antes de instalar. O "AI Website Cloner" pode violar direitos autorais se usado em sites de outras pessoas.</td></tr>
  <tr><td>Colormaps científicos</td><td>Rótulos CC0, BSD-3 e Apache-2.0 vêm da publicação; só o BSD-3 do seaborn foi confirmado em arquivo de licença.</td></tr>
  <tr><td>Scrolltide, Scroll Shaders</td><td>Pagos; não presuma direito de reuso além do plano.</td></tr>
  <tr><td>Blender MCP</td><td>Executa Python arbitrário dentro do Blender. Salve o trabalho antes e não habilite em máquina com arquivos sensíveis sem isolamento.</td></tr>
</table>
<div class="box warn"><strong>Esta biblioteca não é um parecer jurídico.</strong> As leituras de licença foram feitas em 1º e 2 de dezembro de 2026, a partir de arquivos LICENSE, campos do npm e páginas públicas. Licenças e preços mudam. Para uso comercial relevante, confirme no fornecedor.</div>
</section>

<section class="section">
<h2>9. Desempenho, acessibilidade e dispositivos fracos</h2>
<p>O catálogo foi medido com o Lighthouse (versão 13.6) no Chromium, servido localmente, com emulação de celular e de computador.</p>
<table>
  <tr><th>Medição (celular, simulado)</th><th class="num">EN</th><th class="num">PT</th></tr>
  <tr><td>Desempenho</td><td class="num">94</td><td class="num">94</td></tr>
  <tr><td>Acessibilidade</td><td class="num">100</td><td class="num">100</td></tr>
  <tr><td>Boas práticas</td><td class="num">100</td><td class="num">100</td></tr>
  <tr><td>SEO</td><td class="num">100</td><td class="num">100</td></tr>
  <tr><td>First Contentful Paint · TBT · CLS</td><td class="num">2,5 s · 0 ms · 0,001</td><td class="num">2,5 s · 10 ms · 0,014</td></tr>
</table>
<h3>Como os dados foram divididos</h3>
<p>Para abrir rápido em celulares fracos, o catálogo carrega três arquivos sob demanda: <code>data.js</code> (cerca de 171 KB, só o necessário para a grade), <code>data-detail.js</code> (cerca de 372 KB, quando um painel é aberto) e <code>data-pt.js</code> (cerca de 85 KB, só com o português). Um teste mantém o primeiro arquivo abaixo de 200 KB. <strong>Esse limite está perto:</strong> o próximo crescimento do catálogo vai exigir paginação ou cards virtualizados. Com {n} cards, o desempenho no celular ficou um pouco abaixo da rodada anterior (97/96): o custo cresce com o tamanho do catálogo.</p>
<h3>Regras para o seu projeto</h3>
<ul>
  <li>Prefira <code>cost_class: light</code>. Animações devem usar apenas <code>transform</code> e <code>opacity</code>.</li>
  <li>Todas as receitas respeitam <code>prefers-reduced-motion</code>. Não remova esse fallback.</li>
  <li>Em efeitos caros (halftone, mesh com movimento, 3D), use o modo estático ou carregue sob demanda.</li>
  <li>Para bibliotecas de UI, prefira a alternativa original quando existir (<code>alternative_to</code>).</li>
  <li>Meça no seu projeto: os números de bibliotecas de terceiros são estimativas.</li>
</ul>
<div class="box"><strong>Limite da medição:</strong> o Lighthouse usa uma simulação de rede lenta e CPU limitada, não um aparelho real. Teste também em um celular real antes de publicar.</div>
</section>

<section class="section">
<h2>10. Verificação e testes</h2>
<p>A biblioteca tem três camadas de verificação (mais comparações com fontes oficiais quando elas existem). Nenhuma funcionalidade foi declarada concluída sem ser executada.</p>
<table>
  <tr><th>Camada</th><th>O que cobre</th><th class="num">Resultado</th></tr>
  <tr><td>Estática (<code>test.mjs</code>)</td><td>Paletas vs. OKLCH impresso, monotonia, contraste WCAG, registro, dependências, arquivos, licenças, traduções, Style Dictionary, tamanho dos dados</td><td class="num">8.551 aprovadas</td></tr>
  <tr><td>Navegador (<code>browser-test.cjs</code>)</td><td>Catálogo, cada demo ao vivo, idioma, favoritos, tema, acessibilidade, celular de 360 px, reduced motion</td><td class="num">82 aprovadas</td></tr>
  <tr><td>Imagens (<code>verify-swatches.py</code>)</td><td>420 valores de cor conferidos contra os pixels das imagens originais</td><td class="num">0 divergências</td></tr>
</table>
<h3>Como as cores foram conferidas</h3>
<ul>
  <li>Hex lidos de imagens foram amostrados pixel a pixel. Gradientes: cada parada foi encontrada ao longo do gradiente. Rampas: amostragem no centro de cada uma das 10 faixas.</li>
  <li>Para rampas com OKLCH impresso, a luminosidade, a cromaticidade e o matiz do passo base foram recalculados e batem com o impresso.</li>
  <li>Quatro rampas do Damini são idênticas às rampas padrão do Tailwind CSS (versão 3.4.19), e uma é igual à Indigo do Volkan. Elas foram marcadas como equivalentes, não tratadas como novas. Em outra publicação, a cor base de 10 de 13 rampas também coincide com tons do Tailwind.</li>
  <li>Os 10 colormaps científicos foram comparados com as bibliotecas oficiais (matplotlib e seaborn): 59 de 60 paradas idênticas; a diferença era uma leitura errada de imagem de baixa resolução, corrigida.</li>
  <li>Uma publicação prometia 24 paletas e continha 13 únicas, um cartão copiado de outro autor e 2 repetições. Isso foi registrado, não escondido.</li>
</ul>
<h3>O que os testes não cobrem</h3>
<ul>
  <li>Safari e Firefox: os testes de navegador rodam só no Chromium.</li>
  <li>Dispositivos reais: a largura de celular é emulada.</li>
  <li>Qualidade das traduções: a versão em português foi escrita com apoio de IA e não passou por revisão de um falante nativo. Recomenda-se revisão humana antes de publicar.</li>
  <li>Instalação e execução das bibliotecas de terceiros: só Style Dictionary e Lighthouse foram instalados e executados. Os modelos de IA e as ferramentas de 3D exigem GPU e contas que não estão disponíveis.</li>
</ul>
</section>

<section class="section">
<h2>11. Como adicionar novas fontes</h2>
<p>Qualquer link novo segue o mesmo fluxo, seja X, GitHub, YouTube, Instagram, Dribbble, Behance, CodePen, Figma ou site próprio.</p>
<ol>
  <li><strong>Enfileire</strong> o link em <code>sources/inbox.json</code> (ou pelo botão <strong>+ Adicionar fonte</strong>).</li>
  <li><strong>Investigue</strong> sem escrever nada: texto, mídia, site, repositório (clone raso em pasta temporária), licença e preço. Para o X, o espelho público <code>api.fxtwitter.com</code> entrega texto e mídia em JSON. Repositórios podem ser lidos por <code>raw.githubusercontent.com</code> e o registro npm.</li>
  <li><strong>Revise a segurança</strong> de qualquer código antes de executar: procure chamadas de rede, <code>child_process</code>, <code>eval</code> e gravações fora da pasta de trabalho.</li>
  <li><strong>Extraia</strong> os fatos e registre a origem. Cores lidas de imagem devem ser conferidas por pixel.</li>
  <li><strong>Implemente</strong> somente o que a licença permite. Se não for permissiva, escreva uma implementação original e registre <code>inspired_by</code>.</li>
  <li><strong>Registre</strong> nos arquivos de dados, em <code>sources/publications.json</code> e na tradução em <code>i18n/pt.json</code>.</li>
  <li><strong>Teste</strong>: <code>node tools/build.mjs</code>, <code>node tools/test.mjs</code>, <code>node tools/browser-test.cjs</code>.</li>
  <li><strong>Marque</strong> a linha da fila como <code>done</code>.</li>
</ol>
<div class="box warn"><strong>Evite duplicatas.</strong> Antes de adicionar, rode <code>node tools/lookup.mjs --q nome</code> e compare o link da publicação, o repositório e os valores hex. Muitas rampas e fontes já existem, inclusive iguais ao Tailwind.</div>
</section>

<section class="section">
<h2>12. Limites conhecidos e o que não foi feito</h2>
<ul>
  <li><strong>Não há versão publicada na internet.</strong> O catálogo funciona localmente ou pelo repositório clonado.</li>
  <li><strong>Imagens originais das publicações não estão no repositório</strong> (sem licença declarada), por isso a conferência de cores depende de baixá-las de novo.</li>
  <li><strong>Gradientes:</strong> as paradas são espaçadas uniformemente, porque as imagens não informam posições. É uma estimativa.</li>
  <li><strong>Vídeos das publicações</strong> não foram decodificados. Respostas e comentários não são legíveis pelo espelho usado.</li>
  <li><strong>Publicações citadas</strong> dentro de outras (por exemplo, um artigo do X citado) não foram analisadas.</li>
  <li><strong>Pastas vazias:</strong> <code>3d-models/</code>, <code>icons/</code>, <code>assets/</code> e <code>templates/</code> estão reservadas. Recursos desses tipos citados nas publicações foram só referenciados. A pasta <code>shaders/</code> tem um único shader original.</li>
  <li><strong>Shader:</strong> testado no Chromium com renderização por software; o comportamento em GPUs reais e em navegadores de celular não foi testado.</li>
  <li><strong>Skills, bibliotecas e aplicativos de terceiros:</strong> só README e LICENSE foram lidos; nenhum SKILL.md ou script foi revisado e nada foi instalado. O Garimpo foi inspecionado somente para leitura (README, dependências, Docker, scripts, skills) e <strong>nunca executado</strong>.</li>
  <li><strong>Avisos jurídicos</strong> sobre prospecção, raspagem e WhatsApp são gerais; não substituem parecer de quem entende da lei (LGPD e termos das plataformas).</li>
  <li><strong>Preços</strong> foram lidos em 1º e 2 de dezembro de 2026. Alguns não puderam ser extraídos (ex.: Pro de BoardUI, Kobra, beUI, Bencho e MotionSites Studio).</li>
  <li><strong>Números de tamanho e custo de terceiros</strong> são estimativas a partir do npm.</li>
  <li><strong>A página de uma das publicações</strong> cita oito papéis de agente cujas pastas não foram verificadas individualmente.</li>
  <li><strong>O pacote npm do transitions.dev</strong> (0.3.0) é diferente do código revisado do repositório (0.5.0).</li>
</ul>
</section>

<section class="section">
<h2>13. Manutenção, idioma e próximos passos</h2>
<h3>Manutenção recorrente</h3>
<ul>
  <li>Rode <code>node tools/test.mjs</code> e <code>node tools/browser-test.cjs</code> sempre que mudar algo.</li>
  <li>Revise os preços e as licenças de itens <em>freemium</em>, <em>paid</em> e de licença condicional a cada alguns meses.</li>
  <li>Quando um pacote de terceiro mudar de versão, atualize o registro e rode o teste de tamanho.</li>
  <li>Não apague entradas. Marque como <code>deprecated</code> e explique em <code>notes</code>.</li>
</ul>
<h3>Idioma</h3>
<p>O catálogo tem EN e PT. Toda entrada nova precisa de tradução em <code>i18n/pt.json</code>, e os testes falham se faltar. Os documentos em português são <code>README.pt-BR.md</code>, <code>AGENTS.pt-BR.md</code> e <code>documentation/ADDING-SOURCES.pt-BR.md</code>. Para adicionar outro idioma, é preciso um novo dicionário em <code>catalog/i18n.js</code>, um botão no cabeçalho e um arquivo de traduções no build.</p>
<h3>Próximos passos sugeridos</h3>
<ol>
  <li>Revisar as traduções em português com um falante nativo.</li>
  <li>Testar o catálogo em um celular real e em Safari/Firefox.</li>
  <li>Decidir se o catálogo será publicado (GitHub Pages ou similar). Isso expõe o conteúdo ao público e precisa de aprovação explícita.</li>
  <li>Instalar e testar pelo menos uma biblioteca de UI de terceiros, para confirmar o tamanho real no bundle.</li>
  <li>Ampliar as pastas reservadas (shaders, ícones) com recursos originais, se houver fontes com licença permissiva.</li>
</ol>
</section>

<section class="section">
<h2>14. Glossário</h2>
<table>
  <tr><th>Termo</th><th>Significado</th></tr>
  <tr><td>Token</td><td>Valor nomeado de design (cor, espaçamento, raio), usado como variável CSS.</td></tr>
  <tr><td>Papel semântico</td><td>Nome que descreve a função de uma cor (fundo, texto, destaque), independente da cor exata.</td></tr>
  <tr><td>Rampa</td><td>Sequência de tons de uma cor, do mais claro (50) ao mais escuro (900).</td></tr>
  <tr><td>OKLCH</td><td>Espaço de cor perceptual (luminosidade, cromaticidade, matiz), usado para conferir paletas.</td></tr>
  <tr><td>WCAG / contraste</td><td>Diretriz de acessibilidade que define a razão mínima de contraste entre texto e fundo.</td></tr>
  <tr><td>Reduced motion</td><td>Preferência do sistema que pede menos animação; as receitas respeitam essa preferência.</td></tr>
  <tr><td>Compositor</td><td>Etapa do navegador que anima transform e opacidade sem recalcular o layout, mais leve para celular.</td></tr>
  <tr><td>DTCG</td><td>Formato padronizado de design tokens (Design Tokens Community Group).</td></tr>
  <tr><td>Headless</td><td>Biblioteca que entrega comportamento e acessibilidade sem estilo visual.</td></tr>
  <tr><td>Copyleft</td><td>Licença (GPL/AGPL) que exige que obras derivadas usem a mesma licença.</td></tr>
  <tr><td>Freemium</td><td>Modelo com uma camada gratuita e planos pagos.</td></tr>
  <tr><td>MCP</td><td>Protocolo que permite a um agente de IA usar ferramentas externas.</td></tr>
  <tr><td>Skill</td><td>Pacote de instruções e referências que ensina um agente a executar uma tarefa.</td></tr>
</table>
</section>

<section class="section">
<h2>Apêndice A · Publicações analisadas</h2>
<p>As {n_pub} publicações abaixo foram lidas pelo espelho público e pelas páginas que citam. Os textos resumidos vêm de <code>sources/publications.json</code>; o detalhamento de limites está lá.</p>
<table>
  <tr><th>Autor</th><th>Data</th><th>Formato</th><th>Resumo</th></tr>
  {pub_rows()}
</table>
</section>

<section class="section">
<h2>Apêndice B · Referências de arquivos</h2>
<table>
  <tr><th>Arquivo</th><th>Para que serve</th></tr>
  <tr><td><code>README.md</code> / <code>README.pt-BR.md</code></td><td>Visão geral, início rápido e estrutura.</td></tr>
  <tr><td><code>AGENTS.md</code> / <code>AGENTS.pt-BR.md</code></td><td>Regras e fluxos para agentes de IA.</td></tr>
  <tr><td><code>registry.json</code></td><td>Catálogo completo, legível por máquina.</td></tr>
  <tr><td><code>documentation/REPORT.md</code></td><td>Relatório técnico de todas as rodadas, com limites e números.</td></tr>
  <tr><td><code>licenses/LICENSES.md</code></td><td>Licenças por grupo de recurso.</td></tr>
  <tr><td><code>sources/publications.json</code></td><td>Publicações analisadas, duplicatas e itens inacessíveis.</td></tr>
  <tr><td><code>integrations/external.json</code></td><td>Recursos de terceiros, com licença e preço.</td></tr>
  <tr><td><code>i18n/pt.json</code></td><td>Traduções manuais para português.</td></tr>
  <tr><td><code>examples/landing.html</code></td><td>Exemplo completo de página.</td></tr>
</table>
<p class="small">Gerado a partir do repositório em 2 de dezembro de 2026 (versão 7). Para atualizar este guia depois de mudanças: python3 tools/build-guide.py && node tools/print-guide.cjs.</p>
</section>

</body></html>
"""
open(ROOT + 'documentation/RESOURCE-LIBRARY-GUIDE.html', 'w').write(html_doc)
print('html bytes', len(html_doc), 'entries', n, 'pubs', n_pub)
