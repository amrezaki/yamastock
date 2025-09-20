import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as Linking from 'expo-linking';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';

interface SettingItemProps {
  title: string;
  subtitle?: string;
  onPress?: () => void;
  showArrow?: boolean;
  showToggle?: boolean;
  toggleValue?: boolean;
  onToggleChange?: (value: boolean) => void;
}

interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
}

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const [darkMode, setDarkMode] = useState(false);


  const showUserInfo = () => {
    if (user) {
      Alert.alert(
        'Informations personnelles',
        `Nom d'utilisateur: ${user.username}\nEmail: ${user.email}\nTéléphone: ${user.telephone || 'Non renseigné'}\nRôle: ${user.role}`,
        [{ text: 'OK' }]
      );
    }
  };

  const showHelpCenter = () => {
    navigation.navigate('HelpCenter' as never);
  };

  const showContact = () => {
    const phoneNumber = '777064363';
    const email = 'support@yama-sn.com';
    
    Alert.alert(
      'Contactez-nous',
      '📞 Téléphone : 777064363\n' +
      '📧 Email : support@yama-sn.com\n\n' +
      '🕒 Heures d\'ouverture :\n' +
      'Lundi - Vendredi : 8h00 - 18h00\n' +
      'Samedi : 8h00 - 14h00\n\n' +
      'Nous sommes là pour vous aider !',
      [
        { 
          text: 'Appeler', 
          onPress: () => {
            Linking.openURL(`tel:${phoneNumber}`).catch((err: any) => 
              Alert.alert('Erreur', 'Impossible d\'ouvrir l\'application téléphone')
            );
          }
        },
        { 
          text: 'Envoyer un email', 
          onPress: () => {
            Linking.openURL(`mailto:${email}?subject=Support Yama&body=Bonjour,`).catch((err: any) => 
              Alert.alert('Erreur', 'Impossible d\'ouvrir l\'application email')
            );
          }
        },
        { text: 'Fermer', style: 'cancel' }
      ]
    );
  };

  const showAbout = () => {
    Alert.alert(
      'À propos de Yama',
      '🏪 Yama - Gestion de Stock\n' +
      'Version 1.0.0\n\n' +
      'Yama est une application de gestion de stock conçue spécialement pour les commerçants sénégalais. ' +
      'Gérez facilement vos produits, suivez vos ventes et optimisez votre inventaire.\n\n' +
      '✨ Fonctionnalités :\n' +
      '• Gestion complète du stock\n' +
      '• Suivi des commandes\n' +
      '• Rapports détaillés\n' +
      '• Interface intuitive\n\n' +
      '🌍 Développé au Sénégal\n' +
      '© 2024 Yama. Tous droits réservés.',
      [{ text: 'OK' }]
    );
  };

  const handleChangePassword = () => {
    navigation.navigate('ChangePassword' as never);
  };

  const handleAdminAccess = () => {
    navigation.navigate('Admin' as never);
  };

  const SettingItem = ({ title, subtitle, onPress, showArrow = true, showToggle = false, toggleValue = false, onToggleChange }: SettingItemProps) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress} disabled={showToggle}>
      <View style={styles.settingContent}>
        <View>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
                 {showToggle ? (
           <TouchableOpacity
             onPress={() => onToggleChange && onToggleChange(!toggleValue)}
             style={[
               styles.toggleButton,
               { backgroundColor: toggleValue ? '#7c3aed' : '#e5e7eb' }
             ]}
           >
             <View style={[
               styles.toggleThumb,
               { transform: [{ translateX: toggleValue ? 20 : 0 }] }
             ]} />
           </TouchableOpacity>
         ) : showArrow ? (
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        ) : null}
      </View>
    </TouchableOpacity>
  );

  const SettingsSection = ({ title, children }: SettingsSectionProps) => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={{ marginTop: 40 }}>
        <Header onPressPanier={() => navigation.navigate('Cart')} />
      </View>
      
      <ScrollView style={styles.scrollContainer}>
        <Text style={styles.pageTitle}>Paramètres</Text>
        
        {/* User Profile Section */}
        {user && (
          <View style={styles.profileSection}>
            <View style={styles.profileHeader}>
              <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>
                  {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
                </Text>
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{user.username}</Text>
                <Text style={styles.profileEmail}>{user.email}</Text>
                {user.telephone && (
                  <Text style={styles.profilePhone}>{user.telephone}</Text>
                )}
              </View>
            </View>
          </View>
        )}
        
        {/* Account Section */}
        <SettingsSection title="Compte">
          <SettingItem
            title="Informations personnelles"
            subtitle={user ? `${user.username} • ${user.email}` : "Nom, email, téléphone"}
            onPress={showUserInfo}
          />
          <SettingItem
            title="Adresses"
            subtitle="Adresses de livraison et facturation"
            onPress={() => Alert.alert('Info', 'Adresses')}
          />
          <SettingItem
            title="Mot de passe"
            subtitle="Modifier votre mot de passe"
            onPress={handleChangePassword}
          />
        </SettingsSection>

        {/* Admin Section - Only for admin users */}
        {user?.role === 'ADMIN' && (
          <SettingsSection title="Administration">
            <SettingItem
              title="Gestion des utilisateurs"
              subtitle="Gérer les rôles et supprimer des utilisateurs"
              onPress={handleAdminAccess}
            />
          </SettingsSection>
        )}

        {/* Preferences Section */}
        <SettingsSection title="Préférences">
          <SettingItem
            title="Notifications"
            subtitle="Gérer les notifications"
            onPress={() => Alert.alert('Info', 'Notifications')}
          />
          <SettingItem
            title="Langue"
            subtitle="Français"
            onPress={() => Alert.alert('Info', 'Langue')}
          />
          <SettingItem
            title="Mode sombre"
            showToggle={true}
            toggleValue={darkMode}
            onToggleChange={setDarkMode}
            showArrow={false}
          />
        </SettingsSection>

        {/* Help Section */}
        <SettingsSection title="Aide">
          <SettingItem
            title="Centre d'aide"
            subtitle="Guide d'utilisation et FAQ"
            onPress={showHelpCenter}
          />
          <SettingItem
            title="Contactez-nous"
            subtitle="777064363 • support@yama-sn.com"
            onPress={showContact}
          />
          <SettingItem
            title="À propos"
            subtitle="Version 1.0.0 • Yama Gestion de Stock"
            onPress={showAbout}
          />
        </SettingsSection>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  scrollContainer: {
    flex: 1,
    padding: 16,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    color: '#111',
  },
  profileSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#7c3aed',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 2,
  },
  profilePhone: {
    fontSize: 14,
    color: '#6b7280',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  sectionHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  settingItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  settingContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  toggleButton: {
    width: 50,
    height: 30,
    borderRadius: 15,
    padding: 2,
    justifyContent: 'center',
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
});
