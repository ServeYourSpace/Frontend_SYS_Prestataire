# Déploiement k8s via GitHub Actions self-hosted runner

Même mécanique que le repo `Frontend_SYS_Client` — l'APK Prestataire est buildé, embarqué dans une image nginx, poussé sur GHCR, puis déployé dans le namespace `recette`.

## Résultat final

Après un `git push origin main` :

- **LAN (ou tailnet avec subnet router)** : `http://apk-prestataire.192.168.1.109.nip.io`
- **APK direct** : `http://apk-prestataire.192.168.1.109.nip.io/sys-prestataire.apk`

> Pour l'accès Tailscale sans subnet router : voir section 7 du `K8S_DEPLOY.md` du repo Client.

---

## 1 — Prérequis sur `control-plane`

Si tu as déjà fait les étapes 1-3 du `K8S_DEPLOY.md` du repo Client (installation Docker + runner), **tu n'as rien à refaire côté système**. Il te reste juste à :

### Enregistrer un runner pour CE repo

Va sur : https://github.com/ServeYourSpace/Frontend_SYS_Prestataire/settings/actions/runners/new

```bash
mkdir -p ~/actions-runner-prestataire && cd ~/actions-runner-prestataire
curl -o actions-runner-linux-x64.tar.gz -L https://github.com/actions/runner/releases/download/v2.XXX.X/actions-runner-linux-x64-2.XXX.X.tar.gz
tar xzf actions-runner-linux-x64.tar.gz

./config.sh \
  --url https://github.com/ServeYourSpace/Frontend_SYS_Prestataire \
  --token <TOKEN_FOURNI_PAR_GITHUB> \
  --name control-plane-recette-prestataire \
  --labels self-hosted,linux,recette \
  --unattended \
  --replace

sudo ./svc.sh install
sudo ./svc.sh start
```

> **Alternative** : un runner **d'organisation** (`ServeYourSpace`) servira les deux repos avec une seule installation. Voir https://github.com/organizations/ServeYourSpace/settings/actions/runners/new

---

## 2 — Déclencher la pipeline

```bash
cd C:/Users/061765/frontend/Frontend_SYS_Prestataire
git add .
git commit -m "chore: setup k8s deploy pipeline (self-hosted runner + ingress recette)"
git push origin main
```

---

## 3 — Vérifier

```bash
kubectl -n recette get deploy,svc,ingress | grep sys-prestataire
curl -I http://apk-prestataire.192.168.1.109.nip.io/healthz
```

Dans un navigateur : `http://apk-prestataire.192.168.1.109.nip.io`

---

## 4 — URLs backend compilées dans l'APK

L'APK embarque l'URL du backend `sys` via `EXPO_PUBLIC_API_URL` (chargée depuis `.env` à la racine du repo). Valeur par défaut :

```
EXPO_PUBLIC_API_URL=http://sys.192.168.1.109.nip.io
```

Pour changer : édite `.env` et re-push.

---

## Troubleshooting

Voir le `K8S_DEPLOY.md` du repo Client — mêmes points.
