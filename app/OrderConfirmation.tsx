import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatPrice';

export default function OrderConfirmation() {
  const navigation = useNavigation();
  const { cart, clearCart, getCartTotal } = useCart();
  const { user } = useAuth();
  const [orderNumber] = useState(() => `CMD-${Date.now().toString().slice(-6)}`);
  
  // Sauvegarder le total et les détails de la commande au moment de l'arrivée sur la page
  const [savedTotal] = useState(() => {
    const total = Number(getCartTotal()) || 0;
    console.log('🔍 [DEBUG] OrderConfirmation - Total sauvegardé:', total);
    return total;
  });
  const [savedCart] = useState(() => {
    const cartCopy = [...cart];
    console.log('🔍 [DEBUG] OrderConfirmation - Panier sauvegardé:', cartCopy.length, 'articles');
    return cartCopy;
  });

  // Vider le panier quand l'utilisateur arrive sur cette page
  useEffect(() => {
    // Attendre un peu avant de vider le panier pour que l'utilisateur puisse voir les détails
    const timer = setTimeout(() => {
      console.log('🔍 [DEBUG] OrderConfirmation - Vider le panier automatiquement après 5 secondes');
      clearCart();
    }, 5000); // Vider le panier après 5 secondes

    return () => clearTimeout(timer);
  }, [clearCart]);

  const handleGoHome = () => {
    console.log('🔍 [DEBUG] OrderConfirmation - Clic sur Retour à l\'accueil');
    clearCart(); // Vider le panier immédiatement
    console.log('🔍 [DEBUG] OrderConfirmation - Panier vidé, navigation vers la page d\'accueil');
    navigation.navigate('Home' as never); // Naviguer vers la page d'accueil
  };

  const handleViewOrders = () => {
    console.log('🔍 [DEBUG] OrderConfirmation - Clic sur Mes commandes');
    navigation.navigate('Orders' as never); // Naviguer vers la page des commandes
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="checkmark-circle" size={80} color="#10b981" />
          </View>
          <Text style={styles.title}>Commande confirmée !</Text>
          <Text style={styles.subtitle}>
            Votre commande a été prise en compte et va être traitée
          </Text>
          <View style={styles.orderNumberContainer}>
            <Text style={styles.orderNumberLabel}>Numéro de commande :</Text>
            <Text style={styles.orderNumber}>{orderNumber}</Text>
          </View>
        </View>

        <View style={styles.orderDetails}>
          <Text style={styles.sectionTitle}>Détails de votre commande</Text>
          
          {savedCart.map((item: any, index: number) => (
            <View key={`order-${item.id}`} style={styles.orderItem}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemDetails}>
                  Quantité: {Number(item.quantity) || 0} × {formatPrice(Number(item.price) || 0)}
                </Text>
              </View>
              <Text style={styles.itemTotal}>
                {formatPrice((Number(item.price) || 0) * (Number(item.quantity) || 0))}
              </Text>
            </View>
          ))}
          
          <View style={styles.totalSection}>
            <Text style={styles.totalLabel}>Total de la commande:</Text>
            <Text style={styles.totalAmount}>
              {(() => {
                console.log('🔍 [DEBUG] OrderConfirmation - Total affiché:', savedTotal);
                return formatPrice(savedTotal);
              })()}
            </Text>
          </View>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>Prochaines étapes</Text>
          <View style={styles.infoItem}>
            <Ionicons name="time-outline" size={20} color="#6b7280" />
            <Text style={styles.infoText}>
              Votre commande sera traitée immédiatement
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="mail-outline" size={20} color="#6b7280" />
            <Text style={styles.infoText}>
              Vous recevrez un email de confirmation
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="car-outline" size={20} color="#6b7280" />
            <Text style={styles.infoText}>
              Livraison rapide et instantané,un de nos agents vas vous contacter pour confirmer la livraison
            </Text>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.homeButton} onPress={handleGoHome}>
            <Ionicons name="home-outline" size={20} color="white" />
            <Text style={styles.homeButtonText}>Retour à l'accueil</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.ordersButton} onPress={handleViewOrders}>
            <Ionicons name="list-outline" size={20} color="#7c3aed" />
            <Text style={styles.ordersButtonText}>Mes commandes</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.thankYouSection}>
          <Text style={styles.thankYouText}>
            Merci de votre confiance ! 🎉
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  content: {
    padding: 20,
    minHeight: '100%',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  orderDetails: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  itemDetails: {
    fontSize: 14,
    color: '#6b7280',
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7c3aed',
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    marginTop: 16,
    borderTopWidth: 2,
    borderTopColor: '#e5e7eb',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#7c3aed',
  },
  infoSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 12,
    flex: 1,
    lineHeight: 20,
  },
  homeButton: {
    backgroundColor: '#7c3aed',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#7c3aed',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  homeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  thankYouSection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  thankYouText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#10b981',
    textAlign: 'center',
  },
  orderNumberContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#0ea5e9',
  },
  orderNumberLabel: {
    fontSize: 14,
    color: '#0369a1',
    textAlign: 'center',
    marginBottom: 4,
  },
  orderNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0369a1',
    textAlign: 'center',
  },
  buttonContainer: {
    gap: 12,
    marginBottom: 20,
  },
  ordersButton: {
    backgroundColor: '#f3f4f6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#7c3aed',
  },
  ordersButtonText: {
    color: '#7c3aed',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
