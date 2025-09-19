import axios, { AxiosInstance } from 'axios';
import { API_CONFIG, AXIOS_CONFIG, DEFAULT_HEADERS, getAuthHeaders, getImageUrl } from '../config/api';
import { handleApiError } from '../utils/errorHandler';
import authService from './authService';

// Product types
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  minQuantity?: number;
  category?: string;
  imageUrl?: string;
  userId: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductRequest {
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  category?: string;
}

export interface ProductSearchParams {
  keyword: string;
  page?: number;
  size?: number;
}

export interface ProductPage {
  content: Product[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

// Centralized Axios instance using config
const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: AXIOS_CONFIG.timeout,
  headers: DEFAULT_HEADERS,
  validateStatus: AXIOS_CONFIG.validateStatus,
});

// Fallback request helper: if we hit a generic network error on HTTP, try HTTPS
async function httpWithHttpsFallback<T>(request: () => Promise<{ data: T }>, httpsUrl?: string): Promise<T> {
  try {
    const res = await request();
    return res.data as T;
  } catch (error: any) {
    const isNetworkError = error?.code === 'ERR_NETWORK' || error?.message?.toLowerCase().includes('network error');
    const urlToTry = httpsUrl;
    if (isNetworkError && urlToTry) {
      try {
        const res = await axios.get(urlToTry, { ...AXIOS_CONFIG, headers: DEFAULT_HEADERS });
        return res.data as T;
      } catch (e) {
        throw error;
      }
    }
    throw error;
  }
}

class ProductService {
  // Helper function to process product images
  private processProductImages(products: Product[]): Product[] {
    return products.map(product => {
      console.log('🖼️ [IMAGE] Processing product:', product.name, 'imageUrl:', product.imageUrl);
      const processedImageUrl = product.imageUrl ? getImageUrl(product.imageUrl) : undefined;
      console.log('🖼️ [IMAGE] Processed URL:', processedImageUrl);
      
      // Normaliser le prix pour s'assurer qu'il est un nombre
      const normalizedPrice = (() => {
        if (typeof product.price === 'number') {
          return product.price;
        }
        if (typeof product.price === 'string') {
          const cleanPrice = String(product.price).replace(/[^\d.,]/g, '').replace(',', '.');
          const n = Number(cleanPrice);
          return Number.isFinite(n) && n > 0 ? n : 0;
        }
        return Number(product.price) || 0;
      })();
      
      console.log('💰 [PRICE] Product:', product.name, 'Original price:', product.price, 'Normalized:', normalizedPrice);
      
      return {
        ...product,
        imageUrl: processedImageUrl,
        price: normalizedPrice
      };
    });
  }

  // Helper function to process product page
  private processProductPage(page: ProductPage): ProductPage {
    return {
      ...page,
      content: this.processProductImages(page.content)
    };
  }

  // Get all public products (no authentication required)
  async getPublicProducts(page: number = 0, size: number = 10): Promise<ProductPage> {
    try {
      const urlPath = `/api/public/products?page=${page}&size=${size}`;
      const fullUrl = `${API_CONFIG.BASE_URL}${urlPath}`;
      console.log('Fetching products from:', fullUrl);
      const apiData = await httpWithHttpsFallback<any>(
        () => apiClient.get(urlPath),
        `https://51.91.255.210${urlPath}`
      );
      console.log('Products fetched successfully:', apiData?.count, 'products');
      console.log('🔍 [API DEBUG] Raw products data:', apiData?.products?.slice(0, 2));
      
      // Transform the API response to match expected ProductPage structure
      const transformedData: ProductPage = {
        content: this.processProductImages(apiData?.products || []),
        totalElements: apiData?.count || 0,
        totalPages: Math.ceil((apiData?.count || 0) / size),
        size: size,
        number: page
      };
      
      return transformedData;
    } catch (error: any) {
      console.error('API Error details:', {
        message: error.message,
        code: error.code,
        response: error.response?.status,
        url: error.config?.url
      });
      throw new Error(handleApiError(error, 'Erreur lors du chargement des produits'));
    }
  }

  // Get product by ID (public)
  async getPublicProductById(id: number): Promise<Product> {
    try {
      const urlPath = `/api/public/products/${id}`;
      const data = await httpWithHttpsFallback<any>(
        () => apiClient.get(urlPath),
        `https://51.91.255.210${urlPath}`
      );
      return this.processProductImages([data])[0];
    } catch (error: any) {
      throw new Error(handleApiError(error, 'Impossible de récupérer le produit'));
    }
  }

