const axios = require('axios');

async function quickTest() {
  try {
    console.log('🔍 Test rapide de l\'API...');
    
    // Test 1: Vérifier que le serveur fonctionne
    console.log('1. Test du serveur...');
    const serverTest = await axios.get('http://localhost:8082/api/auth/test');
    console.log('✅ Serveur OK:', serverTest.data);
    
    // Test 2: Essayer de se connecter avec des identifiants par défaut
    console.log('2. Test de connexion...');
    try {
      const loginTest = await axios.post('http://localhost:8082/api/auth/login', {
        username: 'admin',
        password: 'admin'
      });
      console.log('✅ Connexion réussie avec admin/admin');
      console.log('Token:', loginTest.data.token.substring(0, 50) + '...');
      
      // Test 3: Récupérer les commandes
      console.log('3. Test des commandes...');
      const ordersTest = await axios.get('http://localhost:8082/api/public/orders/my-orders', {
        headers: {
          'Authorization': `Bearer ${loginTest.data.token}`,
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Commandes récupérées:', ordersTest.data);
      
    } catch (loginError) {
      console.log('❌ Connexion échouée avec admin/admin');
      console.log('Erreur:', loginError.response?.data || loginError.message);
      
      // Test avec d'autres identifiants
      console.log('4. Test avec d\'autres identifiants...');
      const testUsers = [
        { username: 'user', password: 'password' },
        { username: 'test', password: 'test' },
        { username: 'demo', password: 'demo' }
      ];
      
      for (const user of testUsers) {
        try {
          const testLogin = await axios.post('http://localhost:8082/api/auth/login', user);
          console.log(`✅ Connexion réussie avec ${user.username}/${user.password}`);
          console.log('Token:', testLogin.data.token.substring(0, 50) + '...');
          break;
        } catch (error) {
          console.log(`❌ Échec avec ${user.username}/${user.password}`);
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Erreur générale:', error.message);
  }
}

quickTest();
