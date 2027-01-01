#!/usr/bin/env bash
# Construye las imágenes de la prueba, linux/arm64, desde los commits medidos:
#   bench-go, bench-kt            las del Dockerfile de cada repositorio, sin cambios
#   bench-go-slow, bench-kt-slow  las mismas con GET /load/slow (consulta de 50 ms)
set -euo pipefail
GO=${GO:?ruta de go-blueprint}; KT=${KT:?ruta de kotlin-quarkus-blueprint}; out=${OUT:-imagenes}; mkdir -p "$out"
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
export GH_USER GH_TOKEN; GH_USER=$(gh api user -q .login); GH_TOKEN=$(gh auth token)
mkdir "$t/go" "$t/kt"
git -C "$GO" archive aefc5e6 | tar -xf - -C "$t/go"
git -C "$KT" archive c33682a | tar -xf - -C "$t/kt"
b() { docker build -q --platform linux/arm64 "$@"; }
b -t bench-go "$t/go"
b --secret id=gh_user,env=GH_USER --secret id=gh_token,env=GH_TOKEN -t bench-kt "$t/kt"
# variante lenta
printf '!scripts/load/server\n' >> "$t/go/.dockerignore"
sed -i '' 's#-o /out/service \.#-o /out/service ./scripts/load/server#' "$t/go/Dockerfile"; grep -q scripts/load/server "$t/go/Dockerfile"
b -t bench-go-slow "$t/go"
cp "$t/kt/scripts/load/SlowQueryResource.kt" "$t/kt/src/main/kotlin/com/juanmaav/blueprint/infra/persistence/"
b --secret id=gh_user,env=GH_USER --secret id=gh_token,env=GH_TOKEN -t bench-kt-slow "$t/kt"
{ echo "go $(git -C "$GO" rev-parse aefc5e6)"; echo "kotlin $(git -C "$KT" rev-parse c33682a)"; } > "$out/commits.txt"
for i in bench-go bench-kt bench-go-slow bench-kt-slow; do docker save $i | gzip -1 > "$out/$i.tar.gz"; echo "$i $(docker image inspect -f '{{.Size}}' $i) $(stat -f %z "$out/$i.tar.gz")"; done | tee "$out/tamanos.txt"
