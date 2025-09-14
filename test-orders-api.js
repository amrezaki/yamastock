const axios = require('axios');

const API_BASE_URL = 'http://localhost:8082';

async function testOrdersAPI() {
  try {
    console.log('🔍 [TEST] Test de l\'API des commandes...');
    
    // 1. Se connecter pour obtenir un token
    console.log('📝 [TEST] 1. Connexion...');
    const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
      username: 'admin',
      password: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ [TEST] Token obtenu:', token.substring(0, 50) + '...');
    
    // 2. Récupérer les commandes de l'utilisateur
    console.log('📝 [TEST] 2. Récupération des commandes...');
    const ordersResponse = await axios.get(`${API_BASE_URL}/api/public/orders/my-orders`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ [TEST] Commandes récupérées:');
    console.log('Status:', ordersResponse.status);
    console.log('Data:', JSON.stringify(ordersResponse.data, null, 2));
    
    // 3. Si des commandes existent, tester la récupération d'une commande spécifique
    if (ordersResponse.data.success && ordersResponse.data.orders && ordersResponse.data.orders.length > 0) {
      const firstOrder = ordersResponse.data.orders[0];
      console.log('📝 [TEST] 3. Récupération des détails de la commande', firstOrder.id);
      
      const orderDetailResponse = await axios.get(`${API_BASE_URL}/api/public/orders/${firstOrder.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('✅ [TEST] Détails de la commande:');
      console.log('Status:', orderDetailResponse.status);
      console.log('Data:', JSON.stringify(orderDetailResponse.data, null, 2));
    } else {
      console.log('⚠️ [TEST] Aucune commande trouvée pour cet utilisateur');
    }
    
  } catch (error) {
    console.error('❌ [TEST] Erreur:', error.response?.data || error.message);
    console.error('Status:', error.response?.status);
  }
}

testOrdersAPI();
