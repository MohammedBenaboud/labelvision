import axios from 'axios';

const API_BASE_URL = 'https://api.example.com'; // Replace with your actual API base URL

// Function to perform OCR extraction
export const extractTextFromImage = async (imageData: FormData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/ocr`, imageData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        throw new Error('Error extracting text from image: ' + error.message);
    }
};

// Function to get health interpretations
export const getHealthInterpretation = async (reportData: any) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/interpret`, reportData);
        return response.data;
    } catch (error) {
        throw new Error('Error getting health interpretation: ' + error.message);
    }
};

// Function to authenticate user
export const authenticateUser = async (credentials: { email: string; password: string }) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/auth/login`, credentials);
        return response.data;
    } catch (error) {
        throw new Error('Error authenticating user: ' + error.message);
    }
};