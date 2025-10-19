import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function CancellationRefunds() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cancellation & Refunds</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.lastUpdated}>Last Updated: October 2024</Text>

        <Text style={styles.sectionTitle}>1. Cancellation Policy</Text>
        <Text style={styles.text}>
          You can cancel your booking at any time before the scheduled start time through the
          app. The refund amount depends on when you cancel:
        </Text>

        <View style={styles.policyCard}>
          <Ionicons name="time-outline" size={24} color="#34C759" />
          <View style={styles.policyContent}>
            <Text style={styles.policyTitle}>More than 2 hours before</Text>
            <Text style={styles.policyText}>100% refund</Text>
          </View>
        </View>

        <View style={styles.policyCard}>
          <Ionicons name="time-outline" size={24} color="#FF9500" />
          <View style={styles.policyContent}>
            <Text style={styles.policyTitle}>1-2 hours before</Text>
            <Text style={styles.policyText}>50% refund</Text>
          </View>
        </View>

        <View style={styles.policyCard}>
          <Ionicons name="time-outline" size={24} color="#FF3B30" />
          <View style={styles.policyContent}>
            <Text style={styles.policyTitle}>Less than 1 hour or no-show</Text>
            <Text style={styles.policyText}>No refund</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>2. How to Cancel</Text>
        <Text style={styles.text}>
          To cancel your booking:
        </Text>
        <Text style={styles.bullet}>1. Go to "My Bookings" tab</Text>
        <Text style={styles.bullet}>2. Select the booking you want to cancel</Text>
        <Text style={styles.bullet}>3. Tap on "Cancel" button</Text>
        <Text style={styles.bullet}>4. Confirm cancellation</Text>

        <Text style={styles.sectionTitle}>3. Refund Processing</Text>
        <Text style={styles.text}>
          • Refunds are processed automatically upon cancellation
          {"\n"}
          • Amount is credited to your original payment method
          {"\n"}
          • Processing time: 5-7 business days
          {"\n"}
          • You'll receive a confirmation email/notification
        </Text>

        <Text style={styles.sectionTitle}>4. Operator-Initiated Cancellations</Text>
        <Text style={styles.text}>
          If a parking operator cancels your confirmed booking:
        </Text>
        <Text style={styles.bullet}>• You receive a 100% refund</Text>
        <Text style={styles.bullet}>• Refund is processed immediately</Text>
        <Text style={styles.bullet}>• You'll be notified via app and email</Text>
        <Text style={styles.bullet}>• We'll help you find alternative parking</Text>

        <Text style={styles.sectionTitle}>5. Modifications</Text>
        <Text style={styles.text}>
          Currently, bookings cannot be modified. To change your booking:
        </Text>
        <Text style={styles.bullet}>• Cancel the existing booking (refund policy applies)</Text>
        <Text style={styles.bullet}>• Create a new booking with desired details</Text>

        <Text style={styles.sectionTitle}>6. Special Circumstances</Text>
        <Text style={styles.text}>
          In case of technical issues, emergencies, or extraordinary circumstances, please contact
          our support team. We review such cases individually and may provide exceptions to the
          standard policy.
        </Text>

        <Text style={styles.sectionTitle}>7. Disputes</Text>
        <Text style={styles.text}>
          If you have any issues with cancellations or refunds:
        </Text>
        <Text style={styles.bullet}>• Contact support within 7 days</Text>
        <Text style={styles.bullet}>• Provide booking ID and details</Text>
        <Text style={styles.bullet}>• We'll investigate and respond within 48 hours</Text>

        <Text style={styles.sectionTitle}>8. Contact Support</Text>
        <Text style={styles.text}>
          For cancellation or refund assistance:
          {"\n\n"}
          Email: support@parkeasy.com
          {"\n"}
          Phone: +91-XXXX-XXXXXX
          {"\n"}
          In-app chat: Available 24/7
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
  policyCard: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  policyContent: {
    marginLeft: 16,
    flex: 1,
  },
  policyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  policyText: {
    fontSize: 14,
    color: '#666',
  },
});
