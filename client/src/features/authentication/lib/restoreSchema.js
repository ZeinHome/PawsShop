import * as Yup from "yup";

export const restoreSchema = Yup.object({
  email: Yup.string()
    .email("Невірний формат email")
    .required("Email обов'язковий"),
});
