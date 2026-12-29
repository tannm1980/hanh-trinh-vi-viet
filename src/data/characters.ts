import type { CharacterDef, CharacterId } from '../types';
import { getLang } from '../i18n';

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'be_gao',
    nameVi: 'Bé Gạo',
    nameEn: 'Little Rice (Bé Gạo)',
    descVi: 'Hạt gạo đội nón lá, cánh lá lúa xanh tươi.',
    descEn: 'A cheerful rice grain in a conical hat with a fresh rice-leaf wing.',
    unlockCostCoins: 0,
    unlockHintVi: 'Mặc định',
    unlockHintEn: 'Default hero'
  },
  {
    id: 'ca_chep',
    nameVi: 'Cá Chép Đông Hồ',
    nameEn: 'Đông Hồ Folk Carp',
    descVi: 'Cá chép tranh dân gian vây lụa rực rỡ.',
    descEn: 'Festive folk-painting carp gliding on shimmering silk fins.',
    unlockCostCoins: 150,
    unlockStars: 12,
    unlockHintVi: 'Đạt 12 Sao hoặc mở bằng 150 Xu Bếp',
    unlockHintEn: 'Earn 12 Stars or unlock for 150 Coins'
  },
  {
    id: 'chuon_chuon',
    nameVi: 'Chuồn Chuồn Tre',
    nameEn: 'Bamboo Dragonfly',
    descVi: 'Đồ chơi dân gian làng Thạch Xá ngũ sắc.',
    descEn: 'Traditional Thạch Xá hand-painted balancing bamboo dragonfly.',
    unlockCostCoins: 300,
    unlockStars: 22,
    unlockHintVi: 'Đạt 22 Sao hoặc mở bằng 300 Xu Bếp',
    unlockHintEn: 'Earn 22 Stars or unlock for 300 Coins'
  },
  {
    id: 'den_long',
    nameVi: 'Đèn Lồng Hội An',
    nameEn: 'Hội An Silk Lantern',
    descVi: 'Ánh đèn lồng đỏ ấm áp đêm sông Hoài.',
    descEn: 'Warm crimson silk lantern glowing softly over Hội An’s river.',
    unlockCostCoins: 450,
    unlockAllLevels: true,
    unlockHintVi: 'Hoàn thành 10 màn hoặc mở bằng 450 Xu Bếp',
    unlockHintEn: 'Clear all 10 stages or unlock for 450 Coins'
  },
  {
    id: 'chu_teu',
    nameVi: 'Chú Tễu Rối Nước',
    nameEn: 'Chú Tễu Water Puppet',
    descVi: 'Chú Tễu má hồng tóc trái đào — danh hiệu cao thủ!',
    descEn: 'Joyful Vietnamese water-puppet jester with peach-bun hair.',
    unlockCostCoins: 600,
    unlockEndlessScore: 50,
    unlockHintVi: 'Đạt 50đ Bếp Vô Tận hoặc mở bằng 600 Xu Bếp',
    unlockHintEn: 'Score 50 in Endless or unlock for 600 Coins'
  }
];

export function getCharacterDef(id: CharacterId): CharacterDef {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}

export function getCharacterName(def: CharacterDef): string {
  return getLang() === 'en' ? def.nameEn : def.nameVi;
}

export function getCharacterDesc(def: CharacterDef): string {
  return getLang() === 'en' ? def.descEn : def.descVi;
}

export function getCharacterHint(def: CharacterDef): string {
  return getLang() === 'en' ? def.unlockHintEn : def.unlockHintVi;
}

