const axios = require('axios');

const API_BASE_URL = 'http://localhost:8082';

async function createOrder() {
  try {
    console.log('🔧 Création d\'une commande avec un produit existant...');
    
    // Se connecter avec l'utilisateur créé
    const username = 'user1756381507847';
    console.log('🔐 Connexion avec:', username);
    
    const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
      username: username,
      password: 'password123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Connexion réussie');
    console.log('Token:', token.substring(0, 50) + '...');
    
    // Créer une commande avec le produit ID 2 (MacBook Air M2)
    console.log('📦 Création d\'une commande avec le produit ID 2...');
    const orderResponse = await axios.post(`${API_BASE_URL}/api/public/orders/create`, {
      productId: 2,
      quantity: 1,
      totalAmount: 2499.99,
      shippingAddress: '123 Test Street, Test City, 12345',
      notes: 'Commande de test pour vérifier l\'application'
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Commande créée:', orderResponse.data);
    
    // Vérifier les commandes
    console.log('📋 Vérification des commandes...');
    const ordersResponse = await axios.get(`${API_BASE_URL}/api/public/orders/my-orders`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Commandes récupérées:');
    console.log('Nombre de commandes:', ordersResponse.data.orders?.length || 0);
    console.log('Données:', JSON.stringify(ordersResponse.data, null, 2));
    
    console.log('\n🎉 Commande créée avec succès !');
    console.log('Vous pouvez maintenant tester l\'application avec:');
    console.log('Username:', username);
    console.log('Password: password123');
    
  } catch (error) {
    console.error('❌ Erreur:', error.response?.data || error.message);
  }
}

createOrder();
