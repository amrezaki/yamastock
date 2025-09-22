import axios from 'axios';
import { getApiUrl } from '../config/api';
import authService from './authService';

const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
};

interface User {
  id: number;
  username: string;
  email: string;
  telephone: string;
  role: 'USER' | 'ADMIN';
  firstName: string;
  lastName: string;
  createdAt: string;
}

interface DashboardStats {
  totalUsers: number;
  adminUsers: number;
  regularUsers: number;
}

class AdminService {
  private async getAuthHeaders() {
    // Get token from auth service
    const token = await authService.getToken();
    if (!token) {
      throw new Error('User not authenticated');
    }
    return {
      ...DEFAULT_HEADERS,
      'Authorization': `Bearer ${token}`
    };
  }

  // Get all users
  async getAllUsers(): Promise<User[]> {
    try {
      // Utiliser l'endpoint public qui fonctionne
      const response = await axios.get(
        getApiUrl('/api/public/users'),
        { headers: DEFAULT_HEADERS }
      );
      // La réponse contient les utilisateurs dans response.data.users
      return response.data.users || [];
    } catch (error: any) {
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      throw new Error('Impossible de récupérer les utilisateurs');
    }
  }

  // Get user by ID
  async getUserById(id: number): Promise<User> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(
        getApiUrl(`/api/admin/users/${id}`),
        { headers }
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      throw new Error('Impossible de récupérer l\'utilisateur');
    }
  }

  // Update user role
  async updateUserRole(userId: number, role: 'USER' | 'ADMIN'): Promise<{ success: boolean; message: string }> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.put(
        getApiUrl(`/api/admin/users/${userId}/role`),
        { role },
        { headers }
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      throw new Error('Impossible de mettre à jour le rôle de l\'utilisateur');
    }
  }

  // Delete user
  async deleteUser(userId: number): Promise<{ success: boolean; message: string }> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.delete(
        getApiUrl(`/api/admin/users/${userId}`),
        { headers }
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      throw new Error('Impossible de supprimer l\'utilisateur');
    }
  }

  // Get dashboard statistics
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      // Calculer les statistiques à partir des utilisateurs récupérés
      const users = await this.getAllUsers();
      const totalUsers = users.length;
      const adminUsers = users.filter(user => user.role === 'ADMIN').length;
      const regularUsers = users.filter(user => user.role === 'USER').length;
      
      return {
        totalUsers,
        adminUsers,
        regularUsers
      };
    } catch (error: any) {
      if (error.response?.data) {
        throw new Error(error.response.data);
      }
      throw new Error('Impossible de récupérer les statistiques du tableau de bord');
    }
  }
}

export default new AdminService();
