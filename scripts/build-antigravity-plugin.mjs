#!/usr/bin/env node
/**
 * Ensambla el bundle completo de Antigravity (skills-personales) a partir de la fuente única en raíz:
 * - skills/ (5 skills multiplataforma autocontenidas)
 * - agents/ (subagentes de solo lectura: analista, supervisor y evaluador)
 * - rules/ (reglas transversales del toolkit)
 * - .mcp.json (genera mcp_config.json para Antigravity)
 * - plugins/skills-personales/ (adaptador exclusivo de Antigravity: plugin.json, installed_version.json, actualizar-toolkit)
 *
 * Garantiza archivos reales (nunca symlinks internos) y validación previa de frontmatter y versiones.
 *
 * Uso:
 *   node scripts/build-antigravity-plugin.mjs [--out <dir>] [--zip [ruta.zip]] [--skip-check]
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const opts = {
    outDir: path.join(ROOT, "dist", "antigravity", "skills-personales"),
    zipPath: null,
    skipCheck: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--out") {
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        throw new Error("Falta un directorio válido para --out");
      }
      opts.outDir = path.resolve(ROOT, next);
      i += 1;
    } else if (arg === "--zip") {
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        opts.zipPath = path.resolve(ROOT, next);
        i += 1;
      } else {
        opts.zipPath = path.join(ROOT, "dist", "skills-personales.zip");
      }
    } else if (arg === "--skip-check") {
      opts.skipCheck = true;
    } else if (arg === "-h" || arg === "--help") {
      console.log(
        "Uso: node scripts/build-antigravity-plugin.mjs [--out <dir>] [--zip [ruta.zip]] [--skip-check]"
      );
      process.exit(0);
    } else {
      throw new Error(`Argumento no reconocido: ${arg}`);
    }
  }
  return opts;
}

function copyRealRecursive(src, dest) {
  const stat = fs.lstatSync(src);
  if (stat.isSymbolicLink()) {
    throw new Error(`Symlink no permitido durante el empaquetado: ${src}`);
  }
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRealRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else if (stat.isFile()) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    fs.chmodSync(dest, stat.mode);
  }
}

function verifyNoSymlinks(dir) {
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.lstatSync(full);
    if (stat.isSymbolicLink()) {
      throw new Error(`Se detectó un symlink en el bundle generado: ${full}`);
    }
    if (stat.isDirectory()) {
      verifyNoSymlinks(full);
    }
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (!opts.skipCheck) {
    execFileSync(process.execPath, [path.join(ROOT, "scripts", "check-frontmatter.mjs")], {
      stdio: "inherit",
    });
  }

  const agSource = path.join(ROOT, "plugins", "skills-personales");
  const skillsSource = path.join(ROOT, "skills");
  const agentsSource = path.join(ROOT, "agents");
  const rulesSource = path.join(ROOT, "rules");
  const mcpSource = path.join(ROOT, ".mcp.json");
  const licensePath = path.join(ROOT, "LICENSE");

  for (const [label, srcPath] of [
    ["adaptador de Antigravity", agSource],
    ["skills", skillsSource],
    ["agents", agentsSource],
    ["rules", rulesSource],
    [".mcp.json", mcpSource],
  ]) {
    if (!fs.existsSync(srcPath)) {
      throw new Error(`No existe la fuente requerida (${label}): ${srcPath}`);
    }
  }

  // Guarda de seguridad: evitar borrar el repo, un ancestro o los directorios fuente
  const isSameOrParent = (candidate, target) => {
    const relPath = path.relative(candidate, target);
    return relPath === "" || (!relPath.startsWith("..") && !path.isAbsolute(relPath));
  };
  if (isSameOrParent(opts.outDir, ROOT)) {
    throw new Error(
      `Directorio --out inseguro (${opts.outDir}): no puede coincidir con ni contener la raíz del repositorio (${ROOT})`
    );
  }
  for (const srcDir of [agSource, skillsSource, agentsSource, rulesSource]) {
    if (isSameOrParent(opts.outDir, srcDir) || isSameOrParent(srcDir, opts.outDir)) {
      throw new Error(
        `Directorio --out inseguro (${opts.outDir}): no puede coincidir con ni superponerse a ${srcDir}`
      );
    }
  }

  // 1. Limpiar destino y copiar adaptador exclusivo de Antigravity
  fs.rmSync(opts.outDir, { recursive: true, force: true });
  fs.mkdirSync(opts.outDir, { recursive: true });
  copyRealRecursive(agSource, opts.outDir);

  // 2. Copiar skills/, agents/ y rules/ desde la fuente única en raíz (archivos reales)
  const destSkillsDir = path.join(opts.outDir, "skills");
  fs.mkdirSync(destSkillsDir, { recursive: true });

  const promotedSkills = fs
    .readdirSync(skillsSource, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  for (const skillName of promotedSkills) {
    copyRealRecursive(path.join(skillsSource, skillName), path.join(destSkillsDir, skillName));
  }

  copyRealRecursive(agentsSource, path.join(opts.outDir, "agents"));
  copyRealRecursive(rulesSource, path.join(opts.outDir, "rules"));

  // 3. Generar mcp_config.json a partir de la fuente única .mcp.json
  const mcpData = JSON.parse(fs.readFileSync(mcpSource, "utf8"));
  const agMcpConfig = {
    $schema: "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json",
    ...mcpData,
  };
  fs.writeFileSync(
    path.join(opts.outDir, "mcp_config.json"),
    `${JSON.stringify(agMcpConfig, null, 2)}\n`,
    "utf8"
  );

  if (fs.existsSync(licensePath)) {
    fs.copyFileSync(licensePath, path.join(opts.outDir, "LICENSE"));
  }

  verifyNoSymlinks(opts.outDir);

  const bundledSkills = fs
    .readdirSync(destSkillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(destSkillsDir, d.name, "SKILL.md")))
    .map((d) => d.name)
    .sort();

  const pluginJson = JSON.parse(fs.readFileSync(path.join(opts.outDir, "plugin.json"), "utf8"));
  console.log(
    `📦 Bundle de Antigravity ensamblado (v${pluginJson.version}) en: ${path.relative(ROOT, opts.outDir) || opts.outDir}`
  );
  console.log(`   Skills incluidas (${bundledSkills.length}): ${bundledSkills.join(", ")}`);
  console.log("   Incluye: agents/, rules/, mcp_config.json (desde .mcp.json) y LICENSE");

  if (opts.zipPath) {
    fs.mkdirSync(path.dirname(opts.zipPath), { recursive: true });
    fs.rmSync(opts.zipPath, { force: true });
    execFileSync("zip", ["-rq", opts.zipPath, "."], { cwd: opts.outDir, stdio: "inherit" });
    console.log(`🗜️  Archivo ZIP generado: ${path.relative(ROOT, opts.zipPath) || opts.zipPath}`);
  }
}

try {
  main();
} catch (err) {
  console.error(`❌ Error al ensamblar bundle de Antigravity: ${err.message}`);
  process.exit(1);
}
