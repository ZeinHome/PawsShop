import { useEffect, useRef, useState } from "react";
import { useTranslations } from "@shared";

function Suggestions({
  id,
  query,
  search,
  cityRef,
  active,
  onSelect,
  listRef,
  emptyLabel,
}) {
  const { t } = useTranslations();
  const [options, setOptions] = useState(null);
  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      try {
        const results = await search(query, cityRef);
        if (current) setOptions(results);
      } catch {
        if (current) setOptions(false);
      }
    }, 250);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query, search, cityRef]);

  useEffect(() => {
    if (active >= 0)
      listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, listRef]);

  return (
    <div className="checkout-search__panel">
      <ul role="listbox" id={id} ref={listRef} aria-busy={options === null}>
        {options &&
          options.map((option, index) => (
            <li
              key={option.ref}
              role="option"
              id={id + "-" + index}
              aria-selected={index === active}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onSelect(option)}
            >
              <strong>{option.title}</strong>
              {option.subtitle && <span>{option.subtitle}</span>}
            </li>
          ))}
      </ul>
      {!options?.length && (
        <p role="status">
          {t(
            options === null
              ? "checkout.searching"
              : options === false
                ? "checkout.searchFailed"
                : emptyLabel,
          )}
        </p>
      )}
    </div>
  );
}

export default function LocationSearch({
  search,
  cityRef,
  minLength = 0,
  selected,
  onSelect,
  emptyLabel,
  ...input
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listRef = useRef(null);
  const id = input.id + "-list";
  const query = selected && cityRef ? "" : input.value.trim();
  const expanded = open && query.length >= minLength;
  function toggle(show) {
    setActive(-1);
    setOpen(show);
  }
  function handleKeyDown(event) {
    const options = listRef.current?.children;
    if (event.key === "Escape") toggle(false);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!expanded) toggle(true);
      if (!options?.length) return;
      const last = options.length - 1;
      setActive(
        event.key === "ArrowDown"
          ? active >= last
            ? 0
            : active + 1
          : active <= 0
            ? last
            : active - 1,
      );
    }
    if (event.key === "Enter" && expanded) {
      event.preventDefault();
      options?.[active]?.click();
    }
  }
  return (
    <div className="checkout-search">
      <input
        {...input}
        role="combobox"
        aria-autocomplete="list"
        autoComplete="off"
        aria-expanded={expanded}
        aria-controls={expanded ? id : undefined}
        aria-activedescendant={
          expanded && active >= 0 ? id + "-" + active : undefined
        }
        onFocus={() => toggle(true)}
        onClick={() => toggle(true)}
        onBlur={(event) => {
          input.onBlur(event);
          toggle(false);
        }}
        onChange={(event) => {
          input.onChange(event);
          toggle(true);
        }}
        onKeyDown={handleKeyDown}
      />
      {expanded && (
        <Suggestions
          key={JSON.stringify([cityRef, query])}
          {...{ id, query, search, cityRef, active, listRef, emptyLabel }}
          onSelect={(option) => {
            onSelect(option);
            toggle(false);
          }}
        />
      )}
    </div>
  );
}
