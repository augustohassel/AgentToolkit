#!/usr/bin/env node
/**
 * Controla el versionado SemVer sincronizado de los 4 manifiestos del plugin y
 * verifica el registro de corridas de evals en evals/README.md.
 *
 * Uso:
 *   node scripts/version-plugin.mjs --bump patch|minor|major
 *   node scripts/version-plugin.mjs --check-evals [--base origin/dev]
 *   node scripts/version-plugin.mjs --check-version [--base origin/master]
 *   node scripts/version-plugin.mjs --check-evals --check-version [--base origin/master]
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const SEMVER_CORE_RE = /^(\d+)\.(\d+)\.(\d+)$/;
const EVALS_README = "evals/README.md";
const RUNS_SECTION = "## Tabla de corridas por modelo";
const RUN_ROW_RE = /^\|\s*\d{4}-\d{2}-\d{2}/;

const MANIFEST_PATHS = {
  claudePlugin: ".claude-plugin/plugin.json",
  claudeMarketplace: ".claude-plugin/marketplace.json",
  antigravityPlugin: "plugins/skills-personales/plugin.json",
  installedVersion: "plugins/skills-personales/installed_version.json",
};

const DISTRIBUTABLE_PREFIXES = [
  "skills/",
  "agents/",
  "rules/",
  ".claude-plugin/",
  "plugins/skills-personales/",
];
const DISTRIBUTABLE_EXACT = new Set([".mcp.json"]);

const EVAL_PIECE_PATTERNS = [
  /^skills\/([^/]+)\//,
  /^plugins\/skills-personales\/skills\/([^/]+)\//,
  /^rules\/([^/]+)\.md$/,
  /^agents\/([^/]+)\.md$/,
];

function usage() {
  console.log(
    [
      "Uso:",
      "  node scripts/version-plugin.mjs --bump patch|minor|major",
      "  node scripts/version-plugin.mjs --check-evals [--base origin/dev]",
      "  node scripts/version-plugin.mjs --check-version [--base origin/master]",
      "  node scripts/version-plugin.mjs --check-evals --check-version [--base origin/master]",
    ].join("\n")
  );
}

function parseArgs(argv) {
  const opts = {
    bump: null,
    checkVersion: false,
    checkEvals: false,
    base: null,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--bump") {
      const next = argv[i + 1];
      if (!["patch", "minor", "major"].includes(next)) {
        throw new Error('Valor inválido para --bump. Usá "patch", "minor" o "major".');
      }
      opts.bump = next;
      i += 1;
    } else if (arg === "--check-version") {
      opts.checkVersion = true;
    } else if (arg === "--check-evals") {
      opts.checkEvals = true;
    } else if (arg === "--base") {
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        throw new Error("Falta una referencia Git válida para --base (ej. origin/master).");
      }
      opts.base = next;
      i += 1;
    } else if (arg === "-h" || arg === "--help") {
      usage();
      process.exit(0);
    } else {
      throw new Error(`Argumento no reconocido: ${arg}`);
    }
  }

  if (opts.bump && (opts.checkVersion || opts.checkEvals)) {
    throw new Error("No se puede combinar --bump con --check-version o --check-evals.");
  }
  if (!opts.bump && !opts.checkVersion && !opts.checkEvals) {
    throw new Error("Indicá una operación: --bump, --check-version y/o --check-evals.");
  }

  return opts;
}

function runGit(args) {
  return spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
}

function ensureGitRef(ref) {
  const res = runGit(["rev-parse", "--verify", "--quiet", `${ref}^{commit}`]);
  if (res.status !== 0) {
    throw new Error(
      `La referencia Git "${ref}" no existe en este repositorio local. ` +
        `Ejecutá "git fetch origin" (o en CI configurá fetch-depth: 0) antes de validar.`
    );
  }
}

function parseSemver(version, sourceLabel) {
  const match = typeof version === "string" ? version.match(SEMVER_CORE_RE) : null;
  if (!match) {
    throw new Error(`Versión SemVer inválida en ${sourceLabel}: "${version}" (se espera X.Y.Z).`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function compareSemver(a, b) {
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

function readJsonFile(relPath) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Archivo requerido no encontrado: ${relPath}`);
  }
  try {
    return JSON.parse(fs.readFileSync(fullPath, "utf8"));
  } catch (err) {
    throw new Error(`JSON inválido en ${relPath}: ${err.message}`);
  }
}

function writeJsonFile(relPath, data) {
  const fullPath = path.join(ROOT, relPath);
  fs.writeFileSync(fullPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function readManifestsAndValidateSync() {
  const claudePlugin = readJsonFile(MANIFEST_PATHS.claudePlugin);
  const claudeMarketplace = readJsonFile(MANIFEST_PATHS.claudeMarketplace);
  const antigravityPlugin = readJsonFile(MANIFEST_PATHS.antigravityPlugin);
  const installedVersion = readJsonFile(MANIFEST_PATHS.installedVersion);

  const entries = [
    { label: `${MANIFEST_PATHS.claudePlugin} (version)`, value: claudePlugin.version },
    {
      label: `${MANIFEST_PATHS.claudeMarketplace} (metadata.version)`,
      value: claudeMarketplace.metadata?.version,
    },
    { label: `${MANIFEST_PATHS.antigravityPlugin} (version)`, value: antigravityPlugin.version },
    { label: `${MANIFEST_PATHS.installedVersion} (version)`, value: installedVersion.version },
  ];

  if (!Array.isArray(claudeMarketplace.plugins) || claudeMarketplace.plugins.length === 0) {
    throw new Error(`${MANIFEST_PATHS.claudeMarketplace}: "plugins" debe ser un array no vacío.`);
  }
  for (const plugin of claudeMarketplace.plugins) {
    entries.push({
      label: `${MANIFEST_PATHS.claudeMarketplace} (plugins[${plugin.name}].version)`,
      value: plugin.version,
    });
  }

  const parsedFirst = parseSemver(entries[0].value, entries[0].label);
  const expected = entries[0].value;
  for (const item of entries.slice(1)) {
    parseSemver(item.value, item.label);
    if (item.value !== expected) {
      throw new Error(
        `Manifiestos desincronizados: ${item.label} tiene "${item.value}" ` +
          `pero ${entries[0].label} tiene "${expected}". Alinealos antes de continuar.`
      );
    }
  }

  return {
    version: expected,
    semver: parsedFirst,
    claudePlugin,
    claudeMarketplace,
    antigravityPlugin,
    installedVersion,
  };
}

function bumpVersion(type) {
  const state = readManifestsAndValidateSync();
  const [major, minor, patch] = state.semver;
  const next =
    type === "major"
      ? `${major + 1}.0.0`
      : type === "minor"
        ? `${major}.${minor + 1}.0`
        : `${major}.${minor}.${patch + 1}`;

  state.claudePlugin.version = next;
  state.claudeMarketplace.metadata.version = next;
  for (const plugin of state.claudeMarketplace.plugins) {
    plugin.version = next;
  }
  state.antigravityPlugin.version = next;
  state.installedVersion.version = next;

  writeJsonFile(MANIFEST_PATHS.claudePlugin, state.claudePlugin);
  writeJsonFile(MANIFEST_PATHS.claudeMarketplace, state.claudeMarketplace);
  writeJsonFile(MANIFEST_PATHS.antigravityPlugin, state.antigravityPlugin);
  writeJsonFile(MANIFEST_PATHS.installedVersion, state.installedVersion);

  console.log(`✅ Versión actualizada (${type}): v${state.version} -> v${next}`);
  for (const relPath of Object.values(MANIFEST_PATHS)) {
    console.log(`   - ${relPath}`);
  }
}

function getDiffFiles(base, { excludeDeleted = false } = {}) {
  const args = ["diff", "--name-only", "-z"];
  if (excludeDeleted) {
    args.push("--diff-filter=d");
  }
  args.push(`${base}...HEAD`);
  const res = runGit(args);
  if (res.status !== 0) {
    throw new Error(`No se pudo obtener git diff contra ${base}: ${res.stderr.trim()}`);
  }
  return res.stdout.split("\0").filter(Boolean);
}

function isDistributablePath(relPath) {
  if (DISTRIBUTABLE_EXACT.has(relPath)) return true;
  return DISTRIBUTABLE_PREFIXES.some((prefix) => relPath.startsWith(prefix));
}

function checkVersion(base) {
  ensureGitRef(base);
  const current = readManifestsAndValidateSync();
  const changedFiles = getDiffFiles(base);
  const distributableChanged = changedFiles.filter(isDistributablePath);

  if (distributableChanged.length === 0) {
    console.log(
      `✅ Sin cambios en paths distribuibles respecto de ${base}; no se requiere incremento de versión (actual: v${current.version}).`
    );
    return;
  }

  const baseShow = runGit(["show", `${base}:${MANIFEST_PATHS.claudePlugin}`]);
  if (baseShow.status !== 0) {
    console.log(
      `✅ ${MANIFEST_PATHS.claudePlugin} no existía en ${base}; versión inicial verificada (v${current.version}).`
    );
    return;
  }

  let baseJson;
  try {
    baseJson = JSON.parse(baseShow.stdout);
  } catch (err) {
    throw new Error(`No se pudo parsear ${base}:${MANIFEST_PATHS.claudePlugin}: ${err.message}`);
  }

  const baseSemver = parseSemver(baseJson.version, `${base}:${MANIFEST_PATHS.claudePlugin}`);
  if (compareSemver(current.semver, baseSemver) <= 0) {
    throw new Error(
      `Hay ${distributableChanged.length} archivo(s) distribuible(s) modificado(s) respecto de ${base}, ` +
        `pero la versión actual (v${current.version}) no es mayor que la de ${base} (v${baseJson.version}).\n` +
        `Subí la versión ejecutando:\n` +
        `  node scripts/version-plugin.mjs --bump patch|minor|major`
    );
  }

  console.log(
    `✅ Versión incrementada correctamente respecto de ${base}: v${baseJson.version} -> v${current.version} (${distributableChanged.length} archivo(s) distribuible(s)).`
  );
}

function parseEvalRuns(markdownContent) {
  const runs = new Map();
  const lines = markdownContent.replace(/\r\n/g, "\n").split("\n");
  let inSection = false;
  let inFence = false;

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    if (line.startsWith("## ")) {
      inSection = line.trim() === RUNS_SECTION;
      continue;
    }

    if (inSection && RUN_ROW_RE.test(line)) {
      const cells = line
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split(/(?<!\\)\|/)
        .map((c) => c.trim());
      if (cells.length === 6) {
        const key = cells.slice(0, 4).join("\u001f");
        runs.set(key, { pieceCell: cells[2], row: line });
      }
    }
  }
  return runs;
}

function readEvalsRunsAtRef(ref) {
  const exists = runGit(["cat-file", "-e", `${ref}:${EVALS_README}`]);
  if (exists.status !== 0) {
    return new Map();
  }
  const show = runGit(["show", `${ref}:${EVALS_README}`]);
  if (show.status !== 0) {
    throw new Error(`No se pudo leer ${ref}:${EVALS_README}: ${show.stderr.trim()}`);
  }
  return parseEvalRuns(show.stdout);
}

function extractEvalPiece(relPath) {
  for (const re of EVAL_PIECE_PATTERNS) {
    const match = relPath.match(re);
    if (match) return match[1];
  }
  return null;
}

function checkEvals(base) {
  ensureGitRef(base);
  const changedFiles = getDiffFiles(base, { excludeDeleted: true });
  const touchedPieces = [...new Set(changedFiles.map(extractEvalPiece).filter(Boolean))].sort();

  if (touchedPieces.length === 0) {
    console.log(`✅ Sin cambios en skills, reglas ni subagentes respecto de ${base}.`);
    return;
  }

  const baseRuns = readEvalsRunsAtRef(base);
  const headRuns = readEvalsRunsAtRef("HEAD");
  const newRuns = [];
  for (const [key, entry] of headRuns.entries()) {
    if (!baseRuns.has(key)) {
      newRuns.push(entry);
    }
  }

  const missing = touchedPieces.filter(
    (piece) => !newRuns.some((entry) => entry.pieceCell.includes(`\`${piece}\``))
  );

  if (missing.length > 0) {
    throw new Error(
      `Las siguientes piezas cambiaron respecto de ${base} sin sumar una fila nueva en ${EVALS_README} ` +
        `("${RUNS_SECTION}") que las nombre entre backticks en la columna Pieza: ${missing.join(", ")}.\n` +
        `Corré sus evals con el subagente evaluador y registrá el resultado antes de mergear.`
    );
  }

  console.log(
    `✅ Evals registradas correctamente respecto de ${base}: ${touchedPieces.join(", ")}.`
  );
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.bump) {
    bumpVersion(opts.bump);
    return;
  }
  if (opts.checkEvals) {
    checkEvals(opts.base || "origin/dev");
  }
  if (opts.checkVersion) {
    checkVersion(opts.base || "origin/master");
  }
}

try {
  main();
} catch (err) {
  console.error(`❌ ${err.message}`);
  process.exit(1);
}
