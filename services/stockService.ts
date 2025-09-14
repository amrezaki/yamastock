import axios from 'axios';
import { AXIOS_CONFIG, getAuthHeaders } from '../config/api';
import { getErrorMessage } from '../utils/networkUtils';
import authService from './authService';

// Stock Product types
export interface StockProduct {
  id?: number;
  name: string;
  description?: string;
  category?: string;
  stockQuantity: number;
  purchasePrice: number;
  sellingPrice: number;
  totalSold?: number;
  totalRevenue?: number;
  active?: boolean;
  userId?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface StockMovement {
  id?: number;
  productId: number;
  quantity: number;
  type: 'IN' | 'OUT';
  reason?: string;
  createdAt?: string;
}

export interface SellRequest {
  quantity: number;
}

class StockService {
  private getBaseUrl(): string {
    return 'https://api.yama-sn.com';
  }

  // Get all stock products for the current user
  async getMyStockProducts(): Promise<StockProduct[]> {
    try {
      const token = await authService.getToken();
      console.log('🔍 [STOCK] Token récupéré:', token ? token.substring(0, 50) + '...' : 'null');
      if (!token) {
        console.log('❌ [STOCK] Aucun token trouvé');
        throw new Error('Authentication required');
      }

      console.log('📦 [STOCK] Récupération des produits...');
      const response = await axios.get(
        `${this.getBaseUrl()}/api/stock/products`,
        { 
          ...AXIOS_CONFIG,
          headers: getAuthHeaders(token) 
        }
      );

      console.log('✅ [STOCK] Réponse reçue:', response.status);
      if (response.data.status === 'success') {
        const products = response.data.products || [];
        console.log(`✅ [STOCK] ${products.length} produits récupérés`);
        return products;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la récupération des produits');
      }
    } catch (error: any) {
      console.error('❌ [STOCK] Erreur:', error.message);
      if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
        throw new Error('Erreur de connexion au serveur. Vérifiez votre connexion internet.');
      }
      throw new Error('Impossible de récupérer vos produits de stock');
    }
  }

  // Get stock product by ID
  async getStockProductById(id: number): Promise<StockProduct> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await axios.get(
        `${this.getBaseUrl()}/api/stock/products/${id}`,
        { headers: getAuthHeaders(token) }
      );

      if (response.data.status === 'success') {
        return response.data.product;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la récupération du produit');
      }
    } catch (error: any) {
      throw new Error(getErrorMessage(error));
    }
  }

  // Create new stock product
  async createStockProduct(productData: StockProduct): Promise<StockProduct> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      console.log('➕ [STOCK] Création d\'un nouveau produit...');
      const response = await axios.post(
        `${this.getBaseUrl()}/api/stock/products`,
        productData,
        { 
          ...AXIOS_CONFIG,
          headers: getAuthHeaders(token) 
        }
      );

      console.log('✅ [STOCK] Produit créé:', response.status);
      if (response.data.status === 'success') {
        return response.data.product;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la création du produit');
      }
    } catch (error: any) {
      console.error('❌ [STOCK] Erreur création:', error.message);
      if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
        throw new Error('Erreur de connexion au serveur. Vérifiez votre connexion internet.');
      }
      throw new Error('Impossible de créer le produit de stock');
    }
  }

  // Update stock product
  async updateStockProduct(id: number, productData: Partial<StockProduct>): Promise<StockProduct> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await axios.put(
        `${this.getBaseUrl()}/api/stock/products/${id}`,
        productData,
        { headers: getAuthHeaders(token) }
      );

      if (response.data.status === 'success') {
        return response.data.product;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la mise à jour du produit');
      }
    } catch (error: any) {
      throw new Error(getErrorMessage(error));
    }
  }

  // Delete stock product
  async deleteStockProduct(id: number): Promise<void> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await axios.delete(
        `${this.getBaseUrl()}/api/stock/products/${id}`,
        { headers: getAuthHeaders(token) }
      );

      if (response.data.status !== 'success') {
        throw new Error(response.data.message || 'Erreur lors de la suppression du produit');
      }
    } catch (error: any) {
      throw new Error(getErrorMessage(error));
    }
  }

  // Sell product (reduce stock)
  async sellProduct(id: number, quantity: number): Promise<StockProduct> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await axios.post(
        `${this.getBaseUrl()}/api/stock/products/${id}/sell`,
        { quantity },
        { headers: getAuthHeaders(token) }
      );

      if (response.data.status === 'success') {
        return response.data.product;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la vente du produit');
      }
    } catch (error: any) {
      throw new Error(getErrorMessage(error));
    }
  }

  // Add stock (increase stock)
  async addStock(id: number, quantity: number): Promise<StockProduct> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await axios.post(
        `${this.getBaseUrl()}/api/stock/products/${id}/add`,
        { quantity },
        { headers: getAuthHeaders(token) }
      );

      if (response.data.status === 'success') {
        return response.data.product;
      } else {
        throw new Error(response.data.message || 'Erreur lors de l\'ajout de stock');
      }
    } catch (error: any) {
      throw new Error(getErrorMessage(error));
    }
  }

  // Get stock movements for a product
  async getStockMovements(productId: number): Promise<StockMovement[]> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await axios.get(
        `${this.getBaseUrl()}/api/stock/products/${productId}/movements`,
        { headers: getAuthHeaders(token) }
      );

      if (response.data.status === 'success') {
        return response.data.movements || [];
      } else {
        throw new Error(response.data.message || 'Erreur lors de la récupération des mouvements');
      }
    } catch (error: any) {
      throw new Error(getErrorMessage(error));
    }
  }
}

export default new StockService();
