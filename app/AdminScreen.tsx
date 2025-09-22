import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import {
    Alert,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useAuth } from '../context/AuthContext';
import adminService from '../services/adminService';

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

export default function AdminScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      Alert.alert('Accès refusé', 'Vous devez être administrateur pour accéder à cette page.');
      navigation.goBack();
      return;
    }
    loadData();
  }, []);

  // Rafraîchir automatiquement toutes les 30 secondes
  useEffect(() => {
    const interval = setInterval(() => {
      if (!loading && !refreshing) {
        loadData();
      }
    }, 30000); // 30 secondes

    return () => clearInterval(interval);
  }, [loading, refreshing]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersData, statsData] = await Promise.all([
        adminService.getAllUsers(),
        adminService.getDashboardStats()
      ]);
      setUsers(usersData);
      setStats(statsData);
      setLastUpdate(new Date());
      console.log('✅ Données chargées:', usersData.length, 'utilisateurs');
    } catch (error: any) {
      console.error('❌ Erreur lors du chargement:', error.message);
      Alert.alert('Erreur', error.message || 'Impossible de charger les données');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleUpdateRole = async (userId: number, newRole: 'USER' | 'ADMIN') => {
    try {
      await adminService.updateUserRole(userId, newRole);
      Alert.alert('Succès', 'Rôle mis à jour avec succès');
      loadData(); // Reload data
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Impossible de mettre à jour le rôle');
    }
  };

  const handleDeleteUser = (userToDelete: User) => {
    Alert.alert(
      'Confirmer la suppression',
      `Êtes-vous sûr de vouloir supprimer l'utilisateur "${userToDelete.username}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await adminService.deleteUser(userToDelete.id);
              Alert.alert('Succès', 'Utilisateur supprimé avec succès');
              loadData(); // Reload data
            } catch (error: any) {
              Alert.alert('Erreur', error.message || 'Impossible de supprimer l\'utilisateur');
            }
          }
        }
      ]
    );
  };

  const showRoleUpdateDialog = (user: User) => {
    Alert.alert(
      'Modifier le rôle',
      `Choisir le nouveau rôle pour ${user.username}`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Utilisateur',
          onPress: () => handleUpdateRole(user.id, 'USER')
        },
        {
          text: 'Administrateur',
          onPress: () => handleUpdateRole(user.id, 'ADMIN')
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Administration</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Administration</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Dashboard Stats */}
        {stats && (
          <View style={styles.statsContainer}>
            <Text style={styles.sectionTitle}>Statistiques</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.totalUsers}</Text>
                <Text style={styles.statLabel}>Total Utilisateurs</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.adminUsers}</Text>
                <Text style={styles.statLabel}>Administrateurs</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.regularUsers}</Text>
                <Text style={styles.statLabel}>Utilisateurs</Text>
              </View>
            </View>
          </View>
        )}

        {/* Users List */}
        <View style={styles.usersContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Gestion des Utilisateurs ({users.length})</Text>
            <TouchableOpacity 
              style={styles.refreshButton} 
              onPress={onRefresh}
              disabled={refreshing}
            >
              <Ionicons 
                name={refreshing ? "refresh" : "refresh-outline"} 
                size={20} 
                color="#7c3aed" 
              />
            </TouchableOpacity>
          </View>
          {lastUpdate && (
            <Text style={styles.lastUpdateText}>
              Dernière mise à jour: {lastUpdate.toLocaleTimeString()}
            </Text>
          )}
          {users.map((user: any) => (
            <View key={user.id} style={styles.userCard}>
              <View style={styles.userInfo}>
                <View style={styles.userHeader}>
                  <Text style={styles.userName}>{user.username}</Text>
                  <View style={[
                    styles.roleBadge,
                    { backgroundColor: user.role === 'ADMIN' ? '#ef4444' : '#10b981' }
                  ]}>
                    <Text style={styles.roleText}>{user.role}</Text>
                  </View>
                </View>
                <Text style={styles.userEmail}>{user.email}</Text>
                {user.telephone && (
                  <Text style={styles.userPhone}>{user.telephone}</Text>
                )}
                <Text style={styles.userDate}>
                  Créé le: {new Date(user.createdAt).toLocaleDateString()}
                </Text>
              </View>
              
              <View style={styles.userActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => showRoleUpdateDialog(user)}
                >
                  <Ionicons name="person-circle-outline" size={20} color="#7c3aed" />
                  <Text style={styles.actionText}>Rôle</Text>
                </TouchableOpacity>
                
                {user.role !== 'ADMIN' && (
                  <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDeleteUser(user)}
                  >
                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                    <Text style={[styles.actionText, styles.deleteText]}>Supprimer</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  lastUpdateText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  refreshButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#7c3aed',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  usersContainer: {
    marginBottom: 24,
  },
  userCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  userInfo: {
    marginBottom: 12,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  userPhone: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  userDate: {
    fontSize: 12,
    color: '#999',
  },
  userActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
  },
  actionText: {
    fontSize: 14,
    color: '#7c3aed',
    marginLeft: 4,
  },
  deleteButton: {
    backgroundColor: '#fef2f2',
  },
  deleteText: {
    color: '#ef4444',
  },
});
