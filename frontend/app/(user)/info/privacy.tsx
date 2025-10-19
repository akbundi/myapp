import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function PrivacyPolicy() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.lastUpdated}>Last Updated: October 2024</Text>

        <Text style={styles.sectionTitle}>1. Information We Collect</Text>
        <Text style={styles.text}>
          We collect information that you provide directly to us, including:
        </Text>
        <Text style={styles.bullet}>• Name and contact information</Text>
        <Text style={styles.bullet}>• Location data (GPS coordinates)</Text>
        <Text style={styles.bullet}>• Payment information</Text>
        <Text style={styles.bullet}>• Booking history and preferences</Text>

        <Text style={styles.sectionTitle}>2. How We Use Your Information</Text>
        <Text style={styles.text}>
          We use the information we collect to:
        </Text>
        <Text style={styles.bullet}>• Provide parking discovery and booking services</Text>
        <Text style={styles.bullet}>• Process payments and reservations</Text>
        <Text style={styles.bullet}>• Send booking confirmations and updates</Text>
        <Text style={styles.bullet}>• Improve our prediction algorithms</Text>
        <Text style={styles.bullet}>• Prevent fraud and ensure security</Text>

        <Text style={styles.sectionTitle}>3. Location Data</Text>
        <Text style={styles.text}>
          We collect and use your location data to show nearby parking options. You can control
          location permissions through your device settings. Without location access, you can still
          search for parking by entering a location manually.
        </Text>

        <Text style={styles.sectionTitle}>4. Data Sharing</Text>
        <Text style={styles.text}>
          We do not sell your personal information. We may share data with:
        </Text>
        <Text style={styles.bullet}>• Parking operators (booking details only)</Text>
        <Text style={styles.bullet}>• Payment processors (for transactions)</Text>
        <Text style={styles.bullet}>• Service providers (for app functionality)</Text>

        <Text style={styles.sectionTitle}>5. Data Security</Text>
        <Text style={styles.text}>
          We implement industry-standard security measures to protect your information, including
          encryption, secure servers, and regular security audits.
        </Text>

        <Text style={styles.sectionTitle}>6. Your Rights</Text>
        <Text style={styles.text}>
          You have the right to:
        </Text>
        <Text style={styles.bullet}>• Access your personal data</Text>
        <Text style={styles.bullet}>• Request data correction or deletion</Text>
        <Text style={styles.bullet}>• Opt-out of marketing communications</Text>
        <Text style={styles.bullet}>• Withdraw consent at any time</Text>

        <Text style={styles.sectionTitle}>7. Contact Us</Text>
        <Text style={styles.text}>
          If you have questions about this Privacy Policy, please contact us at:
          {"\n\n"}
          Email: privacy@parkeasy.com
          {"\n"}
          Address: ParkEasy Technologies, Mumbai, India
        </Text>
      </ScrollView>
    </View>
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
  contentContainer: {
    padding: 20,
  },
  lastUpdated: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 24,
    marginBottom: 12,
  },
  text: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 12,
  },
  bullet: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginLeft: 16,
    marginBottom: 8,
  },
});
