import DogIcon from "../../icons/catalog/DogIcon";
import CatIcon from "../../icons/catalog/CatIcon";
import FishIcon from "../../icons/catalog/FishIcon";
import PondIcon from "../../icons/catalog/PondIcon";
import SaleIcon from "../../icons/catalog/SaleIcon";

export const mapCategoriesToMenu = (
  categories,
) => {
  const iconsMap = {
    dogs: <DogIcon />,
    cats: <CatIcon />,
    aquarium: <FishIcon />,
    pond: <PondIcon />,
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
