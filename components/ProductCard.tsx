// components/ProductCard.tsx
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getImageUrl } from '../config/api';
import { Product } from '../services/productService';

// Simple cart store implementation
const useCartStore = () => {
  const addToCart = (product: Product & { quantity: number }) => {
    console.log('Add to cart:', product);
  };
  
  const removeFromCart = (productId: number) => {
    console.log('Remove from cart:', productId);
  };
  
  const getQuantity = (productId: number) => {
    return 0; // For now, return 0
  };
  
  return { addToCart, removeFromCart, getQuantity };
};

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, removeFromCart, getQuantity } = useCartStore();
  const quantity = getQuantity(product.id);
  const [imageError, setImageError] = React.useState(false);

  const handleAddToCart = () => {
    addToCart({
      ...product,
      quantity: 1,
    });
  };

  const handleRemoveFromCart = () => {
    removeFromCart(product.id);
  };

  const handleImageError = () => {
    console.log('🖼️ [IMAGE] Error loading image for product:', product.name, 'URL:', product.imageUrl);
    setImageError(true);
  };

  return (
    <View style={styles.card}>
      {product.imageUrl && !imageError ? (
        <Image 
          source={{ uri: `${getImageUrl(product.imageUrl)}?v=${Math.floor(Date.now() / 30000)}` }} 
          style={styles.image}
          resizeMode="cover"
          onError={handleImageError}
        />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Text style={styles.placeholderText}>
            {product.name?.[0]?.toUpperCase() ?? '?'}
          </Text>
        </View>
      )}
      
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        
        <Text style={styles.description} numberOfLines={2}>
          {product.description}
        </Text>
        
        <Text style={styles.price}>
          {product.price.toFixed(0)} FCFA
        </Text>
        
        <Text style={styles.stock}>
          Stock: {product.stockQuantity}
        </Text>

        <View style={styles.controls}>
          {quantity > 0 && (
            <TouchableOpacity onPress={handleRemoveFromCart} style={styles.btn}>
              <Text style={styles.btnText}>−</Text>
            </TouchableOpacity>
          )}

          {quantity > 0 && (
            <Text style={styles.qty}>{quantity}</Text>
          )}

          <TouchableOpacity 
            onPress={handleAddToCart} 
            style={[styles.btn, styles.addBtn]}
            disabled={product.stockQuantity === 0}
          >
            <Text style={styles.btnText}>
              {product.stockQuantity === 0 ? 'Out of Stock' : '+'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  image: {
    width: '100%',
    height: 150,
    backgroundColor: '#f0f0f0',
  },
  imagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
  },
  placeholderText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#999',
  },
  content: {
    padding: 15,
  },
  name: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 5,
    textAlign: 'center',
  },
  description: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
    lineHeight: 16,
  },
  price: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007AFF',
    textAlign: 'center',
    marginBottom: 5,
  },
  stock: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btn: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 40,
    alignItems: 'center',
  },
  addBtn: {
    backgroundColor: '#34C759',
  },
  btnText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  qty: {
    marginHorizontal: 15,
    fontSize: 16,
    fontWeight: '600',
    minWidth: 20,
    textAlign: 'center',
  },
});
