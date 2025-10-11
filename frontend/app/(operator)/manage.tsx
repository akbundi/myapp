import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL + '/api';

export default function ManageScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isAddMode = params.add === 'true';

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [totalSlots, setTotalSlots] = useState('');
  const [availableSlots, setAvailableSlots] = useState('');
  const [pricePerHour, setPricePerHour] = useState('');
  const [amenities, setAmenities] = useState('');
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  const getCurrentLocation = async () => {
    try {
      setGettingLocation(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setLat(location.coords.latitude.toString());
      setLng(location.coords.longitude.toString());

      // Reverse geocode to get address
      const addresses = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (addresses[0]) {
        const addr = addresses[0];
        setAddress(
          `${addr.street || ''}, ${addr.city || ''}, ${addr.region || ''}, ${addr.country || ''}`
        );
      }
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Unable to get your location');
    } finally {
      setGettingLocation(false);
    }
  };

  const handleSubmit = async () => {
    if (!name || !address || !lat || !lng || !totalSlots || !pricePerHour) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const slots = parseInt(totalSlots);
    const price = parseFloat(pricePerHour);

    if (isNaN(latitude) || isNaN(longitude) || isNaN(slots) || isNaN(price)) {
      Alert.alert('Error', 'Please enter valid numbers');
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${API_URL}/parking-lots`, {
        name,
        location: {
          lat: latitude,
          lng: longitude,
          address,
        },
        total_slots: slots,
        price_per_hour: price,
        amenities: amenities.split(',').map((a) => a.trim()).filter((a) => a),
      });

      Alert.alert('Success', 'Parking lot created successfully');
      router.back();
    } catch (error: any) {
      console.error('Error creating parking lot:', error);
      Alert.alert('Error', error.response?.data?.detail || 'Failed to create parking lot');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAvailability = async () => {
    if (!params.lotId) return;

    const slots = parseInt(availableSlots);
    if (isNaN(slots)) {
      Alert.alert('Error', 'Please enter a valid number');
      return;
    }

    try {
      setLoading(true);
      await axios.put(`${API_URL}/parking-lots/${params.lotId}/availability`, {
        available_slots: slots,
      });

      Alert.alert('Success', 'Availability updated successfully');
      router.back();
    } catch (error: any) {
      console.error('Error updating availability:', error);
      Alert.alert('Error', error.response?.data?.detail || 'Failed to update availability');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isAddMode ? 'Add Parking Lot' : 'Update Availability'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {isAddMode ? (
          <>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Parking Lot Name *</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Enter parking lot name"
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Location *</Text>
                <TouchableOpacity
                  style={styles.locationButton}
                  onPress={getCurrentLocation}
                  disabled={gettingLocation}
                >
                  {gettingLocation ? (
                    <ActivityIndicator size="small" color="#007AFF" />
                  ) : (
                    <>
                      <Ionicons name="location" size={16} color="#007AFF" />
                      <Text style={styles.locationButtonText}>Use Current</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
              <TextInput
                style={styles.input}
                value={address}
                onChangeText={setAddress}
                placeholder="Enter address"
                multiline
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Latitude *</Text>
                <TextInput
                  style={styles.input}
                  value={lat}
                  onChangeText={setLat}
                  placeholder="0.0"
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>Longitude *</Text>
                <TextInput
                  style={styles.input}
                  value={lng}
                  onChangeText={setLng}
                  placeholder="0.0"
                  keyboardType="decimal-pad"
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Total Slots *</Text>
                <TextInput
                  style={styles.input}
                  value={totalSlots}
                  onChangeText={setTotalSlots}
                  placeholder="100"
                  keyboardType="number-pad"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>Price/Hour *</Text>
                <TextInput
                  style={styles.input}
                  value={pricePerHour}
                  onChangeText={setPricePerHour}
                  placeholder="50"
                  keyboardType="decimal-pad"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Amenities (comma-separated)</Text>
              <TextInput
                style={styles.input}
                value={amenities}
                onChangeText={setAmenities}
                placeholder="CCTV, Security, Covered"
              />
            </View>

            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>Create Parking Lot</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Available Slots</Text>
              <TextInput
                style={styles.input}
                value={availableSlots}
                onChangeText={setAvailableSlots}
                placeholder="Enter available slots"
                keyboardType="number-pad"
              />
            </View>

            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleUpdateAvailability}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>Update Availability</Text>
              )}
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginBottom: 8,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
  },
  locationButtonText: {
    color: '#007AFF',
    fontSize: 14,
    marginLeft: 4,
  },
  input: {
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
    color: '#000',
  },
  row: {
    flexDirection: 'row',
  },
  submitButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
