const axios = require('axios');

const API_BASE_URL = 'http://192.168.1.16:8082';

// Simuler le comportement de l'application frontend
async function debugFrontendAuth() {
  console.log('🔍 Débogage de l\'authentification frontend...\n');

  try {
    // Étape 1: Connexion (comme dans l'app)
    console.log('1️⃣ Connexion utilisateur...');
    const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
      email: 'test@example.com',
      password: 'password123'
    });

    if (!loginResponse.data.token) {
      console.log('❌ Pas de token reçu');
      return;
    }

    console.log('✅ Connexion réussie');
    console.log('Token reçu:', loginResponse.data.token.substring(0, 50) + '...');
    console.log('Username:', loginResponse.data.username);
    console.log('User ID:', loginResponse.data.id);

    // Étape 2: Simuler le stockage du token (comme SecureStore)
    const token = loginResponse.data.token;
    console.log('\n2️⃣ Token stocké (simulation SecureStore)');
    console.log('Token stocké:', token.substring(0, 50) + '...');

    // Étape 3: Simuler la récupération du token (comme getToken())
    console.log('\n3️⃣ Récupération du token (simulation getToken())');
    const retrievedToken = token; // Simulation de SecureStore.getItemAsync
    console.log('Token récupéré:', retrievedToken.substring(0, 50) + '...');

    if (!retrievedToken) {
      console.log('❌ Aucun token récupéré');
      return;
    }

    // Étape 4: Créer les headers (comme getAuthHeaders())
    console.log('\n4️⃣ Création des headers d\'authentification');
    const headers = {
      'Authorization': `Bearer ${retrievedToken}`,
      'Content-Type': 'application/json'
    };
    console.log('Headers créés:', {
      'Authorization': `Bearer ${retrievedToken.substring(0, 20)}...`,
      'Content-Type': 'application/json'
    });

    // Étape 5: Test de création de commande avec les headers
    console.log('\n5️⃣ Test de création de commande avec headers');
    const orderRequest = {
      productId: 3, // Samsung Galaxy S24
      quantity: 2,
      totalAmount: 1799.98,
      shippingAddress: '456 Debug Street, Debug City',
      notes: 'Test commande depuis débogage frontend'
    };

    console.log('Order request:', orderRequest);

    try {
      const createOrderResponse = await axios.post(
        `${API_BASE_URL}/api/public/orders/create`, 
        orderRequest, 
        { headers }
      );

      console.log('✅ Création de commande réussie!');
      console.log('Order ID:', createOrderResponse.data.orderId);
      console.log('Message:', createOrderResponse.data.message);
      console.log('Response complète:', createOrderResponse.data);

    } catch (error) {
      console.log('❌ Erreur lors de la création de commande:');
      console.log('Status:', error.response?.status);
      console.log('Status Text:', error.response?.statusText);
      console.log('Message:', error.response?.data?.message || error.message);
      console.log('Response data:', JSON.stringify(error.response?.data, null, 2));
      
      // Afficher les headers envoyés
      console.log('\nHeaders envoyés:');
      console.log('Authorization:', headers.Authorization.substring(0, 50) + '...');
      console.log('Content-Type:', headers['Content-Type']);
    }

    // Étape 6: Test de récupération des commandes
    console.log('\n6️⃣ Test de récupération des commandes');
    try {
      const ordersResponse = await axios.get(`${API_BASE_URL}/api/public/orders/my-orders`, { headers });
      console.log('✅ Récupération des commandes réussie');
      console.log('Nombre de commandes:', ordersResponse.data.count || 0);
      if (ordersResponse.data.orders && ordersResponse.data.orders.length > 0) {
        console.log('Commandes:', ordersResponse.data.orders.map(order => ({
          id: order.id,
          status: order.status,
          totalAmount: order.totalAmount,
          orderDate: order.orderDate
        })));
      }
    } catch (error) {
      console.log('❌ Erreur lors de la récupération des commandes:');
      console.log('Status:', error.response?.status);
      console.log('Message:', error.response?.data?.message || error.message);
    }

  } catch (error) {
    console.log('❌ Erreur générale:', error.message);
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', error.response.data);
    }
  }
}

// Test avec différents utilisateurs
async function testMultipleUsers() {
  console.log('\n' + '='.repeat(60));
  console.log('🔍 Test avec différents utilisateurs...\n');

  const users = [
    { email: 'test@example.com', password: 'password123', name: 'Test User' },
    { email: 'user@example.com', password: 'user123', name: 'Regular User' },
    { email: 'admin@yama.com', password: 'admin123', name: 'Admin User' }
  ];

  for (const user of users) {
    console.log(`\n👤 Test avec ${user.name} (${user.email})...`);
    
    try {
      const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
        email: user.email,
        password: user.password
      });

      if (loginResponse.data.token) {
        console.log('✅ Connexion réussie');
        
        const headers = {
          'Authorization': `Bearer ${loginResponse.data.token}`,
          'Content-Type': 'application/json'
        };

        // Test création commande
        const orderRequest = {
          productId: 4, // Nike Air Max 270
          quantity: 1,
          totalAmount: 129.99,
          shippingAddress: `123 ${user.name} Street`,
          notes: `Test commande ${user.name}`
        };

        try {
          const createResponse = await axios.post(
            `${API_BASE_URL}/api/public/orders/create`, 
            orderRequest, 
            { headers }
          );
          console.log('✅ Commande créée - ID:', createResponse.data.orderId);
        } catch (error) {
          console.log('❌ Erreur création:', error.response?.data?.message || error.message);
        }
      } else {
        console.log('❌ Échec de connexion');
      }
    } catch (error) {
      console.log('❌ Erreur:', error.response?.data?.message || error.message);
    }
  }
}

// Exécuter les tests
console.log('🚀 Démarrage du débogage d\'authentification frontend...\n');

debugFrontendAuth().then(() => {
  return testMultipleUsers();
}).then(() => {
  console.log('\n✅ Débogage terminé');
}).catch(error => {
  console.log('\n❌ Erreur lors du débogage:', error.message);
});
