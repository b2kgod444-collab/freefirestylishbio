import { useState, useMemo, useRef } from "react";
import { Copy, Check, Flame, Zap, AlertTriangle, Palette, Type } from "lucide-react";
import { convertText, FREE_FIRE_BIO_LIMIT } from "@/lib/fontConverter";
import { cn } from "@/lib/utils";

const PREDEFINED_COLORS = [
  { name: "Red", value: "#FF0000" },
  { name: "Yellow", value: "#FFFF00" },
  { name: "Green", value: "#00FF00" },
  { name: "Blue", value: "#0000FF" },
  { name: "Pink", value: "#FF69B4" },
  { name: "Cyan", value: "#00FFFF" },
];

const MAX_INPUT_LENGTH = 500;

// Tag pattern for matching [b], [i], [c], or [HEXCOLOR]
const TAG_REGEX = /\[(b|i|c|[0-9A-Fa-f]{6})\]/g;

// Count only visible characters (excluding tags)
function countVisibleChars(text: string): number {
  return text.replace(TAG_REGEX, '').length;
}

// Parse and render text with cumulative Free Fire tags
function renderPreviewText(text: string, baseColor: string): React.ReactNode[] {
  const elements: React.ReactNode[] = [];
  
  // Current formatting state (cumulative)
  let isBold = false;
  let isItalic = false;
  let isHighlight = false;
  let currentColor = baseColor;
  
  let i = 0;
  let currentText = '';
  let elementKey = 0;
  
  const flushText = () => {
    if (currentText) {
      const style: React.CSSProperties = {
        fontWeight: isBold ? 'bold' : 'normal',
        fontStyle: isItalic ? 'italic' : 'normal',
        color: currentColor,
        opacity: isHighlight ? 1 : 0.9,
      };
      elements.push(
        <span key={elementKey++} style={style}>
          {currentText}
        </span>
      );
      currentText = '';
    }
  };
  
  while (i < text.length) {
    // Check for tag at current position
    if (text[i] === '[') {
      // Try to match a tag
      const remaining = text.slice(i);
      
      // Check for [b]
      if (remaining.startsWith('[b]')) {
        flushText();
        isBold = true;
        i += 3;
        continue;
      }
      
      // Check for [i]
      if (remaining.startsWith('[i]')) {
        flushText();
        isItalic = true;
        i += 3;
        continue;
      }
      
      // Check for [c]
      if (remaining.startsWith('[c]')) {
        flushText();
        isHighlight = true;
        i += 3;
        continue;
      }
      
      // Check for [HEXCOLOR] - 6 hex digits
      const hexMatch = remaining.match(/^\[([0-9A-Fa-f]{6})\]/);
      if (hexMatch) {
        flushText();
        currentColor = `#${hexMatch[1]}`;
        i += hexMatch[0].length;
        continue;
      }
    }
    
    // Regular character
    currentText += text[i];
    i++;
  }
  
  // Flush remaining text
  flushText();
  
  return elements;
}

