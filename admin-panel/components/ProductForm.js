'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getCategories } from '../lib/api';

export default function ProductForm({ product, onSubmit }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    titleUk: product?.title?.uk || '',
    titleRu: product?.title?.ru || '',
    descriptionUk: product?.description?.uk || '',
    descriptionRu: product?.description?.ru || '',
    slug: product?.slug || '',
    code: product?.code || '',
    category: product?.category || '',
    subcategory: product?.subcategory || '',
    brandName: product?.brand?.name?.uk || '',
    brandSlug: product?.brand?.slug || '',
    image: product?.images?.[0] || '',
  });

  const [variants, setVariants] = useState(
    product?.variants?.length > 0
      ? product.variants
      : [{
          label: '',
          sku: '',
          price: { current: '', old: '', currency: 'UAH' },
          stock: 999,
        }]
  );

  const [characteristics, setCharacteristics] = useState({
    mainFlavor: product?.characteristics?.mainFlavor || '',
    mainIngredients: product?.characteristics?.mainIngredients || '',
    composition: product?.characteristics?.composition || '',
    vitamins: product?.characteristics?.vitamins || '',
    feedingRecommendations: product?.characteristics?.feedingRecommendations || '',
    manufacturer: product?.characteristics?.manufacturer || '',
    country: product?.characteristics?.country || '',
    animal: product?.characteristics?.animal || '',
    breedSize: product?.characteristics?.breedSize || '',
    ageCategory: product?.characteristics?.ageCategory || '',
    feedType: product?.characteristics?.feedType || '',
    feedClass: product?.characteristics?.feedClass || '',
    packaging: product?.characteristics?.packaging || '',
    weight: product?.characteristics?.weight || '',
    shelfLife: product?.characteristics?.shelfLife || '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [images, setImages] = useState(product?.images || []);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getCategories();
        setCategories(data);

        if (formData.category) {
          const cat = data.find(c => c.slug === formData.category);
          setSelectedCategory(cat);
        }
      } catch (error) {
        console.error('Error loading categories:', error);
      }
    }
    loadCategories();
  }, []);

  const translateText = async (text, fromLang = 'uk', toLang = 'ru') => {
    if (!text.trim()) return '';

    try {
      const response = await fetch(
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${fromLang}&tl=${toLang}&dt=t&q=${encodeURIComponent(text)}`
      );
      const data = await response.json();
      return data[0][0][0];
    } catch (error) {
      console.error('Translation error:', error);
      return '';
    }
  };

  const generateSlug = (text) => {
    const translitMap = {
      'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'ґ': 'g', 'д': 'd', 'е': 'e', 'є': 'ye',
      'ж': 'zh', 'з': 'z', 'и': 'y', 'і': 'i', 'ї': 'yi', 'й': 'y', 'к': 'k', 'л': 'l',
      'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
      'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch', 'ь': '', 'ю': 'yu',
      'я': 'ya', 'ы': 'y', 'э': 'e', 'ъ': ''
    };

    return text
      .toLowerCase()
      .split('')
      .map(char => translitMap[char] || char)
      .join('')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const compressImage = (file, maxWidth = 400, quality = 0.4) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              const compressedReader = new FileReader();
              compressedReader.onloadend = () => {
                resolve(compressedReader.result);
              };
              compressedReader.readAsDataURL(blob);
            },
            'image/jpeg',
            quality
          );
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);

    // Ограничение: максимум 3 изображения
    const remainingSlots = 3 - images.length;
    const filesToProcess = files.slice(0, remainingSlots);

    if (files.length > remainingSlots) {
      alert(`Можно загрузить максимум 3 изображения. Будут загружены первые ${remainingSlots}.`);
    }

    for (const file of filesToProcess) {
      const compressed = await compressImage(file);
      setImages(prev => [...prev, compressed]);
    }
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleChange = async (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Обработка изменения категории
    if (name === 'category') {
      const cat = categories.find(c => c.slug === value);
      setSelectedCategory(cat);
      setFormData(prev => ({
        ...prev,
        subcategory: '' // Сбрасываем подкатегорию при смене категории
      }));
    }

    // Автоматический перевод с украинского на русский и генерация slug
    if (name === 'titleUk' && value.trim()) {
      const translated = await translateText(value, 'uk', 'ru');
      const slug = generateSlug(value);
      if (translated) {
        setFormData(prev => ({
          ...prev,
          titleRu: translated,
          slug: slug
        }));
      }
    }

    if (name === 'descriptionUk' && value.trim()) {
      const translated = await translateText(value, 'uk', 'ru');
      if (translated) {
        setFormData(prev => ({
          ...prev,
          descriptionRu: translated
        }));
      }
    }
  };

  const generateSKU = (label) => {
    if (!label.trim() || !formData.slug) return '';

    const labelSlug = generateSlug(label);
    const timestamp = Date.now().toString().slice(-4);
    return `${formData.slug}-${labelSlug}-${timestamp}`;
  };

  const handleVariantChange = (index, field, value) => {
    const newVariants = [...variants];
    if (field === 'current' || field === 'old') {
      newVariants[index].price[field] = value;
    } else {
      newVariants[index][field] = value;

      // Автоматическая генерация SKU при изменении label
      if (field === 'label' && value.trim()) {
        newVariants[index].sku = generateSKU(value);
      }
    }
    setVariants(newVariants);
  };

  const addVariant = () => {
    setVariants([
      ...variants,
      {
        label: '',
        sku: '',
        price: { current: '', old: '', currency: 'UAH' },
        stock: 999, // По умолчанию "В наличии"
      }
    ]);
  };

  const removeVariant = (index) => {
    if (variants.length > 1) {
      setVariants(variants.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Генерируем SKU для вариантов, у которых его нет
      const variantsWithSKU = variants.map(v => ({
        ...v,
        sku: v.sku || generateSKU(v.label)
      }));

      const productData = {
        title: {
          uk: formData.titleUk,
          ru: formData.titleRu,
        },
        description: {
          uk: formData.descriptionUk,
          ru: formData.descriptionRu,
        },
        slug: formData.slug,
        code: formData.code,
        category: formData.category,
        subcategory: formData.subcategory,
        brand: {
          name: {
            uk: formData.brandName,
            ru: formData.brandName,
          },
          slug: formData.brandSlug,
        },
        images: images,
        characteristics: characteristics,
        variants: variantsWithSKU.map(v => ({
          label: v.label,
          sku: v.sku,
          price: {
            current: Number(v.price.current),
            old: v.price.old ? Number(v.price.old) : null,
            currency: 'UAH',
          },
          stock: Number(v.stock),
        })),
      };

      await onSubmit(productData);
      router.push('/products');
    } catch (err) {
      setError(err.message || 'Произошла ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-5xl mx-auto space-y-6 pb-8">
      {error && (
        <div className="bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 text-red-700 px-6 py-4 rounded-xl shadow-sm">
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span className="font-medium">{error}</span>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
        <div className="flex items-center mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mr-3">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Основная информация</h2>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label htmlFor="titleUk" className="block text-sm font-semibold text-gray-700 mb-2">
              Название (Українська) *
            </label>
            <input
              type="text"
              id="titleUk"
              name="titleUk"
              value={formData.titleUk}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 placeholder-gray-500"
              placeholder="Введите название"
            />
          </div>

          <div>
            <label htmlFor="titleRu" className="block text-sm font-semibold text-gray-700 mb-2">
              Название (Русский) *
            </label>
            <div className="relative">
              <input
                type="text"
                id="titleRu"
                name="titleRu"
                value={formData.titleRu}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 placeholder-gray-500"
                placeholder="Автоматически переведено"
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded font-medium">Авто</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mt-6">
          <div>
            <label htmlFor="descriptionUk" className="block text-sm font-semibold text-gray-700 mb-2">
              Описание (Українська)
            </label>
            <textarea
              id="descriptionUk"
              name="descriptionUk"
              value={formData.descriptionUk}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 placeholder-gray-500 resize-none"
              placeholder="Опишите товар"
            />
          </div>

          <div>
            <label htmlFor="descriptionRu" className="block text-sm font-semibold text-gray-700 mb-2">
              Описание (Русский)
            </label>
            <textarea
              id="descriptionRu"
              name="descriptionRu"
              value={formData.descriptionRu}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 placeholder-gray-500 resize-none"
              placeholder="Автоматически переведено"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mt-6">
          <div>
            <label htmlFor="slug" className="block text-sm font-semibold text-gray-700 mb-2">
              Slug (URL) *
            </label>
            <div className="relative">
              <input
                type="text"
                id="slug"
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                required
                placeholder="premium-dog-food"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 placeholder-gray-500"
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded font-medium">Авто</span>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="code" className="block text-sm font-semibold text-gray-700 mb-2">
              Код товара
            </label>
            <input
              type="text"
              id="code"
              name="code"
              value={formData.code}
              onChange={handleChange}
              placeholder="DF-001"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 placeholder-gray-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mt-6">
          <div>
            <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-2">
              Категория *
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white"
            >
              <option value="">Выберите категорию</option>
              {categories.map(cat => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name.ru}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="subcategory" className="block text-sm font-semibold text-gray-700 mb-2">
              Подкатегория
            </label>
            <select
              id="subcategory"
              name="subcategory"
              value={formData.subcategory}
              onChange={handleChange}
              disabled={!selectedCategory}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 bg-white disabled:bg-gray-100 disabled:text-gray-700 disabled:border-gray-300"
            >
              <option value="">Выберите подкатегорию</option>
              {selectedCategory?.subcategories?.map(sub => (
                <option key={sub.slug} value={sub.slug}>
                  {sub.name.ru}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mt-6">
          <div>
            <label htmlFor="brandName" className="block text-sm font-semibold text-gray-700 mb-2">
              Бренд
            </label>
            <input
              type="text"
              id="brandName"
              name="brandName"
              value={formData.brandName}
              onChange={handleChange}
              placeholder="Royal Canin"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label htmlFor="brandSlug" className="block text-sm font-semibold text-gray-700 mb-2">
              Slug бренда
            </label>
            <input
              type="text"
              id="brandSlug"
              name="brandSlug"
              value={formData.brandSlug}
              onChange={handleChange}
              placeholder="royal-canin"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 placeholder-gray-500"
            />
          </div>
        </div>

        <div className="mt-6">
          <label htmlFor="images" className="block text-sm font-semibold text-gray-700 mb-3">
            Изображения товара
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-blue-400 transition-colors bg-gray-50">
            <input
              type="file"
              id="images"
              name="images"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />
            <label htmlFor="images" className="cursor-pointer flex flex-col items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="text-sm font-medium text-gray-700">Нажмите для загрузки</span>
              <span className="text-xs text-gray-500 mt-1">Максимум 3 изображения</span>
            </label>
          </div>
          {images.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-4">
              {images.map((img, index) => (
                <div key={index} className="relative group">
                  <img
                    src={img}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-40 object-cover rounded-xl border-2 border-gray-200 shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 transition-all shadow-lg opacity-0 group-hover:opacity-100"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  <div className="absolute bottom-2 left-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
                    {index + 1} из {images.length}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
        <div className="flex items-center mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mr-3">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Характеристики товара</h2>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Основной вкус
            </label>
            <input
              type="text"
              value={characteristics.mainFlavor}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, mainFlavor: e.target.value }))}
              placeholder="Утка"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Основные ингредиенты
            </label>
            <input
              type="text"
              value={characteristics.mainIngredients}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, mainIngredients: e.target.value }))}
              placeholder="Утка, гарбуз"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 placeholder-gray-500"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Состав
            </label>
            <textarea
              value={characteristics.composition}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, composition: e.target.value }))}
              rows={4}
              placeholder="Свіже м'ясо качки без кісток (30%), дегідратований білок качки (28%)..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 placeholder-gray-500 resize-none"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Витамины и добавки
            </label>
            <textarea
              value={characteristics.vitamins}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, vitamins: e.target.value }))}
              rows={4}
              placeholder="Вітамін A — 18000 МО, Вітамін D3 — 1200 МО..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 placeholder-gray-500 resize-none"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Рекомендации по кормлению
            </label>
            <textarea
              value={characteristics.feedingRecommendations}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, feedingRecommendations: e.target.value }))}
              rows={4}
              placeholder="Добова норма залежить від активності кота..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 placeholder-gray-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Производитель
            </label>
            <input
              type="text"
              value={characteristics.manufacturer}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, manufacturer: e.target.value }))}
              placeholder="Farmina"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Страна производства
            </label>
            <input
              type="text"
              value={characteristics.country}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, country: e.target.value }))}
              placeholder="Сербія"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Животное
            </label>
            <select
              value={characteristics.animal}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, animal: e.target.value }))}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 bg-white"
            >
              <option value="">Выберите животное</option>
              <option value="Собаки">Собаки</option>
              <option value="Коти/кішки">Коти/кішки</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Размер породы
            </label>
            <input
              type="text"
              value={characteristics.breedSize}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, breedSize: e.target.value }))}
              placeholder="Без обмежень"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Возраст животного
            </label>
            <input
              type="text"
              value={characteristics.ageCategory}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, ageCategory: e.target.value }))}
              placeholder="Без обмежень"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Вид корма
            </label>
            <input
              type="text"
              value={characteristics.feedType}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, feedType: e.target.value }))}
              placeholder="Гіпоалергенний"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Класс корма
            </label>
            <input
              type="text"
              value={characteristics.feedClass}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, feedClass: e.target.value }))}
              placeholder="Холістик"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Форма выпуска
            </label>
            <input
              type="text"
              value={characteristics.packaging}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, packaging: e.target.value }))}
              placeholder="Вакуумна упаковка"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Вес (кг)
            </label>
            <input
              type="text"
              value={characteristics.weight}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, weight: e.target.value }))}
              placeholder="1.5"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Срок годности (месяцев)
            </label>
            <input
              type="text"
              value={characteristics.shelfLife}
              onChange={(e) => setCharacteristics(prev => ({ ...prev, shelfLife: e.target.value }))}
              placeholder="18"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-gray-900 placeholder-gray-500"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mr-3">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Варианты товара</h2>
          </div>
          <button
            type="button"
            onClick={addVariant}
            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Добавить вариант
          </button>
        </div>

        <div className="space-y-4">
          {variants.map((variant, index) => (
            <div key={index} className="border-2 border-gray-200 rounded-xl p-6 relative hover:border-gray-300 transition-colors bg-gray-50">
              {variants.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeVariant(index)}
                  className="absolute top-4 right-4 w-8 h-8 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors flex items-center justify-center"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}

              <div className="flex items-center mb-4">
                <span className="inline-flex items-center justify-center w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 text-white text-sm font-bold rounded-lg mr-2">
                  {index + 1}
                </span>
                <h3 className="text-lg font-semibold text-gray-900">
                  Вариант {index + 1}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Размер/Вес *
                  </label>
                  <input
                    type="text"
                    value={variant.label}
                    onChange={(e) => handleVariantChange(index, 'label', e.target.value)}
                    required
                    placeholder="5 кг"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 placeholder-gray-500 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    SKU (автоматически) *
                  </label>
                  <input
                    type="text"
                    value={variant.sku}
                    readOnly
                    placeholder="Генерируется автоматически"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-100 text-gray-700 cursor-not-allowed font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Цена *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={variant.price.current}
                      onChange={(e) => handleVariantChange(index, 'current', e.target.value)}
                      required
                      min="0"
                      step="0.01"
                      placeholder="799"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 placeholder-gray-500 bg-white"
                    />
                    <span className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 font-medium">₴</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Старая цена
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={variant.price.old || ''}
                      onChange={(e) => handleVariantChange(index, 'old', e.target.value)}
                      min="0"
                      step="0.01"
                      placeholder="999"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 placeholder-gray-500 bg-white"
                    />
                    <span className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 font-medium">₴</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Наличие *
                  </label>
                  <select
                    value={variant.stock}
                    onChange={(e) => handleVariantChange(index, 'stock', e.target.value)}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 bg-white"
                  >
                    <option value="999">✓ В наличии</option>
                    <option value="0">✗ Нет в наличии</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-4 sticky bottom-0 bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed transition-all font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Сохранение...
            </span>
          ) : (
            <span className="flex items-center justify-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Сохранить товар
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-8 py-4 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-all font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
        >
          <span className="flex items-center justify-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Отмена
          </span>
        </button>
      </div>
    </form>
  );
}
