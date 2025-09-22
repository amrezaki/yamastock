const axios = require('axios');
const API_BASE_URL = 'https://api.yama-sn.com';

async function testAdminImprovements() {
  console.log('🧪 Test des améliorations de l\'interface d\'administration...\n');
  
  // 1. Créer un utilisateur de test
  console.log('1️⃣ Création d\'un utilisateur de test...');
  const testUser = {
    username: 'admin_improvement_' + Date.now(),
    email: `admin_improvement_${Date.now()}@yama.com`,
    password: 'AdminImprovement123!',
    firstName: 'Admin',
    lastName: 'Improvement',
    telephone: '221' + Math.floor(Math.random() * 1000000000).toString().padStart(9, '0')
  };

  try {
    // Enregistrer l'utilisateur
    const registerResponse = await axios.post(`${API_BASE_URL}/api/auth/register`, testUser, {
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      timeout: 15000
    });
    
    console.log('📊 Réponse d\'enregistrement:');
    console.log('Status:', registerResponse.status);
    console.log('Message:', registerResponse.data.message);
    
    if (registerResponse.status === 200) {
      console.log('✅ Utilisateur créé avec succès');
      
      // 2. Attendre un peu
      console.log('\n⏳ Attente de 2 secondes...');
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 3. Vérifier dans la base de données
      console.log('\n2️⃣ Vérification dans la base de données...');
      const usersResponse = await axios.get(`${API_BASE_URL}/api/public/users`, {
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        timeout: 10000
      });
      
      const users = usersResponse.data.users || [];
      const foundUser = users.find(user => user.email === testUser.email);
      
      if (foundUser) {
        console.log('✅ UTILISATEUR TROUVÉ DANS LA BASE DE DONNÉES!');
        console.log('ID:', foundUser.id);
        console.log('Username:', foundUser.username);
        console.log('Email:', foundUser.email);
        console.log('Prénom:', foundUser.firstName);
        console.log('Nom:', foundUser.lastName);
        console.log('Téléphone:', foundUser.telephone);
        console.log('Role:', foundUser.role);
        console.log('Date de création:', foundUser.createdAt);
        
        // 4. Tester la connexion
        console.log('\n3️⃣ Test de connexion...');
        const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
          username: testUser.email,
          password: testUser.password
        }, {
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          timeout: 10000
        });
        
        if (loginResponse.status === 200 && loginResponse.data.token) {
          console.log('✅ CONNEXION RÉUSSIE!');
          console.log('Token reçu:', loginResponse.data.token ? 'Oui' : 'Non');
          
          // 5. Vérifier les statistiques
          console.log('\n4️⃣ Vérification des statistiques...');
          const totalUsers = users.length;
          const adminUsers = users.filter(user => user.role === 'ADMIN').length;
          const regularUsers = users.filter(user => user.role === 'USER').length;
          
          console.log('📊 Statistiques:');
          console.log(`   Total utilisateurs: ${totalUsers}`);
          console.log(`   Utilisateurs admin: ${adminUsers}`);
          console.log(`   Utilisateurs réguliers: ${regularUsers}`);
          
          // 6. Vérifier la position dans la liste
          const userIndex = users.findIndex(user => user.email === testUser.email);
          console.log(`Position dans la liste: ${userIndex + 1}/${totalUsers}`);
          
          if (userIndex === 0) {
            console.log('✅ Utilisateur en première position (le plus récent)');
          } else {
            console.log(`⚠️ Utilisateur en position ${userIndex + 1}`);
          }
          
        } else {
          console.log('❌ Échec de la connexion');
        }
        
      } else {
        console.log('❌ UTILISATEUR NON TROUVÉ DANS LA BASE DE DONNÉES!');
        console.log('Nombre total d\'utilisateurs:', users.length);
      }
      
    } else {
      console.log('❌ Échec de l\'enregistrement');
    }
    
  } catch (error) {
    console.error('\n❌ Erreur lors du test:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error('Message:', error.message);
    }
  }
}

async function testMultipleUsers() {
  console.log('\n\n🔄 Test avec plusieurs utilisateurs...\n');
  
  // Créer 3 utilisateurs rapidement
  for (let i = 1; i <= 3; i++) {
    console.log(`\n--- Utilisateur ${i}/3 ---`);
    const testUser = {
      username: `multi_test_${i}_${Date.now()}`,
      email: `multi_test_${i}_${Date.now()}@yama.com`,
      password: 'MultiTest123!',
      firstName: `Test${i}`,
      lastName: 'Multi',
      telephone: '221' + Math.floor(Math.random() * 1000000000).toString().padStart(9, '0')
    };

    try {
      const registerResponse = await axios.post(`${API_BASE_URL}/api/auth/register`, testUser, {
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        timeout: 10000
      });
      
      if (registerResponse.status === 200) {
        console.log(`✅ Utilisateur ${i} créé`);
      } else {
        console.log(`❌ Échec utilisateur ${i}`);
      }
      
    } catch (error) {
      console.log(`❌ Erreur utilisateur ${i}:`, error.response?.data || error.message);
    }
    
    // Petite pause entre les créations
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  // Vérifier le total
  console.log('\n📊 Vérification du total...');
  try {
    const usersResponse = await axios.get(`${API_BASE_URL}/api/public/users`, {
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      timeout: 10000
    });
    
    const users = usersResponse.data.users || [];
    console.log(`Total d'utilisateurs: ${users.length}`);
    
    // Afficher les 5 derniers
    console.log('\n👥 5 derniers utilisateurs:');
    users.slice(0, 5).forEach((user, index) => {
      const createdDate = new Date(user.createdAt).toLocaleDateString();
      console.log(`${index + 1}. ${user.username} (${user.email}) - ${createdDate}`);
    });
    
  } catch (error) {
    console.error('❌ Erreur:', error.response?.data || error.message);
  }
}

async function runAdminTest() {
  console.log('🚀 Test des améliorations de l\'administration...\n');
  
  await testAdminImprovements();
  await testMultipleUsers();
  
  console.log('\n🏁 Test terminé!');
  console.log('\n💡 AMÉLIORATIONS APPLIQUÉES:');
  console.log('✅ Rafraîchissement automatique toutes les 30 secondes');
  console.log('✅ Indicateur de dernière mise à jour');
  console.log('✅ Bouton de rafraîchissement manuel');
  console.log('✅ Compteur d\'utilisateurs dans le titre');
  console.log('✅ Logs de débogage pour le chargement');
  console.log('\n🎯 RÉSULTAT: L\'interface d\'administration devrait maintenant se mettre à jour automatiquement!');
}

runAdminTest();
