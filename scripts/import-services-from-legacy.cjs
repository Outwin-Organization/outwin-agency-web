const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const vm = require("vm");
const { createClient } = require("@sanity/client");
const { loadEnvConfig } = require("@next/env");

loadEnvConfig(process.cwd());

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "26620ltj";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_TOKEN;
const servicesDirectory = path.join(process.cwd(), "public", "Services");
const legacySource = execFileSync(
    "git",
    ["show", "b34ad67:src/features/services/data/servicesData.js"],
    { encoding: "utf8" },
);
const legacyObjectSource =
    legacySource.replace("export const servicesDatabase =", "const servicesDatabase =").split("\nconst localize =")[0] +
    "\nmodule.exports = servicesDatabase;";
const legacyContext = { module: { exports: {} } };
vm.runInNewContext(legacyObjectSource, legacyContext);
const legacyServices = legacyContext.module.exports;

const existingSlugAliases = {
    "branding-identity": "branding-and-visual-identity",
    "influencers-marketing": "influencer-marketing",
    "printing-collateral": "printing-and-collateral",
    "events-exhibitions": "events-and-exhibitions",
};

const assetNames = {
    "digital-marketing": "DIGITAL MARKETING.svg",
    "branding-identity": "BRANDING & IDENTITY.svg",
    "media-production": "MEDIA PRODUCTION.svg",
    "printing-collateral": "PRINTING & COLLATERAL.svg",
    "website-development": "WEBSITE DEVELOPMENT.svg",
    "events-exhibitions": "EVENTS & EXHIBITIONS.svg",
    "influencers-marketing": "INFLUENCER MARKETING.svg",
};

function localizedText(value) {
    return { ar: value?.ar || "", en: value?.en || "" };
}

function localizedArray(values) {
    return {
        ar: Array.isArray(values?.ar) ? values.ar : [],
        en: Array.isArray(values?.en) ? values.en : [],
    };
}

function withKeys(items, mapper) {
    return (items || []).map((item, index) => ({
        _key: `${index}-${String(item.title?.en || item.step || "item").toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        ...mapper(item),
    }));
}

function serviceDocument(id, service, documentId, assetReference, relatedIds) {
    return {
        _id: documentId,
        _type: "service",
        title: localizedText(service.title),
        slug: { _type: "slug", current: id },
        tagline: localizedText(service.tagline),
        shortDescription: localizedText(service.overview),
        icon: { _type: "image", asset: { _type: "reference", _ref: assetReference } },
        heroImage: { _type: "image", asset: { _type: "reference", _ref: assetReference } },
        price: localizedText(service.price),
        duration: localizedText(service.duration),
        overview: localizedText(service.overview),
        details: localizedArray({ ar: [service.deliverables.ar], en: [service.deliverables.en] }),
        mainServices: withKeys(service.mainServices, (item) => ({
            title: localizedText(item.title),
            description: localizedText(item.description),
            features: localizedArray(item.features),
        })),
        process: withKeys(service.process, (item) => ({
            step: item.step,
            title: localizedText(item.title),
            description: localizedText(item.description),
        })),
        benefits: localizedArray(service.benefits),
        faqs: withKeys(service.faqs, (item) => ({
            question: localizedText(item.question),
            answer: localizedText(item.answer),
        })),
        relatedServices: relatedIds.map((relatedId, index) => ({
            _key: `related-${index}-${relatedId}`,
            _type: "reference",
            _ref: relatedId,
        })),
        order: Object.keys(legacyServices).indexOf(id) + 1,
    };
}

async function importServices() {
    if (!token) throw new Error("SANITY_API_TOKEN is required to import services.");

    const client = createClient({
        projectId,
        dataset,
        apiVersion: "2024-01-01",
        token,
        useCdn: false,
    });
    const existingServices = await client.fetch('*[_type == "service"]{ _id, "slug": slug.current }');
    const documentIds = new Map();

    for (const [id, service] of Object.entries(legacyServices)) {
        const existing = existingServices.find(
            (item) => item.slug === id || item.slug === existingSlugAliases[id],
        );
        documentIds.set(id, existing?._id || `service-${id}`);
    }

    const assetReferences = new Map();
    for (const [id, fileName] of Object.entries(assetNames)) {
        const filePath = path.join(servicesDirectory, fileName);
        if (!fs.existsSync(filePath)) throw new Error(`Missing service asset: ${filePath}`);
        const uploaded = await client.assets.upload("image", fs.createReadStream(filePath), { filename: fileName });
        assetReferences.set(id, uploaded._id);
    }

    for (const [id, service] of Object.entries(legacyServices)) {
        const relatedIds = (service.relatedServices || [])
            .map((related) => documentIds.get(related.slug))
            .filter(Boolean);
        await client.createOrReplace(
            serviceDocument(id, service, documentIds.get(id), assetReferences.get(id), relatedIds),
        );
        console.log(`Imported service ${id}`);
    }

    console.log(`Imported ${Object.keys(legacyServices).length} services from b34ad67.`);
}

importServices().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
