// Capital letter mappings for Free Fire style (A-Z)
const capitalMappings: Record<string, string> = {
  A: "ꭺ",
  B: "ᏼ",
  C: "ꮳ",
  D: "ꭰ",
  E: "ꭼ",
  F: "ғ",
  G: "ꮆ",
  H: "ꮋ",
  I: "ꮖ",
  J: "ꭻ",
  K: "ꮶ",
  L: "ꮮ",
  M: "ꮇ",
  N: "ɴ",
  O: "ꭷ",
  P: "ꮲ",
  Q: "ҩ",
  R: "ꭱ",
  S: "ꮪ",
  T: "ꭲ",
  U: "᭘",
  V: "ꮩ",
  W: "ꮃ",
  X: "ꪎ",
  Y: "ꪩ",
  Z: "ȥ",
};

// Small caps mappings for lowercase letters
const smallCapsMappings: Record<string, string> = {
  a: "ᴀ",
  b: "ʙ",
  c: "ᴄ",
  d: "ᴅ",
  e: "ᴇ",
  f: "ꜰ",
  g: "ɢ",
  h: "ʜ",
  i: "ɪ",
  j: "ᴊ",
  k: "ᴋ",
  l: "ʟ",
  m: "ᴍ",
  n: "ɴ",
  o: "ᴏ",
  p: "ᴘ",
  q: "ǫ",
  r: "ʀ",
  s: "s",
  t: "ᴛ",
  u: "ᴜ",
  v: "ᴠ",
  w: "ᴡ",
  x: "x",
  y: "ʏ",
  z: "ᴢ",
};

export interface FontStyle {
  id: string;
  name: string;
  capitalMap: Record<string, string>;
  lowercaseMap: Record<string, string>;
}

// Default Free Fire style
export const defaultStyle: FontStyle = {
  id: "freefire-classic",
  name: "Free Fire Classic",
  capitalMap: capitalMappings,
  lowercaseMap: smallCapsMappings,
};

// Convert a single character using font style
function convertChar(char: string, style: FontStyle): string {
  if (style.capitalMap[char]) {
    return style.capitalMap[char];
  }
  if (style.lowercaseMap[char]) {
    return style.lowercaseMap[char];
  }
  return char;
}

// Check if bracket content is a control code (no spaces after [ or before ])
function isControlCode(content: string): boolean {
  // Empty brackets or just spaces = not a control code
  if (content.trim() === '') return false;
  
  // If first char is not a space AND last char is not a space, it's a control code
  // e.g., [b], [FF0000], [battle] are control codes
  // e.g., [ b ], [ fire ] are NOT control codes (spaced brackets)
  return content.length > 0 && content[0] !== ' ' && content[content.length - 1] !== ' ';
}

// Convert text using a specific font style with smart bracket detection
export function convertText(text: string, style: FontStyle = defaultStyle): string {
  let result = '';
  let i = 0;
  
  while (i < text.length) {
    // Check for opening bracket
    if (text[i] === '[') {
      // Find the closing bracket
      const closingIndex = text.indexOf(']', i + 1);
      
      if (closingIndex !== -1) {
        const bracketContent = text.slice(i + 1, closingIndex);
        
        if (isControlCode(bracketContent)) {
          // Control code: keep entire bracket expression unchanged
          result += text.slice(i, closingIndex + 1);
          i = closingIndex + 1;
          continue;
        } else {
          // Spaced brackets: convert the inner content with stylish fonts
          result += '[';
          for (const char of bracketContent) {
            result += convertChar(char, style);
          }
          result += ']';
          i = closingIndex + 1;
          continue;
        }
      }
    }
    
    // Regular character outside brackets: apply font conversion
    result += convertChar(text[i], style);
    i++;
  }
  
  return result;
}

// Free Fire bio character limit
export const FREE_FIRE_BIO_LIMIT = 50;

export function getCharacterCount(text: string): number {
  return text.length;
}

export function isOverLimit(text: string, limit: number = FREE_FIRE_BIO_LIMIT): boolean {
  return text.length > limit;
}
