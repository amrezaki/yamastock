import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';

interface Product {
  id: number;
  name: string;
  description: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  imageUrl?: string;
  category: string;
  totalSold: number;
  totalRevenue: number;
  userId: number;
}

export default function StockManagement() {
  const { user } = useAuth();
  const navigation = useNavigation<any>();
  const [products, setProducts] = useState([] as Product[]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null as Product | null);
  const [newStock, setNewStock] = useState('');
  const [addProductModalVisible, setAddProductModalVisible] = useState(false);
  const [sellModalVisible, setSellModalVisible] = useState(false);
  const [sellQuantity, setSellQuantity] = useState('');
  const [quantities, setQuantities] = useState({} as { [key: number]: number });
  const [newProduct, setNewProduct] = useState({
    name: '',
    purchasePrice: '',
    sellingPrice: '',
    stock: '',
    category: ''
  });

  const fetchProducts = async () => {
    try {
      const token = await authService.getToken();
      
      if (!token) {
        console.log('Aucun token trouvé, utilisation des données locales');
        const storedProducts = await AsyncStorage.getItem(`stock_products_${user?.id}`);
        if (storedProducts) {
          setProducts(JSON.parse(storedProducts));
        } else {
          setProducts([]);
        }
        return;
      }

      const response = await fetch(`https://api.yama-sn.com/api/stock/products`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Produits récupérés depuis l\'API:', data);
        // L'API retourne {products: [...], count: X, status: "success"}
        // Mapper les données de l'API vers le format de l'application
        const mappedProducts = (data.products || []).map((product: any) => ({
          ...product,
          stock: product.stockQuantity || product.stock || 0, // Mapper stockQuantity vers stock
          totalSold: product.totalSold || 0,
          totalRevenue: product.totalRevenue || 0,
        }));
        console.log('Produits mappés:', mappedProducts);
        
        // Charger les modifications locales (ventes) pour appliquer les changements
        const localModifications = await AsyncStorage.getItem(`stock_modifications_${user?.id}`);
        let finalProducts = mappedProducts;
        
        if (localModifications) {
          const modifications = JSON.parse(localModifications);
          console.log('Modifications locales trouvées:', modifications);
          
          // Appliquer les modifications locales aux produits de l'API
          finalProducts = mappedProducts.map((product: Product) => {
            const modification = modifications[product.id];
            if (modification) {
              return {
                ...product,
                stock: modification.stock,
                totalSold: modification.totalSold,
                totalRevenue: modification.totalRevenue,
              };
            }
            return product;
          });
        }
        
        setProducts(finalProducts);
        
        // Initialiser les quantités pour les nouveaux produits
        const newQuantities = { ...quantities };
        finalProducts.forEach((product: Product) => {
          if (!newQuantities[product.id]) {
            newQuantities[product.id] = 1; // Quantité par défaut
          }
        });
        setQuantities(newQuantities);
        saveQuantities(newQuantities);
      } else {
        console.log('Erreur API, utilisation des données locales');
        const storedProducts = await AsyncStorage.getItem(`stock_products_${user?.id}`);
        if (storedProducts) {
          const localProducts = JSON.parse(storedProducts);
          setProducts(localProducts);
          
          // Initialiser les quantités pour les produits locaux
          const newQuantities = { ...quantities };
          localProducts.forEach((product: Product) => {
            if (!newQuantities[product.id]) {
              newQuantities[product.id] = 1; // Quantité par défaut
            }
          });
          setQuantities(newQuantities);
          saveQuantities(newQuantities);
        } else {
          setProducts([]);
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement des produits:', error);
      try {
        const storedProducts = await AsyncStorage.getItem(`stock_products_${user?.id}`);
        if (storedProducts) {
          const localProducts = JSON.parse(storedProducts);
          setProducts(localProducts);
          
          // Initialiser les quantités pour les produits locaux
          const newQuantities = { ...quantities };
          localProducts.forEach((product: Product) => {
            if (!newQuantities[product.id]) {
              newQuantities[product.id] = 1; // Quantité par défaut
            }
          });
          setQuantities(newQuantities);
          saveQuantities(newQuantities);
        } else {
          setProducts([]);
        }
      } catch (storageError) {
        console.error('Erreur stockage local:', storageError);
        setProducts([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    loadQuantities();
  }, []);

  // Charger les quantités sauvegardées
  const loadQuantities = async () => {
    try {
      const currentUserId = user?.id || 1;
      const savedQuantities = await AsyncStorage.getItem(`quantities_${currentUserId}`);
      if (savedQuantities) {
        setQuantities(JSON.parse(savedQuantities));
      }
    } catch (error) {
      console.error('Erreur lors du chargement des quantités:', error);
    }
  };

  // Sauvegarder les quantités
  const saveQuantities = async (newQuantities: { [key: number]: number }) => {
    try {
      const currentUserId = user?.id || 1;
      await AsyncStorage.setItem(`quantities_${currentUserId}`, JSON.stringify(newQuantities));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des quantités:', error);
    }
  };

  // Sauvegarder les modifications de stock (ventes)
  const saveStockModifications = async (productId: number, newStock: number, newTotalSold: number, newTotalRevenue: number) => {
    try {
      const currentUserId = user?.id || 1;
      const existingModifications = await AsyncStorage.getItem(`stock_modifications_${currentUserId}`);
      let modifications = existingModifications ? JSON.parse(existingModifications) : {};
      
      modifications[productId] = {
        stock: newStock,
        totalSold: newTotalSold,
        totalRevenue: newTotalRevenue,
        lastModified: new Date().toISOString()
      };
      
      await AsyncStorage.setItem(`stock_modifications_${currentUserId}`, JSON.stringify(modifications));
      console.log('Modifications de stock sauvegardées:', modifications);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des modifications de stock:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  };

  const updateStock = async () => {
    if (!selectedProduct || !newStock) return;
    
    const stockValue = parseInt(newStock);
    if (isNaN(stockValue) || stockValue < 0) {
      Alert.alert('Erreur', 'Veuillez entrer un nombre valide');
      return;
    }

    try {
      const token = await authService.getToken();
      
      if (!token) {
        const currentUserId = user?.id || 1;
        const updatedProducts = products.map((product: Product) =>
          product.id === selectedProduct.id ? { ...product, stock: stockValue } : product
        );
        
        setProducts(updatedProducts);
        await AsyncStorage.setItem(`stock_products_${currentUserId}`, JSON.stringify(updatedProducts));
        
        // Sauvegarder les modifications de stock
        const updatedProduct = updatedProducts.find((p: Product) => p.id === selectedProduct.id);
        if (updatedProduct) {
          await saveStockModifications(
            selectedProduct.id,
            updatedProduct.stock,
            updatedProduct.totalSold,
            updatedProduct.totalRevenue
          );
        }
        
        Alert.alert('Succès', 'Stock mis à jour (stockage local)');
      } else {
        const response = await fetch(`https://api.yama-sn.com/api/stock/products/${selectedProduct.id}/stock`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ stockQuantity: stockValue }),
        });

        if (response.ok) {
          const updatedProduct = await response.json();
          const updatedProducts = products.map((product: Product) =>
            product.id === selectedProduct.id ? updatedProduct : product
          );
          setProducts(updatedProducts);
          
          // Sauvegarder les modifications de stock
          await saveStockModifications(
            selectedProduct.id,
            updatedProduct.stock,
            updatedProduct.totalSold,
            updatedProduct.totalRevenue
          );
          
          Alert.alert('Succès', 'Stock mis à jour avec succès !');
        } else {
          Alert.alert('Erreur', 'Impossible de mettre à jour le stock dans la base de données');
        }
      }
      
      setModalVisible(false);
      setSelectedProduct(null);
      setNewStock('');
    } catch (error) {
      console.error('Erreur lors de la mise à jour du stock:', error);
      Alert.alert('Erreur', 'Impossible de mettre à jour le stock');
    }
  };

  const addProduct = async () => {
    if (!newProduct.name || !newProduct.purchasePrice || !newProduct.sellingPrice || !newProduct.stock) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    const purchasePriceValue = parseFloat(newProduct.purchasePrice);
    const sellingPriceValue = parseFloat(newProduct.sellingPrice);
    const stockValue = parseInt(newProduct.stock);

    if (isNaN(purchasePriceValue) || isNaN(sellingPriceValue) || isNaN(stockValue)) {
      Alert.alert('Erreur', 'Veuillez entrer des valeurs numériques valides');
      return;
    }

    if (sellingPriceValue <= purchasePriceValue) {
      Alert.alert('Erreur', 'Le prix de vente doit être supérieur au prix d\'achat');
      return;
    }

    try {
      const token = await authService.getToken();
      
      if (!token) {
        Alert.alert('Erreur', 'Vous devez être connecté pour ajouter un produit');
        return;
      }
        const response = await fetch(`https://api.yama-sn.com/api/stock/products`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: newProduct.name,
            purchasePrice: purchasePriceValue,
            sellingPrice: sellingPriceValue,
            stockQuantity: stockValue,
            category: newProduct.category
          }),
        });

        if (response.ok) {
          const responseData = await response.json();
          console.log('Produit sauvegardé dans la base de données:', responseData);
          // L'API retourne {product: {...}, status: "success"}
          const apiProduct = responseData.product || responseData;
          // Mapper les données de l'API vers le format de l'application
          const savedProduct = {
            ...apiProduct,
            stock: apiProduct.stockQuantity || apiProduct.stock || 0,
            totalSold: apiProduct.totalSold || 0,
            totalRevenue: apiProduct.totalRevenue || 0,
          };
          console.log('Produit créé mappé:', savedProduct);
          
          // Forcer la synchronisation des images sur le serveur
          try {
            await fetch('https://api.yama-sn.com/api/sync-images', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' }
            });
            console.log('🔄 Synchronisation des images déclenchée');
          } catch (syncError) {
            console.log('⚠️ Erreur synchronisation images (non critique):', syncError);
          }
          
          // Ajouter le nouveau produit en haut de la liste
          setProducts([savedProduct, ...products]);
          
          // Initialiser la quantité pour le nouveau produit
          const newQuantities = { ...quantities, [savedProduct.id]: 1 };
          setQuantities(newQuantities);
          saveQuantities(newQuantities);
          
          Alert.alert('Succès', 'Produit ajouté avec succès !');
        } else {
          const errorData = await response.text();
          console.error('Erreur API:', errorData);
          Alert.alert('Erreur', 'Impossible d\'ajouter le produit dans la base de données');
        }
      
      setAddProductModalVisible(false);
      setNewProduct({name: '', purchasePrice: '', sellingPrice: '', stock: '', category: ''});
    } catch (error) {
      console.error('Erreur lors de l\'ajout du produit:', error);
      Alert.alert('Erreur', 'Impossible d\'ajouter le produit');
    }
  };

  const sellProduct = async (productId: number, quantity: number) => {
    try {
      console.log('🔍 [DEBUG] sellProduct appelé avec:', productId, quantity);
      console.log('🔍 [DEBUG] Produits avant vente:', products.length);
      
      // Vente locale uniquement - pas d'appel API
      const updatedProducts = products.map((product: Product) => {
        if (product.id === productId) {
          const newStock = Math.max(0, (product.stock || 0) - quantity);
          const newTotalSold = (product.totalSold || 0) + quantity;
          const newTotalRevenue = (product.totalRevenue || 0) + ((product.sellingPrice || 0) * quantity);
          
          console.log('🔍 [DEBUG] Produit trouvé:', product.name, 'Stock:', product.stock, '->', newStock);
          
          return { 
            ...product, 
            stock: newStock,
            totalSold: newTotalSold,
            totalRevenue: newTotalRevenue
          };
        }
        return product;
      });
      
      console.log('🔍 [DEBUG] Produits après vente:', updatedProducts.length);
      setProducts(updatedProducts);
      
      // Trouver le produit vendu pour sauvegarder ses nouvelles valeurs
      const soldProduct = updatedProducts.find((p: Product) => p.id === productId);
      if (soldProduct) {
        // Sauvegarder les modifications de stock
        await saveStockModifications(
          productId, 
          soldProduct.stock, 
          soldProduct.totalSold, 
          soldProduct.totalRevenue
        );
      }
      
      // Mettre à jour la quantité sauvegardée
      const newQuantities = { ...quantities, [productId]: quantity };
      setQuantities(newQuantities);
      saveQuantities(newQuantities);
      
      Alert.alert('Succès', `${quantity} unité(s) vendue(s) avec succès !`);
      
    } catch (error) {
      console.error('Erreur lors de la vente:', error);
      Alert.alert('Erreur', 'Impossible de vendre le produit');
    }
  };

  const handleSellFromModal = () => {
    if (!selectedProduct) return;
    
    console.log('🔍 [DEBUG] handleSellFromModal appelé avec quantité:', sellQuantity);
    
    if (!sellQuantity || sellQuantity.trim() === '') {
      Alert.alert('Erreur', 'Veuillez entrer une quantité');
      return;
    }
    
    const qty = parseInt(sellQuantity.trim());
    const currentStock = selectedProduct.stock || 0;
    
    console.log('🔍 [DEBUG] Quantité parsée:', qty, 'Stock actuel:', currentStock);
    
    if (isNaN(qty) || qty <= 0) {
      Alert.alert('Erreur', 'Veuillez entrer un nombre valide');
      return;
    }
    
    if (qty > currentStock) {
      Alert.alert('Erreur', `Stock insuffisant. Stock disponible: ${currentStock}`);
      return;
    }
    
    console.log('🔍 [DEBUG] Appel de sellProduct avec:', selectedProduct.id, qty);
    sellProduct(selectedProduct.id, qty);
    
    // Sauvegarder la quantité pour la prochaine fois
    const newQuantities = { ...quantities, [selectedProduct.id]: qty };
    setQuantities(newQuantities);
    saveQuantities(newQuantities);
    
    setSellModalVisible(false);
    setSellQuantity('');
    setSelectedProduct(null);
  };

  const deleteProduct = async (productId: number, productName: string) => {
    try {
      const token = await authService.getToken();
      
      if (!token) {
        Alert.alert('Erreur', 'Vous devez être connecté pour supprimer un produit');
        return;
      }

      const response = await fetch(`https://api.yama-sn.com/api/stock/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        // Supprimer le produit de la liste locale
        setProducts(products.filter((product: Product) => product.id !== productId));
        
        // Supprimer la quantité sauvegardée
        const newQuantities = { ...quantities };
        delete newQuantities[productId];
        setQuantities(newQuantities);
        saveQuantities(newQuantities);
        
        // Supprimer les modifications de stock
        const currentUserId = user?.id || 1;
        const existingModifications = await AsyncStorage.getItem(`stock_modifications_${currentUserId}`);
        if (existingModifications) {
          const modifications = JSON.parse(existingModifications);
          delete modifications[productId];
          await AsyncStorage.setItem(`stock_modifications_${currentUserId}`, JSON.stringify(modifications));
        }
        
        Alert.alert('Succès', 'Produit supprimé avec succès !');
      } else {
        const errorData = await response.text();
        console.error('Erreur API:', errorData);
        Alert.alert('Erreur', 'Impossible de supprimer le produit de la base de données');
      }
    } catch (error) {
      console.error('Erreur lors de la suppression du produit:', error);
      Alert.alert('Erreur', 'Impossible de supprimer le produit');
    }
  };

  const getStockStatus = (stock: number) => {
    if (stock === 0) return { color: '#ef4444', text: 'Rupture' };
    if (stock <= 5) return { color: '#f59e0b', text: 'Faible' };
    return { color: '#10b981', text: 'Disponible' };
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const stockStatus = getStockStatus(item.stock || 0);

    return (
      <View style={styles.productCard}>
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{item.name || 'Produit sans nom'}</Text>
          <Text style={styles.productCategory}>{item.category || 'Non catégorisé'}</Text>
          <Text style={styles.productSellingPrice}>
            Vente: {(item.sellingPrice || 0).toFixed(0)} FCFA
          </Text>
          <Text style={styles.productPurchasePrice}>
            Achat: {(item.purchasePrice || 0).toFixed(0)} FCFA
          </Text>
          <View style={styles.stockInfo}>
            <View style={[styles.stockIndicator, { backgroundColor: stockStatus.color }]} />
            <Text style={styles.stockText}>
              Stock: {item.stock || 0} - {stockStatus.text}
            </Text>
          </View>
          <Text style={styles.productSold}>
            Vendus: {item.totalSold || 0} | Revenus: {(item.totalRevenue || 0).toFixed(0)} FCFA
          </Text>
        </View>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => {
              setSelectedProduct(item);
              setNewStock(item.stock.toString());
              setModalVisible(true);
            }}
          >
            <MaterialIcons name="edit" size={20} color="#7c3aed" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.sellButton}
            onPress={() => {
              console.log('🔍 [DEBUG] Bouton vendre cliqué pour:', item.name, 'Stock:', item.stock);
              setSelectedProduct(item);
              setSellQuantity(quantities[item.id]?.toString() || '1');
              setSellModalVisible(true);
            }}
            disabled={(item.stock || 0) <= 0}
          >
            <MaterialIcons 
              name="shopping-cart" 
              size={20} 
              color={(item.stock || 0) === 0 ? "#ccc" : "#10b981"} 
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => {
              Alert.alert(
                'Confirmer la suppression',
                `Êtes-vous sûr de vouloir supprimer le produit "${item.name}" ?`,
                [
                  { text: 'Annuler', style: 'cancel' },
                  {
                    text: 'Supprimer',
                    style: 'destructive',
                    onPress: () => deleteProduct(item.id, item.name)
                  }
                ]
              );
            }}
          >
            <MaterialIcons name="delete" size={20} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.simpleHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#7c3aed" />
        </TouchableOpacity>
        <Text style={styles.simpleTitle}>Gestion de Stock</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity 
            onPress={() => navigation.navigate('StockReport')} 
            style={styles.reportButton}
          >
            <Ionicons name="bar-chart" size={24} color="#7c3aed" />
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => setAddProductModalVisible(true)} 
            style={styles.addButton}
          >
            <Ionicons name="add" size={24} color="#7c3aed" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.userInfoContainer}>
        <Text style={styles.userInfoText}>
          👤 Vos produits personnels ({products.length} article{products.length > 1 ? 's' : ''})
        </Text>
        <Text style={styles.privacyMessage}>
          🔒 Vous êtes unique et seul à voir ce que vous ajoutez ici
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher un produit..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Message si aucun stock */}
      {products.length === 0 && (
        <View style={styles.emptyStockContainer}>
          <Text style={styles.emptyStockIcon}>📦</Text>
          <Text style={styles.emptyStockTitle}>Aucun article enregistré</Text>
          <Text style={styles.emptyStockMessage}>
            Vous n'avez pas encore d'articles enregistrés. Commencez à gérer votre stock en appuyant sur le bouton + en haut à droite.
          </Text>
        </View>
      )}

      <FlatList
        data={products.filter((product: Product) =>
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.category.toLowerCase().includes(searchQuery.toLowerCase())
        )}
        renderItem={renderProduct}
        keyExtractor={(item: Product) => item.id?.toString() || Math.random().toString()}
        style={styles.productList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Modal pour modifier le stock */}
      {modalVisible && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Modifier le stock</Text>
            {selectedProduct && (
              <View style={styles.modalProductInfo}>
                <Text style={styles.modalProductName}>{selectedProduct.name}</Text>
                <Text style={styles.modalProductCategory}>{selectedProduct.category}</Text>
              </View>
            )}
            <TextInput
              style={styles.stockInput}
              placeholder="Nouveau stock"
              value={newStock}
              onChangeText={setNewStock}
              keyboardType="numeric"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setModalVisible(false);
                  setSelectedProduct(null);
                  setNewStock('');
                }}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={updateStock}
              >
                <Text style={styles.saveButtonText}>Sauvegarder</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Modal pour ajouter un produit */}
      {addProductModalVisible && (
        <View style={styles.modalOverlay}>
          <ScrollView 
            style={styles.modalScrollView}
            contentContainerStyle={styles.modalScrollContent}
            showsVerticalScrollIndicator={true}
          >
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Ajouter un produit</Text>
              
              <View style={styles.privateProductInfo}>
                <Text style={styles.privateProductText}>
                  🔒 Ce produit sera visible uniquement par vous
                </Text>
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nom du produit *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Ventilateur Mural ROCH"
                  value={newProduct.name}
                  onChangeText={(text: string) => setNewProduct({...newProduct, name: text})}
                />
              </View>
              
 
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Prix d'achat (FCFA) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: 35000"
                  value={newProduct.purchasePrice}
                  onChangeText={(text: string) => setNewProduct({...newProduct, purchasePrice: text})}
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Prix de vente (FCFA) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: 45000"
                  value={newProduct.sellingPrice}
                  onChangeText={(text: string) => setNewProduct({...newProduct, sellingPrice: text})}
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Quantité initiale *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: 15"
                  value={newProduct.stock}
                  onChangeText={(text: string) => setNewProduct({...newProduct, stock: text})}
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Catégorie</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Électroménager (optionnel)"
                  value={newProduct.category}
                  onChangeText={(text: string) => setNewProduct({...newProduct, category: text})}
                />
              </View>
              
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setAddProductModalVisible(false);
                    setNewProduct({name: '', purchasePrice: '', sellingPrice: '', stock: '', category: ''});
                  }}
                >
                  <Text style={styles.cancelButtonText}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={addProduct}
                >
                  <Text style={styles.saveButtonText}>Ajouter</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      )}

      {/* Modal pour vendre un produit */}
      {sellModalVisible && selectedProduct && (
        <View style={styles.sellModalOverlay}>
          <View style={styles.sellModalContent}>
            <View style={styles.sellModalHeader}>
              <View style={styles.sellIconContainer}>
                <MaterialIcons name="shopping-cart" size={24} color="#10b981" />
              </View>
              <Text style={styles.sellModalTitle}>Vendre un produit</Text>
            </View>
            
            <View style={styles.sellProductInfo}>
              <Text style={styles.sellProductName}>{selectedProduct.name}</Text>
              <View style={styles.sellProductDetails}>
                <View style={styles.sellDetailRow}>
                  <Text style={styles.sellDetailLabel}>Stock disponible:</Text>
                  <Text style={styles.sellDetailValue}>{selectedProduct.stock || 0} unités</Text>
                </View>
                <View style={styles.sellDetailRow}>
                  <Text style={styles.sellDetailLabel}>Prix de vente:</Text>
                  <Text style={styles.sellDetailValue}>{(selectedProduct.sellingPrice || 0).toFixed(0)} FCFA</Text>
                </View>
              </View>
            </View>
            
            <View style={styles.sellQuantityContainer}>
              <Text style={styles.sellQuantityLabel}>Quantité à vendre</Text>
              <TextInput
                style={styles.sellQuantityInput}
                placeholder="Entrez la quantité"
                value={sellQuantity}
                onChangeText={setSellQuantity}
                keyboardType="numeric"
                autoFocus={true}
              />
            </View>
            
            <View style={styles.sellModalButtons}>
              <TouchableOpacity
                style={[styles.sellModalButton, styles.sellCancelButton]}
                onPress={() => {
                  setSellModalVisible(false);
                  setSellQuantity('');
                  setSelectedProduct(null);
                }}
              >
                <Text style={styles.sellCancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.sellModalButton, styles.sellConfirmButton]}
                onPress={handleSellFromModal}
              >
                <MaterialIcons name="check" size={20} color="#fff" style={styles.sellButtonIcon} />
                <Text style={styles.sellConfirmButtonText}>Vendre</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  simpleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 8,
    marginRight: 15,
  },
  simpleTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    flex: 1,
    textAlign: 'center',
  },
  addButton: {
    padding: 8,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reportButton: {
    padding: 8,
    marginRight: 8,
  },
  userInfoContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userInfoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7c3aed',
    textAlign: 'center',
  },
  privacyMessage: {
    fontSize: 14,
    fontWeight: '400',
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 4,
    fontStyle: 'italic',
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 20,
    marginTop: 10,
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: '#1f2937',
  },
  productList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  productCategory: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  stockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  stockText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editButton: {
    padding: 8,
    marginRight: 8,
  },
  sellButton: {
    padding: 8,
  },
  deleteButton: {
    padding: 8,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    zIndex: 1000,
    paddingTop: 30,
    paddingBottom: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 420,
    height: '95%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalProductInfo: {
    marginBottom: 15,
    padding: 15,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  modalProductName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  modalProductCategory: {
    fontSize: 14,
    color: '#6b7280',
  },
  stockInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 6,
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
  },
  saveButton: {
    backgroundColor: '#7c3aed',
  },
  confirmButton: {
    backgroundColor: '#10b981',
  },
  cancelButtonText: {
    color: '#6b7280',
    fontWeight: '600',
  },
  saveButtonText: {
    color: '#fff',
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#fff',
    minHeight: 50,
  },
  textArea: {
    minHeight: 80,
    paddingTop: 12,
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 15,
    color: '#6b7280',
    marginBottom: 6,
    fontWeight: '600',
  },
  modalScrollView: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  modalScrollContent: {
    flexGrow: 1,
    paddingVertical: 15,
    paddingBottom: 20,
  },
  productSellingPrice: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
    marginBottom: 2,
  },
  productPurchasePrice: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 2,
  },
  productSold: {
    fontSize: 12,
    color: '#7c3aed',
    fontWeight: '500',
    marginTop: 4,
  },
  reportSection: {
    marginBottom: 20,
  },
  reportSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  reportCard: {
    backgroundColor: '#f9fafb',
    padding: 15,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reportLabel: {
    fontSize: 15,
    color: '#6b7280',
  },
  reportValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  productReportCard: {
    backgroundColor: '#f9fafb',
    padding: 15,
    borderRadius: 8,
    marginBottom: 8,
  },
  productReportName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 6,
  },
  productReportDetails: {
    gap: 4,
  },
  productReportText: {
    fontSize: 14,
    color: '#6b7280',
  },
  categoryReportCard: {
    backgroundColor: '#f9fafb',
    padding: 15,
    borderRadius: 8,
    marginBottom: 8,
  },
  categoryReportName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  categoryReportText: {
    fontSize: 14,
    color: '#6b7280',
  },
  modalStyle: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  privateProductInfo: {
    backgroundColor: '#f0f9ff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#0ea5e9',
  },
  privateProductText: {
    fontSize: 14,
    color: '#0369a1',
    fontWeight: '600',
    textAlign: 'center',
  },
  // Styles pour le modal de vente stylé
  sellModalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 100,
    zIndex: 1000,
  },
  sellModalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  sellModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  sellIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f0fdf4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sellModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    flex: 1,
  },
  sellProductInfo: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  sellProductName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  sellProductDetails: {
    gap: 8,
  },
  sellDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sellDetailLabel: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  sellDetailValue: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '600',
  },
  sellQuantityContainer: {
    marginBottom: 24,
  },
  sellQuantityLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  sellQuantityInput: {
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
  sellModalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  sellModalButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  sellCancelButton: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  sellConfirmButton: {
    backgroundColor: '#10b981',
    shadowColor: '#10b981',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  sellCancelButtonText: {
    color: '#6b7280',
    fontWeight: '600',
    fontSize: 16,
  },
  sellConfirmButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  sellButtonIcon: {
    marginRight: 8,
  },
  emptyStockContainer: {
    marginHorizontal: 16,
    marginVertical: 20,
    padding: 24,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyStockIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyStockTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStockMessage: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});
