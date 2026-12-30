import * as Yup from "yup";

export const restoreSchema = Yup.object({
  email: Yup.string()
    .trim()
    .max(254, "auth.validation.emailInvalid")
    .email("auth.validation.emailInvalid")
    .required("auth.validation.emailRequired"),
});
