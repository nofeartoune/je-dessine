# 🎨 Je Dessine !

Une web app pour apprendre à dessiner pas à pas, conçue pour les enfants dès 5 ans.

## ✨ Fonctionnalités

- **11 dessins** répartis en 4 thèmes : Animaux 🐾, Véhicules 🚗, Nature 🌸, Maison 🏠
- **Animations** du trait à chaque étape (le crayon dessine sous vos yeux !)
- **Progression visuelle** avec des points colorés
- **Favoris** sauvegardés localement (⭐)
- **Recherche** et filtres par thème
- **Confettis** à la fin de chaque dessin 🎉
- Interface ultra-simple pour les enfants de 5 ans

## 🗂️ Structure des fichiers

```
dessin-app/
├── index.html     # Structure HTML
├── style.css      # Styles et animations
├── drawings.js    # Bibliothèque de dessins SVG
├── app.js         # Logique de l'application
└── README.md
```

## 🚀 Déploiement sur GitHub Pages

1. Créer un nouveau dépôt sur GitHub (ex: `je-dessine`)
2. Uploader tous les fichiers à la racine du dépôt
3. Aller dans **Settings → Pages**
4. Source : `Deploy from a branch` → branche `main`, dossier `/root`
5. Cliquer **Save** — votre app sera disponible sur `https://[votre-pseudo].github.io/je-dessine/`

## ➕ Ajouter un nouveau dessin

Dans `drawings.js`, ajouter un objet dans le tableau `DRAWINGS` :

```javascript
{
  id: 'mon-dessin',       // identifiant unique
  name: 'Mon Dessin',     // nom affiché
  theme: 'animaux',       // animaux | vehicules | nature | maison
  emoji: '🐶',
  steps: [
    {
      instruction: 'Dessine le contour',
      paths: [
        { d: 'M100 100 L300 100 ...' }   // path SVG, viewBox 400x400
      ]
    },
    // ... jusqu'à 10 étapes
    // Chaque étape contient TOUS les paths (cumulatif)
    // { fill: true } pour remplir en noir (yeux, nez...)
  ]
}
```

### Astuces pour les paths SVG
- Le viewBox est `0 0 400 400`
- Chaque étape reprend TOUS les paths des étapes précédentes + les nouveaux
- `{ d: '...', fill: true }` → rempli en noir (pour les yeux, nez, etc.)
- Utilisez [Method Draw](https://editor.method.ac/) ou Inkscape pour créer vos paths

## 🛠️ Technologies

- HTML5 / CSS3 / JavaScript vanilla
- SVG avec animation `stroke-dashoffset`
- `localStorage` pour les favoris
- Google Fonts (Baloo 2)
- Aucune dépendance externe

## 📱 Compatibilité

Fonctionne sur tous les navigateurs modernes (Chrome, Firefox, Safari, Edge) et sur mobile/tablette.
