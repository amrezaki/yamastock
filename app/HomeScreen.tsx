import { Ionicons } from '@expo/vector-icons';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Image, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { getImageUrl } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import productService from '../services/productService';
import { formatPrice } from '../utils/formatPrice';

type DrawerParamList = {
  Home: undefined;
  Cart: undefined;
  Orders: undefined;
  Favorites: undefined;
  Settings: undefined;
  CheckoutForm: undefined;
  'product/[id]': { 
    id: string;
    name?: string;
    price?: number;
    image?: string;
    description?: string;
    stockQuantity?: number;
    minQuantity?: number;
    category?: string;
  };
};

type NavigationProp = DrawerNavigationProp<DrawerParamList>;

export default function HomeScreen() {
  const [products, setProducts] = useState([] as any[]);
  const [allProducts, setAllProducts] = useState([] as any[]); // Tous les produits pour la recherche
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [quantities, setQuantities] = useState({} as { [key: number]: number });
  const [cartModalVisible, setCartModalVisible] = useState(false);
  const [imageErrors, setImageErrors] = useState({} as { [key: number]: boolean });
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const searchTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const navigation = useNavigation<NavigationProp>();
  const { addToCart, getCartItemCount, cart, removeFromCart, updateQuantity, getCartTotal } = useCart();
  const { user } = useAuth();


  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async (pageNum: number = 0, refresh: boolean = false) => {
    try {
      setLoading(true);
      const response = await productService.getPublicProducts(pageNum, 10);
      
      if (refresh) {
        // S'assurer qu'il n'y a pas de doublons dans les données
        const uniqueProducts = response.content.filter((product: any, index: number, self: any[]) => 
          index === self.findIndex((p: any) => p.id === product.id)
        );
        setProducts(uniqueProducts);
        setAllProducts(uniqueProducts); // Sauvegarder pour la recherche
        
        // Initialiser les quantités à 1 pour les nouveaux produits
        const newQuantities: { [key: number]: number } = {};
        uniqueProducts.forEach((product: any) => {
          newQuantities[product.id] = 1; // Toujours commencer à 1
        });
        setQuantities(newQuantities);
      } else {
        // Éviter les doublons en utilisant un Map
        setProducts((prev: any[]) => {
          const existingIds = new Set(prev.map(p => p.id));
          const newProducts = response.content.filter((product: any) => !existingIds.has(product.id));
          return [...prev, ...newProducts];
        });
        
        // Mettre à jour allProducts aussi
        setAllProducts((prev: any[]) => {
          const existingIds = new Set(prev.map(p => p.id));
          const newProducts = response.content.filter((product: any) => !existingIds.has(product.id));
          return [...prev, ...newProducts];
        });
        
        // Initialiser les quantités pour les nouveaux produits
        const newQuantities = { ...quantities };
        response.content.forEach((product: any) => {
          if (!newQuantities[product.id]) {
            newQuantities[product.id] = 1; // Toujours commencer à 1
          }
        });
        setQuantities(newQuantities);
      }
      
      setHasMore(response.number < response.totalPages - 1);
      setPage(response.number);
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Impossible de charger les produits');
    } finally {
      setLoading(false);
    }
  };

  const searchProducts = async (query: string) => {
    if (!query.trim()) {
      await loadProducts(0, true);
      return;
    }

    try {
      console.log('🔍 [SEARCH] Starting local search for:', query);
      setSearching(true);
      
      // Charger tous les produits si ce n'est pas déjà fait
      if (allProducts.length === 0) {
        await loadProducts(0, true);
      }
      
      // Recherche locale dans tous les produits chargés
      const filteredProducts = allProducts.filter((product: any) => {
        const searchTerm = query.toLowerCase();
        return (
          product.name?.toLowerCase().includes(searchTerm) ||
          product.description?.toLowerCase().includes(searchTerm) ||
          product.category?.toLowerCase().includes(searchTerm)
        );
      });
      
      console.log('🔍 [SEARCH] Found products:', filteredProducts.length);
      setProducts(filteredProducts);
      
      // Initialiser les quantités pour les produits trouvés
      const newQuantities: { [key: number]: number } = {};
      filteredProducts.forEach((product: any) => {
        newQuantities[product.id] = quantities[product.id] || 1; // Toujours commencer à 1
      });
      setQuantities(newQuantities);
      
      setHasMore(false); // Pas de pagination pour la recherche
    } catch (error: any) {
      console.error('🔍 [SEARCH] Error:', error);
      Alert.alert('Erreur', error.message || 'Erreur lors de la recherche');
    } finally {
      setSearching(false);
    }
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    
    // Clear any existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    if (text.trim()) {
      // Debounce search to avoid too many API calls
      searchTimeoutRef.current = setTimeout(() => {
        searchProducts(text);
      }, 500); // 500ms delay
    } else {
      loadProducts(0, true);
    }
  };

  const clearSearch = () => {
    // Clear any existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    setSearchQuery('');
    loadProducts(0, true);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (searchQuery.trim()) {
      await searchProducts(searchQuery);
    } else {
    await loadProducts(0, true);
    }
    setRefreshing(false);
  };

  const loadMore = () => {
    if (hasMore && !loading && !searchQuery.trim()) {
      loadProducts(page + 1, false);
    }
  };

  const increaseQuantity = (productId: number) => {
    const product = products.find((p: any) => p.id === productId);
    const maxQuantity = product?.stockQuantity || 99;
    
    setQuantities((prev: { [key: number]: number }) => ({
      ...prev,
      [productId]: Math.min((prev[productId] || 1) + 1, maxQuantity)
    }));
  };

  const decreaseQuantity = (productId: number) => {
    setQuantities((prev: { [key: number]: number }) => ({
      ...prev,
      [productId]: Math.max((prev[productId] || 1) - 1, 1) // Minimum 1
    }));
  };

  const handleAddToCart = (product: any) => {
    const quantity = quantities[product.id] || 1;
    const minQuantity = product.minQuantity || 1;
    
    if (quantity > product.stockQuantity) {
      Alert.alert('Erreur', 'Quantité demandée supérieure au stock disponible');
      return;
    }
    
    if (quantity < minQuantity) {
      Alert.alert(
        'Quantité insuffisante', 
        `La quantité minimale pour commander ce produit est de ${minQuantity} unité(s). Veuillez augmenter la quantité pour cet article.`,
        [{ text: 'OK', style: 'default' }]
      );
      return;
    }
    
    try {
      addToCart(product, quantity);
      Alert.alert('Succès', `${quantity}x ${product.name} ajouté au panier !`);
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Erreur lors de l\'ajout au panier');
    }
  };

  const handleProductPress = (product: any) => {
    navigation.navigate('product/[id]', {
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.imageUrl,
      description: product.description,
      stockQuantity: product.stockQuantity,
      minQuantity: product.minQuantity,
      category: product.category
    });
  };

  const handleCartIconPress = () => {
    if (cart.length > 0) {
      setCartModalVisible(true);
    } else {
      navigation.navigate('Cart');
    }
  };

  const handleViewCart = () => {
    setCartModalVisible(false);
    navigation.navigate('Cart');
  };

  const handleSettingsPress = () => {
    navigation.navigate('Settings');
  };

  const renderCartItem = ({ item, index }: { item: any; index: number }) => (
    <View style={styles.cartItem}>
      <View style={styles.cartItemImage}>
        {item.imageUrl ? (
          <Image source={{ uri: getImageUrl(item.imageUrl) }} style={styles.cartItemImageStyle} />
        ) : (
          <View style={styles.cartItemImagePlaceholder}>
            <Ionicons name="image-outline" size={20} color="#ccc" />
          </View>
        )}
      </View>
      <View style={styles.cartItemContent}>
        <Text style={styles.cartItemName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.cartItemPrice}>
          {formatPrice(item.price)}
        </Text>
        <View style={styles.cartItemQuantity}>
          <Text style={styles.cartItemQuantityText}>Qté: {item.quantity}</Text>
        </View>
      </View>
      <TouchableOpacity 
        onPress={() => removeFromCart(item.id)}
        style={styles.cartItemRemove}
      >
        <Ionicons name="close-circle" size={20} color="#ff6b6b" />
      </TouchableOpacity>
    </View>
  );

  const renderProduct = ({ item, index }: { item: any; index: number }) => {
    const quantity = quantities[item.id] || 1;
    const minQuantity = item.minQuantity || 1;
    const isOutOfStock = item.stockQuantity === 0;
    const isQuantityExceeded = quantity > item.stockQuantity;
    const imageError = imageErrors[item.id] || false;

    const handleImageError = () => {
      console.log('🖼️ [IMAGE] Error loading image for product:', item.name, 'URL:', item.imageUrl);
      setImageErrors((prev: any) => ({ ...prev, [item.id]: true }));
    };

    return (
      <View style={styles.productCard}>
        <TouchableOpacity 
          style={styles.imageContainer}
          onPress={() => handleProductPress(item)}
          activeOpacity={0.8}
        >
          {item.imageUrl && !imageError ? (
            <Image 
              source={{ uri: `${getImageUrl(item.imageUrl)}?v=${Math.floor(Date.now() / 30000)}` }} 
              style={styles.productImage}
              resizeMode="cover"
              onError={handleImageError}
            />
          ) : (
            <View style={styles.noImageContainer}>
              <Text style={styles.noImageText}>
                {item.name?.[0]?.toUpperCase() ?? '?'}
              </Text>
            </View>
          )}
        </TouchableOpacity>
        
        <View style={styles.productContent}>
          <TouchableOpacity 
            onPress={() => handleProductPress(item)}
            activeOpacity={0.8}
          >
            <Text style={styles.productName} numberOfLines={1} ellipsizeMode="tail">
              {item.name}
            </Text>
          </TouchableOpacity>
          
          <Text style={styles.productPrice}>
            {formatPrice(item.price)}
          </Text>
          
          {minQuantity > 1 && (
            <Text style={styles.minQuantityIndicator}>
              Min: {minQuantity}
            </Text>
          )}

          {!isOutOfStock && (
            <View style={styles.quantityControls}>
              <TouchableOpacity 
                onPress={() => decreaseQuantity(item.id)}
                style={[styles.quantityButton, quantity <= 1 && styles.disabledButton]}
                disabled={quantity <= 1}
                activeOpacity={0.7}
              >
                <Ionicons name="remove" size={14} color={quantity <= 1 ? "#9ca3af" : "#6b7280"} />
              </TouchableOpacity>
              
              <Text style={[styles.quantityText, isQuantityExceeded && styles.quantityExceeded]}>
                {quantity}
              </Text>
              
              <TouchableOpacity 
                onPress={() => increaseQuantity(item.id)}
                style={[styles.quantityButton, quantity >= item.stockQuantity && styles.disabledButton]}
                disabled={quantity >= item.stockQuantity}
                activeOpacity={0.7}
              >
                <Ionicons name="add" size={14} color={quantity >= item.stockQuantity ? "#9ca3af" : "#6b7280"} />
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity 
            onPress={() => handleAddToCart(item)} 
            style={[
              styles.addToCartButton, 
              (isOutOfStock || isQuantityExceeded) && styles.disabledButton
            ]}
            disabled={isOutOfStock || isQuantityExceeded}
          >
            <Text style={styles.addToCartText}>
              {isOutOfStock ? 'Rupture de stock' : 
               isQuantityExceeded ? 'Quantité invalide' : 
               `Ajouter ${quantity}x au panier`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading && products.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
            <Ionicons name="menu-outline" size={28} color="#7c3aed" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoText}>Y</Text>
            </View>
            <Text style={styles.headerTitle}>Yama</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={handleCartIconPress} style={styles.cartButton}>
              <Ionicons name="cart" size={28} color="#7c3aed" />
              {getCartItemCount() > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{getCartItemCount()}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSettingsPress} style={styles.profileButton}>
              {user ? (
                <View style={styles.userAvatar}>
                  <Text style={styles.userAvatarText}>
                    {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
                  </Text>
                </View>
              ) : (
                <Ionicons name="person-circle-outline" size={28} color="#7c3aed" />
              )}
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.loadingText}>Chargement des produits...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
          <Ionicons name="menu-outline" size={28} color="#7c3aed" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>Y</Text>
          </View>
          <Text style={styles.headerTitle}>Yama</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={handleCartIconPress} style={styles.cartButton}>
            <Ionicons name="cart" size={28} color="#7c3aed" />
            {getCartItemCount() > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{getCartItemCount()}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={handleSettingsPress} style={styles.profileButton}>
            {user ? (
              <View style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>
                  {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
                </Text>
              </View>
            ) : (
              <Ionicons name="person-circle-outline" size={28} color="#7c3aed" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Section de recherche */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un produit..."
            value={searchQuery}
            onChangeText={handleSearch}
            placeholderTextColor="#999"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
      </View>
      
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item: any) => `product-${item.id}`}
        numColumns={3}
        contentContainerStyle={styles.productList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={true}
        showsHorizontalScrollIndicator={false}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={8}
        ListFooterComponent={
          (loading || searching) && products.length > 0 ? (
            <Text style={styles.loadingMore}>
              {searching ? 'Recherche en cours...' : 'Chargement de plus de produits...'}
            </Text>
          ) : null
        }
        ListEmptyComponent={
          !loading && !searching ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={60} color="#ccc" />
              <Text style={styles.emptyText}>
                {searchQuery.trim() ? 'Aucun produit trouvé pour cette recherche' : 'Aucun produit disponible'}
              </Text>
            </View>
          ) : null
        }
      />

      {/* Bouton statique pour commander directement */}
      {cart.length > 0 && (
        <View style={styles.staticOrderButtonContainer}>
          <TouchableOpacity 
            style={styles.staticOrderButton}
            onPress={() => navigation.navigate('Cart')}
            activeOpacity={0.8}
          >
            <View style={styles.staticOrderButtonContent}>
              <Ionicons name="cart-outline" size={24} color="white" />
              <View style={styles.staticOrderButtonTextContainer}>
                <Text style={styles.staticOrderButtonText}>Commander maintenant</Text>
                <Text style={styles.staticOrderButtonTotal}>
                  {formatPrice(Number(getCartTotal()) || 0)}
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color="white" />
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* Modal du panier */}
      {cartModalVisible && (
        <View style={styles.modalOverlay}>
          <TouchableOpacity 
            style={styles.modalBackdrop}
            onPress={() => setCartModalVisible(false)}
            activeOpacity={1}
          />
          <View style={styles.cartModal}>
            <View style={styles.cartModalHeader}>
              <Text style={styles.cartModalTitle}>Mon Panier</Text>
              <TouchableOpacity 
                onPress={() => setCartModalVisible(false)}
                style={styles.cartModalClose}
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={cart}
              renderItem={renderCartItem}
              keyExtractor={(item: any) => `cart-${item.id}`}
              style={styles.cartModalList}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <Text style={styles.cartEmptyText}>Votre panier est vide</Text>
              }
            />
            
            {cart.length > 0 && (
              <View style={styles.cartModalFooter}>
                <View style={styles.cartTotalRow}>
                  <Text style={styles.cartTotalLabel}>Total:</Text>
                  <Text style={styles.cartTotalValue}>
                    {formatPrice(Number(getCartTotal()) || 0)}
                  </Text>
                </View>
                <TouchableOpacity 
                  onPress={handleViewCart}
                  style={styles.viewCartButton}
                >
                  <Text style={styles.viewCartButtonText}>Voir le panier</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 18,
    height: 80,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginTop: 40,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  menuButton: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    minWidth: 50,
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: 24,
  },
  logoCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7c3aed',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  logoText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#7c3aed',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 120,
  },
  cartButton: {
    padding: 14,
    position: 'relative',
    marginRight: 18,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    minWidth: 50,
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileButton: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    minWidth: 50,
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    paddingHorizontal: 8,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    padding: 5,
  },
  productList: {
    paddingHorizontal: 12,
    paddingBottom: 100,
    paddingTop: 8,
  },
  loadingText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 100,
  },
  loadingMore: {
    fontSize: 16,
    textAlign: 'center',
    marginVertical: 20,
    opacity: 0.7,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
    opacity: 0.7,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  productCard: {
    flex: 1,
    margin: 4,
    backgroundColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    minHeight: 280, // Hauteur ajustée pour 3 colonnes
  },
  imageContainer: {
    width: '100%',
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e0e0e0', // Fallback background
  },
  productImage: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  noImageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  noImageText: {
    color: '#888',
    fontSize: 14,
    marginTop: 10,
  },
  productContent: {
    padding: 8,
    flex: 1,
  },
  productName: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#333',
    lineHeight: 16,
  },

  productPrice: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#7c3aed', // Violet pour le prix
    marginBottom: 2,
    textAlign: 'center',
    lineHeight: 14,
    letterSpacing: 0.2,
  },
  minQuantityIndicator: {
    fontSize: 9,
    color: '#f59e0b',
    textAlign: 'center',
    marginBottom: 4,
    fontWeight: '600',
  },

  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 6,
  },
  quantityButton: {
    paddingVertical: 3,
    paddingHorizontal: 2,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    minWidth: 20,
    minHeight: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    minWidth: 16,
    textAlign: 'center',
    marginHorizontal: 1,
  },
  quantityExceeded: {
    color: '#ff6b6b', // Red color for exceeded quantity
  },
  addToCartButton: {
    backgroundColor: '#f59e0b', // Orange vif et attractif
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  addToCartText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#f3f4f6',
    opacity: 0.5,
  },
  cartBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#ef4444',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  cartModal: {
    backgroundColor: '#fff',
    borderRadius: 15,
    width: '90%',
    maxHeight: '80%',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  cartModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  cartModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  cartModalClose: {
    padding: 5,
  },
  cartModalList: {
    flexGrow: 0, // Prevent FlatList from growing and taking up space
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  cartItemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    overflow: 'hidden',
    marginRight: 15,
    backgroundColor: '#e0e0e0',
  },
  cartItemImageStyle: {
    width: '100%',
    height: '100%',
  },
  cartItemImagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartItemContent: {
    flex: 1,
  },
  cartItemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  cartItemPrice: {
    fontSize: 14,
    color: '#7c3aed',
    fontWeight: 'bold',
  },
  cartItemQuantity: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  cartItemQuantityText: {
    fontSize: 14,
    color: '#555',
  },
  cartItemRemove: {
    padding: 5,
  },
  cartModalFooter: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  cartTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cartTotalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  cartTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#7c3aed',
  },
  viewCartButton: {
    backgroundColor: '#7c3aed',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewCartButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cartEmptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
    color: '#888',
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7c3aed',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  userAvatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  // Styles pour le bouton statique "Commander maintenant"
  staticOrderButtonContainer: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    zIndex: 9999,
    elevation: 9999,
  },
  staticOrderButton: {
    backgroundColor: '#7c3aed',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 15,
    borderWidth: 3,
    borderColor: '#ffffff',
  },
  staticOrderButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  staticOrderButtonTextContainer: {
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
  },
  staticOrderButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 2,
  },
  staticOrderButtonTotal: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
}); 