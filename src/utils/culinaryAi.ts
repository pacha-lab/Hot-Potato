import { POTATO_DISHES } from '../data/potatoDishes';
import { findMatchingDish, normalizeAnswer } from './potatoEngine';

export interface CulinaryAssistantResponse {
  reply: string;
  isFallback: boolean;
}

function buildOfflineCulinaryFallback(userPrompt: string): string {
  const normalizedPrompt = normalizeAnswer(userPrompt);

  // Check if the prompt directly names or quotes a dish from our 30-dish database
  const quotedMatch = userPrompt.match(/["“]([^"”]+)["”]/);
  const directCandidate = quotedMatch ? quotedMatch[1] : userPrompt;
  const exactDish = findMatchingDish(directCandidate);

  if (exactDish) {
    return `${exactDish.answer} (${exactDish.phonetic}) — ${exactDish.category} (${exactDish.difficulty}, ${exactDish.points} pts): ${exactDish.explanation}`;
  }

  // Search for any known dish name or alias mentioned inside the sentence
  const matchingDishes = POTATO_DISHES.filter((dish) => {
    const candidates = [dish.answer, ...dish.accepted];
    return candidates.some((c) => {
      const norm = normalizeAnswer(c);
      return norm.length >= 4 && normalizedPrompt.includes(norm);
    });
  }).slice(0, 2);

  if (matchingDishes.length > 0) {
    return matchingDishes
      .map(
        (d) =>
          `${d.answer} (${d.phonetic}) — ${d.category} (${d.difficulty}): ${d.explanation}`
      )
      .join('\n\n');
  }

  return 'Live University AI is currently unreachable from this network, so here is a quick study tip: focus on common potato preparation methods such as fried (French Fries, Tater Tots), mashed (Mashed Potatoes, Bangers and Mash, Shepherd\'s Pie), baked (Baked Potato, Potato Gratin, Hasselback Potatoes), and international classics (Gnocchi, Poutine, Aloo Gobi, Patatas Bravas, Rösti, Vichyssoise).';
}

export async function askCulinaryAssistantWithFallback(
  userPrompt: string
): Promise<CulinaryAssistantResponse> {
  const trimmed = userPrompt.trim();
  if (!trimmed) {
    throw new Error('Please enter a culinary question first.');
  }

  try {
    const response = await fetch('/api/culinary-assistant', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userPrompt: trimmed }),
    });

    const payload = (await response.json().catch(() => ({}))) as {
      reply?: string;
      error?: string;
    };

    if (!response.ok || !payload.reply) {
      return {
        reply: buildOfflineCulinaryFallback(trimmed),
        isFallback: true,
      };
    }

    return {
      reply: payload.reply,
      isFallback: false,
    };
  } catch {
    return {
      reply: buildOfflineCulinaryFallback(trimmed),
      isFallback: true,
    };
  }
}

export async function askUniversityAI(userPrompt: string): Promise<string> {
  const result = await askCulinaryAssistantWithFallback(userPrompt);
  return result.reply;
}
