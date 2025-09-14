# 🔧 Test - Commandes Dynamiques vs Statiques

## ❌ Problème Identifié

### **Symptôme :**
- Les commandes affichées sont statiques (données codées en dur)
- Cliquer sur une commande ne mène pas aux vrais détails
- Pas de connexion avec l'API backend

### **Cause Suspectée :**
1. **Utilisateur non connecté** → L'API retourne une erreur d'authentification
2. **Token invalide** → Le token JWT n'est pas valide ou expiré
3. **API non accessible** → Problème de connexion avec le backend
4. **Données de test** → L'application utilise des données de test au lieu de l'API

## 🔍 Diagnostic et Correction

### **Étape 1 : Vérifier l'État de l'Application**

#### **A. Ouvrir la Console de Développement**
1. **Ouvrez l'application** : http://localhost:8081
2. **Ouvrez les outils de développement** (F12)
3. **Allez dans l'onglet Console**
4. **Connectez-vous** avec un compte valide

#### **B. Vérifier les Logs de Débogage**
1. **Allez dans le menu hamburger** (☰) → Commandes
2. **Observez les logs** dans la console :
   ```
   🔍 [DEBUG] loadOrders - isAuthenticated: true/false
   🔍 [DEBUG] loadOrders - user: {...}
   🔍 [DEBUG] Appel API getMyOrders...
   🔍 [DEBUG] getMyOrders - Token: eyJhbGciOiJIUzI1NiIs...
   🔍 [DEBUG] getMyOrders - URL: http://192.168.1.2:8082/api/public/orders/my-orders
   ✅ [DEBUG] getMyOrders - Réponse: {...}
   ```

### **Étape 2 : Analyser les Résultats**

#### **A. Si l'utilisateur n'est pas connecté :**
```
❌ [DEBUG] Utilisateur non connecté
```
**Solution :**
1. **Connectez-vous** avec un compte valide
2. **Vérifiez** que le token est stocké correctement
3. **Rechargez** la page des commandes

#### **B. Si le token est invalide :**
```
❌ [DEBUG] getMyOrders - Aucun token trouvé
```
**Solution :**
1. **Déconnectez-vous** et reconnectez-vous
2. **Vérifiez** le stockage du token dans SecureStore
3. **Redémarrez** l'application

#### **C. Si l'API retourne une erreur :**
```
❌ [DEBUG] getMyOrders - Erreur: Utilisateur non trouvé
```
**Solution :**
1. **Vérifiez** que le backend fonctionne : http://localhost:8082
2. **Testez** l'API directement avec curl
3. **Vérifiez** les logs du backend

#### **D. Si l'API fonctionne mais pas de commandes :**
```
⚠️ [DEBUG] Pas de commandes ou réponse invalide
```
**Solution :**
1. **Créez une commande** via l'application
2. **Vérifiez** la base de données
3. **Testez** avec des données de test

### **Étape 3 : Créer des Données de Test**

#### **A. Via l'Application :**
1. **Ajoutez des produits** au panier
2. **Passez une commande** via le checkout
3. **Vérifiez** que la commande apparaît dans la liste

