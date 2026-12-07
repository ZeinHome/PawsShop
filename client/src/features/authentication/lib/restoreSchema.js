import * as Yup from "yup";

export const restoreSchema = Yup.object({
  email: Yup.string()
    .email("auth.validation.emailInvalid")
    .required("auth.validation.emailRequired"),
});
