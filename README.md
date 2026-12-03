# thyghu.github.io — site do Show do Galardão (TH Maestro Apps)

Site estático publicado pelo GitHub Pages direto da branch `main` (cada push vai ao ar em ~1 minuto).

## Páginas

| Caminho | O que é |
|---|---|
| `/` (`index.html`) | Página inicial: abertura, "Como é o Show do Galardão" (8 quadros), vídeo, "Escolha a sua versão" |
| `/termos/` | Termos de uso e política de privacidade |
| `/android/` | Página de download do Android (abre o Google Play) + anúncio da versão Windows |
| `/windows/` | Página de download do Windows (abre a Microsoft Store) + QR do Android |
| `/android-windows/` | Redireciona para `/android/` ou `/windows/` conforme o aparelho (links de anúncio) |

`css/site.css` e `js/site.js` servem a inicial e os termos. As páginas `/android/` e `/windows/` têm CSS e JS próprios embutidos.

## Selo "100% gratuito" (desde 03/12/2026)

- **Inicial:** um selo só, para as duas versões, na abertura (`.selo-free`: carimbo "100% GRATUITO" + "Livre de anúncios",
  "Sem compras no jogo", "Joga sem internet" + "No Android e no Windows"). Pílula a partir de 700 px, quadro entre
  400 e 700 px, uma coluna abaixo de 400 px. Em "Escolha a sua versão", o Android vem primeiro e cada quadro tem o
  carimbo "GRÁTIS / SEM ANÚNCIOS" no canto (`.carimbo-card`); as linhas dos quadros não repetem o que o selo já diz.
- **`/android/` e `/windows/`:** versão compacta do mesmo selo entre o apresentador e os quadros (CSS embutido).
- Textos seguem a regra do plano: "100% gratuito e sem anúncios"; nunca preço, "sem fins lucrativos" ou "grátis para sempre".

## Comportamentos da página inicial (js/site.js)

- **Modo "cenas" (computador, tela a partir de 1000×560):** a rolagem encaixa uma seção por vez (cada volta da roda,
  seta ou Page Up/Down = uma seção; o rodapé é a última parada). Ao chegar, a seção se monta sozinha (peças com
  `.monta` entram em sequência; os atrasos ficam no objeto `CENAS`); ao sair, desmonta. Cada seção tem a altura exata
  da tela abaixo do cabeçalho e é reduzida (`--fit`) se o conteúdo não couber. Só liga na inicial (`temCenas`).
- **Celular, telas baixas ou "reduzir animações":** rolagem normal; os blocos aparecem ao entrar na tela e se
  desfazem ao subir (`revelar`).
- **Barra de progresso do topo:** enche até a seção "Escolha a sua versão" (`fimVersoes`).
- **Grifo no menu:** marca o item da seção que está na tela (`marcarMenu`).
- **Chegada em "Escolha a sua versão":** cartões brilham e os selos das lojas pulam (`.version.chegou`).
- **Estrelas:** todas cintilam; estrela cadente de vez em quando, sempre da borda esquerda caindo para a direita.
- **Modo leve** (aparelho com até 4 núcleos ou 4 GB): metade das estrelas, sem estrela cadente e sem a aurora do fundo.

## Celular: fundo e desempenho

- **Fundo parado** (céu, sol, grade, estrelas): `.sky` tem altura fixa `100lvh` e fica preso **embaixo** (navegadores
  com a barra de endereço em cima: Chrome, Firefox, Brave). Para Samsung Internet e Safari do iPhone (barra embaixo),
  o JS põe `.barra-embaixo` e ele fica preso no topo. Não prender nos dois lados: estica céu/sol quando a barra some.
- **Sem efeito elástico** no começo/fim da página (`overscroll-behavior-y:none`): ele puxava o horizonte.
  Efeito colateral: sem "puxar para recarregar" no Android.
- **Desempenho:** animar só `opacity` e `transform`. Nada de animar sombras, filtros ou recortes grandes (travava o
  celular no fim da página). No toque (`pointer:coarse`) a aurora do fundo fica parada e os aparelhos não inclinam em 3D.

## Prévias de link (WhatsApp etc.)

Imagens 1200×630 em `img/`: `og.jpg` (inicial e termos), `og-android.jpg`, `og-windows.jpg`.
O WhatsApp guarda a prévia por um tempo; para ver uma imagem nova logo, compartilhar o link com `?v=2`.

## Como testar localmente

Servir a pasta (ex.: `python -m http.server 8765`) e abrir `http://localhost:8765/`. Testar no computador (1366×768,
1920×1080) e no celular (375 e 320 de largura): sem rolagem lateral e cada seção inteira na tela.
O aviso de "recurso bloqueado" do contador de visitas (GoatCounter) em navegadores com bloqueador não é erro do site.
