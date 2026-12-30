import * as Yup from "yup";
import { registerSchema } from "./registerSchema";

export const changePasswordSchema = Yup.object({
  currentPassword: Yup.string().required("auth.validation.passwordRequired"),
  password: registerSchema.fields.password
    .notOneOf([Yup.ref("currentPassword")], "auth.change.same")
    .test(
      "validNewPassword",
      "auth.change.invalid",
      (value) =>
        !value || (!!value.trim() && new TextEncoder().encode(value).length <= 72),
    ),
  confirmPassword: registerSchema.fields.confirmPassword,
});
