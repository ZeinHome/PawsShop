'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function CategoryList({ categories }) {
  const [expandedCategories, setExpandedCategories] = useState(new Set());

  const toggleExpand = (slug) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(slug)) {
      newExpanded.delete(slug);
    } else {
      newExpanded.add(slug);
    }
    setExpandedCategories(newExpanded);
  };

  if (!categories || categories.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-4">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Нет категорий</h3>
        <p className="text-gray-500 mb-6">Категории загружаются из базы данных</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {categories.map((category) => {
        const isExpanded = expandedCategories.has(category.slug);
        const subcategoriesCount = category.subcategories?.length || 0;

        return (
          <div key={category.slug} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 flex-1">
                  <button
                    onClick={() => toggleExpand(category.slug)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    disabled={subcategoriesCount === 0}
                  >
                    {subcategoriesCount > 0 ? (
                      <svg
                        className={`w-5 h-5 text-gray-600 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    ) : (
                      <div className="w-5 h-5"></div>
                    )}
                  </button>

                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {category.name?.uk || category.name?.ru || 'Без названия'}
                    </h3>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-sm text-gray-500">Slug: {category.slug}</span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {subcategoriesCount} {subcategoriesCount === 1 ? 'подкатегория' : 'подкатегорий'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Link
                    href={`/categories/${category.slug}`}
                    className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-700 font-medium rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Редактировать подкатегории
                  </Link>
                </div>
              </div>

              {isExpanded && subcategoriesCount > 0 && (
                <div className="mt-4 pl-11 space-y-2">
                  {category.subcategories.map((sub) => (
                    <div key={sub.slug} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <span className="font-medium text-gray-900">
                          {sub.name?.uk || sub.name?.ru || 'Без названия'}
                        </span>
                        <span className="ml-3 text-sm text-gray-500">({sub.slug})</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
