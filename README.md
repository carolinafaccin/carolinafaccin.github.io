# carolinafaccin.github.io

Site profissional da Carolina Faccin — portfólio de projetos em análise
geoespacial e planejamento urbano. Site estático construído com
[Hugo](https://gohugo.io/) e o tema [Blowfish](https://blowfish.page/),
publicado no GitHub Pages.

🔗 **[carolinafaccin.github.io](https://carolinafaccin.github.io)**

Bilíngue: inglês (padrão) e português do Brasil.

## Requisitos

- [Hugo extended](https://gohugo.io/installation/) **v0.161.1 ou superior**
  (a versão *extended* é obrigatória)
- Git

## Rodando localmente

```bash
git clone --recurse-submodules --shallow-submodules https://github.com/carolinafaccin/carolinafaccin.github.io.git
cd carolinafaccin.github.io

hugo server -D    # http://localhost:1313 com live reload
```

O tema Blowfish é um submódulo Git — sem ele o build não funciona.
`--shallow-submodules` baixa só o commit atual do tema, não o histórico
inteiro dele (economiza uns 500 MB).

Se clonar pela interface do VSCode (ou qualquer outro jeito que não seja o
comando acima), os submódulos não vêm junto. Rode depois:

```bash
git submodule update --init --depth 1
```

### Numa máquina nova

Não há nada fora do repositório: o site não depende de `outputs_dir`/`sources_dir`, nem de arquivos locais não versionados. O clone acima (em `~/Repositories/`) basta para rodar e publicar. O repo pesa cerca de 950 MB por causa do histórico de imagens e PDFs, então o primeiro clone demora.

Os originais das imagens da época do WordPress (capas, fotos, ícone, logos) estão só no Google Drive, em `Workspace/Career/Portfolio/2024 WordPress v2/` e `Workspace/Career/Portfolio/2025 Portfolio ID v3/`. As versões usadas no site já estão versionadas em `static/` e `assets/`.

Dica opcional (VSCode): `.vscode/` é ignorado pelo git; para não poluir o painel de Source Control com o submódulo, crie `.vscode/settings.json` com `{"git.detectSubmodules": false}`.

### Recriando o ambiente Python (scripts de migração, opcional)

Só necessário se for usar os scripts de migração do WordPress (histórico do
repo). Não é preciso para rodar o site:

```bash
python3 -m venv venv
venv/bin/pip install -r requirements.txt
```

## Estrutura

```bash
config/_default/   configuração do Hugo (dividida em vários .toml)
content/en/        conteúdo em inglês
content/pt-br/     conteúdo em português
layouts/           overrides de templates do tema
assets/            CSS custom, esquema de cores "carolina", imagens
static/            arquivos servidos como estão (favicon etc.)
themes/blowfish/   tema (submódulo Git)
```

As duas árvores de idioma (`content/en/` e `content/pt-br/`) são espelhadas —
ao adicionar uma página, crie a versão nos dois idiomas.

## Adicionando um projeto

Cada projeto é um *page bundle* com a página em Markdown e a imagem de capa:

```bash
hugo new content/en/projects/meu-projeto/index.md
# crie também content/pt-br/projects/meu-projeto/index.md
# adicione a capa feature.jpg em cada pasta
```

No *front matter*, use `categories` (alimenta o filtro de categorias) e
`summary` (resumo exibido nos cards).

## Deploy

Automático: qualquer `push` na branch `main` dispara o workflow
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), que compila o
site com `hugo --minify` e publica no GitHub Pages. Não há passo manual.

## Licença

O código do site (`layouts/`, `assets/`, `scripts/`, `config/`, `i18n/`) está sob a
[GPL-3.0](LICENSE). O controle deslizante de antes e depois (`before-after`) e o mapa
interativo das cartas do SGB (`sgb-map`) foram adaptados de
[possantti.net](https://github.com/iporepos/possantti), de Iporã Possantti, também GPL-3.0.
Os limites municipais do mapa (`assets/data/sgb-map.json`) são do IBGE (2024), simplificados
pelo [geobr](https://github.com/ipea/geobr), do IPEA.

A licença não cobre textos, figuras, fotos e relatórios (`content/`, `static/`): os créditos
e licenças de fotos de terceiros estão nas legendas, e a licença de cada base de dados, na
página dela. O tema Blowfish (`themes/`) tem licença própria (MIT).
