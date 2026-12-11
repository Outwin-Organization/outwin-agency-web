import { ClockIcon, PhoneIcon } from "lucide-react";
import { EmailIcon, FacebookIcon, InstagramIcon, LocationIcon, WhatsAppIcon } from "@/features/studio/shared/icons";
import { CARD, SectionTitle, TopEdge } from "./StudioShared";

const contactItems = [
  { icon: LocationIcon, label: "الموقع", value: "دمياط الجديدة، مصر", link: null },
  { icon: ClockIcon, label: "أوقات العمل", value: "السبت – الخميس: 9 ص – 12 م", link: null },
  { icon: EmailIcon, label: "البريد الإلكتروني", value: "studio@outwinads.com", link: "mailto:studio@outwinads.com" },
  { icon: PhoneIcon, label: "هاتف / واتساب", value: "+20 102 975 2463", link: "https://wa.me/201029752463" },
];

const socialLinks = [
  { Icon: InstagramIcon, label: "@outwinstudio", url: "https://www.instagram.com/outwinstudio/" },
  { Icon: FacebookIcon, label: "outwinstudio", url: "https://www.facebook.com/outwinstudio/" },
  { Icon: WhatsAppIcon, label: "واتساب", url: "https://wa.me/201029752463" },
];

function ContactCard({ icon: Icon, label, value, link }) {
  const inner = (
    <div
      className="relative overflow-hidden rounded-2xl p-6 text-center group hover:-translate-y-1 transition-all duration-300"
      style={{ ...CARD, cursor: link ? "pointer" : "default" }}
    >
      <TopEdge />
      <div className="w-11 h-11 rounded-xl bg-[#45B7BA]/10 border border-[#45B7BA]/20 flex items-center justify-center text-[#45B7BA] mx-auto mb-3 group-hover:shadow-[0_0_14px_rgba(69,183,186,.3)] transition-all duration-300">
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-xs text-gray-500 font-semibold tracking-widest uppercase mb-1">{label}</p>
      <p dir="ltr" className="text-sm text-white font-medium">{value}</p>
    </div>
  );
  return link ? (
    <a href={link} target="_blank" rel="noopener noreferrer">{inner}</a>
  ) : (
    <div>{inner}</div>
  );
}

export default function ContactSection() {
  return (
    <section className="mb-16">
      <div className="text-center mb-10">
        <SectionTitle white="معلومات" teal="الاستوديو" />
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {contactItems.map((item, i) => (
          <ContactCard key={i} {...item} />
        ))}
      </div>

      {/* Social */}
      <div className="mt-6 justify-center gap-4 flex-wrap hidden">
        {socialLinks.map(({ Icon, label, url }) => (
          <a
            key={url}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/5 border border-[#45B7BA]/15 text-white transition-all duration-300 hover:bg-[#45B7BA] hover:text-black hover:scale-105 hover:shadow-[0_0_20px_rgba(69,183,186,.4)]"
          >
            <Icon className="w-4 h-4" />
            <span className="text-xs font-semibold">{label}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
