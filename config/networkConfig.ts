// Network configuration for development

// Get the appropriate base URL based on platform
export const getBaseUrl = (): string => {
  // Use production domain for all platforms
  return 'https://api.yama-sn.com';
};

// Alternative URLs to try if domain doesn't work
export const FALLBACK_IPS = [
  'https://api.yama-sn.com',
  'http://51.91.255.210',
  'http://localhost:8082',
  'http://127.0.0.1:8082',
  'http://192.168.1.14:8082',
];

// Network timeout configuration
export const NETWORK_CONFIG = {
  timeout: 15000, // 15 seconds
  retries: 3,
  retryDelay: 1000, // 1 second between retries
};

// Test server connectivity
export const testServerConnection = async (): Promise<boolean> => {
  try {
    console.log('🔍 [NETWORK] Test de connexion au serveur...');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    // Some servers/proxies may not support HEAD reliably; use GET with minimal size
    const response = await fetch('https://api.yama-sn.com/api/public/products?page=0&size=1', {
      method: 'GET',
      signal: controller.signal,
      headers: { 'Accept': 'application/json' },
    });
    clearTimeout(timeoutId);
    const isConnected = response.ok;
    console.log('🔍 [NETWORK] Serveur accessible:', isConnected);
    return isConnected;
  } catch (error) {
    console.error('❌ [NETWORK] Erreur de connexion:', error);
    return false;
  }
};




