# Portfolio BTS SIO SISR — Noa Moulaoui

Portfolio statique en français, prêt à être publié avec GitHub Pages. Le site présente le tableau des réalisations en formation et en entreprise, ainsi que des fiches de TP issues des notes de cours.

## Publier avec GitHub Pages

1. Créer un dépôt GitHub vide et y envoyer le contenu de ce dossier sur la branche `main`.
2. Dans **Settings → Pages → Build and deployment**, sélectionner **GitHub Actions** comme source.
3. Vérifier l’exécution du workflow **Deploy portfolio to GitHub Pages** dans l’onglet **Actions**.
4. Une fois le déploiement terminé, GitHub affichera l’adresse du site dans **Settings → Pages**.

Le workflow `.github/workflows/pages.yml` publie le site à chaque push sur `main`. Aucun outil de compilation ni dépendance n’est nécessaire.

## Structure

- `index.html` : accueil et présentation
- `experiences.html` : tableau de synthèse des réalisations
- `travaux.html` : index des travaux pratiques
- `tp/` : fiches pas à pas
- `assets/` : styles, script de navigation et favicon

## Avant publication

Vérifier les informations personnelles et les éléments que tu souhaites rendre publics. Les notes de TP d’origine peuvent contenir des identifiants, mots de passe, adresses IP, captures ou autres informations privées : ne pas les ajouter au dépôt. Les fiches présentes ici omettent les secrets et détails propres aux environnements de cours.

Les polices sont chargées depuis Google Fonts ; en l’absence de connexion, une police système de remplacement est utilisée.
