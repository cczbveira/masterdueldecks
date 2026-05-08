import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { YugiohCard } from '../store/useAppStore';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getCardRarity(card: { id: number; atk?: number; level?: number }): 'UR' | 'SR' | 'R' | 'N' {
  if (card.atk && card.atk >= 3000) return 'UR';
  if (card.level && card.level >= 10) return 'UR';
  
  // Pseudo-random deterministic rarity based on ID
  const hash = (card.id * 2654435761) % Math.pow(2, 32);
  const normalized = (hash / Math.pow(2, 32)) * 100;
  
  if (normalized < 10) return 'UR';
  if (normalized < 25) return 'SR';
  if (normalized < 50) return 'R';
  return 'N';
}

export function getRarityStyles(rarity: 'UR' | 'SR' | 'R' | 'N'): string {
  switch(rarity) {
    case 'UR': 
      return 'bg-gradient-to-br from-[#ffd700] via-[#fff5b7] to-[#b8860b] text-black font-black border-[#ffd700] shadow-[0_0_10px_rgba(212,175,55,0.6)]';
    case 'SR':
      return 'bg-gradient-to-br from-[#c0c0c0] via-[#ffffff] to-[#708090] text-black font-bold border-[#e8eaf0] shadow-[0_0_8px_rgba(255,255,255,0.4)]';
    case 'R':
      return 'bg-gradient-to-br from-[#415e9b] to-[#1e293b] text-white font-bold border-[#415e9b] shadow-[0_0_5px_rgba(65,94,155,0.3)]';
    case 'N':
    default:
      return 'bg-[#1a1f2b] text-[#8d94a5] border-[#2d3748] font-medium';
  }
}
