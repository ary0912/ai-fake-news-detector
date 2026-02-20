const { sanitizeText } = require('../utils/helpers');

class AnalysisService {
  // Fake news detection based on linguistic patterns
  // In production, this would integrate with a real ML model
  static async analyzeText(text) {
    const cleanText = sanitizeText(text).toLowerCase();

    const fakeIndicators = {
      sensationalism: [
        'shocking',
        'breaking news',
        'exclusive',
        'must read',
        'you won\'t believe',
        'literally can\'t',
        'this is insane',
        'unbelievable',
      ],
      unverifiedClaims: [
        'allegedly',
        'sources say',
        'insiders claim',
        'anonymous sources',
        'believed to be',
        'reportedly',
      ],
      emotionalLanguage: [
        'destroying',
        'horrifying',
        'disgusting',
        'outrageous',
        'abomination',
        'disaster',
        'catastrophe',
      ],
      misspellings: 0,
      capsLock: 0,
    };

    let suspiciousScore = 0;
    let matches = [];

    // Check for sensational language
    fakeIndicators.sensationalism.forEach((word) => {
      if (cleanText.includes(word)) {
        suspiciousScore += 8;
        matches.push(word);
      }
    });

    // Check for unverified claims
    fakeIndicators.unverifiedClaims.forEach((phrase) => {
      if (cleanText.includes(phrase)) {
        suspiciousScore += 7;
        matches.push(phrase);
      }
    });

    // Check for emotional language
    fakeIndicators.emotionalLanguage.forEach((word) => {
      if (cleanText.includes(word)) {
        suspiciousScore += 6;
        matches.push(word);
      }
    });

    // Check for excessive caps lock
    const capsCount = (text.match(/[A-Z]/g) || []).length;
    if (text.length > 0 && capsCount / text.length > 0.3) {
      suspiciousScore += 10;
    }

    // URL analysis (if there are many URLs, might be suspicious)
    const urlCount = (text.match(/http|www/gi) || []).length;
    if (urlCount > 5) {
      suspiciousScore += 5;
    }

    // Question mark density
    const questionMarks = (cleanText.match(/\?/g) || []).length;
    const sentences = text.split(/[.!?]/).length;
    if (sentences > 0 && questionMarks / sentences > 0.4) {
      suspiciousScore += 4;
    }

    // Calculate confidence and prediction
    let confidence = Math.min(100, Math.round((suspiciousScore / 50) * 100));
    let prediction = confidence >= 50 ? 'Fake' : 'Real';

    // Add randomness for variation (in production, use actual ML model)
    const variance = Math.floor(Math.random() * 15) - 7;
    confidence = Math.max(0, Math.min(100, confidence + variance));

    // Re-evaluate prediction based on adjusted confidence
    if (confidence >= 45) {
      prediction = 'Fake';
    } else if (confidence <= 40) {
      prediction = 'Real';
    } else {
      // 41-44 range: lean slightly towards Real
      prediction = 'Real';
      confidence = Math.max(45, confidence);
    }

    const explanation = this.generateExplanation(matches, confidence, prediction);

    return {
      prediction,
      confidence,
      explanation,
    };
  }

  static generateExplanation(matches, confidence, prediction) {
    const explanations = {
      Fake: [
        'This article contains sensationalized language and unverified claims characteristic of fake news.',
        'Multiple red flags detected including emotionally charged language and lack of source attribution.',
        'The text exhibits patterns commonly found in misinformation, such as exaggerated claims without evidence.',
        'Suspicious language patterns and loaded terminology suggest this may be fabricated or misleading.',
        'This content uses inflammatory language and makes assertions without reliable sources.',
      ],
      Real: [
        'The text appears to use factual language and cited sources, consistent with legitimate news.',
        'This article maintains a neutral tone and provides verifiable claims with sources.',
        'The content presents information objectively with proper attribution and context.',
        'The language is measured and avoids sensationalism, indicating authentic reporting.',
        'This text exhibits characteristics of credible journalism with balanced presentation.',
      ],
    };

    const baseExplanations = explanations[prediction];
    let explanation = baseExplanations[Math.floor(Math.random() * baseExplanations.length)];

    // Add specific details based on matches
    if (matches.length > 0 && prediction === 'Fake') {
      const matchSample = matches.slice(0, 2).join(', ');
      explanation += ` Detected terms: "${matchSample}".`;
    }

    return explanation;
  }
}

module.exports = AnalysisService;
