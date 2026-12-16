/** Office address whose postcode ("LT-06229") never splits at its hyphen when the line wraps. */
export function PostalAddress({ address }: { address: string }) {
  return address.split(/([A-Z]{2}-\d+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
