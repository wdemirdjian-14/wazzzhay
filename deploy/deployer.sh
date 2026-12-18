#!/usr/bin/env bash
# =====================================================================
# wazzzhay — mise en ligne d'une version, sans coupure et réversible.
#
# Site 100 % statique : pas de build, pas de base de données, pas de PM2.
# Chaque version est extraite dans son propre dossier, puis le lien
# « current » bascule d'un coup. Si le site ne répond plus, on revient
# automatiquement à la version précédente.
#
# Appelé par GitHub Actions via SSH (clé restreinte à ce seul script), ou :
#     sudo -u wazzzhay /usr/local/bin/wazzzhay-deployer deploy v1.0.0
#
# Commandes :  deploy <vX.Y.Z|main>  ·  rollback  ·  status
# =====================================================================
set -euo pipefail

APP=wazzzhay
DOMAIN="${DOMAIN:-wazzzhay.walautao.fr}"
REPO_DIR="${REPO_DIR:-/var/www/$APP}"
RELEASES="${RELEASES:-/var/www/$APP-deploy/releases}"
CURRENT="${CURRENT:-/var/www/$APP-deploy/current}"
KEEP="${KEEP:-5}"
export PATH="/usr/local/bin:/usr/bin:/bin"

log() { printf '[%s] %s\n' "$(date '+%H:%M:%S')" "$*"; }
die() { printf '[%s] ERREUR : %s\n' "$(date '+%H:%M:%S')" "$*" >&2; exit 1; }
trap 'printf "[%s] ERREUR inattendue (ligne %s)\n" "$(date +%H:%M:%S)" "$LINENO" >&2' ERR

for cmd in git curl tar flock sed; do command -v "$cmd" >/dev/null || die "commande « $cmd » introuvable"; done

# Commande reçue : SSH forcé ($SSH_ORIGINAL_COMMAND) ou arguments de la ligne de commande
read -r ACTION REF EXTRA <<<"${SSH_ORIGINAL_COMMAND:-$*}" || true
[ -z "${EXTRA:-}" ] || die "argument inattendu"

# Santé : on interroge Nginx sur la machine même, en forçant la résolution du
# domaine vers 127.0.0.1 (fonctionne avant comme après la mise en place du HTTPS).
healthy() {
  local i
  for i in $(seq 1 "${1:-10}"); do
    curl -fsS -o /dev/null --max-time 8 -L -k \
      --resolve "$DOMAIN:80:127.0.0.1" --resolve "$DOMAIN:443:127.0.0.1" \
      "http://$DOMAIN/manifest.webmanifest" && return 0
    sleep 1
  done
  return 1
}

current_release() { readlink "$CURRENT" 2>/dev/null || echo "(aucune)"; }
point_current_to() { ln -sfn "$1" "$CURRENT.tmp" && mv -Tf "$CURRENT.tmp" "$CURRENT"; }

# Une version n'est servie que si elle est complète.
verifier_release() {
  local d="$1"
  for f in index.html manifest.webmanifest sw.js css/app.css js/app.js js/store.js js/engine.js \
           js/audio.js js/notify.js js/db.js js/studio.js js/nuage.js \
           serveur/collecteur.mjs data/content.js icons/icon-192.png; do
    [ -s "$d/$f" ] || die "version incomplète : $f manquant"
  done
  # On vérifie que la page charge bien l'application, pas le nom du projet :
  # le nom s'écrit « Wazzzhay » et un grep sensible à la casse échouait.
  grep -q "js/app.js" "$d/index.html" || die "index.html inattendu : js/app.js n'y est pas référencé"
  grep -q "manifest.webmanifest" "$d/index.html" || die "index.html inattendu : manifeste non référencé"
}

exec 9>"/tmp/$APP-deploy.lock"
flock -n 9 || die "un déploiement est déjà en cours"

case "${ACTION:-}" in
  status)
    log "En ligne : $(current_release)"
    [ -f "$CURRENT/.release" ] && cat "$CURRENT/.release"
    healthy 3 && log "Santé : OK ($DOMAIN répond)" || die "Santé : $DOMAIN ne répond pas"
    ;;

  rollback)
    NOW="$(current_release)"
    PREV="$(ls -1dt "$RELEASES"/*/ 2>/dev/null | sed 's#/$##' | grep -vxF "$NOW" | head -1 || true)"
    [ -n "$PREV" ] || die "aucune version précédente disponible"
    log "Retour arrière : $NOW -> $PREV"
    point_current_to "$PREV"
    healthy && log "Retour arrière réussi ✔" || die "le site ne répond pas après le retour arrière"
    ;;

  deploy)
    [[ "${REF:-}" =~ ^(v[0-9]+\.[0-9]+\.[0-9]+([-.][0-9A-Za-z.]+)?|main)$ ]] \
      || die "version invalide « ${REF:-} » (attendu : vX.Y.Z ou main)"
    log "Récupération du code ($REF)"
    git -C "$REPO_DIR" fetch --quiet --tags --force origin '+refs/heads/main:refs/remotes/origin/main'
    if [ "$REF" = main ]; then
      SHA="$(git -C "$REPO_DIR" rev-parse origin/main)"; NAME="main-${SHA:0:7}"
    else
      SHA="$(git -C "$REPO_DIR" rev-parse --verify --quiet "refs/tags/$REF^{commit}")" \
        || die "tag $REF introuvable sur GitHub"
      NAME="$REF"
    fi
    DIR="$RELEASES/$NAME"
    if [ "$(current_release)" = "$DIR" ] && healthy 2; then log "$NAME est déjà en ligne ✔"; exit 0; fi

    log "Préparation de $NAME (${SHA:0:7}) — le site en ligne n'est pas touché"
    mkdir -p "$RELEASES"
    rm -rf "$DIR"; mkdir -p "$DIR"
    trap 'rm -rf "$DIR"; printf "[%s] ERREUR (ligne %s) : le site en ligne n a pas change\n" "$(date +%H:%M:%S)" "$LINENO" >&2' ERR
    git -C "$REPO_DIR" archive "$SHA" | tar -x -C "$DIR"
    verifier_release "$DIR"

    # Un nom de cache différent par version : les téléphones prennent la nouvelle
    # version dès la visite suivante, sans vider leur cache à la main.
    sed -i "s/wazzzhay-v1/wazzzhay-$NAME/" "$DIR/sw.js"
    printf 'version=%s\ncommit=%s\ndate=%s\n' "$NAME" "$SHA" "$(date -Iseconds)" > "$DIR/.release"
    chmod -R a+rX "$DIR"
    trap 'printf "[%s] ERREUR inattendue (ligne %s)\n" "$(date +%H:%M:%S)" "$LINENO" >&2' ERR

    PREV="$(current_release)"
    log "Bascule : $PREV -> $DIR"
    point_current_to "$DIR"

    if ! healthy; then
      log "Le site ne répond pas : retour automatique à $PREV"
      [ -d "$PREV" ] && point_current_to "$PREV"
      rm -rf "$DIR"
      healthy && die "$NAME en échec, version précédente remise en ligne" \
               || die "$NAME en échec ET la version précédente ne répond pas : intervention nécessaire"
    fi

    { ls -1dt "$RELEASES"/*/ | sed 's#/$##' | grep -vxF "$DIR" || true; } | tail -n +"$KEEP" | xargs -r rm -rf
    log "$NAME est en ligne sur https://$DOMAIN ✔"
    ;;

  *)
    echo "Usage : deploy <vX.Y.Z|main> | rollback | status" >&2; exit 2 ;;
esac
