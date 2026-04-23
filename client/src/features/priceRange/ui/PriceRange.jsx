const PriceFilter = () => {
  const { get, set } = useFilters();

  return (
    <div>
      <input
        type="number"
        placeholder="Від"
        onBlur={(e) =>
          set("priceFrom", e.target.value)
        }
      />

      <input
        type="number"
        placeholder="До"
        onBlur={(e) =>
          set("priceTo", e.target.value)
        }
      />
    </div>
  );
};
