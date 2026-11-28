import * as Yup from "yup";

export const registerSchema = Yup.object({
  firstName: Yup.string()
    .trim()
    .min(2, "Мінімум 2 символи")
    .max(40, "Максимум 40 символів")
    .required("Ім'я обов'язкове"),

  email: Yup.string()
    .email("Невірний формат email")
    .required("Email обов'язковий"),

  password: Yup.string()
    .min(6, "Мінімум 6 символів")
    .max(64, "Максимум 64 символи")
    .required("Пароль обов'язковий"),

  confirmPassword: Yup.string()
    .oneOf(
      [Yup.ref("password")],
      "Паролі не співпадають",
    )
    .required("Підтвердіть пароль"),
});
