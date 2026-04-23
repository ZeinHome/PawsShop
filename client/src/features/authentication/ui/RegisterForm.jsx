"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

const RegisterSchema = Yup.object().shape({
  name: Yup.string()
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

const RegisterForm = ({ onSwitchToLogin }) => {
  const handleSubmit = (values, { setSubmitting }) => {
    console.log("Register:", values);
    // TODO: API call
    setSubmitting(false);
  };

  return (
    <div className="auth-form">
      <h2 className="auth-form__title">Регистрация</h2>

      <Formik
        initialValues={{
          name: "",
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
              <label htmlFor="name">Имя</label>
              <Field
                type="text"
                name="name"
                id="name"
                className="auth-form__input"
              />
              <ErrorMessage
                name="name"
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
              Зарегистрироваться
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
