import { Lock, Eye, Database, UserCheck } from "lucide-react";
import ContentPageShell from "@/components/ContentPageShell";

const PrivacyPolicy: React.FC = () => {
  return (
    <ContentPageShell
      icon={Lock}
      eyebrow="Your data"
      title="Privacy Policy"
      subtitle="How Jharkhand Tourism collects and uses information when you browse, enquire or book a journey."
      footer={
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: Eye,
              title: "Only what we need",
              desc: "Name, phone, ID type and travel date for a confirmed seat.",
            },
            {
              icon: Database,
              title: "Stored in India cloud",
              desc: "Bookings sit in our database so the Ranchi desk can run the trip.",
            },
            {
              icon: UserCheck,
              title: "You can ask",
              desc: "Email rudranayak311@gmail.com to see or correct your record.",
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
      <h2>1. Information we collect</h2>
      <p>
        When you book or write to us we collect your name, email, phone, age,
        gender, ID type and number, pickup point, and trip date. Server logs may
        store IP address and browser type.
      </p>
      <h2>2. How we use it</h2>
      <p>
        To confirm seats, share pickup times with the driver-guide, send a
        booking note, and improve Jharkhand-only itineraries. We do not sell
        lists to hotels or airlines outside this desk.
      </p>
      <h2>3. Sharing</h2>
      <p>
        We share traveller names with the assigned vehicle and, where a forest
        permit is required, with the forest department. Payment processors
        (Razorpay) see amount and order id, not your ID proof number.
      </p>
      <h2>4. Cookies</h2>
      <p>
        We use a session token so you stay signed in. No advertising cookies
        from third-party networks run on this public site.
      </p>
      <h2>5. Retention</h2>
      <p>
        Booking records are kept for at least 24 months for accounts and
        refunds. You may request deletion of marketing contact details at any
        time.
      </p>
      <h2>6. Contact</h2>
      <p>
        Privacy queries: rudranayak311@gmail.com · Nepal House, Doranda,
        Ranchi 834002 · +91 8767989624.
      </p>
    </ContentPageShell>
  );
};

export default PrivacyPolicy;
