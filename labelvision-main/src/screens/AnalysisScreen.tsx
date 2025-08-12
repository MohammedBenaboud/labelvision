import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, ScrollView } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

const AnalysisScreen = () => {
  const [file, setFile] = useState(null);
  const [ocrResult, setOcrResult] = useState('');
  const [healthInterpretation, setHealthInterpretation] = useState('');

  const handleFileUpload = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' });
    if (result.type === 'success') {
      setFile(result);
      // Call OCR and health interpretation services here
      // setOcrResult(responseFromOcr);
      // setHealthInterpretation(responseFromHealthInterpretation);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Medical Report Analysis</Text>
      <Button title="Upload Medical Report" onPress={handleFileUpload} />
      {file && <Text style={styles.fileName}>Uploaded File: {file.name}</Text>}
      {ocrResult && <Text style={styles.result}>OCR Result: {ocrResult}</Text>}
      {healthInterpretation && <Text style={styles.interpretation}>Health Interpretation: {healthInterpretation}</Text>}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  fileName: {
    marginTop: 20,
    fontSize: 16,
  },
  result: {
    marginTop: 10,
    fontSize: 16,
    color: 'blue',
  },
  interpretation: {
    marginTop: 10,
    fontSize: 16,
    color: 'green',
  },
});

export default AnalysisScreen;