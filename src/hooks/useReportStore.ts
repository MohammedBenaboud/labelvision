import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LabAnalysis } from '../services/openai';

export interface Report {
  id: string;
  date: string;
  fileUri: string;
  ocrText: string;
  analysis: LabAnalysis;
  processed: boolean;
}

export const useReportStore = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [currentReport, setCurrentReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      const data = await AsyncStorage.getItem('reports');
      if (data) {
        setReports(JSON.parse(data));
      }
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const uploadReport = async (fileUri: string, ocrText: string, analysis: LabAnalysis): Promise<Report> => {
    try {
      setLoading(true);
      
      const newReport: Report = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        fileUri,
        ocrText,
        analysis,
        processed: true,
      };

      const updatedReports = [newReport, ...reports];
      setReports(updatedReports);
      setCurrentReport(newReport);
      
      await AsyncStorage.setItem('reports', JSON.stringify(updatedReports));
      
      return newReport;
    } catch (error) {
      console.error('Error uploading report:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = async () => {
    await loadReports();
  };

  const getReportById = (id: string): Report | undefined => {
    return reports.find(report => report.id === id);
  };

  const deleteReport = async (id: string) => {
    try {
      const updatedReports = reports.filter(r => r.id !== id);
      setReports(updatedReports);
      
      if (currentReport?.id === id) {
        setCurrentReport(null);
      }
      
      await AsyncStorage.setItem('reports', JSON.stringify(updatedReports));
    } catch (error) {
      console.error('Error deleting report:', error);
      throw error;
    }
  };

  const updateReportAnalysis = async (id: string, analysis: LabAnalysis) => {
    try {
      const updatedReports = reports.map(report => 
        report.id === id ? { ...report, analysis, processed: true } : report
      );
      
      setReports(updatedReports);
      await AsyncStorage.setItem('reports', JSON.stringify(updatedReports));
    } catch (error) {
      console.error('Error updating report analysis:', error);
      throw error;
    }
  };

  const getRecentReports = (limit: number = 5): Report[] => {
    return reports
      .filter(report => report.processed)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);
  };

  const getReportsByDateRange = (startDate: Date, endDate: Date): Report[] => {
    return reports.filter(report => {
      const reportDate = new Date(report.date);
      return reportDate >= startDate && reportDate <= endDate;
    });
  };

  const clearAllReports = async () => {
    try {
      setReports([]);
      setCurrentReport(null);
      await AsyncStorage.removeItem('reports');
    } catch (error) {
      console.error('Error clearing reports:', error);
      throw error;
    }
  };

  const exportReport = (report: Report) => {
    // This would implement PDF export functionality
    // For now, return the report data that can be used for sharing
    return {
      reportData: report,
      exportFormat: 'json', // Could be 'pdf', 'json', etc.
    };
  };

  return {
    reports,
    currentReport,
    loading,
    uploadReport,
    fetchReports,
    getReportById,
    deleteReport,
    updateReportAnalysis,
    getRecentReports,
    getReportsByDateRange,
    clearAllReports,
    exportReport,
    setCurrentReport,
  };
};
