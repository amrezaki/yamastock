import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { AXIOS_CONFIG, DEFAULT_HEADERS, getApiUrl } from '../config/api';
import { testServerConnection } from '../config/networkConfig';

// Types for authentication
export interface LoginRequest {
  email: string;
  password: string;
  username?: string; // Optional username for login
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  telephone: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  telephone: string;
  role: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// Token storage keys
const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user_data';

class AuthService {
  // Login user
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      console.log('🔐 [AUTH] Tentative de connexion...');
      
      // Test server connectivity first
      const isServerReachable = await testServerConnection();
      if (!isServerReachable) {
        throw new Error('Serveur inaccessible. Vérifiez votre connexion internet et réessayez.');
      }
      
      console.log('🔐 [AUTH] URL:', getApiUrl('/api/auth/login'));
      
      const response = await axios.post(
        getApiUrl('/api/auth/login'),
        {
          username: credentials.username || credentials.email, // Send username for login
          password: credentials.password
        },
        AXIOS_CONFIG
      );
      
      console.log('✅ [AUTH] Réponse du serveur:', response.status);
      const authData = response.data;
      
      // Debug: Afficher la structure complète de la réponse
      console.log('🔍 [AUTH] Structure de la réponse:', JSON.stringify(authData, null, 2));
      console.log('🔍 [AUTH] Token présent:', !!authData.token);
      console.log('🔍 [AUTH] Clés disponibles:', Object.keys(authData));
      
      if (!authData.token) {
        console.error('❌ [AUTH] Token manquant. Réponse complète:', authData);
        throw new Error('Token manquant dans la réponse du serveur');
      }
      
      // Store token and user data securely
      await this.storeToken(authData.token);
      await this.storeUser(authData);
      
      console.log('✅ [AUTH] Connexion réussie pour:', authData.username);
      return authData;
    } catch (error: any) {
      console.error('❌ [AUTH] Erreur de connexion:', error.message);
      console.error('❌ [AUTH] Détails:', error.response?.data || error.message);
      
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
        throw new Error('Erreur de connexion au serveur. Vérifiez votre connexion internet.');
      }
      if (error.message.includes('Serveur inaccessible')) {
        throw error; // Re-throw server unreachable error
      }
      throw new Error('Échec de la connexion. Veuillez réessayer.');
    }
  }

  // Register user (without auto-login)
  async register(userData: RegisterRequest): Promise<{ success: boolean; message: string }> {
    try {
      console.log('📝 [AUTH] Tentative d\'inscription...');
      // Generate username from email (take part before @)
      const username = userData.email.split('@')[0];
      
      const response = await axios.post(
        getApiUrl('/api/auth/register'),
        {
          username: username,
          email: userData.email,
          password: userData.password,
          firstName: userData.firstName,
          lastName: userData.lastName,
          telephone: userData.telephone
        },
        AXIOS_CONFIG
      );
      
      console.log('✅ [AUTH] Inscription réussie');
      // Don't store token or user data - user needs to login separately
      return { success: true, message: 'Inscription réussie ! Veuillez vous connecter avec vos identifiants.' };
    } catch (error: any) {
      console.error('❌ [AUTH] Erreur d\'inscription:', error.message);
      console.error('❌ [AUTH] Détails:', error.response?.data || error.message);
      
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
        throw new Error('Erreur de connexion au serveur. Vérifiez votre connexion internet.');
      }
      throw new Error('Échec de l\'inscription. Veuillez réessayer.');
    }
  }

  // Logout user
  async logout(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    try {
      const token = await this.getToken();
      return !!token;
    } catch (error) {
      return false;
    }
  }

  // Get stored token
  async getToken(): Promise<string | null> {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      console.log('🔍 [DEBUG] Token récupéré depuis SecureStore:', token ? token.substring(0, 50) + '...' : 'null');
      return token;
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  // Get stored user data
  async getUser(): Promise<AuthResponse | null> {
    try {
      const userData = await SecureStore.getItemAsync(USER_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  }

  // Store token securely
  private async storeToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } catch (error) {
      console.error('Error storing token:', error);
    }
  }

  // Store user data securely
  private async storeUser(user: AuthResponse): Promise<void> {
    try {
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Error storing user data:', error);
    }
  }

  // Refresh token (if needed in the future)
  async refreshToken(): Promise<string | null> {
    // This would typically make a request to refresh the token
    // For now, we'll just return the current token
    return await this.getToken();
  }

  // Change password
  async changePassword(request: ChangePasswordRequest): Promise<{ success: boolean; message: string }> {
    try {
      const token = await this.getToken();
      if (!token) {
        throw new Error('User not authenticated');
      }

      const response = await axios.post(
        getApiUrl('/api/auth/change-password'),
        request,
        {
          headers: {
            ...DEFAULT_HEADERS,
            'Authorization': `Bearer ${token}`
          }
        }
      );

      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      throw new Error('Impossible de changer le mot de passe');
    }
  }
}

export default new AuthService();
