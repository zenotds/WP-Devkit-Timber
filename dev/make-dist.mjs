// Crea dist/<tema>-<versione>.zip, installabile da Aspetto → Temi → Aggiungi → Carica tema: solo ciò che serve a runtime, vendor/ compreso
//
// Uso: npm run dist   (impacchetta la versione corrente: non compila e non cambia la versione, prima serve npm run build)

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

// Esclusi dallo zip. wp-config.php è il symlink del postinstall: zip lo seguirebbe, impacchettando le credenziali del database. La cache Twig di Timber sta in vendor/ e si rigenera sul server
const EXCLUDE_ROOT = ["dev/*", "dist/*", "vendor/timber/timber/cache/*", "library/*", "node_modules/*", "wp-config.php", "biome.json", "composer.json", "composer.lock", "devkit.config.json", "esbuild.js", "package.json", "package-lock.json"];
const EXCLUDE_ANYWHERE = ["*/.*", "*.md", "*.map", "*.log"];

const root = process.cwd();
// WordPress sostituisce il tema installato solo se la cartella nello zip ha lo stesso nome
const slug = path.basename(root);

if (!fs.existsSync("vendor/autoload.php")) {
	console.error("⚠️  vendor/ mancante: lancia composer install");
	process.exit(1);
}

// watch lascia in assets/ i file di sviluppo, non minificati: si riconoscono dal wrapper di esbuild con gli spazi
const devBuild = fs.readdirSync("assets/js").filter((file) => file.endsWith(".min.js") && fs.readFileSync(`assets/js/${file}`, "utf8").slice(0, 200).includes("(() => {"));
if (devBuild.length) {
	console.error(`⚠️  Build di sviluppo in assets/ (${devBuild.join(", ")}): lancia npm run build`);
	process.exit(1);
}

const version = fs.readFileSync("style.css", "utf8").match(/^\s*\*?\s*Version:\s*(\S+)/im)?.[1];
if (!version) {
	console.error("⚠️  Version non trovata in style.css");
	process.exit(1);
}

const out = path.join(root, "dist", `${slug}-${version}.zip`);
fs.mkdirSync("dist", { recursive: true });
fs.rmSync(out, { force: true });

execFileSync("zip", ["-rqX", out, slug, "-x", ...EXCLUDE_ROOT.map((item) => `${slug}/${item}`), ...EXCLUDE_ANYWHERE], { cwd: path.dirname(root), stdio: "inherit" });

console.log(`📦 dist/${path.basename(out)}: ${(fs.statSync(out).size / 1024 / 1024).toFixed(1)} MB`);
