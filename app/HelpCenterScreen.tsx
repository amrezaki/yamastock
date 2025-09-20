import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as Linking from 'expo-linking';
import { useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Header from '../components/Header';

interface HelpItemProps {
  title: string;
  description: string;
  icon: string;
  onPress?: () => void;
  expanded?: boolean;
  answer?: string;
  steps?: string[];
}

export default function HelpCenterScreen() {
  const navigation = useNavigation<any>();
  const [expandedItems, setExpandedItems] = useState<{ [key: string]: boolean }>({});
  const [showContactModal, setShowContactModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);

  const handleBack = () => {
    navigation.goBack();
  };

  const toggleExpanded = (itemKey: string) => {
    setExpandedItems(prev => ({
      ...prev,
      [itemKey]: !prev[itemKey]
    }));
  };

  const handleContactSupport = () => {
    setShowContactModal(true);
  };

  const handleCall = () => {
    Linking.openURL('tel:777064363').catch((err: any) => 
      Alert.alert('Erreur', 'Impossible d\'ouvrir l\'application téléphone')
    );
  };

  const handleEmail = () => {
    Linking.openURL('mailto:support@yama-sn.com?subject=Support Yama&body=Bonjour,').catch((err: any) => 
      Alert.alert('Erreur', 'Impossible d\'ouvrir l\'application email')
    );
  };

  const handleAbout = () => {
    setShowAboutModal(true);
  };

  const HelpItem = ({ title, description, icon, onPress, expanded, answer, steps }: HelpItemProps) => (
    <View style={styles.helpItemContainer}>
      <TouchableOpacity 
        style={styles.helpItem} 
        onPress={onPress || (() => {})}
      >
        <View style={styles.helpItemIcon}>
          <Ionicons name={icon as any} size={24} color="#7C3AED" />
        </View>
        <View style={styles.helpItemContent}>
          <Text style={styles.helpItemTitle}>{title}</Text>
          <Text style={styles.helpItemDescription}>{description}</Text>
        </View>
        {onPress ? (
          <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
        ) : (
          <Ionicons 
            name={expanded ? "chevron-up" : "chevron-down"} 
            size={20} 
            color="#9CA3AF" 
          />
        )}
      </TouchableOpacity>
      
      {expanded && answer && (
        <View style={styles.answerContainer}>
          <Text style={styles.answerText}>{answer}</Text>
          {steps && steps.length > 0 && (
            <View style={styles.stepsContainer}>
              {steps.map((step, index) => (
                <View key={index} style={styles.stepItem}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={{ marginTop: 40 }}>
        <Header onPressPanier={() => navigation.navigate('Cart')} />
      </View>
      
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Header avec bouton retour */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.pageTitle}>Centre d'aide</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Section de bienvenue */}
        <View style={styles.welcomeSection}>
          <View style={styles.welcomeIcon}>
            <Ionicons name="help-circle" size={48} color="#7C3AED" />
          </View>
          <Text style={styles.welcomeTitle}>Comment pouvons-nous vous aider ?</Text>
          <Text style={styles.welcomeDescription}>
            Trouvez rapidement les réponses à vos questions et apprenez à utiliser Yama efficacement.
          </Text>
        </View>

        {/* Section Guide d'utilisation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📚 Guide d'utilisation</Text>
          <View style={styles.sectionContent}>
            <HelpItem
              title="Premiers pas avec Yama"
              description="Découvrez les fonctionnalités de base de l'application"
              icon="play-circle"
              expanded={expandedItems['premiers-pas']}
              onPress={() => toggleExpanded('premiers-pas')}
              answer="Yama est votre assistant personnel pour la gestion de stock. Voici comment bien commencer :"
              steps={[
                "Connectez-vous avec vos identifiants",
                "Explorez l'écran d'accueil pour voir vos produits",
                "Utilisez le menu latéral pour naviguer entre les sections",
                "Configurez vos préférences dans les paramètres"
              ]}
            />
            <HelpItem
              title="Gestion du stock"
              description="Apprenez à ajouter, modifier et suivre vos produits"
              icon="cube"
              expanded={expandedItems['gestion-stock']}
              onPress={() => toggleExpanded('gestion-stock')}
              answer="La gestion de stock est le cœur de Yama. Voici comment l'utiliser efficacement :"
              steps={[
                "Allez dans 'Gérer mon stock' depuis le menu",
                "Touchez le bouton '+' pour ajouter un nouveau produit",
                "Renseignez le nom, prix d'achat, prix de vente et quantité",
                "Ajoutez une photo du produit si nécessaire",
                "Sauvegardez et votre produit apparaîtra dans la liste",
                "Modifiez les quantités en touchant sur un produit existant"
              ]}
            />
            <HelpItem
              title="Gestion des commandes"
              description="Comment créer et suivre vos commandes"
              icon="list"
              expanded={expandedItems['gestion-commandes']}
              onPress={() => toggleExpanded('gestion-commandes')}
              answer="Suivez vos ventes et commandes en temps réel :"
              steps={[
                "Accédez à 'Mes commandes' depuis le menu principal",
                "Consultez la liste de toutes vos commandes",
                "Touchez une commande pour voir les détails",
                "Suivez le statut : En attente, En cours, Livrée",
                "Générez des rapports de vente périodiques"
              ]}
            />
            <HelpItem
              title="Rapports et statistiques"
              description="Comprendre vos données de vente"
              icon="bar-chart"
              expanded={expandedItems['rapports']}
              onPress={() => toggleExpanded('rapports')}
              answer="Analysez vos performances avec les rapports détaillés :"
              steps={[
                "Allez dans 'Rapports de stock' depuis le menu",
                "Consultez les statistiques de vente par période",
                "Analysez les produits les plus vendus",
                "Surveillez les stocks faibles",
                "Exportez vos données si nécessaire"
              ]}
            />
          </View>
        </View>

        {/* Section Questions fréquentes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>❓ Questions fréquentes</Text>
          <View style={styles.sectionContent}>
            <HelpItem
              title="Comment ajouter un nouveau produit ?"
              description="Étapes détaillées pour ajouter un produit à votre stock"
              icon="add-circle"
              expanded={expandedItems['ajouter-produit']}
              onPress={() => toggleExpanded('ajouter-produit')}
              answer="Ajouter un produit dans Yama est très simple. Voici le processus complet :"
              steps={[
                "Ouvrez l'application et connectez-vous",
                "Touchez sur 'Gérer mon stock' dans le menu",
                "Appuyez sur le bouton '+' en bas à droite",
                "Remplissez le formulaire : nom, prix d'achat, prix de vente, quantité",
                "Optionnel : ajoutez une photo en touchant l'icône caméra",
                "Touchez 'Sauvegarder' pour ajouter le produit",
                "Votre produit apparaîtra immédiatement dans la liste"
              ]}
            />
            <HelpItem
              title="Comment modifier les quantités en stock ?"
              description="Mettre à jour les quantités de vos produits"
              icon="refresh"
              expanded={expandedItems['modifier-quantites']}
              onPress={() => toggleExpanded('modifier-quantites')}
              answer="La mise à jour des quantités se fait directement depuis la liste des produits :"
              steps={[
                "Allez dans 'Gérer mon stock'",
                "Trouvez le produit à modifier dans la liste",
                "Touchez sur le produit pour ouvrir les détails",
                "Modifiez la quantité dans le champ approprié",
                "Touchez 'Mettre à jour' pour sauvegarder",
                "La quantité sera mise à jour en temps réel"
              ]}
            />
            <HelpItem
              title="Comment suivre mes commandes ?"
              description="Voir l'état de vos commandes en temps réel"
              icon="eye"
              expanded={expandedItems['suivre-commandes']}
              onPress={() => toggleExpanded('suivre-commandes')}
              answer="Le suivi des commandes vous permet de voir l'état de vos ventes :"
              steps={[
                "Accédez à 'Mes commandes' depuis le menu principal",
                "Consultez la liste chronologique de vos commandes",
                "Chaque commande affiche : date, client, montant, statut",
                "Touchez une commande pour voir les détails complets",
                "Les statuts possibles : En attente, En cours, Livrée, Annulée",
                "Utilisez les filtres pour rechercher des commandes spécifiques"
              ]}
            />
            <HelpItem
              title="Comment générer des rapports ?"
              description="Créer et consulter vos rapports de vente"
              icon="document-text"
              expanded={expandedItems['generer-rapports']}
              onPress={() => toggleExpanded('generer-rapports')}
              answer="Les rapports vous aident à analyser vos performances commerciales :"
              steps={[
                "Allez dans 'Rapports de stock' depuis le menu",
                "Sélectionnez la période d'analyse (jour, semaine, mois)",
                "Consultez les statistiques : chiffre d'affaires, produits vendus",
                "Analysez les tendances et les produits populaires",
                "Identifiez les stocks faibles nécessitant un réapprovisionnement",
                "Exportez les données si nécessaire pour un archivage externe"
              ]}
            />
            <HelpItem
              title="Que faire si j'oublie mon mot de passe ?"
              description="Récupérer l'accès à votre compte"
              icon="key"
              expanded={expandedItems['mot-de-passe-oublie']}
              onPress={() => toggleExpanded('mot-de-passe-oublie')}
              answer="Si vous avez oublié votre mot de passe, voici comment procéder :"
              steps={[
                "Sur l'écran de connexion, touchez 'Mot de passe oublié'",
                "Entrez votre adresse email associée au compte",
                "Vérifiez votre boîte email pour le lien de réinitialisation",
                "Cliquez sur le lien reçu par email",
                "Créez un nouveau mot de passe sécurisé",
                "Connectez-vous avec vos nouveaux identifiants"
              ]}
            />
            <HelpItem
              title="Comment changer mes informations personnelles ?"
              description="Modifier votre profil utilisateur"
              icon="person"
              expanded={expandedItems['modifier-profil']}
              onPress={() => toggleExpanded('modifier-profil')}
              answer="Mettez à jour vos informations personnelles facilement :"
              steps={[
                "Allez dans 'Paramètres' depuis le menu",
                "Touchez sur 'Informations personnelles'",
                "Modifiez les champs souhaités (nom, email, téléphone)",
                "Touchez 'Sauvegarder' pour confirmer les modifications",
                "Vos nouvelles informations seront mises à jour immédiatement"
              ]}
            />
          </View>
        </View>

        {/* Section Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🆘 Support technique</Text>
          <View style={styles.sectionContent}>
            <HelpItem
              title="Contacter le support"
              description="777064363 • support@yama-sn.com"
              icon="call"
              onPress={handleContactSupport}
            />
            <HelpItem
              title="À propos de Yama"
              description="Version 1.0.0 • Informations sur l'application"
              icon="information-circle"
              onPress={handleAbout}
            />
            <HelpItem
              title="Signaler un problème"
              description="Décrivez le problème que vous rencontrez"
              icon="bug"
              onPress={() => Alert.alert('Support', 'Formulaire de signalement')}
            />
            <HelpItem
              title="Suggérer une amélioration"
              description="Partagez vos idées pour améliorer Yama"
              icon="bulb"
              onPress={() => Alert.alert('Suggestion', 'Formulaire de suggestion')}
            />
          </View>
        </View>

        {/* Section Informations */}
        <View style={styles.infoSection}>
          <View style={styles.infoCard}>
            <Ionicons name="time" size={20} color="#7C3AED" />
            <Text style={styles.infoText}>
              Heures d'ouverture : Lun-Ven 8h-18h, Sam 8h-14h
            </Text>
          </View>
          <View style={styles.infoCard}>
            <Ionicons name="globe" size={20} color="#7C3AED" />
            <Text style={styles.infoText}>
              Support disponible en français
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Modal Contact */}
      <Modal
        visible={showContactModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowContactModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIconContainer}>
                <Ionicons name="call" size={32} color="#7C3AED" />
              </View>
              <Text style={styles.modalTitle}>Contactez-nous</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowContactModal(false)}
              >
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalContent}>
              <Text style={styles.modalDescription}>
                Notre équipe de support est là pour vous aider. Choisissez votre méthode de contact préférée.
              </Text>
              
              <View style={styles.contactInfo}>
                <View style={styles.contactItem}>
                  <Ionicons name="call" size={20} color="#7C3AED" />
                  <Text style={styles.contactLabel}>Téléphone</Text>
                  <Text style={styles.contactValue}>777064363</Text>
                </View>
                
                <View style={styles.contactItem}>
                  <Ionicons name="mail" size={20} color="#7C3AED" />
                  <Text style={styles.contactLabel}>Email</Text>
                  <Text style={styles.contactValue}>support@yama-sn.com</Text>
                </View>
                
                <View style={styles.contactItem}>
                  <Ionicons name="time" size={20} color="#7C3AED" />
                  <Text style={styles.contactLabel}>Heures d'ouverture</Text>
                  <Text style={styles.contactValue}>Lun-Ven: 8h-18h, Sam: 8h-14h</Text>
                </View>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.callButton} onPress={handleCall}>
                  <Ionicons name="call" size={20} color="#FFFFFF" />
                  <Text style={styles.buttonText}>Appeler</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.emailButton} onPress={handleEmail}>
                  <Ionicons name="mail" size={20} color="#7C3AED" />
                  <Text style={styles.emailButtonText}>Envoyer un email</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal À propos */}
      <Modal
        visible={showAboutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowAboutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIconContainer}>
                <Ionicons name="information-circle" size={32} color="#7C3AED" />
              </View>
              <Text style={styles.modalTitle}>À propos de Yama</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowAboutModal(false)}
              >
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
              <View style={styles.aboutContent}>
                <View style={styles.appLogo}>
                  <View style={styles.logoCircle}>
                    <Text style={styles.logoText}>Y</Text>
                  </View>
                  <Text style={styles.appName}>Yama</Text>
                  <Text style={styles.appVersion}>Version 1.0.0</Text>
                </View>
                
                <Text style={styles.aboutDescription}>
                  Yama est une application de gestion de stock conçue spécialement pour les commerçants sénégalais. 
                  Gérez facilement vos produits, suivez vos ventes et optimisez votre inventaire.
                </Text>
                
                <View style={styles.featuresList}>
                  <Text style={styles.featuresTitle}>✨ Fonctionnalités principales :</Text>
                  <View style={styles.featureItem}>
                    <Ionicons name="cube" size={16} color="#7C3AED" />
                    <Text style={styles.featureText}>Gestion complète du stock</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Ionicons name="list" size={16} color="#7C3AED" />
                    <Text style={styles.featureText}>Suivi des commandes en temps réel</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Ionicons name="bar-chart" size={16} color="#7C3AED" />
                    <Text style={styles.featureText}>Rapports détaillés et statistiques</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Ionicons name="phone-portrait" size={16} color="#7C3AED" />
                    <Text style={styles.featureText}>Interface intuitive et moderne</Text>
                  </View>
                </View>
                
                <View style={styles.aboutFooter}>
                  <Text style={styles.footerText}>🌍 Développé au Sénégal</Text>
                  <Text style={styles.footerText}>© 2024 Yama. Tous droits réservés.</Text>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingTop: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  placeholder: {
    width: 40,
  },
  welcomeSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  welcomeIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  welcomeDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  sectionContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  helpItemContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  helpItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  helpItemIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  helpItemContent: {
    flex: 1,
  },
  helpItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  helpItemDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  infoSection: {
    marginBottom: 32,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 12,
    flex: 1,
  },
  answerContainer: {
    padding: 16,
    paddingTop: 0,
    backgroundColor: '#F8FAFC',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  answerText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
    marginBottom: 16,
  },
  stepsContainer: {
    marginTop: 8,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  modalTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContent: {
    padding: 20,
  },
  modalDescription: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
    marginBottom: 20,
    textAlign: 'center',
  },
  contactInfo: {
    marginBottom: 25,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginBottom: 10,
  },
  contactLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 12,
    marginRight: 8,
    minWidth: 80,
  },
  contactValue: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
    fontWeight: '600',
  },
  modalActions: {
    gap: 12,
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7C3AED',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3E8FF',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  emailButtonText: {
    color: '#7C3AED',
    fontSize: 16,
    fontWeight: '600',
  },
  // About modal styles
  aboutContent: {
    alignItems: 'center',
  },
  appLogo: {
    alignItems: 'center',
    marginBottom: 25,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 5,
  },
  appVersion: {
    fontSize: 16,
    color: '#6B7280',
  },
  aboutDescription: {
    fontSize: 16,
    color: '#4B5563',
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 25,
  },
  featuresList: {
    width: '100%',
    marginBottom: 25,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 15,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#4B5563',
    marginLeft: 12,
    flex: 1,
  },
  aboutFooter: {
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    width: '100%',
  },
  footerText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 5,
  },
});
