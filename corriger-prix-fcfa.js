// Script pour corriger les prix des produits de Euros vers FCFA
const axios = require('axios');

const API_BASE_URL = 'http://localhost:8082';

async function corrigerPrixFCFA() {
    try {
        console.log('🔧 Correction des prix de Euros vers FCFA...');
        
        // 1. Récupérer tous les produits
        console.log('1. Récupération des produits...');
        const response = await axios.get(`${API_BASE_URL}/api/public/products`);
        
        if (response.data.status === 'success') {
            const products = response.data.products;
            console.log(`✅ ${products.length} produits trouvés`);
            
            // 2. Mettre à jour chaque produit
            for (const product of products) {
                console.log(`\n📦 Produit: ${product.name}`);
                console.log(`   Prix actuel: ${product.price} €`);
                
                // Convertir le prix (multiplier par 655 pour Euros vers FCFA)
                const nouveauPrix = Math.round(product.price * 655);
                console.log(`   Nouveau prix: ${nouveauPrix} FCFA`);
                
                // Mettre à jour le produit
                const updateData = {
                    name: product.name,
                    description: product.description,
                    price: nouveauPrix,
                    stockQuantity: product.stockQuantity,
                    category: product.category,
                    imageUrl: product.imageUrl,
                    active: product.active
                };
                
                const updateResponse = await axios.put(`${API_BASE_URL}/api/public/products/${product.id}`, updateData);
                
                if (updateResponse.data.success) {
                    console.log(`   ✅ Prix mis à jour avec succès`);
                } else {
                    console.log(`   ❌ Erreur lors de la mise à jour`);
                }
            }
            
            console.log('\n🎉 Correction des prix terminée !');
            console.log('💡 Actualisez la page d\'administration pour voir les changements.');
            
        } else {
            console.log('❌ Erreur lors de la récupération des produits');
        }
        
    } catch (error) {
        console.error('❌ Erreur:', error.response?.data || error.message);
    }
}

// Exécuter le script
corrigerPrixFCFA();

