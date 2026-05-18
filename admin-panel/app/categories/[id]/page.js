'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getCategoryBySlug, updateCategory } from '../../../lib/api';
import CategoryForm from '../../../components/CategoryForm';

export default function EditCategoryPage() {
  const router = useRouter();
  const params = useParams();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCategory();
  }, [params.id]);

  const loadCategory = async () => {
    try {
      setLoading(true);
      const data = await getCategoryBySlug(params.id);
      setCategory(data);
      setError('');
    } catch (err) {
      setError('Ошибка загрузки категории');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data) => {
    try {
      await updateCategory(params.id, data);
      router.push('/categories');
    } catch (error) {
      throw new Error(error.message || 'Ошибка при обновлении категории');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Редактировать подкатегории</h1>
        <p className="mt-2 text-gray-300">Управление подкатегориями для категории</p>
      </div>

      <CategoryForm category={category} onSubmit={handleSubmit} />
    </div>
  );
}
