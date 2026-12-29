import { getLang } from '../i18n';

export interface ChefRank {
  tier: number;
  minScore: number;
  icon: string;
  titleVi: string;
  titleEn: string;
  regionNameVi: string;
  regionNameEn: string;
  biomeLevelId: number;
  color: string;
}

export const CHEF_RANKS: ChefRank[] = [
  {
    tier: 1,
    minScore: 0,
    icon: '🌾',
    titleVi: 'Tập Sự Gian Bếp',
    titleEn: 'Kitchen Apprentice',
    regionNameVi: 'Miền Bắc',
    regionNameEn: 'North Vietnam',
    biomeLevelId: 1,
    color: '#4f7a44'
  },
  {
    tier: 2,
    minScore: 10,
    icon: '🥉',
    titleVi: 'Phụ Bếp Làng Quê',
    titleEn: 'Village Sous-Chef',
    regionNameVi: 'Miền Trung',
    regionNameEn: 'Central Vietnam',
    biomeLevelId: 6,
    color: '#b87333'
  },
  {
    tier: 3,
    minScore: 25,
    icon: '🥈',
    titleVi: 'Đầu Bếp Phố Cổ',
    titleEn: 'Old Quarter Chef',
    regionNameVi: 'Sài Gòn',
    regionNameEn: 'Saigon',
    biomeLevelId: 7,
    color: '#6b7e94'
  },
  {
    tier: 4,
    minScore: 50,
    icon: '🥇',
    titleVi: 'Nghệ Nhân Ba Miền',
    titleEn: 'Three-Region Artisan',
    regionNameVi: 'Miền Tây',
    regionNameEn: 'Mekong Delta',
    biomeLevelId: 10,
    color: '#d49b26'
  },
  {
    tier: 5,
    minScore: 100,
    icon: '👑',
    titleVi: 'Vua Bếp Đất Việt',
    titleEn: 'Master Chef of Vietnam',
    regionNameVi: 'Xuyên Việt',
    regionNameEn: 'All Vietnam',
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
  { levelId: 1, labelVi: 'Hà Nội Phố Sớm', labelEn: 'Hanoi Dawn' },
  { levelId: 4, labelVi: 'Cố Đô Huế', labelEn: 'Imperial Huế' },
  { levelId: 6, labelVi: 'Đêm Hội An', labelEn: 'Hội An Lanterns' },
  { levelId: 7, labelVi: 'Phố Thị Sài Gòn', labelEn: 'Saigon Streets' },
  { levelId: 10, labelVi: 'Chợ Nổi Miền Tây', labelEn: 'Mekong Market' }
];

export function getRankTitle(rank: ChefRank): string {
  return getLang() === 'en' ? rank.titleEn : rank.titleVi;
}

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

export function getEndlessTierParams(score: number): EndlessTierParams {
  const rank = getChefRank(score);
  const en = getLang() === 'en';

  if (score < 10) {
    const t = score / 10;
    return {
      tier: 1,
      rank,
      biomeLevelId: 1,
      biomeLabel: en ? 'North · Hanoi' : 'Miền Bắc · Hà Nội',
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
      biomeLabel: en ? 'Central · Hội An' : 'Miền Trung · Hội An',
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
      biomeLabel: en ? 'South · Saigon' : 'Miền Nam · Sài Gòn',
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
      biomeLabel: en ? 'Mekong Floating Market' : 'Miền Tây · Chợ Nổi',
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

  const over = score - 100;
  const biomeIdx = Math.floor(over / 30) % ROTATING_BIOMES.length;
  const biome = ROTATING_BIOMES[biomeIdx];
  return {
    tier: 5,
    rank,
    biomeLevelId: biome.levelId,
    biomeLabel: en ? `Grand Tour · ${biome.labelEn}` : `Xuyên Việt · ${biome.labelVi}`,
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
