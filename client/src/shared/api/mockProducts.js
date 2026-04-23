export const mockProducts = [
  {
    id: 1,
    category: "dogs",
    subcategory: "dry_food",
    title: {
      uk: "Преміальний сухий корм для собак великих порід",
      ru: "Премиальный сухой корм для собак крупных пород",
    },
    description: {
      uk: "Збалансований корм з високим вмістом білка для активних собак великих порід",
      ru: "Сбалансированный корм с высоким содержанием белка для активных собак крупных пород",
    },
    code: "FD-001",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "1-5",
        label: "5 кг",
        price: {
          current: 799,
          old: 999,
          discount: 20,
          currency: "UAH",
        },
      },
      {
        id: "1-10",
        label: "10 кг",
        price: {
          current: 1399,
          old: 1699,
          discount: 18,
          currency: "UAH",
        },
      },
    ],
    properties: { type: ["dry"] },
  },

  {
    id: 2,
    category: "aquarium",
    subcategory: "decor",
    title: {
      uk: "Акваріум Classic",
      ru: "Аквариум Classic",
    },
    description: {
      uk: "Класичний прямокутний акваріум з прозорого скла",
      ru: "Классический прямокутный аквариум из прозрачного стекла",
    },
    code: "AQ-001",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "2-40",
        label: "40×30×30",
        price: {
          current: 2100,
          old: null,
          discount: null,
          currency: "UAH",
        },
      },
    ],
    properties: { shape: ["rectangle"] },
  },

  {
    id: 3,
    category: "cats",
    subcategory: "dry_food",
    title: {
      uk: "Сухий корм для котів з лососем",
      ru: "Сухой корм для кошек с лососем",
    },
    description: {
      uk: "Натуральний корм з лососем, збагачений вітамінами",
      ru: "Натуральный корм с лососем, обогащенный витаминами",
    },
    code: "CT-002",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "3-2",
        label: "2 кг",
        price: {
          current: 499,
          old: 599,
          discount: 17,
          currency: "UAH",
        },
      },
    ],
    properties: {
      type: ["dry"],
      flavor: ["salmon"],
    },
  },

  {
    id: 4,
    category: "pond",
    subcategory: "filters",
    title: {
      uk: "Фільтр для ставка",
      ru: "Фильтр для пруда",
    },
    description: {
      uk: "Потужний фільтр для очищення води у ставку",
      ru: "Мощный фильтр для очистки воды в пруду",
    },
    code: "PD-003",
    image: "/img/products/product-1.jpg",
    isAvailable: false,
    variants: [
      {
        id: "4-1000",
        label: "1000 л/ч",
        price: {
          current: 2899,
          old: 3199,
          discount: 9,
          currency: "UAH",
        },
      },
    ],
    properties: { power: ["55w"] },
  },

  {
    id: 5,
    category: "dogs",
    subcategory: "toys",
    title: {
      uk: "Іграшка для собак м'яч",
      ru: "Игрушка для собак мяч",
    },
    description: {
      uk: "М'яч з міцної гуми для активних ігор",
      ru: "Мяч из прочной резины для активных игр",
    },
    code: "TG-004",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "5-s",
        label: "S",
        price: {
          current: 199,
          old: null,
          discount: null,
          currency: "UAH",
        },
      },
    ],
    properties: { material: ["rubber"] },
  },

  {
    id: 6,
    category: "aquarium",
    subcategory: "care",
    title: {
      uk: "Корм для рибок",
      ru: "Корм для рыбок",
    },
    description: {
      uk: "Універсальний корм у пластівцях для всіх видів рибок",
      ru: "Универсальный корм в хлопьях для всех видов рыбок",
    },
    code: "FL-005",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "6-100",
        label: "100 г",
        price: {
          current: 149,
          old: 199,
          discount: 25,
          currency: "UAH",
        },
      },
    ],
    properties: { type: ["flakes"] },
  },

  {
    id: 7,
    category: "cats",
    subcategory: "treats",
    title: {
      uk: "Ласощі для котів з куркою",
      ru: "Лакомство для кошек с курицей",
    },
    description: {
      uk: "Смачні ласощі з натуральної курки",
      ru: "Вкусные лакомства из натуральной курицы",
    },
    code: "CT-007",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "7-0.5",
        label: "500 г",
        price: {
          current: 299,
          old: 349,
          discount: 14,
          currency: "UAH",
        },
      },
    ],
    properties: {
      type: ["wet"],
      flavor: ["chicken"],
    },
  },

  {
    id: 8,
    category: "dogs",
    subcategory: "wet_food",
    title: {
      uk: "Вологий корм для собак з яловичиною",
      ru: "Влажный корм для собак с говядиной",
    },
    description: {
      uk: "Консерви з яловичиною та овочами",
      ru: "Консервы с говядиной и овощами",
    },
    code: "FD-008",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "8-0.3",
        label: "300 г",
        price: {
          current: 159,
          old: 199,
          discount: 20,
          currency: "UAH",
        },
      },
    ],
    properties: {
      type: ["wet"],
      flavor: ["beef"],
    },
  },

  {
    id: 9,
    category: "cats",
    subcategory: "toilets",
    title: {
      uk: "Котячий будиночок-лежак",
      ru: "Кошачий домик-лежак",
    },
    description: {
      uk: "М'який будиночок-лежак для котів",
      ru: "Мягкий домик-лежак для кошек",
    },
    code: "CT-009",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "9-1",
        label: "1 шт",
        price: {
          current: 649,
          old: 749,
          discount: 13,
          currency: "UAH",
        },
      },
    ],
    properties: { material: ["textile"] },
  },

  {
    id: 10,
    category: "aquarium",
    subcategory: "plants",
    title: {
      uk: "Штучні рослини",
      ru: "Искусственные растения",
    },
    description: {
      uk: "Декоративні штучні рослини для акваріума",
      ru: "Декоративные искусственные растения для аквариума",
    },
    code: "AQ-010",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "10-1",
        label: "1 шт",
        price: {
          current: 279,
          old: 329,
          discount: 15,
          currency: "UAH",
        },
      },
    ],
    properties: { type: ["decor"] },
  },

  {
    id: 11,
    category: "dogs",
    subcategory: "dry_food",
    title: {
      uk: "Корм для цуценят",
      ru: "Корм для щенков",
    },
    description: {
      uk: "Спеціальний корм для цуценят до 12 місяців",
      ru: "Специальный корм для щенков до 12 месяцев",
    },
    code: "FD-011",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "11-4",
        label: "4 кг",
        price: {
          current: 899,
          old: 1099,
          discount: 18,
          currency: "UAH",
        },
      },
    ],
    properties: { age: ["puppy"] },
  },

  {
    id: 12,
    category: "cats",
    subcategory: "toys",
    title: {
      uk: "Іграшка-мишка для котів",
      ru: "Игрушка-мышка для кошек",
    },
    description: {
      uk: "М'яка іграшка-мишка з котячою м'ятою",
      ru: "Мягкая игрушка-мышка с кошачьей мятой",
    },
    code: "CT-012",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "12-1",
        label: "1 шт",
        price: {
          current: 129,
          old: null,
          discount: null,
          currency: "UAH",
        },
      },
    ],
    properties: { material: ["textile"] },
  },

  {
    id: 13,
    category: "pond",
    subcategory: "care",
    title: {
      uk: "Засіб для очищення води",
      ru: "Средство для очистки воды",
    },
    description: {
      uk: "Ефективний засіб для очищення та освітлення води",
      ru: "Эффективное средство для очистки и осветления воды",
    },
    code: "PD-013",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "13-1",
        label: "1 л",
        price: {
          current: 249,
          old: 299,
          discount: 16,
          currency: "UAH",
        },
      },
    ],
    properties: { use: ["water"] },
  },

  {
    id: 14,
    category: "aquarium",
    subcategory: "decor",
    title: {
      uk: "Акваріумний гравій",
      ru: "Аквариумный гравий",
    },
    description: {
      uk: "Декоративний гравій синього кольору",
      ru: "Декоративный гравий синего цвета",
    },
    code: "AQ-014",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "14-3",
        label: "3 кг",
        price: {
          current: 299,
          old: 349,
          discount: 14,
          currency: "UAH",
        },
      },
    ],
    properties: { color: ["blue"] },
  },

  {
    id: 15,
    category: "dogs",
    subcategory: "toilets",
    title: {
      uk: "Лежак для собак",
      ru: "Лежак для собак",
    },
    description: {
      uk: "Комфортний лежак з м'якої тканини",
      ru: "Комфортный лежак из мягкой ткани",
    },
    code: "FD-015",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "15-1",
        label: "L",
        price: {
          current: 899,
          old: 999,
          discount: 10,
          currency: "UAH",
        },
      },
    ],
    properties: { material: ["fabric"] },
  },

  {
    id: 16,
    category: "cats",
    subcategory: "fillers",
    title: {
      uk: "Наповнювач для котячого туалету",
      ru: "Наполнитель для кошачьего туалета",
    },
    description: {
      uk: "Глиняний наповнювач з високою вбирною здатністю",
      ru: "Глиняный наполнитель с высокой впитывающей способностью",
    },
    code: "CT-016",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "16-5",
        label: "5 л",
        price: {
          current: 259,
          old: 299,
          discount: 13,
          currency: "UAH",
        },
      },
    ],
    properties: { type: ["clay"] },
  },

  {
    id: 17,
    category: "pond",
    subcategory: "pumps",
    title: {
      uk: "Насос для ставка",
      ru: "Насос для пруда",
    },
    description: {
      uk: "Надійний насос для циркуляції води",
      ru: "Надежный насос для циркуляции воды",
    },
    code: "PD-017",
    image: "/img/products/product-1.jpg",
    isAvailable: false,
    variants: [
      {
        id: "17-1",
        label: "1 шт",
        price: {
          current: 1499,
          old: 1699,
          discount: 12,
          currency: "UAH",
        },
      },
    ],
    properties: { material: ["metal"] },
  },

  {
    id: 18,
    category: "dogs",
    subcategory: "treats",
    title: {
      uk: "Вітаміни для собак",
      ru: "Витамины для собак",
    },
    description: {
      uk: "Комплекс вітамінів для здоров'я собак",
      ru: "Комплекс витаминов для здоровья собак",
    },
    code: "FD-018",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "18-60",
        label: "60 таб",
        price: {
          current: 249,
          old: 299,
          discount: 17,
          currency: "UAH",
        },
      },
    ],
    properties: { type: ["supplement"] },
  },

  {
    id: 19,
    category: "cats",
    subcategory: "care",
    title: {
      uk: "Спрей від запаху для котів",
      ru: "Спрей от запаха для кошек",
    },
    description: {
      uk: "Спрей для нейтралізації неприємних запахів",
      ru: "Спрей для нейтрализации неприятных запахов",
    },
    code: "CT-019",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "19-1",
        label: "250 мл",
        price: {
          current: 179,
          old: 219,
          discount: 18,
          currency: "UAH",
        },
      },
    ],
    properties: { scent: ["lavender"] },
  },

  {
    id: 20,
    category: "aquarium",
    subcategory: "care",
    title: {
      uk: "Термометр для акваріума",
      ru: "Термометр для аквариума",
    },
    description: {
      uk: "Точний термометр для контролю температури",
      ru: "Точный термометр для контроля температуры",
    },
    code: "AQ-020",
    image: "/img/products/product-1.jpg",
    isAvailable: true,
    variants: [
      {
        id: "20-1",
        label: "1 шт",
        price: {
          current: 179,
          old: 209,
          discount: 14,
          currency: "UAH",
        },
      },
    ],
    properties: { type: ["temperature"] },
  },
];
