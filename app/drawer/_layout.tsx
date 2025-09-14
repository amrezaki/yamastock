// app/(drawer)/_layout.tsx
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Slot } from 'expo-router';
import { StyleSheet } from 'react-native';

const Drawer = createDrawerNavigator();

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    elevation: 2,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#7c3aed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  logoLabel: {
    marginLeft: 8,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#7c3aed',
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartBadge: {
    position: 'absolute',
    top: -6,
    right: -10,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
});

export default function DrawerLayout() {
  return (
    <Drawer.Navigator screenOptions={{ headerShown: true }}>
      <Drawer.Screen
        name="index"
        options={{ title: 'Accueil' }}
        children={() => <Slot />}
      />
      <Drawer.Screen
        name="wishlist"
        options={{ title: 'Favoris' }}
        children={() => <Slot />}
      />
      <Drawer.Screen
        name="cart"
        options={{ title: 'Panier' }}
        children={() => <Slot />}
      />
      <Drawer.Screen
        name="checkoutform"
        options={{ title: 'Finaliser la commande' }}
        children={() => <Slot />}
      />
      <Drawer.Screen
        name="paymentpage"
        options={{ title: 'Mode de livraison' }}
        children={() => <Slot />}
      />
      <Drawer.Screen
        name="orders"
        options={{ title: 'Commandes' }}
        children={() => <Slot />}
      />
      <Drawer.Screen
        name="OrderDetail"
        options={{ title: 'Détails de la commande' }}
        children={() => <Slot />}
      />
      <Drawer.Screen
        name="stock"
        options={{ title: 'Gérer mon stock' }}
        children={() => <Slot />}
      />
    </Drawer.Navigator>
  );
}
