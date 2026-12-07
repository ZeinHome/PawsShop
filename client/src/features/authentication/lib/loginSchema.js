import * as Yup from "yup";

export const loginSchema = Yup.object({
  email: Yup.string()
    .email("auth.validation.emailInvalid")
    .required("auth.validation.emailRequired"),

  password: Yup.string()
    .min(6, "auth.validation.passwordMin")
    .required("auth.validation.passwordRequired"),
});
