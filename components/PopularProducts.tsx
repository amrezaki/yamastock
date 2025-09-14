import { FontAwesome } from '@expo/vector-icons';
import React from 'react';
import {
    Dimensions,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const produits = [
  {
    id: '1',
    nom: 'Smartphone Pro X',
    rating: 4.5,
    prix: 599,
  },
  // Ajoute d'autres produits ici
];

const numColumns = 2;
const screenWidth = Dimensions.get('window').width;
const itemMargin = 10;
const itemSize = (screenWidth - itemMargin * (numColumns * 2)) / numColumns;

export default function ProduitsPopulaires() {
  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= Math.floor(rating)) {
        stars.push(<FontAwesome key={i} name="star" size={12} color="#facc15" />);
      } else if (i === Math.ceil(rating) && rating % 1 !== 0) {
        stars.push(<FontAwesome key={i} name="star-half-full" size={12} color="#facc15" />);
      } else {
        stars.push(<FontAwesome key={i} name="star-o" size={12} color="#facc15" />);
      }
    }
    return stars;
  };

  const addToCart = (id: string) => {
    console.log('Ajouter au panier:', id);
  };

  const renderItem = ({ item }: { item: typeof produits[0] }) => (
    <View style={[styles.card, { width: itemSize, margin: itemMargin }]}>
      <View style={styles.imagePlaceholder}>
        {/* Ici tu peux mettre une image réelle */}
        <FontAwesome name="mobile" size={48} color="#9333ea" />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.name}>{item.nom}</Text>
        <View style={styles.ratingRow}>
          <View style={{ flexDirection: 'row' }}>{renderStars(item.rating)}</View>
          <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
        </View>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{item.prix} FCFA</Text>
          <TouchableOpacity
            onPress={() => addToCart(item.id)}
            style={styles.btnAdd}
            activeOpacity={0.7}
          >
            <FontAwesome name="plus" size={12} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 10 }}>
      <Text style={styles.title}>Produits populaires</Text>
      <FlatList
        data={produits}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
  },
  imagePlaceholder: {
    height: 160,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    padding: 12,
  },
  name: {
    fontWeight: '500',
    fontSize: 14,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#7c3aed',
  },
  btnAdd: {
    backgroundColor: '#7c3aed',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
