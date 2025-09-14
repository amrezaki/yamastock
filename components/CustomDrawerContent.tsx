// components/CustomDrawerContent.tsx
import { Feather, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { DrawerContentComponentProps, DrawerContentScrollView } from '@react-navigation/drawer';
import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function CustomDrawerContent(props: DrawerContentComponentProps) {
  const { logout, user } = useAuth();

  const handleLogout = async () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        {
          text: 'Annuler',
          style: 'cancel',
        },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              console.error('Erreur lors de la déconnexion:', error);
            }
          },
        },
      ]
    );
  };

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1 }}>
      <View style={styles.header}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>Y</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.appName}>Yama</Text>
          {user && (
            <Text style={styles.userEmail}>{user.email}</Text>
          )}
        </View>
        <TouchableOpacity onPress={() => props.navigation.closeDrawer()} style={styles.closeBtn}>
          <Ionicons name="close" size={24} color="#888" />
        </TouchableOpacity>
      </View>
      <View style={styles.menu}>
        <DrawerItem
          label="Accueil"
          icon={<Ionicons name="home" size={22} color="#222" />}
          onPress={() => props.navigation.navigate('Home')}
        />
        <DrawerItem
          label="Gérer mon stock"
          icon={<MaterialIcons name="inventory-2" size={22} color="#222" />}
          onPress={() => props.navigation.navigate('StockManagement')}
        />
        <DrawerItem
          label="Mes commandes"
          icon={<MaterialIcons name="inventory" size={22} color="#222" />}
          onPress={() => props.navigation.navigate('Orders')}
        />
        <DrawerItem
          label="Paramètres"
          icon={<Feather name="settings" size={22} color="#222" />}
          onPress={() => props.navigation.navigate('Settings')}
        />
      </View>
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Feather name="log-out" size={20} color="#ef4444" />
        <Text style={styles.logoutText}>Déconnexion</Text>
      </TouchableOpacity>
    </DrawerContentScrollView>
  );
}

function DrawerItem({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      {icon}
      <Text style={styles.menuLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    position: 'relative',
  },
  logoCircle: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#7c3aed', alignItems: 'center', justifyContent: 'center',
  },
  logoText: { color: '#fff', fontWeight: 'bold', fontSize: 22 },
  appName: { marginLeft: 10, fontSize: 20, fontWeight: 'bold', color: '#7c3aed' },
  userInfo: {
    marginLeft: 10,
  },
  userEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  closeBtn: { position: 'absolute', right: 20, top: 20 },
  menu: { marginTop: 30 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14, paddingHorizontal: 24,
  },
  menuLabel: { marginLeft: 18, fontSize: 16, color: '#222', fontWeight: '500' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: 'auto', marginBottom: 30, marginLeft: 24,
  },
  logoutText: { color: '#ef4444', fontWeight: 'bold', marginLeft: 10, fontSize: 16 },
});
