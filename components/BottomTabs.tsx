// components/BottomTabs.tsx
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

export default function BottomTabs() {
  return (
    <View style={styles.container}>
      <TouchableOpacity>
        <Ionicons name="home" size={28} color="#007bff" />
      </TouchableOpacity>
      <TouchableOpacity>
        <Ionicons name="heart-outline" size={28} color="#555" />
      </TouchableOpacity>
      <TouchableOpacity>
        <Ionicons name="cart-outline" size={28} color="#555" />
      </TouchableOpacity>
      <TouchableOpacity>
        <Ionicons name="receipt-outline" size={28} color="#555" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20,
    left: 30,
    right: 30,
    backgroundColor: '#fff',
    borderRadius: 20,
    elevation: 5,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});
