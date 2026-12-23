import type { LevelConfig } from '../types';

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    dishName: 'Phở Bò',
    subtitle: 'Tinh hoa nước dùng đất Bắc',
    regionGroup: 'bac',
    regionLabel: 'Miền Bắc',
    region: 'Hà Nội – Nam Định',
    dishEmoji: '🍜',
    dishImage: './assets/dishes/pho-bo.jpg',
    gapHeight: 235,
    scrollSpeed: 118,
    columnSpacing: 295,
    weatherVisual: 'mist',
    weatherEffect: 'none',
    movingObstacles: false,
    requireOrder: false,
    obstacleStyle: 'bamboo',
    palette: {
      skyTop: 0x3b4d61,
      skyBottom: 0xd9bfa0,
      farBg: 0x627382,
      midBg: 0x4b5c58,
      ground: 0x5c4734,
      obstacleMain: 0x4f7a44,
      obstacleAccent: 0x89b36b,
      accentCss: '#c87f32'
    },
    ingredients: [
      { id: 'banh_pho', name: 'Bánh phở', shortName: 'Bánh phở', emoji: '🥢', color: '#f4efe2' },
      { id: 'thit_bo', name: 'Thịt bò', shortName: 'Thịt bò', emoji: '🥩', color: '#b53b2e' },
      { id: 'hoa_hoi', name: 'Hoa hồi', shortName: 'Hoa hồi', emoji: '⭐', color: '#8f4d21' },
      { id: 'que_chi', name: 'Quế chi', shortName: 'Quế chi', emoji: '🍂', color: '#a8602c' }
    ],
    decoys: [],
    introStory:
      'Sáng sớm phố cổ còn vương màn sương mỏng. Bà dặn: hễ nghe thoảng mùi hồi quế nướng là biết nồi nước phở đã ngọt thanh.',
    mechanicHint: 'Chạm màn hình (hoặc phím Space) để bay qua cột tre và nhặt đủ 4 nguyên liệu.',
    recipe: {
      history:
        'Phở ra đời vào đầu thế kỷ XX tại vùng đồng bằng Bắc Bộ (Nam Định và Hà Nội), kết tinh giữa truyền thống ăn canh bún của người Việt và kỹ thuật ninh xương bò trong bối cảnh giao thoa đô thị.',
      characteristics:
        'Nước dùng trong veo, ngọt sâu từ xương ống ninh nhiều giờ, thơm dịu thảo mộc (hồi, quế, thảo quả, gừng nướng) cùng bánh phở mềm dẻo.',
      steps: [
        'Rửa sạch xương ống bò, chần sơ rồi ninh lửa liu riu 6–8 tiếng, thường xuyên hớt bọt cho nước trong.',
        'Nướng thơm hành tây, gừng, hoa hồi, quế chi và thảo quả, bọc túi vải thả vào nồi nước dùng.',
        'Chần bánh phở qua nước sôi, xếp thịt bò thái mỏng và hành lá, rau mùi lên trên.',
        'Chan ngập nước dùng đang sôi già, thưởng thức nóng cùng chanh, ớt và quẩy giòn.'
      ],
      flavors: { sweet: 4, salty: 3, sour: 1, spicy: 2, aromatic: 5 },
      funFact:
        'Các gánh phở xưa tại Hà Nội thường dùng tiếng rao trầm ấm và đôi quang gánh có một đầu là bếp than đỏ rực giữ nồi nước dùng luôn sôi.',
      grandmaSecret:
        'Bí kíp của Bà: Nướng gừng và hành khô đến khi cháy xém vỏ ngoài rồi cạo sạch lớp cháy trước khi thả vào nồi — nước phở sẽ thơm gấp đôi mà không hề đục.'
    }
  },
  {
    id: 2,
    dishName: 'Bún Chả',
    subtitle: 'Làn khói than hoa đất Kẻ Chợ',
    regionGroup: 'bac',
    regionLabel: 'Miền Bắc',
    region: 'Hà Nội',
    dishEmoji: '🍖',
    dishImage: './assets/dishes/bun-cha.jpg',
    gapHeight: 235,
    scrollSpeed: 122,
    columnSpacing: 295,
    weatherVisual: 'smoke',
    weatherEffect: 'none',
    movingObstacles: false,
    requireOrder: false,
    obstacleStyle: 'chimney',
    palette: {
      skyTop: 0x6ba3c4,
      skyBottom: 0xf4dca8,
      farBg: 0x9b8e78,
      midBg: 0x7c6652,
      ground: 0x6b4b38,
      obstacleMain: 0x8f4635,
      obstacleAccent: 0xc97655,
      accentCss: '#c9522e'
    },
    ingredients: [
      { id: 'bun_tuoi', name: 'Bún tươi', shortName: 'Bún', emoji: '🍥', color: '#f7f3ea' },
      { id: 'thit_nuong', name: 'Thịt nướng', shortName: 'Thịt nướng', emoji: '🥓', color: '#a84426' },
      { id: 'nuoc_mam', name: 'Nước mắm', shortName: 'Nước mắm', emoji: '🥣', color: '#d47f2a' },
      { id: 'rau_song', name: 'Rau sống', shortName: 'Rau sống', emoji: '🥬', color: '#4d9148' }
    ],
    decoys: [],
    introStory:
      'Trưa nắng Hà Nội, làn khói bếp than hoa thơm lừng lan khắp ngõ nhỏ, kéo bước chân người đi xa nhớ về bữa trưa quê nhà.',
    mechanicHint: 'Lách qua các ống khói bếp than để gom đủ 4 nguyên liệu Bún Chả.',
    recipe: {
      history:
        'Bún chả là món quà trưa lâu đời của đất kinh kỳ Thăng Long – Hà Nội. Năm 1943, nhà văn Thạch Lam đã viết đầy say mê về làn khói bún chả trong tập tùy bút "Hà Nội băm sáu phố phường".',
      characteristics:
        'Sự cân bằng tinh tế giữa chả miếng và chả băm nướng cháy cạnh trên than hoa, hòa cùng bát nước chấm ấm chua ngọt có đu đủ xanh giòn.',
      steps: [
        'Thái ba chỉ làm chả miếng, băm nạc vai làm chả viên; ướp hành tỏi băm, nước mắm ngon, tiêu và nước hàng.',
        'Kẹp vỉ nướng trên bếp than hoa hồng, quạt đều tay đến khi thịt vàng ruộm, dậy mùi thơm.',
        'Pha nước chấm ấm theo tỉ lệ hài hòa mắm – đường – giấm – nước lọc, thả dưa góp đu đủ và cà rốt.',
        'Cho chả nóng trực tiếp vào bát nước chấm, ăn kèm bún rối và rổ rau sống tươi (xà lách, kinh giới, tía tô).'
      ],
      flavors: { sweet: 4, salty: 4, sour: 3, spicy: 2, aromatic: 5 },
      funFact:
        'Khác với nhiều món nước chấm nguội, nước chấm bún chả Hà Nội chuẩn vị phải được hâm ấm để giữ trọn hương thơm của thịt nướng than hoa.',
      grandmaSecret:
        'Bí kíp của Bà: Ướp thêm một thìa nhỏ dầu hào hoặc mật ong cùng hành khô giã nhuyễn giúp chả nướng mềm ngọt bên trong mà vẫn xém vàng ngoài rìa.'
    }
  },
  {
    id: 3,
    dishName: 'Bánh Đa Cua',
    subtitle: 'Sắc đỏ nồng nàn đất Cảng',
    regionGroup: 'bac',
    regionLabel: 'Miền Bắc',
    region: 'Hải Phòng',
    dishEmoji: '🦀',
    dishImage: './assets/dishes/banh-da-cua.jpg',
    gapHeight: 230,
    scrollSpeed: 126,
    columnSpacing: 295,
    weatherVisual: 'petals',
    weatherEffect: 'none',
    movingObstacles: false,
    requireOrder: false,
    obstacleStyle: 'tile_roof',
    palette: {
      skyTop: 0xc2654a,
      skyBottom: 0xf7cf9b,
      farBg: 0x8a5144,
      midBg: 0x6b3f39,
      ground: 0x57362e,
      obstacleMain: 0x9c3b2f,
      obstacleAccent: 0xd96b43,
      accentCss: '#b83728'
    },
    ingredients: [
      { id: 'banh_da_do', name: 'Bánh đa đỏ', shortName: 'Bánh đa', emoji: '🍝', color: '#a8472a' },
      { id: 'gach_cua', name: 'Cua đồng', shortName: 'Cua đồng', emoji: '🦀', color: '#d9542b' },
      { id: 'cha_la_lot', name: 'Chả lá lốt', shortName: 'Chả lá lốt', emoji: '🌿', color: '#396b38' },
      { id: 'rau_muong', name: 'Rau muống', shortName: 'Rau muống', emoji: '🥬', color: '#589c46' }
    ],
    decoys: [],
    introStory:
      'Chiều buông trên phố cảng rợp sắc phượng vĩ, hơi nước riêu cua thơm béo bay lên từ những mái ngói nâu trầm.',
    mechanicHint: 'Hoàn thành màn 3 để mở khóa hành trình Miền Trung!',
    recipe: {
      history:
        'Bánh đa cua gắn liền với vùng cửa biển Hải Phòng và làng nghề tráng bánh đa đỏ Dư Hàng Kênh có tuổi đời hàng trăm năm, kết hợp sản vật cua đồng trù phú của đồng bằng sông Hồng.',
      characteristics:
        'Bát bánh đa rực rỡ ngũ sắc: nâu đỏ của sợi bánh đa dai giòn, vàng ươm của gạch cua chưng, xanh mướt của rau muống và chả lá lốt thơm nồng.',
      steps: [
        'Làm sạch cua đồng, khêu gạch để riêng, giã hoặc xay nhuyễn thân cua rồi lọc lấy nước cốt.',
        'Đun nước cua lửa vừa, khuấy nhẹ tay đến khi thịt cua kết mảng nổi lên; chưng gạch cua với hành phi và cà chua cho thơm.',
        'Cuốn thịt băm mộc nhĩ trong lá lốt tươi, rán vàng đều hai mặt.',
        'Chần bánh đa đỏ cùng rau muống, xếp chả lá lốt, hành phi, chan nước riêu cua nóng hổi.'
      ],
      flavors: { sweet: 4, salty: 4, sour: 2, spicy: 2, aromatic: 4 },
      funFact:
        'Màu nâu đỏ đặc trưng của sợi bánh đa Hải Phòng được tạo nên từ nước màu đường thắng tự nhiên (mật mía) pha cùng bột gạo rồi phơi nắng gió biển.',
      grandmaSecret:
        'Bí kíp của Bà: Khi lọc nước cua, thêm một chút muối hạt và tuyệt đối không khuấy mạnh lúc nước bắt đầu sôi để riêu cua đóng thành tảng dày ngọt thịt.'
    }
  },
  {
    id: 4,
    dishName: 'Bún Bò Huế',
    subtitle: 'Cay nồng cố đô giữa chiều mưa',
    regionGroup: 'trung',
    regionLabel: 'Miền Trung',
    region: 'Huế',
    dishEmoji: '🍲',
    dishImage: './assets/dishes/bun-bo-hue.jpg',
    gapHeight: 215,
    scrollSpeed: 132,
    columnSpacing: 285,
    weatherVisual: 'rain',
    weatherEffect: 'rain',
    movingObstacles: false,
    requireOrder: false,
    obstacleStyle: 'citadel',
    palette: {
      skyTop: 0x3b3554,
      skyBottom: 0x8e7f9e,
      farBg: 0x564c6b,
      midBg: 0x453b54,
      ground: 0x4a3d3c,
      obstacleMain: 0x6e5f5a,
      obstacleAccent: 0x99877d,
      accentCss: '#a82a2a'
    },
    ingredients: [
      { id: 'soi_bun_to', name: 'Sợi bún to', shortName: 'Bún to', emoji: '🍜', color: '#f5efe6' },
      { id: 'bap_bo', name: 'Bắp bò', shortName: 'Bắp bò', emoji: '🥩', color: '#9e3229' },
      { id: 'sa_cay', name: 'Sả tươi', shortName: 'Sả', emoji: '🌾', color: '#8db555' },
      { id: 'mam_ruoc', name: 'Mắm ruốc', shortName: 'Mắm ruốc', emoji: '🍶', color: '#6b3844' },
      { id: 'ot_sate', name: 'Ớt sa tế', shortName: 'Ớt', emoji: '🌶️', color: '#d42c24' }
    ],
    decoys: [
      { id: 'tuong_ca', name: 'Tương cà', emoji: '🍅', joke: 'Ôi! Tương cà không hợp Bún Bò Huế đâu!' },
      { id: 'pho_mai', name: 'Phô mai', emoji: '🧀', joke: 'Phô mai lạc vào nồi bún cố đô rồi!' }
    ],
    introStory:
      'Mưa Huế lất phất trên cổng thành rêu phong. Một tô bún cay nồng mùi sả và mắm ruốc làm ấm lòng cả đất cố đô.',
    mechanicHint: 'Yếu tố mới: Tránh ĐỒ SAI (làm mất 1 nguyên liệu) và cẩn thận Mưa Huế kéo nhẹ xuống!',
    recipe: {
      history:
        'Bún bò Huế bắt nguồn từ làng Vân Cù xưa khi các chúa Nguyễn mở cõi vào đất Thuận Hóa thế kỷ XVI, kết hợp sự cầu kỳ của ẩm thực cung đình với vị đậm đà chân chất dân gian.',
      characteristics:
        'Sợi bún tròn to, nước dùng ánh đỏ dầu điều thơm nồng sả và mắm ruốc Huế, vị ngọt từ bắp bò – giò heo hòa quyện cay ấm của sa tế.',
      steps: [
        'Hầm xương ống bò, giò heo và bắp bò cùng bó sả đập dập cho mềm thơm.',
        'Hòa tan mắm ruốc Huế với nước lạnh, để lắng cặn rồi chắt phần nước trong cho vào nồi nước dùng.',
        'Phi dầu hạt điều với sả băm, tỏi và ớt tạo chén sa tế đỏ rực, rưới lên mặt nồi.',
        'Xếp bún sợi to, bắp bò thái lát, hành tây, rau răm rồi chan nước dùng sôi; ăn kèm hoa chuối bào và rau thơm.'
      ],
      flavors: { sweet: 3, salty: 4, sour: 2, spicy: 5, aromatic: 5 },
      funFact:
        'Tại chính đất Huế, người địa phương thường chỉ gọi giản dị là "bún bò", còn tên "bún bò Huế" phổ biến khắp cả nước như lời khẳng định xuất xứ cố đô.',
      grandmaSecret:
        'Bí kíp của Bà: Luôn hòa mắm ruốc với nước nguội để lắng cát rồi chỉ lấy phần nước cốt trong — nồi bún sẽ dậy hương chuẩn Huế mà không hề gắt.'
    }
  },
  {
    id: 5,
    dishName: 'Mì Quảng',
    subtitle: 'Hồn cốt hào sảng xứ Quảng',
    regionGroup: 'trung',
    regionLabel: 'Miền Trung',
    region: 'Quảng Nam – Đà Nẵng',
    dishEmoji: '🍤',
    dishImage: './assets/dishes/mi-quang.jpg',
    gapHeight: 215,
    scrollSpeed: 136,
    columnSpacing: 285,
    weatherVisual: 'wind',
    weatherEffect: 'wind',
    movingObstacles: false,
    requireOrder: false,
    obstacleStyle: 'bamboo_grove',
    palette: {
      skyTop: 0x5c9eb8,
      skyBottom: 0xf5d487,
      farBg: 0x6f9466,
      midBg: 0x4f7848,
      ground: 0x8f6b3e,
      obstacleMain: 0x3f6b3a,
      obstacleAccent: 0x7eb058,
      accentCss: '#d49b22'
    },
    ingredients: [
      { id: 'mi_nghe', name: 'Sợi mì nghệ', shortName: 'Sợi mì', emoji: '🍝', color: '#e6b835' },
      { id: 'tom_quang', name: 'Tôm đất', shortName: 'Tôm', emoji: '🦐', color: '#e35f39' },
      { id: 'thit_ba_chi', name: 'Thịt ba chỉ', shortName: 'Thịt', emoji: '🥩', color: '#b85038' },
      { id: 'dau_phong', name: 'Đậu phộng', shortName: 'Đậu phộng', emoji: '🥜', color: '#c48b47' },
      { id: 'banh_trang', name: 'Bánh tráng', shortName: 'Bánh tráng', emoji: '🍘', color: '#edd9a3' }
    ],
    decoys: [
      { id: 'mam_tom', name: 'Mắm tôm', emoji: '🧂', joke: 'Mắm tôm không nằm trong tô Mì Quảng!' },
      { id: 'banh_ngot', name: 'Bánh kem', emoji: '🧁', joke: 'Tránh đồ ngọt lạ khỏi bếp Quảng nhé!' }
    ],
    introStory:
      'Gió Lào thổi rì rào qua lũy tre làng xứ Quảng. Bà bảo món mì này chan ít nước thôi mới thấm hết cái đậm đà nghĩa tình.',
    mechanicHint: 'Gió Lào thổi từng cơn làm Bé Gạo chao đảo nhẹ — tránh đồ sai để giữ nguyên liệu!',
    recipe: {
      history:
        'Mì Quảng ra đời cùng hành trình mở cõi phương Nam của người Việt tại vùng đất Quảng Nam, thể hiện tinh thần linh hoạt, chắc bụng và mộc mạc của người miền Trung.',
      characteristics:
        'Sợi mì bản dẹt tráng từ gạo xiệc (nhuộm vàng bằng nghệ), chỉ chan nước nhân xăm xắp đậm vị, ăn kèm đậu phộng rang, rau sống 9 vị và bẻ bánh tráng mè nướng giòn rụm.',
      steps: [
        'Ướp tôm đất và thịt ba chỉ với hành củ nén giã dập, nghệ tươi, nước mắm và tiêu.',
        'Phi thơm dầu phộng với củ nén, xào săn tôm thịt rồi thêm ít nước hầm tạo nồi nước nhân sánh đậm.',
        'Xếp rau sống (bắp chuối, xà lách, cải con, húng lủi) xuống đáy tô, đặt sợi mì Quảng lên trên.',
        'Chan nước nhân vừa đủ ngập lưng mì, rắc đậu phộng rang giã dập và bẻ bánh tráng nướng ăn kèm.'
      ],
      flavors: { sweet: 3, salty: 4, sour: 2, spicy: 3, aromatic: 5 },
      funFact:
        'Củ nén (hành tăm) phi với dầu đậu phộng chính là bí mật tạo nên mùi thơm không lẫn vào đâu được của tô Mì Quảng chính gốc.',
      grandmaSecret:
        'Bí kíp của Bà: Đừng bao giờ chan nước đầy ắp như phở — Mì Quảng đúng điệu chỉ cần nước nhân xăm xắp để từng sợi mì bám trọn vị béo bùi.'
    }
  },
  {
    id: 6,
    dishName: 'Cao Lầu',
    subtitle: 'Hương vị thương cảng đèn lồng',
    regionGroup: 'trung',
    regionLabel: 'Miền Trung',
    region: 'Hội An',
    dishEmoji: '🏮',
    dishImage: './assets/dishes/cao-lau.jpg',
    gapHeight: 215,
    scrollSpeed: 140,
    columnSpacing: 285,
    weatherVisual: 'lantern_breeze',
    weatherEffect: 'wind',
    movingObstacles: false,
    requireOrder: false,
    obstacleStyle: 'lantern',
    palette: {
      skyTop: 0x1b223d,
      skyBottom: 0x5c3648,
      farBg: 0x3b2a3b,
      midBg: 0x593a32,
      ground: 0x47332a,
      obstacleMain: 0xb83028,
      obstacleAccent: 0xf2ba49,
      accentCss: '#d98a26'
    },
    ingredients: [
      { id: 'soi_cao_lau', name: 'Sợi cao lầu', shortName: 'Sợi mì', emoji: '🍜', color: '#d4a84f' },
      { id: 'xa_xiu', name: 'Thịt xá xíu', shortName: 'Xá xíu', emoji: '🍖', color: '#9e2e24' },
      { id: 'rau_tra_que', name: 'Rau Trà Quế', shortName: 'Rau thơm', emoji: '🌿', color: '#498c44' },
      { id: 'da_heo_gion', name: 'Da heo giòn', shortName: 'Bánh giòn', emoji: '🟨', color: '#e6ae45' },
      { id: 'xot_xa_xiu', name: 'Nước xốt', shortName: 'Nước xốt', emoji: '🥣', color: '#7a351c' }
    ],
    decoys: [
      { id: 'nuoc_mam_pha', name: 'Nước mắm chua', emoji: '🍶', joke: 'Cao Lầu dùng nước xốt xá xíu, không chan mắm pha!' },
      { id: 'bo_sua', name: 'Bơ sữa', emoji: '🧈', joke: 'Bơ sữa lạc lối giữa đêm phố cổ Hội An!' }
    ],
    introStory:
      'Đêm phố cổ Hội An lung linh đèn lồng bên sông Hoài. Từng sợi cao lầu vàng ươm lưu giữ ký ức trăm năm thương cảng xưa.',
    mechanicHint: 'Gom đủ 5 nguyên liệu dưới ánh đèn lồng để mở khóa hành trình Miền Nam!',
    recipe: {
      history:
        'Cao lầu xuất hiện từ thế kỷ XVII khi Hội An là thương cảng quốc tế sầm uất, là kết quả giao thoa kỳ diệu giữa ẩm thực Việt Nam, Trung Hoa và Nhật Bản nhưng chỉ thực sự tròn vị ở đất Hội An.',
      characteristics:
        'Sợi mì màu vàng nhạt, giòn sần sật và dẻo dai đặc biệt, ăn trộn cùng thịt xá xíu mềm thơm, nước xốt đậm đà, rau làng Trà Quế và miếng cao lầu cắt vuông chiên giòn.',
      steps: [
        'Ngâm gạo thơm với nước tro củi tràm Cù Lao Chàm và nước giếng cổ Bá Lễ, xay bột, hấp chín rồi cắt sợi.',
        'Ướp thịt nạc đùi với ngũ vị hương, tỏi, nước tương rồi khìa lửa nhỏ đến khi thấm đều thành xá xíu, giữ lại nước xốt sánh.',
        'Chần giá đỗ và sợi cao lầu qua nước sôi, xếp rau sống làng Trà Quế xuống đáy tô.',
        'Đặt lát thịt xá xíu, rắc bánh cao lầu chiên giòn (hoặc da heo chiên) và rưới nước xốt đậm đà.'
      ],
      flavors: { sweet: 3, salty: 4, sour: 1, spicy: 2, aromatic: 5 },
      funFact:
        'Tên gọi "Cao Lầu" bắt nguồn từ thói quen các thương nhân xưa thích ngồi trên lầu cao ngắm phố cổ vừa thưởng thức món ngon này.',
      grandmaSecret:
        'Bí kíp của Bà: Chỉ hấp nóng sợi cao lầu chứ không luộc lâu trong nước, sợi mì mới giữ được độ giòn sần sật đặc trưng.'
    }
  },
  {
    id: 7,
    dishName: 'Cơm Tấm',
    subtitle: 'Bữa cơm thị dân đủ đầy Sài Gòn',
    regionGroup: 'nam',
    regionLabel: 'Miền Nam',
    region: 'Sài Gòn',
    dishEmoji: '🍛',
    dishImage: './assets/dishes/com-tam.jpg',
    gapHeight: 200,
    scrollSpeed: 146,
    columnSpacing: 280,
    weatherVisual: 'city_haze',
    weatherEffect: 'none',
    movingObstacles: true,
    requireOrder: false,
    obstacleStyle: 'billboard',
    palette: {
      skyTop: 0x36698c,
      skyBottom: 0xf2b574,
      farBg: 0x5d677a,
      midBg: 0x4b4c5e,
      ground: 0x4d4745,
      obstacleMain: 0x3b6380,
      obstacleAccent: 0xf2ae41,
      accentCss: '#d97828'
    },
    ingredients: [
      { id: 'gao_tam', name: 'Gạo tấm', shortName: 'Cơm tấm', emoji: '🍚', color: '#f7f4ec' },
      { id: 'suon_nuong', name: 'Sườn nướng', shortName: 'Sườn', emoji: '🍖', color: '#9c4223' },
      { id: 'bi_heo', name: 'Bì sợi', shortName: 'Bì', emoji: '🧶', color: '#e6c98e' },
      { id: 'cha_trung', name: 'Chả trứng', shortName: 'Chả trứng', emoji: '🍳', color: '#ebb234' },
      { id: 'mo_hanh', name: 'Mỡ hành', shortName: 'Mỡ hành', emoji: '🟢', color: '#4d993e' }
    ],
    decoys: [
      { id: 'mu_tat', name: 'Mù tạt', emoji: '🧪', joke: 'Cơm tấm ăn với nước mắm kẹo, không ăn mù tạt!' },
      { id: 'socola', name: 'Sô-cô-la', emoji: '🍫', joke: 'Sô-cô-la rơi nhầm lên đĩa sườn nướng rồi!' }
    ],
    introStory:
      'Sài Gòn rộn ràng tiếng xe, mùi sườn nướng mật ong bay ra từ góc phố níu chân mọi người từ sáng tinh mơ đến khuya muộn.',
    mechanicHint: 'Yếu tố mới: Các biển hiệu & chướng ngại DI CHUYỂN lên xuống — canh nhịp thật khéo!',
    recipe: {
      history:
        'Cơm tấm khởi nguồn là bữa cơm đạm bạc nấu từ hạt gạo vỡ (tấm) của người nông dân Nam Bộ xưa. Khi đô thị hóa tại Sài Gòn, món ăn được sáng tạo thêm sườn nướng, bì, chả thành đặc sản nức tiếng.',
      characteristics:
        'Hạt cơm tấm tơi xốp đặc trưng, kết hợp bộ ba kinh điển "sườn – bì – chả", bóng bẩy mỡ hành và chan nước mắm kẹo chua ngọt sắc đỏ ớt tỏi.',
      steps: [
        'Vo nhẹ gạo tấm, nấu vừa nước để hạt cơm tơi mềm không nhão.',
        'Ướp sườn cốt lết với mật ong, sả băm, tỏi, nước mắm và sữa đặc rồi nướng chín vàng trên than.',
        'Hấp chả trứng thịt băm mộc nhĩ, quét lòng đỏ trứng mặt trên cho vàng ươm; trộn bì heo với thính gạo thơm.',
        'Đơm cơm tấm ra đĩa, rưới mỡ hành bóng mượt, xếp sườn, bì, chả, đồ chua và chén nước mắm kẹo.'
      ],
      flavors: { sweet: 4, salty: 4, sour: 2, spicy: 2, aromatic: 5 },
      funFact:
        'Người Sài Gòn có cách gọi tắt vui tai cho đĩa cơm đầy đủ là "Sườn – Bì – Chả – Trứng", viết tắt dí dỏm trên biển quán thành "Cơm Tấm Sà Bì Chưởng".',
      grandmaSecret:
        'Bí kíp của Bà: Nấu nước mắm cơm tấm với đường thốt nốt (hoặc đường vàng) đun sôi nhẹ rồi để nguội mới cho tỏi ớt băm — tỏi ớt sẽ nổi đẹp và nước mắm sánh kẹo.'
    }
  },
  {
    id: 8,
    dishName: 'Bánh Mì Sài Gòn',
    subtitle: 'Kỳ quan ẩm thực đường phố thế giới',
    regionGroup: 'nam',
    regionLabel: 'Miền Nam',
    region: 'Sài Gòn',
    dishEmoji: '🥖',
    dishImage: './assets/dishes/banh-mi.jpg',
    gapHeight: 200,
    scrollSpeed: 152,
    columnSpacing: 280,
    weatherVisual: 'alley',
    weatherEffect: 'none',
    movingObstacles: true,
    requireOrder: false,
    obstacleStyle: 'clothesline',
    palette: {
      skyTop: 0xd9845b,
      skyBottom: 0xf7e0b2,
      farBg: 0x997c69,
      midBg: 0x7d6253,
      ground: 0x63554b,
      obstacleMain: 0xa66a3c,
      obstacleAccent: 0xe8b566,
      accentCss: '#c97b28'
    },
    ingredients: [
      { id: 'vo_banh_mi', name: 'Vỏ bánh giòn', shortName: 'Vỏ bánh', emoji: '🥖', color: '#d99848' },
      { id: 'pate', name: 'Pate gan', shortName: 'Pate', emoji: '🟤', color: '#8f523a' },
      { id: 'cha_lua', name: 'Chả lụa', shortName: 'Chả lụa', emoji: '🍥', color: '#f0dfd1' },
      { id: 'do_chua', name: 'Đồ chua', shortName: 'Đồ chua', emoji: '🥕', color: '#e6782e' },
      { id: 'ngo_ri', name: 'Ngò rí', shortName: 'Ngò rí', emoji: '🌿', color: '#458f40' }
    ],
    decoys: [
      { id: 'bun_tuoi_sai', name: 'Bún tươi', emoji: '🍜', joke: 'Ai lại nhét bún vào ổ bánh mì Sài Gòn chứ!' },
      { id: 'nuoc_dua_sai', name: 'Nước cốt dừa', emoji: '🥥', joke: 'Nước cốt dừa làm ỉu mất vỏ bánh giòn rồi!' }
    ],
    introStory:
      'Con hẻm nhỏ Sài Gòn rộn tiếng rao "Bánh mì Sài Gòn, đặc ruột thơm bơ!". Ổ bánh nóng giòn gói gọn cả nhịp sống năng động.',
    mechanicHint: 'Né dây phơi & biển hẻm di chuyển nhanh, tránh đồ sai và gom đủ 5 nguyên liệu!',
    recipe: {
      history:
        'Du nhập từ ổ baguette Pháp cuối thế kỷ XIX, người Sài Gòn (nổi tiếng với tiệm Hòa Mã năm 1958) đã sáng tạo nên ổ bánh mì vỏ mỏng giòn rụm, ruột xốp nhẹ kẹp đầy nhân Việt, được từ điển Oxford đưa hẳn danh từ "banh mi" vào năm 2011.',
      characteristics:
        'Sự bùng nổ đa tầng kết cấu trong một lần cắn: vỏ giòn rụm, pate bơ béo ngậy, chả lụa thơm ngọt, đồ chua giòn mát, ngò rí và ớt cay nhẹ.',
      steps: [
        'Nướng lại ổ bánh mì trên bếp than cho vỏ vàng giòn nóng hổi, rạch dọc một bên hông bánh.',
        'Phết đều lớp bơ trứng gà béo và pate gan thơm mịn lên cả hai mặt ruột bánh.',
        'Xếp lần lượt thịt nguội, chả lụa thái lát, dưa leo thái thanh dài và đồ chua củ cải – cà rốt.',
        'Rưới nước xốt thịt đậm đà, rắc thêm ngò rí, vài lát ớt tươi và thưởng thức ngay lúc còn nóng.'
      ],
      flavors: { sweet: 3, salty: 4, sour: 3, spicy: 3, aromatic: 5 },
      funFact:
        'Từ "Bánh mì" của Việt Nam đã được ghi nhận nguyên gốc trong các từ điển tiếng Anh uy tín thế giới như Oxford và Merriam-Webster.',
      grandmaSecret:
        'Bí kíp của Bà: Đồ chua củ cải – cà rốt nên thái sợi đều tay, bóp nhẹ muối rồi xả sạch trước khi ngâm giấm đường để giữ độ giòn sần sật suốt cả tuần.'
    }
  },
  {
    id: 9,
    dishName: 'Gỏi Cuốn',
    subtitle: 'Nghệ thuật gói ghém thanh mát Nam Bộ',
    regionGroup: 'nam',
    regionLabel: 'Miền Nam',
    region: 'Nam Bộ',
    dishEmoji: '🥗',
    dishImage: './assets/dishes/goi-cuon.jpg',
    gapHeight: 190,
    scrollSpeed: 158,
    columnSpacing: 280,
    weatherVisual: 'river_breeze',
    weatherEffect: 'none',
    movingObstacles: false,
    requireOrder: true,
    obstacleStyle: 'monkey_bridge',
    palette: {
      skyTop: 0x5ea6b8,
      skyBottom: 0xd9f0cc,
      farBg: 0x5d9468,
      midBg: 0x3f754d,
      ground: 0x5e4a35,
      obstacleMain: 0x7a5738,
      obstacleAccent: 0xb58654,
      accentCss: '#3b8c52'
    },
    ingredients: [
      { id: 'banh_trang_gc', name: '1. Bánh tráng', shortName: 'Bánh tráng', emoji: '⚪', color: '#f5f2e9' },
      { id: 'bun_gc', name: '2. Bún tươi', shortName: 'Bún', emoji: '🍥', color: '#ece8dc' },
      { id: 'thit_luoc', name: '3. Thịt luộc', shortName: 'Thịt', emoji: '🥓', color: '#d98f82' },
      { id: 'tom_do', name: '4. Tôm đỏ', shortName: 'Tôm', emoji: '🦐', color: '#e65c3a' },
      { id: 'la_he', name: '5. Lá hẹ', shortName: 'Lá hẹ', emoji: '🌿', color: '#3f9642' }
    ],
    decoys: [
      { id: 'que_chi_sai', name: 'Quế chi', emoji: '🍂', joke: 'Quế chi nồng quá, không dùng trong Gỏi Cuốn!' },
      { id: 'bot_chien', name: 'Bột chiên', emoji: '🍟', joke: 'Gỏi cuốn thanh mát không cần đồ chiên dầu!' }
    ],
    introStory:
      'Xuôi về miệt vườn rợp bóng dừa nước, Bà dạy: cuốn gỏi phải đúng trình tự từng lớp thì cuốn mới chặt tay và đẹp mắt.',
    mechanicHint: 'THỬ THÁCH MỚI: Nhặt ĐÚNG THỨ TỰ 1 → 5 (biểu tượng sáng vàng trên thanh đầu màn)!',
    recipe: {
      history:
        'Gỏi cuốn gắn liền với văn hóa sông nước miệt vườn Nam Bộ, nơi người dân tận dụng nguồn rau vườn tươi xanh, tôm tép kênh rạch và bánh tráng phơi nắng tạo nên món ăn lành mạnh, ít dầu mỡ.',
      characteristics:
        'Vỏ bánh tráng mỏng trong suốt để lộ sắc đỏ cam của tôm và cọng hẹ xanh mướt bên trong, chấm tương đen đậu phộng hoặc mắm nêm đậm đà.',
      steps: [
        'Luộc chín thịt ba chỉ và tôm đất, thái lát mỏng; rửa sạch rau sống, xà lách và lá hẹ tươi.',
        'Làm ẩm nhẹ bánh tráng, xếp theo đúng trình tự: rau sống – bún tươi – thịt luộc.',
        'Cuộn chặt một vòng, đặt nửa con tôm đỏ úp mặt đẹp xuống ngoài và gài cọng lá hẹ thò đầu xanh ra mép.',
        'Gấp hai mép rồi cuốn tròn thật chặt tay; chấm tương đen nấu bơ đậu phộng rắc đồ chua.'
      ],
      flavors: { sweet: 3, salty: 3, sour: 2, spicy: 1, aromatic: 4 },
      funFact:
        'Cọng lá hẹ xanh chìa ra ở một đầu cuốn gỏi vừa tạo điểm nhấn thẩm mỹ tinh tế, vừa giúp cân bằng tính hàn của tôm và rau sống.',
      grandmaSecret:
        'Bí kíp của Bà: Nhúng bánh tráng thật nhanh rồi trải lên khăn ẩm thay vì ngâm nước lâu — bánh tráng sẽ dẻo dai không bị rách khi cuốn.'
    }
  },
  {
    id: 10,
    dishName: 'Bánh Xèo Miền Tây',
    subtitle: 'Tiếng xèo giòn rụm miền sông nước',
    regionGroup: 'nam',
    regionLabel: 'Miền Nam',
    region: 'Đồng bằng sông Cửu Long',
    dishEmoji: '🥞',
    dishImage: './assets/dishes/banh-xeo.jpg',
    gapHeight: 190,
    scrollSpeed: 164,
    columnSpacing: 280,
    weatherVisual: 'sunrise',
    weatherEffect: 'none',
    movingObstacles: true,
    requireOrder: true,
    obstacleStyle: 'floating_boat',
    palette: {
      skyTop: 0xd96b43,
      skyBottom: 0xfce09b,
      farBg: 0x5c8562,
      midBg: 0x3b6e66,
      ground: 0x2e6478,
      obstacleMain: 0x8a522f,
      obstacleAccent: 0xe3a844,
      accentCss: '#d9981e'
    },
    ingredients: [
      { id: 'bot_gao', name: '1. Bột gạo', shortName: 'Bột gạo', emoji: '🌾', color: '#f5eedc' },
      { id: 'nghe_vang', name: '2. Bột nghệ', shortName: 'Nghệ', emoji: '🟡', color: '#ebb323' },
      { id: 'nuoc_cot_dua', name: '3. Nước cốt dừa', shortName: 'Cốt dừa', emoji: '🥥', color: '#f7f7f2' },
      { id: 'tom_mien_tay', name: '4. Tôm đất', shortName: 'Tôm', emoji: '🦐', color: '#e65b35' },
      { id: 'gia_do', name: '5. Giá đỗ', shortName: 'Giá đỗ', emoji: '🌱', color: '#d4e6a3' }
    ],
    decoys: [
      { id: 'mam_tom_mt', name: 'Mắm tôm', emoji: '🧂', joke: 'Bánh xèo chấm nước mắm chua ngọt mới đúng bài!' },
      { id: 'tuong_ca_mt', name: 'Tương cà', emoji: '🍅', joke: 'Tránh tương cà khỏi chảo bánh xèo giòn rụm!' }
    ],
    introStory:
      'Bình minh rực rỡ trên chợ nổi miền Tây — trang sổ cuối cùng đang chờ Bé Gạo gom đủ để mở Mâm Cơm Sum Họp!',
    mechanicHint: 'MÀN CUỐI: Vừa né ghe thuyền di chuyển, vừa nhặt ĐÚNG THỨ TỰ 1 → 5 đổ bánh xèo!',
    recipe: {
      history:
        'Bánh xèo miền Tây mang dấu ấn cộng cư lâu đời giữa người Việt và người Khmer tại vùng Đồng bằng sông Cửu Long; tên gọi mộc mạc mô phỏng chính tiếng "xèo" vui tai khi bột gạo chạm chảo gang nóng rẫy.',
      characteristics:
        'Vỏ bánh bản to, mỏng giòn rụm vàng ươm sắc nghệ, thơm béo nước cốt dừa, cuốn cùng đủ loại rau rừng miệt vườn (cải xanh, lá cách, đọt xoài, rau thơm) chấm nước mắm tỏi ớt.',
      steps: [
        'Pha bột gạo với bột nghệ, nước cốt dừa béo, chút muối và hành lá cắt nhỏ; để bột nghỉ 30 phút.',
        'Làm nóng chảo gang thật già lửa, xào sơ tôm đất và thịt ba chỉ cho dậy mùi thơm.',
        'Múc một vá bột tráng thật mỏng xoay đều khắp chảo cho vang tiếng "xèo", rải giá đỗ lên giữa.',
        'Đậy nắp vài phút rồi mở vung cho vành bánh giòn rụm, gập đôi và cuốn rau vườn chấm nước mắm chua ngọt.'
      ],
      flavors: { sweet: 4, salty: 3, sour: 3, spicy: 2, aromatic: 5 },
      funFact:
        'Người miền Tây thường ăn bánh xèo bằng tay cuốn trực tiếp trong lá cải bẹ xanh hoặc lá cách hái ngoài vườn để cảm nhận trọn vị giòn nóng.',
      grandmaSecret:
        'Bí kíp của Bà: Pha thêm một chút bia lạnh (hoặc nước có ga) vào hỗn hợp bột gạo cốt dừa — vành bánh xèo sẽ giòn tan lâu gấp đôi!'
    }
  }
];

export function getLevelById(id: number): LevelConfig {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0];
}
