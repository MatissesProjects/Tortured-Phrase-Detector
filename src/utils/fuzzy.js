// src/utils/fuzzy.js

/**
 * Calculates the Levenshtein distance between two strings.
 */
function levenshteinDistance(a, b) {
  const matrix = Array.from({ length: a.length + 1 }, (_, i) => 
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1].toLowerCase() === b[j - 1].toLowerCase() ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,      // deletion
        matrix[i][j - 1] + 1,      // insertion
        matrix[i - 1][j - 1] + cost // substitution
      );
    }
  }
  return matrix[a.length][b.length];
}

/**
 * Checks if a string is a fuzzy match for a target phrase.
 * Threshold is the maximum allowed Levenshtein distance.
 */
function isFuzzyMatch(str, target, threshold = 2) {
  // Quick length check to avoid expensive matrix calculation
  if (Math.abs(str.length - target.length) > threshold) return false;
  
  // Basic normalization
  const s = str.trim().toLowerCase();
  const t = target.trim().toLowerCase();
  
  if (s === t) return true;
  
  const distance = levenshteinDistance(s, t);
  return distance <= threshold;
}
