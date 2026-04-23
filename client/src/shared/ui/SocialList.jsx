"use client";

import {
  InstagramIcon,
  FaceBookIcon,
  YouTubeIcon,
} from "@shared";

const socials = [
  {
    id: "instagram",
    icon: <InstagramIcon />,
    link: "#",
  },
  {
    id: "facebook",
    icon: <FaceBookIcon />,
    link: "#",
  },
  {
    id: "youtube",
    icon: <YouTubeIcon />,
    link: "#",
  },
];

const SocialList = () => {
  return (
    <ul className="social">
      {socials.map((item) => (
        <li key={item.id}>
          <a
            href={item.link}
            className={`social__item ${item.id}`}
          >
            {item.icon}
          </a>
        </li>
      ))}
    </ul>
  );
};

export default SocialList;
