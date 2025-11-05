// Local AI Summary Service (Rule-based extractive summarization)

/**
 * Generate a summary from text content
 * This is a simple extractive summary based on sentence scoring
 * Can be replaced with more sophisticated NLP or external AI in the future
 */
exports.generateSummary = (text, maxSentences = 3) => {
  if (!text || typeof text !== 'string') {
    return '';
  }

  // Split into sentences
  const sentences = text
    .replace(/\n+/g, ' ')
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);

  if (sentences.length <= maxSentences) {
    return sentences.join('. ') + '.';
  }

  // Score sentences based on:
  // 1. Position (earlier sentences often contain key info)
  // 2. Length (medium-length sentences preferred)
  // 3. Keywords presence
  const keywords = extractKeywords(text);

  const scoredSentences = sentences.map((sentence, index) => {
    let score = 0;

    // Position score (first sentences are important)
    score += (sentences.length - index) / sentences.length;

    // Length score (prefer medium length)
    const wordCount = sentence.split(/\s+/).length;
    if (wordCount >= 10 && wordCount <= 25) {
      score += 0.5;
    }

    // Keyword score
    const lowerSentence = sentence.toLowerCase();
    keywords.forEach((keyword) => {
      if (lowerSentence.includes(keyword)) {
        score += 0.3;
      }
    });

    return { sentence, score, index };
  });

  // Sort by score and get top sentences
  const topSentences = scoredSentences
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences)
    .sort((a, b) => a.index - b.index)
    .map((item) => item.sentence);

  return topSentences.join('. ') + '.';
};

/**
 * Extract keywords from text (simple frequency-based approach)
 */
const extractKeywords = (text, topN = 10) => {
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
    'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
    'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those', 'it',
    'he', 'she', 'they', 'we', 'you', 'i',
  ]);

  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter((word) => word.length > 3 && !stopWords.has(word));

  const frequency = {};
  words.forEach((word) => {
    frequency[word] = (frequency[word] || 0) + 1;
  });

  return Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map((entry) => entry[0]);
};

/**
 * Generate key points from content
 */
exports.generateKeyPoints = (text, maxPoints = 5) => {
  const sentences = text
    .replace(/\n+/g, ' ')
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);

  // Look for sentences that start with action words or contain numbers/data
  const actionWords = ['announced', 'revealed', 'stated', 'reported', 'said', 'confirmed'];
  
  const keyPoints = sentences
    .filter((sentence) => {
      const lower = sentence.toLowerCase();
      return actionWords.some((word) => lower.includes(word)) || /\d+/.test(sentence);
    })
    .slice(0, maxPoints);

  return keyPoints.length > 0 ? keyPoints : sentences.slice(0, maxPoints);
};
