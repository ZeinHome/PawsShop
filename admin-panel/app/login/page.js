"use client";

import { Brand } from "@/components/Sidebar";
import { Button, Field, Notice } from "@/components/ui";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { getAdminSession, loginAdmin } from "@/lib/api";
import { useAdminAuth } from "@/components/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const { markLoggedOut, markSessionUnverified } = useAdminAuth();
  const [formData, setFormData] = useState({
    login: "",
    password: "",
  });
  const [loginError, setLoginError] = useState("");
  const [sessionError, setSessionError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLoginError("");
    setSessionError("");

    try {
      await loginAdmin(formData);
    } catch (requestError) {
      setLoginError(
        requestError.response?.data?.message ||
          "Не удалось войти. Проверьте логин и пароль и попробуйте снова.",
      );
      setLoading(false);
      return;
    }

    try {
      await getAdminSession();
      router.replace("/");
    } catch (requestError) {
      if (
        requestError.response?.status === 401 ||
        requestError.response?.status === 403
      ) {
        markLoggedOut();
        setSessionError(
          "Вход выполнен, но сервер не подтвердил административную сессию. Повторите вход.",
        );
      } else {
        markSessionUnverified();
        setSessionError(
          "Вход выполнен, но сейчас не удалось подтвердить административную сессию. Проверьте соединение и обновите страницу.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <form className="panel stack" onSubmit={handleSubmit}>
        <Brand />
        <h1>Вход в панель управления</h1>
        {(loginError || sessionError) && (
          <Notice>{loginError || sessionError}</Notice>
        )}
        <Field label="Логин">
          <input
            required
            autoComplete="username"
            name="login"
            value={formData.login}
            onChange={handleChange}
          />
        </Field>
        <div className="relative">
          <label className="field" htmlFor="password">
            Пароль
            <input
              id="password"
              className="password"
              autoComplete="current-password"
              type={visible ? "text" : "password"}
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
            />
          </label>
          <button
            className="icon-btn absolute bottom-0 right-0"
            aria-label={visible ? "Скрыть пароль" : "Показать пароль"}
            onClick={() => setVisible((v) => !v)}
            type="button"
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </div>
        <Button type="submit" tone="primary" disabled={loading}>
          {loading ? "Проверяем…" : "Войти"}
        </Button>
      </form>
    </div>
  );
}
