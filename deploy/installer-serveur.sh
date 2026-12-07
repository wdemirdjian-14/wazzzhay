#!/usr/bin/env bash
# =====================================================================
# wazzzhay — installation sur le VPS IONOS partagé. À lancer UNE fois, en root :
#
#   curl -fsSL https://raw.githubusercontent.com/wdemirdjian-14/wazzzhay/main/deploy/installer-serveur.sh -o /tmp/installer-wazzzhay.sh
#   sudo bash /tmp/installer-wazzzhay.sh
#
# Ce script est ADDITIF : il ne touche aucun autre site du serveur.
#  - vérifie que le domaine n'est pas déjà pris dans Nginx
#  - crée l'utilisateur système « wazzzhay » et clone le dépôt
#  - met la première version en ligne
#  - ajoute UN fichier Nginx, teste la configuration, recharge (jamais restart)
#  - lance Certbot si le DNS pointe déjà vers ce serveur
# Aucun port applicatif, aucune règle de pare-feu, aucune base de données.
# =====================================================================
set -euo pipefail

APP=wazzzhay
DOMAIN=wazzzhay.walautao.fr
REPO=https://github.com/wdemirdjian-14/wazzzhay.git
APP_DIR=/var/www/$APP
DEPLOY_DIR=/var/www/$APP-deploy

ok(){ printf '\e[32m✔\e[0m %s\n' "$*"; }
info(){ printf '\e[36m→\e[0m %s\n' "$*"; }
die(){ printf '\e[31m✘ %s\e[0m\n' "$*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || die "Lancez ce script avec sudo."
command -v nginx >/dev/null || die "Nginx est introuvable."
command -v git   >/dev/null || die "git est introuvable."

info "Vérification : le domaine $DOMAIN est-il libre ?"
# Notre propre fichier ne compte pas : ce script doit pouvoir être relancé.
CONFLIT="$(grep -rls "server_name.*\b$DOMAIN\b" \
            /etc/nginx/sites-available /etc/nginx/sites-enabled /etc/nginx/conf.d 2>/dev/null \
          | grep -vE "/(sites-available|sites-enabled)/$APP\$" || true)"
if [ -n "$CONFLIT" ]; then
  echo "$CONFLIT"
  die "Ce domaine est déjà servi par un autre site. Rien n'a été modifié."
fi
[ -f "/etc/nginx/sites-available/$APP" ] && ok "domaine déjà à nous (reprise de l'installation)" || ok "domaine libre"

info "Utilisateur système « $APP »"
id -u "$APP" >/dev/null 2>&1 || useradd --system --create-home --shell /bin/bash "$APP"
ok "utilisateur prêt"

info "Code source dans $APP_DIR"
mkdir -p /var/www
if [ -d "$APP_DIR/.git" ]; then
  sudo -u "$APP" git -C "$APP_DIR" fetch --prune --tags --force origin
  # sans cette ligne, le dossier de travail resterait sur l'ancien commit
  # et on réinstallerait l'ancien script de déploiement
  sudo -u "$APP" git -C "$APP_DIR" reset --hard origin/main
else
  rm -rf "$APP_DIR"
  git clone --quiet "$REPO" "$APP_DIR"
  chown -R "$APP:$APP" "$APP_DIR"
fi
ok "dépôt cloné"

info "Dossiers de versions"
mkdir -p "$DEPLOY_DIR/releases"
chown -R "$APP:$APP" "$DEPLOY_DIR"
chmod 755 /var/www "$DEPLOY_DIR" "$DEPLOY_DIR/releases"
install -o root -g root -m 755 "$APP_DIR/deploy/deployer.sh" /usr/local/bin/$APP-deployer
ok "déployeur installé"

info "Site Nginx (un seul fichier ajouté)"
if [ -f "/etc/nginx/sites-available/$APP" ] && grep -q "ssl_certificate" "/etc/nginx/sites-available/$APP"; then
  echo "   configuration déjà complétée par Certbot : on n'y touche pas"
else
  install -o root -g root -m 644 "$APP_DIR/deploy/nginx-wazzzhay.conf" /etc/nginx/sites-available/$APP
fi
ln -sfn /etc/nginx/sites-available/$APP /etc/nginx/sites-enabled/$APP
if ! nginx -t; then
  rm -f /etc/nginx/sites-enabled/$APP
  die "nginx -t a échoué : le lien a été retiré, rien d'autre n'a changé."
fi
systemctl reload nginx
ok "Nginx rechargé"

info "Première mise en ligne"
sudo -u "$APP" -H /usr/local/bin/$APP-deployer deploy main || die "la première mise en ligne a échoué"
ok "site en ligne en HTTP"

info "HTTPS"
if getent ahostsv4 "$DOMAIN" | grep -q "$(curl -s -4 --max-time 5 ifconfig.me || echo 93.93.117.124)"; then
  if command -v certbot >/dev/null; then
    certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos --register-unsafely-without-email --redirect \
      && ok "certificat installé" || echo "⚠ Certbot a échoué : relancez « certbot --nginx -d $DOMAIN »"
  else
    echo "⚠ Certbot absent : apt install certbot python3-certbot-nginx, puis certbot --nginx -d $DOMAIN"
  fi
else
  echo "⚠ Le DNS de $DOMAIN ne pointe pas encore vers ce serveur."
  echo "   Ajoutez chez IONOS un enregistrement A : $DOMAIN -> 93.93.117.124"
  echo "   puis lancez :  certbot --nginx -d $DOMAIN"
fi

echo
echo "====================================================================="
echo " Terminé. Site : https://$DOMAIN"
echo
echo " Étape suivante — déploiement automatique depuis GitHub :"
echo "   sudo bash $APP_DIR/deploy/activer-deploiement-auto.sh"
echo "====================================================================="
