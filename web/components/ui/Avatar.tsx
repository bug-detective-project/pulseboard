/** The first letters of the first two words that have a letter: "Café Añejo Roasters" is "CA". */
export function initials(name: string): string {
  const words = name.split(/\s+/).filter((word) => /\p{L}/u.test(word));
  return words
    .slice(0, 2)
    .map((word) => (word.match(/\p{L}/u) as RegExpMatchArray)[0])
    .join('')
    .toUpperCase();
}

/** A person or a company as its initials, next to the name the screen already writes. */
export function Avatar({ name, title }: { name: string; title?: string }) {
  return (
    <span
      aria-hidden="true"
      title={title}
      className="grid size-7 flex-none place-items-center rounded-full border border-border-strong bg-sunken text-[11px] font-medium text-soft"
    >
      {initials(name)}
    </span>
  );
}
