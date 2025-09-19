import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useAuth } from '../context/AuthContext';
import orderService from '../services/orderService';
import { formatPrice } from '../utils/formatPrice';

export default function OrderDetail() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const orderId = params.orderId as string;
  const orderFromParams = params.order ? JSON.parse(params.order as string) : null;
  const { user, isAuthenticated } = useAuth();
  const [order, setOrder] = useState(orderFromParams || null);
  const [loading, setLoading] = useState(!orderFromParams);

  console.log('🔍 [DEBUG] OrderDetail - params:', params);
  console.log('🔍 [DEBUG] OrderDetail - orderId:', orderId);
  console.log('🔍 [DEBUG] OrderDetail - orderFromParams:', orderFromParams);
  console.log('🔍 [DEBUG] OrderDetail - orderId type:', typeof orderId);
  console.log('🔍 [DEBUG] OrderDetail - orderFromParams type:', typeof orderFromParams);
  console.log('🔍 [DEBUG] OrderDetail - isAuthenticated:', isAuthenticated);
  console.log('🔍 [DEBUG] OrderDetail - user:', user);

  useEffect(() => {
    console.log('🔍 [DEBUG] OrderDetail - useEffect triggered');
    console.log('🔍 [DEBUG] OrderDetail - orderFromParams:', orderFromParams);
    console.log('🔍 [DEBUG] OrderDetail - orderId:', orderId);
    
    if (!orderFromParams && orderId) {
      console.log('🔍 [DEBUG] OrderDetail - Loading order details from API');
      loadOrderDetail();
    } else if (orderFromParams) {
      console.log('🔍 [DEBUG] OrderDetail - Using order from params');
      setOrder(orderFromParams);
      setLoading(false);
    }
  }, [orderId, orderFromParams]);

  const loadOrderDetail = async () => {
    try {
      console.log('🔍 [DEBUG] OrderDetail - loadOrderDetail started');
      console.log('🔍 [DEBUG] OrderDetail - orderId to fetch:', orderId);
      
      if (!isAuthenticated || !user) {
        console.log('❌ [DEBUG] OrderDetail - User not authenticated');
        Alert.alert('Connexion requise', 'Vous devez être connecté pour voir les détails de la commande.');
        return;
      }

      console.log('🔍 [DEBUG] OrderDetail - Calling API getOrderById');
      const response = await orderService.getOrderById(Number(orderId));
      console.log('🔍 [DEBUG] OrderDetail - API response:', response);
      
      if (response.success && response.order) {
        console.log('✅ [DEBUG] OrderDetail - Order loaded successfully');
        setOrder(response.order);
      } else {
        console.log('❌ [DEBUG] OrderDetail - Order not found in response');
      }
    } catch (error: any) {
      console.error('❌ [DEBUG] OrderDetail - Error loading order:', error);
      Alert.alert('Erreur', error.message || 'Impossible de charger les détails de la commande');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'en cours':
      case 'en attente':
      case 'pending':
        return '#f59e0b';
      case 'confirmée':
      case 'confirmed':
        return '#3b82f6';
      case 'en préparation':
      case 'preparing':
        return '#8b5cf6';
      case 'expédiée':
      case 'shipped':
        return '#06b6d4';
      case 'livrée':
      case 'delivered':
        return '#10b981';
      case 'annulée':
      case 'cancelled':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'en cours':
      case 'en attente':
      case 'pending':
        return 'time-outline';
      case 'confirmée':
      case 'confirmed':
        return 'checkmark-circle-outline';
      case 'en préparation':
      case 'preparing':
        return 'construct-outline';
      case 'expédiée':
      case 'shipped':
        return 'car-outline';
      case 'livrée':
      case 'delivered':
        return 'checkmark-done-circle-outline';
      case 'annulée':
      case 'cancelled':
        return 'close-circle-outline';
      default:
        return 'help-circle-outline';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7c3aed" />
        <Text style={styles.loadingText}>Chargement des détails...</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={80} color="#ef4444" />
        <Text style={styles.errorTitle}>Commande introuvable</Text>
        <Text style={styles.errorSubtitle}>
          Impossible de charger les détails de cette commande
        </Text>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#7c3aed" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Détails de la commande</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* En-tête de la commande */}
        <View style={styles.orderHeader}>
          <View style={styles.orderNumberContainer}>
            <Text style={styles.orderNumber}>Commande #{order.id}</Text>
            <Text style={styles.orderDate}>{formatDate(order.orderDate)}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
            <Ionicons name={getStatusIcon(order.status) as any} size={20} color="white" />
            <Text style={styles.statusText}>{order.status}</Text>
          </View>
        </View>

        {/* Informations du produit */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="cube-outline" size={20} color="#7c3aed" />
            <Text style={styles.sectionTitle}>Produit commandé</Text>
          </View>
          <View style={styles.productCard}>
            <Text style={styles.productName}>
              {order.productName || `Produit #${order.productId}`}
            </Text>
            <View style={styles.productDetails}>
              <Text style={styles.productDetail}>Quantité: {order.quantity}</Text>
              <Text style={styles.productDetail}>Prix unitaire: {formatPrice(order.totalAmount / order.quantity)}</Text>
              <Text style={styles.productTotal}>Total: {formatPrice(order.totalAmount)}</Text>
            </View>
          </View>
        </View>

        {/* Adresse de livraison */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="location-outline" size={20} color="#7c3aed" />
            <Text style={styles.sectionTitle}>Adresse de livraison</Text>
          </View>
          <View style={styles.addressCard}>
            <Text style={styles.addressText}>{order.shippingAddress}</Text>
          </View>
        </View>

        {/* Notes */}
        {order.notes && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="document-text-outline" size={20} color="#7c3aed" />
              <Text style={styles.sectionTitle}>Notes</Text>
            </View>
            <View style={styles.notesCard}>
              <Text style={styles.notesText}>{order.notes}</Text>
            </View>
          </View>
        )}

        {/* Résumé */}
        <View style={styles.summarySection}>
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryTitle}>Résumé de la commande</Text>
          </View>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Sous-total</Text>
              <Text style={styles.summaryValue}>{formatPrice(order.totalAmount)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Livraison</Text>
              <Text style={styles.summaryValue}>Gratuite</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatPrice(order.totalAmount)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButtonHeader: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  headerRight: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 16,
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  errorSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 32,
  },
  backButton: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  orderHeader: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  orderNumberContainer: {
    flex: 1,
  },
  orderNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 14,
    color: '#6b7280',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 25,
    gap: 6,
  },
  statusText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginLeft: 8,
  },
  productCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  productDetails: {
    gap: 8,
  },
  productDetail: {
    fontSize: 16,
    color: '#6b7280',
  },
  productTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#7c3aed',
    marginTop: 8,
  },
  addressCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  addressText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },
  notesCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  notesText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },
  summarySection: {
    marginBottom: 32,
  },
  summaryHeader: {
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#6b7280',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    marginTop: 8,
    paddingTop: 16,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#7c3aed',
  },
});
