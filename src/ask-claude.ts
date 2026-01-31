/**
 * Ask Claude about emerging concepts
 * Uses the Anthropic API to understand new hypernyms
 */

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

interface ClaudeAnalysis {
  term: string;
  meaning: string;
  category: string;
  parentHypernym: string;
  proposedSymbol: string;
  relatedTerms: string[];
  isEmerging: boolean;
  marketSignal: string;
}

export async function askClaude(term: string, contexts: string[]): Promise<ClaudeAnalysis | null> {
  if (!ANTHROPIC_API_KEY) {
    console.log('No ANTHROPIC_API_KEY - using fallback analysis');
    return fallbackAnalysis(term, contexts);
  }

  const prompt = `You are a tech taxonomy expert. Analyze this emerging term from Hacker News Show HN posts.

Term: "${term}"

Contexts it appeared in:
${contexts.map(c => `- "${c}"`).join('\n')}

Respond in JSON only:
{
  "term": "${term}",
  "meaning": "brief definition",
  "category": "which tech category it belongs to (ai, devtools, infrastructure, etc)",
  "parentHypernym": "the broader category it falls under",
  "proposedSymbol": "a single emoji that represents this concept",
  "relatedTerms": ["similar or related concepts"],
  "isEmerging": true/false - is this genuinely new/trending?,
  "marketSignal": "what opportunity does this represent?"
}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 500,
        messages: [{
          role: 'user',
          content: prompt,
        }],
      }),
    });

    const data = await response.json();
    const text = data.content?.[0]?.text || '';
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return null;
  } catch (err) {
    console.error('Claude API error:', err);
    return fallbackAnalysis(term, contexts);
  }
}

function fallbackAnalysis(term: string, contexts: string[]): ClaudeAnalysis {
  const t = term.toLowerCase();
  
  // Basic heuristic analysis
  let category = 'general';
  let symbol = '◆';
  let parent = 'technology';
  
  if (t.includes('ai') || t.includes('ml') || t.includes('model')) {
    category = 'ai';
    symbol = '🧪';
    parent = 'ai';
  } else if (t.includes('local') || t.includes('self') || t.includes('host')) {
    category = 'infrastructure';
    symbol = '🏠';
    parent = 'selfhost';
  } else if (t.includes('multi') || t.includes('modal')) {
    category = 'ai';
    symbol = '🎭';
    parent = 'ai';
  } else if (t.includes('real') || t.includes('time')) {
    category = 'infrastructure';
    symbol = '⚡';
    parent = 'devtools';
  } else if (t.includes('open') || t.includes('source')) {
    category = 'opensource';
    symbol = '📖';
    parent = 'opensource';
  } else if (t.includes('dev') || t.includes('tool') || t.includes('kit')) {
    category = 'devtools';
    symbol = '🔧';
    parent = 'devtools';
  } else if (t.includes('agent') || t.includes('auto')) {
    category = 'ai';
    symbol = '🤖';
    parent = 'agents';
  }
  
  return {
    term,
    meaning: `Emerging tech term: ${term}`,
    category,
    parentHypernym: parent,
    proposedSymbol: symbol,
    relatedTerms: [],
    isEmerging: true,
    marketSignal: `Growing interest in ${category} space`,
  };
}

/**
 * Batch analyze multiple terms
 */
export async function analyzeEmergingTerms(terms: { term: string; contexts: string[] }[]): Promise<ClaudeAnalysis[]> {
  const results: ClaudeAnalysis[] = [];
  
  for (const { term, contexts } of terms) {
    const analysis = await askClaude(term, contexts);
    if (analysis) {
      results.push(analysis);
    }
    
    // Rate limit
    await new Promise(r => setTimeout(r, 500));
  }
  
  return results;
}

// CLI test
if (import.meta.main) {
  const testTerms = [
    { term: 'multi-modal', contexts: ['Built a multi-modal AI assistant', 'Multi-modal embeddings for search'] },
    { term: 'local-first', contexts: ['Local-first database sync', 'Local-first notes app'] },
    { term: 'ai-native', contexts: ['AI-native IDE', 'AI-native database queries'] },
  ];
  
  console.log('🤖 Asking Claude about emerging terms...\n');
  
  for (const { term, contexts } of testTerms) {
    console.log(`\n📊 Analyzing: ${term}`);
    const analysis = await askClaude(term, contexts);
    if (analysis) {
      console.log(`   ${analysis.proposedSymbol} ${analysis.term}`);
      console.log(`   Category: ${analysis.category}`);
      console.log(`   Parent: ${analysis.parentHypernym}`);
      console.log(`   Signal: ${analysis.marketSignal}`);
    }
  }
}
