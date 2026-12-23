export interface ChefRank {
  minScore: number;
  icon: string;
  title: string;
  color: string;
}

export const CHEF_RANKS: ChefRank[] = [
  { minScore: 0, icon: '🌾', title: 'Tập Sự Gian Bếp', color: '#8c6b48' },
  { minScore: 10, icon: '🥉', title: 'Phụ Bếp Làng Quê', color: '#b87333' },
  { minScore: 25, icon: '🥈', title: 'Đầu Bếp Phố Cổ', color: '#7a8a99' },
  { minScore: 50, icon: '🥇', title: 'Nghệ Nhân Ba Miền', color: '#d49b26' },
  { minScore: 100, icon: '👑', title: 'Vua Bếp Đất Việt', color: '#b5332a' }
];

export function getChefRank(score: number): ChefRank {
  let current = CHEF_RANKS[0];
  for (const r of CHEF_RANKS) {
    if (score >= r.minScore) current = r;
  }
  return current;
}

export function getNextChefRank(score: number): ChefRank | null {
  for (const r of CHEF_RANKS) {
    if (r.minScore > score) return r;
  }
  return null;
}
