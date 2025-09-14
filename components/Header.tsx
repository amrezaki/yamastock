import { DrawerActions, useNavigation } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type HeaderProps = {
  totalArticles?: number;
  onPressPanier: () => void;
};

export default function Header({ totalArticles = 0, onPressPanier }: HeaderProps) {
  const navigation = useNavigation();

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const canGoBack = typeof navigation?.canGoBack === 'function' ? navigation.canGoBack() : false;
  const handleLeftPress = () => {
    if (canGoBack && typeof navigation?.goBack === 'function') {
      navigation.goBack();
    } else {
      openDrawer();
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handleLeftPress} accessibilityLabel={canGoBack ? 'Retour' : 'Ouvrir le menu'}>
        <Text style={styles.hamburger}>{canGoBack ? '←' : '☰'}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => (navigation as any).navigate('Home')}
        accessibilityLabel="Aller à l'accueil"
      >
        <Text style={styles.title}>Yama</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={onPressPanier} style={styles.cartButton} activeOpacity={0.7} accessibilityLabel="Panier">
        <Text style={styles.cartIcon}>🛒</Text>
        {totalArticles > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{totalArticles}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#eee',
    justifyContent: 'space-between',
  },
  hamburger: {
    fontSize: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  cartButton: {
    position: 'relative',
  },
  cartIcon: {
    fontSize: 24,
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -10,
    backgroundColor: 'red',
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 1,
    minWidth: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 12,
  },
});