/** Inline crisp SVG portrait for Character Select, Prologue, Pause & Endless modals */
export function characterPortraitSvg(id: CharacterId, animate = true): string {
  if (id === 'ca_chep') {
    return `
      <svg viewBox="-100 -85 200 170" role="img" aria-label="Cá Chép Đông Hồ">
        <g class="${animate ? 'begao-wing-anim' : ''}" style="transform-origin:-35px 0px;">
          <path d="M-38 0 C-76 -38 -88 -26 -72 0 C-88 26 -76 38 -38 0 Z" fill="#f5b83b" stroke="#853014" stroke-width="4" stroke-linejoin="round"/>
        </g>
        <path d="M-12 -34 Q14 -64 34 -32" fill="#f2c14e" stroke="#853014" stroke-width="4" stroke-linejoin="round"/>
        <path d="M-10 34 Q10 58 28 32" fill="#f2c14e" stroke="#853014" stroke-width="4" stroke-linejoin="round"/>
        <ellipse cx="8" cy="0" rx="56" ry="38" fill="#d93b2b" stroke="#5e1b12" stroke-width="4.5"/>
        <path d="M-24 -12 A14 14 0 0 1 -24 12 M-6 -16 A14 14 0 0 1 -6 16 M12 -14 A14 14 0 0 1 12 14" fill="none" stroke="#fce29a" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="38" cy="-8" r="10" fill="#fffaf0" stroke="#5e1b12" stroke-width="3"/>
        <circle cx="41" cy="-8" r="5" fill="#26150c"/>
        <circle cx="43" cy="-10" r="2" fill="#fff"/>
        <circle cx="34" cy="12" r="7" fill="#ff9e80" opacity="0.8"/>
        <path d="M58 6 Q74 16 70 28" fill="none" stroke="#f2c14e" stroke-width="4" stroke-linecap="round"/>
      </svg>
    `;
  }

  if (id === 'chuon_chuon') {
    return `
      <svg viewBox="-105 -85 210 170" role="img" aria-label="Chuồn Chuồn Tre">
        <rect x="-86" y="-7" width="66" height="14" rx="7" fill="#d9a452" stroke="#5a3a1a" stroke-width="4"/>
        <g class="${animate ? 'begao-wing-anim' : ''}" style="transform-origin:0px -4px;">
          <ellipse cx="-8" cy="-36" rx="52" ry="18" fill="#d94330" stroke="#4f1b14" stroke-width="4"/>
          <ellipse cx="-8" cy="-36" rx="28" ry="8" fill="#f7ce5b"/>
          <ellipse cx="-6" cy="36" rx="48" ry="16" fill="#4f9948" stroke="#1e4d23" stroke-width="4"/>
          <ellipse cx="-6" cy="36" rx="24" ry="7" fill="#f7ce5b"/>
        </g>
        <ellipse cx="14" cy="0" rx="42" ry="22" fill="#438a49" stroke="#224a24" stroke-width="4.5"/>
        <circle cx="52" cy="0" r="22" fill="#f5d273" stroke="#5a3a1a" stroke-width="4.5"/>
        <circle cx="59" cy="-5" r="5.5" fill="#2b190e"/>
        <circle cx="61" cy="-7" r="2" fill="#fff"/>
        <circle cx="52" cy="9" r="5.5" fill="#ff9675"/>
        <path d="M58 9 Q65 15 70 8" fill="none" stroke="#2b190e" stroke-width="3.5" stroke-linecap="round"/>
      </svg>
    `;
  }

  if (id === 'den_long') {
    return `
      <svg viewBox="-95 -95 190 195" role="img" aria-label="Đèn Lồng Hội An">
        <line x1="0" y1="54" x2="0" y2="86" stroke="#c92c24" stroke-width="6" stroke-linecap="round"/>
        <circle cx="0" cy="60" r="7" fill="#f2c14e" stroke="#7a4c14" stroke-width="3"/>
        <g class="${animate ? 'begao-wing-anim' : ''}" style="transform-origin:0px 0px;">
          <ellipse cx="0" cy="0" rx="64" ry="54" fill="#d43126" stroke="#661611" stroke-width="4.5"/>
          <ellipse cx="0" cy="0" rx="34" ry="54" fill="none" stroke="#f7cb59" stroke-width="3.5"/>
        </g>
        <rect x="-24" y="-62" width="48" height="12" rx="4" fill="#f2ba49" stroke="#7a4c14" stroke-width="3.5"/>
        <rect x="-22" y="48" width="44" height="11" rx="4" fill="#f2ba49" stroke="#7a4c14" stroke-width="3.5"/>
        <circle cx="-18" cy="-4" r="6.5" fill="#2b190e"/>
        <circle cx="18" cy="-4" r="6.5" fill="#2b190e"/>
        <circle cx="-16" cy="-7" r="2.3" fill="#fff"/>
        <circle cx="20" cy="-7" r="2.3" fill="#fff"/>
        <circle cx="-30" cy="12" r="8" fill="#ff9e80" opacity="0.8"/>
        <circle cx="30" cy="12" r="8" fill="#ff9e80" opacity="0.8"/>
        <path d="M-10 14 Q0 26 10 14" fill="none" stroke="#2b190e" stroke-width="4" stroke-linecap="round"/>
      </svg>
    `;
  }

  if (id === 'chu_teu') {
    return `
      <svg viewBox="-100 -100 200 200" role="img" aria-label="Chú Tễu Rối Nước">
        <g class="${animate ? 'begao-wing-anim' : ''}" style="transform-origin:-35px 15px;">
          <path d="M-34 14 C-86 2 -92 -34 -80 -42 C-52 -44 -34 -14 -34 14 Z" fill="#e6533c" stroke="#7a1c14" stroke-width="4"/>
        </g>
        <circle cx="-34" cy="-58" r="18" fill="#2b1d16"/>
        <circle cx="34" cy="-58" r="18" fill="#2b1d16"/>
        <circle cx="-34" cy="-58" r="18" fill="none" stroke="#f2c14e" stroke-width="3"/>
        <circle cx="34" cy="-58" r="18" fill="none" stroke="#f2c14e" stroke-width="3"/>
        <circle cx="0" cy="-12" r="52" fill="#ffe0bd" stroke="#5c3620" stroke-width="4.5"/>
        <path d="M-40 32 Q0 58 40 32 L32 68 Q0 80 -32 68 Z" fill="#c92e24" stroke="#661611" stroke-width="4"/>
        <circle cx="-18" cy="-14" r="6.5" fill="#26150c"/>
        <circle cx="18" cy="-14" r="6.5" fill="#26150c"/>
        <circle cx="-16" cy="-17" r="2.2" fill="#fff"/>
        <circle cx="20" cy="-17" r="2.2" fill="#fff"/>
        <circle cx="-32" cy="4" r="10" fill="#ff8a75"/>
        <circle cx="32" cy="4" r="10" fill="#ff8a75"/>
        <path d="M-16 8 Q0 28 16 8" fill="#d94a38" stroke="#5c2016" stroke-width="3.8" stroke-linecap="round"/>
      </svg>
    `;
  }

  // Default: Bé Gạo (faithful to original sketch)
  return `
    <svg viewBox="-110 -110 205 205" role="img" aria-label="Bé Gạo">
      <g class="${animate ? 'begao-wing-anim' : ''}" fill="#5fbf4a" stroke="#1f5a2a" stroke-width="3.5" stroke-linejoin="round">
        <path d="M-40 8C-95-5-100-45-92-52C-60-55-38-25-40 8Z"/>
        <path d="M-90-48L-45 4" fill="none"/>
      </g>
      <g>
        <path d="M0-62C38-62 56-22 52 16C48 52 24 66-2 66C-32 66-54 46-52 10C-50-30-34-62 0-62Z" fill="#fffaf0" stroke="#5a3a22" stroke-width="4.2"/>
        <circle cx="-24" cy="20" r="9" fill="#ff9d76"/>
        <circle cx="30" cy="20" r="9" fill="#ff9d76"/>
        <circle cx="-10" cy="0" r="7" fill="#33200f"/>
        <circle cx="22" cy="0" r="7" fill="#33200f"/>
        <circle cx="-8" cy="-3" r="2.5" fill="#fff"/>
        <circle cx="24" cy="-3" r="2.5" fill="#fff"/>
        <path d="M-4 18Q6 30 16 18" fill="none" stroke="#33200f" stroke-width="4" stroke-linecap="round"/>
        <path d="M-50 36Q0 58 50 36" fill="none" stroke="#d9483b" stroke-width="11"/>
      </g>
      <g stroke="#8a5f1e" stroke-width="3.5" stroke-linejoin="round">
        <path d="M-72-38L0-100L72-38Q0-18-72-38Z" fill="#f2cf72"/>
        <path d="M-48-50Q0-36 48-50M-24-72Q0-64 24-72" fill="none"/>
      </g>
    </svg>
  `;
}
