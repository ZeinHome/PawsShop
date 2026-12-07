import * as Yup from "yup";

export const registerSchema = Yup.object({
  firstName: Yup.string()
    .trim()
    .min(2, "auth.validation.firstNameMin")
    .max(40, "auth.validation.firstNameMax")
    .required(
      "auth.validation.firstNameRequired",
    ),

  email: Yup.string()
    .email("auth.validation.emailInvalid")
    .required("auth.validation.emailRequired"),

  password: Yup.string()
    .min(6, "auth.validation.passwordMin")
    .max(64, "auth.validation.passwordMax")
    .required("auth.validation.passwordRequired"),

  confirmPassword: Yup.string()
    .oneOf(
      [Yup.ref("password")],
      "auth.validation.passwordsMismatch",
    )
    .required("auth.validation.confirmRequired"),
});
