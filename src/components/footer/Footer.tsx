import { SocialLinks } from "./SocialLinks";
import { FooterLinks } from "./FooterLinks";
import JharkhandLogo from "@/components/brand/JharkhandLogo";
import { useTranslation } from "react-i18next";

export const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-white/10 bg-forest-deep pt-16 pb-8 text-cream/90">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="mb-6">
              <JharkhandLogo dark />
              <p className="mt-4 text-sm leading-relaxed text-cream/70">
                {t("footer.tagline")}
              </p>
              <p className="mt-3 text-sm text-cream/80">
                <a href="tel:+918767989624" className="hover:text-gold">
                  +91 8767989624
                </a>
                <br />
                <a
                  href="mailto:rudranayak311@gmail.com"
                  className="hover:text-gold"
                >
                  rudranayak311@gmail.com
                </a>
              </p>
            </div>
          </div>

          <div className="lg:col-span-2">
            <FooterLinks />
          </div>

          <div className="lg:col-span-1">
            <h3 className="mb-4 text-base font-semibold text-white">
              {t("footer.followUs")}
            </h3>
            <SocialLinks />
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800 pt-8">
          <p className="text-center text-sm text-slate-500">
            © {new Date().getFullYear()} Jharkhand Tourism · Ranchi.{" "}
            {t("footer.rights")}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
