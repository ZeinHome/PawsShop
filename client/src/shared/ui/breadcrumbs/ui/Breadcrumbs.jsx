"use client";

import { useRouter } from "next/navigation";

const Breadcrumbs = ({ items = [] }) => {
  const router = useRouter();

  return (
    <div className="breadcrumbs">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <div
            key={index}
            className="breadcrumbs__item"
          >
            <span
              className={`breadcrumbs__link ${isLast ? "active" : ""}`}
              onClick={() => {
                if (!isLast && item.href) {
                  router.push(item.href);
                }
              }}
            >
              {item.label}
            </span>

            {!isLast && (
              <span className="breadcrumbs__split">
                /
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Breadcrumbs;
