'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CategoryForm({ category, onSubmit }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    slug: category?.slug || '',
    nameUk: category?.name?.uk || '',
    nameRu: category?.name?.ru || '',
  });

  const [subcategories, setSubcategories] = useState(
    category?.subcategories || []
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'nameUk' && !category) {
      setFormData(prev => ({ ...prev, slug: generateSlug(value) }));
    }
  };

  const addSubcategory = () => {
    setSubcategories([...subcategories, { slug: '', name: { uk: '', ru: '' } }]);
  };

  const removeSubcategory = (index) => {
    setSubcategories(subcategories.filter((_, i) => i !== index));
  };

  const updateSubcategory = (index, field, value) => {
    const updated = [...subcategories];
    if (field === 'slug') {
      updated[index].slug = value;
    } else if (field === 'nameUk') {
      updated[index].name.uk = value;
      // Автогенерация slug при вводе украинского названия
      if (!updated[index]._id) {
        updated[index].slug = generateSlug(value);
      }
    } else if (field === 'nameRu') {
      updated[index].name.ru = value;
    }
    setSubcategories(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const data = {
      slug: formData.slug,
      name: {
        uk: formData.nameUk,
        ru: formData.nameRu,
      },
      subcategories: subcategories.filter(sub => sub.name.uk && sub.name.ru && sub.slug),
    };

    setLoading(true);
    try {
      await onSubmit(data);
    } catch (err) {
      setError(err.message || 'Ошибка при сохранении');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Информация о категории</h2>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Название (Українська)
              </label>
              <input
                type="text"
                value={formData.nameUk}
                disabled
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-800 cursor-not-allowed font-medium"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Название (Русский)
              </label>
              <input
                type="text"
                value={formData.nameRu}
                disabled
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-800 cursor-not-allowed font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Slug
            </label>
            <input
              type="text"
              value={formData.slug}
              disabled
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-800 cursor-not-allowed font-medium"
            />
            <p className="mt-1 text-sm text-gray-500">
              Основная информация категории не может быть изменена
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Подкатегории</h2>
          <button
            type="button"
            onClick={addSubcategory}
            className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-700 font-medium rounded-lg hover:bg-blue-100 transition-colors"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Добавить подкатегорию
          </button>
        </div>

        {subcategories.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Нет подкатегорий</p>
        ) : (
          <div className="space-y-4">
            {subcategories.map((sub, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-medium text-gray-900">Подкатегория {index + 1}</h3>
                  <button
                    type="button"
                    onClick={() => removeSubcategory(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Название (UK)
                    </label>
                    <input
                      type="text"
                      value={sub.name.uk}
                      onChange={(e) => updateSubcategory(index, 'nameUk', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                      placeholder="Сухий корм"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Название (RU)
                    </label>
                    <input
                      type="text"
                      value={sub.name.ru}
                      onChange={(e) => updateSubcategory(index, 'nameRu', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                      placeholder="Сухой корм"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Slug
                    </label>
                    <input
                      type="text"
                      value={sub.slug}
                      onChange={(e) => updateSubcategory(index, 'slug', e.target.value)}
                      disabled={!!category && !!sub._id}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black disabled:bg-gray-100 disabled:text-gray-700 disabled:cursor-not-allowed disabled:font-medium"
                      placeholder="dry-food"
                    />
                    {category && sub._id && (
                      <p className="mt-1 text-xs text-gray-500">Slug существующей подкатегории нельзя изменить</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end space-x-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          Отмена
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50"
        >
          {loading ? 'Сохранение...' : 'Сохранить изменения'}
        </button>
      </div>
    </form>
  );
}
