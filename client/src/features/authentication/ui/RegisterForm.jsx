"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { authApi } from "@shared/api/authApi";
import { useState } from "react";

const RegisterSchema = Yup.object().shape({
  firstName: Yup.string()
    .min(2, "Минимум 2 символа")
    .required("Имя обязательно"),
  email: Yup.string()
    .email("Неверный формат email")
    .required("Email обязателен"),
  password: Yup.string()
    .min(6, "Минимум 6 символов")
    .required("Пароль обязателен"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), null], "Пароли не совпадают")
    .required("Подтвердите пароль"),
});

const RegisterForm = ({ onSwitchToLogin, onSuccess }) => {
  const [error, setError] = useState("");

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setError("");
      const { confirmPassword, ...registerData } = values;
      const response = await authApi.register(registerData);
      console.log("Registration success:", response);

      // Закрываем модальное окно или показываем успех
      if (onSuccess) {
        onSuccess(response.user);
      } else {
        onSwitchToLogin();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Ошибка регистрации");
      console.error("Registration error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-form">
      <h2 className="auth-form__title">Регистрация</h2>

      {error && (
        <div className="auth-form__error-message">
          {error}
        </div>
      )}

      <Formik
        initialValues={{
          firstName: "",
          email: "",
          password: "",
          confirmPassword: "",
        }}
        validationSchema={RegisterSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="auth-form__form">
            <div className="auth-form__field">
              <label htmlFor="firstName">Имя</label>
              <Field
                type="text"
                name="firstName"
                id="firstName"
                className="auth-form__input"
              />
              <ErrorMessage
                name="firstName"
                component="div"
                className="auth-form__error"
              />
            </div>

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

            <div className="auth-form__field">
              <label htmlFor="confirmPassword">Подтвердите пароль</label>
              <Field
                type="password"
                name="confirmPassword"
                id="confirmPassword"
                className="auth-form__input"
              />
              <ErrorMessage
                name="confirmPassword"
                component="div"
                className="auth-form__error"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="auth-form__submit"
            >
              {isSubmitting ? "Регистрация..." : "Зарегистрироваться"}
            </button>

            <div className="auth-form__links">
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="auth-form__link"
              >
                Уже есть аккаунт? Войти
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default RegisterForm;
