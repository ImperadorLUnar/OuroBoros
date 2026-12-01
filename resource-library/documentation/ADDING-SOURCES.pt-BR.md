# Adicionar novas fontes (qualquer plataforma)

> 🇬🇧 English: [ADDING-SOURCES.md](ADDING-SOURCES.md)

1. **Fila** — acrescente `{"url","platform","notes","added","status":"pending"}` em `sources/inbox.json` (o botão **+ Adicionar fonte** do catálogo gera a linha).
2. **Investigue** (somente leitura): texto/mídia da publicação, site, repositório (`git clone --depth 1` em uma pasta temporária), documentação, licença, preços. Dicas por plataforma:
   - X/Twitter: `https://api.fxtwitter.com/<usuario>/status/<id>` (espelho público em JSON com URLs de mídia; as respostas não vêm).
   - GitHub: clone; leia `LICENSE`, `package.json`, scripts. A API do GitHub pode estar bloqueada; use `raw.githubusercontent.com` e o registro npm (`https://registry.npmjs.org/<pacote>`).
   - YouTube/Instagram/Dribbble/Behance: muitas vezes não legíveis por máquina; registre o que foi acessível, sem inventar.
   - CodePen/Figma: só itens públicos; respeite as licenças.
3. **Revisão de segurança** de qualquer código antes de executar (procure `child_process`, chamadas de rede, `eval`, gravações fora da pasta atual).
4. **Extraia** fatos: hex → verifique por amostragem de pixels (`tools/verify-swatches.py`), compare OKLCH/contraste quando impressos; fontes → autor/licença; código → licença + dependências.
5. **Implemente**: licença permissiva → pode copiar com a licença em `licenses/`; caso contrário, escreva uma implementação original e registre `inspired_by`.
6. **Registre**: arquivos de dados (`colors/*.json`, `typography/fonts.json`, `animations/recipes.json` ou `effects/effects.json` + pasta, `ui-components/components.json`, `integrations/external.json`), a publicação em `sources/publications.json` e a **tradução PT** em `i18n/pt.json`.
7. `node tools/build.mjs && node tools/test.mjs && node tools/browser-test.cjs`.
8. Marque a linha da fila como `status: "done"` com os ids resultantes. **Evite duplicatas antes**: `node tools/lookup.mjs --q <nome>`; compare URL do repositório/publicação e valores hex.
