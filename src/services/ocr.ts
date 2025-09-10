// OCR service using Google Cloud Vision API
// Requires: axios, expo-file-system

import axios from 'axios';
import * as FileSystem from 'expo-file-system';
import config from '../config/config';

export async function extractTextFromImage(imageUri: string): Promise<string> {
  if (!imageUri) return '';

  const provider = config.apis?.ocr?.provider || 'tesseract';
  if (provider !== 'google-vision') {
    // Placeholder for other providers; return empty so caller can fallback
    return '';
  }

  const apiKey = config.apis?.ocr?.googleVision?.apiKey;
  if (!apiKey) throw new Error('Google Vision API key is missing in config');

  try {
    // Read image as base64
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const url = `https://vision.googleapis.com/v1/images:annotate?key=${encodeURIComponent(apiKey)}`;

    const body = {
      requests: [
        {
          image: { content: base64 },
          features: [{ type: 'TEXT_DETECTION' }],
        },
      ],
    };

    const { data } = await axios.post(url, body, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000,
    });

    const responses = data?.responses || [];
    const first = responses[0];
    if (!first) return '';

    // Prefer fullTextAnnotation if available
    const fullText = first.fullTextAnnotation?.text;
    if (fullText && typeof fullText === 'string') return fullText.trim();

    const firstAnnotation = first.textAnnotations?.[0]?.description;
    if (firstAnnotation && typeof firstAnnotation === 'string') return firstAnnotation.trim();

    return '';
  } catch (err: any) {
    console.error('Google Vision OCR error:', err);

    // Fallback to OCR.space on 4xx errors (e.g., 403 API restrictions)
    try {
      const ocrSpaceKey = config.apis?.ocr?.ocrSpace?.apiKey || '';
      if (!ocrSpaceKey) return '';

      const base64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const form = new FormData();
      form.append('base64Image', `data:image/jpeg;base64,${base64}`);
      form.append('language', 'eng');
      form.append('OCREngine', '2'); // better accuracy

      const { data } = await axios.post('https://api.ocr.space/parse/image', form, {
        headers: {
          'apikey': ocrSpaceKey,
        },
        timeout: 30000,
      });

      const parsed = data?.ParsedResults?.[0]?.ParsedText;
      if (parsed && typeof parsed === 'string') return parsed.trim();
    } catch (fallbackErr) {
      console.error('OCR.space fallback error:', fallbackErr);
    }

    return '';
  }
}

export default { extractTextFromImage };