# 🔍 Test - Débogage de l'Authentification

## ✅ Problème Identifié

### **Diagnostic :**
- ✅ **Backend** : Fonctionne parfaitement (tests confirmés)
- ❌ **Frontend** : Problème d'authentification dans l'application React Native
- 🔍 **Cause probable** : Utilisateur non connecté ou token non transmis

### **Logs de Débogage Ajoutés :**

#### **1. `orderService.ts` :**
- ✅ Logs détaillés de la création de commande
- ✅ Vérification du token récupéré
- ✅ Affichage des headers créés
- ✅ Logs d'erreur détaillés

#### **2. `authService.ts` :**
- ✅ Logs de récupération du token depuis SecureStore
- ✅ Vérification du stockage et récupération

## 🎯 Comment Tester et Déboguer

### **Étape 1 : Vérifier l'État de l'Authentification**

#### **A. Ouvrir les Outils de Développement**
1. **Ouvrez l'application** : http://localhost:8081
2. **Appuyez sur F12** pour ouvrir les outils de développement
3. **Allez dans l'onglet Console** pour voir les logs

#### **B. Vérifier l'État de Connexion**
1. **Regardez l'interface** → Vérifiez si un nom d'utilisateur est affiché
2. **Vérifiez les logs** → Cherchez les messages de débogage
3. **Notez** si vous voyez des erreurs d'authentification

### **Étape 2 : Tester la Connexion**

#### **A. Se Connecter**
1. **Allez à la page de connexion** (si pas connecté)
2. **Connectez-vous** avec un compte valide :
   - Email: `test@example.com`
   - Mot de passe: `password123`
3. **Vérifiez** que la connexion réussit
4. **Regardez les logs** pour voir les messages de débogage

#### **B. Vérifier les Logs de Connexion**
```
🔍 [DEBUG] Token récupéré depuis SecureStore: eyJhbGciOiJIUzI1NiJ9...
✅ Connexion réussie
```

### **Étape 3 : Tester la Création de Commande**

#### **A. Ajouter des Produits au Panier**
1. **Allez à l'accueil** et ajoutez des produits au panier
2. **Vérifiez** que les produits apparaissent dans le panier

#### **B. Passer une Commande**
1. **Allez au panier** et cliquez sur "Valider la commande"
2. **Remplissez le formulaire** de commande
3. **Cliquez sur "Confirmer la commande"**
4. **Regardez attentivement les logs** dans la console

#### **C. Analyser les Logs de Création**
Vous devriez voir une séquence comme :
```
🔍 [DEBUG] Début de création de commande...
🔍 [DEBUG] Token récupéré depuis SecureStore: eyJhbGciOiJIUzI1NiJ9...
🔍 [DEBUG] Token récupéré: eyJhbGciOiJIUzI1NiJ9...
🔍 [DEBUG] Headers créés: { Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9...', 'Content-Type': 'application/json' }
🔍 [DEBUG] Order request: { productId: 2, quantity: 1, ... }
🔍 [DEBUG] URL: http://192.168.1.2:8082/api/public/orders/create
✅ [DEBUG] Réponse reçue: { orderId: 9, success: true, ... }
```

### **Étape 4 : Identifier le Problème**

#### **A. Si Pas de Token**
```
❌ [DEBUG] Token récupéré depuis SecureStore: null
❌ [DEBUG] Aucun token trouvé - authentification requise
```
**Solution :** L'utilisateur n'est pas connecté → Se connecter

#### **B. Si Token Invalide**
```
🔍 [DEBUG] Token récupéré: eyJhbGciOiJIUzI1NiJ9...
❌ [DEBUG] Erreur détaillée: { status: 401, message: "Token invalide" }
```
**Solution :** Token expiré → Se reconnecter

#### **C. Si Erreur "Utilisateur non trouvé"**
```
❌ [DEBUG] Erreur détaillée: { message: "utilisateur non trouvé" }
```
**Solution :** Problème de configuration backend → Vérifier la configuration

### **Étape 5 : Solutions par Scénario**

#### **Scénario 1 : Utilisateur Non Connecté**
1. **Symptôme** : Token null dans les logs
2. **Action** : Se connecter avec un compte valide
3. **Vérification** : Token apparaît dans les logs

