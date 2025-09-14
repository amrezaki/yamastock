// components/SearchBar.tsx
import { FontAwesome } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

const SearchBar = ({ placeholder, onChangeText, value }: {
  placeholder?: string;
  onChangeText?: (text: string) => void;
  value?: string;
}) => {
  return (
    <View style={styles.container}>
      <FontAwesome name="search" size={20} color="#9CA3AF" style={styles.icon} />
      <TextInput
        style={styles.input}
        placeholder={placeholder || "Rechercher un produit..."}
        placeholderTextColor="#9CA3AF"
        onChangeText={onChangeText}
        value={value}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#D1D5DB', // gray-300
    borderWidth: 1,
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 4,
    color: '#111827', // gray-900
  },
});

export default SearchBar;
