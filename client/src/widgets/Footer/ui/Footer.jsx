"use client";

import {
  useTranslations,
  getFooterConfig,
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
              <h3 className="footer__title">
                {block.title}
              </h3>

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
            <h3 className="footer__title">
              {t("footer.join")}
            </h3>
            <SocialList />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
