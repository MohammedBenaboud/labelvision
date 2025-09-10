import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";

const PrivacyScreen: React.FC = () => {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Privacy Policy</Text>
      
      <Text style={styles.sectionTitle}>1. Introduction</Text>
      <Text style={styles.text}>
        Your privacy is important to us. This policy explains how we collect, use, and safeguard your information when you use our app.
      </Text>

      <Text style={styles.sectionTitle}>2. Information We Collect</Text>
      <Text style={styles.text}>
        We may collect personal details such as your name, email address, and health data (if applicable) to improve your experience.
      </Text>

      <Text style={styles.sectionTitle}>3. How We Use Information</Text>
      <Text style={styles.text}>
        We use collected data to provide services, personalize your experience, and improve the functionality of our app.
      </Text>

      <Text style={styles.sectionTitle}>4. Data Security</Text>
      <Text style={styles.text}>
        We take appropriate measures to protect your data from unauthorized access, alteration, or disclosure.
      </Text>

      <Text style={styles.sectionTitle}>5. Sharing of Information</Text>
      <Text style={styles.text}>
        We do not sell or rent your personal information. Data may only be shared with trusted service providers to operate the app.
      </Text>

      <Text style={styles.sectionTitle}>6. Changes to This Policy</Text>
      <Text style={styles.text}>
        We may update this Privacy Policy occasionally. Please review it regularly to stay informed of any changes.
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#1F2937",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 6,
    color: "#111827",
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
    color: "#374151",
    marginBottom: 12,
  },
});

export default PrivacyScreen;