  // Get products by category (public)
  async getPublicProductsByCategory(category: string): Promise<Product[]> {
    try {
      const urlPath = `/api/public/products/category/${category}`;
      const data = await httpWithHttpsFallback<any>(
        () => apiClient.get(urlPath),
        `https://51.91.255.210${urlPath}`
      );
      const products = Array.isArray(data) ? data : (data?.products || []);
      return this.processProductImages(products);
    } catch (error: any) {
      throw new Error(handleApiError(error, 'Erreur lors du chargement des produits par catégorie'));
    }
  }

  // Search products (public)
  async searchPublicProducts(params: ProductSearchParams): Promise<ProductPage> {
    try {
      const { keyword, page = 0, size = 10 } = params;
      const urlPath = `/api/public/products/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`;
      const apiData = await httpWithHttpsFallback<any>(
        () => apiClient.get(urlPath),
        `https://51.91.255.210${urlPath}`
      );
      const transformedData: ProductPage = {
        content: this.processProductImages(apiData?.products || []),
        totalElements: apiData?.count || 0,
        totalPages: Math.ceil((apiData?.count || 0) / size),
        size: size,
        number: page
      };
      
      return transformedData;
    } catch (error: any) {
      throw new Error(handleApiError(error, 'Erreur lors de la recherche de produits'));
    }
  }

  // Get all products (authenticated)
  async getAllProducts(page: number = 0, size: number = 10): Promise<ProductPage> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const urlPath = `/api/products?page=${page}&size=${size}`;
      const { data } = await apiClient.get(urlPath, { headers: getAuthHeaders(token) });
      return data;
    } catch (error: any) {
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      throw new Error('Impossible de récupérer les produits.');
    }
  }

  // Get product by ID (authenticated)
  async getProductById(id: number): Promise<Product> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const urlPath = `/api/products/${id}`;
      const { data } = await apiClient.get(urlPath, { headers: getAuthHeaders(token) });
      return data;
    } catch (error: any) {
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      throw new Error('Impossible de récupérer le produit.');
    }
  }

  // Create new product (authenticated)
  async createProduct(productData: ProductRequest): Promise<Product> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const urlPath = `/api/products`;
      const { data } = await apiClient.post(urlPath, productData, { headers: getAuthHeaders(token) });
      return data;
    } catch (error: any) {
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      throw new Error('Impossible de créer le produit.');
    }
  }

  // Update product (authenticated)
  async updateProduct(id: number, productData: ProductRequest): Promise<Product> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const urlPath = `/api/products/${id}`;
      const { data } = await apiClient.put(urlPath, productData, { headers: getAuthHeaders(token) });
      return data;
    } catch (error: any) {
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      throw new Error('Impossible de mettre à jour le produit.');
    }
  }

  // Delete product (authenticated)
  async deleteProduct(id: number): Promise<void> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const urlPath = `/api/products/${id}`;
      await apiClient.delete(urlPath, { headers: getAuthHeaders(token) });
    } catch (error: any) {
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      throw new Error('Impossible de supprimer le produit.');
    }
  }

  // Get products by user (authenticated)
  async getProductsByUser(userId: number): Promise<Product[]> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const urlPath = `/api/products/user/${userId}`;
      const { data } = await apiClient.get(urlPath, { headers: getAuthHeaders(token) });
      return data;
    } catch (error: any) {
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      throw new Error('Impossible de récupérer les produits de l\'utilisateur.');
    }
  }

  // Create product with image upload (authenticated)
  async createProductWithUpload(
    productData: ProductRequest,
    imageFile: any
  ): Promise<Product> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const formData = new FormData();
      formData.append('name', productData.name);
      formData.append('description', productData.description);
      formData.append('price', productData.price.toString());
      formData.append('stockQuantity', productData.stockQuantity.toString());
      if (productData.category) {
        formData.append('category', productData.category);
      }
      formData.append('image', imageFile);

      const urlPath = `/api/products/upload`;
      const { data } = await apiClient.post(urlPath, formData, {
        headers: {
          ...getAuthHeaders(token),
          'Content-Type': 'multipart/form-data',
        },
      });
      return data;
    } catch (error: any) {
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      throw new Error('Impossible de créer le produit avec l\'image.');
    }
  }
}

export default new ProductService();
