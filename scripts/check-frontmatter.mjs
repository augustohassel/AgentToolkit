#!/usr/bin/env node
/**
 * Valida la integridad multiplataforma de AgentToolkit:
 * 1. Frontmatter YAML estricto en skills/ y agents/ (y en skills exclusivas de Antigravity).
 * 2. Autocontención de cada skill en skills/ (sin enlaces que salgan de su carpeta).
 * 3. Integridad de rules/ y .mcp.json en raíz, sin duplicados editables en plugins/skills-personales/.
 * 4. Ausencia de URIs file:///plugins/..., acoplamiento exclusivo a Antigravity y symlinks internos.
 * 5. Paridad de versión SemVer entre manifiestos (.claude-plugin y plugins/skills-personales).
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
    if (entry.isSymbolicLink()) {
      addError(fullPath, "symlink interno prohibido (Codex y el bundle requieren archivos reales)");
      continue;
    }
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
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

  if (checkExclusive) {
    const fileUris = raw.match(/file:\/\/\/[^\s)"'`]+/gi) || [];
    for (const uri of fileUris) {
      const lowerUri = uri.toLowerCase();
      if (lowerUri.startsWith("file:///plugins/") || lowerUri.includes("skills-personales")) {
        addError(filePath, `URI local prohibida detectada: ${uri}`);
      }
    }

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
  if (fs.lstatSync(filePath).isSymbolicLink()) {
    addError(filePath, "symlink interno prohibido");
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    addError(filePath, `JSON inválido: ${err.message}`);
    return null;
  }
}

function validateDeclaredPath(manifestPath, fieldName, rawPath) {
  const paths = Array.isArray(rawPath) ? rawPath : [rawPath];
  for (const p of paths) {
    if (typeof p !== "string" || !p.trim()) {
      addError(manifestPath, `ruta vacía o inválida en "${fieldName}"`);
      continue;
    }
    if (!p.startsWith("./")) {
      addError(manifestPath, `la ruta en "${fieldName}" debe ser relativa iniciando con "./": ${p}`);
      continue;
    }
    const resolved = path.resolve(ROOT, p);
    const relativeToRoot = path.relative(ROOT, resolved);
    if (relativeToRoot.startsWith("..") || path.isAbsolute(relativeToRoot)) {
      addError(manifestPath, `la ruta en "${fieldName}" escapa de la raíz del repositorio: ${p}`);
      continue;
    }
    if (!fs.existsSync(resolved)) {
      addError(manifestPath, `ruta declarada en "${fieldName}" no existe: ${p}`);
    } else if (fs.lstatSync(resolved).isSymbolicLink()) {
      addError(manifestPath, `ruta declarada en "${fieldName}" es un symlink: ${p}`);
    }
  }
}

function validateManifestsAndVersions() {
  const claudePluginPath = path.join(ROOT, ".claude-plugin", "plugin.json");
  const claudeMarketplacePath = path.join(ROOT, ".claude-plugin", "marketplace.json");
  const mcpJsonPath = path.join(ROOT, ".mcp.json");
  const antigravityPluginPath = path.join(ROOT, "plugins", "skills-personales", "plugin.json");
  const installedVersionPath = path.join(ROOT, "plugins", "skills-personales", "installed_version.json");

  const claudePlugin = readJsonStrict(claudePluginPath);
  const claudeMarketplace = readJsonStrict(claudeMarketplacePath);
  const mcpConfig = readJsonStrict(mcpJsonPath);
  const antigravityPlugin = readJsonStrict(antigravityPluginPath);
  const installedVersion = readJsonStrict(installedVersionPath);

  if (mcpConfig) {
    if (!mcpConfig.mcpServers || typeof mcpConfig.mcpServers !== "object" || !mcpConfig.mcpServers.github) {
      addError(mcpJsonPath, 'debe definir "mcpServers.github"');
    }
  }

  const versions = [];
  const recordVersion = (filePath, value, label = "versión") => {
    if (!value || !SEMVER_RE.test(value)) {
      addError(filePath, `${label} SemVer inválida: "${value}"`);
    } else {
      versions.push({ file: filePath, version: value });
    }
  };

  if (claudePlugin) {
    if (!claudePlugin.name || !KEBAB_RE.test(claudePlugin.name)) {
      addError(claudePluginPath, 'el campo "name" debe estar en kebab-case');
    }
    recordVersion(claudePluginPath, claudePlugin.version);
    for (const field of ["skills", "agents"]) {
      const value = claudePlugin[field];
      if (!value) {
        addError(claudePluginPath, `falta el campo obligatorio "${field}"`);
      } else if (typeof value !== "string" && !Array.isArray(value)) {
        addError(claudePluginPath, `el campo "${field}" debe ser una ruta string o un array de rutas`);
      } else {
        validateDeclaredPath(claudePluginPath, field, value);
      }
    }
    const mcpField = claudePlugin.mcpServers;
    if (!mcpField) {
      addError(claudePluginPath, 'falta el campo obligatorio "mcpServers"');
    } else if (typeof mcpField === "string" || Array.isArray(mcpField)) {
      validateDeclaredPath(claudePluginPath, "mcpServers", mcpField);
    } else if (typeof mcpField !== "object") {
      addError(claudePluginPath, 'el campo "mcpServers" debe ser una ruta string o un objeto de servidores');
    }
  }

  if (claudeMarketplace) {
    if (!claudeMarketplace.name || !KEBAB_RE.test(claudeMarketplace.name)) {
      addError(claudeMarketplacePath, 'el campo "name" del marketplace debe estar en kebab-case');
    }
    recordVersion(claudeMarketplacePath, claudeMarketplace.metadata?.version, "metadata.version");
    if (!Array.isArray(claudeMarketplace.plugins) || claudeMarketplace.plugins.length === 0) {
      addError(claudeMarketplacePath, 'el campo "plugins" debe ser un array no vacío');
    } else {
      for (const p of claudeMarketplace.plugins) {
        recordVersion(claudeMarketplacePath, p.version, `plugins[].version para "${p.name}"`);
        const sourcePath = path.resolve(ROOT, p.source || "");
        if (!p.source || !fs.existsSync(sourcePath)) {
          addError(claudeMarketplacePath, `source inválido para plugin "${p.name}": "${p.source}"`);
        }
      }
    }
  }

  if (antigravityPlugin) {
    recordVersion(antigravityPluginPath, antigravityPlugin.version);
  }

  if (installedVersion) {
    recordVersion(installedVersionPath, installedVersion.version);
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

function validateSkillDirectory(skillDir, dirName, indexedFiles) {
  const skillMd = path.join(skillDir, "SKILL.md");
  if (!fs.existsSync(skillMd)) {
    addError(skillDir, "falta SKILL.md obligatorio dentro de la carpeta de la skill");
    return;
  }

  const fm = parseFrontmatter(skillMd, fs.readFileSync(skillMd, "utf8"));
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

  const mdFiles = indexedFiles.filter((f) => f.startsWith(skillDir + path.sep) && f.endsWith(".md"));
  for (const mdFile of mdFiles) {
    validateMarkdownLinksAndContent(mdFile, { boundaryDir: skillDir, checkExclusive: true });
  }
}

function validateToolkitComponents() {
  const skillsRoot = path.join(ROOT, "skills");
  const agentsRoot = path.join(ROOT, "agents");
  const rulesRoot = path.join(ROOT, "rules");
  const claudeDir = path.join(ROOT, ".claude-plugin");
  const agPluginRoot = path.join(ROOT, "plugins", "skills-personales");

  // Verificar ausencia de symlinks en raíces críticas
  walkFiles(claudeDir);
  const allSkillFiles = walkFiles(skillsRoot);
  const allAgentFiles = walkFiles(agentsRoot);
  const allRuleFiles = walkFiles(rulesRoot);
  const allAgFiles = walkFiles(agPluginRoot);

  // 1. Skills multiplataforma (raíz)
  if (!fs.existsSync(skillsRoot)) {
    addError(skillsRoot, "no existe la carpeta raíz skills/");
    return { skillCount: 0, agentCount: 0, ruleCount: 0 };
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
    validateSkillDirectory(skillDir, dirName, allSkillFiles);
  }

  // 2. Subagentes (raíz agents/)
  let agentCount = 0;
  if (!fs.existsSync(agentsRoot)) {
    addError(agentsRoot, "no existe la carpeta raíz agents/");
  } else {
    for (const agentFile of allAgentFiles.filter((f) => f.endsWith(".md"))) {
      agentCount += 1;
      const expectedName = path.basename(agentFile, ".md");
      const fm = parseFrontmatter(agentFile, fs.readFileSync(agentFile, "utf8"));
      if (fm) {
        if (!fm.name) {
          addError(agentFile, 'falta campo obligatorio "name" en frontmatter');
        } else if (fm.name !== expectedName) {
          addError(agentFile, `el campo "name" ("${fm.name}") no coincide con el archivo ("${expectedName}")`);
        }
        if (!fm.description) {
          addError(agentFile, 'falta campo obligatorio "description" en frontmatter');
        }
      }
      validateMarkdownLinksAndContent(agentFile, { boundaryDir: ROOT, checkExclusive: true });
    }
  }

  // 3. Reglas transversales (raíz rules/)
  let ruleCount = 0;
  const ruleNames = new Set();
  if (!fs.existsSync(rulesRoot)) {
    addError(rulesRoot, "no existe la carpeta raíz rules/");
  } else {
    for (const ruleFile of allRuleFiles.filter((f) => f.endsWith(".md"))) {
      ruleCount += 1;
      ruleNames.add(path.basename(ruleFile));
      validateMarkdownLinksAndContent(ruleFile, { boundaryDir: ROOT, checkExclusive: true });
    }
  }

  // 3b. Consistencia de nombres entre skills/*/references/ y rules/
  // Las referencias propias de cada skill (plantillas/subagentes) se permiten; el resto debe existir en rules/.
  const skillSpecificRefs = new Set([
    "plantillas-issue.md",
    "plantilla-agents.md",
    "subagentes.md",
  ]);
  for (const refFile of allSkillFiles) {
    if (refFile.includes(`${path.sep}references${path.sep}`) && refFile.endsWith(".md")) {
      const refName = path.basename(refFile);
      if (!skillSpecificRefs.has(refName) && !ruleNames.has(refName)) {
        addError(
          refFile,
          `la referencia "${refName}" no tiene su regla equivalente en rules/${refName} (posible desincronización)`
        );
      }
    }
  }

  // 4. Adaptador exclusivo de Antigravity (sin duplicar skills/, agents/, rules/ ni .mcp.json)
  for (const forbiddenDup of ["agents", "rules", "mcp_config.json"]) {
    const dupPath = path.join(agPluginRoot, forbiddenDup);
    if (fs.existsSync(dupPath)) {
      addError(
        dupPath,
        `duplicado editable prohibido en plugins/skills-personales/${forbiddenDup}; la fuente única debe vivir en la raíz`
      );
    }
  }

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
        validateSkillDirectory(fullDir, dirName, allAgFiles);
      }
    }
  }

  // 5. AGENTS.md, README.md y documentación de dominio/ADRs en docs/
  for (const rootDoc of ["AGENTS.md", "README.md"]) {
    const docPath = path.join(ROOT, rootDoc);
    if (fs.existsSync(docPath)) {
      validateMarkdownLinksAndContent(docPath, {
        boundaryDir: ROOT,
        checkExclusive: rootDoc === "AGENTS.md",
      });
    }
  }

  const docsGlosario = path.join(ROOT, "docs", "glosario.md");
  if (fs.existsSync(docsGlosario)) {
    validateMarkdownLinksAndContent(docsGlosario, { boundaryDir: ROOT, checkExclusive: false });
  }
  const decisionesDir = path.join(ROOT, "docs", "decisiones");
  for (const adrFile of walkFiles(decisionesDir).filter((f) => f.endsWith(".md"))) {
    validateMarkdownLinksAndContent(adrFile, { boundaryDir: ROOT, checkExclusive: false });
  }

  return { skillCount: skillDirs.length, agentCount, ruleCount };
}

const version = validateManifestsAndVersions();
const { skillCount, agentCount, ruleCount } = validateToolkitComponents();

if (errors.length > 0) {
  console.error(`❌ Validación fallida con ${errors.length} error(es):\n`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `✅ Validación OK: ${skillCount} skills + ${agentCount} agentes + ${ruleCount} reglas + .mcp.json + adaptador Antigravity verificados (versión sincronizada: v${version}).`
);
