// API Configuration for connecting to Spring Boot backend
export const API_CONFIG = {
  // Backend base URL - Production domain
  BASE_URL: 'https://api.yama-sn.com',
  
  // Image base URL for product images
  IMAGE_BASE_URL: 'https://api.yama-sn.com',
  
  // Network configuration
  TIMEOUT: 15000, // 15 seconds timeout
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second delay between retries
  
  // API endpoints
  ENDPOINTS: {
    // Authentication
    AUTH: {
      LOGIN: '/api/auth/login',
      REGISTER: '/api/auth/register',
    },
    
    // Products (public endpoints - no auth required)
    PRODUCTS: {
      PUBLIC: '/api/public/products',
      BY_ID: (id: number) => `/api/public/products/${id}`,
      BY_CATEGORY: (category: string) => `/api/public/products/category/${category}`,
      SEARCH: '/api/public/products/search',
    },
    
    // Protected endpoints (require authentication)
    PROTECTED: {
      PRODUCTS: '/api/products',
      PRODUCT_BY_ID: (id: number) => `/api/products/${id}`,
      PRODUCTS_BY_USER: (userId: number) => `/api/products/user/${userId}`,
      UPLOAD_PRODUCT: '/api/products/upload',
    },
    
    // Orders endpoints
    ORDERS: {
      CREATE: '/api/public/orders/create',
      MY_ORDERS: '/api/public/orders/my-orders',
      BY_ID: (id: number) => `/api/public/orders/${id}`,
      ADMIN: {
        CREATE: '/api/public/orders',
        UPDATE_STATUS: (id: number) => `/api/public/orders/${id}/status`,
        DELETE: (id: number) => `/api/public/orders/${id}`,
      }
    }
  }
};

// Helper function to get full API URL
export const getApiUrl = (endpoint: string): string => {
  const fullUrl = `${API_CONFIG.BASE_URL}${endpoint}`;
  console.log('🌐 [API] Request URL:', fullUrl);
  return fullUrl;
};

// Helper function to get full image URL
export const getImageUrl = (imagePath: string): string => {
  if (!imagePath) {
    console.log('🖼️ [IMAGE] No image path provided');
    return '';
  }
  
  // Si c'est déjà une URL complète, la retourner
  if (imagePath.startsWith('http')) {
    console.log('🖼️ [IMAGE] Full URL provided:', imagePath);
    return imagePath;
  }
  
  // Construire l'URL complète
  const fullUrl = imagePath.startsWith('/') 
    ? `${API_CONFIG.IMAGE_BASE_URL}${imagePath}`
    : `${API_CONFIG.IMAGE_BASE_URL}/${imagePath}`;
    
  console.log('🖼️ [IMAGE] Constructed URL:', fullUrl);
  return fullUrl;
};

// Default headers for API requests
export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'User-Agent': 'YamaApp/1.0.0',
};

// Headers with authentication token
export const getAuthHeaders = (token: string) => ({
  ...DEFAULT_HEADERS,
  'Authorization': `Bearer ${token}`,
});

// Network configuration for axios
export const AXIOS_CONFIG = {
  timeout: API_CONFIG.TIMEOUT,
  headers: DEFAULT_HEADERS,
  validateStatus: (status: number) => status < 500, // Don't throw for 4xx errors
};
