import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useRouter } from 'expo-router';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL + '/api';

interface ParkingLot {
  id: string;
  name: string;
  location: {
    address: string;
  };
  total_slots: number;
  available_slots: number;
  price_per_hour: number;
  prediction?: {
    typical_occupancy: number;
    message: string;
  };
}

export default function DashboardScreen() {
  const router = useRouter();
  const [parkingLots, setParkingLots] = useState<ParkingLot[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchParkingLots();
  }, []);

  const fetchParkingLots = async () => {
    try {
      const response = await axios.get(`${API_URL}/parking-lots/my-lots`);
      setParkingLots(response.data);
    } catch (error: any) {
      console.error('Error fetching parking lots:', error);
      Alert.alert('Error', error.response?.data?.detail || 'Failed to fetch parking lots');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchParkingLots();
  };

  const renderParkingLot = ({ item }: { item: ParkingLot }) => {
    const occupancyPercentage = ((item.total_slots - item.available_slots) / item.total_slots) * 100;

    return (
      <TouchableOpacity
        style={styles.lotCard}
        onPress={() => router.push(`/(operator)/manage?lotId=${item.id}`)}
      >
        <View style={styles.lotHeader}>
          <View style={styles.lotInfo}>
            <Text style={styles.lotName}>{item.name}</Text>
            <Text style={styles.lotAddress}>{item.location.address}</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#CCC" />
        </View>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{item.available_slots}/{item.total_slots}</Text>
            <Text style={styles.statLabel}>Available</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{occupancyPercentage.toFixed(0)}%</Text>
            <Text style={styles.statLabel}>Occupied</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>₹{item.price_per_hour}</Text>
            <Text style={styles.statLabel}>Per Hour</Text>
          </View>
        </View>

        {item.prediction && (
          <View style={styles.prediction}>
            <Ionicons name="analytics" size={16} color="#007AFF" />
            <Text style={styles.predictionText}>{item.prediction.message}</Text>
          </View>
        )}

        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${occupancyPercentage}%`,
                backgroundColor: occupancyPercentage > 80 ? '#FF3B30' : '#34C759',
              },
            ]}
          />
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dashboard</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/(operator)/manage?add=true')}
        >
          <Ionicons name="add" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {parkingLots.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="business-outline" size={80} color="#CCC" />
          <Text style={styles.emptyText}>No parking lots yet</Text>
          <Text style={styles.emptySubtext}>Add your first parking lot to get started</Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => router.push('/(operator)/manage?add=true')}
          >
            <Text style={styles.emptyButtonText}>Add Parking Lot</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={parkingLots}
          renderItem={renderParkingLot}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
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
    backgroundColor: '#F5F5F5',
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
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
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
    alignItems: 'center',
    marginBottom: 16,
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
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  prediction: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F0F9FF',
    borderRadius: 8,
    marginBottom: 12,
  },
  predictionText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    textAlign: 'center',
  },
  emptyButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 24,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
