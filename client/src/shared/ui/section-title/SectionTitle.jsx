"use client";

import Link from "next/link";
import { ArrowIcon } from "@shared";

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
          <span className="section-title__text">
            {linkText}
          </span>
          <ArrowIcon />
        </Link>
      )}
    </div>
  );
};

export default SectionTitle;
