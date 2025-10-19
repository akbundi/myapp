import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import * as Location from 'expo-location';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';

const { width, height } = Dimensions.get('window');
const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL + '/api';

interface ParkingLot {
  id: string;
  name: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  total_slots: number;
  available_slots: number;
  price_per_hour: number;
  amenities: string[];
  distance?: number;
  prediction?: {
    available: boolean;
    confidence: string;
    typical_occupancy: number;
    message: string;
  };
}

export default function MapScreen() {
  const router = useRouter();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [parkingLots, setParkingLots] = useState<ParkingLot[]>([]);
  const [selectedLot, setSelectedLot] = useState<ParkingLot | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingHours, setBookingHours] = useState('2');
  const [booking, setBooking] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchAddress, setSearchAddress] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to find nearby parking');
        return;
      }

      const userLocation = await Location.getCurrentPositionAsync({});
      setLocation(userLocation);
      fetchNearbyParking(userLocation.coords.latitude, userLocation.coords.longitude);
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Unable to get your location');
    } finally {
      setLoading(false);
    }
  };

  const fetchNearbyParking = async (lat: number, lng: number) => {
    try {
      const response = await axios.get(`${API_URL}/parking-lots/nearby`, {
        params: { lat, lng, radius: 10 },
      });
      setParkingLots(response.data);
    } catch (error: any) {
      console.error('Error fetching parking:', error);
      Alert.alert('Error', error.response?.data?.detail || 'Failed to fetch parking lots');
    }
  };

  const handleSearchLocation = async () => {
    if (!searchAddress.trim()) {
      Alert.alert('Error', 'Please enter a location');
      return;
    }

    try {
      setSearching(true);
      // Geocode the address
      const results = await Location.geocodeAsync(searchAddress);
      
      if (results.length === 0) {
        Alert.alert('Not Found', 'Location not found. Please try a different address.');
        return;
      }

      const { latitude, longitude } = results[0];
      
      // Update location state
      setLocation({
        coords: {
          latitude,
          longitude,
          altitude: null,
          accuracy: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: Date.now(),
      });

      // Fetch parking for this location
      await fetchNearbyParking(latitude, longitude);
      
      setShowSearchModal(false);
      setSearchAddress('');
      Alert.alert('Success', `Showing parking near ${searchAddress}`);
    } catch (error: any) {
      console.error('Error searching location:', error);
      Alert.alert('Error', 'Failed to search location. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  const handleBooking = async () => {
    if (!selectedLot) return;

    const hours = parseFloat(bookingHours);
    if (isNaN(hours) || hours <= 0) {
      Alert.alert('Invalid Input', 'Please enter valid hours');
      return;
    }

    try {
      setBooking(true);
      const response = await axios.post(`${API_URL}/bookings`, {
        parking_lot_id: selectedLot.id,
        start_time: new Date().toISOString(),
        duration_hours: hours,
      });

      setShowBookingModal(false);
      Alert.alert(
        'Booking Created',
        `Total: ₹${response.data.total_price}\nProceed to payment?`,
        [
          { text: 'Later', style: 'cancel' },
          {
            text: 'Pay Now',
            onPress: () => router.push('/(user)/bookings'),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to create booking');
    } finally {
      setBooking(false);
    }
  };

  if (loading || !location) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Getting your location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Find Parking</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={() => setShowSearchModal(true)} style={styles.searchButton}>
            <Ionicons name="search" size={24} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => requestLocationPermission()} style={styles.refreshButton}>
            <Ionicons name="refresh" size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={parkingLots}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.lotCard}
            onPress={() => setSelectedLot(item)}
          >
            <View style={styles.lotHeader}>
              <View style={styles.lotInfo}>
                <Text style={styles.lotName}>{item.name}</Text>
                <Text style={styles.lotAddress}>{item.location.address}</Text>
                <Text style={styles.lotDistance}>{item.distance?.toFixed(2)} km away</Text>
              </View>
              <View
                style={[
                  styles.availabilityBadge,
                  { backgroundColor: item.available_slots > 0 ? '#34C759' : '#FF3B30' },
                ]}
              >
                <Text style={styles.availabilityText}>
                  {item.available_slots}/{item.total_slots}
                </Text>
              </View>
            </View>

            <View style={styles.lotStats}>
              <View style={styles.lotStat}>
                <Ionicons name="cash" size={16} color="#666" />
                <Text style={styles.lotStatText}>₹{item.price_per_hour}/hr</Text>
              </View>
              {item.prediction && (
                <View style={styles.lotStat}>
                  <Ionicons name="analytics" size={16} color="#007AFF" />
                  <Text style={styles.lotStatText}>{item.prediction.typical_occupancy}% typical</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="map-outline" size={80} color="#CCC" />
            <Text style={styles.emptyText}>No parking lots nearby</Text>
            <Text style={styles.emptySubtext}>Try refreshing or check back later</Text>
          </View>
        }
        contentContainerStyle={styles.list}
      />

      {selectedLot && (
        <View style={styles.detailsCard}>
          <View style={styles.detailsHeader}>
            <View style={styles.detailsInfo}>
              <Text style={styles.lotName}>{selectedLot.name}</Text>
              <Text style={styles.lotAddress}>{selectedLot.location.address}</Text>
              <Text style={styles.lotDistance}>{selectedLot.distance?.toFixed(2)} km away</Text>
            </View>
            <TouchableOpacity onPress={() => setSelectedLot(null)}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.stats}>
            <View style={styles.stat}>
              <Ionicons name="car" size={20} color="#007AFF" />
              <Text style={styles.statValue}>{selectedLot.available_slots}/{selectedLot.total_slots}</Text>
              <Text style={styles.statLabel}>Available</Text>
            </View>
            <View style={styles.stat}>
              <Ionicons name="cash" size={20} color="#007AFF" />
              <Text style={styles.statValue}>₹{selectedLot.price_per_hour}</Text>
              <Text style={styles.statLabel}>Per Hour</Text>
            </View>
          </View>

          {selectedLot.prediction && (
            <View style={styles.prediction}>
              <Ionicons
                name="analytics"
                size={16}
                color={selectedLot.prediction.available ? '#34C759' : '#FF9500'}
              />
              <Text style={styles.predictionText}>{selectedLot.prediction.message}</Text>
            </View>
          )}

          {selectedLot.amenities.length > 0 && (
            <View style={styles.amenities}>
              {selectedLot.amenities.map((amenity, index) => (
                <View key={index} style={styles.amenityChip}>
                  <Text style={styles.amenityText}>{amenity}</Text>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity
            style={[styles.bookButton, selectedLot.available_slots === 0 && styles.bookButtonDisabled]}
            onPress={() => setShowBookingModal(true)}
            disabled={selectedLot.available_slots === 0}
          >
            <Text style={styles.bookButtonText}>
              {selectedLot.available_slots > 0 ? 'Book Now' : 'Fully Booked'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <Modal
        visible={showBookingModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowBookingModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Book Parking</Text>
              <TouchableOpacity onPress={() => setShowBookingModal(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLotName}>{selectedLot?.name}</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Duration (hours)</Text>
              <TextInput
                style={styles.input}
                value={bookingHours}
                onChangeText={setBookingHours}
                keyboardType="decimal-pad"
                placeholder="2"
              />
            </View>

            <View style={styles.summary}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Price per hour:</Text>
                <Text style={styles.summaryValue}>₹{selectedLot?.price_per_hour}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Duration:</Text>
                <Text style={styles.summaryValue}>{bookingHours} hours</Text>
              </View>
              <View style={[styles.summaryRow, styles.summaryTotal]}>
                <Text style={styles.summaryTotalLabel}>Total:</Text>
                <Text style={styles.summaryTotalValue}>
                  ₹{(selectedLot?.price_per_hour || 0) * parseFloat(bookingHours || '0')}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.confirmButton, booking && styles.confirmButtonDisabled]}
              onPress={handleBooking}
              disabled={booking}
            >
              {booking ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.confirmButtonText}>Confirm Booking</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showSearchModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowSearchModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Search Location</Text>
              <TouchableOpacity onPress={() => setShowSearchModal(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <Text style={styles.searchDescription}>
              Enter a city, address, or location to find parking
            </Text>

            <View style={styles.inputGroup}>
              <Ionicons name="location" size={20} color="#666" style={{ marginRight: 12 }} />
              <TextInput
                style={styles.searchInput}
                value={searchAddress}
                onChangeText={setSearchAddress}
                placeholder="e.g., Mumbai, Delhi, Connaught Place"
                autoFocus
              />
            </View>

            <TouchableOpacity
              style={[styles.confirmButton, searching && styles.confirmButtonDisabled]}
              onPress={handleSearchLocation}
              disabled={searching}
            >
              {searching ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="search" size={20} color="#fff" />
                  <Text style={[styles.confirmButtonText, { marginLeft: 8 }]}>
                    Search Parking
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.currentLocationButton}
              onPress={() => {
                setShowSearchModal(false);
                requestLocationPermission();
              }}
            >
              <Ionicons name="navigate" size={20} color="#007AFF" />
              <Text style={styles.currentLocationText}>Use Current Location</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },
  currentLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#F0F9FF',
    marginTop: 12,
  },
  currentLocationText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  list: {
    padding: 16,
  },
  lotCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  lotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  lotInfo: {
    flex: 1,
  },
  lotName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  lotAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  lotDistance: {
    fontSize: 14,
    color: '#007AFF',
  },
  availabilityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
  },
  availabilityText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  lotStats: {
    flexDirection: 'row',
    gap: 16,
  },
  lotStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lotStatText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 80,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#999',
    marginTop: 8,
  },
  detailsCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  detailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  detailsInfo: {
    flex: 1,
  },
  lotName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  lotAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  lotDistance: {
    fontSize: 14,
    color: '#007AFF',
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    paddingVertical: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  prediction: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F0F9FF',
    borderRadius: 8,
    marginBottom: 16,
  },
  predictionText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  amenityChip: {
    backgroundColor: '#E5F1FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  amenityText: {
    fontSize: 12,
    color: '#007AFF',
  },
  bookButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookButtonDisabled: {
    backgroundColor: '#CCC',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    minHeight: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  modalLotName: {
    fontSize: 18,
    color: '#666',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
  },
  summary: {
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
  },
  summaryTotal: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#DDD',
  },
  summaryTotalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  summaryTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  confirmButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    opacity: 0.6,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
