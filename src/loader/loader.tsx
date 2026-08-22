import JharkhandLogo from "@/components/brand/JharkhandLogo";

export const LoadingSkeleton = () => (
  <div className="flex min-h-screen flex-col items-center justify-center space-y-6 bg-cream">
    <JharkhandLogo compact to={undefined} />
    <p className="animate-pulse text-sm font-medium tracking-wide text-forest-mid">
      Opening Jharkhand…
    </p>
  </div>
);
