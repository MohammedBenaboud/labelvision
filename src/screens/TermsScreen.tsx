import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";

const TermsScreen: React.FC = () => {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Terms and Conditions</Text>
      
      <Text style={styles.sectionTitle}>1. Introduction</Text>
      <Text style={styles.text}>
        By using this application, you agree to comply with and be bound by the following terms and conditions. Please read them carefully.
      </Text>

      <Text style={styles.sectionTitle}>2. Use of the App</Text>
      <Text style={styles.text}>
        You agree to use this app only for lawful purposes and in a manner that does not infringe the rights of others or restrict their use.
      </Text>

      <Text style={styles.sectionTitle}>3. User Accounts</Text>
      <Text style={styles.text}>
        You are responsible for maintaining the confidentiality of your account information and for all activities under your account.
      </Text>

      <Text style={styles.sectionTitle}>4. Limitation of Liability</Text>
      <Text style={styles.text}>
        We are not responsible for any damages arising from the use of this app, including but not limited to data loss or service interruptions.
      </Text>

      <Text style={styles.sectionTitle}>5. Changes to Terms</Text>
      <Text style={styles.text}>
        We may update these terms from time to time. Continued use of the app means you accept the updated terms.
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

export default TermsScreen;
