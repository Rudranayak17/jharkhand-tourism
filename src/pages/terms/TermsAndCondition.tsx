import { FileText, ShieldCheck, Scale } from "lucide-react";
import ContentPageShell from "@/components/ContentPageShell";

const TermsAndConditionsPage: React.FC = () => {
  return (
    <ContentPageShell
      icon={FileText}
      eyebrow="Traveller agreement"
      title="Terms & Conditions"
      subtitle="These terms apply to every Jharkhand Tourism booking — forests, falls, heritage walks and village stays."
      footer={
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Guided travel",
              desc: "Local hosts, permitted forest trails, and clear pickup from Ranchi.",
            },
            {
              icon: Scale,
              title: "Fair booking",
              desc: "Prices, seats and cancellation windows are shown before you pay.",
            },
            {
              icon: FileText,
              title: "Your agreement",
              desc: "Completing checkout means you accept these terms for that journey.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-forest/10 bg-white p-5 shadow-sm"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-forest-soft text-forest">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-forest">{item.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      }
    >
      <h2>1. Who we are</h2>
      <p>
        Jharkhand Tourism operates this website from Ranchi to offer curated
        journeys inside Jharkhand only — Netarhat, Ghagri falls, Indra waterfall
        and Tubed cave, Hargaddi Chokahatu, Hizla Pahar, Khunti villages and
        Saranda Forest.
      </p>
      <h2>2. Bookings</h2>
      <p>
        A booking is confirmed when seats are allocated and payment (including
        test or demo checkout) is recorded. You must give accurate traveller
        names, ages, ID type and a reachable phone number.
      </p>
      <h2>3. Payments</h2>
      <p>
        Package prices are in Indian rupees and may include GST as shown at
        checkout. Advance and full-pay options appear on the trip. Razorpay test
        keys, if enabled, do not charge a live card.
      </p>
      <h2>4. Cancellations</h2>
      <p>
        Unless a trip lists a stricter rule: full refund up to 48 hours before
        departure (72 hours for homestays); 50% up to 24 hours; none after that.
        Forest-permit trips cannot be refunded after a permit is issued.
      </p>
      <h2>5. Conduct on trail</h2>
      <p>
        Follow the guide in forests, megalith fields and village homes. Do not
        litter, drone without permission, or photograph people without consent.
        Alcohol and plastic dumping are not allowed on eco trails.
      </p>
      <h2>6. Risk</h2>
      <p>
        Waterfalls, caves and monsoon paths are slippery. You travel at your own
        risk. We are not liable for weather, road blocks, or forest-department
        closures beyond a refund or date shift where we can arrange one.
      </p>
      <h2>7. Contact</h2>
      <p>
        Tourism desk: Nepal House, Doranda, Ranchi, Jharkhand 834002. Phone +91
        8767989624. Email rudranayak311@gmail.com.
      </p>
    </ContentPageShell>
  );
};

export default TermsAndConditionsPage;
