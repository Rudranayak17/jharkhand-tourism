import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import emblem from "@/asserts/brand/jharkhand-emblem.jpg";

type JharkhandLogoProps = {
  className?: string;
  markClassName?: string;
  dark?: boolean;
  to?: string;
  compact?: boolean;
};

export default function JharkhandLogo({
  className,
  markClassName,
  dark = false,
  to = "/",
  compact = false,
}: JharkhandLogoProps) {
  const inner = (
    <>
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-cream shadow-sm ring-2 ring-[#c9a227]/70",
          compact ? "h-10 w-10" : "h-11 w-11 sm:h-12 sm:w-12",
          markClassName
        )}
      >
        <img
          src={emblem}
          alt=""
          className="h-full w-full object-cover"
        />
      </span>
      <span className="min-w-0 leading-tight">
        <span
          className={cn(
            "block font-display tracking-[0.18em] uppercase",
            compact ? "text-[11px]" : "text-xs sm:text-sm",
            dark ? "text-white" : "text-[#1c3d2e]"
          )}
        >
          Jharkhand
        </span>
        <span
          className={cn(
            "block font-medium tracking-[0.28em] uppercase",
            compact ? "text-[8px]" : "text-[9px] sm:text-[10px]",
            dark ? "text-amber-200/90" : "text-[#c45c26]"
          )}
        >
          Tourism
        </span>
      </span>
    </>
  );

  const classes = cn("inline-flex items-center gap-2.5", className);

  if (to) {
    return (
      <Link to={to} className={classes} aria-label="Jharkhand Tourism home">
        {inner}
      </Link>
    );
  }

  return <span className={classes}>{inner}</span>;
}