#### **Scénario 2 : Token Expiré**
1. **Symptôme** : Erreur 401 ou token invalide
2. **Action** : Se déconnecter puis se reconnecter
3. **Vérification** : Nouveau token généré

#### **Scénario 3 : Problème de Configuration**
1. **Symptôme** : Erreur "utilisateur non trouvé"
2. **Action** : Vérifier que le backend est redémarré
3. **Vérification** : Configuration de sécurité appliquée

## 🔍 Points de Vérification

### **✅ Authentification :**
- [ ] Utilisateur connecté dans l'interface
- [ ] Token stocké dans SecureStore
- [ ] Token récupéré correctement
- [ ] Headers d'authentification créés

### **✅ Création de Commande :**
- [ ] Logs de débogage visibles
- [ ] Token transmis dans la requête
- [ ] Requête envoyée au bon endpoint
- [ ] Réponse reçue du backend

### **✅ Gestion des Erreurs :**
- [ ] Messages d'erreur clairs
- [ ] Logs détaillés des erreurs
- [ ] Actions correctives appropriées

## 🐛 Scénarios de Débogage

### **Scénario 1 : Débogage Complet**
```
Connexion → Logs token → Ajout panier → Commande → Logs création → Succès ✅
```

### **Scénario 2 : Problème d'Authentification**
```
Connexion → Token null → Erreur → Reconnexion → Succès ✅
```

### **Scénario 3 : Problème de Token**
```
Connexion → Token invalide → Déconnexion → Reconnexion → Succès ✅
```

## 📱 Test sur Mobile

1. **Installez Expo Go** sur votre téléphone
2. **Scannez le QR code** affiché dans le terminal
3. **Ouvrez les outils de développement** sur votre ordinateur
4. **Testez la connexion** et la création de commande
5. **Vérifiez les logs** dans la console

## 🎉 Résultat Attendu

### **Logs de Succès :**
```
🔍 [DEBUG] Début de création de commande...
🔍 [DEBUG] Token récupéré depuis SecureStore: eyJhbGciOiJIUzI1NiJ9...
🔍 [DEBUG] Token récupéré: eyJhbGciOiJIUzI1NiJ9...
🔍 [DEBUG] Headers créés: { Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9...' }
🔍 [DEBUG] Order request: { productId: 2, quantity: 1, totalAmount: 1199.99, ... }
🔍 [DEBUG] URL: http://192.168.1.2:8082/api/public/orders/create
✅ [DEBUG] Réponse reçue: { orderId: 10, success: true, message: 'Commande créée avec succès' }
```

### **Fonctionnalité :**
- ✅ **Authentification** → Token valide et transmis
- ✅ **Création de commande** → Sans erreur "utilisateur non trouvé"
- ✅ **Logs détaillés** → Débogage complet du processus
- ✅ **Gestion d'erreurs** → Messages clairs et actions correctives

## 🔧 Détails Techniques

### **Logs Ajoutés :**
```typescript
// Dans orderService.ts
console.log('🔍 [DEBUG] Début de création de commande...');
console.log('🔍 [DEBUG] Token récupéré:', token ? token.substring(0, 50) + '...' : 'null');
console.log('🔍 [DEBUG] Headers créés:', { Authorization: 'Bearer ...', 'Content-Type': 'application/json' });
console.log('🔍 [DEBUG] Order request:', orderRequest);
console.log('✅ [DEBUG] Réponse reçue:', response.data);

// Dans authService.ts
console.log('🔍 [DEBUG] Token récupéré depuis SecureStore:', token ? token.substring(0, 50) + '...' : 'null');
```

### **Flux de Débogage :**
1. **Vérification token** → SecureStore.getItemAsync
2. **Création headers** → getAuthHeaders(token)
3. **Envoi requête** → axios.post avec headers
4. **Réception réponse** → Logs de succès ou erreur

**Le débogage est maintenant en place !** 🔍

### **Test Final :**

1. **Ouvrez l'application** et les outils de développement
2. **Connectez-vous** avec un compte valide
3. **Passez une commande** et observez les logs
4. **Identifiez le problème** grâce aux logs détaillés
5. **Appliquez la solution** appropriée
6. **Résultat** : ✅ Création de commande fonctionnelle avec logs de débogage !
