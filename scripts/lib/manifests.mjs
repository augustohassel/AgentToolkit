/**
 * Fuente única de rutas y validación de paridad SemVer de los 4 manifiestos
 * del plugin compartida entre check-frontmatter.mjs y version-plugin.mjs.
 */

import fs from "node:fs";
import path from "node:path";

export const SEMVER_CORE_RE = /^(\d+)\.(\d+)\.(\d+)$/;

export const MANIFEST_PATHS = {
  claudePlugin: ".claude-plugin/plugin.json",
  claudeMarketplace: ".claude-plugin/marketplace.json",
  antigravityPlugin: "plugins/skills-personales/plugin.json",
  installedVersion: "plugins/skills-personales/installed_version.json",
};

export function parseSemverCore(version) {
  const match = typeof version === "string" ? version.match(SEMVER_CORE_RE) : null;
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

export function compareSemverCore(a, b) {
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

export function readJsonManifest(rootDir, relPath) {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) {
    return { data: null, error: "archivo JSON requerido no encontrado", fullPath };
  }
  if (fs.lstatSync(fullPath).isSymbolicLink()) {
    return { data: null, error: "symlink interno prohibido", fullPath };
  }
  try {
    return { data: JSON.parse(fs.readFileSync(fullPath, "utf8")), error: null, fullPath };
  } catch (err) {
    return { data: null, error: `JSON inválido: ${err.message}`, fullPath };
  }
}

export function loadManifests(rootDir) {
  return {
    claudePlugin: readJsonManifest(rootDir, MANIFEST_PATHS.claudePlugin),
    claudeMarketplace: readJsonManifest(rootDir, MANIFEST_PATHS.claudeMarketplace),
    antigravityPlugin: readJsonManifest(rootDir, MANIFEST_PATHS.antigravityPlugin),
    installedVersion: readJsonManifest(rootDir, MANIFEST_PATHS.installedVersion),
  };
}

export function collectVersionEntries(loaded) {
  const entries = [];
  if (loaded.claudePlugin.data) {
    entries.push({
      relPath: MANIFEST_PATHS.claudePlugin,
      fullPath: loaded.claudePlugin.fullPath,
      label: "version",
      value: loaded.claudePlugin.data.version,
    });
  }
  if (loaded.claudeMarketplace.data) {
    entries.push({
      relPath: MANIFEST_PATHS.claudeMarketplace,
      fullPath: loaded.claudeMarketplace.fullPath,
      label: "metadata.version",
      value: loaded.claudeMarketplace.data.metadata?.version,
    });
    if (Array.isArray(loaded.claudeMarketplace.data.plugins)) {
      for (const plugin of loaded.claudeMarketplace.data.plugins) {
        entries.push({
          relPath: MANIFEST_PATHS.claudeMarketplace,
          fullPath: loaded.claudeMarketplace.fullPath,
          label: `plugins[].version para "${plugin.name}"`,
          value: plugin.version,
        });
      }
    }
  }
  if (loaded.antigravityPlugin.data) {
    entries.push({
      relPath: MANIFEST_PATHS.antigravityPlugin,
      fullPath: loaded.antigravityPlugin.fullPath,
      label: "version",
      value: loaded.antigravityPlugin.data.version,
    });
  }
  if (loaded.installedVersion.data) {
    entries.push({
      relPath: MANIFEST_PATHS.installedVersion,
      fullPath: loaded.installedVersion.fullPath,
      label: "version",
      value: loaded.installedVersion.data.version,
    });
  }
  return entries;
}
