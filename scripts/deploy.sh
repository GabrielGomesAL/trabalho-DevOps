#!/usr/bin/env bash
set -Eeuo pipefail

: "${IMAGE_TAG:?Defina IMAGE_TAG com a tag publicada pela pipeline.}"

state_dir=".deploy"
current_tag_file="${state_dir}/current-image-tag"
previous_tag_file="${state_dir}/previous-image-tag"

mkdir -p "${state_dir}"

if [[ -f "${current_tag_file}" ]]; then
  cp "${current_tag_file}" "${previous_tag_file}"
fi

printf '%s\n' "${IMAGE_TAG}" > "${current_tag_file}"

echo "Baixando imagens ${IMAGE_TAG}..."
docker compose pull frontend backend

echo "Atualizando containers..."
docker compose up -d --no-build --remove-orphans

echo "Estado atual:"
docker compose ps