export function BioGenerator() {
  const [inputText, setInputText] = useState("");
  const [copied, setCopied] = useState(false);
  const [selectedColor, setSelectedColor] = useState("#FFFFFF");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Convert text for output (keeps tags intact)
  const convertedText = useMemo(() => convertText(inputText), [inputText]);
  
  // Count only visible characters (exclude tags)
  const visibleCharCount = useMemo(() => countVisibleChars(convertedText), [convertedText]);
  const overLimit = visibleCharCount > FREE_FIRE_BIO_LIMIT;

  const handleCopy = async () => {
    if (!convertedText) return;
    
    try {
      // Copy the raw converted text (with tags)
      await navigator.clipboard.writeText(convertedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length <= MAX_INPUT_LENGTH) {
      setInputText(value);
    }
  };

  // Insert tag at cursor position
  const insertTag = (tag: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newText = inputText.slice(0, start) + tag + inputText.slice(end);
    
    if (newText.length <= MAX_INPUT_LENGTH) {
      setInputText(newText);
      // Set cursor position after the inserted tag
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + tag.length, start + tag.length);
      }, 0);
    }
  };

  // Insert color code at cursor
  const insertColorCode = (hex: string) => {
    // Convert #FF0000 to [FF0000]
    const code = `[${hex.replace('#', '')}]`;
    insertTag(code);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Color Picker Section */}
      <div className="gaming-card p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Palette className="w-5 h-5 text-fire-orange" />
          <h2 className="font-display text-lg font-semibold text-foreground">
            Color Picker
          </h2>
        </div>
        
        <div className="space-y-4">
          {/* Color Input */}
          <div className="flex items-center gap-3">
            <label className="text-sm text-muted-foreground">Custom Color:</label>
            <input
              type="color"
              value={selectedColor}
              onChange={(e) => setSelectedColor(e.target.value)}
              className="w-10 h-10 rounded-lg cursor-pointer border border-border/50 bg-transparent"
            />
            <span className="text-sm text-muted-foreground font-mono">{selectedColor}</span>
            <button
              onClick={() => insertColorCode(selectedColor)}
              className="px-3 py-1 text-sm rounded-md border border-border/50 bg-secondary text-muted-foreground hover:border-border hover:bg-secondary/80 transition-all duration-200"
            >
              Apply
            </button>
          </div>
          
          {/* Predefined Colors - Click to insert color code */}
          <div className="flex flex-wrap gap-2">
            {PREDEFINED_COLORS.map((color) => (
              <button
                key={color.name}
                onClick={() => {
                  setSelectedColor(color.value);
                  insertColorCode(color.value);
                }}
                className={cn(
                  "w-10 h-10 rounded-lg border-2 transition-all duration-200",
                  selectedColor === color.value 
                    ? "border-primary scale-110" 
                    : "border-border/50 hover:border-border"
                )}
                style={{ backgroundColor: color.value }}
                title={`${color.name} - Click to insert [${color.value.replace('#', '')}]`}
              />
            ))}
          </div>
          
          <p className="text-sm text-muted-foreground">
            Click a color to insert its code (e.g. [FF0000]) at cursor. Also sets preview base color.
          </p>
        </div>
      </div>

      {/* Text Formatting Section */}
      <div className="gaming-card p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Type className="w-5 h-5 text-electric-cyan" />
          <h2 className="font-display text-lg font-semibold text-foreground">
            Text Formatting
          </h2>
        </div>
        
        <div className="flex flex-wrap gap-3">
          {/* Bold Insert */}
          <button
            onClick={() => insertTag("[b]")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border transition-all duration-200 bg-secondary border-border/50 text-muted-foreground hover:border-border hover:bg-secondary/80"
          >
            <span className="font-bold">[b]</span>
            <span>Bold</span>
          </button>
          
          {/* Italic Insert */}
          <button
            onClick={() => insertTag("[i]")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border transition-all duration-200 bg-secondary border-border/50 text-muted-foreground hover:border-border hover:bg-secondary/80"
          >
            <span className="italic">[i]</span>
            <span>Italic</span>
          </button>
          
          {/* Color/Highlight Insert */}
          <button
            onClick={() => insertTag("[c]")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border transition-all duration-200 bg-secondary border-border/50 text-muted-foreground hover:border-border hover:bg-secondary/80"
          >
            <span>[c]</span>
            <span>Color/Highlight</span>
          </button>
        </div>
        
        <p className="text-sm text-muted-foreground">
          Click to insert tags at cursor. Tags are cumulative (no closing tags needed).
        </p>
      </div>

      {/* Input Section */}
      <div className="gaming-card p-6 space-y-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-fire-orange" />
            <h2 className="font-display text-lg font-semibold text-foreground">
              Enter Your Text
            </h2>
          </div>
          
          {/* Character Counter for Input */}
          <div className={cn(
            "flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium transition-colors",
            visibleCharCount > FREE_FIRE_BIO_LIMIT 
              ? "bg-destructive/20 text-destructive" 
              : "bg-secondary text-muted-foreground"
          )}>
            {visibleCharCount > FREE_FIRE_BIO_LIMIT && <AlertTriangle className="w-4 h-4" />}
            <span>{visibleCharCount} / {FREE_FIRE_BIO_LIMIT}</span>
          </div>
        </div>
        
        <textarea
          ref={textareaRef}
          value={inputText}
          onChange={handleInputChange}
          placeholder="Type your Free Fire bio here..."
          className="gaming-input w-full h-32 resize-none font-mono text-center"
          maxLength={MAX_INPUT_LENGTH}
        />
        
        <p className="text-sm text-muted-foreground">
          Type text with tags. Character count excludes tags. Free Fire limit is {FREE_FIRE_BIO_LIMIT} visible characters.
        </p>
      </div>

      {/* Live Preview Section */}
      <div className="gaming-card p-6 space-y-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-electric-cyan" />
            <h2 className="font-display text-lg font-semibold text-foreground">
              Live Preview
            </h2>
          </div>
          
          {/* Character Counter for Output */}
          <div className={cn(
            "flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium transition-colors",
            overLimit 
              ? "bg-destructive/20 text-destructive" 
              : "bg-secondary text-muted-foreground"
          )}>
            {overLimit && <AlertTriangle className="w-4 h-4" />}
            <span>{visibleCharCount}/{FREE_FIRE_BIO_LIMIT}</span>
          </div>
        </div>

        {/* Preview Area */}
        <div className="preview-area min-h-24 p-4 flex items-center justify-center">
          {convertedText ? (
            <p 
              className="text-xl md:text-2xl text-center break-all leading-relaxed"
              style={{ color: selectedColor }}
            >
              {renderPreviewText(convertedText, selectedColor)}
            </p>
          ) : (
            <p className="text-muted-foreground text-center">
              Your stylized bio will appear here...
            </p>
          )}
        </div>

        {/* Warning Message */}
        {overLimit && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30">
            <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0" />
            <p className="text-sm text-destructive">
              Your bio exceeds Free Fire's {FREE_FIRE_BIO_LIMIT} character limit!
            </p>
          </div>
        )}

        {/* Copy Button */}
        <button
          onClick={handleCopy}
          disabled={!convertedText}
          className={cn(
            "copy-button w-full",
            !convertedText && "opacity-50 cursor-not-allowed"
          )}
        >
          {copied ? (
            <>
              <Check className="w-5 h-5" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-5 h-5" />
              <span>Copy Bio</span>
            </>
          )}
        </button>
      </div>

      {/* Beginner User Guide */}
      <div className="gaming-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">✨</span>
          <h2 className="font-display text-lg font-semibold text-foreground">
            How This Works
          </h2>
        </div>
        
        <div className="space-y-4 text-sm text-muted-foreground">
          <div>
            <p className="mb-1">• <strong className="text-foreground">Capital letters (A–Z)</strong> generate a bold stylish font.</p>
            <p className="pl-4 font-mono text-xs">Example: Shashwat → ꮪʜᴀsʜᴡᴀᴛ</p>
          </div>
          
          <div>
            <p className="mb-1">• <strong className="text-foreground">Small letters (a–z)</strong> generate a small-caps style font.</p>
            <p className="pl-4 font-mono text-xs">Example: shashwat → ꜱʜᴀsʜᴡᴀᴛ</p>
          </div>
          
          <div>
            <p className="mb-1">• <strong className="text-foreground">Numbers, emojis, and symbols</strong> stay unchanged.</p>
            <p className="pl-4 font-mono text-xs">Example: FF 2026 🔥 → ꜰꜰ 2026 🔥</p>
          </div>
          
          <div>
            <p className="mb-1">• <strong className="text-foreground">Color codes</strong> like [ff0000] change text color in Free Fire.</p>
            <p className="pl-4 font-mono text-xs">Example: [ff0000]Shashwat → Shashwat (shown in red in-game)</p>
          </div>
          
          <div>
            <p className="mb-1">• <strong className="text-foreground">Formatting tags</strong> like [b], [i], [c] work only inside Free Fire.</p>
            <p className="pl-4 font-mono text-xs">Example: [c] Battle in style!</p>
          </div>
          
          <div className="pt-2 border-t border-border/30">
            <p className="text-foreground font-medium mb-1">💡 Tip:</p>
            <p>Write codes normally in the input box. Use Live Preview to see how your bio will look inside Free Fire.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
