import type {WeatherMood} from '../types/weather';

/**
 * Evaluates current weather conditions using the 8-rule precedence order
 * defined in the LookUp Weather specification. Uses unrounded values.
 */
export function getMood(
  tempC: number,
  humidity: number,
  windKph: number,
): WeatherMood {
  if (tempC >= 36) {
    return {
      emoji: '🔥',
      label: 'Scorching Mode',
      advice: 'Blazing hot — hydrate and stay indoors.',
      tone: 'hot',
    };
  }
  if (tempC <= 8) {
    return {
      emoji: '🥶',
      label: 'Freeze Frame',
      advice: 'Bone-chilling cold — bundle up tight.',
      tone: 'cold',
    };
  }
  if (tempC >= 20 && tempC <= 28 && humidity < 60 && windKph < 15) {
    return {
      emoji: '😎',
      label: 'Blissful & Breezy',
      advice: 'Textbook perfect weather — go outside.',
      tone: 'bliss',
    };
  }
  if (humidity >= 80) {
    return {
      emoji: '💦',
      label: 'Sticky Situation',
      advice: 'Heavy, humid air — expect some sweat.',
      tone: 'humid',
    };
  }
  if (windKph >= 30) {
    return {
      emoji: '🌪️',
      label: 'Wild & Windy',
      advice: 'Strong gusts — hold onto your hat.',
      tone: 'windy',
    };
  }
  if (tempC > 28) {
    return {
      emoji: '☀️',
      label: 'Warm & Sunny',
      advice: 'Pleasant warmth, light layers work.',
      tone: 'warm',
    };
  }
  if (tempC < 20) {
    return {
      emoji: '🧥',
      label: 'Cool & Crisp',
      advice: 'A light jacket will serve you well.',
      tone: 'cool',
    };
  }
  return {
    emoji: '🙂',
    label: 'Mild Mood',
    advice: 'Nothing extreme — a balanced day ahead.',
    tone: 'mild',
  };
}

/**
 * Normalizes WeatherAPI condition icon URLs (often protocol-relative //cdn...).
 * Only allows https/http URLs to prevent unsafe schemes.
 */
export function normalizeIconUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return null;
  }
  const trimmed = rawUrl.trim();
  const candidate = trimmed.startsWith('//') ? `https:${trimmed}` : trimmed;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Joins non-blank region and country strings with a comma.
 */
export function formatRegionCountry(region?: string, country?: string): string {
  return [region, country]
    .map((part) => (typeof part === 'string' ? part.trim() : ''))
    .filter(Boolean)
    .join(', ');
}
