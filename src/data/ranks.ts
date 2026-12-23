export interface ChefRank {
  tier: number;
  minScore: number;
  icon: string;
  title: string;
  regionName: string;
  biomeLevelId: number; // Which LevelConfig's palette & obstacle style represents this tier
  color: string;
}

export const CHEF_RANKS: ChefRank[] = [
  {
    tier: 1,
    minScore: 0,
    icon: '🌾',
    title: 'Tập Sự Gian Bếp',
    regionName: 'Miền Bắc',
    biomeLevelId: 1,
    color: '#4f7a44'
  },
  {
    tier: 2,
    minScore: 10,
    icon: '🥉',
    title: 'Phụ Bếp Làng Quê',
    regionName: 'Miền Trung',
    biomeLevelId: 6,
    color: '#b87333'
  },
  {
    tier: 3,
    minScore: 25,
    icon: '🥈',
    title: 'Đầu Bếp Phố Cổ',
    regionName: 'Sài Gòn',
    biomeLevelId: 7,
    color: '#6b7e94'
  },
  {
    tier: 4,
    minScore: 50,
    icon: '🥇',
    title: 'Nghệ Nhân Ba Miền',
    regionName: 'Miền Tây',
    biomeLevelId: 10,
    color: '#d49b26'
  },
  {
    tier: 5,
    minScore: 100,
    icon: '👑',
    title: 'Vua Bếp Đất Việt',
    regionName: 'Xuyên Việt',
    biomeLevelId: 3,
    color: '#b5332a'
  }
];

export interface EndlessTierParams {
  tier: number;
  rank: ChefRank;
  biomeLevelId: number;
  biomeLabel: string;
  scrollSpeed: number;
  gapHeight: number;
  columnSpacing: number;
  allowDecoys: boolean;
  allowGolden: boolean;
  movingChance: number;
  allowWind: boolean;
  allowBonusScroll: boolean;
}

const ROTATING_BIOMES = [
  { levelId: 1, label: 'Hà Nội Phố Sớm' },
  { levelId: 4, label: 'Cố Đô Huế' },
  { levelId: 6, label: 'Đêm Hội An' },
  { levelId: 7, label: 'Phố Thị Sài Gòn' },
  { levelId: 10, label: 'Chợ Nổi Miền Tây' }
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

/** Sawtooth 5-tier Endless progression: gentle start -> rich mid-game -> skill-expressive endgame */
export function getEndlessTierParams(score: number): EndlessTierParams {
  const rank = getChefRank(score);

  if (score < 10) {
    const t = score / 10;
    return {
      tier: 1,
      rank,
      biomeLevelId: 1,
      biomeLabel: 'Miền Bắc · Hà Nội',
      scrollSpeed: 120 + t * 10,
      gapHeight: Math.round(230 - t * 10),
      columnSpacing: 295,
      allowDecoys: false,
      allowGolden: false,
      movingChance: 0,
      allowWind: false,
      allowBonusScroll: false
    };
  }

  if (score < 25) {
    const t = (score - 10) / 15;
    return {
      tier: 2,
      rank,
      biomeLevelId: 6,
      biomeLabel: 'Miền Trung · Hội An',
      scrollSpeed: 132 + t * 14,
      gapHeight: Math.round(215 - t * 10),
      columnSpacing: 285,
      allowDecoys: true,
      allowGolden: true,
      movingChance: 0,
      allowWind: false,
      allowBonusScroll: false
    };
  }

  if (score < 50) {
    const t = (score - 25) / 25;
    return {
      tier: 3,
      rank,
      biomeLevelId: 7,
      biomeLabel: 'Miền Nam · Sài Gòn',
      scrollSpeed: 148 + t * 16,
      gapHeight: Math.round(200 - t * 10),
      columnSpacing: 278,
      allowDecoys: true,
      allowGolden: true,
      movingChance: 0.35 + t * 0.15,
      allowWind: false,
      allowBonusScroll: false
    };
  }

  if (score < 100) {
    const t = (score - 50) / 50;
    return {
      tier: 4,
      rank,
      biomeLevelId: 10,
      biomeLabel: 'Miền Tây · Chợ Nổi',
      scrollSpeed: 166 + t * 16,
      gapHeight: Math.round(188 - t * 10),
      columnSpacing: 272,
      allowDecoys: true,
      allowGolden: true,
      movingChance: 0.55,
      allowWind: true,
      allowBonusScroll: false
    };
  }

  // Tier 5 (100+): Infinite rotating Vietnam journey with gentle endless scaling & +10 bonus scrolls
  const over = score - 100;
  const biomeIdx = Math.floor(over / 30) % ROTATING_BIOMES.length;
  const biome = ROTATING_BIOMES[biomeIdx];
  return {
    tier: 5,
    rank,
    biomeLevelId: biome.levelId,
    biomeLabel: `Xuyên Việt · ${biome.label}`,
    scrollSpeed: Math.min(205, 184 + over * 0.3),
    gapHeight: Math.max(168, Math.round(176 - over * 0.12)),
    columnSpacing: 268,
    allowDecoys: true,
    allowGolden: true,
    movingChance: 0.65,
    allowWind: true,
    allowBonusScroll: true
  };
}
