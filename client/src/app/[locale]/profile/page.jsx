"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, Loader } from "@shared";
import ProfileLayout from "@widgets/ProfileLayout";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import styles from "./profile.module.scss";

const ProfileSchema = Yup.object().shape({
  firstName: Yup.string()
    .min(2, "Мінімум 2 символи")
    .required("Введіть ім'я"),
  lastName: Yup.string()
    .min(2, "Мінімум 2 символи")
    .required("Введіть прізвище"),
  email: Yup.string()
    .email("Невірний формат email")
    .required("Введіть email"),
  phone: Yup.string()
    .matches(/^[\d\s\+\-\(\)]+$/, "Невірний формат телефону")
    .min(10, "Мінімум 10 цифр"),
  defaultDeliveryMethod: Yup.string()
    .oneOf(["novaPoshta", "ukrPoshta", "pickup"], "Оберіть спосіб доставки"),
  defaultCity: Yup.string(),
  defaultAddress: Yup.string(),
});

const ProfilePage = () => {
  const router = useRouter();
  const { user, loading, updateProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    }
  }, [user, loading, router]);

  const handleSubmit = async (values) => {
    setSaving(true);
    setMessage("");

    try {
      await updateProfile(values);
      setMessage("Профіль успішно оновлено!");

      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error("Error saving profile:", error);
      setMessage("Помилка при збереженні профілю");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!user) {
    return null;
  }

  const initialValues = {
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: user?.phone || "",
    defaultDeliveryMethod: user?.defaultDeliveryMethod || "",
    defaultCity: user?.defaultCity || "",
    defaultAddress: user?.defaultAddress || "",
  };

  return (
    <div className="profile-page section-margin">
      <div className="container">
        <h1 className="profile-page__title">Личный кабинет</h1>
        <ProfileLayout user={user}>
          <div className="profile-content">
            <h2 style={{ fontSize: "28px", fontWeight: "700", marginBottom: "12px", color: "#2b2b2b" }}>
              Мої дані
            </h2>
            <p style={{ marginBottom: "32px", color: "#666", fontSize: "16px", lineHeight: "1.6" }}>
              Заповніть дані один раз, і вони автоматично підставляться при оформленні замовлення
            </p>

            <Formik
              initialValues={initialValues}
              validationSchema={ProfileSchema}
              onSubmit={handleSubmit}
              enableReinitialize
            >
              {({ errors, touched }) => (
                <Form className={styles.profileForm}>
                  <div className={styles.profileForm__section}>
                    <h3 className={styles.profileForm__sectionTitle}>Особисті дані</h3>

                    <div className={styles.profileForm__row}>
                      <div className={styles.profileForm__field}>
                        <label htmlFor="firstName" className={styles.profileForm__label}>
                          Ім&apos;я <span className={styles.profileForm__required}>*</span>
                        </label>
                        <Field
                          type="text"
                          name="firstName"
                          id="firstName"
                          className={`${styles.profileForm__input} ${
                            errors.firstName && touched.firstName
                              ? styles["profileForm__input--error"]
                              : ""
                          }`}
                          placeholder="Іван"
                        />
                        <ErrorMessage
                          name="firstName"
                          component="div"
                          className={styles.profileForm__error}
                        />
                      </div>

                      <div className={styles.profileForm__field}>
                        <label htmlFor="lastName" className={styles.profileForm__label}>
                          Прізвище <span className={styles.profileForm__required}>*</span>
                        </label>
                        <Field
                          type="text"
                          name="lastName"
                          id="lastName"
                          className={`${styles.profileForm__input} ${
                            errors.lastName && touched.lastName
                              ? styles["profileForm__input--error"]
                              : ""
                          }`}
                          placeholder="Іваненко"
                        />
                        <ErrorMessage
                          name="lastName"
                          component="div"
                          className={styles.profileForm__error}
                        />
                      </div>
                    </div>

                    <div className={styles.profileForm__field}>
                      <label htmlFor="email" className={styles.profileForm__label}>
                        Email <span className={styles.profileForm__required}>*</span>
                      </label>
                      <Field
                        type="email"
                        name="email"
                        id="email"
                        className={`${styles.profileForm__input} ${
                          errors.email && touched.email
                            ? styles["profileForm__input--error"]
                            : ""
                        }`}
                        placeholder="example@mail.com"
                        disabled
                      />
                      <ErrorMessage
                        name="email"
                        component="div"
                        className={styles.profileForm__error}
                      />
                    </div>

                    <div className={styles.profileForm__field}>
                      <label htmlFor="phone" className={styles.profileForm__label}>
                        Телефон
                      </label>
                      <Field
                        type="tel"
                        name="phone"
                        id="phone"
                        className={`${styles.profileForm__input} ${
                          errors.phone && touched.phone
                            ? styles["profileForm__input--error"]
                            : ""
                        }`}
                        placeholder="+380 XX XXX XX XX"
                      />
                      <ErrorMessage
                        name="phone"
                        component="div"
                        className={styles.profileForm__error}
                      />
                    </div>
                  </div>

                  <div className={styles.profileForm__section}>
                    <h3 className={styles.profileForm__sectionTitle}>Доставка за замовчуванням</h3>

                    <div className={styles.profileForm__field}>
                      <label htmlFor="defaultDeliveryMethod" className={styles.profileForm__label}>
                        Спосіб доставки
                      </label>
                      <Field
                        as="select"
                        name="defaultDeliveryMethod"
                        id="defaultDeliveryMethod"
                        className={styles.profileForm__input}
                      >
                        <option value="">Оберіть спосіб доставки</option>
                        <option value="novaPoshta">Нова Пошта</option>
                        <option value="ukrPoshta">Укрпошта</option>
                        <option value="pickup">Самовивіз</option>
                      </Field>
                      <ErrorMessage
                        name="defaultDeliveryMethod"
                        component="div"
                        className={styles.profileForm__error}
                      />
                    </div>

                    <div className={styles.profileForm__field}>
                      <label htmlFor="defaultCity" className={styles.profileForm__label}>
                        Місто
                      </label>
                      <Field
                        type="text"
                        name="defaultCity"
                        id="defaultCity"
                        className={styles.profileForm__input}
                        placeholder="Київ"
                      />
                      <ErrorMessage
                        name="defaultCity"
                        component="div"
                        className={styles.profileForm__error}
                      />
                    </div>

                    <div className={styles.profileForm__field}>
                      <label htmlFor="defaultAddress" className={styles.profileForm__label}>
                        Адреса / Відділення
                      </label>
                      <Field
                        as="textarea"
                        name="defaultAddress"
                        id="defaultAddress"
                        className={`${styles.profileForm__input} ${styles.profileForm__textarea}`}
                        placeholder="Відділення №1 або вул. Хрещатик, 1"
                        rows="3"
                      />
                      <ErrorMessage
                        name="defaultAddress"
                        component="div"
                        className={styles.profileForm__error}
                      />
                    </div>
                  </div>

                  {message && (
                    <div className={`${styles.profileForm__message} ${message.includes("успішно") ? styles["profileForm__message--success"] : styles["profileForm__message--error"]}`}>
                      {message}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={saving}
                    className={styles.profileForm__submit}
                  >
                    {saving ? "Збереження..." : "Зберегти зміни"}
                  </button>
                </Form>
              )}
            </Formik>
          </div>
        </ProfileLayout>
      </div>
    </div>
  );
};

export default ProfilePage;
