import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TermsAndConditions() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms & Conditions</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.lastUpdated}>Last Updated: October 2024</Text>

        <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
        <Text style={styles.text}>
          By accessing and using ParkEasy, you accept and agree to be bound by these Terms and
          Conditions. If you do not agree, please do not use our services.
        </Text>

        <Text style={styles.sectionTitle}>2. Service Description</Text>
        <Text style={styles.text}>
          ParkEasy provides a platform for discovering, booking, and managing parking spaces.
          We connect users with parking operators and facilitate transactions between parties.
        </Text>

        <Text style={styles.sectionTitle}>3. User Obligations</Text>
        <Text style={styles.text}>
          As a user, you agree to:
        </Text>
        <Text style={styles.bullet}>• Provide accurate and current information</Text>
        <Text style={styles.bullet}>• Maintain the confidentiality of your account</Text>
        <Text style={styles.bullet}>• Use the service only for lawful purposes</Text>
        <Text style={styles.bullet}>• Comply with all booking terms and conditions</Text>
        <Text style={styles.bullet}>• Pay for bookings in accordance with pricing</Text>

        <Text style={styles.sectionTitle}>4. Bookings and Payments</Text>
        <Text style={styles.text}>
          • All bookings are subject to availability
          {"\n"}
          • Payment must be made at the time of booking
          {"\n"}
          • Prices are shown per hour and calculated based on duration
          {"\n"}
          • We reserve the right to refuse service or cancel bookings
        </Text>

        <Text style={styles.sectionTitle}>5. Cancellation Policy</Text>
        <Text style={styles.text}>
          • Bookings can be cancelled before the start time
          {"\n"}
          • Refunds are processed according to our Cancellation & Refunds policy
          {"\n"}
          • No-shows may result in loss of booking amount
          {"\n"}
          • Cancellation terms may vary by parking operator
        </Text>

        <Text style={styles.sectionTitle}>6. Liability</Text>
        <Text style={styles.text}>
          ParkEasy acts as an intermediary platform. We are not responsible for:
        </Text>
        <Text style={styles.bullet}>• Damage to vehicles while parked</Text>
        <Text style={styles.bullet}>• Theft or loss of property</Text>
        <Text style={styles.bullet}>• Disputes with parking operators</Text>
        <Text style={styles.bullet}>• Accuracy of real-time availability</Text>

        <Text style={styles.sectionTitle}>7. Operator Responsibilities</Text>
        <Text style={styles.text}>
          Parking operators agree to:
        </Text>
        <Text style={styles.bullet}>• Maintain accurate availability information</Text>
        <Text style={styles.bullet}>• Honor confirmed bookings</Text>
        <Text style={styles.bullet}>• Provide safe and secure parking facilities</Text>
        <Text style={styles.bullet}>• Comply with local regulations</Text>

        <Text style={styles.sectionTitle}>8. Intellectual Property</Text>
        <Text style={styles.text}>
          All content, features, and functionality of ParkEasy are owned by us and protected by
          copyright, trademark, and other intellectual property laws.
        </Text>

        <Text style={styles.sectionTitle}>9. Changes to Terms</Text>
        <Text style={styles.text}>
          We reserve the right to modify these terms at any time. Continued use of the service
          after changes constitutes acceptance of the new terms.
        </Text>

        <Text style={styles.sectionTitle}>10. Governing Law</Text>
        <Text style={styles.text}>
          These Terms are governed by the laws of India. Any disputes shall be resolved in the
          courts of Mumbai, India.
        </Text>

        <Text style={styles.sectionTitle}>11. Contact Information</Text>
        <Text style={styles.text}>
          For questions about these Terms, contact us at:
          {"\n\n"}
          Email: legal@parkeasy.com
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
