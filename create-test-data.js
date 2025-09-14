const axios = require('axios');

const API_BASE_URL = 'http://localhost:8082';

async function createTestData() {
  try {
    console.log('🔍 [TEST] Création de données de test...');
    
    // 1. Créer un utilisateur de test
    console.log('📝 [TEST] 1. Création d\'un utilisateur de test...');
    const registerResponse = await axios.post(`${API_BASE_URL}/api/auth/register`, {
      username: 'testuser',
      email: 'test@example.com',
      password: 'test123',
      firstName: 'Test',
      lastName: 'User'
    });
    
    console.log('✅ [TEST] Utilisateur créé:', registerResponse.data);
    
    // 2. Se connecter avec l'utilisateur créé
    console.log('📝 [TEST] 2. Connexion...');
    const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
      username: 'testuser',
      password: 'test123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ [TEST] Token obtenu:', token.substring(0, 50) + '...');
    
    // 3. Créer une commande de test
    console.log('📝 [TEST] 3. Création d\'une commande de test...');
    const orderResponse = await axios.post(`${API_BASE_URL}/api/public/orders/create`, {
      productId: 1,
      quantity: 2,
      totalAmount: 5000,
      shippingAddress: '123 Test Street, Test City',
      notes: 'Commande de test'
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ [TEST] Commande créée:', orderResponse.data);
    
    // 4. Récupérer les commandes de l'utilisateur
    console.log('📝 [TEST] 4. Récupération des commandes...');
    const ordersResponse = await axios.get(`${API_BASE_URL}/api/public/orders/my-orders`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ [TEST] Commandes récupérées:');
    console.log('Status:', ordersResponse.status);
    console.log('Data:', JSON.stringify(ordersResponse.data, null, 2));
    
  } catch (error) {
    console.error('❌ [TEST] Erreur:', error.response?.data || error.message);
    console.error('Status:', error.response?.status);
  }
}

createTestData();
