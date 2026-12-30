"use client";

import Link from "next/link";

const SectionTitle = ({
  title,
  link,
  linkText,
  showLink = true,
}) => {
  return (
    <div className="section-title__wrapper">
      <h2 className="section-title">{title}</h2>

      {showLink && link && linkText && (
        <Link
          href={link}
          className="section-title__btn"
        >
          {linkText}
          <svg
            className="section-title__arrow"
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m7.5 4.5 5.5 5.5-5.5 5.5" />
          </svg>
        </Link>
      )}
    </div>
  );
};

export default SectionTitle;
