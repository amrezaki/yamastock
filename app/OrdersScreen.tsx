import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { 
  Text, 
  View, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  RefreshControl,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import orderService, { Order } from '../services/orderService';
import { formatPrice } from '../utils/formatPrice';

export default function OrdersScreen() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = async () => {
    try {
      console.log('🔍 [DEBUG] loadOrders - isAuthenticated:', isAuthenticated);
      console.log('🔍 [DEBUG] loadOrders - user:', user);
      
      if (!isAuthenticated || !user) {
        console.log('❌ [DEBUG] Utilisateur non connecté');
        Alert.alert(
          'Connexion requise',
          'Vous devez être connecté pour voir vos commandes.',
          [
            { text: 'Annuler', style: 'cancel' },
            { text: 'Se connecter', onPress: () => router.push('/LoginScreen') }
          ]
        );
        return;
      }

      console.log('🔍 [DEBUG] Appel API getMyOrders...');
      const response = await orderService.getMyOrders();
      console.log('🔍 [DEBUG] Réponse API:', response);
      
      if (response.success && response.orders) {
        console.log('✅ [DEBUG] Commandes récupérées:', response.orders.length);
        setOrders(response.orders);
      } else {
        console.log('⚠️ [DEBUG] Pas de commandes ou réponse invalide');
        setOrders([]);
      }
    } catch (error: any) {
      console.error('❌ [DEBUG] Erreur loadOrders:', error);
      Alert.alert('Erreur', error.message || 'Impossible de charger vos commandes');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [isAuthenticated, user]);

  const onRefresh = () => {
    setRefreshing(true);
    loadOrders();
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

  const renderOrderItem = ({ item }: { item: Order }) => (
    <TouchableOpacity 
      style={styles.orderCard}
      onPress={() => {
        console.log('🔍 [DEBUG] OrdersScreen - Clic sur commande:', item.id);
        console.log('🔍 [DEBUG] OrdersScreen - Navigation vers order-detail');
        router.push({
          pathname: '/order-detail',
          params: { orderId: item.id, order: JSON.stringify(item) }
        });
      }}
      activeOpacity={0.8}
    >
      <View style={styles.orderHeader}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderNumber}>Commande #{item.id}</Text>
          <Text style={styles.orderDate}>{formatDate(item.orderDate)}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Ionicons name={getStatusIcon(item.status) as any} size={16} color="white" />
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.orderDetails}>
        <Text style={styles.productName}>
          {item.productName || `Produit #${item.productId}`}
        </Text>
        <Text style={styles.quantity}>Quantité: {item.quantity}</Text>
        <Text style={styles.totalAmount}>{formatPrice(item.totalAmount)}</Text>
      </View>

      <View style={styles.orderFooter}>
        <Text style={styles.address} numberOfLines={1}>
          📍 {item.shippingAddress}
        </Text>
        <Ionicons name="chevron-forward" size={20} color="#6b7280" />
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="receipt-outline" size={80} color="#9ca3af" />
      <Text style={styles.emptyTitle}>Aucune commande</Text>
      <Text style={styles.emptySubtitle}>
        Vous n'avez pas encore passé de commande
      </Text>
             <TouchableOpacity 
         style={styles.shopButton}
         onPress={() => router.push('/')}
       >
        <Text style={styles.shopButtonText}>Commencer à acheter</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7c3aed" />
        <Text style={styles.loadingText}>Chargement de vos commandes...</Text>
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
        <Text style={styles.headerTitle}>Mes Commandes</Text>
        <View style={styles.headerRight} />
      </View>

             <FlatList
         data={orders}
         renderItem={renderOrderItem}
         keyExtractor={(item) => `order-${item.id}`}
         contentContainerStyle={orders.length === 0 ? styles.emptyContainer : styles.listContainer}
         showsVerticalScrollIndicator={false}
         refreshControl={
           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
         }
         ListEmptyComponent={renderEmptyState}
       />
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
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  headerRight: {
    width: 40,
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
  listContainer: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
  },
  orderCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderInfo: {
    flex: 1,
  },
  orderNumber: {
    fontSize: 16,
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
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  orderDetails: {
    marginBottom: 12,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  quantity: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#7c3aed',
  },
  orderFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  address: {
    flex: 1,
    fontSize: 14,
    color: '#6b7280',
    marginRight: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 32,
  },
  shopButton: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  shopButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
