'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAdminSession, loginAdmin } from '@/lib/api';
import { useAdminAuth } from '@/components/AuthProvider';

export default function LoginPage() {
  const router = useRouter();
  const { beginSessionCheck, markLoggedOut, markSessionUnverified } = useAdminAuth();
  const [formData, setFormData] = useState({
    login: '',
    password: '',
  });
  const [loginError, setLoginError] = useState('');
  const [sessionError, setSessionError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLoginError('');
    setSessionError('');

    try {
      await loginAdmin(formData);
    } catch (requestError) {
      setLoginError(
        requestError.response?.data?.message
          || 'Не удалось войти. Проверьте логин и пароль и попробуйте снова.',
      );
      setLoading(false);
      return;
    }

    beginSessionCheck();

    try {
      await getAdminSession();
      router.replace('/');
    } catch (requestError) {
      if (requestError.response?.status === 401 || requestError.response?.status === 403) {
        markLoggedOut();
        setSessionError('Вход выполнен, но сервер не подтвердил административную сессию. Повторите вход.');
      } else {
        markSessionUnverified();
        setSessionError('Вход выполнен, но сейчас не удалось подтвердить административную сессию. Проверьте соединение и обновите страницу.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Админ-панель PawsShoop
            </h1>
            <p className="text-gray-600">Войдите для продолжения</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {loginError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {loginError}
              </div>
            )}

            {sessionError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {sessionError}
              </div>
            )}

            <div>
              <label htmlFor="login" className="block text-sm font-medium text-gray-700 mb-2">
                Логин
              </label>
              <input
                type="text"
                id="login"
                name="login"
                value={formData.login}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                autoComplete="username"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Пароль
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Вход...' : 'Войти'}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
