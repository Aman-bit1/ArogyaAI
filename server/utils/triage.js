/**
 * Triage Engine - Local rule-based emergency detection
 * Detects keywords indicating potential medical emergencies
 */

const emergencyKeywords = [
  'chest pain',
  'breathing difficulty',
  'shortness of breath',
  'unconscious',
  'unresponsive',
  'seizure',
  'severe bleeding',
  'heavy bleeding',
  'high fever',
  'fever over 103',
  'stroke symptoms',
  'face drooping',
  'arm weakness',
  'speech difficulty',
  'sudden numbness',
  'confusion',
  'trouble speaking',
  'trouble seeing',
  'sudden severe headache',
  'catastrophic headache',
  'severe abdominal pain',
  'abdominal rigidity',
  'vomiting blood',
  'blood in stool',
  'difficulty swallowing',
  'choking',
  'anaphylaxis',
  'allergic reaction',
  'swelling of throat',
  'wheezing',
  'loss of consciousness',
  'heart attack',
  'cardiac arrest',
  'respiratory arrest',
  'paralysis'
];

/**
 * Analyze text for emergency indicators
 * @param {string} text - Symptoms or description text
 * @returns {Object} { isEmergency: boolean, flags: string[] }
 */
function analyzeTriage(text) {
  if (!text || typeof text !== 'string') {
    return { isEmergency: false, flags: [] };
  }
  
  const lowerText = text.toLowerCase();
  const foundFlags = [];
  
  emergencyKeywords.forEach(keyword => {
    if (lowerText.includes(keyword.toLowerCase())) {
      foundFlags.push(keyword);
    }
  });
  
  // Additional pattern-based detection
  const patterns = [
    { regex: /fever\s+(?:over|above|higher than)\s+10[2-9]/i, flag: 'High fever' },
    { regex: /pain\s+(?:rating|scale)\s+(?:8|9|10)\s*(?:out of|\/)\s*10/i, flag: 'Severe pain' },
    { regex: /cannot\s+(?:breathe|breath)/i, flag: 'Breathing difficulty' },
    { regex: /chest\s+(?:pressure|tightness|discomfort)/i, flag: 'Chest symptoms' },
    { regex: /sudden\s+(?:onset|attack)/i, flag: 'Sudden onset' },
    { regex: /worst\s+(?:pain|headache)\s+(?:of|in)\s+(?:my|their)\s+life/i, flag: 'Extreme pain' },
    { regex: /not\s+(?:moving|feeling)\s+(?:one|a)\s+(?:side|arm|leg)/i, flag: 'Paralysis symptoms' }
  ];
  
  patterns.forEach(pattern => {
    if (pattern.regex.test(text)) {
      if (!foundFlags.includes(pattern.flag)) {
        foundFlags.push(pattern.flag);
      }
    }
  });
  
  const isEmergency = foundFlags.length > 0;
  
  return {
    isEmergency,
    flags: foundFlags
  };
}

/**
 * Determine risk level based on triage and AI results
 * @param {Object} triageResult - Result from analyzeTriage
 * @param {string} aiRiskLevel - Risk level from AI analysis
 * @returns {string} Final risk level
 */
function determineRiskLevel(triageResult, aiRiskLevel) {
  if (triageResult.isEmergency) {
    return 'Emergency';
  }
  
  // If AI already detected emergency, respect it
  if (aiRiskLevel === 'Emergency') {
    return 'Emergency';
  }
  
  // Otherwise, use AI's risk level (default to Moderate if not provided)
  const validLevels = ['Low', 'Moderate', 'High', 'Emergency'];
  if (validLevels.includes(aiRiskLevel)) {
    return aiRiskLevel;
  }
  
  return 'Moderate';
}

module.exports = {
  analyzeTriage,
  determineRiskLevel
};
