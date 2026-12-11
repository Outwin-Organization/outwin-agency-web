import dynamic from "next/dynamic";

const ContactPage = dynamic(
	() => import("@/features/contact/components/Contact/ContactPage"),
	{ ssr: true }
);

const siteUrl = "https://outwinads.com";

const metadataByLocale = {
	ar: {
		title: "تواصل مع Outwin Agency | وكالة تسويق دمياط الجديدة",
		description:
			"تواصل مع Outwin Agency اليوم. مقرنا في دمياط الجديدة، مصر متاحون عبر واتساب والبريد الإلكتروني لمناقشة مشروعك.",
		keywords: ["وكالة تسويق دمياط", "تواصل وكالة إعلانية", "شركة تسويق دمياط الجديدة"],
		ogLocale: "ar_EG",
	},
	en: {
		title: "Contact Outwin Agency | Marketing Agency in New Damietta",
		description:
			"Contact Outwin Agency today. Based in New Damietta, Egypt, we are available via WhatsApp and email to discuss your project.",
		keywords: ["Damietta marketing agency", "contact advertising agency", "New Damietta marketing company"],
		ogLocale: "en_US",
	},
};

export async function generateMetadata({ params }) {
	const { locale } = await params;
	const content = metadataByLocale[locale] || metadataByLocale.ar;
	const canonical = `${siteUrl}/${locale}/contact`;

	return {
		title: content.title,
		description: content.description,
		keywords: content.keywords,
		alternates: {
			canonical,
			languages: {
				ar: `${siteUrl}/ar/contact`,
				en: `${siteUrl}/en/contact`,
				"x-default": `${siteUrl}/ar/contact`,
			},
		},
		openGraph: {
			type: "website",
			url: canonical,
			title: content.title,
			description: content.description,
			locale: content.ogLocale,
			alternateLocale: content.ogLocale === "ar_EG" ? ["en_US"] : ["ar_EG"],
		},
	};
}

const contactSchema = {
	"@context": "https://schema.org",
	"@type": "MarketingAgency",
	name: "Outwin Agency",
	alternateName: "أوتوين للتسويق الرقمي",
	email: "hello@outwinads.com",
	telephone: "+201029752463",
	address: {
		"@type": "PostalAddress",
		addressLocality: "دمياط الجديدة",
		addressRegion: "دمياط",
		addressCountry: "EG",
	},
};

export default function ContactRoute() {
	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
			/>
			<ContactPage />
		</>
	);
}
