import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Header from '../../components/Header';
import CheckoutProgress from '../Checkout';

export default function PaymentPage() {
  const router = useRouter();
  const [selectedShipping, setSelectedShipping] = useState('standard');

  const shippingOptions = [
    {
      id: 'standard',
      title: 'Livraison standard',
      description: '3-5 jours ouvrables',
      price: '4.99 FCFA',
      value: 'standard'
    },
    {
      id: 'express',
      title: 'Livraison express',
      description: '1-2 jours ouvrables',
      price: '9.99 FCFA',
      value: 'express'
    },
    {
      id: 'pickup',
      title: 'Retrait en magasin',
      description: 'Disponible sous 24h',
      price: 'Gratuit',
      value: 'pickup'
    }
  ];

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
      <View style={{ marginTop: 40 }}>
        <Header onPressPanier={() => router.back()} />
      </View>
      <Text style={styles.pageTitle}>Mode de livraison</Text>
      <CheckoutProgress step={2} />
      
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Mode de livraison</Text>
        <View style={styles.optionsContainer}>
          {shippingOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.optionItem,
                selectedShipping === option.value && styles.selectedOption
              ]}
              onPress={() => setSelectedShipping(option.value)}
            >
              <View style={styles.radioContainer}>
                <View style={[
                  styles.radioButton,
                  selectedShipping === option.value && styles.radioButtonSelected
                ]}>
                  {selectedShipping === option.value && (
                    <View style={styles.radioButtonInner} />
                  )}
                </View>
              </View>
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>{option.title}</Text>
                <Text style={styles.optionDescription}>{option.description}</Text>
              </View>
              <Text style={styles.optionPrice}>{option.price}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <FontAwesome5 name="arrow-left" size={16} color="#374151" />
          <Text style={styles.backButtonText}>Retour</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => {
            // Navigate to confirmation step
            // router.push('/ConfirmationPage');
          }}
        >
          <Text style={styles.continueButtonText}>Continuer</Text>
          <FontAwesome5 name="arrow-right" size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#f3f4f6',
    padding: 16,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    color: '#111',
    textAlign: 'left',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    padding: 16,
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#111',
  },
  optionsContainer: {
    gap: 12,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  selectedOption: {
    borderColor: '#7c3aed',
    backgroundColor: '#f3f4f6',
  },
  radioContainer: {
    marginRight: 12,
  },
  radioButton: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: '#7c3aed',
  },
  radioButtonInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#7c3aed',
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111',
    marginBottom: 2,
  },
  optionDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  optionPrice: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 16,
  },
  backButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#e5e7eb',
    borderRadius: 12,
    gap: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
  },
  continueButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#7c3aed',
    borderRadius: 12,
    gap: 8,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
  },
}); 