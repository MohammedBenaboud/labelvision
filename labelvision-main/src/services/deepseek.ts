import axios from 'axios';
import fs from 'fs';
import path from 'path';

const DEEPSEEK_API_KEY = fs.readFileSync(path.resolve(__dirname, '../config/deepseek_key.txt'), 'utf-8').trim();
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/health-interpret'; // Replace with actual endpoint

export async function getHealthInterpretation(reportText: string) {
  try {
    const response = await axios.post(DEEPSEEK_API_URL, {
      report: reportText,
    }, {
      headers: {
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('DeepSeek API error:', error);
    throw error;
  }
}
