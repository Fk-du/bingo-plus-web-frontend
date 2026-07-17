import { shuffleArray, getBingoLetter } from '@/lib/utils';
import type { WinningPattern } from '@/types';

const COLUMN_RANGES: [number, number][] = [
  [1, 15],
  [16, 30],
  [31, 45],
  [46, 60],
  [61, 75],
];

function isMarkedOrFree(markedNumbers: number[], value: number): boolean {
  return value === 0 || markedNumbers.includes(value);
}

function isRowComplete(markedNumbers: number[], card: number[][], row: number): boolean {
  for (let col = 0; col < 5; col++) {
    if (!isMarkedOrFree(markedNumbers, card[row][col])) return false;
  }
  return true;
}

function isColComplete(markedNumbers: number[], card: number[][], col: number): boolean {
  for (let row = 0; row < 5; row++) {
    if (!isMarkedOrFree(markedNumbers, card[row][col])) return false;
  }
  return true;
}

function isDiagComplete(markedNumbers: number[], card: number[][]): boolean {
  for (let i = 0; i < 5; i++) {
    if (!isMarkedOrFree(markedNumbers, card[i][i])) return false;
  }
  return true;
}

function isAntiDiagComplete(markedNumbers: number[], card: number[][]): boolean {
  for (let i = 0; i < 5; i++) {
    if (!isMarkedOrFree(markedNumbers, card[i][4 - i])) return false;
  }
  return true;
}

export class BingoEngine75 {
  private pool: number[];

  constructor() {
    this.pool = shuffleArray(Array.from({ length: 75 }, (_, i) => i + 1));
  }

  callNumber(): number | null {
    return this.pool.length > 0 ? this.pool.pop()! : null;
  }

  getRemainingCount(): number {
    return this.pool.length;
  }

  reset(): void {
    this.pool = shuffleArray(Array.from({ length: 75 }, (_, i) => i + 1));
  }

  static generateCard(): number[][] {
    const card: number[][] = [];
    for (let row = 0; row < 5; row++) {
      card.push(new Array(5).fill(0));
    }
    for (let col = 0; col < 5; col++) {
      const [min, max] = COLUMN_RANGES[col];
      const all = Array.from({ length: max - min + 1 }, (_, i) => min + i);
      const picked = shuffleArray(all).slice(0, 5);
      for (let row = 0; row < 5; row++) {
        card[row][col] = picked[row];
      }
    }
    card[2][2] = 0;
    return card;
  }

  static checkWin(markedNumbers: number[], card: number[][], pattern: WinningPattern): boolean {
    switch (pattern) {
      case 'LINE': {
        for (let row = 0; row < 5; row++) {
          if (isRowComplete(markedNumbers, card, row)) return true;
        }
        return false;
      }
      case 'TWO_LINES': {
        let completeRows = 0;
        for (let row = 0; row < 5; row++) {
          if (isRowComplete(markedNumbers, card, row)) completeRows++;
        }
        return completeRows >= 2;
      }
      case 'FOUR_CORNERS': {
        const corners = [card[0][0], card[0][4], card[4][0], card[4][4]];
        return corners.every((v) => isMarkedOrFree(markedNumbers, v));
      }
      case 'X_PATTERN': {
        return isDiagComplete(markedNumbers, card) && isAntiDiagComplete(markedNumbers, card);
      }
      case 'CROSS_PATTERN': {
        return isRowComplete(markedNumbers, card, 2) && isColComplete(markedNumbers, card, 2);
      }
      case 'FULL_HOUSE':
      case 'BLACKOUT': {
        const count = BingoEngine75.getMarkedCount(markedNumbers, card);
        return count >= 24;
      }
      default:
        return false;
    }
  }

  static getMarkedCount(markedNumbers: number[], card: number[][]): number {
    let count = 0;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 5; col++) {
        const val = card[row][col];
        if (val !== 0 && markedNumbers.includes(val)) count++;
      }
    }
    return count;
  }
}

export function checkWinningPattern(marked: number[], card: number[][]): boolean {
  for (let row = 0; row < 5; row++) {
    if (isRowComplete(marked, card, row)) return true;
  }
  for (let col = 0; col < 5; col++) {
    if (isColComplete(marked, card, col)) return true;
  }
  if (isDiagComplete(marked, card)) return true;
  if (isAntiDiagComplete(marked, card)) return true;
  return false;
}
