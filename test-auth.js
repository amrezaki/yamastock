const axios = require('axios');

const API_BASE_URL = 'http://192.168.1.16:8082';

async function testAuthAndOrder() {
  try {
    console.log('🔍 Test d\'authentification et création de commande...\n');

    // Étape 1: Test de connexion
    console.log('1️⃣ Test de connexion...');
    const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
      email: 'test@example.com',
      password: 'password123'
    });

    if (loginResponse.data.token) {
      console.log('✅ Connexion réussie');
      console.log('Token:', loginResponse.data.token.substring(0, 50) + '...');
      console.log('Username:', loginResponse.data.username);
      console.log('User ID:', loginResponse.data.id);
    } else {
      console.log('❌ Échec de la connexion');
      return;
    }

    const token = loginResponse.data.token;
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    // Étape 2: Test de récupération des commandes
    console.log('\n2️⃣ Test de récupération des commandes...');
    try {
      const ordersResponse = await axios.get(`${API_BASE_URL}/api/public/orders/my-orders`, { headers });
      console.log('✅ Récupération des commandes réussie');
      console.log('Nombre de commandes:', ordersResponse.data.count || 0);
    } catch (error) {
      console.log('❌ Erreur lors de la récupération des commandes:');
      console.log('Status:', error.response?.status);
      console.log('Message:', error.response?.data?.message || error.message);
    }

    // Étape 3: Test de création de commande
    console.log('\n3️⃣ Test de création de commande...');
    const orderRequest = {
      productId: 2, // MacBook Air M2
      quantity: 1,
      totalAmount: 1199.99,
      shippingAddress: '123 Test Street, Test City',
      notes: 'Test commande depuis script'
    };

    try {
      const createOrderResponse = await axios.post(`${API_BASE_URL}/api/public/orders/create`, orderRequest, { headers });
      console.log('✅ Création de commande réussie');
      console.log('Order ID:', createOrderResponse.data.orderId);
      console.log('Message:', createOrderResponse.data.message);
    } catch (error) {
      console.log('❌ Erreur lors de la création de commande:');
      console.log('Status:', error.response?.status);
      console.log('Message:', error.response?.data?.message || error.message);
      console.log('Response data:', JSON.stringify(error.response?.data, null, 2));
    }

    // Étape 4: Test de récupération des commandes après création
    console.log('\n4️⃣ Test de récupération des commandes après création...');
    try {
      const ordersAfterResponse = await axios.get(`${API_BASE_URL}/api/public/orders/my-orders`, { headers });
      console.log('✅ Récupération des commandes réussie');
      console.log('Nombre de commandes:', ordersAfterResponse.data.count || 0);
      if (ordersAfterResponse.data.orders && ordersAfterResponse.data.orders.length > 0) {
        console.log('Dernière commande:', {
          id: ordersAfterResponse.data.orders[0].id,
          status: ordersAfterResponse.data.orders[0].status,
          totalAmount: ordersAfterResponse.data.orders[0].totalAmount
        });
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

// Test avec un utilisateur existant
async function testWithExistingUser() {
  console.log('🔍 Test avec un utilisateur existant...\n');
  
  try {
    // Test de connexion avec un utilisateur qui existe probablement
    const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
      email: 'admin@yama.com',
      password: 'admin123'
    });

    if (loginResponse.data.token) {
      console.log('✅ Connexion réussie avec admin@yama.com');
      await testOrderCreation(loginResponse.data.token);
    } else {
      console.log('❌ Échec de la connexion avec admin@yama.com');
    }
  } catch (error) {
    console.log('❌ Erreur de connexion:', error.response?.data?.message || error.message);
  }
}

async function testOrderCreation(token) {
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };

  const orderRequest = {
    productId: 2,
    quantity: 1,
    totalAmount: 1199.99,
    shippingAddress: '123 Admin Street, Admin City',
    notes: 'Test commande admin'
  };

  try {
    const response = await axios.post(`${API_BASE_URL}/api/public/orders/create`, orderRequest, { headers });
    console.log('✅ Création de commande réussie');
    console.log('Order ID:', response.data.orderId);
  } catch (error) {
    console.log('❌ Erreur création commande:');
    console.log('Status:', error.response?.status);
    console.log('Message:', error.response?.data?.message || error.message);
  }
}

// Exécuter les tests
console.log('🚀 Démarrage des tests d\'authentification et de commande...\n');

// Test 1: Avec un utilisateur de test
testAuthAndOrder().then(() => {
  console.log('\n' + '='.repeat(50) + '\n');
  // Test 2: Avec un utilisateur existant
  return testWithExistingUser();
}).then(() => {
  console.log('\n✅ Tests terminés');
}).catch(error => {
  console.log('\n❌ Erreur lors des tests:', error.message);
});
