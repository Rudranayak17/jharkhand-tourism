import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { slugify } from "@/utils/tripDestinations";

const DESTINATIONS = [
  {
    name: "Netarhat",
    tag: "Eco",
    blurb: "Forests, hills, viewpoints, waterfalls, peaceful nature",
    image:
      "https://res.cloudinary.com/dvou7x02g/image/upload/jharkhand-tourism/netarhat.jpg",
  },
  {
    name: "Upper Ghagri Falls",
    tag: "Eco / Adventure",
    blurb: "Trekking + waterfall + forest + orchards",
    image:
      "https://res.cloudinary.com/dvou7x02g/image/upload/jharkhand-tourism/upper-ghagri.jpg",
  },
  {
    name: "Lower Ghagri Falls",
    tag: "Hidden / Eco",
    blurb: "Less commercial natural attraction around Netarhat",
    image:
      "https://res.cloudinary.com/dvou7x02g/image/upload/jharkhand-tourism/lower-ghagri.jpg",
  },
  {
    name: "Indra Waterfall",
    tag: "Hidden / Eco",
    blurb: "~30-ft waterfall, dense forest, mountains; Tubed cave nearby",
    image:
      "https://res.cloudinary.com/dvou7x02g/image/upload/jharkhand-tourism/indra-waterfall.jpg",
  },
  {
    name: "Hargaddi Chokahatu",
    tag: "Cultural / Heritage",
    blurb: "Huge Munda megalith site with thousands of stones",
    image:
      "https://res.cloudinary.com/dvou7x02g/image/upload/jharkhand-tourism/hargaddi-chokahatu.jpg",
  },
  {
    name: "Hizla Pahar",
    tag: "Cultural",
    blurb: "Tribal culture and the annual Hizla tribal fair, Dumka",
    image:
      "https://res.cloudinary.com/dvou7x02g/image/upload/jharkhand-tourism/hizla-pahar.jpg",
  },
  {
    name: "Khunti tribal villages",
    tag: "Rural / Cultural",
    blurb: "Rural tribal lifestyle and local cultural experiences",
    image:
      "https://res.cloudinary.com/dvou7x02g/image/upload/jharkhand-tourism/khunti-village.jpg",
  },
  {
    name: "Saranda Forest",
    tag: "Eco",
    blurb: "Massive sal-forest landscape and biodiversity",
    image:
      "https://res.cloudinary.com/dvou7x02g/image/upload/jharkhand-tourism/saranda-forest.jpg",
  },
];

export default function DestinationsGrid() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 max-w-2xl"
        >
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Only Jharkhand
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Forests, falls, heritage and villages
          </h2>
          <p className="mt-3 text-base text-slate-600 sm:text-lg">
            Eight places across the state — eco trails, hidden waterfalls,
            megaliths and tribal homestays. Book a demo trip in a few clicks.
          </p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DESTINATIONS.map((d, i) => (
            <motion.div
              key={d.name}
              initial={{ opacity: 0, y: 36, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.5,
                delay: i * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -6 }}
            >
              <Link
                to={`/destinations/${slugify(d.name)}`}
                className="group block overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={d.image}
                    alt={d.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-orange-700">
                    {d.tag}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="flex items-start gap-1.5 text-base font-bold text-slate-900">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                    {d.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {d.blurb}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
