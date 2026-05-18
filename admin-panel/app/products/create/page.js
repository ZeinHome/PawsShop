'use client';

import Link from 'next/link';
import ProductForm from '@/components/ProductForm';
import { createProduct } from '@/lib/api';

export default function CreateProductPage() {
  const handleSubmit = async (formData) => {
    await createProduct(formData);
  };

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
          <h1 className="text-3xl font-bold text-gray-900">Создать товар</h1>
          <p className="text-gray-600 mt-1">Добавьте новый товар в каталог</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8">
          <ProductForm onSubmit={handleSubmit} />
        </div>
      </div>
    </div>
  );
}
