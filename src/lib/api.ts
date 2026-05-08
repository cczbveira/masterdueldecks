import { YugiohCard } from '../store/useAppStore';

const BASE_URL = 'https://db.ygoprodeck.com/api/v7/cardinfo.php';

export interface FetchCardsParams {
  fname?: string; // fuzzy name search
  type?: string;
  atk?: number;
  def?: number;
  level?: number;
  race?: string; // e.g., Warrior, Spellcaster
  attribute?: string; // e.g., LIGHT, DARK
  archetype?: string;
  sort?: 'atk' | 'def' | 'name' | 'type' | 'level' | 'id' | 'new';
  num?: number;
  offset?: number;
}

export interface FetchCardsResponse {
  data: YugiohCard[];
  meta: {
    current_rows: number;
    total_rows: number;
    rows_remaining: number;
    total_pages: number;
    pages_remaining: number;
    next_page?: string;
    next_page_offset?: number;
  };
}

const MONSTER_TYPES = [
  "Effect Monster", "Normal Monster", "Pendulum Effect Monster", "Pendulum Normal Monster", "Tuner Monster", 
  "Flip Effect Monster", "Flip Tuner Effect Monster", "Spirit Monster", "Union Effect Monster", "Gemini Monster", 
  "Ritual Monster", "Ritual Effect Monster", "Toon Monster", "Fusion Monster", "Synchro Monster", 
  "Synchro Tuner Monster", "Synchro Pendulum Effect Monster", "XYZ Monster", "XYZ Pendulum Effect Monster", 
  "Link Monster", "Normal Tuner Monster"
].join(',');

export async function fetchCards(params: FetchCardsParams = {}): Promise<FetchCardsResponse> {
  const urlParams = new URLSearchParams();
  
  if (params.fname) urlParams.append('fname', params.fname);
  if (params.type) {
    if (params.type === 'Monster') {
      urlParams.append('type', MONSTER_TYPES);
    } else {
      urlParams.append('type', params.type);
    }
  }
  if (params.atk !== undefined) urlParams.append('atk', params.atk.toString());
  if (params.def !== undefined) urlParams.append('def', params.def.toString());
  if (params.level !== undefined) urlParams.append('level', params.level.toString());
  if (params.race) urlParams.append('race', params.race);
  if (params.attribute) urlParams.append('attribute', params.attribute);
  if (params.archetype) urlParams.append('archetype', params.archetype);
  if (params.sort) urlParams.append('sort', params.sort);
  if (params.num !== undefined) urlParams.append('num', params.num.toString());
  if (params.offset !== undefined) urlParams.append('offset', params.offset.toString());

  const response = await fetch(`${BASE_URL}?${urlParams.toString()}`);
  if (!response.ok) {
    if (response.status === 400) {
      // API returns 400 when no cards found
      return { data: [], meta: { current_rows: 0, total_rows: 0, rows_remaining: 0, total_pages: 0, pages_remaining: 0 } };
    }
    throw new Error('Failed to fetch cards');
  }
  return response.json();
}

export async function fetchCardById(id: number | string): Promise<YugiohCard> {
  const response = await fetch(`${BASE_URL}?id=${id}`);
  if (!response.ok) {
    throw new Error('Card not found');
  }
  const data = await response.json();
  return data.data[0];
}

export async function fetchRandomCards(num: number = 10): Promise<YugiohCard[]> {
    // The random API doesn't support fetching multiple at once easily.
    // So we'll fetch popular cards instead for discovery.
    const res = await fetchCards({ sort: 'new', num });
    return res.data;
}
