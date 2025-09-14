// Network utilities for better error handling and connection management

export interface NetworkError {
  code: string;
  message: string;
  isNetworkError: boolean;
  isTimeoutError: boolean;
  isServerError: boolean;
}

export const analyzeNetworkError = (error: any): NetworkError => {
  const isNetworkError = 
    error.code === 'NETWORK_ERROR' || 
    error.message?.includes('Network Error') ||
    error.message?.includes('ERR_NETWORK') ||
    error.message?.includes('ERR_INTERNET_DISCONNECTED');

  const isTimeoutError = 
    error.code === 'ECONNABORTED' ||
    error.message?.includes('timeout') ||
    error.message?.includes('TIMEOUT');

  const isServerError = 
    error.response?.status >= 500 ||
    error.message?.includes('Internal Server Error');

  return {
    code: error.code || 'UNKNOWN_ERROR',
    message: error.message || 'Erreur inconnue',
    isNetworkError,
    isTimeoutError,
    isServerError
  };
};

export const getErrorMessage = (error: any): string => {
  const networkError = analyzeNetworkError(error);
  
  if (networkError.isNetworkError) {
    return 'Erreur de connexion au serveur. Vérifiez votre connexion internet.';
  }
  
  if (networkError.isTimeoutError) {
    return 'Délai d\'attente dépassé. Le serveur met trop de temps à répondre.';
  }
  
  if (networkError.isServerError) {
    return 'Erreur du serveur. Veuillez réessayer plus tard.';
  }
  
  if (error.response?.data) {
    return error.response.data;
  }
  
  return 'Une erreur inattendue s\'est produite.';
};

export const isConnectedToInternet = async (): Promise<boolean> => {
  try {
    // Simple connectivity test with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch('https://api.yama-sn.com/api/public/products', {
      method: 'HEAD',
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    return response.ok;
  } catch (error) {
    return false;
  }
};

