import axios from 'axios';
import { getApiUrl, getAuthHeaders } from '../config/api';
import { handleApiError } from '../utils/errorHandler';
import authService from './authService';

// Types pour les commandes
export interface Order {
  id: number;
  userId: number;
  productId: number;
  productName?: string;
  productPrice?: number;
  quantity: number;
  totalAmount: number;
  status: string;
  orderDate: string;
  shippingAddress: string;
  notes?: string;
}

export interface OrderRequest {
  productId: number;
  quantity: number;
  totalAmount: number;
  shippingAddress: string;
  notes?: string;
}

export interface OrderResponse {
  success: boolean;
  message: string;
  orderId?: number;
  order?: Order;
  orders?: Order[];
  count?: number;
}

class OrderService {
  // Créer une nouvelle commande
  async createOrder(orderRequest: OrderRequest): Promise<OrderResponse> {
    try {
      console.log('🔍 [DEBUG] Début de création de commande...');
      
      const token = await authService.getToken();
      console.log('🔍 [DEBUG] Token récupéré:', token ? token.substring(0, 50) + '...' : 'null');
      
      if (!token) {
        console.log('❌ [DEBUG] Aucun token trouvé - authentification requise');
        throw new Error('Authentification requise');
      }

      // Le backend nécessite l'userId explicitement dans le payload
      const currentUser = await authService.getUser();
      console.log('🔍 [DEBUG] Utilisateur récupéré:', currentUser);
      
      if (!currentUser?.id) {
        console.log('❌ [DEBUG] Aucun ID utilisateur trouvé');
        throw new Error('Informations utilisateur manquantes. Veuillez vous reconnecter.');
      }
      
      const payload: any = {
        ...orderRequest,
        userId: currentUser.id
      };
      
      console.log('🔍 [DEBUG] Payload final avec userId:', payload);

      const headers = getAuthHeaders(token);
      console.log('🔍 [DEBUG] Headers créés:', {
        'Authorization': headers.Authorization.substring(0, 50) + '...',
        'Content-Type': headers['Content-Type']
      });

      console.log('🔍 [DEBUG] Order request:', payload);
      console.log('🔍 [DEBUG] URL:', getApiUrl('/api/public/orders/create'));

      const response = await axios.post(
        getApiUrl('/api/public/orders/create'),
        payload,
        { headers }
      );

      console.log('✅ [DEBUG] Réponse reçue:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('❌ [DEBUG] Erreur détaillée:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText
      });
      // Propager le message lisible si fourni par l'API
      const apiMessage = error?.response?.data?.message;
      if (apiMessage) {
        throw new Error(apiMessage);
      }
      throw new Error(handleApiError(error, 'Erreur lors de la création de la commande'));
    }
  }

  // Récupérer les commandes de l'utilisateur connecté
  async getMyOrders(): Promise<OrderResponse> {
    try {
      console.log('🔍 [DEBUG] getMyOrders - Début...');
      const token = await authService.getToken();
      console.log('🔍 [DEBUG] getMyOrders - Token:', token ? token.substring(0, 50) + '...' : 'null');
      
      if (!token) {
        console.log('❌ [DEBUG] getMyOrders - Aucun token trouvé');
        throw new Error('Authentification requise');
      }

      const url = getApiUrl('/api/public/orders/my-orders');
      console.log('🔍 [DEBUG] getMyOrders - URL:', url);
      
      const headers = getAuthHeaders(token);
      console.log('🔍 [DEBUG] getMyOrders - Headers:', {
        'Authorization': headers.Authorization.substring(0, 50) + '...',
        'Content-Type': headers['Content-Type']
      });

      const response = await axios.get(url, { headers });
      console.log('✅ [DEBUG] getMyOrders - Réponse:', response.data);

      return response.data;
    } catch (error: any) {
      console.error('❌ [DEBUG] getMyOrders - Erreur:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      throw new Error(handleApiError(error, 'Erreur lors de la récupération des commandes'));
    }
  }

  // Récupérer une commande spécifique
  async getOrderById(orderId: number): Promise<OrderResponse> {
    try {
      console.log('🔍 [DEBUG] getOrderById - Début...');
      console.log('🔍 [DEBUG] getOrderById - orderId:', orderId);
      
      const token = await authService.getToken();
      console.log('🔍 [DEBUG] getOrderById - Token:', token ? token.substring(0, 50) + '...' : 'null');
      
      if (!token) {
        console.log('❌ [DEBUG] getOrderById - Aucun token trouvé');
        throw new Error('Authentification requise');
      }

      const url = getApiUrl(`/api/public/orders/${orderId}`);
      console.log('🔍 [DEBUG] getOrderById - URL:', url);
      
      const headers = getAuthHeaders(token);
      console.log('🔍 [DEBUG] getOrderById - Headers:', {
        'Authorization': headers.Authorization.substring(0, 50) + '...',
        'Content-Type': headers['Content-Type']
      });

      const response = await axios.get(url, { headers });
      console.log('✅ [DEBUG] getOrderById - Réponse:', response.data);

      return response.data;
    } catch (error: any) {
      console.error('❌ [DEBUG] getOrderById - Erreur:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      throw new Error(handleApiError(error, 'Erreur lors de la récupération de la commande'));
    }
  }

  // Créer une commande depuis l'interface d'administration (sans authentification)
  async createOrderAdmin(orderData: any): Promise<any> {
    try {
      const response = await axios.post(
        getApiUrl('/api/public/orders'),
        orderData
      );

      return response.data;
    } catch (error: any) {
      throw new Error(handleApiError(error, 'Erreur lors de la création de la commande'));
    }
  }

  // Mettre à jour le statut d'une commande
  async updateOrderStatus(orderId: number, status: string): Promise<any> {
    try {
      const response = await axios.put(
        getApiUrl(`/api/public/orders/${orderId}/status`),
        { status }
      );

      return response.data;
    } catch (error: any) {
      throw new Error(handleApiError(error, 'Erreur lors de la mise à jour du statut'));
    }
  }

  // Supprimer une commande
  async deleteOrder(orderId: number): Promise<any> {
    try {
      const response = await axios.delete(
        getApiUrl(`/api/public/orders/${orderId}`)
      );

      return response.data;
    } catch (error: any) {
      throw new Error(handleApiError(error, 'Erreur lors de la suppression de la commande'));
    }
  }
}

export default new OrderService();


