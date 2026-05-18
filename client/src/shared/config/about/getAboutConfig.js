export const getAboutConfig = (t) => {
  return [
    {
      id: 1,
      title: t("about.block1.title"),
      text: t("about.block1.text"),
      image: "/img/about/about-1.png",

      location: {
        embedLink:
          "https://www.google.com/maps?q=48.4806922,34.9071616&output=embed",
        mapLink:
          "https://www.google.com/maps?q=48.4806922,34.9071616",
        label: t("about.block1.location"),
      },
    },

    {
      id: 2,
      title: t("about.block2.title"),
      text: t("about.block2.text"),
      image: "/img/about/about-2.png",

      location: {
        embedLink:
          "https://www.google.com/maps?q=48.4786358,34.9205083&output=embed",
        mapLink:
          "https://www.google.com/maps?q=48.4786358,34.9205083",
        label: t("about.block2.location"),
      },
    },

    {
      id: 3,
      title: t("about.block3.title"),
      text: t("about.block3.text"),
      image: "/img/about/about-3.png",

      location: {
        embedLink:
          "https://www.google.com/maps?q=48.5263694,35.0241922&output=embed",
        mapLink:
          "https://www.google.com/maps?q=48.5263694,35.0241922",
        label: t("about.block3.location"),
      },
    },
  ];
};
