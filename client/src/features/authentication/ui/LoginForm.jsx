"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email("Неверный формат email")
    .required("Email обязателен"),
  password: Yup.string()
    .min(6, "Минимум 6 символов")
    .required("Пароль обязателен"),
});

const LoginForm = ({ onSwitchToRegister, onSwitchToRestore }) => {
  const handleSubmit = (values, { setSubmitting }) => {
    console.log("Login:", values);
    // TODO: API call
    setSubmitting(false);
  };

  return (
    <div className="auth-form">
      <h2 className="auth-form__title">Вход</h2>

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
              Войти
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
