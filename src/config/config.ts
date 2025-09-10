// Configuration file for API keys and settings
// Secrets must come from environment variables or secure storage.

const config = {
  // API Configuration
  apis: {
    openai: {
      // Read from env only; do not hardcode secrets
      apiKey: process.env.OPENAI_API_KEY || '',
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4o-mini', // More cost-effective model
    },
    deepseek: {
      apiKey: process.env.DEEPSEEK_API_KEY || '',
      baseUrl: 'https://api.deepseek.com/v1',
    },
    // Supabase configuration for auth and database
    supabase: {
      url: process.env.SUPABASE_URL || '',
      anonKey: process.env.SUPABASE_ANON_KEY || '',
    },
    // For OCR - you can use Google Cloud Vision, OCR.space (fallback), AWS Textract, or Tesseract.js
    ocr: {
      provider: 'google-vision', // 'tesseract' | 'google-vision' | 'aws-textract' | 'ocr-space'
      googleVision: {
        apiKey: process.env.GOOGLE_VISION_API_KEY || '',
      },
      ocrSpace: {
        apiKey: process.env.OCR_SPACE_API_KEY || '', // demo key should be set via env
      }
    }
  },

  // App Configuration
  app: {
    name: 'LabVision',
    version: '1.0.0',
    freemium: {
      freeUsageLimit: 3,
      features: {
        basicAnalysis: true,
        advancedAnalysis: false,
        healthAdvice: 'limited', // 'limited' | 'full' | false
        exportPdf: false,
        unlimitedStorage: false,
      }
    }
  },

  // Health Data Configuration
  health: {
    // Normal ranges for common lab values
    normalRanges: {
      glucose: { min: 70, max: 100, unit: 'mg/dL' },
      cholesterol: { min: 0, max: 200, unit: 'mg/dL' },
      hdl: { min: 40, max: 100, unit: 'mg/dL' },
      ldl: { min: 0, max: 100, unit: 'mg/dL' },
      triglycerides: { min: 0, max: 150, unit: 'mg/dL' },
      hemoglobin: {
        male: { min: 13.8, max: 17.2, unit: 'g/dL' },
        female: { min: 12.1, max: 15.1, unit: 'g/dL' }
      },
      hematocrit: {
        male: { min: 40.7, max: 50.3, unit: '%' },
        female: { min: 36.1, max: 44.3, unit: '%' }
      },
      creatinine: {
        male: { min: 0.7, max: 1.3, unit: 'mg/dL' },
        female: { min: 0.6, max: 1.1, unit: 'mg/dL' }
      },
      bun: { min: 7, max: 20, unit: 'mg/dL' },
      alt: { min: 7, max: 56, unit: 'U/L' },
      ast: { min: 10, max: 40, unit: 'U/L' },
      tsh: { min: 0.4, max: 4.0, unit: 'mIU/L' },
    }
  },

  // Theme Configuration
  theme: {
    colors: {
      primary: '#3498db',
      secondary: '#2ecc71',
      warning: '#f39c12',
      error: '#e74c3c',
      success: '#27ae60',
      background: '#f8f9fa',
      backgroundLight: '#ffffff',
      text: '#2c3e50',
      textLight: '#7f8c8d',
      border: '#ecf0f1',
    },
    font: {
      size: {
        xs: 12,
        sm: 14,
        md: 16,
        lg: 18,
        xl: 20,
        xxl: 24,
      }
    },
    radius: {
      sm: 4,
      md: 8,
      lg: 12,
      xl: 16,
    }
  }
};

export default config;