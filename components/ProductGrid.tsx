import { FontAwesome5 } from '@expo/vector-icons';
import { Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const products = [
  { id: '1', name: 'Tacos Poulet', icon: 'hamburger' },
  { id: '2', name: 'Tacos Viande', icon: 'hotdog' },
  { id: '3', name: 'Tacos Mixte', icon: 'pizza-slice' },
  { id: '4', name: 'Tacos Poisson', icon: 'fish' },
  { id: '5', name: 'Tacos Végétarien', icon: 'carrot' },
  { id: '6', name: 'Tacos Boeuf', icon: 'drumstick-bite' },
];

const popularProducts = [
  { id: '101', name: 'Burger Spécial', icon: 'hamburger' },
  { id: '102', name: 'Pizza Margherita', icon: 'pizza-slice' },
  { id: '103', name: 'Hotdog Géant', icon: 'hotdog' },
];

export default function ProductGrid() {
  const numColumns = 3;
  const itemWidth = Dimensions.get('window').width / numColumns - 20;

  const renderGridItem = ({ item }: any) => (
    <TouchableOpacity style={[styles.gridItem, { width: itemWidth }]}>
      <FontAwesome5 name={item.icon as any} size={32} color="#2e7d32" />
      <Text style={styles.label}>{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Nos Produits</Text>
      <FlatList
        data={products}
        renderItem={renderGridItem}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        scrollEnabled={false}
      />

      <Text style={styles.sectionTitle}>Produits populaires</Text>
      <FlatList
        data={popularProducts}
        renderItem={renderGridItem}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        scrollEnabled={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 15,
    color: '#333',
  },
  gridItem: {
    alignItems: 'center',
    margin: 10,
    padding: 15,
    backgroundColor: '#f1f8e9',
    borderRadius: 12,
  },
  label: {
    marginTop: 8,
    fontSize: 14,
    textAlign: 'center',
  },
});
