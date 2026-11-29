// <option>s for a category <select>, split into business categories (the ones
// that go on a T2125 line) and everyday ones.
export default function CategoryOptions({ categories }) {
  const business = categories.filter((c) => c.t2125_line != null);
  const everyday = categories.filter((c) => c.t2125_line == null);

  // Before the T2125 migration nothing is "business": keep a flat list.
  if (business.length === 0) {
    return everyday.map((c) => (
      <option key={c.id} value={c.id}>
        {c.name}
      </option>
    ));
  }

  return (
    <>
      <optgroup label="Business (T2125)">
        {business.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </optgroup>
      <optgroup label="Everyday">
        {everyday.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </optgroup>
    </>
  );
}
