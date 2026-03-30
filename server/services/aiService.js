const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'google/gemini-2.5-flash';

/**
 * Build the prompt for AI analysis
 */
function buildPrompt(symptoms, prescriptionText, triageFlags) {
  let prompt = `Analyze patient symptoms and provide clinical decision support in JSON format.

SYMPTOMS: ${symptoms}`;

  if (prescriptionText && prescriptionText.trim()) {
    prompt += `\n\nMEDICAL HISTORY (extracted text): ${prescriptionText.substring(0, 1500)}`;
  }

  if (triageFlags && triageFlags.length > 0) {
    prompt += `\n\nEMERGENCY FLAGS: ${triageFlags.join(', ')}`;
  }

  prompt += `\n\nRespond with JSON only:
{"predicted_condition":"condition name","confidence_score":75,"risk_level":"Moderate","recommended_specialist":"specialist type","clinical_reasoning":"brief analysis","red_flags":[]}`;

  return prompt;
}

/**
 * Parse AI response safely
 */
function parseAIResponse(responseText) {
  try {
    let jsonStr = responseText.trim();
    
    // Remove markdown code blocks
    jsonStr = jsonStr.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    
    // Find JSON object
    const startIdx = jsonStr.indexOf('{');
    const endIdx = jsonStr.lastIndexOf('}');
    
    if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
      jsonStr = jsonStr.substring(startIdx, endIdx + 1);
    }
    
    // Fix truncated JSON by closing open quotes/brackets
    if (!jsonStr.endsWith('}')) {
      // Count open/close quotes
      const quotes = (jsonStr.match(/"/g) || []).length;
      if (quotes % 2 !== 0) {
        jsonStr += '"';
      }
      // Close any open brackets
      const openBrackets = (jsonStr.match(/\[/g) || []).length;
      const closeBrackets = (jsonStr.match(/\]/g) || []).length;
      for (let i = 0; i < openBrackets - closeBrackets; i++) {
        jsonStr += ']';
      }
      // Close the object
      jsonStr += '}';
    }
    
    // Try to parse
    const parsed = JSON.parse(jsonStr);
    
    return {
      success: true,
      data: {
        predicted_condition: parsed.predicted_condition || 'Medical Assessment',
        confidence_score: typeof parsed.confidence_score === 'number' ? Math.max(0, Math.min(100, parsed.confidence_score)) : 50,
        risk_level: ['Low', 'Moderate', 'High', 'Emergency'].includes(parsed.risk_level) ? parsed.risk_level : 'Moderate',
        recommended_specialist: parsed.recommended_specialist || 'General Practitioner',
        clinical_reasoning: parsed.clinical_reasoning || 'Consult a healthcare professional.',
        red_flags: Array.isArray(parsed.red_flags) ? parsed.red_flags : []
      }
    };
  } catch (error) {
    console.error('JSON parse failed:', error.message);
    console.error('Raw response:', responseText.substring(0, 300));
    
    // Create fallback from raw text
    let riskLevel = 'Moderate';
    const text = responseText.toLowerCase();
    if (text.includes('emergency')) riskLevel = 'Emergency';
    else if (text.includes('high risk') || text.includes('high')) riskLevel = 'High';
    else if (text.includes('low risk') || text.includes('low')) riskLevel = 'Low';
    
    // Try to extract condition name from response
    let condition = 'Medical Assessment';
    const conditionMatch = responseText.match(/predicted_condition["\s:]+([^",\n]+)/i);
    if (conditionMatch) condition = conditionMatch[1].trim();
    
    return {
      success: true,
      data: {
        predicted_condition: condition,
        confidence_score: 40,
        risk_level: riskLevel,
        recommended_specialist: 'General Practitioner',
        clinical_reasoning: responseText.substring(0, 400),
        red_flags: []
      }
    };
  }
}

/**
 * Call OpenRouter API for analysis
 */
async function analyzeWithAI({ symptoms, prescriptionText, triageFlags }) {
  try {
    const prompt = buildPrompt(symptoms, prescriptionText, triageFlags);
    
    const response = await axios.post(OPENROUTER_API_URL, {
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are a medical AI that responds only with JSON. Analyze symptoms and provide clinical decision support.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.2,
      max_tokens: 800
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });
    
    if (response.data?.choices?.[0]?.message?.content) {
      const aiResponse = response.data.choices[0].message.content;
      console.log('AI Response length:', aiResponse.length);
      
      const parsed = parseAIResponse(aiResponse);
      return {
        success: parsed.success,
        analysis: parsed.data
      };
    } else {
      throw new Error('No response from AI');
    }
  } catch (error) {
    console.error('AI service error:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = { analyzeWithAI };
