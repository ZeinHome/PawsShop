// Конфигурация характеристик для разных подкатегорий товаров

export const characteristicsConfig = {
  // Корма (сухие, влажные, лакомства)
  dry_food: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Royal Canin' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'royal-canin' },
    { key: 'composition', label: 'Состав', type: 'textarea', placeholder: 'Свіже м\'ясо качки без кісток (30%)...' },
    { key: 'vitamins', label: 'Витамины и добавки', type: 'textarea', placeholder: 'Вітамін A — 18000 МО...' },
    { key: 'feedingRecommendations', label: 'Рекомендации по кормлению', type: 'textarea', placeholder: 'Добова норма залежить від активності...' },
    { key: 'mainFlavor', label: 'Основной вкус', type: 'text', placeholder: 'Утка' },
    { key: 'mainIngredients', label: 'Основные ингредиенты', type: 'text', placeholder: 'Утка, гарбуз' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Farmina' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Сербія' },
    { key: 'animal', label: 'Животное', type: 'select', options: ['', 'Собаки', 'Коти/кішки'] },
    { key: 'breedSize', label: 'Размер породы', type: 'text', placeholder: 'Без обмежень' },
    { key: 'ageCategory', label: 'Возраст животного', type: 'text', placeholder: 'Без обмежень' },
    { key: 'feedType', label: 'Вид корма', type: 'text', placeholder: 'Гіпоалергенний' },
    { key: 'feedClass', label: 'Класс корма', type: 'text', placeholder: 'Холістик' },
    { key: 'packaging', label: 'Форма выпуска', type: 'text', placeholder: 'Вакуумна упаковка' },
    { key: 'shelfLife', label: 'Срок годности (месяцев)', type: 'text', placeholder: '18' },
  ],

  wet_food: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Royal Canin' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'royal-canin' },
    { key: 'mainFlavor', label: 'Основной вкус', type: 'text', placeholder: 'Курица' },
    { key: 'mainIngredients', label: 'Основные ингредиенты', type: 'text', placeholder: 'Курица, рис' },
    { key: 'composition', label: 'Состав', type: 'textarea', placeholder: 'М\'ясо курки (40%)...' },
    { key: 'vitamins', label: 'Витамины и добавки', type: 'textarea', placeholder: 'Вітамін A — 18000 МО...' },
    { key: 'feedingRecommendations', label: 'Рекомендации по кормлению', type: 'textarea', placeholder: 'Добова норма...' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Farmina' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Італія' },
    { key: 'animal', label: 'Животное', type: 'select', options: ['', 'Собаки', 'Коти/кішки'] },
    { key: 'breedSize', label: 'Размер породы', type: 'text', placeholder: 'Без обмежень' },
    { key: 'ageCategory', label: 'Возраст животного', type: 'text', placeholder: 'Без обмежень' },
    { key: 'feedType', label: 'Вид корма', type: 'text', placeholder: 'Паштет' },
    { key: 'feedClass', label: 'Класс корма', type: 'text', placeholder: 'Преміум' },
    { key: 'packaging', label: 'Форма выпуска', type: 'text', placeholder: 'Консерва' },
    { key: 'shelfLife', label: 'Срок годности (месяцев)', type: 'text', placeholder: '24' },
  ],

  treats: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Trixie' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'trixie' },
    { key: 'mainFlavor', label: 'Основной вкус', type: 'text', placeholder: 'Яловичина' },
    { key: 'mainIngredients', label: 'Основные ингредиенты', type: 'text', placeholder: 'Яловичина, рис' },
    { key: 'composition', label: 'Состав', type: 'textarea', placeholder: 'М\'ясо яловичини (60%)...' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Trixie' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Німеччина' },
    { key: 'animal', label: 'Животное', type: 'select', options: ['', 'Собаки', 'Коти/кішки'] },
    { key: 'ageCategory', label: 'Возраст животного', type: 'text', placeholder: 'Без обмежень' },
    { key: 'treatType', label: 'Тип лакомства', type: 'text', placeholder: 'Жувальні палички' },
    { key: 'packaging', label: 'Форма выпуска', type: 'text', placeholder: 'Пакет' },
    { key: 'shelfLife', label: 'Срок годности (месяцев)', type: 'text', placeholder: '12' },
  ],

  // Наполнители
  fillers: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Catsan' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'catsan' },
    { key: 'fillerType', label: 'Тип наполнителя', type: 'text', placeholder: 'Комкующийся' },
    { key: 'material', label: 'Материал', type: 'text', placeholder: 'Бентонітова глина' },
    { key: 'absorption', label: 'Впитываемость', type: 'text', placeholder: 'Висока' },
    { key: 'odorControl', label: 'Контроль запаха', type: 'text', placeholder: 'Так' },
    { key: 'dustFree', label: 'Без пыли', type: 'text', placeholder: 'Так' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Catsan' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Німеччина' },
    { key: 'animal', label: 'Животное', type: 'select', options: ['', 'Собаки', 'Коти/кішки'] },
    { key: 'packaging', label: 'Форма выпуска', type: 'text', placeholder: 'Мішок' },
    { key: 'shelfLife', label: 'Срок годности (месяцев)', type: 'text', placeholder: '36' },
  ],

  // Туалеты
  toilets: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Trixie' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'trixie' },
    { key: 'toiletType', label: 'Тип туалета', type: 'text', placeholder: 'Закритий' },
    { key: 'size', label: 'Размер (см)', type: 'text', placeholder: '50x40x40' },
    { key: 'material', label: 'Материал', type: 'text', placeholder: 'Пластик' },
    { key: 'color', label: 'Цвет', type: 'text', placeholder: 'Сірий' },
    { key: 'features', label: 'Особенности', type: 'textarea', placeholder: 'Фільтр вугільний, дверцята...' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Trixie' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Німеччина' },
    { key: 'animal', label: 'Животное', type: 'select', options: ['', 'Собаки', 'Коти/кішки'] },
    { key: 'breedSize', label: 'Размер породы', type: 'text', placeholder: 'Середні' },
  ],

  // Игрушки
  toys: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Kong' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'kong' },
    { key: 'toyType', label: 'Тип игрушки', type: 'text', placeholder: 'М\'яч' },
    { key: 'material', label: 'Материал', type: 'text', placeholder: 'Гума' },
    { key: 'size', label: 'Размер (см)', type: 'text', placeholder: '10' },
    { key: 'color', label: 'Цвет', type: 'text', placeholder: 'Червоний' },
    { key: 'features', label: 'Особенности', type: 'textarea', placeholder: 'Міцна, для активних ігор...' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Kong' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'США' },
    { key: 'animal', label: 'Животное', type: 'select', options: ['', 'Собаки', 'Коти/кішки'] },
    { key: 'ageCategory', label: 'Возраст животного', type: 'text', placeholder: 'Без обмежень' },
  ],

  // Амуниция
  ammunition: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Trixie' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'trixie' },
    { key: 'ammunitionType', label: 'Тип амуниции', type: 'text', placeholder: 'Нашийник' },
    { key: 'material', label: 'Материал', type: 'text', placeholder: 'Нейлон' },
    { key: 'size', label: 'Размер', type: 'text', placeholder: 'M (30-45 см)' },
    { key: 'color', label: 'Цвет', type: 'text', placeholder: 'Чорний' },
    { key: 'features', label: 'Особенности', type: 'textarea', placeholder: 'Регульований, світловідбивачі...' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Trixie' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Німеччина' },
    { key: 'animal', label: 'Животное', type: 'select', options: ['', 'Собаки', 'Коти/кішки'] },
    { key: 'breedSize', label: 'Размер породы', type: 'text', placeholder: 'Середні' },
  ],

  // Переноски
  carriers: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Trixie' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'trixie' },
    { key: 'carrierType', label: 'Тип переноски', type: 'text', placeholder: 'Сумка' },
    { key: 'material', label: 'Материал', type: 'text', placeholder: 'Тканина' },
    { key: 'size', label: 'Размер (см)', type: 'text', placeholder: '45x30x30' },
    { key: 'color', label: 'Цвет', type: 'text', placeholder: 'Сірий' },
    { key: 'maxWeight', label: 'Макс. вес животного (кг)', type: 'text', placeholder: '8' },
    { key: 'features', label: 'Особенности', type: 'textarea', placeholder: 'Вентиляція, кишені...' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Trixie' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Німеччина' },
    { key: 'animal', label: 'Животное', type: 'select', options: ['', 'Собаки', 'Коти/кішки'] },
  ],

  // Для аквариумов и прудов - базовые характеристики
  filters: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Tetra' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'tetra' },
    { key: 'filterType', label: 'Тип фильтра', type: 'text', placeholder: 'Внутрішній' },
    { key: 'power', label: 'Мощность (Вт)', type: 'text', placeholder: '10' },
    { key: 'capacity', label: 'Объем аквариума (л)', type: 'text', placeholder: '50-100' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Tetra' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Німеччина' },
  ],

  compressors: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Tetra' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'tetra' },
    { key: 'power', label: 'Мощность (Вт)', type: 'text', placeholder: '5' },
    { key: 'airFlow', label: 'Производительность (л/ч)', type: 'text', placeholder: '100' },
    { key: 'capacity', label: 'Объем аквариума (л)', type: 'text', placeholder: '50-150' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Tetra' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Німеччина' },
  ],

  heaters: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Aquael' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'aquael' },
    { key: 'power', label: 'Мощность (Вт)', type: 'text', placeholder: '100' },
    { key: 'capacity', label: 'Объем аквариума (л)', type: 'text', placeholder: '50-100' },
    { key: 'tempRange', label: 'Диапазон температур (°C)', type: 'text', placeholder: '20-32' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Aquael' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Польща' },
  ],

  lighting: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Aquael' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'aquael' },
    { key: 'lightType', label: 'Тип освещения', type: 'text', placeholder: 'LED' },
    { key: 'power', label: 'Мощность (Вт)', type: 'text', placeholder: '15' },
    { key: 'length', label: 'Длина (см)', type: 'text', placeholder: '60' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Aquael' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Польща' },
  ],

  care: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Tetra' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'tetra' },
    { key: 'productType', label: 'Тип продукта', type: 'text', placeholder: 'Кондиціонер води' },
    { key: 'volume', label: 'Объем (мл)', type: 'text', placeholder: '250' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Tetra' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Німеччина' },
  ],

  decor: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Trixie' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'trixie' },
    { key: 'decorType', label: 'Тип декора', type: 'text', placeholder: 'Грот' },
    { key: 'material', label: 'Материал', type: 'text', placeholder: 'Кераміка' },
    { key: 'size', label: 'Размер (см)', type: 'text', placeholder: '15x10x10' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Trixie' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Німеччина' },
  ],

  plants: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Tetra' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'tetra' },
    { key: 'plantType', label: 'Тип растения', type: 'text', placeholder: 'Штучна' },
    { key: 'height', label: 'Высота (см)', type: 'text', placeholder: '20' },
    { key: 'color', label: 'Цвет', type: 'text', placeholder: 'Зелений' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Tetra' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Німеччина' },
  ],

  pumps: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Aquael' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'aquael' },
    { key: 'power', label: 'Мощность (Вт)', type: 'text', placeholder: '50' },
    { key: 'flow', label: 'Производительность (л/ч)', type: 'text', placeholder: '2000' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Aquael' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Польща' },
  ],

  fountain: [
    { key: 'brand', label: 'Бренд', type: 'text', placeholder: 'Aquael' },
    { key: 'brandSlug', label: 'Slug бренда', type: 'text', placeholder: 'aquael' },
    { key: 'fountainType', label: 'Тип фонтана', type: 'text', placeholder: 'Каскадний' },
    { key: 'power', label: 'Мощность (Вт)', type: 'text', placeholder: '30' },
    { key: 'height', label: 'Высота струи (см)', type: 'text', placeholder: '100' },
    { key: 'manufacturer', label: 'Производитель', type: 'text', placeholder: 'Aquael' },
    { key: 'country', label: 'Страна производства', type: 'text', placeholder: 'Польща' },
  ],
};

// Функция для получения характеристик по подкатегории
export function getCharacteristicsBySubcategory(subcategory) {
  return characteristicsConfig[subcategory] || [];
}
