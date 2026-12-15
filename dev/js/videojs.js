// Video.js 10: custom element auto-registrati, vedi macro mp4() ed embed().
// Bundle separato (~100 KB gz), caricato da scripts.js solo se la pagina contiene un player.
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
customElements.whenDefined("video-skin").then(() => {
	for (const skin of document.querySelectorAll("video-skin")) {
		skin.shadowRoot?.adoptedStyleSheets.push(hideAbout);
	}
});
