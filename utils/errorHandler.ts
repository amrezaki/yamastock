// Utility function to handle API errors consistently
export const handleApiError = (error: any, defaultMessage: string = 'Une erreur est survenue'): string => {
  if (error.response?.data) {
    const errorData = error.response.data;
    
    // If it's already a string, return it
    if (typeof errorData === 'string') {
      return errorData;
    }
    
    // If it's an object with a message property
    if (errorData.message) {
      return errorData.message;
    }
    
    // If it's an object with an error property
    if (errorData.error) {
      return errorData.error;
    }
    
    // If it's an object with a status property (common in Spring Boot)
    if (errorData.status && errorData.status !== 200) {
      return errorData.message || `Erreur ${errorData.status}`;
    }
  }
  
  // Handle network errors
  if (error.code === 'ECONNABORTED') {
    return 'Délai d\'attente dépassé. Vérifiez votre connexion internet.';
  }
  
  if (!error.response) {
    return 'Erreur de connexion. Vérifiez votre connexion internet.';
  }
  
  // Handle HTTP status codes
  if (error.response.status === 401) {
    return 'Authentification requise. Veuillez vous connecter.';
  }
  
  if (error.response.status === 403) {
    return 'Accès refusé. Vous n\'avez pas les permissions nécessaires.';
  }
  
  if (error.response.status === 404) {
    return 'Ressource non trouvée.';
  }
  
  if (error.response.status >= 500) {
    return 'Erreur serveur. Veuillez réessayer plus tard.';
  }
  
  return defaultMessage;
};




