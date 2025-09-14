// app/screens/CartScreen.tsx
import { useNavigation } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';
import { useCart } from '../context/CartContext';

export default function CartScreen() {
  const { cart, removeFromCart, updateQuantity, getCartTotal } = useCart();
  const router = useRouter();
  const navigation = useNavigation<any>();

  const handleIncreaseQuantity = (id: number) => {
    const item = cart.find((cartItem: any) => cartItem.id === id);
    if (item) {
      updateQuantity(id, item.quantity + 1);
    }
  };

  const handleDecreaseQuantity = (id: number) => {
    const item = cart.find((cartItem: any) => cartItem.id === id);
    if (item && item.quantity > 1) {
      updateQuantity(id, item.quantity - 1);
    } else if (item && item.quantity === 1) {
      Alert.alert(
        'Supprimer le produit',
        'Voulez-vous supprimer ce produit du panier ?',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Supprimer', onPress: () => removeFromCart(id), style: 'destructive' }
        ]
      );
    }
  };

  const handleRemoveItem = (id: number) => {
    Alert.alert(
      'Supprimer le produit',
      'Voulez-vous supprimer ce produit du panier ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', onPress: () => removeFromCart(id), style: 'destructive' }
      ]
    );
  };

  const renderCartItem = ({ item }: { item: any }) => (
    <View style={styles.itemCard}>
      <View style={styles.itemImageContainer}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
        ) : (
          <View style={styles.itemImagePlaceholder}>
            <Ionicons name="image-outline" size={24} color="#ccc" />
          </View>
        )}
      </View>
      
      <View style={styles.itemContent}>
        <Text style={styles.itemName} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={styles.itemPrice}>
          {(Number(item.price) || 0).toFixed(0)} FCFA
        </Text>
        
        <View style={styles.quantityContainer}>
          <TouchableOpacity 
            onPress={() => handleDecreaseQuantity(item.id)}
            style={styles.quantityButton}
          >
            <Ionicons name="remove" size={16} color="#333" />
          </TouchableOpacity>
          
          <Text style={styles.quantityText}>{Number(item.quantity) || 0}</Text>
          
          <TouchableOpacity 
            onPress={() => handleIncreaseQuantity(item.id)}
            style={styles.quantityButton}
          >
            <Ionicons name="add" size={16} color="#333" />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.itemActions}>
        <Text style={styles.itemTotal}>
          {((Number(item.price) || 0) * (Number(item.quantity) || 0)).toFixed(0)} FCFA
        </Text>
        <TouchableOpacity 
          onPress={() => handleRemoveItem(item.id)}
          style={styles.removeButton}
        >
          <Ionicons name="trash-outline" size={20} color="#ff6b6b" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={{ marginTop: 40 }}>
        <Header onPressPanier={() => {}} totalArticles={cart.length} />
      </View>
      <Text style={styles.title}>Mon Panier</Text>
      <FlatList
        data={cart}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={renderCartItem}
        ListEmptyComponent={
          <View style={styles.emptyCart}>
            <Ionicons name="cart-outline" size={64} color="#a1a1aa" />
            <Text style={styles.emptyCartText}>Votre panier est vide</Text>
            <TouchableOpacity 
              style={styles.continueShoppingButton}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.continueShoppingText}>Continuer les achats</Text>
            </TouchableOpacity>
          </View>
        }
        contentContainerStyle={cart.length === 0 ? { flex: 1 } : undefined}
      />
      {cart.length > 0 && (
        <>
          <View style={styles.subtotalRow}>
            <Text style={styles.subtotalLabel}>Sous-total</Text>
            <Text style={styles.subtotalValue}>{(Number(getCartTotal()) || 0).toFixed(0)} FCFA</Text>
          </View>
          <TouchableOpacity
            style={styles.orderButton}
            onPress={() => {
              console.log('Button pressed, navigating to checkout');
              navigation.navigate('CheckoutForm');
            }}
          >
            <Text style={styles.orderButtonText}>Valider la commande</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingTop: 0,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 24,
    textAlign: 'center',
    color: '#7c3aed',
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 8,
    overflow: 'hidden',
    marginRight: 12,
    backgroundColor: '#e0e0e0',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  itemImagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
  },
  itemContent: {
    flex: 1,
    marginRight: 10,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#222',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#7c3aed',
    marginBottom: 4,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  quantityButton: {
    padding: 4,
  },
  quantityText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 8,
  },
  itemActions: {
    alignItems: 'flex-end',
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#7c3aed',
    marginBottom: 8,
  },
  removeButton: {
    padding: 4,
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
  },
  emptyCartText: {
    color: '#a1a1aa',
    fontSize: 18,
    marginTop: 12,
  },
  continueShoppingButton: {
    backgroundColor: '#7c3aed',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    marginTop: 20,
  },
  continueShoppingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  orderButton: {
    backgroundColor: '#7c3aed',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: 24,
    marginHorizontal: 8,
    elevation: 2,
  },
  orderButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginHorizontal: 8,
    marginBottom: 8,
    elevation: 1,
  },
  subtotalLabel: {
    fontSize: 16,
    color: '#222',
    fontWeight: '500',
  },
  subtotalValue: {
    fontSize: 16,
    color: '#7c3aed',
    fontWeight: 'bold',
  },
});
