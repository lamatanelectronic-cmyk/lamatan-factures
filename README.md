# Générateur de factures — LAMATAN ELECTRONIC

Application web statique responsive pour créer, prévisualiser, sauvegarder, partager et exporter des factures professionnelles au format A4.

## Fonctionnalités

- Édition en temps réel avec aperçu fidèle
- Articles illimités avec calculs en FCFA
- Remise, montant payé et reste à payer
- Tableau fidèle au modèle papier : quatre colonnes et 20 lignes par page
- Montant total automatiquement converti en toutes lettres
- Garantie configurable et zone de signature
- Filigrane horizontal discret sur toutes les pages
- PDF A4 avec pagination automatique
- Téléchargement, partage natif et impression
- Historique, recherche, duplication et suppression
- Paramètres de numérotation
- Sauvegarde locale automatique dans le navigateur

> Les données sont stockées uniquement dans le navigateur de l’appareil courant. Elles ne sont pas synchronisées automatiquement entre plusieurs appareils. Une synchronisation sécurisée pourra être ajoutée ultérieurement via une API authentifiée.

> Au premier lancement, l’administrateur définit ses propres accès. Ils sont stockés sous forme de hachages locaux. Cette protection concerne l’interface statique ; une sécurité serveur réelle nécessite un backend.


## Lancer localement

Prérequis : Node.js 20 ou supérieur.

```bash
npm install
npm run dev
```

Ouvrir l’adresse affichée par Vite, généralement `http://localhost:5173`.

## Vérifications

```bash
npm test
npm run build
```

## Publier sur GitHub Pages

1. Créer un dépôt GitHub (par exemple `lamatan-factures`) et pousser ce projet sur la branche `main`.
2. Dans GitHub, ouvrir **Settings → Pages**.
3. Dans **Build and deployment**, choisir **GitHub Actions** comme source.
4. Le workflow `.github/workflows/deploy.yml` compile et déploie automatiquement chaque push sur `main`.
5. Attendre la fin du workflow puis ouvrir l’adresse indiquée dans l’environnement `github-pages`.

Adresse type :

```text
https://VOTRE-NOM-UTILISATEUR.github.io/lamatan-factures/
```

La configuration Vite utilise des chemins relatifs (`base: './'`), donc l’application fonctionne sous le sous-dossier GitHub Pages.

## Structure

- `src/components` : éditeur, aperçu, historique et paramètres
- `src/utils` : calculs, stockage, numérotation et génération PDF
- `src/assets` : logo officiel fourni
- `.github/workflows/deploy.yml` : déploiement automatique

## Données personnelles

Le dépôt ne contient aucune facture ni donnée client. Les données sont enregistrées dans `localStorage` sur l’appareil utilisé.
# Générateur de factures — LAMATAN ELECTRONIC

Application web statique responsive pour créer, prévisualiser, sauvegarder, partager et exporter des factures professionnelles au format A4.

## Fonctionnalités

- Édition en temps réel avec aperçu fidèle
- Articles illimités avec calculs en FCFA
- Remise, montant payé et reste à payer
- Tableau fidèle au modèle papier : quatre colonnes et 20 lignes par page
- Montant total automatiquement converti en toutes lettres
- Garantie configurable et zone de signature
- Filigrane horizontal discret sur toutes les pages
- PDF A4 avec pagination automatique
- Téléchargement, partage natif et impression
- Historique, recherche, duplication et suppression
- Paramètres de numérotation
- Sauvegarde locale automatique dans le navigateur

> Les données sont stockées uniquement dans le navigateur de l’appareil courant. Elles ne sont pas synchronisées automatiquement entre plusieurs appareils. Une synchronisation sécurisée pourra être ajoutée ultérieurement via une API authentifiée.

> Au premier lancement, l’administrateur définit ses propres accès. Ils sont stockés sous forme de hachages locaux. Cette protection concerne l’interface statique ; une sécurité serveur réelle nécessite un backend.


## Lancer localement

Prérequis : Node.js 20 ou supérieur.

```bash
npm install
npm run dev
```

Ouvrir l’adresse affichée par Vite, généralement `http://localhost:5173`.

## Vérifications

```bash
npm test
npm run build
```

## Publier sur GitHub Pages

1. Créer un dépôt GitHub (par exemple `lamatan-factures`) et pousser ce projet sur la branche `main`.
2. Dans GitHub, ouvrir **Settings → Pages**.
3. Dans **Build and deployment**, choisir **GitHub Actions** comme source.
4. Le workflow `.github/workflows/deploy.yml` compile et déploie automatiquement chaque push sur `main`.
5. Attendre la fin du workflow puis ouvrir l’adresse indiquée dans l’environnement `github-pages`.

Adresse type :

```text
https://VOTRE-NOM-UTILISATEUR.github.io/lamatan-factures/
```

La configuration Vite utilise des chemins relatifs (`base: './'`), donc l’application fonctionne sous le sous-dossier GitHub Pages.

## Structure

- `src/components` : éditeur, aperçu, historique et paramètres
- `src/utils` : calculs, stockage, numérotation et génération PDF
- `src/assets` : logo officiel fourni
- `.github/workflows/deploy.yml` : déploiement automatique

## Données personnelles

Le dépôt ne contient aucune facture ni donnée client. Les données sont enregistrées dans `localStorage` sur l’appareil utilisé.
