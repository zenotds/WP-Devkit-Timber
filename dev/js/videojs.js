// Video.js 10: custom element auto-registrati, vedi macro mp4() ed embed().
// Bundle separato (~150 KB gz), caricato da scripts.js solo se la pagina contiene un player.
// Testi del player nella lingua della pagina (<media-i18n> nelle macro); l'italiano è registrato subito, le altre lingue si caricano da sole
import "@videojs/html/i18n/locales/it/register";
import "@videojs/html/i18n";
import "@videojs/html/video/player";
import "@videojs/html/video/skin";
import "@videojs/html/media/youtube-video";
import "@videojs/html/media/vimeo-video";

// Nasconde la voce "Video.js vX.Y" (e il separatore prima) dal menu contestuale della skin.
// La skin vive nello shadow DOM: le classi sono interne, se cambiano la voce torna visibile (innocuo).
const hideAbout = new CSSStyleSheet();
hideAbout.replaceSync(`
	.media-context-menu-about,
	.media-context-menu-separator:has(+ .media-context-menu-about) { display: none; }
`);
// All'apertura del menu e non all'avvio: vale anche per i player aggiunti dopo
document.addEventListener("contextmenu", (event) => {
	const sheets = event.target.closest?.("video-skin")?.shadowRoot?.adoptedStyleSheets;
	if (sheets && !sheets.includes(hideAbout)) sheets.push(hideAbout);
}, true);
