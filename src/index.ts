/**
 * Hypernym - Semantic Compression Engine
 * 
 * Builds taxonomies from raw categories,
 * finds gaps, predicts emerging terms.
 */

export interface HypernymNode {
  symbol: string;
  name: string;
  hyponyms: HypernymNode[];
  stats?: {
    count: number;
    avgScore: number;
    gapScore: number;
  };
  status?: 'stable' | 'emerging' | 'saturated' | 'declining';
}

// Symbol mappings for common tech domains
export const SYMBOLS: Record<string, string> = {
  // Meta
  technology: '🌐',
  opensource: '📖',
  
  // AI cluster
  ai: '🤖',
  llm: '🧠',
  agents: '🕵️',
  rag: '🔗',
  vectors: '📐',
  ml: '📊',
  
  // Hardware cluster
  hardware: '⚡',
  robotics: '🦾',
  iot: '📡',
  embedded: '🔌',
  
  // Security cluster
  security: '🔐',
  auth: '🔑',
  privacy: '🛡️',
  crypto: '₿',
  
  // Dev cluster
  devtools: '🛠️',
  cli: '⌨️',
  api: '🔌',
  database: '🗄️',
  monitoring: '📈',
  
  // Product clusters
  saas: '☁️',
  fintech: '💰',
  gaming: '🎮',
  media: '🎬',
  productivity: '✅',
  writing: '✍️',
  design: '🎨',
  mobile: '📱',
  
  // Languages
  typescript: '🟦',
  python: '🐍',
  rust: '🦀',
  go: '🐹',
  swift: '🍎',
  
  // Meta categories
  free: '🆓',
  alternative: '🔄',
  selfhost: '🏠',
  automation: '⚙️',
  library: '📚',
};

// Parent-child relationships
const TAXONOMY: Record<string, string[]> = {
  technology: ['ai', 'hardware', 'security', 'devtools', 'saas'],
  ai: ['llm', 'agents', 'ml', 'rag', 'vectors'],
  hardware: ['robotics', 'iot', 'embedded'],
  security: ['auth', 'privacy', 'crypto'],
  devtools: ['cli', 'api', 'database', 'monitoring'],
  saas: ['fintech', 'productivity', 'media', 'gaming'],
};

export function getSymbol(name: string): string {
  return SYMBOLS[name.toLowerCase()] || '◆';
}

export function getParent(name: string): string | null {
  for (const [parent, children] of Object.entries(TAXONOMY)) {
    if (children.includes(name.toLowerCase())) {
      return parent;
    }
  }
  return null;
}

export function getChildren(name: string): string[] {
  return TAXONOMY[name.toLowerCase()] || [];
}

export interface CategoryData {
  name: string;
  count: number;
  avgScore: number;
  avgComments: number;
  gapScore: number;
}

export function buildTaxonomy(categories: CategoryData[]): HypernymNode {
  const catMap = new Map(categories.map(c => [c.name.toLowerCase(), c]));
  
  function buildNode(name: string): HypernymNode {
    const data = catMap.get(name);
    const children = getChildren(name);
    
    // Determine status based on gap score
    let status: HypernymNode['status'] = 'stable';
    if (data) {
      if (data.gapScore > 50) status = 'emerging';
      else if (data.count > 20 && data.gapScore < 15) status = 'saturated';
      else if (data.avgScore < 10) status = 'declining';
    }
    
    return {
      symbol: getSymbol(name),
      name,
      hyponyms: children.map(buildNode),
      stats: data ? {
        count: data.count,
        avgScore: data.avgScore,
        gapScore: data.gapScore,
      } : undefined,
      status,
    };
  }
  
  return buildNode('technology');
}

export function findEmerging(categories: CategoryData[]): CategoryData[] {
  return categories
    .filter(c => c.gapScore > 30)
    .sort((a, b) => b.gapScore - a.gapScore);
}

export function findSaturated(categories: CategoryData[]): CategoryData[] {
  return categories
    .filter(c => c.count > 15 && c.gapScore < 20)
    .sort((a, b) => b.count - a.count);
}

export function compress(names: string[]): string {
  // Find common hypernym and compress
  const symbols = names.map(n => getSymbol(n));
  const unique = [...new Set(symbols)];
  
  if (unique.length === 1) return unique[0];
  if (unique.length <= 3) return unique.join('');
  
  // Find parent that contains most
  const parents = names.map(getParent).filter(Boolean);
  const parentCounts = new Map<string, number>();
  for (const p of parents) {
    parentCounts.set(p!, (parentCounts.get(p!) || 0) + 1);
  }
  
  const topParent = [...parentCounts.entries()]
    .sort((a, b) => b[1] - a[1])[0];
  
  return topParent ? getSymbol(topParent[0]) : unique.slice(0, 3).join('');
}

export function predictHyponyms(hypernym: string): string[] {
  // Based on current taxonomy, predict what might emerge
  const predictions: Record<string, string[]> = {
    ai: ['multimodal', 'embodied-ai', 'neuro-symbolic'],
    agents: ['swarm', 'tool-use', 'planning'],
    robotics: ['humanoid', 'soft-robotics', 'swarm-bots'],
    llm: ['reasoning', 'long-context', 'efficient'],
    security: ['post-quantum', 'zero-knowledge', 'homomorphic'],
  };
  
  return predictions[hypernym.toLowerCase()] || [];
}

export function renderTree(node: HypernymNode, depth = 0): string {
  const indent = '  '.repeat(depth);
  const prefix = depth === 0 ? '' : '├─ ';
  
  let status = '';
  if (node.status === 'emerging') status = ' ⬆️';
  else if (node.status === 'saturated') status = ' ⚠️';
  else if (node.status === 'declining') status = ' ⬇️';
  
  let stats = '';
  if (node.stats) {
    stats = ` (${node.stats.count} posts, gap: ${node.stats.gapScore})`;
  }
  
  let line = `${indent}${prefix}${node.symbol} ${node.name}${status}${stats}\n`;
  
  for (const child of node.hyponyms) {
    line += renderTree(child, depth + 1);
  }
  
  return line;
}

// CLI usage
if (import.meta.main) {
  const testData: CategoryData[] = [
    { name: 'robotics', count: 2, avgScore: 92, avgComments: 48, gapScore: 127 },
    { name: 'gaming', count: 7, avgScore: 73, avgComments: 29, gapScore: 49 },
    { name: 'agents', count: 21, avgScore: 43, avgComments: 21, gapScore: 21 },
    { name: 'llm', count: 20, avgScore: 47, avgComments: 23, gapScore: 23 },
    { name: 'ai', count: 29, avgScore: 26, avgComments: 15, gapScore: 12 },
    { name: 'opensource', count: 39, avgScore: 15, avgComments: 10, gapScore: 8 },
  ];
  
  console.log('🌐 HYPERNYM TAXONOMY\n');
  const tree = buildTaxonomy(testData);
  console.log(renderTree(tree));
  
  console.log('\n⬆️ EMERGING (high gap score):');
  findEmerging(testData).forEach(c => {
    console.log(`  ${getSymbol(c.name)} ${c.name}: gap ${c.gapScore}`);
  });
  
  console.log('\n⚠️ SATURATED (high competition):');
  findSaturated(testData).forEach(c => {
    console.log(`  ${getSymbol(c.name)} ${c.name}: ${c.count} posts`);
  });
  
  console.log('\n🔮 PREDICTIONS for 🤖 AI:');
  predictHyponyms('ai').forEach(p => {
    console.log(`  → ${p}`);
  });
}
