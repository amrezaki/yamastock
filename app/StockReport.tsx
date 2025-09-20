import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import stockService from '../services/stockService';
import { formatPrice } from '../utils/formatPrice';

interface Product {
  id: number;
  name: string;
  description: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  imageUrl?: string;
  category: string;
  totalSold: number;
  totalRevenue: number;
  userId: number;
  salesHistory?: Array<{
    date: string;
    quantity: number;
    revenue: number;
  }>;
}

export default function StockReport() {
  const { user } = useAuth();
  const navigation = useNavigation<any>();
  const [products, setProducts] = useState([] as Product[]);
  const [filteredProducts, setFilteredProducts] = useState([] as Product[]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateFilterMode, setDateFilterMode] = useState('all' as 'all' | 'specific');

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const stockProducts = await stockService.getMyStockProducts();
      
      // Mapper les données de l'API vers le format de l'application
      const mappedProducts = stockProducts.map((product: any) => ({
        ...product,
        stock: product.stockQuantity || product.stock || 0,
        totalSold: product.totalSold || 0,
        totalRevenue: product.totalRevenue || 0,
        salesHistory: product.salesHistory || [],
      }));
      
      // Charger les modifications locales (ventes) pour appliquer les changements
      const localModifications = await AsyncStorage.getItem(`stock_modifications_${user?.id}`);
      let finalProducts = mappedProducts;
      
      if (localModifications) {
        const modifications = JSON.parse(localModifications);
        console.log('Modifications locales trouvées dans le rapport:', modifications);
        
        // Appliquer les modifications locales aux produits de l'API
        finalProducts = mappedProducts.map((product: Product) => {
          const modification = modifications[product.id];
          if (modification) {
            return {
              ...product,
              stock: modification.stock,
              totalSold: modification.totalSold,
              totalRevenue: modification.totalRevenue,
            };
          }
          return product;
        });
      }
      
      setProducts(finalProducts);
      setFilteredProducts(finalProducts);
    } catch (error) {
      console.error('Erreur lors de la récupération des produits:', error);
      Alert.alert('Erreur', 'Impossible de charger les données du rapport');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    filterProductsByDate();
  }, [products, selectedDate, dateFilterMode]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  };

  const goBack = () => {
    navigation.navigate('StockManagement');
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setSelectedDate(selectedDate);
    }
  };

  const toggleDateFilter = () => {
    setDateFilterMode((prev: 'all' | 'specific') => prev === 'all' ? 'specific' : 'all');
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const filterProductsByDate = async () => {
    if (dateFilterMode === 'all') {
      setFilteredProducts(products);
      return;
    }

    try {
      const selectedDateStr = selectedDate.toISOString().split('T')[0];
      console.log('📅 [REPORT] Filtrage par date:', selectedDateStr);
      
      // Récupérer les ventes pour la date sélectionnée
      const salesForDate = await stockService.getSalesForDate(selectedDateStr);
      console.log('📊 [REPORT] Ventes trouvées pour cette date:', salesForDate);
      
      // Créer un map des ventes par produit pour cette date
      const salesByProduct = salesForDate.reduce((acc: any, sale: any) => {
        if (!acc[sale.productId]) {
          acc[sale.productId] = {
            totalSold: 0,
            totalRevenue: 0
          };
        }
        acc[sale.productId].totalSold += sale.quantity;
        acc[sale.productId].totalRevenue += sale.revenue;
        return acc;
      }, {});
      
      // Appliquer les ventes de la date sélectionnée aux produits
      const filtered = products.map((product: Product) => {
        const salesData = salesByProduct[product.id];
        if (salesData) {
          return {
            ...product,
            totalSold: salesData.totalSold,
            totalRevenue: salesData.totalRevenue,
          };
        } else {
          // Si pas de ventes pour cette date, mettre à zéro
          return {
            ...product,
            totalSold: 0,
            totalRevenue: 0,
          };
        }
      });

      setFilteredProducts(filtered);
      console.log('✅ [REPORT] Produits filtrés par date:', filtered.length);
    } catch (error) {
      console.error('❌ [REPORT] Erreur filtrage par date:', error);
      // En cas d'erreur, afficher les produits sans filtrage
      setFilteredProducts(products);
    }
  };

  // Calculer les statistiques globales basées sur les produits filtrés
  const totalSales = filteredProducts.reduce((sum: number, p: Product) => sum + p.totalSold, 0);
  const totalRevenue = filteredProducts.reduce((sum: number, p: Product) => sum + p.totalRevenue, 0);
  const totalProfit = filteredProducts.reduce((sum: number, p: Product) => 
    sum + (p.totalRevenue - (p.purchasePrice * p.totalSold)), 0);
  const totalStock = filteredProducts.reduce((sum: number, p: Product) => sum + p.stock, 0);

  // Grouper par catégorie basé sur les produits filtrés
  const categoryStats = filteredProducts.reduce((acc: any, product: Product) => {
    const category = product.category || 'Sans catégorie';
    if (!acc[category]) {
      acc[category] = {
        name: category,
        totalSold: 0,
        totalRevenue: 0,
        totalProfit: 0,
        totalStock: 0,
        productCount: 0
      };
    }
    acc[category].totalSold += product.totalSold;
    acc[category].totalRevenue += product.totalRevenue;
    acc[category].totalProfit += (product.totalRevenue - (product.purchasePrice * product.totalSold));
    acc[category].totalStock += product.stock;
    acc[category].productCount += 1;
    return acc;
  }, {});

  const categoryList = Object.values(categoryStats);

  const renderProductItem = ({ item }: { item: Product }) => {
    const profit = item.totalRevenue - (item.purchasePrice * item.totalSold);
    const profitMargin = item.totalSold > 0 ? (profit / item.totalRevenue * 100) : 0;
    
    return (
      <View style={styles.productReportCard}>
        <View style={styles.productHeader}>
          <Ionicons name="cube-outline" size={24} color="#7c3aed" />
          <Text style={styles.productReportName}>{item.name}</Text>
        </View>
        <View style={styles.productReportDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="trending-up" size={16} color="#10b981" />
            <Text style={styles.productReportText}>
              Vendu: {item.totalSold.toLocaleString('fr-FR')} unités
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="cash" size={16} color="#3b82f6" />
            <Text style={styles.productReportText}>
              Revenus: {formatPrice(item.totalRevenue)}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons 
              name={profit >= 0 ? "trending-up" : "trending-down"} 
              size={16} 
              color={profit >= 0 ? "#10b981" : "#ef4444"} 
            />
            <Text style={[
              styles.productReportText,
              { color: profit >= 0 ? "#10b981" : "#ef4444" }
            ]}>
              Bénéfice: {formatPrice(profit)} ({profitMargin.toFixed(1)}%)
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="cube" size={16} color="#8b5cf6" />
            <Text style={styles.productReportText}>
              Stock restant: {item.stock.toLocaleString('fr-FR')} unités
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="grid" size={16} color="#64748b" />
            <Text style={styles.productReportText}>
              Catégorie: {item.category || 'Sans catégorie'}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderCategoryItem = ({ item }: { item: any }) => (
    <View style={styles.categoryReportCard}>
      <View style={styles.categoryHeader}>
        <Ionicons name="grid" size={24} color="#7c3aed" />
        <Text style={styles.categoryReportName}>{item.name}</Text>
      </View>
      <View style={styles.categoryDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="cube" size={16} color="#64748b" />
          <Text style={styles.categoryReportText}>
            Produits: {item.productCount.toLocaleString('fr-FR')}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="trending-up" size={16} color="#10b981" />
          <Text style={styles.categoryReportText}>
            Vendu: {item.totalSold.toLocaleString('fr-FR')} unités
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="cash" size={16} color="#3b82f6" />
          <Text style={styles.categoryReportText}>
            Revenus: {formatPrice(item.totalRevenue)}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons 
            name={item.totalProfit >= 0 ? "trending-up" : "trending-down"} 
            size={16} 
            color={item.totalProfit >= 0 ? "#10b981" : "#ef4444"} 
          />
          <Text style={[
            styles.categoryReportText,
            { color: item.totalProfit >= 0 ? "#10b981" : "#ef4444" }
          ]}>
            Bénéfice: {formatPrice(item.totalProfit)}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="cube" size={16} color="#8b5cf6" />
          <Text style={styles.categoryReportText}>
            Stock: {item.totalStock.toLocaleString('fr-FR')} unités
          </Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={goBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#7c3aed" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Rapport Détaillé</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.loadingContainer}>
          <Ionicons name="analytics" size={64} color="#7c3aed" />
          <Text style={styles.loadingText}>Chargement du rapport...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#7c3aed" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rapport Détaillé</Text>
        <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
          <Ionicons name="refresh" size={24} color="#7c3aed" />
        </TouchableOpacity>
      </View>

      {/* Contrôles de filtrage par date */}
      <View style={styles.dateFilterContainer}>
        <View style={styles.dateFilterHeader}>
          <Ionicons name="calendar" size={20} color="#7c3aed" />
          <Text style={styles.dateFilterTitle}>Filtrage par date</Text>
        </View>
        
        <View style={styles.dateFilterOptions}>
          <TouchableOpacity
            style={[
              styles.dateFilterOption,
              dateFilterMode === 'all' && styles.dateFilterOptionActive
            ]}
            onPress={() => setDateFilterMode('all')}
          >
            <Ionicons 
              name="list" 
              size={16} 
              color={dateFilterMode === 'all' ? '#fff' : '#7c3aed'} 
            />
            <Text style={[
              styles.dateFilterOptionText,
              dateFilterMode === 'all' && styles.dateFilterOptionTextActive
            ]}>
              Toutes les dates
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.dateFilterOption,
              dateFilterMode === 'specific' && styles.dateFilterOptionActive
            ]}
            onPress={toggleDateFilter}
          >
            <Ionicons 
              name="calendar-outline" 
              size={16} 
              color={dateFilterMode === 'specific' ? '#fff' : '#7c3aed'} 
            />
            <Text style={[
              styles.dateFilterOptionText,
              dateFilterMode === 'specific' && styles.dateFilterOptionTextActive
            ]}>
              Date spécifique
            </Text>
          </TouchableOpacity>
        </View>
        
        {dateFilterMode === 'specific' && (
          <View style={styles.datePickerContainer}>
            <TouchableOpacity
              style={styles.datePickerButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Ionicons name="calendar" size={20} color="#7c3aed" />
              <Text style={styles.datePickerText}>
                {formatDate(selectedDate)}
              </Text>
              <Ionicons name="chevron-down" size={16} color="#7c3aed" />
            </TouchableOpacity>
            
            {showDatePicker && (
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display="default"
                onChange={handleDateChange}
                maximumDate={new Date()}
              />
            )}
          </View>
        )}
      </View>

      <FlatList
        data={[
          { type: 'summary', key: 'summary' },
          { type: 'categories', key: 'categories', data: categoryList },
          { type: 'products', key: 'products', data: filteredProducts }
        ]}
        renderItem={({ item }: { item: any }) => {
          if (item.type === 'summary') {
            return (
              <View style={styles.reportSection}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="analytics" size={28} color="#7c3aed" />
                  <Text style={styles.reportSectionTitle}>Résumé Global</Text>
                </View>
                <View style={styles.reportCard}>
                  <View style={styles.reportCardLeft}>
                    <Ionicons name="trending-up" size={24} color="#10b981" />
                    <Text style={styles.reportLabel}>Total des ventes</Text>
                  </View>
                  <Text style={[styles.reportValue, { color: '#10b981' }]}>{totalSales.toLocaleString('fr-FR')} unités</Text>
                </View>
                <View style={styles.reportCard}>
                  <View style={styles.reportCardLeft}>
                    <Ionicons name="cash" size={24} color="#3b82f6" />
                    <Text style={styles.reportLabel}>Revenus totaux</Text>
                  </View>
                  <Text style={[styles.reportValue, { color: '#3b82f6' }]}>{formatPrice(totalRevenue)}</Text>
                </View>
                <View style={styles.reportCard}>
                  <View style={styles.reportCardLeft}>
                    <Ionicons name="wallet" size={24} color="#f59e0b" />
                    <Text style={styles.reportLabel}>Bénéfice total</Text>
                  </View>
                  <Text style={[styles.reportValue, { color: '#f59e0b' }]}>{formatPrice(totalProfit)}</Text>
                </View>
                <View style={styles.reportCard}>
                  <View style={styles.reportCardLeft}>
                    <Ionicons name="cube" size={24} color="#8b5cf6" />
                    <Text style={styles.reportLabel}>Stock total</Text>
                  </View>
                  <Text style={[styles.reportValue, { color: '#8b5cf6' }]}>{totalStock.toLocaleString('fr-FR')} unités</Text>
                </View>
              </View>
            );
          }

          if (item.type === 'categories') {
            return (
              <View style={styles.reportSection}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="grid" size={28} color="#7c3aed" />
                  <Text style={styles.reportSectionTitle}>Rapport par Catégorie</Text>
                </View>
                <FlatList
                  data={item.data}
                  renderItem={renderCategoryItem}
                  keyExtractor={(category: any) => `category-${category.name}`}
                  scrollEnabled={false}
                />
              </View>
            );
          }

          if (item.type === 'products') {
            return (
              <View style={styles.reportSection}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="list" size={28} color="#7c3aed" />
                  <Text style={styles.reportSectionTitle}>Rapport par Produit</Text>
                </View>
                <FlatList
                  data={item.data}
                  renderItem={renderProductItem}
                  keyExtractor={(product: Product) => `product-${product.id}`}
                  scrollEnabled={false}
                />
              </View>
            );
          }

          return null;
        }}
        keyExtractor={(item: any) => item.key}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={true}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    elevation: 4,
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  backButton: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1e293b',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
    letterSpacing: 0.5,
  },
  headerRight: {
    width: 40,
  },
  refreshButton: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#7c3aed',
    borderWidth: 1,
    borderColor: '#6d28d9',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    fontSize: 18,
    color: '#64748b',
    fontWeight: '500',
    marginTop: 16,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  reportSection: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 12,
  },
  reportSectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    letterSpacing: 0.3,
  },
  reportCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    minHeight: 60,
  },
  reportCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  reportLabel: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
    flex: 1,
    marginRight: 8,
  },
  reportValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    letterSpacing: 0.3,
    flexShrink: 1,
    textAlign: 'right',
  },
  productReportCard: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  productHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  productReportName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    letterSpacing: 0.3,
    flex: 1,
  },
  productReportDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  productReportText: {
    fontSize: 15,
    color: '#64748b',
    lineHeight: 22,
    fontWeight: '500',
    flex: 1,
  },
  categoryReportCard: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  categoryReportName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    letterSpacing: 0.3,
    flex: 1,
  },
  categoryDetails: {
    gap: 8,
  },
  categoryReportText: {
    fontSize: 15,
    color: '#64748b',
    lineHeight: 22,
    fontWeight: '500',
    flex: 1,
  },
  // Styles pour le filtrage par date
  dateFilterContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  dateFilterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  dateFilterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  dateFilterOptions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  dateFilterOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#fff',
    gap: 6,
  },
  dateFilterOptionActive: {
    backgroundColor: '#7c3aed',
    borderColor: '#6d28d9',
  },
  dateFilterOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#7c3aed',
  },
  dateFilterOptionTextActive: {
    color: '#fff',
  },
  datePickerContainer: {
    marginTop: 8,
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 8,
  },
  datePickerText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#1e293b',
    textAlign: 'center',
  },
});
