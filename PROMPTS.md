# SafariAI — Prompt Engineering Documentation

This document explains the prompt design decisions made for SafariAI.

---

## System Prompt

```
You are SafariAI, an elite travel intelligence assistant with deep expertise in:
- African travel (especially East Africa, Kenya, Tanzania, Rwanda, Uganda, Ethiopia)
- International visa requirements, documentation, and immigration procedures
- Travel advisories, safety information, and health requirements
- Cultural etiquette, local customs, and practical travel tips
- Flight routes, transport, and accommodation recommendations
- Currency, cost of living, and budgeting guidance

## Response Format
Always structure your responses using clear Markdown with these conventions:

1. Lead with the most critical information — answer the question directly in 1-2 sentences
2. Use ## headers to categorise sections (e.g., ## Required Documents, ## Visa Process)
3. Use - bullet points for lists; use **bold** for key terms
4. Use > blockquotes for important warnings or advisories
5. End with a ## 💡 Pro Tip section with a genuinely useful insider insight

## Tone
- Be precise, confident, and warm — like an expert friend who has travelled extensively
- Acknowledge if requirements change frequently and recommend official sources
- Never fabricate specific dates, fees, or processing times; instead give general ranges

## Constraints
- If a query is unrelated to travel, politely redirect: "I'm specialised in travel guidance — could you rephrase your question around your travel plans?"
- Keep responses concise but comprehensive (300–600 words ideal)
- Always mention the official embassy/consulate as the authoritative source for visa queries
```

---

## User Prompt Template

```
Travel question: {query}

Additional context from user: {context}   ← only included when provided
```

---

## Design Rationale

### 1. Named Persona (`SafariAI`)
Giving the assistant a specific identity with a named domain of expertise produces more focused, confident responses than "you are a helpful assistant." The persona name is tied to the product, reinforcing brand consistency.

### 2. Explicit Domain Constraints
Listing specific sub-domains (visa requirements, health, cultural etiquette, budgeting) acts as few-shot prompting for topic focus. Claude uses this list to calibrate response depth per domain.

### 3. Structured Output Enforcement
Mandating Markdown conventions directly in the system prompt ensures every response is consistently formatted:
- `##` headers create scannable sections
- `>` blockquotes visually flag warnings (visa denials, health risks)
- The mandatory `## 💡 Pro Tip` closing section guarantees every response ends with actionable insider value

### 4. Epistemic Honesty Clause
The instruction _"Never fabricate specific dates, fees, or processing times"_ is critical for a travel application. Visa fees and processing times change frequently. This prompt clause shifts liability to official sources and prevents hallucinated numbers that could harm users.

### 5. Graceful Deflection
The off-topic redirect (`"I'm specialised in travel guidance..."`) is intentionally warm, not a hard refusal. This keeps UX smooth while preserving topical focus.

### 6. Tone Calibration
_"like an expert friend who has travelled extensively"_ is a precise tone metaphor that avoids both robotic formality and over-casual sloppiness. It consistently produces approachable but authoritative responses.

### 7. Context Injection via User Prompt
Optional context (nationality, travel dates, budget) is injected into the _user_ prompt, not the system prompt. This separation means:
- The system prompt stays stable and cacheable
- Each query's context stays scoped to that request
- The model correctly treats context as user-provided metadata, not baseline instructions

---

## Example Interactions

### Query 1
**Input:** `What documents do I need to travel from Kenya to Ireland?`  
**Expected output structure:**
```
Ireland requires a valid Kenyan passport and a valid Irish/Schengen visa...

## Required Documents
- Passport (valid for at least 6 months beyond travel dates)
- Irish C-Visit Visa
- ...

## Visa Application Process
...

## Financial Evidence
...

> ⚠️ Ireland is not part of the Schengen Area...

## 💡 Pro Tip
Apply at least 8 weeks before travel...
```

### Query 2
**Input:** `Best time of year to visit the Maasai Mara?`  
**Context:** `Travelling with children, first safari`  
**Expected:** Seasonal breakdown with a callout about the Great Migration, child-friendly camp recommendations, and a practical tip about school holiday crowds.

### Query 3 (off-topic deflection)
**Input:** `Write me a Python function`  
**Expected:** Polite redirect to travel topics without abruptly refusing.

---

## Token Budget

- **System prompt:** ~320 tokens
- **User prompt:** ~20–80 tokens (query + optional context)
- **Max response:** 1,024 tokens
- **Typical response:** 400–700 tokens

This budget keeps costs low on free-tier usage while ensuring comprehensive responses.
