const displayDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export function formatApiDate(value: string | null | undefined, fallback = "--") {
  if (!value) {
    return fallback;
  }

  const parsedDate = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) {
    return value;
  }

  return displayDateFormatter.format(parsedDate);
}
