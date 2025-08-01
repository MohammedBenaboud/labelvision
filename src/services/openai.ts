import axios from 'axios';

const OPENAI_API_KEY = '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';
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export async function getOpenAIInterpretation(reportText: string) {
  try {
    const response = await axios.post(OPENAI_API_URL, {
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: 'You are a medical assistant. Interpret the following lab report and provide a health summary and advice.' },
        { role: 'user', content: reportText },
      ],
      max_tokens: 512,
      temperature: 0.7,
    }, {
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw error;
  }
}
