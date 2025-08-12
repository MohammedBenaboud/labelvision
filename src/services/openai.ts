import axios from 'axios';
import config from '../config/config';

export interface LabAnalysis {
  summary: string;
  values: LabValue[];
  recommendations: string[];
  riskFactors: string[];
  overallStatus: 'normal' | 'attention' | 'concern';
}

export interface LabValue {
  name: string;
  value: number;
  unit: string;
  status: 'normal' | 'high' | 'low';
  reference_range: string;
  interpretation: string;
}

export async function getOpenAIInterpretation(reportText: string, userProfile?: any): Promise<LabAnalysis> {
  try {
    const systemPrompt = `You are a medical AI assistant specialized in interpreting lab reports. 
    Analyze the provided lab report and return a structured JSON response with:
    1. summary - Brief overall assessment
    2. values - Array of lab values with interpretations
    3. recommendations - Health recommendations
    4. riskFactors - Identified risk factors
    5. overallStatus - 'normal', 'attention', or 'concern'
    
    For each lab value, provide:
    - name (standardized name)
    - value (numerical value)
    - unit (measurement unit)
    - status ('normal', 'high', 'low')
    - reference_range (normal range)
    - interpretation (what this means for health)
    
    Be professional, accurate, and include disclaimers about consulting healthcare providers.`;

    const userPrompt = `Lab report text: ${reportText}
    
    ${userProfile ? `Patient info: Age: ${userProfile.age}, Gender: ${userProfile.gender}, Medical conditions: ${userProfile.medicalConditions?.join(', ') || 'None'}` : ''}
    
    Please analyze this lab report and provide structured interpretation.`;

    const response = await axios.post(
      `${config.apis.openai.baseUrl}/chat/completions`,
      {
        model: config.apis.openai.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 1000,
        temperature: 0.3,
        response_format: { type: "json_object" }
      },
      {
        headers: {
          'Authorization': `Bearer ${config.apis.openai.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const result = JSON.parse(response.data.choices[0].message.content);
    return result as LabAnalysis;
  } catch (error) {
    console.error('OpenAI API error:', error);
    
    // Fallback response if API fails
    return {
      summary: 'Unable to analyze report automatically. Please consult with your healthcare provider.',
      values: [],
      recommendations: ['Consult your healthcare provider for interpretation'],
      riskFactors: [],
      overallStatus: 'attention'
    };
  }
}

export async function getHealthAdvice(reportAnalysis: LabAnalysis, userProfile: any): Promise<string> {
  try {
    const systemPrompt = `You are a health advisor AI. Based on lab results analysis and user profile, provide personalized health advice.
    Focus on:
    1. Dietary recommendations
    2. Exercise suggestions
    3. Lifestyle modifications
    4. When to follow up with healthcare providers
    
    Be supportive, actionable, and emphasize the importance of professional medical consultation.`;

    const userPrompt = `Lab Analysis Summary: ${reportAnalysis.summary}
    Key Values: ${reportAnalysis.values.map(v => `${v.name}: ${v.value} ${v.unit} (${v.status})`).join(', ')}
    Risk Factors: ${reportAnalysis.riskFactors.join(', ')}
    
    User Profile:
    - Age: ${userProfile.age || 'Unknown'}
    - Gender: ${userProfile.gender || 'Unknown'}
    - Weight: ${userProfile.weight || 'Unknown'} kg
    - Height: ${userProfile.height || 'Unknown'} cm
    - Medical Conditions: ${userProfile.medicalConditions?.join(', ') || 'None'}
    - Allergies: ${userProfile.allergies?.join(', ') || 'None'}
    
    Please provide personalized health advice.`;

    const response = await axios.post(
      `${config.apis.openai.baseUrl}/chat/completions`,
      {
        model: config.apis.openai.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 800,
        temperature: 0.7,
      },
      {
        headers: {
          'Authorization': `Bearer ${config.apis.openai.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI Health Advice API error:', error);
    return 'Unable to generate personalized advice. Please consult with your healthcare provider for guidance based on your lab results.';
  }
}
