// components/ProductItem.tsx
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  name: string;
  price: number;
  rating: number;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
};

export default function ProductItem({ name, price, rating, icon }: Props) {
  return (
    <View style={styles.card}>
      <MaterialCommunityIcons name={icon} size={48} color="#a855f7" />
      <Text style={styles.name}>{name}</Text>
      <View style={styles.stars}>
        {[...Array(5)].map((_, i) => (
          <MaterialCommunityIcons
            key={i}
            name={i < Math.floor(rating) ? "star" : "star-outline"}
            size={16}
            color="gold"
          />
        ))}
        <Text style={styles.rating}>{rating.toFixed(1)}</Text>
      </View>
              <Text style={styles.price}>{price} FCFA</Text>
      <TouchableOpacity style={styles.button}>
        <MaterialCommunityIcons name="plus" size={20} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '47%',
    backgroundColor: '#f3f4f6',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontWeight: 'bold',
    marginTop: 10,
    textAlign: 'center',
  },
  stars: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  rating: {
    marginLeft: 4,
    fontSize: 12,
    color: '#555',
  },
  price: {
    color: '#a855f7',
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 8,
  },
  button: {
    backgroundColor: '#a855f7',
    padding: 8,
    borderRadius: 20,
    marginTop: 8,
  },
});
