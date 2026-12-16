# Zeno's WP DevKit | Timber Edition

Base di sviluppo per temi WordPress costruita su Timber 2, Tailwind CSS 4 ed esbuild.
Opinionata: fa poche scelte, ma le fa in modo esplicito e le documenta.

## ✨ Caratteristiche

- 🌲 **Timber 2.x** — template Twig, logica PHP separata dalla vista
- 🎨 **Tailwind CSS 4.x** — config CSS-first via `@theme`, token funzionali, cascata a layer espliciti
- ⚡ **esbuild** — rebuild incrementali, CSS iniettato senza ricaricare la pagina
- 🧩 **Libreria moduli** — 16 moduli ACF flexible content: 2 attivi, 14 in dispensa da cui copiare
- 🧱 **Blocchi Gutenberg ACF** — boilerplate opzionale (API v3) renderizzato da Timber
- 🖼️ **Timber AVIF 7** — pacchetto Composer: `srcset` a descrittori `w` su larghezze canoniche condivise, conversione in background, nessun lavoro sulle immagini durante il render
- 📦 **Script modulari** — moduli ES6 tree-shakeable per i pattern UI ricorrenti

## 🚀 Avvio rapido

### Prerequisiti

Node.js 22+, PHP 8.3+, Composer, WordPress 7.0+

### Installazione

1. **Dipendenze**
   ```bash
   npm install
   composer install
   ```

2. **URL di sviluppo**

   `devkit.config.json` è l'unico file di build da toccare per progetto. `esbuild.js` resta
   invariato, così si aggiorna dal devkit senza conflitti:
   ```json
   {
     "proxy": "https://tuo-sito.test",
     "browser": ["default"]
   }
   ```

3. **Sviluppo** — `npm run dev`
4. **Produzione** — `npm run build`

### Comandi

| Comando | Alias | Cosa fa |
|---|---|---|
| `npm run dev` | `watch` | Watch + BrowserSync, rebuild incrementale |
| `npm run build` | `prod` | Build minificata + bump di versione in `style.css` |
| `npm run dist` | | `dist/<tema>-<versione>.zip` della versione corrente, da caricare in WordPress (dopo `build`) |
| `npm run make:module -- <slug> "<Titolo>"` | | Scaffold di un modulo flexible |
| `npm run make:block -- <slug> "<Titolo>"` | | Scaffold di un blocco Gutenberg |
| `npm run make:icons [-- stili...]` | | Icone Font Awesome in `assets/icons/` (vedi Icone) |
| `npm run make:pot` | | `lang/theme.pot` dalle stringhe PHP e Twig (vedi Traduzioni) |

## 📁 Struttura

```
tuo-tema/
├── acf-json/             # Field group, CPT e tassonomie versionati
├── assets/               # Output compilato (non editare a mano)
├── blocks/               # Blocchi Gutenberg ACF, uno per cartella (opzionale)
├── dev/
│   ├── css/              # Sorgenti CSS (Tailwind)
│   ├── js/               # Sorgenti JS (moduli ES6)
│   ├── make-block.mjs    # Scaffolder blocchi
│   └── make-module.mjs   # Scaffolder moduli flexible
├── functions/            # Logica PHP, un file per responsabilità
│   ├── acf.php           # Setup e personalizzazioni ACF
│   ├── blocks.php        # Blocchi Gutenberg / ACF
│   ├── config.php        # Scelte per progetto (namespace, flag Gutenberg)
│   ├── custom.php        # Varie
│   ├── enqueue.php       # Enqueue di script e stili
│   ├── forms.php         # Utility per i form
│   ├── menus.php         # Registrazione menu
│   ├── setup.php         # Timber Starter e contesto globale
│   └── twig.php          # Filtri e funzioni Twig
├── library/              # Dispensa: moduli pronti ma inerti finché non li copi
├── templates/            # Template Twig
├── devkit.config.json    # Config di build per progetto
└── START.md              # Checklist nuovo progetto (da eliminare a setup finito)
```

Rispetto allo starter theme di Timber: `views/` → `templates/`, `src/` → `functions/`,
partial PHP modulari e `base.twig` a blocchi. Tutti i partial sono opzionali.

## 🎯 Stack

