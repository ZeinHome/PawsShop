import Link from "next/link";

export const HeaderNav = ({ items }) => {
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
