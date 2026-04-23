"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

const RestoreSchema = Yup.object().shape({
  email: Yup.string()
    .email("Неверный формат email")
    .required("Email обязателен"),
});

const RestorePasswordForm = ({ onSwitchToLogin }) => {
  const handleSubmit = (values, { setSubmitting }) => {
    console.log("Restore password:", values);
    // TODO: API call
    setSubmitting(false);
  };

  return (
    <div className="auth-form">
      <h2 className="auth-form__title">Восстановление пароля</h2>
      <p className="auth-form__description">
        Введите email, на который зарегистрирован аккаунт
      </p>

      <Formik
        initialValues={{ email: "" }}
        validationSchema={RestoreSchema}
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="auth-form__submit"
            >
              Отправить
            </button>

            <div className="auth-form__links">
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="auth-form__link"
              >
                Вернуться к входу
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default RestorePasswordForm;