**Core** — [Timber](https://timber.github.io/docs/) ^2.0, [Tailwind CSS](https://tailwindcss.com/) ^4.x,
[esbuild](https://esbuild.github.io/), [PostCSS](https://postcss.org/)

**Librerie incluse** — elenco completo in `package.json`:
[Alpine.js](https://alpinejs.dev/) (stato UI),
[GSAP](https://greensock.com/gsap/) (animazioni),
[Swiper](https://swiperjs.com/) (caroselli),
[Video.js 10](https://videojs.org/) (video MP4/YouTube/Vimeo, bundle a parte caricato solo dove c'è un player),
[VenoBox](https://veno.es/venobox/) (lightbox),
[CountUp.js](https://inorganik.github.io/countUp.js/) (contatori),
[Lenis](https://lenis.darkroom.engineering/) (smooth scroll).

`dev/js/custom/custom.js` aggiunge utility opt-in — Autohide, HoverIntent, SmoothScroll,
Sticky — da importare solo se servono.

## 📝 Gestione contenuti

Due sistemi intercambiabili: si sceglie a inizio progetto, e possono convivere abilitando
Gutenberg solo su post specifici.

### ACF Flexible Content (default)

Un gruppo flexible "Contenuti" renderizza ogni layout dinamicamente:

```twig
{% for content in post.meta('content') %}
    {% include "components/block-" ~ content.acf_fc_layout ~ ".twig" %}
{% endfor %}
```

Niente `ignore missing`: un layout senza twig deve fallire rumorosamente invece di sparire
dalla pagina in silenzio. Vedi `templates/partial/page-content.twig` e `templates/components/`.

Due moduli universali sono attivi (**free** e **media**). Gli altri quattordici — columns,
panel, cards, icons, numbers, accordion, faq, cta, form, contacts, separator, shortcode,
code, posts — stanno inerti in `library/modules/` e si **installano copiandoli dentro** quando
servono. Da un progetto non si toglie mai niente: si aggiunge. Procedura in
[`library/README.md`](library/README.md).

### Blocchi Gutenberg ACF (API v3)

Editing visuale con blocchi ACF renderizzati da Timber. Ogni blocco è una cartella autonoma
in `/blocks/` (block.json + twig + fields.json + css), scoperta e registrata da
`functions/blocks.php`. Si abilita in `functions/config.php`:

```php
define('GUTENBERG_ENABLED', true);
define('GUTENBERG_CUSTOM_BLOCKS_ENABLED', true);
```

Documentazione completa in [`blocks/README.md`](blocks/README.md): salvataggio ACF JSON
per blocco, preview nell'inserter, InnerBlocks, editor styles.

## 🖼️ Immagini (Timber AVIF 7)

Le immagini le gestisce [zenotds/timber-avif](https://github.com/zenotds/timber-avif), installato
da Composer (`vendor/zenotds/timber-avif`) e avviato in `functions.php` con
`TimberAVIF\Plugin::load()` accanto a `Timber::init()`. Genera le copie AVIF (o WebP) **in
background**, su un **unico insieme di larghezze canoniche** che registra come size di WordPress:
la stessa foto riusa gli stessi file in ogni modulo, e il render legge solo i metadati, non
converte né ridimensiona mai. Finché un'immagine non è convertita si serve il JPEG, completo.
Impostazioni, strumenti e coda in Impostazioni → Timber AVIF; l'admin è tradotto dal pacchetto.

La macro `image()` in `templates/partial/macros.twig` delega a quella del pacchetto
(`@timber-avif/macros.twig`), quindi aggiornare il pacchetto aggiorna anche la macro. Costruisce un
`<picture>` con `srcset` a descrittori `w` e un solo `<source>` per il formato moderno. **`sizes` è
la larghezza CSS a cui l'immagine viene mostrata, non un elenco di pixel**: si ricava leggendo la
griglia attorno alla chiamata e deve dire il vero, perché è ciò su cui il browser sceglie il
candidato. Sulle immagini lazy la macro antepone `auto`, così i browser che lo supportano misurano la
larghezza reale e usano `sizes` solo come riserva. `ratio` croppa lato server e serve solo dove il
rapporto dell'originale è lontano da come viene mostrato: di norma il taglio lo fa `object-cover`.
Le macro `mp4()` ed `embed()` producono il markup video per Video.js 10 (`<video-player>` +
`<video-skin>`). Il player sta in `dev/js/videojs.js`, un bundle separato (~150 KB gzip) che
`scripts.js` carica solo se la pagina contiene un player. Gli embed YouTube/Vimeo usano
`preload="none"`: nessun iframe, API, cookie o UI del servizio prima del play. Il poster è quello
passato alla macro oppure, se manca, la miniatura del servizio (`video_thumb()`, in cache 30 giorni).
Con `visual: true` la macro produce un video di sfondo senza player (autoplay muto in loop), con
`.visual-video` per il parallax. Stile della skin solo tramite le variabili pubbliche
(`dev/css/plugins/videojs.css`).

I testi del player seguono `<html lang>`: le macro avvolgono il player in `<media-i18n>`, il provider
ufficiale di Video.js, con oltre 50 lingue pronte e niente da configurare. L'italiano è registrato
subito in `dev/js/videojs.js`; per evitare un attimo di inglese al primo caricamento in un'altra lingua,
aggiungere lì il suo import `@videojs/html/i18n/locales/<lingua>/register`.

Per ciò che non può essere un `<picture>` — il poster di un video, uno sfondo CSS, un segnaposto
sfocato — c'è un solo filtro:

```twig
{{ poster|best_src(1280, 720) }}   {# la larghezza ≥ 1280 più piccola, croppata a 16:9 #}
{{ cover|best_src(96) }}           {# un segnaposto da 96px, costruito su richiesta #}
```

Le immagini nei contenuti (editor e campi WYSIWYG) ricevono il loro `<picture>` dal pacchetto, e
con WP Rocket la cache delle pagine viene svuotata quando le loro immagini sono pronte.

**La qualità non è confrontabile tra codec.** AVIF 75 è già oltre JPEG 95 come resa percepita, e
portare l'AVIF a 90 triplica il peso per una differenza che sulle foto l'occhio non trova. I default
sono **AVIF 75 · WebP 90 · JPEG 82**: il JPEG è solo la riserva per i browser senza AVIF.

Aggiornare il pacchetto in un sito: `composer update zenotds/timber-avif`. Portare un sito dalla v6
(`functions/avif.php`): [MIGRATION.md del pacchetto](https://github.com/zenotds/timber-avif/blob/v7/MIGRATION.md#from-v61x-to-v70).

## 🔣 Icone (Font Awesome come SVG inline)

Niente webfont: nei template e nei campi ACF si scrive `<i class="far fa-arrow-right"></i>` e
`functions/icons.php`, sull'HTML compilato da Timber, sostituisce ogni `<i>` vuoto con l'SVG di
`assets/icons/<stile>/<nome>.svg`. Classi e attributi passano all'`<svg>`, `:class` di Alpine
compreso, e con WP Rocket la conversione avviene una volta per pagina in cache. La pagina contiene
solo le icone che usa, qualunque icona scelga l'editor.

Il devkit non contiene icone. Per ogni progetto:

1. copia il pacchetto Font Awesome Pro in `dev/fontawesome/`: bastano `svgs/<stile>/` degli stili da
   generare e `css/fontawesome.css` + `css/brands.css` (gli alias). Il pacchetto intero non pesa sul
   build: watch, Tailwind e Biome ignorano la cartella
2. `npm run make:icons` genera `assets/icons/`: SVG di **regular** e **brands**, mappa degli alias
   (`fa-times` → `xmark`) e licenza. Altri stili: `npm run make:icons -- regular brands solid`

Pacchetto e icone generate sono fuori da git (il repo del devkit è pubblico): `assets/icons/` va
caricata sul server a ogni deploy. Se manca, `npm run watch` e `npm run build` lo segnalano.

- **Stile**: i template usano `far`, i social `fab`. Un'icona in uno stile non generato ricade su
  regular, poi solid e brands
- **Dimensione**: `dev/css/base/icons.css` dà a `.svg-inline--fa` altezza 1em e larghezza 1.25em
  come i glifi di Font Awesome 7. Sta in `components`, quindi le utility vincono: `text-2xl` per
  la dimensione, `w-5` per la larghezza, `animate-spin` al posto di `fa-spin`
- **Negli pseudo-elementi** (elenchi dei WYSIWYG, decorazioni) l'icona è una maschera: la forma
  viene dall'SVG, il colore da `background-color`. Il build sostituisce `url("icon:stile/nome")`
  con l'SVG di `assets/icons/` come data URI (accetta anche gli alias): nessuna richiesta in più,
  nessun percorso da indovinare, nessun problema di CORS con la CDN. Un'icona mancante diventa
  `none` e il build lo segnala. Nei template resta meglio un `<i>`

  ```css
  .check-list li::before {
    content: "";
    width: 1em;
    height: 1em;
    background-color: var(--color-accent);
    mask: url("icon:regular/check") center / contain no-repeat;
  }
  ```

- **Senza Font Awesome**: non copiare il pacchetto e metti in `assets/icons/regular/` gli SVG di un
  altro set con i nomi usati dai template (`bars`, `xmark`, `chevron-down`…); oppure togli gli `<i>`
  dai template e il `require` di `functions/icons.php`

## 🌍 Traduzioni del tema

Le stringhe del tema sono in **italiano** e stanno nel dominio `theme`, sia in PHP sia in Twig
(`{{ __('Chiudi menu', 'theme') }}`). Il dominio si carica da `lang/` (`functions/custom.php`).

`npm run make:pot` raccoglie tutte le stringhe in `lang/theme.pot`. Da solo `wp i18n make-pot`
legge solo PHP e JS: i `.twig` li aggiunge il pacchetto wp-cli
[`timber/wp-i18n-twig`](https://github.com/timber/wp-i18n-twig), da installare una volta per
macchina:

```bash
wp package install timber/wp-i18n-twig
```

Senza il pacchetto il `.pot` uscirebbe quasi vuoto senza errori, quindi lo script si ferma. Si
ferma anche se il PHP nel PATH non ha `mb_ereg`, perché alcune build compilano mbstring senza
mbregex: in quel caso si indica un altro PHP con `WP_CLI_PHP=/percorso/php`. `library/` resta
fuori: i moduli entrano nel `.pot` quando vengono installati.

**Con WPML**:

1. `npm run make:pot` a ogni stringa nuova o cambiata
2. WPML → String Translation → importa `lang/theme.pot` nel dominio `theme`: le stringhe compaiono
   nel pannello pronte da tradurre
3. Imposta la lingua del dominio `theme` su **italiano**: WPML dà per scontato che le stringhe
   gettext siano in inglese, e altrimenti l'italiano finisce tra le lingue da tradurre

**Senza WPML** (o come riserva): traduci il `.pot` con Poedit e salva `lang/<locale>.mo`
(`en_US.mo`): `load_theme_textdomain()` cerca il file col nome del locale, senza dominio davanti.

## 🌐 Oggetto request

In ogni template Twig è disponibile una request sanitizzata:

```twig
{{ request.get.page }}    {# $_GET, unslashed + sanitized #}
{{ request.post.email }}  {# $_POST, unslashed + sanitized #}
```

## 🔌 Plugin consigliati

| Plugin | Scopo | Necessario |
|---|---|---|
| **[ACF Pro](https://www.advancedcustomfields.com/)** | Campi custom e flexible content | Fortemente consigliato |
| **[Yoast SEO](https://yoast.com/)** | SEO e breadcrumb | Consigliato |
| **[Contact Form 7](https://contactform7.com/)** | Form | Opzionale |
| **[WPML](https://wpml.org/)** | Multilingua | Opzionale |
| **[WP Rocket](https://wp-rocket.me/)** | Cache e ottimizzazione | Opzionale |

## 🛠️ Build

- **CSS**: Tailwind 4 via PostCSS. Niente `postcss-import` né autoprefixer — Tailwind risolve
  gli import e gestisce prefissi e nesting da sé con Lightning CSS
- **JS**: bundling ES6+ con esbuild
- **Font e immagini** non vengono processati: si referenziano relativi ad `/assets/`

Per convenzione ogni `.js` e ogni `.css` top-level in `dev/` diventa un bundle in
`assets/{js,css}/<nome>.min.*`. Un file in più = un bundle in più.

**Caratteristiche:**

- **Rebuild incrementali** — il context esbuild è riusato tra le build e si ricrea solo quando
  cambia l'elenco degli entrypoint
- **CSS iniettato senza reload** — modificare un foglio di stile non fa perdere lo stato della
  pagina: menu aperti, modali, posizione di scroll. Twig, PHP e JS fanno reload pieno
- **Sourcemap solo in sviluppo** — in produzione esporrebbero i sorgenti
- **Versioning automatico** in `style.css` e cache busting via enqueue WordPress

## ✅ Go-live

Già nel codice: opzioni ACF in object cache, CSS di Contact Form 7 inline, WP Rocket con
Automatic Lazy Rendering spento e asset del tema esclusi dal minify. Per ogni sito:

- [ ] **Immagini**: un solo `atf: true` per pagina, sull'immagine LCP. Una seconda immagine in
  `fetchpriority="high"` le ruba banda
- [ ] **`wp-config.php`**: `WP_DEBUG` a `false`. `DISABLE_WP_CRON` a `true` più un cron di sistema
  ogni 5 minuti su `wp-cron.php`: senza, il preload di WP Rocket avanza solo quando arrivano visite
- [ ] **`.htaccess`**: redirect a https e www in testa, prima del blocco WordPress. Fatto da un
  plugin costa un avvio di PHP a ogni richiesta. Dietro un proxy che termina TLS (Cloudflare,
  load balancer) va letto `%{HTTP:X-Forwarded-Proto}` al posto di `%{HTTPS}`

  ```apache
  RewriteEngine On
  RewriteCond %{HTTPS} off [OR]
  RewriteCond %{HTTP_HOST} !^www\. [NC]
  RewriteRule ^ https://www.example.com%{REQUEST_URI} [L,R=301]
  ```

- [ ] **WP Rocket**:
  - *Cache separata per dispositivi mobili* spenta, salvo temi che usano `wp_is_mobile()`: con la
    cache mobile separata WP Rocket non scrive le regole `.htaccess` e ogni pagina in cache passa
    da PHP
  - *Rimozione del CSS inutilizzato* e *caricamento asincrono del CSS* spenti
  - *Preload fonts* spento: il tema precarica già i suoi font (`theme_preload_assets`), quello
    automatico usa i dati raccolti dal beacon, che restano quelli del CSS di quando sono stati raccolti
  - *Durata della cache*: prima di alzarla oltre le 10 ore di default, cerca `nonce` nell'HTML in
    cache e verifica chi lo usa. Un nonce scaduto rompe le chiamate AJAX che ne dipendono
  - Dopo ogni deploy: *Svuota la cache* per **tutte** le lingue. Svuotandone una sola i file
    minificati restano
  - Dopo un deploy che cambia CSS, font o immagini sopra la piega: prima *Clear Priority Elements*
    (barra di amministrazione, menu WP Rocket), poi *Svuota la cache*. I dati del beacon (immagine
    LCP, font da precaricare) si azzerano da soli solo al cambio tema, dei permalink o di versione di
    WP Rocket
- [ ] **Icone**: `assets/icons/` caricata sul server (è fuori da git)
- [ ] **Plugin di sviluppo** disattivati in produzione (Query Monitor, Yoast Test Helper…)

## 🎨 Convenzioni CSS

Tailwind 4 con `@import`, `@theme` e `@utility` — niente `tailwind.config.js`.

**Token funzionali, mai nomi colore.** La palette prende il nome dal ruolo, così lo stesso
foglio di stile funziona su ogni progetto cambiando sette valori:

```css
/* dev/css/styles.css */
@theme {
  --color-accent: #609422;  /* brand */
  --color-light:  #f2f1f0;  /* bande chiare (data-bg="light") */
  --color-dark:   #22262a;  /* bande scure, testi forti */
  --color-darker: #121417;  /* footer, overlay */
  --color-body:   #64748b;  /* testo corrente */
  --color-error:  #dc2626;  /* validazione form */
  --color-focus:  #1d4ed8;  /* anello di focus, visibile su ogni sfondo */
}
```

Nessun `slate-*` / `neutral-*` / `sky-*` nel codice.

**Niente `@apply`.** Nei file CSS si scrive CSS, usando i token come custom property:

```css
.btn {
  padding-inline: calc(var(--spacing) * 4);
  border-radius: var(--radius-md);
  background: var(--color-light);
  font-size: var(--text-sm);
}
```

Le utility stanno nei template, non dentro il CSS.

**Cascata a layer espliciti**, dichiarati sugli import:
`base` → `components` (CSS del tema e dei plugin) → `utilities` (Tailwind) → `overrides`.

Conseguenza pratica: **una utility in un template batte sempre il CSS di componente**.
In `overrides` va solo ciò che deve vincere per forza — oggi il solo `layout/section-bg.css`,
la cui inversione testi su `data-bg="dark"` deve battere un `text-accent` scritto nel markup.

Corollario: lo stile base di un componente e i suoi stati vanno nello *stesso* file. Se lo stato
sta nel CSS (`.nav-item.active`) mentre la base sta nelle utility del template
(`after:scale-y-0`), lo stato perde in silenzio.

Incluso un config Biome che gestisce la sintassi Tailwind 4.

## 📝 Changelog

### v8.4 — Player nella lingua del sito (corrente)

- 🌍 Etichette e menu di Video.js tradotti secondo `<html lang>`: `<media-i18n>` nelle macro `mp4()` ed
  `embed()`, italiano registrato subito. Il bundle del player passa da ~109 a ~156 KB gzip
- 🐛 La voce "Video.js vX.Y" del menu contestuale è nascosta anche nei player aggiunti dopo il caricamento

### v8.3.2

- 🧹 Rimosso `@tailwindcss/typography`: nessun template usava `prose`, i testi ricchi passano da `typo-r`

### v8.3.1

- 🐛 `npm run dist` impacchetta la versione corrente: non compila più e non cambia la versione. Prima si
  lancia `npm run build`; se in `assets/` c'è una build di sviluppo (`watch`) si ferma
- 🐛 Esclusa dallo zip la cache Twig di Timber (`vendor/timber/timber/cache`): si rigenera sul server
- 🔢 Versione del tema sempre `1.0vN`, anche in sviluppo: WordPress confronta solo il numero finale, quindi
  ripartire da 1 passando da `d` a `v` risultava un downgrade

### v8.3 — Zip di distribuzione

- 📦 `npm run dist`: build di produzione + `dist/<tema>-<versione>.zip`, da caricare in Aspetto → Temi →
  Aggiungi → Carica tema. Dentro solo ciò che serve a runtime, `vendor/` e icone comprese; le
  esclusioni stanno in `dev/make-dist.mjs`
- ⚠️ La cartella del tema deve avere lo stesso nome in locale e sul server, altrimenti WordPress ne
  installa un secondo. Il caricamento sostituisce tutta la cartella: i gruppi ACF modificati in
  produzione vanno riportati prima in `acf-json/`
- 🐛 `npm run build` esce con un codice di errore quando la build fallisce (prima usciva con 0)
- 🔒 Timber 2.6.0 e Twig 3.31.1: chiudono le vulnerabilità segnalate da `composer audit`

### v8.2 — Video.js 10

- 🎥 Video.js 10 al posto di vLitejs per MP4, YouTube e Vimeo: player a custom element
  (`<video-player>` + `<video-skin>`), stile tramite le variabili `--media-*` in `plugins/videojs.css`
- ⚡ Player in un bundle separato (`videojs.min.js`, ~109 KB gzip), caricato da `scripts.js` solo se la
  pagina contiene un player
- 🔒 Embed YouTube/Vimeo con `preload="none"`: nessun iframe, API o cookie del servizio prima del play
- 🖼️ `video_thumb()`: senza poster, gli embed usano la miniatura del servizio (in cache 30 giorni)
- 🎞️ `visual: true` produce un video di sfondo senza player, con `.visual-video` per il parallax
- ⚠️ Le macro `mp4()` ed `embed()` si chiamano come prima, ma cambia il markup: CSS o JS di progetto
  agganciati a `.v-vlite`, `.v-*`, `data-visual` o `data-provider` vanno rivisti
- 📦 Dipendenze npm aggiornate

### v8.1 — Timber AVIF 7, icone SVG, go-live

- 🖼️ Timber AVIF passa da file copiato nel tema (`functions/avif.php`, 6.0) a pacchetto Composer:
  `zenotds/timber-avif` `^7.0` dal repository GitHub, avviato con `TimberAVIF\Plugin::load()`
- 🧩 La macro `image()` delega a `@timber-avif/macros.twig`: stesse chiamate, in più `disclosure`
  e `sizes="auto"` sulle immagini lazy
- 🗑️ Via `functions/avif.php` e `languages/` in root: le traduzioni dell'admin arrivano col pacchetto
- 🎚️ JPEG di default a 82 (era 95): con la v7 l'AVIF parte dal file a dimensione piena, il JPEG è
  solo la riserva
- ⚠️ Rimossi `|toavif`, `|avif_src`, `|webp_src` e `image.avif`/`.webp`/`.best`; resta `|best_src`
- ⚡ Opzioni ACF (`settings` nel context) in object cache per lingua, svuotata a ogni salvataggio e
  a ogni scrittura di `options_*` (wp-cli compreso): con Redis evita di riformattare tutte le opzioni
  a ogni render (misurati ~70 ms su 47 campi)
- ⚡ CSS di Contact Form 7 inline nell'head invece di un `<link>` render-blocking
- ⚡ WP Rocket: Automatic Lazy Rendering spento, perché `content-visibility: auto` senza
  `contain-intrinsic-size` collassa le sezioni fuori schermo (layout shift, posizioni di
  ScrollTrigger sbagliate). Asset del tema esclusi dal minify: sono già minificati, e svuotando
  una lingua sola restava servito il minificato vecchio
- 🐛 `window.Alpine` era `undefined`: `Alpine.start()` non restituisce l'istanza
- 📋 Checklist di go-live nel README
- 🔣 Icone Font Awesome come SVG inline al posto del webfont (`functions/icons.php`,
  `npm run make:icons`): nessun font da 100-300 KB a stile nel percorso critico e nessuna icona
  invisibile durante il caricamento. Template su `far` (regular) e `fab`; via gli import FA
  commentati, `--font-icons`/`--font-brands` e i preload FA in `enqueue.php`
- 🔣 Pallino degli elenchi in `.typo-r` disegnato in CSS invece del glifo `circle-small` del font
- 🔣 Icone negli pseudo-elementi: `url("icon:stile/nome")` nei CSS diventa l'SVG come data URI, da
  usare come `mask`
- 🌍 `npm run make:pot`: `lang/theme.pot` con le stringhe del dominio `theme` da PHP **e Twig**
  (pacchetto wp-cli `timber/wp-i18n-twig`), da importare in WPML String Translation

### v8.0 — Immagini responsive, difetti a monte, potatura

Due mesi e mezzo di uso continuo della 7.5 su un tema di produzione hanno prodotto un elenco di
difetti del framework e un gruppo di soluzioni che si sono rivelate convenzioni. Questa versione le
porta a monte. **È una migrazione, non un aggiornamento**: vedi la sezione qui sotto.

**Immagini — Timber AVIF 6.0**
- 🖼️ La macro `image()` emette un `srcset` a descrittori `w` su **un insieme di larghezze canoniche
  condiviso da tutto il tema**, invece di un `<source media>` per breakpoint con densità fisse 1x/2x
- 📉 Misurato sul tema di partenza: 20 ricette `sizes` distinte per 21 chiamate, 98 dimensioni
  generate, 185 varianti della sola immagine hero. Nessun file riusato fra moduli
- ⚡ Il difetto non era estetico: **la vecchia macro causava l'avviso PageSpeed che doveva togliere**.
  Con due soli gradini, un dispositivo a DPR 1,75 è costretto a prendere quello sopra e scarica ~2×
  i byte che gli servono. Col `w` il browser sceglie il gradino giusto: **−59%** sul caso misurato
- 🌍 Admin di Timber AVIF tradotto (`languages/` in root, italiano incluso)
- 🎚️ `jpeg_quality` non è più forzato a 100 (la qualità la governa Timber AVIF, che registra lui
  quel filtro) e le size intermedie di WordPress si tolgono tutte dal filtro, non da `init`

**Difetti del framework corretti**
- 💥 Il filtro `unique_id` era applicato a **tutti** gli array ACF invece che a repeater e flexible:
  **fatal** `offset on string` al primo repeater dentro un `group`
- 🌐 Opzioni ACF senza fallback sulla lingua di default: con WPML la seconda lingua era **senza
  logo, senza menu e senza footer** finché non si compilavano le opzioni — non "in inglese", assente
- ♿ `forms.css` azzerava l'outline dei campi, annullando il `*:focus-visible` globale
- 🏷️ Gli id di checkbox e radio non portavano lo unit-tag CF7: due form nella stessa pagina
  collidevano su `privacy`, gli attributi finivano dentro il `value` e tutti i radio di un gruppo
  condividevano lo stesso id
- 📐 `.typo-r h1` era senza `font-size` (il reset di Tailwind azzera gli heading): restava a 16px
- 🧹 Due collection globali costruite su ogni richiesta e usate da nessun template; `editor-styles`
  non gated su Gutenberg; breadcrumb Yoast con un `</span>` spurio; `icons.css` scritto con `@apply`

**Aggiunte**
- 🔍 **Ponte Yoast per i moduli**: Yoast analizza `post_content`, che su una pagina a moduli è vuoto.
  Il testo dei moduli ora arriva al suo motore JS. Sul tema di partenza erano 14 contenuti su 36
- 📋 `theme_menu_hide_unpublished()`: WP di suo scarta solo il cestino, una bozza resta a menu con
  un permalink `?page_id=`. Toglie anche i discendenti
- 🍞 Breadcrumb rimarkuppato in `<ol><li>` **coi filtri di Yoast** + `partial/breadcrumb.css`
- 🎨 `editor_color_palette()`: fonte unica per i campi ACF e per l'editor classico
- ✍️ Aspetto dei campi form **per elemento e non per classe**; `.icon-svg`, `.scroll-thin`

**Potatura**
- ✂️ Via `author.php`, `sidebar.php`, `custom-page.php`, i template commenti, `tease.twig`,
  `archive-category.twig`, la macro `intro()` e `autoprefixer`
- ⇥ **Tutto il codebase a tab** (71 file erano a spazi, 40 a tab, 1 misto): un editor che formatta
  al salvataggio non produce più righe fantasma a ogni commit

**Dipendenze** — chalk 6 (richiede Node 22+), Alpine 3.17, Swiper 14.2, Tailwind 4.3.3, Lenis 1.3.26

### Migrazione da v7.5 a v8.0

Un tema su 7.5 **non si aggiorna, si migra**. Tre cose, in quest'ordine:

1. **La firma di `macros.image()` cambia.** `sizes` era una mappa di larghezze in pixel per
   breakpoint, ora è una **stringa CSS** che descrive quanto è larga l'immagine a schermo; le
   altezze spariscono e il crop, se serve davvero, sta in `ratio`. Vanno aggiornate **tutte** le
   chiamate. Per tradurre una ricetta non si convertono i vecchi numeri: si legge la griglia attorno
   alla chiamata e si scrive quanto è larga davvero l'immagine. Una `sizes` sbagliata non dà errori —
   sovrastimarla fa scaricare byte inutili, sottostimarla dà un'immagine sfocata. Le ricette dei
   moduli di libreria sono in tabella in `library/README.md`.
   Dopo la migrazione **le vecchie varianti sono orfane**: ogni file `-WxH-c-default.*` a una misura
   che nessuno chiede più resta su disco. Si cancellano, o si usa Tools → Purge.
2. **File rimossi**: se il tema include ancora `tease.twig`, `comment.twig`, `comment-form.twig`,
   `author.twig`, `sidebar.twig`, `page-custom.twig` o la macro `intro()`, vanno sostituiti. Il
   fallback `{% include ['tease-x.twig', 'tease.twig'] %}` non ha più il secondo termine: ogni
   post type che compare in archivio porta il suo tease.
3. **Conversione a tab.** Fatta come commit isolato, così il diff resta leggibile: `git diff -w`
   deve risultare vuoto. Escludere `acf-json/` (li riscrive ACF a 4 spazi) e `wp-config.php`, che
   con il symlink del `postinstall` è la root dell'installazione WordPress.

### v7.5 — Build e igiene CSS

Affila le due cose che ogni progetto tocca ogni giorno: il ciclo di build e i fogli di stile.

**Build**
- ⚡ Rebuild su `esbuild.context()` riusato — CSS 249→60 ms, JS 44→15 ms, build di produzione
  completa 0.75→0.35 s
- 💧 I cambi CSS sono **iniettati senza ricaricare**: menu aperti, modali e posizione di scroll
  sopravvivono a una modifica
- 📄 Config di build per progetto spostata in `devkit.config.json`; `esbuild.js` è ora identico
  tra devkit e progetti e si aggiorna senza conflitti
- 🧹 Via autoprefixer (Tailwind 4 prefissa con Lightning CSS) — 5 KB di prefissi morti in meno
- 🔒 Sourcemap solo in sviluppo e non più committati; lockfile npm/composer ora sì

**CSS**
- 🎨 Tre token funzionali nuovi: `--color-body`, `--color-error`, `--color-focus`
- ✂️ **Rimossi tutti i 93 `@apply`** — i fogli di stile sono CSS puro coi token come custom property
- 🧯 **Rimosse tutte le 37 classi della palette di default** (`slate-*`, `neutral-*`, `sky-*`…)
- 🧱 Layer di cascata espliciti (`base` → `components` → `utilities` → `overrides`): le utility nei
  template battono in modo affidabile il CSS di componente, e l'inversione `data-bg` vince dove deve
- ♿ L'anello di focus è un vero `outline` con offset invece di un ring box-shadow
- 📉 CSS compilato 109,3 → 100,4 KB (18,1 KB gzip)

### v7.0 — Moduli flexible e seam di progetto

Trasforma il boilerplate in una base che avvia un progetto invece di una che va riscritta.

**Novità**
- 🧩 **Sistema di moduli flexible content**: `free` e `media` attivi, altri quattordici in
  `library/modules/`, installati copiandoli dentro
- 📐 **Contratto modulo**: opzioni standard `bg` / `section_id`, campi intro condivisi, ritmo
  verticale governato da `.main > *` così i twig dei moduli non portano spaziatura verticale
- 🌗 Sfondi di sezione `data-bg` con inversione automatica dei testi sulle bande scure, più
  l'opt-out `.surface` per le card che mantengono la propria superficie chiara
- 🎛️ **Seam per progetto**: `functions/config.php` centralizza namespace del tema e flag
  Gutenberg, con supporto ai setup misti (blocchi su alcune pagine, flexible sulle altre)
- 🏗️ Scaffolder `make:module` accanto a `make:block`

**Migliorie**
- Token colore funzionali e scala tipografica fluida in `@theme`
- Reveal per singolo elemento, con skip dei blocchi above-the-fold (niente flash al reload)
- Bundle caricato una volta sola, solo da `functions/enqueue.php`

### v6.0 — Blocchi

- 🧱 Boilerplate blocchi Gutenberg ACF (API v3): auto-discovery da `/blocks/`, render callback
  Timber generico, ACF JSON per blocco, preview nell'inserter, InnerBlocks, `make:block`
- 🖼️ TimberAVIF con coda in background, strumenti admin e supporto WP-CLI
- 🖼️ Macro `image()` responsive più le macro video `mp4()` / `embed()`
- ➕ VenoBox, CountUp.js, `@alpinejs/focus`

**Breaking** — rimosso `laminas-diactoros` (`{{ request }}` è ora un oggetto sanitizzato
semplice), Vidstack sostituito da vLitejs, filtro `iframesrc` rinominato in `video_src`.

### v5.0 — Architettura moderna

- Rimosso Bootstrap e le dipendenze situazionali
- Script custom rifatti come moduli ES6
- Config esbuild con gestione errori e debouncing
- Enqueue WordPress per versioning e cache

**Breaking** — rimozione di Bootstrap.

### v1.x — Prime versioni

Prima release pubblica, poi passaggio da Bootstrap ad Alpine.js e menu Alpine-powered.

## 📄 Licenza

Fornito così com'è per lo sviluppo di temi. Le singole dipendenze mantengono la propria licenza.

## 🙏 Crediti

Realizzato da [@zenotds](https://github.com/zenotds).

Grazie ai team di [Timber](https://timber.github.io/) e [Tailwind CSS](https://tailwindcss.com/),
e a tutti i contributori open source.
