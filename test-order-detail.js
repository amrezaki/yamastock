const axios = require('axios');

const API_BASE_URL = 'http://localhost:8082';

async function testOrderDetail() {
  try {
    console.log('🔍 Test de récupération des détails de commande...');
    
    // 1. Se connecter
    console.log('1. Connexion...');
    const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
      username: 'user1756381507847',
      password: 'password123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Connexion réussie');
    console.log('Token:', token.substring(0, 50) + '...');
    
    // 2. Récupérer les commandes de l'utilisateur
    console.log('2. Récupération des commandes...');
    const ordersResponse = await axios.get(`${API_BASE_URL}/api/public/orders/my-orders`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Commandes récupérées:');
    console.log('Nombre de commandes:', ordersResponse.data.orders?.length || 0);
    
    if (ordersResponse.data.orders && ordersResponse.data.orders.length > 0) {
      const firstOrder = ordersResponse.data.orders[0];
      console.log('Première commande:', firstOrder);
      
      // 3. Récupérer les détails de la première commande
      console.log('3. Récupération des détails de la commande', firstOrder.id);
      const orderDetailResponse = await axios.get(`${API_BASE_URL}/api/public/orders/${firstOrder.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('✅ Détails de la commande:');
      console.log('Status:', orderDetailResponse.status);
      console.log('Data:', JSON.stringify(orderDetailResponse.data, null, 2));
      
    } else {
      console.log('⚠️ Aucune commande trouvée');
    }
    
  } catch (error) {
    console.error('❌ Erreur:', error.response?.data || error.message);
    console.error('Status:', error.response?.status);
  }
}

testOrderDetail();
