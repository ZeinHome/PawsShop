import { mapCategoriesToMenu } from "../../lib/mappers/mapCategoriesToMenu";

export const getCategoryMenuConfig = (categories) =>
  mapCategoriesToMenu(categories);
