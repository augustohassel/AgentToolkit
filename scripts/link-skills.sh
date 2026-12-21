#!/usr/bin/env bash
# Enlaza el toolkit completo en directorios locales de desarrollo:
# - Claude Code: ~/.claude/skills, ~/.claude/agents, ~/.claude/rules
# - GitHub Copilot: ~/.copilot/skills, ~/.copilot/agents
# - OpenAI Codex: ~/.codex/skills (y guía para ~/.codex/AGENTS.md y ~/.codex/config.toml MCP)
# - Estándar abierto: ~/.agents/skills
#
# Uso:
#   bash scripts/link-skills.sh [--target all|claude|claude-rules|agents|codex|copilot] [--dry-run] [--unlink]
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
SKILLS_DIR="${REPO_ROOT}/skills"
AGENTS_DIR="${REPO_ROOT}/agents"
RULES_DIR="${REPO_ROOT}/rules"

TARGET="all"
DRY_RUN=false
UNLINK=false

while [[ $# -gt 0 ]]; do
  case "$1" in
    --target)
      if [[ $# -lt 2 || "$2" == --* ]]; then
        echo "Error: falta el valor para --target." >&2
        exit 1
      fi
      TARGET="$2"
      shift 2
      ;;
    --dry-run)
      DRY_RUN=true
      shift
      ;;
    --unlink)
      UNLINK=true
      shift
      ;;
    -h|--help)
      echo "Uso: bash scripts/link-skills.sh [--target all|claude|claude-rules|agents|codex|copilot] [--dry-run] [--unlink]"
      exit 0
      ;;
    *)
      echo "Error: opción desconocida '$1'." >&2
      exit 1
      ;;
  esac
done

for req_dir in "$SKILLS_DIR" "$AGENTS_DIR" "$RULES_DIR"; do
  if [[ ! -d "$req_dir" ]]; then
    echo "Error: no existe el directorio ${req_dir}." >&2
    exit 1
  fi
done

link_item() {
  local src="$1"
  local dest="$2"
  local dest_parent
  dest_parent="$(dirname "$dest")"

  if [[ "$UNLINK" == true ]]; then
    if [[ -L "$dest" ]]; then
      if [[ "$DRY_RUN" == true ]]; then
        echo "[dry-run] Eliminaría symlink: ${dest}"
      else
        rm "$dest"
        echo "Eliminado symlink: ${dest}"
      fi
    fi
    return 0
  fi

  if [[ "$DRY_RUN" == false ]]; then
    mkdir -p "$dest_parent"
  fi

  if [[ -e "$dest" && ! -L "$dest" ]]; then
    echo "[WARN] Se omite ${dest}: ya existe una copia real (no symlink). Eliminá la copia manual si deseás enlazar." >&2
    return 0
  fi

  if [[ "$DRY_RUN" == true ]]; then
    echo "[dry-run] Enlazaría ${dest} -> ${src}"
  else
    ln -sfn "$src" "$dest"
    echo "Enlazado: ${dest} -> ${src}"
  fi
}

link_dir_entries() {
  local src_root="$1"
  local dest_root="$2"
  local kind="$3"
  local entry name

  for entry in "${src_root}"/*; do
    if [[ "$kind" == "dir" && ! -d "$entry" ]]; then
      continue
    fi
    if [[ "$kind" == "md" && ( ! -f "$entry" || "$entry" != *.md ) ]]; then
      continue
    fi
    name="$(basename "$entry")"
    link_item "$entry" "${dest_root}/${name}"
  done
}

sync_claude_rules() {
  link_dir_entries "$RULES_DIR" "${HOME}/.claude/rules" "md"
}

sync_claude() {
  link_dir_entries "$SKILLS_DIR" "${HOME}/.claude/skills" "dir"
  link_dir_entries "$AGENTS_DIR" "${HOME}/.claude/agents" "md"
  sync_claude_rules
}

sync_copilot() {
  link_dir_entries "$SKILLS_DIR" "${HOME}/.copilot/skills" "dir"
  link_dir_entries "$AGENTS_DIR" "${HOME}/.copilot/agents" "md"
}

sync_codex() {
  link_dir_entries "$SKILLS_DIR" "${HOME}/.codex/skills" "dir"
}

sync_agents_open() {
  link_dir_entries "$SKILLS_DIR" "${HOME}/.agents/skills" "dir"
}

case "$TARGET" in
  all)
    sync_claude
    sync_copilot
    sync_codex
    sync_agents_open
    ;;
  claude)       sync_claude ;;
  claude-rules) sync_claude_rules ;;
  copilot)      sync_copilot ;;
  codex)        sync_codex ;;
  agents)       sync_agents_open ;;
  *)
    echo "Error: --target inválido '${TARGET}'. Valores válidos: all, claude, claude-rules, agents, codex, copilot." >&2
    exit 1
    ;;
esac

echo ""
echo "Notas adicionales por cliente:"
echo "  - Antigravity (bundle completo con skills + agents + rules + mcp_config.json + actualizar-toolkit):"
echo "      node scripts/build-antigravity-plugin.mjs --out \"\$HOME/.gemini/config/plugins/skills-personales\""
echo "  - OpenAI Codex (MCP de GitHub sin persistir tokens en disco + reglas globales en ~/.codex/AGENTS.md):"
echo "      Agregar [mcp_servers.github] con env_vars = [\"GITHUB_PERSONAL_ACCESS_TOKEN\"] en ~/.codex/config.toml"
echo "      y copiar rules/*.md (con AGENTS.md) en ~/.codex/ (ver README.md)"
