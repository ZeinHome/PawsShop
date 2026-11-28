"use client";

import Link from "next/link";
import { useIsMobile } from "../hooks/useMediaQuery";

export const HeaderNav = ({ items }) => {
  const isMobile = useIsMobile();

  // На мобильных скрываем навигацию
  if (isMobile) {
    return null;
  }

  return (
    <nav className="nav">
      <ul className="nav__list">
        {items.map(({ key, label, href }) => (
          <li key={key} className="nav__item">
            <Link href={href}>
              <p>{label}</p>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};
