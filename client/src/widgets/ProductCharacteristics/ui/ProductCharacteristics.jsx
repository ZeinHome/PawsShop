import {
  groupCharacteristics,
  splitPercents,
} from "../lib/characteristics";

const TextBlock = ({ text }) => (
  <p className="product-characteristics__text">
    {splitPercents(text).map(
      ({ text: part, isPercent }, index) =>
        isPercent ? (
          <span
            key={index}
            className="product-characteristics__percent"
          >
            {part}
          </span>
        ) : (
          part
        ),
    )}
  </p>
);

const PairsList = ({ pairs }) => (
  <ul className="product-characteristics__pairs">
    {pairs.map(({ name, amount }, index) => (
      <li
        key={index}
        className="product-characteristics__pair"
      >
        <span>{name}</span>

        {amount && (
          <span className="product-characteristics__pair-amount">
            {amount}
          </span>
        )}
      </li>
    ))}
  </ul>
);

const FeedingGuide = ({
  intro,
  rows,
  notes,
  t,
}) => (
  <>
    {intro.map((line, index) => (
      <p
        key={index}
        className="product-characteristics__text"
      >
        {line}
      </p>
    ))}

    {rows.length > 0 && (
      <div className="product-characteristics__table-wrap">
        <table className="product-characteristics__table">
          <thead>
            <tr>
              <th scope="col">{t.weight}</th>
              <th scope="col">{t.dailyNorm}</th>
            </tr>
          </thead>

          <tbody>
            {rows.map(
              ({ name, amount }, index) => (
                <tr key={index}>
                  <th scope="row">{name}</th>
                  <td>{amount}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    )}

    {notes.map((line, index) => (
      <p
        key={index}
        className="product-characteristics__note"
      >
        {line}
      </p>
    ))}
  </>
);

const DetailBody = ({ detail, t }) => {
  if (detail.kind === "pairs") {
    return <PairsList pairs={detail.pairs} />;
  }

  if (detail.kind === "feeding") {
    return (
      <FeedingGuide
        intro={detail.intro}
        rows={detail.rows}
        notes={detail.notes}
        t={t}
      />
    );
  }

  return <TextBlock text={detail.text} />;
};

const ProductCharacteristics = ({
  characteristics,
  t,
}) => {
  const { highlights, chips, specs, details } =
    groupCharacteristics(characteristics, t);

  const isEmpty = [
    highlights,
    chips,
    specs,
    details,
  ].every((group) => group.length === 0);

  if (isEmpty) {
    return null;
  }

  return (
    <section className="product-characteristics">
      <h2 className="product-characteristics__title">
        {t.characteristics}
      </h2>

      {highlights.length > 0 && (
        <ul className="product-characteristics__highlights">
          {highlights.map(
            ({ key, label, value }) => (
              <li
                key={key}
                className="product-characteristics__highlight"
              >
                <span className="product-characteristics__highlight-label">
                  {label}
                </span>
                <span className="product-characteristics__highlight-value">
                  {value}
                </span>
              </li>
            ),
          )}
        </ul>
      )}

      {chips.map(({ key, label, items }) => (
        <div
          key={key}
          className="product-characteristics__chips-group"
        >
          <h3 className="product-characteristics__chips-title">
            {label}
          </h3>

          <ul className="product-characteristics__chips">
            {items.map((item) => (
              <li
                key={item}
                className="product-characteristics__chip"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}

      {specs.length > 0 && (
        <dl className="product-characteristics__specs">
          {specs.map(({ key, label, value }) => (
            <div
              key={key}
              className="product-characteristics__spec"
            >
              <dt className="product-characteristics__spec-label">
                {label}
              </dt>
              <dd className="product-characteristics__spec-value">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {details.length > 0 && (
        <div className="product-characteristics__details">
          {details.map((detail, index) => (
            <details
              key={detail.key}
              className="product-characteristics__detail"
              open={index === 0}
            >
              <summary className="product-characteristics__summary">
                {detail.label}
              </summary>

              <div className="product-characteristics__detail-body">
                <DetailBody
                  detail={detail}
                  t={t}
                />
              </div>
            </details>
          ))}
        </div>
      )}
    </section>
  );
};

export default ProductCharacteristics;
