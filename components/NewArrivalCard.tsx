import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

// @ts-ignore
const SvgAny = Svg as any;
// @ts-ignore
const PathAny = Path as any;
// @ts-ignore
const FontAwesomeAny = FontAwesome as any;

const NewArrivalCard = () => {
  return (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        <View style={styles.svgWrapper}>
          <SvgAny
            width={64}
            height={64}
            viewBox="0 0 24 24"
            strokeWidth={1}
            stroke="currentColor"
            fill="none"
          >
            <PathAny
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2
              m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7
              m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
            />
          </SvgAny>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Nouveau</Text>
        </View>
      </View>

      <View style={styles.details}>
        <Text style={styles.title}>Enceinte Bluetooth</Text>
        <View style={styles.ratingRow}>
          <View style={styles.stars}>
            {[1, 2, 3, 4].map((i) => (
              <FontAwesomeAny key={i} name="star" size={12} color="#FBBF24" />
            ))}
            <FontAwesomeAny name="star-o" size={12} color="#FBBF24" />
          </View>
          <Text style={styles.ratingText}>4.0</Text>
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.price}>79 FCFA</Text>
          <TouchableOpacity style={styles.addButton} onPress={() => console.log('addToCart(5)')}>
            <FontAwesomeAny name="plus" size={12} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default NewArrivalCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 16,
  },
  imageContainer: {
    height: 160,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  svgWrapper: {
    position: 'absolute',
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#EF4444',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  details: {
    padding: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
  },
  stars: {
    flexDirection: 'row',
  },
  ratingText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 6,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#7C3AED',
  },
  addButton: {
    backgroundColor: '#7C3AED',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
