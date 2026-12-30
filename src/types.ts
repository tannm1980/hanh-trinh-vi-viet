import type { Lang } from './i18n';

export type RegionGroup = 'bac' | 'trung' | 'nam';

export type WeatherVisual =
  | 'mist'
  | 'smoke'
  | 'petals'
  | 'rain'
  | 'wind'
  | 'lantern_breeze'
  | 'city_haze'
  | 'alley'
  | 'river_breeze'
  | 'sunrise';

export type WeatherEffect = 'none' | 'rain' | 'wind';

export type ObstacleStyle =
  | 'bamboo'
  | 'chimney'
  | 'tile_roof'
  | 'citadel'
  | 'bamboo_grove'
  | 'lantern'
  | 'billboard'
  | 'clothesline'
  | 'monkey_bridge'
  | 'floating_boat';

export type CharacterId = 'be_gao' | 'ca_chep' | 'chuon_chuon' | 'den_long' | 'chu_teu';

export interface CharacterDef {
  id: CharacterId;
  nameVi: string;
  nameEn: string;
  descVi: string;
  descEn: string;
  unlockCostCoins: number;
  unlockStars?: number;
  unlockAllLevels?: boolean;
  unlockEndlessScore?: number;
  unlockHintVi: string;
  unlockHintEn: string;
}

export interface DailyQuestState {
  id: string;
  type: 'collect_ingredients' | 'reach_combo' | 'clear_stage';
  titleVi: string;
  titleEn: string;
  target: number;
  progress: number;
  rewardCoins: number;
  claimed: boolean;
}

export interface IngredientItem {
  id: string;
  name: string;
  shortName: string;
  emoji: string;
  color: string;
}

export interface DecoyItem {
  id: string;
  name: string;
  emoji: string;
  joke: string;
}

export interface FlavorProfile {
  sweet: number;
  salty: number;
  sour: number;
  spicy: number;
  aromatic: number;
}

export interface DishRecipe {
  history: string;
  characteristics: string;
  steps: string[];
  flavors: FlavorProfile;
  funFact: string;
  grandmaSecret: string;
}

export interface LevelPalette {
  skyTop: number;
  skyBottom: number;
  farBg: number;
  midBg: number;
  ground: number;
  obstacleMain: number;
  obstacleAccent: number;
  accentCss: string;
}

export interface LevelConfig {
  id: number;
  dishName: string;
  subtitle: string;
  regionGroup: RegionGroup;
  regionLabel: string;
  region: string;
  dishEmoji: string;
  dishImage: string;
  gapHeight: number;
  scrollSpeed: number;
  columnSpacing: number;
  weatherVisual: WeatherVisual;
  weatherEffect: WeatherEffect;
  movingObstacles: boolean;
  requireOrder: boolean;
  obstacleStyle: ObstacleStyle;
  palette: LevelPalette;
  ingredients: IngredientItem[];
  decoys: DecoyItem[];
  introStory: string;
  mechanicHint: string;
  recipe: DishRecipe;
}

export interface LevelProgress {
  completed: boolean;
  stars: number;
  bestMistakes: number;
}

export interface SaveData {
  lang?: Lang;
  unlockedLevel: number;
  levels: Record<number, LevelProgress>;
  selectedCharacter: CharacterId;
  unlockedCharacters: CharacterId[];
  coins: number;
  dailyQuestDate: string;
  dailyQuests: DailyQuestState[];
  muted: boolean; // SFX mute
  bgmMuted: boolean; // BGM mute
  testUnlockAll: boolean;
  prologueSeen: boolean;
  tutorialSeen: boolean;
  endlessBestScore: number;
  dailyBestDate: string;
  dailyBestScore: number;
}

export interface HudSnapshot {
  levelId: number;
  dishName: string;
  isEndless: boolean;
  ingredients: IngredientItem[];
  collectedIds: string[];
  requireOrder: boolean;
  recipeSpawned: boolean;
  mistakes: number;
  endlessScore: number;
  endlessCombo?: number;
  endlessMultiplier?: number;
  endlessBiomeLabel?: string;
  hasShield?: boolean;
  magnetSecLeft?: number;
  dailyDateKey?: string;
  challengeTarget?: number;
  challengeName?: string;
  challengeBeaten?: boolean;
  weatherNotice?: string;
}
