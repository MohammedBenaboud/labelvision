import { useState } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getHealthInterpretation } from '../services/deepseek';
import { getOpenAIInterpretation } from '../services/openai';

export interface Report {
  id: string;
  date: string;
  fileUri: string;
  ocrText: string;
  analysis: any;
}

export const useReportStore = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);

  const uploadReport = async (fileUri: string) => {
    setLoading(true);
    // TODO: Replace with real OCR extraction
    const ocrText = 'Mock OCR result';
    let analysis = {};
    try {
      analysis = await getHealthInterpretation(ocrText);
    } catch (e) {
      try {
        const openaiResult = await getOpenAIInterpretation(ocrText);
        analysis = { summary: openaiResult };
      } catch (err) {
        analysis = { error: 'AI interpretation failed.' };
      }
    }
    const newReport: Report = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      fileUri,
      ocrText,
      analysis,
    };
    const updatedReports = [newReport, ...reports];
    setReports(updatedReports);
    await AsyncStorage.setItem('reports', JSON.stringify(updatedReports));
    setLoading(false);
  };

  const fetchReports = async () => {
    setLoading(true);
    const data = await AsyncStorage.getItem('reports');
    setReports(data ? JSON.parse(data) : []);
    setLoading(false);
  };

  const deleteReport = async (id: string) => {
    const updatedReports = reports.filter(r => r.id !== id);
    setReports(updatedReports);
    await AsyncStorage.setItem('reports', JSON.stringify(updatedReports));
  };

  return { reports, loading, uploadReport, fetchReports, deleteReport };
};
