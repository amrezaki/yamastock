const axios = require('axios');

const API_BASE_URL = 'http://localhost:8082';

async function setupTestUser() {
  try {
    console.log('🔧 Configuration d\'un utilisateur de test...');
    
    // 1. Créer un utilisateur de test
    console.log('1. Création de l\'utilisateur testuser...');
    const registerResponse = await axios.post(`${API_BASE_URL}/api/auth/register`, {
      username: 'testuser',
      email: 'test@example.com',
      password: 'test123',
      firstName: 'Test',
      lastName: 'User',
      telephone: '+1234567890'
    });
    
    console.log('✅ Utilisateur créé:', registerResponse.data);
    
    // 2. Se connecter avec l'utilisateur créé
    console.log('2. Connexion avec testuser...');
    const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
      username: 'testuser',
      password: 'test123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Connexion réussie');
    console.log('Token:', token.substring(0, 50) + '...');
    
    // 3. Créer une commande de test
    console.log('3. Création d\'une commande de test...');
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
    
    // 4. Vérifier que la commande est bien créée
    console.log('4. Vérification des commandes...');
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
    console.log('Username: testuser');
    console.log('Password: test123');
    
  } catch (error) {
    console.error('❌ Erreur:', error.response?.data || error.message);
    
    // Si l'utilisateur existe déjà, essayer de se connecter
    if (error.message?.includes('already taken') || error.response?.data?.message?.includes('existe déjà') || error.response?.data?.message?.includes('already taken')) {
      console.log('🔄 L\'utilisateur existe déjà, tentative de connexion...');
      try {
        const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
          username: 'testuser',
          password: 'test123'
        });
        
        console.log('✅ Connexion réussie avec l\'utilisateur existant');
        console.log('Token:', loginResponse.data.token.substring(0, 50) + '...');
        
        // Vérifier les commandes existantes
        const ordersResponse = await axios.get(`${API_BASE_URL}/api/public/orders/my-orders`, {
          headers: {
            'Authorization': `Bearer ${loginResponse.data.token}`,
            'Content-Type': 'application/json'
          }
        });
        
        console.log('✅ Commandes existantes:');
        console.log('Nombre de commandes:', ordersResponse.data.orders?.length || 0);
        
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
              'Authorization': `Bearer ${loginResponse.data.token}`,
              'Content-Type': 'application/json'
            }
          });
          
          console.log('✅ Commande créée:', orderResponse.data);
        }
        
      } catch (loginError) {
        console.error('❌ Erreur de connexion:', loginError.response?.data || loginError.message);
      }
    }
  }
}

setupTestUser();