#### **B. Via l'API Directement :**
```bash
# 1. Se connecter
curl -X POST http://localhost:8082/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"test123"}'

# 2. Créer une commande
curl -X POST http://localhost:8082/api/public/orders/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": 1,
    "quantity": 2,
    "totalAmount": 5000,
    "shippingAddress": "123 Test Street",
    "notes": "Commande de test"
  }'

# 3. Récupérer les commandes
curl -X GET http://localhost:8082/api/public/orders/my-orders \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### **Étape 4 : Vérifier la Navigation**

#### **A. Test de Navigation :**
1. **Cliquez sur une commande** dans la liste
2. **Vérifiez** qu'aucune erreur n'apparaît
3. **Vérifiez** que vous arrivez sur l'écran de détails
4. **Vérifiez** que les détails correspondent à la commande

#### **B. Logs de Navigation :**
```
🔍 [DEBUG] Navigation vers /order-detail
🔍 [DEBUG] Paramètres: {orderId: "123", order: "..."}
✅ [DEBUG] Détails de commande chargés
```

## 🎯 Points de Vérification

### **✅ Authentification :**
- [ ] Utilisateur connecté
- [ ] Token JWT valide
- [ ] Token stocké correctement
- [ ] Token non expiré

### **✅ API Backend :**
- [ ] Serveur Spring Boot actif (port 8082)
- [ ] Base de données MySQL connectée
- [ ] Routes API accessibles
- [ ] Authentification JWT fonctionnelle

### **✅ Données :**
- [ ] Commandes existent en base
- [ ] API retourne les bonnes données
- [ ] Format des données correct
- [ ] Données à jour

### **✅ Navigation :**
- [ ] Clic sur commande fonctionne
- [ ] Paramètres passés correctement
- [ ] Écran de détails s'affiche
- [ ] Détails correspondent à la commande

## 🐛 Scénarios de Test

### **Scénario 1 : Utilisateur Non Connecté**
```
Connexion → Menu → Commandes → Erreur d'authentification ✅
```

### **Scénario 2 : Pas de Commandes**
```
Connexion → Menu → Commandes → Liste vide → Créer commande ✅
```

### **Scénario 3 : Commandes Existantes**
```
Connexion → Menu → Commandes → Liste avec commandes → Clic → Détails ✅
```

### **Scénario 4 : Erreur API**
```
Connexion → Menu → Commandes → Erreur réseau → Vérifier backend ✅
```

## 🔧 Correction Automatique

### **Si les commandes sont statiques :**

1. **Vérifiez l'authentification** dans la console
2. **Connectez-vous** si nécessaire
3. **Créez une commande** via l'application
4. **Vérifiez** que les vraies données s'affichent

### **Si la navigation ne fonctionne pas :**

1. **Vérifiez** les logs de navigation
2. **Testez** avec des données valides
3. **Vérifiez** que l'écran OrderDetail existe
4. **Testez** la navigation manuelle

## 📱 Test sur Mobile

1. **Installez Expo Go** sur votre téléphone
2. **Scannez le QR code** affiché dans le terminal
3. **Connectez-vous** avec un compte valide
4. **Allez dans le menu hamburger** → Commandes
5. **Vérifiez** que les commandes se chargent
6. **Testez** le clic sur une commande
7. **Vérifiez** que les détails s'affichent

## 🎉 Résultat Attendu

### **Fonctionnalité :**
- ✅ **Commandes dynamiques** → Données réelles de l'API
- ✅ **Navigation fonctionnelle** → Clic vers détails
- ✅ **Authentification** → Utilisateur connecté
- ✅ **Données à jour** → Synchronisation avec le backend

### **Interface :**
- ✅ **Liste des commandes** → Commandes réelles affichées
- ✅ **Statuts corrects** → "En cours", "Livrée", etc.
- ✅ **Détails complets** → Toutes les informations
- ✅ **Navigation fluide** → Sans erreur

### **Performance :**
- ✅ **Chargement rapide** → API responsive
- ✅ **Cache intelligent** → Données mises en cache
- ✅ **Gestion d'erreur** → Messages d'erreur clairs
- ✅ **État de chargement** → Indicateurs visuels

## 🔧 Détails Techniques

### **Flux de Données :**
```
Frontend → AuthContext → orderService → API Backend → Base de données
```

### **Authentification :**
```typescript
// Vérification du token
const token = await authService.getToken();
if (!token) throw new Error('Authentification requise');

// Appel API avec token
const response = await axios.get(url, { 
  headers: getAuthHeaders(token) 
});
```

### **Navigation :**
```typescript
// Passage de données
router.push({
  pathname: '/order-detail',
  params: { orderId: item.id, order: JSON.stringify(item) }
});

// Réception de données
const params = useLocalSearchParams();
const orderId = params.orderId as string;
const orderFromParams = params.order ? JSON.parse(params.order as string) : null;
```

**Les commandes doivent maintenant être dynamiques et connectées à l'API !** 🚀

### **Test Final :**

1. **Ouvrez l'application** et connectez-vous
2. **Allez dans le menu hamburger** → Commandes
3. **Vérifiez** que les vraies commandes s'affichent (pas de données statiques)
4. **Cliquez sur une commande** → Vérifiez que les détails s'affichent
5. **Testez la navigation** → Retour vers la liste
6. **Résultat** : ✅ Commandes dynamiques avec navigation fonctionnelle !
