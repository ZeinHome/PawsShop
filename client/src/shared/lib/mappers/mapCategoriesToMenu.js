import {
  DogIcon,
  CatIcon,
  FishIcon,
  PondIcon,
  SaleIcon,
} from "@shared";

export const mapCategoriesToMenu = (
  categories,
) => {
  const iconsMap = {
    dogs: <DogIcon />,
    cats: <CatIcon />,
  };

  const mapped = categories.map((cat) => ({
    key: cat.slug,
    label: cat.name,
    type: "default",

    icon: iconsMap[cat.slug] || null,

    children: cat.subcategories.map((sub) => ({
      key: sub.slug,
      label: sub.name,
    })),
  }));

  mapped.push({
    key: "sale",
    label: { ru: "Акции", uk: "Акції" },
    type: "special",
    icon: <SaleIcon />,
    children: [],
  });

  return mapped;
};
