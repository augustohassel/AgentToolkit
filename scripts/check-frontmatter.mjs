#!/usr/bin/env node
/**
 * Valida la integridad multiplataforma de AgentToolkit:
 * 1. Frontmatter YAML estricto en skills y subagentes.
 * 2. Autocontención de cada skill en skills/ (sin enlaces que salgan de su carpeta).
 * 3. Ausencia de URIs file:///plugins/..., acoplamiento exclusivo a Antigravity y symlinks internos.
 * 4. Paridad de versión SemVer entre manifiestos (.claude-plugin y plugins/skills-personales).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const KEBAB_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EXCLUSIVE_PATTERNS = [
  { re: /\binvoke_subagent\b/, label: "referencia exclusiva a invoke_subagent" },
  { re: /EnableWriteTools:\s*false/, label: "referencia exclusiva a EnableWriteTools: false" },
  { re: /TypeName:\s*"research"/, label: 'referencia exclusiva a TypeName: "research"' },
  { re: /ventana de Antigravity/i, label: 'referencia exclusiva a "ventana de Antigravity"' },
];

const errors = [];

function rel(p) {
  return path.relative(ROOT, p).replace(/\\/g, "/");
}

function addError(filePath, message) {
  errors.push(`${rel(filePath)}: ${message}`);
}

function walkFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    const stat = fs.lstatSync(fullPath);
    if (stat.isSymbolicLink()) {
      addError(fullPath, "symlink interno prohibido (Codex y el bundle requieren archivos reales)");
      continue;
    }
    if (stat.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (stat.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

function parseFrontmatter(filePath, content) {
  const normalized = content.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    addError(filePath, "falta el bloque frontmatter YAML de apertura (---)");
    return null;
  }

  const closingIndex = normalized.indexOf("\n---\n", 4);
  const closingAtEnd = normalized.endsWith("\n---") ? normalized.length - 4 : -1;
  const endIndex = closingIndex !== -1 ? closingIndex : closingAtEnd;

  if (endIndex === -1) {
    addError(filePath, "frontmatter YAML sin cierre (---)");
    return null;
  }

  const rawBlock = normalized.slice(4, endIndex);
  const data = {};
  const lines = rawBlock.split("\n");

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;

    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) {
      addError(filePath, `línea YAML inválida en frontmatter (línea ${i + 2}): "${line}"`);
      return null;
    }

    const [, key, rawVal] = match;
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      addError(filePath, `clave duplicada en frontmatter YAML: "${key}"`);
      return null;
    }

    let value = rawVal.trim();
    if (!value) {
      addError(filePath, `valor vacío para la clave "${key}" en frontmatter YAML`);
      return null;
    }

    if (value.startsWith("'") || value.startsWith('"')) {
      const quote = value[0];
      if (value.length < 2 || !value.endsWith(quote)) {
        addError(filePath, `comilla sin cerrar en la clave "${key}" del frontmatter YAML`);
        return null;
      }
      value = value.slice(1, -1);
      if (quote === "'" && value.includes("'")) {
        // En YAML single-quoted, las comillas simples internas deben escaparse como ''
        const unescaped = value.replace(/''/g, "");
        if (unescaped.includes("'")) {
          addError(filePath, `comilla simple sin escapar en "${key}" del frontmatter YAML`);
          return null;
        }
      }
    }

    if (!value.trim()) {
      addError(filePath, `valor efectivo vacío para la clave "${key}" en frontmatter YAML`);
      return null;
    }

    data[key] = value;
  }

  return data;
}

function stripFencedCodeBlocks(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let activeFence = null;

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!activeFence) {
        activeFence = marker;
        continue;
      }
      if (marker[0] === activeFence[0] && marker.length >= activeFence.length) {
        activeFence = null;
        continue;
      }
    }
    if (!activeFence) {
      out.push(line);
    }
  }
  return out.join("\n");
}

function validateMarkdownLinksAndContent(filePath, { boundaryDir = null, checkExclusive = true } = {}) {
  const raw = fs.readFileSync(filePath, "utf8");
  const content = stripFencedCodeBlocks(raw);

  if (/file:\/\/\/plugins\//i.test(content) || /file:\/\/\//i.test(raw)) {
    const matches = raw.match(/file:\/\/\/[^\s)"'`]+/gi) || [];
    for (const uri of matches) {
      if (uri.startsWith("file:///plugins/") || uri.includes("skills-personales")) {
        addError(filePath, `URI local prohibida detectada: ${uri}`);
      }
    }
  }

  if (checkExclusive) {
    for (const rule of EXCLUSIVE_PATTERNS) {
      if (rule.re.test(content)) {
        addError(filePath, `acoplamiento no portable detectado: ${rule.label}`);
      }
    }
  }

  const linkRe = /!?\[[^\]]*\]\(([^)]+)\)/g;
  let match;
  while ((match = linkRe.exec(content)) !== null) {
    const targetRaw = match[1].trim();
    if (!targetRaw || targetRaw.startsWith("#")) continue;
    if (/^(https?:|mailto:|tel:)/i.test(targetRaw)) continue;
    if (/^file:\/\//i.test(targetRaw)) {
      addError(filePath, `enlace file:/// no permitido: ${targetRaw}`);
      continue;
    }

    const cleanTarget = targetRaw.split("#")[0].split("?")[0].trim();
    if (!cleanTarget) continue;

    const resolved = path.resolve(path.dirname(filePath), cleanTarget);

    if (boundaryDir) {
      const relativeToBoundary = path.relative(boundaryDir, resolved);
      if (relativeToBoundary.startsWith("..") || path.isAbsolute(relativeToBoundary)) {
        addError(
          filePath,
          `enlace escapa de la carpeta autocontenida (${rel(boundaryDir)}): "${targetRaw}"`
        );
        continue;
      }
    }

    if (!fs.existsSync(resolved)) {
      addError(filePath, `enlace relativo roto: "${targetRaw}" -> no existe ${rel(resolved)}`);
    }
  }
}

function readJsonStrict(filePath) {
  if (!fs.existsSync(filePath)) {
    addError(filePath, "archivo JSON requerido no encontrado");
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    addError(filePath, `JSON inválido: ${err.message}`);
    return null;
  }
}

function validateManifestsAndVersions() {
  const claudePluginPath = path.join(ROOT, ".claude-plugin", "plugin.json");
  const claudeMarketplacePath = path.join(ROOT, ".claude-plugin", "marketplace.json");
  const antigravityPluginPath = path.join(ROOT, "plugins", "skills-personales", "plugin.json");
  const installedVersionPath = path.join(ROOT, "plugins", "skills-personales", "installed_version.json");

  const claudePlugin = readJsonStrict(claudePluginPath);
  const claudeMarketplace = readJsonStrict(claudeMarketplacePath);
  const antigravityPlugin = readJsonStrict(antigravityPluginPath);
  const installedVersion = readJsonStrict(installedVersionPath);

  const versions = [];

  if (claudePlugin) {
    if (!claudePlugin.name || !KEBAB_RE.test(claudePlugin.name)) {
      addError(claudePluginPath, 'el campo "name" debe estar en kebab-case');
    }
    if (!claudePlugin.version || !SEMVER_RE.test(claudePlugin.version)) {
      addError(claudePluginPath, `versión SemVer inválida: "${claudePlugin.version}"`);
    } else {
      versions.push({ file: claudePluginPath, version: claudePlugin.version });
    }
    if (!claudePlugin.skills) {
      addError(claudePluginPath, 'falta el campo "skills"');
    } else {
      const skillPaths = Array.isArray(claudePlugin.skills) ? claudePlugin.skills : [claudePlugin.skills];
      for (const sp of skillPaths) {
        const resolved = path.resolve(ROOT, sp);
        if (!fs.existsSync(resolved)) {
          addError(claudePluginPath, `ruta declarada en "skills" no existe: ${sp}`);
        } else if (fs.lstatSync(resolved).isSymbolicLink()) {
          addError(claudePluginPath, `ruta declarada en "skills" es un symlink: ${sp}`);
        }
      }
    }
  }

  if (claudeMarketplace) {
    if (!claudeMarketplace.name || !KEBAB_RE.test(claudeMarketplace.name)) {
      addError(claudeMarketplacePath, 'el campo "name" del marketplace debe estar en kebab-case');
    }
    const metaVersion = claudeMarketplace.metadata?.version;
    if (!metaVersion || !SEMVER_RE.test(metaVersion)) {
      addError(claudeMarketplacePath, `metadata.version SemVer inválida: "${metaVersion}"`);
    } else {
      versions.push({ file: claudeMarketplacePath, version: metaVersion });
    }
    if (!Array.isArray(claudeMarketplace.plugins) || claudeMarketplace.plugins.length === 0) {
      addError(claudeMarketplacePath, 'el campo "plugins" debe ser un array no vacío');
    } else {
      for (const p of claudeMarketplace.plugins) {
        if (!p.version || !SEMVER_RE.test(p.version)) {
          addError(claudeMarketplacePath, `plugins[].version SemVer inválida para "${p.name}": "${p.version}"`);
        } else {
          versions.push({ file: claudeMarketplacePath, version: p.version });
        }
        const sourcePath = path.resolve(ROOT, p.source || "");
        if (!p.source || !fs.existsSync(sourcePath)) {
          addError(claudeMarketplacePath, `source inválido para plugin "${p.name}": "${p.source}"`);
        }
      }
    }
  }

  if (antigravityPlugin) {
    if (!antigravityPlugin.version || !SEMVER_RE.test(antigravityPlugin.version)) {
      addError(antigravityPluginPath, `versión SemVer inválida: "${antigravityPlugin.version}"`);
    } else {
      versions.push({ file: antigravityPluginPath, version: antigravityPlugin.version });
    }
  }

  if (installedVersion) {
    if (!installedVersion.version || !SEMVER_RE.test(installedVersion.version)) {
      addError(installedVersionPath, `versión SemVer inválida: "${installedVersion.version}"`);
    } else {
      versions.push({ file: installedVersionPath, version: installedVersion.version });
    }
  }

  if (versions.length > 1) {
    const expected = versions[0].version;
    for (const item of versions.slice(1)) {
      if (item.version !== expected) {
        addError(
          item.file,
          `versión desincronizada ("${item.version}") respecto de ${rel(versions[0].file)} ("${expected}")`
        );
      }
    }
  }

  return versions[0]?.version || null;
}

function validateSkillsAndAntigravityLayer() {
  const skillsRoot = path.join(ROOT, "skills");
  const claudeDir = path.join(ROOT, ".claude-plugin");
  const agPluginRoot = path.join(ROOT, "plugins", "skills-personales");

  // Verificar ausencia de symlinks en raíces críticas
  walkFiles(claudeDir);
  const allSkillFiles = walkFiles(skillsRoot);
  const allAgFiles = walkFiles(agPluginRoot);

  if (!fs.existsSync(skillsRoot)) {
    addError(skillsRoot, "no existe la carpeta raíz skills/");
    return 0;
  }

  const skillDirs = fs
    .readdirSync(skillsRoot, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

  if (skillDirs.length === 0) {
    addError(skillsRoot, "no se encontraron skills dentro de skills/");
  }

  const forbiddenInMultiplatform = new Set(["actualizar-skill", "actualizar-toolkit"]);

  for (const dirName of skillDirs) {
    const skillDir = path.join(skillsRoot, dirName);
    if (forbiddenInMultiplatform.has(dirName)) {
      addError(skillDir, `la skill "${dirName}" no debe exponerse en skills/ multiplataforma`);
    }

    const skillMd = path.join(skillDir, "SKILL.md");
    if (!fs.existsSync(skillMd)) {
      addError(skillDir, "falta SKILL.md obligatorio dentro de la carpeta de la skill");
      continue;
    }

    const content = fs.readFileSync(skillMd, "utf8");
    const fm = parseFrontmatter(skillMd, content);
    if (fm) {
      if (!fm.name) {
        addError(skillMd, 'falta campo obligatorio "name" en frontmatter');
      } else if (fm.name !== dirName) {
        addError(skillMd, `el campo "name" ("${fm.name}") no coincide con el nombre de la carpeta ("${dirName}")`);
      } else if (!KEBAB_RE.test(fm.name)) {
        addError(skillMd, `el campo "name" ("${fm.name}") debe estar en kebab-case`);
      }
      if (!fm.description) {
        addError(skillMd, 'falta campo obligatorio "description" en frontmatter');
      }
    }

    // Validar todos los .md dentro de esta skill asegurando autocontención
    const mdFiles = allSkillFiles.filter((f) => f.startsWith(skillDir + path.sep) && f.endsWith(".md"));
    for (const mdFile of mdFiles) {
      validateMarkdownLinksAndContent(mdFile, { boundaryDir: skillDir, checkExclusive: true });
    }
  }

  // Verificar capa de Antigravity
  const agSkillsDir = path.join(agPluginRoot, "skills");
  if (fs.existsSync(agSkillsDir)) {
    const agSkillDirs = fs
      .readdirSync(agSkillsDir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name);

    for (const dirName of agSkillDirs) {
      const fullDir = path.join(agSkillsDir, dirName);
      if (dirName === "actualizar-skill") {
        addError(fullDir, "la skill deprecada actualizar-skill debe permanecer eliminada");
      } else if (skillDirs.includes(dirName)) {
        addError(
          fullDir,
          `duplicado editable detectado en plugins/skills-personales/skills/${dirName}; la fuente única debe ser skills/${dirName}`
        );
      } else {
        const skillMd = path.join(fullDir, "SKILL.md");
        if (!fs.existsSync(skillMd)) {
          addError(fullDir, "falta SKILL.md obligatorio");
        } else {
          const fm = parseFrontmatter(skillMd, fs.readFileSync(skillMd, "utf8"));
          if (fm && fm.name !== dirName) {
            addError(skillMd, `el campo "name" ("${fm.name}") no coincide con la carpeta ("${dirName}")`);
          }
          validateMarkdownLinksAndContent(skillMd, { boundaryDir: fullDir, checkExclusive: true });
        }
      }
    }
  }

  // Validar agentes y reglas en plugins/skills-personales/
  const agentsDir = path.join(agPluginRoot, "agents");
  if (fs.existsSync(agentsDir)) {
    for (const entry of fs.readdirSync(agentsDir)) {
      if (!entry.endsWith(".md")) continue;
      const agentFile = path.join(agentsDir, entry);
      const fm = parseFrontmatter(agentFile, fs.readFileSync(agentFile, "utf8"));
      const expectedName = entry.replace(/\.md$/, "");
      if (fm) {
        if (fm.name !== expectedName) {
          addError(agentFile, `el campo "name" ("${fm.name}") no coincide con el archivo ("${expectedName}")`);
        }
        if (!fm.description) {
          addError(agentFile, 'falta campo obligatorio "description" en frontmatter');
        }
      }
      validateMarkdownLinksAndContent(agentFile, { boundaryDir: agPluginRoot, checkExclusive: true });
    }
  }

  for (const agFile of allAgFiles) {
    if (agFile.endsWith(".md") && agFile.includes(`${path.sep}rules${path.sep}`)) {
      validateMarkdownLinksAndContent(agFile, { boundaryDir: agPluginRoot, checkExclusive: true });
    }
  }

  // Validar AGENTS.md y README.md de la raíz
  for (const rootDoc of ["AGENTS.md", "README.md"]) {
    const docPath = path.join(ROOT, rootDoc);
    if (fs.existsSync(docPath)) {
      validateMarkdownLinksAndContent(docPath, {
        boundaryDir: ROOT,
        checkExclusive: rootDoc === "AGENTS.md",
      });
    }
  }

  return skillDirs.length;
}

const version = validateManifestsAndVersions();
const skillCount = validateSkillsAndAntigravityLayer();

if (errors.length > 0) {
  console.error(`❌ Validación fallida con ${errors.length} error(es):\n`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `✅ Validación OK: ${skillCount} skills multiplataforma autocontenidas + capa Antigravity verificadas (versión sincronizada: v${version}).`
);
