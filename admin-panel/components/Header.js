'use client';

import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();

  // Не показываем header на странице логина
  if (pathname === '/login') {
    return null;
  }

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    router.push('/login');
  };

  const isActive = (path) => {
    return pathname.startsWith(path);
  };

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors">
              PawsShoop Admin
            </Link>

            <nav className="flex space-x-4">
              <Link
                href="/products"
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  isActive('/products')
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                Товары
              </Link>
              <Link
                href="/categories"
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  isActive('/categories')
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                Категории
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              Администратор
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
            >
              Выйти
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
