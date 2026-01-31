# Hypernym Skill

**Semantic compression for knowledge navigation.**

A hypernym is a word whose meaning includes other words (animal → deer, dog, cat). This skill creates symbolic hierarchies that compress knowledge and predict emerging specifics.

## Core Concept

```
🌐 Technology
 ├─ 🤖 AI
 │   ├─ 🧠 LLM
 │   │   ├─ 💬 Chat
 │   │   ├─ 🔗 RAG
 │   │   └─ 🕵️ Agents ← EMERGING (high gap score)
 │   ├─ 👁️ Vision
 │   └─ 🔊 Speech
 ├─ ⚡ Hardware
 │   ├─ 🦾 Robotics ← UNDERSERVED (highest engagement/post)
 │   ├─ 📡 IoT
 │   └─ 🔌 Embedded
 └─ 🔐 Security
     ├─ 🔑 Auth
     └─ 🛡️ Privacy
```

## Symbols

Each hypernym gets a symbolic emoji that compresses its meaning:

| Symbol | Hypernym | Contains |
|--------|----------|----------|
| 🌐 | Technology | All tech domains |
| 🤖 | AI | Machine intelligence |
| 🧠 | LLM | Language models |
| 🕵️ | Agents | Autonomous AI actors |
| 🦾 | Robotics | Physical AI systems |
| 📡 | IoT | Connected devices |
| 🔐 | Security | Protection systems |
| 💰 | Fintech | Money + tech |
| 🎮 | Gaming | Interactive entertainment |
| 🛠️ | DevTools | Developer productivity |

## Operations

### Compress
Take specific concepts → find/create hypernym
```
"RAG", "embeddings", "vector search" → 🔗 Retrieval
```

### Expand
Take hypernym → enumerate hyponyms
```
🦾 Robotics → drones, UGVs, manipulators, humanoids
```

### Predict
Find gaps where hyponyms should exist but don't:
```
🤖 AI has 🧠 LLM, 👁️ Vision, 🔊 Speech
Gap: 🎭 Multimodal? 🧬 BioAI?
```

### Evolve
Track semantic drift over time:
```
2023: "AI" = chatbots
2024: "AI" = agents
2025: "AI" = embodied intelligence
```

## Usage

```typescript
import { Hypernym } from './hypernym';

// Create taxonomy from raw data
const taxonomy = Hypernym.fromCategories(moltTrackerData.categories);

// Find emerging terms (high engagement, low frequency)
const emerging = taxonomy.findEmerging();

// Compress a set of posts into hypernyms
const compressed = taxonomy.compress(posts);

// Predict next hyponyms
const predictions = taxonomy.predictHyponyms('🤖');
```

## Integration with Molt Tracker

1. **Ingest** Show HN categories
2. **Build** hypernym taxonomy
3. **Score** gaps (engagement / competition)
4. **Predict** what's next to emerge
5. **Symbol** compress for quick scanning

## The Vision

Language evolves: general → specific → obsolete → new general.

By tracking this evolution in tech, we predict:
- What broad categories are fragmenting (opportunity in specifics)
- What specifics are consolidating (platform play)
- What's missing entirely (blue ocean)

---

*"Deer" once meant any animal. Now it's specific. What's the next "deer" in tech?*
