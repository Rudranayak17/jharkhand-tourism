import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import JharkhandLogo from "@/components/brand/JharkhandLogo";

const NotFound = () => {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="text-center">
        <div className="mb-8 flex justify-center">
          <JharkhandLogo to="/" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-terracotta">
          404
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold text-forest">
          {t("notFound.title")}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-forest-mid">
          {t("notFound.subtitle")}
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex rounded-full bg-forest px-6 py-3 text-sm font-semibold text-cream transition hover:bg-forest-mid"
        >
          {t("notFound.home")}
        </Link>
      </div>
    </div>
  );
};
export default NotFound;
