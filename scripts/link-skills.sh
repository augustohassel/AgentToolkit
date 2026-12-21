#!/usr/bin/env bash
# Enlaza las skills multiplataforma (skills/*) en directorios locales de desarrollo
# para Claude Code (~/.claude/skills), Codex / agentes (~/.agents/skills, ~/.codex/skills)
# y GitHub Copilot (~/.copilot/skills).
#
# Uso:
#   bash scripts/link-skills.sh [--target all|claude|agents|codex|copilot] [--dry-run] [--unlink]
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
SKILLS_DIR="${REPO_ROOT}/skills"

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
      echo "Uso: bash scripts/link-skills.sh [--target all|claude|agents|codex|copilot] [--dry-run] [--unlink]"
      exit 0
      ;;
    *)
      echo "Error: opción desconocida '$1'." >&2
      exit 1
      ;;
  esac
done

if [[ ! -d "$SKILLS_DIR" ]]; then
  echo "Error: no existe el directorio ${SKILLS_DIR}." >&2
  exit 1
fi

TARGETS=()
case "$TARGET" in
  all)
    TARGETS=(
      "${HOME}/.claude/skills"
      "${HOME}/.agents/skills"
      "${HOME}/.codex/skills"
      "${HOME}/.copilot/skills"
    )
    ;;
  claude)  TARGETS=("${HOME}/.claude/skills") ;;
  agents)  TARGETS=("${HOME}/.agents/skills") ;;
  codex)   TARGETS=("${HOME}/.codex/skills") ;;
  copilot) TARGETS=("${HOME}/.copilot/skills") ;;
  *)
    echo "Error: --target inválido '${TARGET}'. Valores válidos: all, claude, agents, codex, copilot." >&2
    exit 1
    ;;
esac

for dest_root in "${TARGETS[@]}"; do
  if [[ "$UNLINK" == false && "$DRY_RUN" == false ]]; then
    mkdir -p "$dest_root"
  fi

  for skill_path in "${SKILLS_DIR}"/*; do
    [[ -d "$skill_path" ]] || continue
    skill_name="$(basename "$skill_path")"
    dest_path="${dest_root}/${skill_name}"

    if [[ "$UNLINK" == true ]]; then
      if [[ -L "$dest_path" ]]; then
        if [[ "$DRY_RUN" == true ]]; then
          echo "[dry-run] Eliminaría symlink: ${dest_path}"
        else
          rm "$dest_path"
          echo "Eliminado symlink: ${dest_path}"
        fi
      fi
      continue
    fi

    if [[ -e "$dest_path" && ! -L "$dest_path" ]]; then
      echo "[WARN] Se omite ${dest_path}: ya existe una carpeta o archivo real (no symlink). Eliminá la copia manual si deseás enlazar." >&2
      continue
    fi

    if [[ "$DRY_RUN" == true ]]; then
      echo "[dry-run] Enlazaría ${dest_path} -> ${skill_path}"
    else
      ln -sfn "$skill_path" "$dest_path"
      echo "Enlazado: ${dest_path} -> ${skill_path}"
    fi
  done
done

echo "Nota: Para Antigravity (bundle completo con rules, agents y actualizar-toolkit), ejecutá:"
echo "  node scripts/build-antigravity-plugin.mjs --out \"\$HOME/.gemini/config/plugins/skills-personales\""
