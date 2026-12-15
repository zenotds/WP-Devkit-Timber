# ROADMAP — backlog del devkit

> Backlog del **devkit**, non di un progetto (quello sta in `.claude/PROJECT.md`).
> Ogni voce ha il contesto e i numeri che l'hanno motivata, così si riparte senza rianalizzare.

Le misure qui sotto sono aggiornate alla v8.0.

## 1. Code splitting del bundle JS

> Dalla v8.2 il player video (Video.js 10) è già un bundle a parte, caricato solo dove serve: vLite non è più nel bundle principale. I totali qui sotto sono precedenti.

**Perché.** Il bundle è **367 KB min / 122 KB gzip** e viene caricato su ogni pagina, anche
su una di solo testo. Il codice del tema è 6.6 KB: tutto il resto è libreria.

| | KB min |
|---|---|
| gsap + ScrollTrigger | 111.6 |
| swiper | 93.4 |
| alpinejs | 45.5 |
| @alpinejs/focus | 24.9 |
| lenis | 17.9 |
| venobox | 16.7 |
| countup.js | 6.6 |
| **codice del tema** | **6.6** |

**Come.** `splitting: true` + `format: "esm"` in `createBuildOptions()`, `import()` dinamico dietro
guardia di selettore in `dev/js/scripts.js`, enqueue con `type="module"` (o `wp_enqueue_script_module()`,
WP 6.5+). Stima: ~40 KB gzip iniziali.

**Trappole già trovate provandolo:**
- `import("swiper/modules")` sul barrel **disattiva il tree-shaking**: 83 KB invece di ~20.
  Vanno importati i singoli moduli (`swiper/modules/navigation`, …).
- VenoBox deve girare **dopo** Swiper (ripulisce le `.venobox` dalle slide clonate dal loop).
- `[data-loop]` sta sul wrapper di ogni modulo flexible, quindi GSAP si caricherebbe quasi sempre.
  Il guadagno vero su GSAP arriva solo sostituendo i reveal con scroll-driven animations CSS
  (`animation-timeline: view()`), che è un cambio di resa da valutare a parte.
- Serve `chunkNames` + pulizia dei chunk orfani a ogni build.

**Stato.** Provato e funzionante sulla 7.5 (356 → 97.7 KB iniziali), poi rimosso: si tiene un bundle unico
finché non si decide anche la questione GSAP.

## 2. `functions/avif.php` → pacchetto composer — CHIUSA in v8.0

Risolta diversamente: la libreria vive nella sua repo (`zenotds/timber-avif`), che resta la
sorgente per i temi esistenti, e nel devkit è già integrata e distribuita. Un fix nasce lì e
scende nel devkit a ogni rilascio, senza il peso di un pacchetto composer e di un mu-plugin.
Resta valido l'effetto collaterale che la voce indicava: se servisse un `bizen/theme-core` con
twig filters, forms e acf helpers, è da lì che si parte.

## 3. Modulo dual-consumer (flexible + Gutenberg)

**Perché.** Oggi un modulo esiste solo come layout flexible. Passare un progetto a Gutenberg
vuol dire riscrivere i moduli; mantenere entrambi vuol dire due dispense.

**Come.** Un modulo, due consumer: il twig legge i campi da una variabile normalizzata

```twig
{% set f = fields|default(content) %}
```

`page-content.twig` passa `content`, il renderer di blocco passa i campi ACF del blocco.
Stesso `fields.json`, stesso twig, due modi di inserirlo in pagina.

**Perché conviene.** Il 90% c'è già: `functions/blocks.php` fa auto-discovery e render generico,
`library/modules/*/` ha già `fields.json` + `block-*.twig`, e `make:block` / `make:module`
scaffoldano. Serve che il generatore produca sia il layout flexible sia il `block.json`.

**Cosa NON fare.** Block theme / FSE: template HTML e `theme.json` come autorità sono un
downgrade per design custom governato al pixel. Gutenberg-come-editor e block-theme sono
due decisioni separate — la seconda resta un no.

## 4. Soglia del menu desktop con una container query (Safari)

**Perché.** Con le scrollbar classiche (mouse collegato o «mostra sempre le barre») Safari esclude la scrollbar dalla larghezza delle media query, Chrome e Firefox la includono. A una finestra di 1280px `@media (min-width: 1280px)` è vera in Chrome e falsa in Safari: il menu `xl:` sparisce solo in Safari, e torna allargando di 15-20px. Non c'è una proprietà CSS che lo uniformi (`scrollbar-gutter` agisce sul layout, non sulle query). Capita spesso.

**Come.** Le soglie che dipendono dallo spazio disponibile si misurano sull'elemento, non sul viewport: la larghezza di un box esclude la scrollbar in tutti i browser. Fatto su Galdi (verificato in Safari il 06/10/2026):

```css
/* @theme: ogni --container-* diventa una variante di Tailwind 4 */
--container-nav: 75rem;
```

