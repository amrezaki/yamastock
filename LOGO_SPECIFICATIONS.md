# 🎨 Spécifications pour les logos Yama

## Configuration mise à jour

J'ai modifié le fichier `app.json` pour utiliser des logos Yama personnalisés avec la couleur violette `#7c3aed`.

## 📱 Images requises

Vous devez créer les images suivantes dans le dossier `assets/images/` :

### 1. **yama-logo.png** (Icône principale)
- **Taille** : 1024x1024 pixels
- **Format** : PNG avec transparence
- **Design** : Lettre "Y" majuscule, couleur violette `#7c3aed`
- **Style** : Simple, moderne, lisible à toutes les tailles
- **Fond** : Transparent ou blanc

### 2. **yama-logo-adaptive.png** (Icône Android adaptative)
- **Taille** : 1024x1024 pixels
- **Format** : PNG avec transparence
- **Design** : Lettre "Y" centrée, couleur blanche
- **Zone sûre** : Garder le contenu dans un cercle de 432x432 pixels au centre
- **Fond** : Transparent (le fond sera `#7c3aed`)

### 3. **yama-favicon.png** (Favicon web)
- **Taille** : 32x32 pixels (ou 64x64 pour haute résolution)
- **Format** : PNG
- **Design** : Lettre "Y" simplifiée, couleur violette
- **Fond** : Transparent

### 4. **yama-splash.png** (Écran de démarrage)
- **Taille** : 200x200 pixels
- **Format** : PNG
- **Design** : Lettre "Y" centrée, couleur blanche
- **Fond** : Transparent (le fond sera `#7c3aed`)

## 🎨 Couleurs utilisées

- **Violet principal** : `#7c3aed`
- **Blanc** : `#ffffff`
- **Transparent** : Pour les fonds

## 📐 Conseils de design

1. **Simplicité** : Le logo doit être lisible même à très petite taille
2. **Contraste** : Assurez-vous que le "Y" se détache bien du fond
3. **Cohérence** : Utilisez la même police/style pour toutes les variantes
4. **Test** : Vérifiez que le logo fonctionne sur fond clair et sombre

## 🛠️ Outils recommandés

- **Canva** : Pour créer rapidement des logos
- **Figma** : Pour un design plus professionnel
- **GIMP** : Gratuit et puissant
- **Photoshop** : Si vous l'avez

## 📱 Test de l'application

Une fois les images créées :

1. Placez les fichiers dans `assets/images/`
2. Lancez `expo start`
3. Testez sur un appareil physique pour voir le logo
4. Compilez l'APK avec `eas build` pour voir le logo final

## ✅ Vérification

Après avoir ajouté les images, vérifiez que :
- [ ] `yama-logo.png` existe et fait 1024x1024px
- [ ] `yama-logo-adaptive.png` existe et fait 1024x1024px
- [ ] `yama-favicon.png` existe et fait 32x32px ou 64x64px
- [ ] `yama-splash.png` existe et fait 200x200px
- [ ] Toutes les images ont un fond transparent
- [ ] Le "Y" est bien centré et lisible

Votre application Yama aura maintenant un logo professionnel et cohérent ! 🚀
