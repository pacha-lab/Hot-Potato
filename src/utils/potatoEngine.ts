import { POTATO_DISHES } from '../data/potatoDishes';
import { DishClue, DishDifficulty, PotatoDish } from '../types/game';

export { POTATO_DISHES };

export type SubmittedEntryLike =
  | string
  | {
      text?: string;
      dishId?: string;
      canonicalName?: string;
    };

export interface DishEvaluationResult {
  status: 'valid' | 'duplicate' | 'invalid';
  dish: PotatoDish | null;
  points: number;
  normalizedInput: string;
  reason: string;
}

/**
 * Normalizes user input or dish titles by stripping accents/diacritics,
 * punctuation (', &, -), extra whitespace, and ignoring letter casing.
 */
export function normalizeAnswer(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[-_.,/\\!?()":;]/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Returns 100 pts for Easy, 120 pts for Medium, and 150 pts for Challenge.
 */
export function getDishPoints(
  dishOrDifficulty: PotatoDish | DishDifficulty
): 100 | 120 | 150 {
  const difficulty =
    typeof dishOrDifficulty === 'string'
      ? dishOrDifficulty
      : dishOrDifficulty.difficulty;

  if (difficulty === 'Challenge') return 150;
  if (difficulty === 'Medium') return 120;
  return 100;
}

function getWordStemVariants(word: string): string[] {
  const variants = new Set<string>([word]);
  if (word.length <= 3) {
    return Array.from(variants);
  }

  // -ies -> -y (e.g., fries -> fry, curries -> curry)
  if (word.endsWith('ies') && word.length > 4) {
    variants.add(`${word.slice(0, -3)}y`);
  }

  // -es endings (e.g., potatoes -> potato, wedges -> wedge, croquettes -> croquette)
  if (word.endsWith('es') && word.length > 4) {
    variants.add(word.slice(0, -1));
    variants.add(word.slice(0, -2));
  }

  // -s endings (not 'ss', e.g., chips -> chip, tots -> tot, samosas -> samosa)
  if (word.endsWith('s') && !word.endsWith('ss')) {
    variants.add(word.slice(0, -1));
  }

  return Array.from(variants);
}

function buildPhraseVariants(normalizedPhrase: string): string[] {
  if (!normalizedPhrase) return [];
  const words = normalizedPhrase.split(' ');
  const wordVariantLists = words.map(getWordStemVariants);
  const results = new Set<string>([normalizedPhrase]);

  const canonicalStem = wordVariantLists
    .map((list) => list[list.length - 1])
    .join(' ');
  results.add(canonicalStem);

  const dropSStem = words
    .map((w) =>
      w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w
    )
    .join(' ');
  results.add(dropSStem);

  const dropEsStem = words
    .map((w) => {
      if (w.length > 4 && w.endsWith('ies')) return `${w.slice(0, -3)}y`;
      if (w.length > 4 && w.endsWith('es')) return w.slice(0, -2);
      if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss'))
        return w.slice(0, -1);
      return w;
    })
    .join(' ');
  results.add(dropEsStem);

  if (words.length <= 4) {
    let combinations = [''];
    for (const options of wordVariantLists) {
      const next: string[] = [];
      for (const prefix of combinations) {
        for (const opt of options) {
          next.push(prefix ? `${prefix} ${opt}` : opt);
        }
      }
      combinations = next;
    }
    for (const combo of combinations) {
      results.add(combo);
    }
  }

  return Array.from(results);
}

interface LookupTables {
  exactMap: Map<string, PotatoDish>;
  variantMap: Map<string, PotatoDish>;
}

const DISH_LOOKUP: LookupTables = (() => {
  const exactMap = new Map<string, PotatoDish>();
  const variantMap = new Map<string, PotatoDish>();

  for (const dish of POTATO_DISHES) {
    const candidates = [dish.answer, ...dish.accepted];
    for (const candidate of candidates) {
      const norm = normalizeAnswer(candidate);
      if (!norm) continue;
      if (!exactMap.has(norm)) {
        exactMap.set(norm, dish);
      }
      for (const variant of buildPhraseVariants(norm)) {
        if (!variantMap.has(variant)) {
          variantMap.set(variant, dish);
        }
      }
    }
  }

  return { exactMap, variantMap };
})();

/**
 * Finds a matching dish in POTATO_DISHES using normalized fuzzy, alias,
 * and singular/plural (-s, -es) matching.
 */
export function findMatchingDish(rawInput: string): PotatoDish | null {
  const normalizedInput = normalizeAnswer(rawInput);
  if (!normalizedInput) return null;

  const exactHit = DISH_LOOKUP.exactMap.get(normalizedInput);
  if (exactHit) return exactHit;

  for (const variant of buildPhraseVariants(normalizedInput)) {
    const variantHit = DISH_LOOKUP.variantMap.get(variant);
    if (variantHit) return variantHit;
  }

  return null;
}

function extractSubmittedSets(submittedEntries: SubmittedEntryLike[]): {
  submittedDishIds: Set<string>;
  submittedNormalizedTexts: Set<string>;
} {
  const submittedDishIds = new Set<string>();
  const submittedNormalizedTexts = new Set<string>();

  for (const entry of submittedEntries) {
    if (typeof entry === 'string') {
      const norm = normalizeAnswer(entry);
      if (norm) {
        submittedNormalizedTexts.add(norm);
        const resolved = findMatchingDish(norm);
        if (resolved) submittedDishIds.add(resolved.id);
      }
    } else if (entry) {
      if (entry.dishId) {
        submittedDishIds.add(entry.dishId);
      }
      if (entry.canonicalName) {
        const normCanonical = normalizeAnswer(entry.canonicalName);
        if (normCanonical) {
          submittedNormalizedTexts.add(normCanonical);
          const resolved = findMatchingDish(normCanonical);
          if (resolved) submittedDishIds.add(resolved.id);
        }
      }
      if (entry.text) {
        const normText = normalizeAnswer(entry.text);
        if (normText) {
          submittedNormalizedTexts.add(normText);
          const resolved = findMatchingDish(normText);
          if (resolved) submittedDishIds.add(resolved.id);
        }
      }
    }
  }

  return { submittedDishIds, submittedNormalizedTexts };
}

/**
 * Evaluates a player's dish submission against POTATO_DISHES and their current
 * round history (submittedEntries), blocking exact repeats and alias repeats.
 */
export function evaluateSubmission(
  rawInput: string,
  submittedEntries: SubmittedEntryLike[] = []
): DishEvaluationResult {
  const normalizedInput = normalizeAnswer(rawInput);

  if (!normalizedInput) {
    return {
      status: 'invalid',
      dish: null,
      points: 0,
      normalizedInput: '',
      reason: 'Please type a potato dish name.',
    };
  }

  const matchedDish = findMatchingDish(normalizedInput);
  const { submittedDishIds, submittedNormalizedTexts } =
    extractSubmittedSets(submittedEntries);

  const isExactRepeat = submittedNormalizedTexts.has(normalizedInput);
  const isCanonicalRepeat = Boolean(
    matchedDish && submittedDishIds.has(matchedDish.id)
  );

  if (isExactRepeat || isCanonicalRepeat) {
    return {
      status: 'duplicate',
      dish: matchedDish,
      points: 0,
      normalizedInput,
      reason: matchedDish
        ? `Duplicate: "${matchedDish.answer}" was already credited this round (0 pts).`
        : `Duplicate entry "${rawInput.trim()}" (0 pts).`,
    };
  }

  if (matchedDish) {
    const points = getDishPoints(matchedDish);
    return {
      status: 'valid',
      dish: matchedDish,
      points,
      normalizedInput,
      reason: `+${points} pts for ${matchedDish.answer}!`,
    };
  }

  return {
    status: 'invalid',
    dish: null,
    points: 0,
    normalizedInput,
    reason: `"${rawInput.trim()}" is not in the potato dish list (0 pts).`,
  };
}

/**
 * Converts a dish name into a first-letter word mask, e.g.,
 * "French Fries" -> "F_____ F____"
 */
export function maskDishLetters(answer: string): string {
  return answer
    .split(' ')
    .map((word) => {
      const lettersOnly = word.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9]/g, '');
      if (lettersOnly.length <= 1) return word;
      let seenFirst = false;
      return Array.from(word)
        .map((ch) => {
          if (/[A-Za-zÀ-ÖØ-öø-ÿ0-9]/.test(ch)) {
            if (!seenFirst) {
              seenFirst = true;
              return ch;
            }
            return '_';
          }
          return ch;
        })
        .join('');
    })
    .join(' ');
}

/**
 * Picks a random unguessed dish from POTATO_DISHES based on submittedEntries
 * and returns its category, difficulty, first-letter word mask, phonetic, and explanation.
 */
export function generateRandomClue(
  submittedEntries: SubmittedEntryLike[] = []
): DishClue | null {
  const { submittedDishIds } = extractSubmittedSets(submittedEntries);
  const remaining = POTATO_DISHES.filter(
    (dish) => !submittedDishIds.has(dish.id)
  );

  if (remaining.length === 0) {
    return null;
  }

  const picked = remaining[Math.floor(Math.random() * remaining.length)];

  return {
    dishId: picked.id,
    category: picked.category,
    difficulty: picked.difficulty,
    maskedWord: maskDishLetters(picked.answer),
    phonetic: picked.phonetic,
    explanation: picked.explanation,
    points: getDishPoints(picked),
  };
}
