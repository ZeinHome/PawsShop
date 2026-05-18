'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import ProductForm from '@/components/ProductForm';
import { getProduct, updateProduct } from '@/lib/api';

export default function EditProductPage() {
  const params = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProduct();
  }, [params.id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const data = await getProduct(params.id);
      setProduct(data);
      setError('');
    } catch (err) {
      setError('Не удалось загрузить товар');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    await updateProduct(params.id, formData);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Загрузка товара...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
          <Link
            href="/products"
            className="inline-block mt-4 text-blue-600 hover:text-blue-800"
          >
            ← Назад к списку товаров
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Link
            href="/products"
            className="text-blue-600 hover:text-blue-800 flex items-center gap-2 mb-4"
          >
            ← Назад к списку товаров
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Редактировать товар</h1>
          <p className="text-gray-600 mt-1">Изменение информации о товаре</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8">
          <ProductForm product={product} onSubmit={handleSubmit} />
        </div>
      </div>
    </div>
  );
}
