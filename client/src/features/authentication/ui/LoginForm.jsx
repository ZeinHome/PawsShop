"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { authApi } from "@shared/api/authApi";
import { useCart } from "@shared";
import { useState } from "react";

const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email("Неверный формат email")
    .required("Email обязателен"),
  password: Yup.string()
    .min(6, "Минимум 6 символов")
    .required("Пароль обязателен"),
});

const LoginForm = ({ onSwitchToRegister, onSwitchToRestore, onSuccess }) => {
  const [error, setError] = useState("");
  const { mergeGuestCart } = useCart();

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setError("");
      const response = await authApi.login(values);
      console.log("Login success:", response);

      // Merge guest cart with user cart
      // Если у пользователя есть корзина на сервере, передаем её
      // Пока используем пустой массив (TODO: загрузить с сервера)
      const userCartItems = response.cart || [];
      mergeGuestCart(userCartItems);

      // Закрываем модальное окно или обновляем состояние
      if (onSuccess) {
        onSuccess(response.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Ошибка входа");
      console.error("Login error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-form">
      <h2 className="auth-form__title">Вход</h2>

      {error && (
        <div className="auth-form__error-message">
          {error}
        </div>
      )}

      <Formik
        initialValues={{ email: "", password: "" }}
        validationSchema={LoginSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="auth-form__form">
            <div className="auth-form__field">
              <label htmlFor="email">Email</label>
              <Field
                type="email"
                name="email"
                id="email"
                className="auth-form__input"
              />
              <ErrorMessage
                name="email"
                component="div"
                className="auth-form__error"
              />
            </div>

            <div className="auth-form__field">
              <label htmlFor="password">Пароль</label>
              <Field
                type="password"
                name="password"
                id="password"
                className="auth-form__input"
              />
              <ErrorMessage
                name="password"
                component="div"
                className="auth-form__error"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="auth-form__submit"
            >
              {isSubmitting ? "Вход..." : "Войти"}
            </button>

            <div className="auth-form__links">
              <button
                type="button"
                onClick={onSwitchToRestore}
                className="auth-form__link"
              >
                Забыли пароль?
              </button>
              <button
                type="button"
                onClick={onSwitchToRegister}
                className="auth-form__link"
              >
                Регистрация
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default LoginForm;
