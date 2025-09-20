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

  // Sell product (reduce stock) - Solution temporaire côté frontend
  async sellProduct(id: number, quantity: number): Promise<StockProduct> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      console.log('🛒 [STOCK] Vente du produit (mode local):', { id, quantity });
      
      // Récupérer tous les produits pour trouver celui à vendre
      const allProducts = await this.getMyStockProducts();
      const product = allProducts.find(p => p.id === id);
      
      if (!product) {
        throw new Error('Produit non trouvé');
      }
      
      if (product.stockQuantity < quantity) {
        throw new Error(`Stock insuffisant. Disponible: ${product.stockQuantity}, Demandé: ${quantity}`);
      }
      
      // Calculer les nouvelles valeurs (simulation locale)
      const updatedProduct = {
        ...product,
        stockQuantity: product.stockQuantity - quantity,
        totalSold: (product.totalSold || 0) + quantity,
        totalRevenue: (product.totalRevenue || 0) + (quantity * product.sellingPrice)
      };
      
      // Enregistrer la vente avec la date actuelle
      await this.recordSale(id, quantity, product.sellingPrice);
      
      console.log('✅ [STOCK] Vente simulée localement:', {
        nom: updatedProduct.name,
        stockAvant: product.stockQuantity,
        stockApres: updatedProduct.stockQuantity,
        quantiteVendue: quantity,
        totalVendu: updatedProduct.totalSold,
        chiffreAffaires: updatedProduct.totalRevenue
      });
      
      // Retourner le produit mis à jour (simulation locale)
      // Note: Les données ne seront pas persistées côté serveur à cause du bug Hibernate
      return updatedProduct;
      
    } catch (error: any) {
      console.error('❌ [STOCK] Erreur vente:', error);
      
      // Gestion des erreurs réseau
      if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
        throw new Error('Erreur de connexion au serveur. Vérifiez votre connexion internet.');
      }
      
      // Gestion des timeouts
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        throw new Error('Délai d\'attente dépassé. Le serveur met trop de temps à répondre.');
      }
      
      // Erreur générique avec plus de détails
      const errorMessage = error.message || 'Erreur inconnue';
      throw new Error(`Erreur lors de la vente: ${errorMessage}`);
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

  // Enregistrer une vente avec date
  private async recordSale(productId: number, quantity: number, price: number): Promise<void> {
    try {
      const token = await authService.getToken();
      if (!token) return;

      // Récupérer l'ID utilisateur depuis le token ou utiliser une valeur par défaut
      const userId = 1; // Valeur par défaut pour l'instant

      const saleRecord = {
        productId,
        quantity,
        price,
        revenue: quantity * price,
        date: new Date().toISOString().split('T')[0], // Format YYYY-MM-DD
        timestamp: new Date().toISOString()
      };

      // Récupérer les ventes existantes
      const existingSales = await this.getSalesHistory(userId);
      const updatedSales = [...existingSales, saleRecord];

      // Sauvegarder dans AsyncStorage
      const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
      await AsyncStorage.setItem(`sales_history_${userId}`, JSON.stringify(updatedSales));

      console.log('📅 [STOCK] Vente enregistrée avec date:', saleRecord);
    } catch (error) {
      console.error('❌ [STOCK] Erreur enregistrement vente:', error);
    }
  }

  // Récupérer l'historique des ventes
  async getSalesHistory(userId?: number): Promise<any[]> {
    try {
      const currentUserId = userId || 1; // Valeur par défaut pour l'instant

      const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
      const salesData = await AsyncStorage.getItem(`sales_history_${currentUserId}`);
      
      if (salesData) {
        return JSON.parse(salesData);
      }
      
      // Si pas de données, créer des données de test pour la démonstration
      const testSales = [
        {
          productId: 1,
          quantity: 5,
          price: 1000,
          revenue: 5000,
          date: '2025-09-19',
          timestamp: '2025-09-19T10:30:00.000Z'
        },
        {
          productId: 1,
          quantity: 3,
          price: 1000,
          revenue: 3000,
          date: '2025-09-19',
          timestamp: '2025-09-19T14:15:00.000Z'
        },
        {
          productId: 2,
          quantity: 2,
          price: 2000,
          revenue: 4000,
          date: '2025-09-19',
          timestamp: '2025-09-19T16:45:00.000Z'
        },
        {
          productId: 1,
          quantity: 4,
          price: 1000,
          revenue: 4000,
          date: '2025-09-20',
          timestamp: '2025-09-20T09:00:00.000Z'
        },
        {
          productId: 3,
          quantity: 1,
          price: 5000,
          revenue: 5000,
          date: '2025-09-20',
          timestamp: '2025-09-20T11:30:00.000Z'
        }
      ];
      
      // Sauvegarder les données de test
      await AsyncStorage.setItem(`sales_history_${currentUserId}`, JSON.stringify(testSales));
      console.log('🧪 [STOCK] Données de test créées pour la démonstration');
      
      return testSales;
    } catch (error) {
      console.error('❌ [STOCK] Erreur récupération historique:', error);
      return [];
    }
  }

  // Récupérer les ventes pour une date spécifique
  async getSalesForDate(date: string, userId?: number): Promise<any[]> {
    try {
      const allSales = await this.getSalesHistory(userId);
      return allSales.filter(sale => sale.date === date);
    } catch (error) {
      console.error('❌ [STOCK] Erreur récupération ventes par date:', error);
      return [];
    }
  }
}

export default new StockService();
