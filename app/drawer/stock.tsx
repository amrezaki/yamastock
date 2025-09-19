import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import stockService, { StockProduct } from '../../services/stockService';
import { formatPrice } from '../../utils/formatPrice';

// Using StockProduct type from stockService
type StockItem = StockProduct;

export default function StockScreen() {
  const { user, isAuthenticated } = useAuth() as any;
  const [stockItems, setStockItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editQuantity, setEditQuantity] = useState('');
  
  // États pour le formulaire d'ajout
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    category: '',
    stockQuantity: '',
    purchasePrice: '',
    sellingPrice: '',
  });

  // Charger les données du stock
  const loadStock = async () => {
    try {
      setLoading(true);
      
      console.log('🔍 [DEBUG] Chargement des produits de stock...');
      
      // Utiliser uniquement l'API - pas de fallback local
      const products = await stockService.getMyStockProducts();
      console.log('✅ [DEBUG] Produits récupérés depuis l\'API:', products);
      setStockItems(products);
      
    } catch (error: any) {
      console.error('❌ [DEBUG] Erreur lors du chargement du stock:', error);
      
      // Afficher un message d'erreur détaillé
      const errorMessage = error.message || 'Erreur inconnue';
      Alert.alert(
        'Erreur de connexion', 
        `Impossible de charger vos produits de stock.\n\nErreur: ${errorMessage}\n\nVérifiez votre connexion et réessayez.`
      );
      setStockItems([]);
    } finally {
      setLoading(false);
    }
  };

  // Mettre à jour la quantité d'un produit
  const updateStockQuantity = async (itemId: number, newQuantity: number) => {
    try {
      console.log('🔍 [DEBUG] Mise à jour du stock pour le produit:', itemId, 'nouvelle quantité:', newQuantity);
      
      const updatedProduct = await stockService.updateStockProduct(itemId, { 
        stockQuantity: newQuantity 
      });
      
      console.log('✅ [DEBUG] Produit mis à jour:', updatedProduct);
      
      // Mettre à jour la liste locale
      setStockItems((prevItems: StockItem[]) =>
        prevItems.map((item: StockItem) =>
          item.id === itemId ? { ...item, stockQuantity: newQuantity } : item
        )
      );
      
      Alert.alert('Succès', 'Stock mis à jour avec succès dans la base de données !');
      setEditModalVisible(false);
      setSelectedItem(null);
      setEditQuantity('');
    } catch (error) {
      console.error('❌ [DEBUG] Erreur lors de la mise à jour:', error);
      Alert.alert('Erreur', 'Impossible de mettre à jour le stock');
    }
  };

  // Ouvrir le modal d'édition
  const openEditModal = (item: StockItem) => {
    setSelectedItem(item);
    setEditQuantity(item.stockQuantity.toString());
    setEditModalVisible(true);
  };

  // Confirmer la mise à jour
  const confirmUpdate = () => {
    if (!selectedItem || !editQuantity) return;
    
    const newQuantity = parseInt(editQuantity);
    if (isNaN(newQuantity) || newQuantity < 0) {
      Alert.alert('Erreur', 'Veuillez entrer une quantité valide');
      return;
    }

    updateStockQuantity(selectedItem.id, newQuantity);
  };

  // Créer un nouveau produit
  const createNewProduct = async () => {
    try {
      // Validation des champs requis
      if (!newProduct.name.trim()) {
        Alert.alert('Erreur', 'Le nom du produit est requis');
        return;
      }
      
      if (!newProduct.stockQuantity || !newProduct.purchasePrice || !newProduct.sellingPrice) {
        Alert.alert('Erreur', 'Tous les champs numériques sont requis');
        return;
      }

      const productData = {
        name: newProduct.name.trim(),
        description: newProduct.description.trim(),
        category: newProduct.category.trim(),
        stockQuantity: parseInt(newProduct.stockQuantity),
        purchasePrice: parseFloat(newProduct.purchasePrice),
        sellingPrice: parseFloat(newProduct.sellingPrice),
        totalSold: 0,
        totalRevenue: 0,
        active: true,
      };

      console.log('🔍 [DEBUG] Création du produit:', productData);
      
      // Utiliser uniquement l'API - pas de fallback local
      const createdProduct = await stockService.createStockProduct(productData);
      console.log('✅ [DEBUG] Produit créé via API:', createdProduct);
      
      // Ajouter le produit à la liste locale
      setStockItems((prevItems: any) => [...prevItems, createdProduct]);
      
      setAddModalVisible(false);
      Alert.alert('Succès', 'Produit ajouté avec succès dans la base de données !');
      
    } catch (error: any) {
      console.error('❌ [DEBUG] Erreur lors de la création:', error);
      
      // Afficher un message d'erreur détaillé
      const errorMessage = error.message || 'Erreur inconnue';
      Alert.alert(
        'Erreur de création', 
        `Impossible de créer le produit.\n\nErreur: ${errorMessage}\n\nVérifiez votre connexion et réessayez.`
      );
    } finally {
      // Réinitialiser le formulaire
      setNewProduct({
        name: '',
        description: '',
        category: '',
        stockQuantity: '',
        purchasePrice: '',
        sellingPrice: '',
      });
    }
  };

  // Pull to refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await loadStock();
    setRefreshing(false);
  };

  useEffect(() => {
    loadStock();
  }, []);

  // Rendu d'un élément du stock
  const renderStockItem = ({ item }: { item: StockItem }) => (
    <View style={styles.stockItem}>
      <View style={styles.itemHeader}>
        <Text style={styles.itemName}>{item.name}</Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => openEditModal(item)}
        >
          <Ionicons name="pencil" size={20} color="#7c3aed" />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.itemDescription}>{item.description}</Text>
      
      <View style={styles.itemDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Prix de vente:</Text>
          <Text style={styles.detailValue}>{formatPrice(item.sellingPrice)}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Stock:</Text>
          <View style={styles.stockContainer}>
            <Text style={[
              styles.stockQuantity,
              item.stockQuantity === 0 && styles.stockEmpty,
              item.stockQuantity < 10 && item.stockQuantity > 0 && styles.stockLow
            ]}>
              {item.stockQuantity}
            </Text>
            {item.stockQuantity === 0 && (
              <Text style={styles.stockEmptyText}>Rupture</Text>
            )}
            {item.stockQuantity < 10 && item.stockQuantity > 0 && (
              <Text style={styles.stockLowText}>Faible</Text>
            )}
          </View>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Catégorie:</Text>
          <Text style={styles.detailValue}>{item.category || 'Non catégorisé'}</Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7c3aed" />
        <Text style={styles.loadingText}>Chargement du stock...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>Gérer mon Stock</Text>
            <Text style={styles.subtitle}>
              {stockItems.length} produit{stockItems.length > 1 ? 's' : ''} en stock
            </Text>
          </View>
          <View style={styles.headerButtons}>
            <TouchableOpacity
              style={styles.testButton}
              onPress={async () => {
                try {
                  console.log('🔍 [DEBUG] Test de connexion API...');
                  const products = await stockService.getMyStockProducts();
                  console.log('✅ [DEBUG] Test API réussi:', products);
                  Alert.alert('Succès', `API connectée ! ${products.length} produits trouvés.`);
                } catch (error: any) {
                  console.log('❌ [DEBUG] Test API échoué:', error);
                  const errorMessage = error.message || 'Erreur inconnue';
                  Alert.alert(
                    'Erreur API', 
                    `Impossible de se connecter à l'API.\n\nErreur: ${errorMessage}\n\nVérifiez votre connexion et votre authentification.`
                  );
                }
              }}
            >
              <Ionicons name="wifi" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setAddModalVisible(true)}
            >
              <Ionicons name="add" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <FlatList
        data={stockItems}
        renderItem={renderStockItem}
        keyExtractor={(item: StockItem) => `stock-${item.id}`}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyText}>Aucun produit en stock</Text>
          </View>
        }
      />

      {/* Modal d'édition */}
      {editModalVisible && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Modifier le stock</Text>
              <TouchableOpacity
                onPress={() => setEditModalVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {selectedItem && (
              <>
                <Text style={styles.modalProductName}>{selectedItem.name}</Text>
                <Text style={styles.modalProductPrice}>
                  {formatPrice(selectedItem.sellingPrice)}
                </Text>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Nouvelle quantité:</Text>
                  <TextInput
                    style={styles.quantityInput}
                    value={editQuantity}
                    onChangeText={setEditQuantity}
                    keyboardType="numeric"
                    placeholder="Entrez la nouvelle quantité"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => setEditModalVisible(false)}
                  >
                    <Text style={styles.cancelButtonText}>Annuler</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.saveButton}
                    onPress={confirmUpdate}
                  >
                    <Text style={styles.saveButtonText}>Sauvegarder</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      )}

      {/* Modal d'ajout de produit */}
      {addModalVisible && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ajouter un produit</Text>
              <TouchableOpacity
                onPress={() => setAddModalVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.formContainer}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Nom du produit *</Text>
                <TextInput
                  style={styles.textInput}
                  value={newProduct.name}
                  onChangeText={(text: string) => setNewProduct((prev: any) => ({ ...prev, name: text }))}
                  placeholder="Entrez le nom du produit"
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Description</Text>
                <TextInput
                  style={styles.textInput}
                  value={newProduct.description}
                  onChangeText={(text: string) => setNewProduct((prev: any) => ({ ...prev, description: text }))}
                  placeholder="Description du produit"
                  placeholderTextColor="#9ca3af"
                  multiline
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Catégorie</Text>
                <TextInput
                  style={styles.textInput}
                  value={newProduct.category}
                  onChangeText={(text: string) => setNewProduct((prev: any) => ({ ...prev, category: text }))}
                  placeholder="Catégorie du produit"
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Quantité en stock *</Text>
                <TextInput
                  style={styles.textInput}
                  value={newProduct.stockQuantity}
                  onChangeText={(text: string) => setNewProduct((prev: any) => ({ ...prev, stockQuantity: text }))}
                  placeholder="0"
                  placeholderTextColor="#9ca3af"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Prix d'achat (FCFA) *</Text>
                <TextInput
                  style={styles.textInput}
                  value={newProduct.purchasePrice}
                  onChangeText={(text: string) => setNewProduct((prev: any) => ({ ...prev, purchasePrice: text }))}
                  placeholder="0"
                  placeholderTextColor="#9ca3af"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Prix de vente (FCFA) *</Text>
                <TextInput
                  style={styles.textInput}
                  value={newProduct.sellingPrice}
                  onChangeText={(text: string) => setNewProduct((prev: any) => ({ ...prev, sellingPrice: text }))}
                  placeholder="0"
                  placeholderTextColor="#9ca3af"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setAddModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={createNewProduct}
              >
                <Text style={styles.saveButtonText}>Ajouter</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  testButton: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addButton: {
    backgroundColor: '#7c3aed',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  listContainer: {
    padding: 16,
  },
  stockItem: {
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
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    flex: 1,
  },
  editButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
  },
  itemDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  itemDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '600',
  },
  stockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stockQuantity: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10b981',
  },
  stockEmpty: {
    color: '#ef4444',
  },
  stockLow: {
    color: '#f59e0b',
  },
  stockEmptyText: {
    fontSize: 12,
    color: '#ef4444',
    fontWeight: '600',
  },
  stockLowText: {
    fontSize: 12,
    color: '#f59e0b',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  closeButton: {
    padding: 4,
  },
  modalProductName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  modalProductPrice: {
    fontSize: 16,
    color: '#7c3aed',
    fontWeight: '600',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  quantityInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9fafb',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  saveButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#7c3aed',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  formContainer: {
    maxHeight: 400,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9fafb',
    minHeight: 44,
  },
});

