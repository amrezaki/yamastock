import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { getImageUrl } from '../../config/api';
import { products } from '../../constants/products';
import { useCart } from '../../context/CartContext';

type RouteParams = { 
  id: string; 
  name?: string; 
  price?: string | number; 
  image?: string;
  description?: string;
  stockQuantity?: number;
  minQuantity?: number;
  category?: string;
};

export default function ProductDetail() {
  const route = useRoute<{ key: string; name: string; params: RouteParams }>();
  const navigation = useNavigation<any>();
  const { addToCart } = useCart();

  const { 
    id, 
    name: pName, 
    price: pPrice, 
    image: pImage,
    description: pDescription,
    stockQuantity: pStockQuantity,
    minQuantity: pMinQuantity,
    category: pCategory
  } = route.params ?? ({} as RouteParams);

  console.log('🔍 [ROUTE DEBUG] route.params:', route.params);
  console.log('🔍 [ROUTE DEBUG] pPrice:', pPrice, 'type:', typeof pPrice);

  const product = React.useMemo(() => {
    const fromList = products.find(p => String(p.id) === String(id));
    if (fromList) return fromList as { 
      id: string; 
      name: string; 
      price: string | number; 
      image?: string;
      description?: string;
      stockQuantity?: number;
      category?: string;
    };
    if (id && pName && pPrice !== undefined) {
      return { 
        id: String(id), 
        name: String(pName), 
        price: pPrice, 
        image: pImage,
        description: pDescription,
        stockQuantity: pStockQuantity,
        minQuantity: pMinQuantity,
        category: pCategory
      };
    }
    return undefined;
  }, [id, pName, pPrice, pImage, pDescription, pStockQuantity, pCategory]);

  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>Produit non trouvé</Text>
      </View>
    );
  }

  const normalizedPrice = (() => {
    console.log('🔍 [PRICE DEBUG] product.price:', product.price, 'type:', typeof product.price);
    
    // Si c'est déjà un nombre, le retourner
    if (typeof product.price === 'number') {
      console.log('🔍 [PRICE DEBUG] Using number price:', product.price);
      return product.price;
    }
    
    // Si c'est une chaîne, la parser
    if (typeof product.price === 'string') {
      // Supprimer "FCFA", espaces, et autres caractères non numériques sauf les points et virgules
      let cleanPrice = product.price.replace(/[^\d.,]/g, '');
      
      // Remplacer les virgules par des points pour le format français
      cleanPrice = cleanPrice.replace(',', '.');
      
      // Supprimer les points multiples (garder seulement le dernier comme séparateur décimal)
      const parts = cleanPrice.split('.');
      if (parts.length > 2) {
        cleanPrice = parts.slice(0, -1).join('') + '.' + parts[parts.length - 1];
      }
      
      const n = Number(cleanPrice);
      console.log('🔍 [PRICE DEBUG] Cleaned string:', cleanPrice, 'Parsed number:', n);
      
      if (Number.isFinite(n) && n > 0) {
        return n;
      }
    }
    
    // Si c'est un objet ou autre, essayer de le convertir
    const n = Number(product.price);
    console.log('🔍 [PRICE DEBUG] Direct conversion:', n);
    
    return Number.isFinite(n) && n > 0 ? n : 0;
  })();

  const handleOrderNow = () => {
    try {
      const finalQuantity = quantity || 1; // S'assurer que la quantité est au moins 1
      console.log('🔍 [CART DEBUG] Adding to cart:', {
        id: product.id,
        name: product.name,
        price: normalizedPrice,
        quantity: finalQuantity,
        minQuantity: product.minQuantity
      });
      
      addToCart({ 
        id: Number(product.id),
        name: product.name, 
        price: normalizedPrice,
        imageUrl: product.image,
        minQuantity: product.minQuantity,
        stockQuantity: product.stockQuantity,
        description: product.description,
        category: product.category
      } as any, finalQuantity);
      navigation.navigate('Cart');
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Erreur lors de l\'ajout au panier');
    }
  };

  const increaseQuantity = () => {
    if (product.stockQuantity && quantity < product.stockQuantity) {
      setQuantity(quantity + 1);
    }
  };

  const decreaseQuantity = () => {
    const minQuantity = product.minQuantity || 1;
    if (quantity > minQuantity) {
      setQuantity(quantity - 1);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 24 }}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} accessibilityLabel="Retour">
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Détails</Text>
        <View style={{ width: 32 }} />
      </View>

      <View style={styles.imageWrap}>
        {product.image ? (
          <Image source={{ uri: getImageUrl(product.image) }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]}>
            <Text style={styles.placeholderText}>{product.name?.[0]?.toUpperCase() ?? '?'}</Text>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.name}>{product.name}</Text>
        
        {product.category && (
          <View style={styles.categoryContainer}>
            <Text style={styles.categoryText}>{product.category}</Text>
          </View>
        )}
        
        <Text style={styles.price}>{typeof product.price === 'number' ? `${product.price.toFixed(0)} FCFA` : product.price}</Text>
        
        {product.stockQuantity !== undefined && (
          <View style={styles.stockContainer}>
            <Text style={[styles.stockText, product.stockQuantity > 0 ? styles.inStock : styles.outOfStock]}>
              {product.stockQuantity > 0 ? `En stock: ${product.stockQuantity} unités` : 'Rupture de stock'}
            </Text>
            {product.minQuantity && product.minQuantity > 1 && (
              <Text style={styles.minQuantityText}>
                Quantité minimale de commande: {product.minQuantity} unité(s)
              </Text>
            )}
          </View>
        )}

        {product.stockQuantity > 0 && (
          <View style={styles.quantityContainer}>
            <Text style={styles.quantityLabel}>Quantité:</Text>
            <View style={styles.quantityControls}>
              <TouchableOpacity 
                onPress={decreaseQuantity}
                style={[styles.quantityButton, quantity <= (product.minQuantity || 1) && styles.disabledButton]}
                disabled={quantity <= (product.minQuantity || 1)}
                activeOpacity={0.7}
              >
                <Ionicons name="remove" size={16} color={quantity <= (product.minQuantity || 1) ? "#9ca3af" : "#6b7280"} />
              </TouchableOpacity>
              
              <Text style={styles.quantityText}>
                {quantity}
              </Text>
              
              <TouchableOpacity 
                onPress={increaseQuantity}
                style={[styles.quantityButton, quantity >= product.stockQuantity && styles.disabledButton]}
                disabled={quantity >= product.stockQuantity}
                activeOpacity={0.7}
              >
                <Ionicons name="add" size={16} color={quantity >= product.stockQuantity ? "#9ca3af" : "#6b7280"} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        <TouchableOpacity 
          style={[styles.orderNowBtn, product.stockQuantity === 0 && styles.disabledBtn]} 
          onPress={handleOrderNow}
          disabled={product.stockQuantity === 0}
        >
          <Text style={styles.orderNowText}>
            {product.stockQuantity === 0 ? 'Indisponible' : `Commander ${quantity}x maintenant`}
          </Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.desc}>
          {product.description || `Découvrez ${product.name}. Un excellent choix pour votre quotidien.`}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  notFound: { fontSize: 16, color: '#111' },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 48,
    paddingBottom: 8,
    backgroundColor: '#fff',
  },
  backBtn: { padding: 8 },
  backText: { fontSize: 22, color: '#7c3aed' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#111', maxWidth: '70%', textAlign: 'center' },
  imageWrap: { height: 280, backgroundColor: '#fff' },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#e5e7eb' },
  placeholderText: { fontSize: 48, fontWeight: '800', color: '#9ca3af' },
  content: { padding: 16 },
  name: { fontSize: 22, fontWeight: '700', color: '#111', marginBottom: 8 },
  price: { fontSize: 18, fontWeight: '700', color: '#7c3aed', marginBottom: 16 },
  orderNowBtn: { backgroundColor: '#111827', borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginBottom: 20 },
  orderNowText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  disabledBtn: { backgroundColor: '#9ca3af', opacity: 0.6 },
  categoryContainer: { 
    backgroundColor: '#f3f4f6', 
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    borderRadius: 6, 
    alignSelf: 'flex-start',
    marginBottom: 8
  },
  categoryText: { fontSize: 12, color: '#6b7280', fontWeight: '600' },
  stockContainer: { marginBottom: 16 },
  stockText: { fontSize: 14, fontWeight: '600' },
  minQuantityText: { fontSize: 12, color: '#f59e0b', fontWeight: '600', marginTop: 4 },
  inStock: { color: '#059669' },
  outOfStock: { color: '#dc2626' },
  quantityContainer: { marginBottom: 16 },
  quantityLabel: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
  quantityControls: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    paddingVertical: 8
  },
  quantityButton: { 
    width: 40, 
    height: 40, 
    alignItems: 'center', 
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb'
  },
  disabledButton: { 
    backgroundColor: '#f3f4f6', 
    borderColor: '#d1d5db' 
  },
  quantityText: { 
    fontSize: 16, 
    fontWeight: '700', 
    color: '#111', 
    marginHorizontal: 20,
    minWidth: 30,
    textAlign: 'center'
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 6 },
  desc: { fontSize: 14, color: '#374151', lineHeight: 20 },
});
