import { Link } from "@/i18n/routing";
import { CARD } from "./StudioShared";
import { WHY_ITEMS } from "@/features/studio/data";

export default function WhySection() {
  return (
    <section className="mb-16 flex flex-col w-full justify-center">
      <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-6 text-center">
        لماذا
        <span className="text-transparent sm:text-4xl text-3xl bg-clip-text bg-gradient-to-l from-[#45B7BA] to-[#2F8FA0] mx-1.5">
          Outwin Studio
        </span>
        ؟
      </h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {WHY_ITEMS.map((item, i) => (
          <li
            style={CARD}
            key={i}
            className="flex items-center justify-start p-4 rounded-2xl h-full min-h-[110px] text-right"
          >
            <p className="text-sm text-gray-200 font-medium leading-relaxed">
              {item}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}