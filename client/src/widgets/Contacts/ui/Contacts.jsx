"use client";

import SocialList from "@shared/ui/SocialList";
import { useTranslations } from "@shared";
import { getContactsConfig } from "@shared/config/contacts/getContactsConfig";

const Contacts = () => {
  const { t } = useTranslations();

  const data = getContactsConfig(t);

  return (
    <section
      id="contacts"
      className="contacts section-margin"
    >
      <h2 className="contacts__title">
        {data.workingHours.title}
      </h2>

      <div className="contacts__grid">
        {/* ВРЕМЯ */}
        <div className="contacts__card">
          <h3 className="contacts__subtitle">
            {data.workingHours.title}
          </h3>

          <p className="contacts__text">
            {data.workingHours.schedule}
          </p>

          <p className="contacts__muted">
            {data.workingHours.extra}
          </p>
        </div>

        {/* ТЕЛЕФОНЫ */}
        <div className="contacts__card">
          <h3 className="contacts__subtitle">
            {data.phones.title}
          </h3>

          {data.phones.list.map((phone) => (
            <a key={phone} href={`tel:${phone}`}>
              {phone}
            </a>
          ))}
        </div>

        {/* МИНИМАЛКА */}
        <div className="contacts__card contacts__card--accent">
          <p>{data.minOrder}</p>
        </div>

        {/* СОЦСЕТИ */}
        <div className="contacts__card contacts__card--social">
          {data.socials.title}

          <SocialList />
        </div>
      </div>
    </section>
  );
};

export default Contacts;
