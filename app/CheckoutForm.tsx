import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import orderService, { OrderRequest } from '../services/orderService';
import { formatPrice } from '../utils/formatPrice';

export default function CheckoutForm() {
  const router = useRouter();
  const { cart, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    address: '',
    phone: '',
  });

  const total = cart.reduce((sum: number, item: any) => {
    const price = Number(item.price) || 0;
    const quantity = Number(item.quantity) || 0;
    console.log('🔍 [CHECKOUT DEBUG] Item:', item.name, 'Price:', price, 'Quantity:', quantity, 'Subtotal:', price * quantity);
    return sum + (price * quantity);
  }, 0);

  console.log('🔍 [CHECKOUT DEBUG] Cart items:', cart);
  console.log('🔍 [CHECKOUT DEBUG] Total calculated:', total);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev: typeof formData) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const requiredFields = ['firstName', 'lastName', 'address', 'phone'];
    for (const field of requiredFields) {
      if (!formData[field as keyof typeof formData]) {
        Alert.alert('Erreur', `Le champ ${field} est requis`);
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    // Vérifier que l'utilisateur est connecté
    if (!isAuthenticated || !user) {
      Alert.alert(
        'Connexion requise',
        'Vous devez être connecté pour passer une commande.',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Se connecter', onPress: () => router.push('/LoginScreen') }
        ]
      );
      return;
    }

    // Vérifier que le panier n'est pas vide
    if (cart.length === 0) {
      Alert.alert('Erreur', 'Votre panier est vide');
      return;
    }

    setIsLoading(true);

    try {
      // Créer une commande pour chaque produit dans le panier
      const errors: string[] = [];
      const successfulOrders: any[] = [];

      for (const item of cart) {
        try {
          const orderRequest: OrderRequest = {
            productId: item.id,
            quantity: item.quantity,
            totalAmount: (Number(item.price) || 0) * (Number(item.quantity) || 0),
            shippingAddress: `${formData.firstName} ${formData.lastName}\n${formData.address}\nTél: ${formData.phone}`,
            notes: `Commande passée via l'application mobile`
          };

          const result = await orderService.createOrder(orderRequest);
          successfulOrders.push(result);
        } catch (error: any) {
          const errorMessage = error.message || `Erreur pour ${item.name}`;
          errors.push(`${item.name}: ${errorMessage}`);
        }
      }

      // Afficher les erreurs s'il y en a
      if (errors.length > 0) {
        const errorText = errors.join('\n\n');
        Alert.alert(
          'Erreurs de commande',
          `Certaines commandes n'ont pas pu être créées:\n\n${errorText}`,
          [
            { text: 'OK', onPress: () => {
              // Si au moins une commande a réussi, rediriger vers la confirmation
              if (successfulOrders.length > 0) {
                router.push('/OrderConfirmation');
              }
            }}
          ]
        );
        return;
      }

      // Rediriger vers la page de confirmation
      router.push('/OrderConfirmation');
    } catch (error: any) {
      console.error('Erreur lors de la création de la commande:', error);
      Alert.alert(
        'Erreur',
        error.message || 'Une erreur est survenue lors de la création de la commande. Veuillez réessayer.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.push('/Cart')}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.title}>Finaliser la commande</Text>
            <Text style={styles.subtitle}>Total: {formatPrice(total)}</Text>
            {user && (
              <View style={styles.userInfoContainer}>
                <Text style={styles.userInfoLabel}>Connecté en tant que:</Text>
                <Text style={styles.userInfoName}>{user.username}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="location-outline" size={20} color="#7c3aed" />
            <Text style={styles.sectionTitle}>Informations de livraison</Text>
          </View>
          
          <View style={styles.singleRow}>
            <View style={styles.halfField}>
              <Text style={styles.label}>Prénom *</Text>
              <TextInput
                style={styles.singleRowInput}
                value={formData.firstName}
                onChangeText={(value: string) => handleInputChange('firstName', value)}
                placeholder="Prénom"
                placeholderTextColor="#9ca3af"
              />
            </View>
            <View style={styles.halfField}>
              <Text style={styles.label}>Nom *</Text>
              <TextInput
                style={styles.singleRowInput}
                value={formData.lastName}
                onChangeText={(value: string) => handleInputChange('lastName', value)}
                placeholder="Nom"
                placeholderTextColor="#9ca3af"
              />
            </View>
          </View>

          <Text style={styles.label}>Adresse *</Text>
          <TextInput
            style={[styles.input, styles.compactTextArea]}
            value={formData.address}
            onChangeText={(value: string) => handleInputChange('address', value)}
            placeholder="Adresse complète"
            placeholderTextColor="#9ca3af"
            multiline
            numberOfLines={2}
            textAlignVertical="top"
          />

          <Text style={styles.label}>Téléphone *</Text>
          <TextInput
            style={styles.input}
            value={formData.phone}
            onChangeText={(value: string) => handleInputChange('phone', value)}
            placeholder="Votre numéro de téléphone"
            placeholderTextColor="#9ca3af"
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="cart-outline" size={20} color="#7c3aed" />
            <Text style={styles.sectionTitle}>Produits commandés</Text>
          </View>
          {cart.map((item: any, index: number) => {
            const price = Number(item.price) || 0;
            const quantity = Number(item.quantity) || 0;
            const itemTotal = price * quantity;
            
            return (
              <View key={`checkout-${item.id}`} style={styles.cartItem}>
                <View style={styles.cartItemInfo}>
                  <Text style={styles.cartItemName}>{item.name}</Text>
                  <Text style={styles.cartItemDetails}>
                    Quantité: {quantity} × {formatPrice(price)}
                  </Text>
                </View>
                <Text style={styles.cartItemTotal}>
                  {formatPrice(itemTotal)}
                </Text>
              </View>
            );
          })}
          <View style={styles.totalSection}>
            <Text style={styles.totalLabel}>Total de la commande:</Text>
            <Text style={styles.totalAmount}>{formatPrice(total)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="card-outline" size={20} color="#7c3aed" />
            <Text style={styles.sectionTitle}>Paiement</Text>
          </View>
          <View style={styles.paymentMethod}>
            <Ionicons name="cash-outline" size={20} color="#7c3aed" />
            <Text style={styles.paymentText}>Paiement à la livraison</Text>
          </View>
        </View>
      </ScrollView>
      
      <View style={styles.fixedButtonContainer}>
        <TouchableOpacity 
          style={[styles.submitButton, isLoading && styles.submitButtonDisabled]} 
          onPress={handleSubmit}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          <View style={styles.buttonContent}>
            <Ionicons 
              name={isLoading ? "hourglass-outline" : "checkmark-circle-outline"} 
              size={18} 
              color="white" 
              style={styles.buttonIcon}
            />
            <Text style={styles.submitButtonText}>
              {isLoading ? 'Traitement en cours...' : 'Confirmer la commande'}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  fixedButtonContainer: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#7c3aed',
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
    opacity: 0.9,
  },
  userInfo: {
    fontSize: 12,
    color: 'white',
    opacity: 0.8,
    marginTop: 4,
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  userInfoLabel: {
    fontSize: 11,
    color: 'white',
    opacity: 0.7,
    fontWeight: '500',
  },
  userInfoName: {
    fontSize: 12,
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  section: {
    margin: 12,
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginLeft: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  singleRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'flex-end',
  },
  halfInput: {
    flex: 1,
  },
  halfField: {
    flex: 1,
  },
  compactInput: {
    flex: 1,
  },
  compactTextInput: {
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    backgroundColor: '#fafafa',
    marginBottom: 14,
    color: '#1f2937',
    height: 44,
  },
  singleRowInput: {
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    backgroundColor: '#fafafa',
    marginBottom: 14,
    color: '#1f2937',
    height: 44,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    backgroundColor: '#fafafa',
    marginBottom: 14,
    color: '#1f2937',
  },
  textArea: {
    height: 80,
    paddingTop: 14,
  },
  compactTextArea: {
    height: 50,
    paddingTop: 10,
    fontSize: 14,
  },
  paymentMethod: {
    padding: 14,
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  paymentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  submitButton: {
    backgroundColor: '#7c3aed',
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 260,
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  submitButtonDisabled: {
    backgroundColor: '#9ca3af',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonIcon: {
    marginRight: 8,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  cartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  cartItemInfo: {
    flex: 1,
    marginRight: 8,
  },
  cartItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  cartItemDetails: {
    fontSize: 12,
    color: '#6b7280',
  },
  cartItemTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: '#7c3aed',
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    marginTop: 12,
    borderTopWidth: 2,
    borderTopColor: '#e5e7eb',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#7c3aed',
  },
});