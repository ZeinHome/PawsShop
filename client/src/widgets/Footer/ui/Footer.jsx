"use client";

import {
  useTranslations,
  getFooterConfig,
  IconJoin,
} from "@shared";
import SocialList from "@shared/ui/SocialList";

const Footer = () => {
  const { t } = useTranslations();

  const blocks = getFooterConfig(t);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__inner">
          {blocks.map((block) => (
            <div
              key={block.id}
              className={`footer__group footer__group--${block.id}`}
            >
              <div className="footer__wrapper">
                <h3 className="footer__title">
                  {block.title}
                </h3>

                {block.icon && (
                  <div className="footer__icon">
                    {block.icon}
                  </div>
                )}
              </div>

              {block.text && (
                <p className="footer__text">
                  {block.text}
                </p>
              )}

              {block.emails && (
                <ul className="footer__list">
                  {block.emails.map(
                    (email, i) => (
                      <li key={i}>
                        <a
                          href={`mailto:${email}`}
                        >
                          {email}
                        </a>
                      </li>
                    ),
                  )}
                </ul>
              )}

              {block.items && (
                <ul className="footer__list">
                  {block.items.map((item, i) => (
                    <li key={i}>
                      {block.type === "phone" ? (
                        <a href={`tel:${item}`}>
                          {item}
                        </a>
                      ) : (
                        item
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          <div className="footer__social footer__group--social">
            <div className="footer__wrapper">
              <h3 className="footer__title">
                {t("footer.join")}
              </h3>

              <div className="footer__icon">
                <IconJoin />
              </div>
            </div>

            <SocialList />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
