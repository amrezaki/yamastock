const axios = require('axios');

const API_BASE_URL = 'http://localhost:8082';

async function createUser() {
  try {
    console.log('🔧 Création d\'un nouvel utilisateur...');
    
    // Créer un utilisateur avec un nom unique
    const username = 'user' + Date.now();
    console.log('📝 Création de l\'utilisateur:', username);
    
    const registerResponse = await axios.post(`${API_BASE_URL}/api/auth/register`, {
      username: username,
      email: `${username}@example.com`,
      password: 'password123',
      firstName: 'Test',
      lastName: 'User',
      telephone: '+1234567890'
    });
    
    console.log('✅ Utilisateur créé:', registerResponse.data);
    
    // Se connecter avec le nouvel utilisateur
    console.log('🔐 Connexion...');
    const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
      username: username,
      password: 'password123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Connexion réussie');
    console.log('Token:', token.substring(0, 50) + '...');
    
    // Créer une commande de test
    console.log('📦 Création d\'une commande de test...');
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
    
    console.log('\n🎉 Configuration terminée !');
    console.log('Vous pouvez maintenant vous connecter avec:');
    console.log('Username:', username);
    console.log('Password: password123');
    
  } catch (error) {
    console.error('❌ Erreur:', error.response?.data || error.message);
  }
}

createUser();
