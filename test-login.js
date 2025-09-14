const axios = require('axios');

const API_BASE_URL = 'http://localhost:8082';

async function testLogin() {
  try {
    console.log('🔍 Test de connexion avec testuser...');
    
    // Se connecter avec l'utilisateur existant
    const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
      username: 'testuser',
      password: 'test123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Connexion réussie');
    console.log('Token:', token.substring(0, 50) + '...');
    
    // Récupérer les commandes
    console.log('📝 Récupération des commandes...');
    const ordersResponse = await axios.get(`${API_BASE_URL}/api/public/orders/my-orders`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Commandes récupérées:');
    console.log('Nombre de commandes:', ordersResponse.data.orders?.length || 0);
    console.log('Données:', JSON.stringify(ordersResponse.data, null, 2));
    
    // Si pas de commandes, en créer une
    if (!ordersResponse.data.orders || ordersResponse.data.orders.length === 0) {
      console.log('📝 Création d\'une commande de test...');
      const orderResponse = await axios.post(`${API_BASE_URL}/api/public/orders/create`, {
        productId: 1,
        quantity: 2,
        totalAmount: 5000,
        shippingAddress: '123 Test Street, Test City, 12345',
        notes: 'Commande de test pour vérifier l\'application'
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('✅ Commande créée:', orderResponse.data);
      
      // Vérifier à nouveau les commandes
      const newOrdersResponse = await axios.get(`${API_BASE_URL}/api/public/orders/my-orders`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('✅ Nouvelles commandes:', newOrdersResponse.data);
    }
    
  } catch (error) {
    console.error('❌ Erreur:', error.response?.data || error.message);
  }
}

testLogin();