```html
<header class="site-header @container …">
	<nav class="hidden @nav:flex">…</nav>              <!-- menu -->
	<button class="@nav:hidden">…</button>             <!-- burger -->
	<div class="ml-auto flex @nav:ml-6">…</div>        <!-- icone -->
</header>
```

La soglia si sceglie sul contenuto (logo + menu + icone), non su un breakpoint standard; tenerla un po' sotto 1280 fa sì che una finestra di 1280 mostri il menu in tutti i browser.

**Trappole.**
- `container-type: inline-size` aggiunge il contenimento di layout: il container diventa il containing block anche dei discendenti `position: fixed`. Niente overlay `fixed` dentro l'header (su Galdi la ricerca è diventata un drawer `absolute`).
- Gli elementi fuori dal container (l'offcanvas mobile) non vedono la variante: niente `xl:hidden` sull'offcanvas, a menu chiuso è già invisibile, e una seconda soglia diversa crea incongruenze.
- Le media query restano giuste per le scelte legate al dispositivo (header sticky da `lg`, cambio colore allo scroll), dove qualche pixel non conta.

**Da portare a monte**: `partial/header.twig`, `partial/main-menu.twig`, un `--container-nav` di default nel `@theme` e una riga nella sezione CSS di CLAUDE.md.

## 5. Menu mobile: un solo backdrop per tutti i livelli

**Perché.** Nel devkit ogni livello dell'offcanvas (`mobile-menu.twig`, macro `offcanvas`) ha il suo `.backdrop`. Prima si sommavano andando in profondità; corretto in parte, ogni livello accende il suo e spegne gli altri, ma a ogni cambio di pannello il velo si spegne e si riaccende: su un sito scuro il fade-out/fade-in è molto evidente.

**Come.** Un backdrop unico fuori dai pannelli, acceso finché un pannello qualsiasi è attivo. Fatto su Galdi:

```html
<div class="mobile-backdrop" @click="$dispatch('mobile-close')" aria-hidden="true" x-data></div>
<!-- ogni pannello: class="offcanvas offcanvas-mobile", x-on:mobile-close.window="offcanvas = false" -->
```

```css
.mobile-backdrop {
	position: fixed;
	inset: 0;
	z-index: 999; /* sotto i pannelli (1000) */
	background: rgb(0 0 0 / 0.8);
	opacity: 0;
	visibility: hidden;
	transition: opacity 0.5s, visibility 0.5s;
}

body:has(.offcanvas-mobile.active) .mobile-backdrop {
	opacity: 1;
	visibility: visible;
}
```

Funziona perché il cambio di livello (`$dispatch('menu-X'); offcanvas = false`) aggiorna i due pannelli nello stesso tick di Alpine: `:has()` trova sempre almeno un pannello attivo e il velo non si spegne mai. La X e il click sul velo emettono `mobile-close`, che chiude tutti i livelli.

**Da portare a monte**: `partial/mobile-menu.twig` (via i `.backdrop` per livello) e `partial/mobile-menu.css`.

## 6. Swiper mai come grid/flex item: il gotcha del `margin-inline: auto` in CLAUDE.md

**Perché.** Si è ripresentato in Dalmec, Mobilissimo, ThinkWater e Galdi, e ogni volta si è partiti dalla correzione sbagliata. CLAUDE.md oggi copre solo `min-w-0` / `minmax(0, …)`, che **non basta**. Il CSS di Swiper dà a `.swiper` `margin-left: auto; margin-right: auto`: se `.swiper` è lui stesso l'item di una grid o di una flex, il margine auto sull'asse inline disattiva lo stretch e l'item prende la larghezza del contenuto (fit-content → max-content delle slide). Swiper misura quella, scrive le slide in px, il contenuto cresce e il `ResizeObserver` rilegge: slider che si allarga all'infinito. Su Galdi (banda «Packaging e fine linea», `grid lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]` con `.posts-slider.swiper min-w-0` come seconda cella) `grid-cols-1` e `min-w-0` non hanno cambiato niente; l'ha risolto un `<div class="min-w-0">` a blocco attorno allo slider.

**Come.** In CLAUDE.md, sezione CSS, accanto alla voce `min-w-0`: «**`.swiper` non è mai lui l'item di una grid o di una flex**: va dentro un div a blocco (la cella), perché il `margin-inline: auto` di Swiper lo dimensiona sul contenuto. Poi `min-w-0` sulla cella e `minmax(0, …)` sulla traccia». Diagnosi rapida: Chrome headless `--dump-dom` e leggere le larghezze inline delle `.swiper-slide`. Valutare anche un `margin-inline: 0` su `.swiper` in `plugins/swiper.css`, che toglierebbe il problema alla radice (da provare sui moduli media/posts prima di adottarlo). Altri due casi della stessa famiglia, da ThinkWater (PROJECT.md, gotcha sotto D85): Swiper `Grid` in un contenitore senza altezza definita (catena di percentuali + ResizeObserver: `height: auto !important` sulle slide e `resizeObserver: false`), e slider inizializzati in un contenitore `display: none` (misure zero: `update()` all'apertura, o scroll-snap CSS).
