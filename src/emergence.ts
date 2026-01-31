/**
 * Hypernym Emergence Engine
 * 
 * Detects semantic gaps and spawns new hypernyms
 * when the world model can't cover a concept.
 */

import { getSymbol, SYMBOLS } from './index';

// Known hypernym patterns (what we can already map)
const KNOWN_PATTERNS = new Set(Object.keys(SYMBOLS));

// Emerging concepts we've detected but not yet promoted
interface EmergingConcept {
  term: string;
  occurrences: number;
  firstSeen: number;
  contexts: string[];
  proposedSymbol?: string;
  promoted: boolean;
}

const emergingConcepts: Map<string, EmergingConcept> = new Map();

// Threshold for promoting to full hypernym
const PROMOTION_THRESHOLD = 3; // seen 3+ times = promote

/**
 * Extract potential new terms from text that don't match existing patterns
 */
export function detectGaps(title: string, description?: string): string[] {
  const text = `${title} ${description || ''}`.toLowerCase();
  const gaps: string[] = [];
  
  // Technical term patterns (potential hypernyms)
  const termPatterns = [
    /\b([a-z]+-[a-z]+)\b/g,           // hyphenated: multi-modal, self-host
    /\b([a-z]+\.js|[a-z]+\.ai)\b/g,   // framework names: next.js, vercel.ai
    /\b([A-Z][a-z]+[A-Z][a-z]+)\b/g,  // camelCase: OpenAI, LangChain
    /\b(v[0-9]+|[a-z]+[0-9]+)\b/g,    // versioned: v2, gpt4
  ];
  
  // Common tech suffixes that indicate a category
  const suffixes = ['-ai', '-ml', '-ops', '-dev', '-kit', '-lab', '-hub', '-base'];
  
  // Extract candidates
  const words = text.split(/\s+/);
  for (const word of words) {
    const clean = word.replace(/[^a-z0-9-]/gi, '').toLowerCase();
    if (clean.length < 3 || clean.length > 20) continue;
    
    // Skip if already known
    if (KNOWN_PATTERNS.has(clean)) continue;
    
    // Check for tech-looking terms
    const looksLikeTech = 
      suffixes.some(s => clean.endsWith(s)) ||
      /^[a-z]+-[a-z]+$/.test(clean) ||
      /[a-z]+[0-9]/.test(clean);
    
    if (looksLikeTech) {
      gaps.push(clean);
    }
  }
  
  return [...new Set(gaps)];
}

/**
 * Record a gap detection - may promote to hypernym if seen enough
 */
export function recordGap(term: string, context: string): EmergingConcept {
  const existing = emergingConcepts.get(term);
  
  if (existing) {
    existing.occurrences++;
    existing.contexts.push(context.slice(0, 100));
    if (existing.contexts.length > 5) existing.contexts.shift();
    
    // Check for promotion
    if (existing.occurrences >= PROMOTION_THRESHOLD && !existing.promoted) {
      existing.promoted = true;
      existing.proposedSymbol = proposeSymbol(term, existing.contexts);
      console.log(`🌱 PROMOTED: ${term} → ${existing.proposedSymbol}`);
    }
    
    return existing;
  }
  
  const newConcept: EmergingConcept = {
    term,
    occurrences: 1,
    firstSeen: Date.now(),
    contexts: [context.slice(0, 100)],
    promoted: false,
  };
  
  emergingConcepts.set(term, newConcept);
  return newConcept;
}

/**
 * Propose an emoji symbol for a new hypernym
 */
function proposeSymbol(term: string, contexts: string[]): string {
  // Heuristic symbol assignment based on term patterns
  const t = term.toLowerCase();
  
  if (t.includes('ai') || t.includes('ml')) return '🧪';
  if (t.includes('robot') || t.includes('bot')) return '🤖';
  if (t.includes('data') || t.includes('base')) return '💾';
  if (t.includes('cloud') || t.includes('ops')) return '☁️';
  if (t.includes('dev') || t.includes('kit')) return '🔧';
  if (t.includes('ui') || t.includes('ux')) return '🎨';
  if (t.includes('api') || t.includes('sdk')) return '🔌';
  if (t.includes('crypto') || t.includes('chain')) return '⛓️';
  if (t.includes('game') || t.includes('play')) return '🎮';
  if (t.includes('video') || t.includes('media')) return '📹';
  if (t.includes('audio') || t.includes('voice')) return '🎙️';
  if (t.includes('3d') || t.includes('render')) return '🎲';
  if (t.includes('local') || t.includes('self')) return '🏠';
  if (t.includes('fast') || t.includes('perf')) return '⚡';
  if (t.includes('secure') || t.includes('auth')) return '🔐';
  
  // Default: use first letter in a box
  return `[${t[0].toUpperCase()}]`;
}

/**
 * Get all promoted hypernyms (ready to add to taxonomy)
 */
export function getPromoted(): EmergingConcept[] {
  return [...emergingConcepts.values()].filter(c => c.promoted);
}

/**
 * Get emerging concepts (not yet promoted)
 */
export function getEmerging(): EmergingConcept[] {
  return [...emergingConcepts.values()]
    .filter(c => !c.promoted)
    .sort((a, b) => b.occurrences - a.occurrences);
}

/**
 * Process a post through the emergence engine
 */
export function processPost(title: string, description?: string): {
  gaps: string[];
  newlyPromoted: EmergingConcept[];
} {
  const gaps = detectGaps(title, description);
  const newlyPromoted: EmergingConcept[] = [];
  
  for (const gap of gaps) {
    const concept = recordGap(gap, title);
    if (concept.promoted && concept.occurrences === PROMOTION_THRESHOLD) {
      newlyPromoted.push(concept);
    }
  }
  
  return { gaps, newlyPromoted };
}

/**
 * Render emergence status
 */
export function renderStatus(): string {
  const promoted = getPromoted();
  const emerging = getEmerging().slice(0, 10);
  
  let out = '🌱 HYPERNYM EMERGENCE\n\n';
  
  if (promoted.length) {
    out += '✅ PROMOTED (ready for taxonomy):\n';
    for (const c of promoted) {
      out += `   ${c.proposedSymbol} ${c.term} (${c.occurrences}x)\n`;
    }
    out += '\n';
  }
  
  if (emerging.length) {
    out += '🌿 EMERGING (watching):\n';
    for (const c of emerging) {
      out += `   ${c.term}: ${c.occurrences}/${PROMOTION_THRESHOLD}\n`;
    }
  }
  
  return out;
}

// CLI test
if (import.meta.main) {
  // Simulate posts
  const testPosts = [
    'Show HN: Built a multi-modal AI assistant',
    'Show HN: Multi-modal embeddings for search',
    'Show HN: My multi-modal chatbot experiment',
    'Show HN: Local-first database sync',
    'Show HN: Local-first notes app',
    'Show HN: DevOps automation with AI',
    'Show HN: AI-native IDE',
    'Show HN: AI-native database queries',
    'Show HN: AI-native CRM',
  ];
  
  console.log('Processing test posts...\n');
  
  for (const post of testPosts) {
    const result = processPost(post);
    if (result.gaps.length) {
      console.log(`"${post.slice(0, 40)}..." → gaps: ${result.gaps.join(', ')}`);
    }
    if (result.newlyPromoted.length) {
      console.log(`  🌱 PROMOTED: ${result.newlyPromoted.map(c => c.term).join(', ')}`);
    }
  }
  
  console.log('\n' + renderStatus());
}
