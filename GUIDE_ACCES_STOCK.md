# 🚀 Guide d'Accès - Gestion du Stock

## ✅ **Services Démarrés et Fonctionnels**

### **🌐 URLs d'Accès :**
- **Application** : http://localhost:8081
- **Administration** : http://localhost:8082
- **API Backend** : http://localhost:8082/api/public/products

## 📱 **Comment Accéder à "Gérer mon Stock"**

### **Étapes :**
1. **Ouvrez votre navigateur**
2. **Allez sur** : http://localhost:8081
3. **Attendez** que l'application se charge
4. **Cliquez sur l'icône hamburger** (☰) en haut à gauche
5. **Dans le menu**, cliquez sur **"Gérer mon stock"**

### **Si rien ne s'affiche :**
1. **Vérifiez** que vous êtes bien sur http://localhost:8081
2. **Attendez** quelques secondes que l'application se charge
3. **Actualisez** la page (F5 ou Cmd+R)
4. **Vérifiez** que les services sont démarrés

## 🔧 **Redémarrer les Services (si nécessaire)**

### **Option 1 : Script Automatique**
```bash
cd /Users/personne/Desktop/App-yama/yama
./demarrer-tout.sh
```

### **Option 2 : Manuel**
```bash
# Backend
cd /Users/personne/Desktop/App-yama/backend
export JAVA_HOME=$(pwd)/jdk-17.0.9+9/Contents/Home
export PATH=$JAVA_HOME/bin:$PATH
./mvnw spring-boot:run

# Frontend (nouveau terminal)
cd /Users/personne/Desktop/App-yama/yama
npx expo start
```

## 🧪 **Test Rapide**

### **Vérifier que tout fonctionne :**
1. **Backend** : http://localhost:8082/api/public/products
2. **Frontend** : http://localhost:8081
3. **Administration** : http://localhost:8082

### **Si les URLs ne répondent pas :**
- Vérifiez que XAMPP est démarré (MySQL)
- Vérifiez que les ports 8081 et 8082 sont libres
- Redémarrez les services

## 📦 **Fonctionnalités de "Gérer mon Stock"**

### **Ce que vous verrez :**
- **Liste des produits** avec leurs stocks
- **Indicateurs de niveau** :
  - 🟢 **Normal** : Stock suffisant
  - 🟡 **Faible** : Moins de 10 unités
  - 🔴 **Rupture** : 0 unité
- **Bouton d'édition** (crayon) sur chaque produit

### **Ce que vous pouvez faire :**
- **Voir** tous vos produits et leurs stocks
- **Modifier** les quantités en cliquant sur le crayon
- **Actualiser** en tirant vers le bas
- **Voir** les prix en FCFA

## 🎯 **Résolution de Problèmes**

### **Problème : "Rien ne s'affiche"**
**Solution :**
1. Vérifiez l'URL : http://localhost:8081
2. Attendez le chargement complet
3. Actualisez la page
4. Vérifiez les services

### **Problème : "Erreur de connexion"**
**Solution :**
1. Redémarrez les services
2. Vérifiez XAMPP
3. Vérifiez les ports

### **Problème : "Menu hamburger ne s'ouvre pas"**
**Solution :**
1. Attendez le chargement complet
2. Cliquez sur l'icône ☰ en haut à gauche
3. Vérifiez que JavaScript est activé

## 🎉 **Résultat Attendu**

Une fois que vous accédez à "Gérer mon stock", vous devriez voir :
- ✅ **Liste des produits** avec leurs informations
- ✅ **Indicateurs de niveau** de stock colorés
- ✅ **Boutons d'édition** fonctionnels
- ✅ **Interface moderne** et responsive

**L'application est maintenant prête à être utilisée !** 🚀

