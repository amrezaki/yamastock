# 🧪 Test Rapide - Standardisation FCFA

## ✅ Vérification des Modifications

### **Étape 1 : Accéder à l'Application**
1. Ouvrez votre navigateur sur : **http://localhost:8081**
2. Ou utilisez l'app Expo Go sur mobile

### **Étape 2 : Vérifier l'Affichage des Prix**

#### **A. Liste des Produits (Page d'accueil)**
- ✅ Tous les prix doivent afficher "FCFA"
- ✅ Exemple : "1000 FCFA", "2345 FCFA"

#### **B. Page Produit Détaillée**
1. **Cliquez sur un produit**
2. **Vérifiez que le prix affiche "FCFA"**
3. **Vérifiez le sélecteur de quantité**
4. **Vérifiez le bouton "Commander X maintenant"**

#### **C. Panier**
1. **Ajoutez des produits au panier**
2. **Vérifiez que les prix affichent "FCFA"**
3. **Vérifiez que les totaux affichent "FCFA"**

#### **D. Page de Commande**
1. **Allez au panier**
2. **Vérifiez que tous les montants affichent "FCFA"**
3. **Vérifiez les options de livraison :**
   - Livraison standard : "4.99 FCFA"
   - Livraison express : "9.99 FCFA"

#### **E. Confirmation de Commande**
1. **Passez une commande**
2. **Vérifiez que tous les montants affichent "FCFA"**

## 🔍 Points de Vérification

### **❌ Ancien Format (Ne doit plus apparaître) :**
```
Prix: 1000 Franc CFA
Prix: 4.99 Franc CFA
Prix: 9.99 Franc CFA
```

### **✅ Nouveau Format (Doit apparaître partout) :**
```
Prix: 1000 FCFA
Prix: 4.99 FCFA
Prix: 9.99 FCFA
```

## 📱 Test sur Mobile

1. **Installez Expo Go** sur votre téléphone
2. **Scannez le QR code** affiché dans le terminal
3. **Testez les mêmes points** que sur web
4. **Vérifiez que les prix s'affichent correctement**

## 🐛 En Cas de Problème

### **Problème : Ancien format encore visible**
- Vérifiez que l'app s'est bien rechargée
- Rafraîchissez la page web
- Redémarrez l'app mobile

### **Problème : Prix ne s'affichent pas**
- Vérifiez que le serveur backend fonctionne
- Vérifiez les logs : `tail -f expo.log`

### **Problème : Erreurs JavaScript**
- Ouvrez la console du navigateur (F12)
- Vérifiez les erreurs dans les logs Expo

## 🎯 Résultat Attendu

**Après les tests, vous devriez voir "FCFA" partout dans l'application :**

- ✅ Liste des produits : "1000 FCFA"
- ✅ Page produit : "1000 FCFA"
- ✅ Panier : "1000 FCFA"
- ✅ Commande : "1000 FCFA"
- ✅ Livraison : "4.99 FCFA", "9.99 FCFA"
- ✅ Confirmation : "1000 FCFA"

**La standardisation des devises est maintenant complète !** 🚀
