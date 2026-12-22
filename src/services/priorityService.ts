import { ComplaintPriority, PriorityAnalysisResult } from '../types';

interface PriorityRule {
  priority: ComplaintPriority;
  keywords: string[];
  categories?: string[];
  explanation: string;
}

const PRIORITY_RULES: PriorityRule[] = [
  {
    priority: 'Critical',
    keywords: [
      'exposed wire',
      'exposed electrical',
      'bare wire',
      'live wire',
      'short circuit',
      'electric shock',
      'shock',
      'spark',
      'sparking',
      'smoke',
      'fire',
      'burning',
      'gas leak',
      'structural damage',
      'ceiling collapse',
      'wall crack',
      'glass shattered',
      'severe contamination',
      'contaminated water',
      'worms in water',
      'food poisoning',
      'insect in food',
      'cockroach in food',
      'emergency',
      'unsafe',
      'safety hazard',
      'hazard',
    ],
    categories: ['Safety issues'],
    explanation:
      'Detected a potential safety, electrical, structural, or severe contamination hazard requiring immediate attention.',
  },
  {
    priority: 'High',
    keywords: [
      'major leak',
      'heavy leakage',
      'water leakage',
      'pipe burst',
      'flooding',
      'overflow',
      'no water',
      'power failure',
      'power outage',
      'blackout',
      'breaker trip',
      'mcb trip',
      'food hygiene',
      'unhygienic',
      'stale food',
      'spoiled food',
      'raw food',
      'undercooked',
      'pest',
      'rodent',
      'rat',
      'mosquito',
      'sewage',
      'drainage block',
      'toilet choked',
      'network down',
      'server down',
      'projector not working',
      'ac not working',
    ],
    categories: [
      'Water supply',
      'Water leakage',
      'Food hygiene',
      'Pest problems',
      'Drinking water',
      'Electrical problems',
      'Plumbing',
    ],
    explanation:
      'Indicates a major utility disruption, food hygiene concern, or essential facility outage impacting daily campus operations.',
  },
  {
    priority: 'Medium',
    keywords: [
      'broken',
      'damaged',
      'crack',
      'loose',
      'flickering',
      'not cooling',
      'slow',
      'noisy',
      'stuck',
      'jammed',
      'lock',
      'hinge',
      'window',
      'door',
      'chair',
      'bench',
      'desk',
      'table',
      'cupboard',
      'fan',
      'wifi',
      'wi-fi',
      'internet',
      'software',
      'keyboard',
      'mouse',
      'microphone',
      'speaker',
      'serving',
      'quantity',
    ],
    categories: [
      'Furniture damage',
      'Door and window problems',
      'Room maintenance',
      'Fan problems',
      'Equipment malfunction',
      'Computer problems',
      'Software installation',
      'Network problems',
      'Internet and Wi-Fi',
      'Sound system',
      'Smart board problems',
      'Seating problems',
      'Seating',
      'Food quality',
      'Food quantity',
      'Food serving',
      'Bathroom maintenance',
    ],
    explanation:
      'Matches a standard repair, equipment malfunction, or moderate comfort issue suited for scheduled maintenance.',
  },
  {
    priority: 'Low',
    keywords: [
      'dust',
      'dusty',
      'paint',
      'peeling',
      'scratch',
      'stain',
      'minor',
      'cosmetic',
      'suggestion',
      'tidy',
      'mopping',
      'sweep',
      'smell',
      'curtain',
      'label',
    ],
    categories: ['Cleaning', 'Cleanliness', 'Dining hall cleanliness', 'Other'],
    explanation:
      'Identified as a routine cleaning, minor upkeep, or non-urgent cosmetic request.',
  },
];

/**
 * Explainable local rule-based complaint priority classification engine.
 * Never calls an external AI API and never automatically rejects or resolves complaints.
 */
export function analyzeComplaintPriority(
  title: string,
  category: string,
  description: string
): PriorityAnalysisResult {
  const combinedText = `${title} ${category} ${description}`.toLowerCase();

  for (const rule of PRIORITY_RULES) {
    const keywordHits = rule.keywords.filter((kw) => combinedText.includes(kw));
    const categoryMatch = rule.categories?.some(
      (cat) => cat.toLowerCase() === category.toLowerCase()
    );

    if (keywordHits.length > 0) {
      const uniqueHits = Array.from(new Set(keywordHits)).slice(0, 4);
      return {
        priority: rule.priority,
        reason: `${rule.explanation} Matched terms: ${uniqueHits.join(', ')}.`,
        matchedKeywords: uniqueHits,
      };
    }

    if (categoryMatch) {
      return {
        priority: rule.priority,
        reason: `${rule.explanation} Classified by category "${category}".`,
        matchedKeywords: [category],
      };
    }
  }

  return {
    priority: 'Low',
    reason: 'No urgent hazard or critical utility keywords were detected; assigned Low priority by default.',
    matchedKeywords: [],
  };
}
