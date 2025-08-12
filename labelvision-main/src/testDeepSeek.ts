import { getHealthInterpretation } from './services/deepseek';

async function testDeepSeek() {
    const reportText = "Sample health report text"; // Replace with actual text
    try {
        const result = await getHealthInterpretation(reportText);
        console.log('Result:', result);
    } catch (error) {
        console.error('Error:', error);
    }
}

testDeepSeek();
