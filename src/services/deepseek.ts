import axios from 'axios';

const DEEPSEEK_API_KEY = 'sk-57e775edece942229d90059e43522471';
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
