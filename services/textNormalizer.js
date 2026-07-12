/**
 * Text normalizer that strips zero-width spaces, collapses multiple whitespaces,
 * lowercases characters, maps common teencodes, and tracks original text character offsets.
 */
export function normalizeText(text) {
  if (typeof text !== 'string') {
    return { normalizedText: '', mapIndex: [] };
  }

  // Pre-clean: strip zero-width characters but preserve indices
  // To keep mapping accurate, we process the text character-by-character to filter zero-width spaces
  const cleanChars = [];
  const cleanOriginalIndices = [];
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    // Zero-width characters: \u200B, \u200C, \u200D, \uFEFF
    if (/[\u200B-\u200D\uFEFF]/.test(char)) {
      continue;
    }
    cleanChars.push(char);
    cleanOriginalIndices.push(i);
  }
  const cleanText = cleanChars.join('');

  // Teencode map for single tokens (dots removed or lowercase)
  const teencodeMap = {
    'c4m': 'cam',
    'k3t': 'ket',
    'g1ảm': 'giam',
    'g1am': 'giam',
    'h1eu': 'hieu',
    'q1ua': 'qua',
    'ib': 'inbox',
    'zalo': 'zalo',
    'sđt': 'so dien thoai',
    'sdt': 'so dien thoai',
    'lh': 'lien he',
    'đt': 'dien thoai',
    'dt': 'dien thoai',
    'km': 'khuyen mai'
  };

  let normalizedText = '';
  const mapIndex = [];

  // Tokenize using regex: matches whitespace, word characters (including Vietnamese), or punctuation
  const regex = /(\s+|[a-zA-Z0-9_À-ỹ\.\-]+|[^a-zA-Z0-9_À-ỹ\s])/gu;
  let match;

  while ((match = regex.exec(cleanText)) !== null) {
    const token = match[0];
    const origStartInClean = match.index;
    const tokenLower = token.toLowerCase();

    // Handle teencode lookup
    let normalizedToken = tokenLower;
    // Strip dots (e.g. z.a.l.o -> zalo) for checking
    const dotless = tokenLower.replace(/\./g, '');
    
    if (teencodeMap[tokenLower]) {
      normalizedToken = teencodeMap[tokenLower];
    } else if (teencodeMap[dotless]) {
      normalizedToken = teencodeMap[dotless];
    }

    const startNormIdx = normalizedText.length;
    normalizedText += normalizedToken;
    const endNormIdx = normalizedText.length;

    const origLength = token.length;
    const normLength = normalizedToken.length;

    for (let i = startNormIdx; i < endNormIdx; i++) {
      const relIdx = i - startNormIdx;
      // Proportional mapping from normalized token back to original indices in cleanText
      const cleanCharIdx = origStartInClean + Math.min(Math.floor((relIdx / normLength) * origLength), origLength - 1);
      // Map to the actual original index (before zero-width spaces were removed)
      mapIndex.push(cleanOriginalIndices[cleanCharIdx]);
    }
  }

  // Spacing cleanup: collapse multiple consecutive spaces in normalizedText, updating mapIndex
  let collapsedText = '';
  const collapsedMapIndex = [];
  for (let i = 0; i < normalizedText.length; i++) {
    const char = normalizedText[i];
    if (char === ' ') {
      if (collapsedText[collapsedText.length - 1] !== ' ') {
        collapsedText += ' ';
        collapsedMapIndex.push(mapIndex[i]);
      }
    } else {
      collapsedText += char;
      collapsedMapIndex.push(mapIndex[i]);
    }
  }

  return {
    normalizedText: collapsedText,
    mapIndex: collapsedMapIndex
  };
}
