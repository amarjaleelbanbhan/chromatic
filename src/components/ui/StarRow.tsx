import { Icon } from "@/components/icons";

interface StarRowProps {
  stars: number;
  max?: number;
  size?: number;
}

export function StarRow({ stars, max = 3, size = 18 }: StarRowProps) {
  return (
    <div className="inline-flex items-center gap-1" aria-label={`${stars} of ${max} stars`}>
      {Array.from({ length: max }, (_, idx) => {
        const earned = idx < stars;
        return (
          <Icon
            key={idx}
            name="star"
            size={size}
            fillColor={earned ? "var(--accent)" : "var(--surface-0)"}
            strokeColor="var(--outline)"
          />
        );
      })}
    </div>
  );
}
