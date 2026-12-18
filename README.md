# AKA KOI Wallpaper · AQUARIUM 1.4.0

**Luigy Martins** · [LinkedIn](https://www.linkedin.com/in/luigy-martins/) · [Site](https://luigymartins.com.br/) · [Behance](https://www.behance.net/LuigyM)

[Português](#português) · [English](#english) · [Changelog](CHANGELOG.md)

![Carpas e manta-raia em vermelho sobre o fundo escuro do aquário / Red koi and a manta ray against the dark aquarium background](wallpaper/preview.jpg)

## Português

Um aquário interativo de Luigy Martins para o Wallpaper Engine no Windows. As carpas alternam impulso e deslize em cardume. Clique perto delas para abrir um círculo de respingos em ASCII e vê-las fugir. Os tubarões e a manta mantêm o rumo.

### Como instalar no Wallpaper Engine

1. Em **Releases**, abra a versão estável mais recente. Em **Assets**, baixe `aka-koi-wallpaper-v1.4.0.zip` para esta edição. Os arquivos **Source code** são gerados à parte pelo GitHub.
2. Extraia o ZIP inteiro. Abra a pasta `aka-koi-wallpaper-v1.4.0`. Dentro de `wallpaper`, confira se `project.json`, `index.html` e `preview.gif` estão juntos.
3. Localize a instalação do Wallpaper Engine pela biblioteca do Steam em **Gerenciar → Explorar arquivos locais**. Em `wallpaper_engine\projects\myprojects\`, copie a pasta **wallpaper** inteira e dê à cópia o nome `aka-koi-aquarium`. Se o destino já existir, siga **Atualizar** abaixo.
4. O caminho final deve terminar em `myprojects\aka-koi-aquarium\project.json`. Reabra o Wallpaper Engine, selecione **AKA KOI — Aquarium** nos projetos locais e aplique ao monitor desejado. Comece em **Equilibrada** e 30 FPS nas opções gerais do aplicativo.

**Outra opção pelo editor** — Em **Criar papel de parede**, abra `wallpaper/index.html`. O editor cria uma cópia e pode gerar outro `project.json`. Se faltarem controles, use **Editar → Abrir no Explorador**, feche o editor e copie o conteúdo de `wallpaper` para essa pasta, incluindo o manifesto original. Reabra o projeto. [Guia oficial do editor](https://docs.wallpaperengine.io/en/web/first/gettingstarted.html)

### Como conferir a instalação

Selecione o aquário e mude **Modo claro**. O fundo deve clarear sem mudar a cor das carpas. Desligue a opção para recuperar o visual original. Se só aparecer a animação, confira se há uma pasta extra entre `aka-koi-aquarium` e `project.json`. Se o projeto já estiver na biblioteca e os ajustes sumirem, siga a opção pelo editor acima.

### Configuração e controles

O painel do Wallpaper Engine lê as 18 propriedades de [project.json](wallpaper/project.json). Os nomes abaixo correspondem ao painel.

| Controle | Opções e padrão |
| --- | --- |
| Quantidade de carpas | 8 a 40, começa com 20 |
| Velocidade do nado | 0,4× a 1,8×, padrão 1× |
| Intensidades de brilho, cromática e de grão | Três ajustes de 0 a 1,5, cada um começa em 1 |
| Grid discreto no fundo / Linhas de tela retrô | Dois controles independentes, ligados |
| Espantar carpas com clique | Ligado. Botão esquerdo cria respingos e espanta carpas próximas. Sem arraste |
| Qualidade de renderização | Econômica, **Equilibrada**, Alta |
| Marca Luigy Martins | Visível. A marca mantém o vermelho original |
| Visual do aquário | **ASCII + pixels**, ASCII, Pixels ou Círculos |
| Visitantes raros | Ligados. Um visitante por vez |
| Espécie do visitante | **Variado**, Martelo, Mako, Tigre ou Manta-raia |
| Espera mínima entre visitantes | 40 a 900 segundos, padrão 40 |
| Acabamento retrô | **Fósforo limpo** ou CRT suave |
| Ondas de interferência ASCII | Ligadas |
| Cor dos peixes | Seletor RGB, padrão `#E23033`. Inclui visitantes |
| Modo claro | Desligado. Fundo claro `#E4E0DB`, preserva a cor escolhida |

Com os padrões, o primeiro visitante começa a entrar após 40 segundos ativos e pode levar alguns segundos para aparecer. Depois de cada saída, a espera varia de 40 a 60 segundos. Mudar a velocidade não acelera o relógio dos visitantes. A pausa suspende a contagem.

### Limitações e atualização

- Os arquivos do aquário funcionam offline. Não há instalador, servidor, dependências para baixar ou fontes embutidas. O Wallpaper Engine para Windows é necessário para o painel e a aplicação ao desktop.
- Para uma cena contínua entre telas, use um grupo estendido. Instâncias independentes não se sincronizam. Não há compensação física de molduras. Em telas grandes, a resolução interna pode ser reduzida. Se necessário, escolha **Econômica**.
- **Atualizar** — Guarde uma cópia da pasta anterior fora de `myprojects` e anote suas preferências. Feche o projeto, extraia a nova versão separadamente e substitua a pasta em uso pelo conteúdo completo de `wallpaper`, mantendo o nome da pasta de destino. Reabra e reaplique. Confira a edição em [version.json](wallpaper/version.json) e revise os ajustes. Para voltar, restaure sua cópia.

### Créditos e direitos

**Referências de pesquisa no GitHub** · Agradeço aos autores destes projetos pelos estudos de movimento e imagem. O único trecho adaptado identificado na edição distribuída é o de ascii-sharks, detalhado abaixo.

- **Corpos articulados e movimento das carpas** · [argonautcode/animal-proc-anim](https://github.com/argonautcode/animal-proc-anim), [mortdudley/procedural-koi-threejs](https://github.com/mortdudley/procedural-koi-threejs).

- **Conversão em caracteres, contraste e textura** · [dwooods/asciify](https://github.com/dwooods/asciify), [xand0dev/ascii-render](https://github.com/xand0dev/ascii-render), [sister-software/asciify](https://github.com/sister-software/asciify), [emilwidlund/ASCII](https://github.com/emilwidlund/ASCII), [isladjan/ascii](https://github.com/isladjan/ascii), [IFAKA/ascii-shader](https://github.com/IFAKA/ascii-shader), [prtamil/AsciiCreativeCoding](https://github.com/prtamil/AsciiCreativeCoding), [mrdoob/three.js](https://github.com/mrdoob/three.js).

- **Anatomia e animação de animais marinhos** · [hardikrawat/procedural-animation-creatures](https://github.com/hardikrawat/procedural-animation-creatures), [JacobKulberg/fish-gen](https://github.com/JacobKulberg/fish-gen), [boona13/marine-life-js](https://github.com/boona13/marine-life-js), [forbiddenlink/ocean-simulator](https://github.com/forbiddenlink/ocean-simulator).

**Código adaptado** · A grade e a difusão do rastro adaptam parte de [ascii-sharks](https://github.com/stackedlol/ascii-sharks/blob/main/src/renderer.ts), © 2026 drewdi. O aviso MIT desse trecho consta em [THIRD-PARTY-NOTICES.txt](wallpaper/THIRD-PARTY-NOTICES.txt) e em `koi.js`. Essa licença não se estende automaticamente ao restante do aquário, ao nome AKA KOI, ao símbolo Luigy Martins ou às prévias. Esta cópia não inclui uma licença adicional para o material autoral.

---

## English

An interactive aquarium by Luigy Martins for Wallpaper Engine on Windows. Koi alternate between bursts and glides as they swim together. Click near the school to scatter the koi in a ring of ASCII spray. Sharks and the manta ray stay on course.

### Install in Wallpaper Engine

1. Open the latest stable entry under **Releases**. For this edition, download `aka-koi-wallpaper-v1.4.0.zip` under **Assets**. GitHub generates the **Source code** archives separately.
2. Extract the entire ZIP. Open `aka-koi-wallpaper-v1.4.0`. Check that `wallpaper` contains `project.json`, `index.html` and `preview.gif` side by side.
3. Find Wallpaper Engine in your Steam library and choose **Manage → Browse local files**. Copy the entire **wallpaper** folder into `wallpaper_engine\projects\myprojects\`. Rename the copy to `aka-koi-aquarium`. If it already exists, see **Update** below.
4. The final path should end in `myprojects\aka-koi-aquarium\project.json`. Reopen Wallpaper Engine, select **AKA KOI — Aquarium** in your local projects and apply it to your display. Start with **Equilibrada** and set the app's general frame limit to 30 FPS.

**Editor option** — Use **Create Wallpaper** to open `wallpaper/index.html`. The editor creates a separate copy and may generate its own `project.json`. If controls are missing, choose **Edit → Open in Explorer**, close the editor and copy the contents of `wallpaper` into that project folder, including the original manifest. Reopen the project. [Official editor guide](https://docs.wallpaperengine.io/en/web/first/gettingstarted.html)

### Check the installation

Select the aquarium and turn on **Modo claro**. The background should brighten while the koi keep their color. Turn it off to restore the original look. If you only see the animation, check for an extra folder between `aka-koi-aquarium` and `project.json`. If settings are missing in an imported project, follow the editor option above.

### Settings and controls

Wallpaper Engine reads 18 properties from [project.json](wallpaper/project.json). The panel labels are in Portuguese.

| Panel label | Function and default |
| --- | --- |
| Quantidade de carpas | Koi count, 8–40, starts at 20 |
| Velocidade do nado | Swim speed, 0.4×–1.8×, starts at 1× |
| Brilho / Cromática / Grão | Separate glow, chroma and grain sliders, 0–1.5, each starts at 1 |
| Grid discreto no fundo / Linhas de tela retrô | Independent grid and scanline switches, both on |
| Espantar carpas com clique | On. Left-click to make a splash and startle nearby koi. No dragging |
| Qualidade de renderização | Economy, **Balanced** (Equilibrada), High |
| Marca Luigy Martins | Logo visible. It keeps its original red |
| Visual do aquário | **ASCII + pixels**, ASCII, Pixels or Circles |
| Visitantes raros | On. One visitor at a time |
| Espécie do visitante | **Mixed** (Variado), Hammerhead, Mako, Tiger or Manta ray |
| Espera mínima entre visitantes | Minimum wait, 40–900 seconds, starts at 40 |
| Acabamento retrô | **Clean phosphor** (Fósforo limpo) or Soft CRT |
| Ondas de interferência ASCII | ASCII interference waves on |
| Cor dos peixes | RGB picker, starts at `#E23033`. Includes visitors |
| Modo claro | Light mode off. The light background is `#E4E0DB`. Your fish color carries over |

With default settings, the first visitor starts its approach after 40 active seconds. It takes a few more seconds to swim into view. After a visitor exits, the wait is 40–60 seconds. Swim speed does not affect this timer. Pausing stops the clock.

### Limitations and updates

- The aquarium files work offline. No installer, server, dependency downloads or bundled fonts. The desktop and settings panel require Wallpaper Engine for Windows.
- Span one wallpaper across displays for a continuous scene. Independent instances are unsynchronized. There is no physical bezel correction. Large screens may use a smaller internal render buffer. Try **Econômica** for lower resource use.
- **Update** — Back up your existing folder outside `myprojects` and note your settings. Close the project, extract the new release separately and replace the installed folder with the entire contents of `wallpaper`, keeping the destination folder name. Reopen and reapply. Check [version.json](wallpaper/version.json) and review your settings. Restore the backup to roll back.

### Credits and rights

**GitHub research references** · Thanks to the authors of these projects for their motion and rendering studies. The only code adaptation identified in the distributed edition is from ascii-sharks, credited below.

- **Jointed bodies and koi movement** · [argonautcode/animal-proc-anim](https://github.com/argonautcode/animal-proc-anim), [mortdudley/procedural-koi-threejs](https://github.com/mortdudley/procedural-koi-threejs).

- **Character rendering, contrast and texture** · [dwooods/asciify](https://github.com/dwooods/asciify), [xand0dev/ascii-render](https://github.com/xand0dev/ascii-render), [sister-software/asciify](https://github.com/sister-software/asciify), [emilwidlund/ASCII](https://github.com/emilwidlund/ASCII), [isladjan/ascii](https://github.com/isladjan/ascii), [IFAKA/ascii-shader](https://github.com/IFAKA/ascii-shader), [prtamil/AsciiCreativeCoding](https://github.com/prtamil/AsciiCreativeCoding), [mrdoob/three.js](https://github.com/mrdoob/three.js).

- **Marine animal anatomy and motion** · [hardikrawat/procedural-animation-creatures](https://github.com/hardikrawat/procedural-animation-creatures), [JacobKulberg/fish-gen](https://github.com/JacobKulberg/fish-gen), [boona13/marine-life-js](https://github.com/boona13/marine-life-js), [forbiddenlink/ocean-simulator](https://github.com/forbiddenlink/ocean-simulator).

**Adapted code** · The grid and wake diffusion adapt part of [ascii-sharks](https://github.com/stackedlol/ascii-sharks/blob/main/src/renderer.ts), © 2026 drewdi. Its MIT notice appears in [THIRD-PARTY-NOTICES.txt](wallpaper/THIRD-PARTY-NOTICES.txt) and `koi.js`. That license does not automatically cover the rest of the aquarium, the AKA KOI name, the Luigy Martins logo or the previews. This copy includes no additional license for the original work.
