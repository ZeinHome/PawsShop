import {
  DogIcon,
  CatIcon,
  FishIcon,
  PondIcon,
  SaleIcon,
} from "@shared";

import { categoriesConfig } from "../categories/categories";

export const getCategoryMenuConfig = (t) => {
  const iconsMap = {
    dogs: <DogIcon />,
    cats: <CatIcon />,
    // aquarium: <FishIcon />,
    // pond: <PondIcon />,
    sale: <SaleIcon />,
  };

  return categoriesConfig.map((cat) => ({
    ...cat,
    label: t(`categoryMenu.${cat.key}`),
    icon: iconsMap[cat.key],
    children: cat.children.map((sub) => ({
      ...sub,
      label: t(`categoryMenu.${sub.key}`),
    })),
  }));
};
