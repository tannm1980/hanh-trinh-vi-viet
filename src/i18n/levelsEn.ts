import type { LevelConfig } from '../types';
import { getLang } from './index';

interface LevelTranslationEn {
  subtitle: string;
  regionLabel: string;
  region: string;
  introStory: string;
  mechanicHint: string;
  ingredients: Record<string, { name: string; shortName: string }>;
  decoys: Record<string, { name: string; joke: string }>;
  recipe: {
    history: string;
    characteristics: string;
    steps: string[];
    funFact: string;
    grandmaSecret: string;
  };
}

const LEVELS_EN: Record<number, LevelTranslationEn> = {
  1: {
    subtitle: 'Essence of Northern Beef Broth',
    regionLabel: 'Northern Vietnam',
    region: 'Hanoi – Nam Định',
    introStory:
      'Early mist drapes Hanoi’s Old Quarter. Grandma always said: once toasted star anise and cinnamon scent the air, the phở broth is sweet and clear.',
    mechanicHint: 'Tap (or press Space) to glide past bamboo pillars and collect all 4 ingredients.',
    ingredients: {
      banh_pho: { name: 'Rice Noodles', shortName: 'Noodles' },
      thit_bo: { name: 'Beef Slices', shortName: 'Beef' },
      hoa_hoi: { name: 'Star Anise', shortName: 'Star Anise' },
      que_chi: { name: 'Cinnamon', shortName: 'Cinnamon' }
    },
    decoys: {},
    recipe: {
      history:
        'Born in the early 20th century in northern Vietnam (Nam Định and Hanoi), Phở blends traditional Vietnamese rice-noodle soup culture with slow-simmered beef bone broth.',
      characteristics:
        'Crystal-clear, deeply savory beef bone broth infused with roasted spices (star anise, cinnamon, ginger) over silky flat rice noodles.',
      steps: [
        'Blanch beef marrow bones, then gently simmer for 6–8 hours, skimming carefully for a clear broth.',
        'Char onion, ginger, star anise, cinnamon, and cardamom, then steep them in a spice pouch.',
        'Quickly blanch flat rice noodles and top with thinly sliced beef, scallions, and cilantro.',
        'Ladle boiling broth over the bowl and serve hot with lime, chili, and crispy dough sticks.'
      ],
      funFact:
        'Early Hanoi street vendors carried Phở on shoulder poles with a glowing charcoal stove hanging on one side to keep the broth piping hot.',
      grandmaSecret:
        'Grandma’s Secret: Char ginger and shallots over an open flame, scrape off the blackened skin, and drop them in — your broth turns twice as fragrant without clouding!'
    }
  },
  2: {
    subtitle: 'Smoky Charcoal Grill of Old Hanoi',
    regionLabel: 'Northern Vietnam',
    region: 'Hanoi',
    introStory:
      'At midday in Hanoi, fragrant charcoal smoke drifts out of tiny alleys, calling everyone home to a sizzling lunch of Bún Chả.',
    mechanicHint: 'Weave past charcoal chimneys to collect all 4 Bún Chả ingredients.',
    ingredients: {
      bun_tuoi: { name: 'Vermicelli', shortName: 'Vermicelli' },
      thit_nuong: { name: 'Grilled Pork', shortName: 'Pork' },
      nuoc_mam: { name: 'Dipping Sauce', shortName: 'Fish Sauce' },
      rau_song: { name: 'Fresh Herbs', shortName: 'Herbs' }
    },
    decoys: {},
    recipe: {
      history:
        'A beloved midday specialty of Hanoi’s 36 Guild Streets, famously praised by Vietnamese writer Thạch Lam in 1943 for its irresistible smoky aroma.',
      characteristics:
        'Caramelized pork belly and juicy patties grilled over glowing charcoal, served in warm sweet-tangy fish sauce with crisp green papaya.',
      steps: [
        'Marinate sliced pork belly and minced shoulder patties with shallots, fish sauce, pepper, and caramel sauce.',
        'Grill over hot wood charcoal, fanning steadily until smoky and golden at the edges.',
        'Mix a warm balanced dipping broth of fish sauce, sugar, vinegar, water, and pickled green papaya.',
        'Submerge hot grilled pork into the warm broth and enjoy with rice vermicelli and fresh herbs.'
      ],
      funFact:
        'Unlike most Vietnamese dipping sauces, authentic Hanoi Bún Chả broth is served warm so the smoky grilled pork stays aromatic.',
      grandmaSecret:
        'Grandma’s Secret: Add a spoonful of honey and finely pounded shallots to the marinade so the pork stays tender inside while caramelizing outside.'
    }
  },
  3: {
    subtitle: 'Crimson Crab Noodles of the Port City',
    regionLabel: 'Northern Vietnam',
    region: 'Hải Phòng',
    introStory:
      'As flamboyant blossoms glow along Hải Phòng’s evening roofs, steaming bowls of red crab noodle soup fill the port air.',
    mechanicHint: 'Clear Stage 3 to unlock Central Vietnam!',
    ingredients: {
      banh_da_do: { name: 'Red Noodles', shortName: 'Red Noodles' },
      gach_cua: { name: 'Crab Roe', shortName: 'Crab Roe' },
      cha_la_lot: { name: 'Betel Pork Roll', shortName: 'Betel Roll' },
      rau_muong: { name: 'Water Spinach', shortName: 'Spinach' }
    },
    decoys: {},
    recipe: {
      history:
        'Rooted in Hải Phòng’s coastal heritage and the centuries-old Dư Hàng Kênh red noodle village, paired with freshwater field crabs of the Red River Delta.',
      characteristics:
        'A vibrant five-color bowl: chewy mahogany-red rice noodles, golden crab roe paste, crispy betel-leaf pork rolls, green water spinach, and tomatoes.',
      steps: [
        'Clean field crabs, reserve the golden roe, grind the crab bodies, and strain out the rich crab milk.',
        'Simmer gently so tender crab curds float to the top; sauté crab roe with shallots and tomatoes.',
        'Roll seasoned minced pork inside fresh betel leaves (lá lốt) and pan-fry until fragrant.',
        'Blanch red rice noodles and water spinach, top with betel rolls and fried shallots, then ladle hot crab broth.'
      ],
      funFact:
        'Hải Phòng’s signature brown-red noodles get their color naturally from caramelized sugarcane molasses blended into rice batter and sun-dried.',
      grandmaSecret:
        'Grandma’s Secret: Add a pinch of sea salt when straining crab broth and never stir harshly once boiling — the crab curds will set into thick, sweet rafts.'
    }
  },
  4: {
    subtitle: 'Imperial Spice Amid Hue Drizzle',
    regionLabel: 'Central Vietnam',
    region: 'Huế',
    introStory:
      'Soft rain falls across Huế’s mossy citadel gates. A steaming spicy bowl perfumed with lemongrass and shrimp paste warms the whole afternoon.',
    mechanicHint: 'NEW: Avoid DECOYS (-1 ingredient) and watch out for Huế drizzle pulling you down!',
    ingredients: {
      soi_bun_to: { name: 'Thick Noodles', shortName: 'Thick Bún' },
      bap_bo: { name: 'Beef Shank', shortName: 'Beef Shank' },
      sa_cay: { name: 'Lemongrass', shortName: 'Lemongrass' },
      mam_ruoc: { name: 'Shrimp Paste', shortName: 'Mắm Ruốc' },
      ot_sate: { name: 'Chili Saté', shortName: 'Chili' }
    },
    decoys: {
      tuong_ca: { name: 'Ketchup', joke: 'Whoa! Ketchup does NOT belong in Bún Bò Huế!' },
      pho_mai: { name: 'Cheese', joke: 'Cheese wandered into the imperial soup pot!' }
    },
    recipe: {
      history:
        'Originating in ancient Vân Cù village during the 16th-century Nguyễn Lords era, Bún Bò Huế fuses royal refinement with bold Central Vietnamese spice.',
      characteristics:
        'Thick round rice noodles in rich crimson annatto-oil broth layered with lemongrass, fermented Huế shrimp paste, tender beef shank, and chili heat.',
      steps: [
        'Simmer beef marrow bones, pork knuckle, and beef shank with bruised stalks of fresh lemongrass.',
        'Dissolve Huế fermented shrimp paste in cold water, let sediment settle, and pour only the clear essence into the pot.',
        'Sauté annatto oil with minced lemongrass, garlic, and chili to create aromatic red saté oil.',
        'Top thick rice noodles with sliced beef shank, herbs, and banana blossom, then ladle boiling spicy broth.'
      ],
      funFact:
        'Inside Huế itself, locals simply call it "bún bò" — the name "Bún Bò Huế" spread nationwide to celebrate its imperial birthplace.',
      grandmaSecret:
        'Grandma’s Secret: Always dilute mắm ruốc in cool water first and decant only the clear top liquid for pure Huế aroma without harshness.'
    }
  },
  5: {
    subtitle: 'Hearty Soul of Quảng Nam',
    regionLabel: 'Central Vietnam',
    region: 'Quảng Nam – Đà Nẵng',
    introStory:
      'Warm Lao winds rustle through Quảng Nam’s bamboo groves. Grandma said Mì Quảng tastes best with just enough concentrated broth to coat every noodle.',
    mechanicHint: 'Watch for periodic wind gusts — dodge decoys and collect all 5 ingredients!',
    ingredients: {
      mi_nghe: { name: 'Turmeric Noodles', shortName: 'Noodles' },
      tom_quang: { name: 'River Shrimp', shortName: 'Shrimp' },
      thit_ba_chi: { name: 'Pork Belly', shortName: 'Pork' },
      dau_phong: { name: 'Peanuts', shortName: 'Peanuts' },
      banh_trang: { name: 'Rice Cracker', shortName: 'Cracker' }
    },
    decoys: {
      mam_tom: { name: 'Shrimp Dip', joke: 'Wrong paste for a Mì Quảng bowl!' },
      banh_ngot: { name: 'Cupcake', joke: 'Keep sweet cupcakes out of Quảng Nam noodles!' }
    },
    recipe: {
      history:
        'Created during Vietnam’s historic southward expansion into Quảng Nam, Mì Quảng reflects the pragmatic, generous spirit of Central Vietnam.',
      characteristics:
        'Wide turmeric-tinted flat rice noodles served with shallow concentrated shrimp-pork broth, roasted peanuts, crisp herbs, and toasted sesame rice crackers.',
      steps: [
        'Marinate river shrimp and pork belly with crushed pearl shallots (củ nén), turmeric, fish sauce, and pepper.',
        'Sauté shrimp and pork in peanut oil, then simmer with a modest splash of stock for rich shallow broth.',
        'Layer fresh mixed herbs at the bottom of the bowl and pile wide turmeric noodles on top.',
        'Ladle concentrated broth halfway up the noodles, sprinkle roasted peanuts, and crack sesame rice paper on top.'
      ],
      funFact:
        'Tiny pearl shallots (củ nén) sizzling in peanut oil give authentic Mì Quảng its unmistakable nutty fragrance.',
      grandmaSecret:
        'Grandma’s Secret: Never flood Mì Quảng like soup — just enough broth to kiss the noodles keeps every bite rich and bold.'
    }
  },
  6: {
    subtitle: 'Lantern-Lit Heritage of Hội An',
    regionLabel: 'Central Vietnam',
    region: 'Hội An',
    introStory:
      'Silk lanterns shimmer along the Hoài River at dusk. Chewy golden Cao Lầu noodles carry centuries of Hội An’s ancient trading port memories.',
    mechanicHint: 'Collect all 5 ingredients under Hội An’s lanterns to unlock Southern Vietnam!',
    ingredients: {
      soi_cao_lau: { name: 'Cao Lầu Noodles', shortName: 'Noodles' },
      xa_xiu: { name: 'Char Siu Pork', shortName: 'Char Siu' },
      rau_tra_que: { name: 'Trà Quế Herbs', shortName: 'Herbs' },
      da_heo_gion: { name: 'Crispy Croutons', shortName: 'Croutons' },
      xot_xa_xiu: { name: 'Savory Sauce', shortName: 'Sauce' }
    },
    decoys: {
      nuoc_mam_pha: { name: 'Sweet Fish Sauce', joke: 'Cao Lầu uses rich xá xíu glaze, not sweet fish sauce!' },
      bo_sua: { name: 'Butter', joke: 'Butter got lost in Hội An’s lantern street!' }
    },
    recipe: {
      history:
        'Emerging in 17th-century Hội An when it thrived as an international port, Cao Lầu uniquely blends Vietnamese, Chinese, and Japanese culinary echoes.',
      characteristics:
        'Springy smoky-gold noodles tossed with caramelized xá xíu pork, rich dark glaze, fragrant Trà Quế village herbs, and crunchy fried square noodle croutons.',
      steps: [
        'Soak rice in ash-lye water from Cù Lao Chàm and mineral water from ancient Bá Lễ Well, steam into sheets, and cut thick.',
        'Braise five-spice marinated pork slowly with soy sauce and garlic until glossy, reserving the thick pan glaze.',
        'Warm bean sprouts and Cao Lầu noodles by steaming, then layer fresh Trà Quế herbs beneath.',
        'Top with sliced xá xíu pork, crunchy square croutons, and spoonfuls of savory pork glaze.'
      ],
      funFact:
        'The name "Cao Lầu" ("High Floor") came from 17th-century merchants who loved dining on upstairs balconies overlooking Hội An’s bustling port.',
      grandmaSecret:
        'Grandma’s Secret: Steam Cao Lầu noodles briefly instead of boiling them — that’s how they stay wonderfully bouncy and chewy.'
    }
  },
  7: {
    subtitle: 'Hearty Everyday Icon of Saigon',
    regionLabel: 'Southern Vietnam',
    region: 'Saigon',
    introStory:
      'Saigon hums from dawn till midnight as honey-glazed grilled pork chops send mouth-watering smoke drifting down every street corner.',
    mechanicHint: 'NEW: Obstacles MOVE vertically — time your glides carefully!',
    ingredients: {
      gao_tam: { name: 'Broken Rice', shortName: 'Rice' },
      suon_nuong: { name: 'Grilled Chop', shortName: 'Pork Chop' },
      bi_heo: { name: 'Shredded Skin', shortName: 'Bì' },
      cha_trung: { name: 'Egg Meatloaf', shortName: 'Chả Trứng' },
      mo_hanh: { name: 'Scallion Oil', shortName: 'Scallions' }
    },
    decoys: {
      mu_tat: { name: 'Mustard', joke: 'Cơm Tấm loves sweet fish sauce, not mustard!' },
      socola: { name: 'Chocolate', joke: 'Chocolate dropped onto the grilled pork chop!' }
    },
    recipe: {
      history:
        'Once a humble farmer’s meal cooked from fractured rice grains in the Mekong Delta, Cơm Tấm evolved in Saigon into an iconic feast of "sườn – bì – chả".',
      characteristics:
        'Fluffy broken rice glistening with scallion oil, smoky honey-lemongrass pork chop, toasted-rice pork skin, golden steamed egg meatloaf, and syrupy chili fish sauce.',
      steps: [
        'Rinse broken rice gently and steam with measured water until tender and fluffy.',
        'Marinate pork chops in honey, minced lemongrass, garlic, fish sauce, and condensed milk, then char-grill.',
        'Steam minced pork, glass noodles, and wood-ear mushrooms topped with golden egg yolk for chả trứng; toss bì with roasted rice powder.',
        'Plate broken rice, spoon sizzling scallion oil on top, arrange pork chop, bì, chả, pickles, and sweet-garlic fish sauce.'
      ],
      funFact:
        'Saigon locals affectionately nickname the full plate "Sà Bì Chưởng" — a witty wordplay on Sườn (chop), Bì (pork skin), and Chả (meatloaf).',
      grandmaSecret:
        'Grandma’s Secret: Simmer fish sauce with palm sugar and let it cool completely before adding minced garlic and chili so they float beautifully on top.'
    }
  },
  8: {
    subtitle: 'World-Famous Street Food Marvel',
    regionLabel: 'Southern Vietnam',
    region: 'Saigon',
    introStory:
      'Down a lively Saigon alley rings the morning call: "Hot crispy Bánh Mì!" One crackling loaf packs every flavor of the city.',
    mechanicHint: 'Dodge moving alley banners & decoys while grabbing all 5 Bánh Mì layers!',
    ingredients: {
      vo_banh_mi: { name: 'Crispy Loaf', shortName: 'Baguette' },
      pate: { name: 'Liver Pâté', shortName: 'Pâté' },
      cha_lua: { name: 'Pork Roll', shortName: 'Chả Lụa' },
      do_chua: { name: 'Pickles', shortName: 'Pickles' },
      ngo_ri: { name: 'Cilantro', shortName: 'Cilantro' }
    },
    decoys: {
      bun_tuoi_sai: { name: 'Vermicelli', joke: 'Who stuffs vermicelli inside a crispy Bánh Mì?!' },
      nuoc_dua_sai: { name: 'Coconut Milk', joke: 'Coconut milk would make the crust soggy!' }
    },
    recipe: {
      history:
        'Adapted from French baguettes in late 19th-century Saigon (famed by Hòa Mã bakery in 1958), Vietnam’s airy-crust Bánh Mì entered the Oxford English Dictionary in 2011.',
      characteristics:
        'A symphony of textures in one bite: shatteringly crisp golden crust, velvety pâté and egg butter, savory pork roll, tangy radish-carrot pickles, cilantro, and chili.',
      steps: [
        'Toast the Vietnamese baguette briefly until crackling hot and slice lengthwise along one side.',
        'Spread rich egg mayonnaise and savory liver pâté generously inside both halves.',
        'Layer Vietnamese pork roll (chả lụa), cold cuts, crisp cucumber ribbons, and pickled daikon & carrots.',
        'Drizzle savory soy-meat jus, tuck in fresh cilantro and red chili slices, and enjoy warm.'
      ],
      funFact:
        'The Vietnamese word "bánh mì" is officially recognized untranslated in both the Oxford and Merriam-Webster English dictionaries.',
      grandmaSecret:
        'Grandma’s Secret: Lightly salt julienned daikon and carrots, rinse clean, then pickle in vinegar-sugar — they stay super crunchy for a full week.'
    }
  },
  9: {
    subtitle: 'Fresh Rolling Art of the South',
    regionLabel: 'Southern Vietnam',
    region: 'Southern Vietnam',
    introStory:
      'Down in the shady river orchards, Grandma taught that wrapping Gỏi Cuốn in the exact order makes every roll snug and jewel-bright.',
    mechanicHint: 'NEW CHALLENGE: Collect in EXACT ORDER 1 → 5 (follow the glowing gold chip)!',
    ingredients: {
      banh_trang_gc: { name: '1. Rice Paper', shortName: 'Wrapper' },
      bun_gc: { name: '2. Vermicelli', shortName: 'Noodles' },
      thit_luoc: { name: '3. Boiled Pork', shortName: 'Pork' },
      tom_do: { name: '4. Red Shrimp', shortName: 'Shrimp' },
      la_he: { name: '5. Garlic Chive', shortName: 'Chive' }
    },
    decoys: {
      que_chi_sai: { name: 'Cinnamon', joke: 'Cinnamon is way too strong for fresh Gỏi Cuốn!' },
      bot_chien: { name: 'French Fries', joke: 'Fresh spring rolls stay light — no greasy fries!' }
    },
    recipe: {
      history:
        'Born from the lush garden-and-canal lifestyle of Southern Vietnam, Gỏi Cuốn celebrates fresh river shrimp, garden herbs, and sun-dried rice paper.',
      characteristics:
        'Delicate translucent rice paper revealing coral-pink shrimp and peeking green garlic chives, paired with rich hoisin-peanut dipping sauce.',
      steps: [
        'Poach pork belly and river shrimp until tender, slice thinly, and wash crisp lettuce, herbs, and garlic chives.',
        'Lightly dampen rice paper and layer in order: lettuce, herbs, vermicelli, and sliced pork.',
        'Roll snugly halfway, place halved coral shrimp face-down, and tuck a green chive stem peeking out one end.',
        'Fold the sides in and finish rolling tightly; dip into hoisin-peanut sauce topped with crushed peanuts.'
      ],
      funFact:
        'That signature green garlic chive peeking out one end isn’t just pretty — traditional Vietnamese culinary wisdom says it balances the cooling nature of shrimp.',
      grandmaSecret:
        'Grandma’s Secret: Dip rice paper for just one quick second and lay it on a damp cloth — it turns silky and pliable without tearing.'
    }
  },
  10: {
    subtitle: 'Golden Sizzling Crepe of the Mekong',
    regionLabel: 'Southern Vietnam',
    region: 'Mekong Delta',
    introStory:
      'Sunrise paints the Mekong floating market gold — catch the final recipe page to light up Grandma’s Grand Reunion Feast!',
    mechanicHint: 'FINAL STAGE: Dodge moving market boats AND collect in EXACT ORDER 1 → 5!',
    ingredients: {
      bot_gao: { name: '1. Rice Flour', shortName: 'Flour' },
      nghe_vang: { name: '2. Turmeric', shortName: 'Turmeric' },
      nuoc_cot_dua: { name: '3. Coconut Milk', shortName: 'Coconut' },
      tom_mien_tay: { name: '4. River Shrimp', shortName: 'Shrimp' },
      gia_do: { name: '5. Bean Sprouts', shortName: 'Sprouts' }
    },
    decoys: {
      mam_tom_mt: { name: 'Shrimp Dip', joke: 'Bánh Xèo belongs with tangy garlic fish sauce!' },
      tuong_ca_mt: { name: 'Ketchup', joke: 'Keep ketchup away from our sizzling crispy crepe!' }
    },
    recipe: {
      history:
        'Shaped by centuries of Vietnamese and Khmer coexistence across the fertile Mekong Delta, its cheerful name "Xèo" mimics the joyful sizzle of batter hitting a hot skillet.',
      characteristics:
        'Giant lacy turmeric-gold rice crepe rich with coconut milk, stuffed with river shrimp, pork, and bean sprouts, wrapped in lush mustard greens and garden herbs.',
      steps: [
        'Whisk rice flour, turmeric powder, creamy coconut milk, salt, and chopped scallions; rest 30 minutes.',
        'Heat a cast-iron skillet piping hot and quickly sear river shrimp and pork slices.',
        'Swirl in a thin ladle of batter with a loud "xèo!" sizzle and scatter fresh bean sprouts in the center.',
        'Cover briefly to steam, uncover until lacy edges turn crisp, fold in half, and wrap in leafy greens with sweet-sour fish sauce.'
      ],
      funFact:
        'In the Mekong Delta, locals wrap sizzling pieces of Bánh Xèo by hand right inside large mustard leaves or garden herbs — no chopsticks required!',
      grandmaSecret:
        'Grandma’s Secret: Splash a bit of cold sparkling water or beer into the coconut rice batter — the lacy edges stay irresistibly crisp twice as long!'
    }
  }
};

export function getLocalizedLevel(level: LevelConfig): LevelConfig {
  if (getLang() === 'vi') return level;
  const en = LEVELS_EN[level.id];
  if (!en) return level;

  return {
    ...level,
    subtitle: en.subtitle,
    regionLabel: en.regionLabel,
    region: en.region,
    introStory: en.introStory,
    mechanicHint: en.mechanicHint,
    ingredients: level.ingredients.map((ing) => ({
      ...ing,
      name: en.ingredients[ing.id]?.name ?? ing.name,
      shortName: en.ingredients[ing.id]?.shortName ?? ing.shortName
    })),
    decoys: level.decoys.map((d) => ({
      ...d,
      name: en.decoys[d.id]?.name ?? d.name,
      joke: en.decoys[d.id]?.joke ?? d.joke
    })),
    recipe: {
      ...level.recipe,
      ...en.recipe
    }
  };
}
