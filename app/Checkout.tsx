import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function CheckoutProgress({ step = 1 }) {
  // step: 1 = Adresse, 2 = Livraison, 3 = Confirmation
  return (
    <View style={styles.progressContainer}>
      {/* Adresse */}
      <View style={styles.stepContainer}>
        <View style={[styles.stepCircle, step >= 1 ? styles.active : styles.inactive]}>
          <FontAwesome5 name="map-marker-alt" size={16} color="#fff" />
        </View>
        <Text style={styles.stepLabel}>Adresse</Text>
      </View>
      {/* Bar */}
      <View style={styles.barContainer}>
        <View style={styles.barBg}>
          <View style={[styles.barFill, step > 1 && { width: '100%' }, step === 1 && { width: '0%' }]} />
        </View>
      </View>
      {/* Méthode de paiement */}
      <View style={styles.stepContainer}>
        <View style={[styles.stepCircle, step >= 2 ? styles.active : styles.inactive]}>
          <FontAwesome5 name="credit-card" size={16} color="#fff" />
        </View>
        <Text style={styles.stepLabel}> Paiement</Text>
      </View>
      {/* Bar */}
      <View style={styles.barContainer}>
        <View style={styles.barBg}>
          <View style={[styles.barFill, step > 2 && { width: '100%' }, step < 3 && { width: '0%' }]} />
        </View>
      </View>
      {/* Confirmation */}
      <View style={styles.stepContainer}>
        <View style={[styles.stepCircle, step === 3 ? styles.active : styles.inactive]}>
          <Ionicons name="checkmark" size={18} color="#fff" />
        </View>
        <Text style={styles.stepLabel}>Confirmation</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 32,
    marginHorizontal: 8,
  },
  stepContainer: {
    alignItems: 'center',
    width: 60,
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  active: {
    backgroundColor: '#7c3aed',
  },
  inactive: {
    backgroundColor: '#e5e7eb',
  },
  stepLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
    height: 32,
    justifyContent: 'center',
  },
  barBg: {
    width: '100%',
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: {
    height: 4,
    backgroundColor: '#7c3aed',
    borderRadius: 2,
    width: '100%',
    position: 'absolute',
    left: 0,
    top: 0,
  },
}); 