// categories.color in the database is one of these names. Tailwind needs the
// full class names written out, so each colour lists them explicitly.
const STYLES = {
  red: {
    hex: "#e24b4a",
    chip: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  },
  orange: {
    hex: "#d85a30",
    chip: "bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  },
  yellow: {
    hex: "#ba7517",
    chip: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  },
  green: {
    hex: "#1d9e75",
    chip: "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300",
  },
  blue: {
    hex: "#378add",
    chip: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  },
  purple: {
    hex: "#7f77dd",
    chip: "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  },
  gray: {
    hex: "#888780",
    chip: "bg-stone-100 text-stone-600 dark:bg-stone-500/15 dark:text-stone-300",
  },
  black: {
    hex: "#444441",
    chip: "bg-stone-200 text-stone-800 dark:bg-stone-500/25 dark:text-stone-200",
  },
};

export const getCategoryStyle = (color) => STYLES[color] || STYLES.gray;

export const UNCATEGORIZED = "Uncategorized";
