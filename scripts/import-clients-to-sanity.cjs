const fs = require("fs");
const path = require("path");
const { createClient } = require("@sanity/client");
const { loadEnvConfig } = require("@next/env");

loadEnvConfig(process.cwd());

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "26620ltj";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_TOKEN;
const clientsDirectory = path.join(process.cwd(), "public", "Clients");
const categories = [
    {
        slug: "corporates",
        title: { ar: "شركات", en: "Corporates" },
    },
    {
        slug: "restaurants",
        title: { ar: "مطاعم", en: "Restaurants" },
    },
    {
        slug: "real-estates",
        title: { ar: "عقارات", en: "Real Estates" },
    },
    {
        slug: "fashion-retail",
        title: { ar: "أزياء وتجزئة", en: "Fashion & Retail" },
    },
    {
        slug: "technology",
        title: { ar: "تكنولوجيا", en: "Technology" },
    },
    {
        slug: "healthcare",
        title: { ar: "رعاية صحية", en: "Healthcare" },
    },
    {
        slug: "education",
        title: { ar: "تعليم", en: "Education" },
    },
];

function getAssetNumbers() {
    return fs
        .readdirSync(clientsDirectory)
        .map((fileName) => fileName.match(/^Asset (\d+)\.png$/i))
        .filter(Boolean)
        .map((match) => Number(match[1]))
        .sort((first, second) => first - second);
}

function categoryForAsset(assetNumber) {
    return categories[assetNumber % categories.length];
}

async function importClients() {
    if (!token) {
        throw new Error("SANITY_API_TOKEN is required to import clients.");
    }

    const client = createClient({
        projectId,
        dataset,
        apiVersion: "2024-01-01",
        token,
        useCdn: false,
    });
    const categoryIds = new Map();

    for (const category of categories) {
        const categoryId = `category-client-${category.slug}`;
        await client.createOrReplace({
            _id: categoryId,
            _type: "category",
            title: category.title,
            slug: { _type: "slug", current: category.slug },
        });
        categoryIds.set(category.slug, categoryId);
    }

    const assetNumbers = getAssetNumbers();
    for (const [index, assetNumber] of assetNumbers.entries()) {
        const clientId = `client-asset-${assetNumber}`;
        const category = categoryForAsset(assetNumber);
        const imagePath = path.join(clientsDirectory, `Asset ${assetNumber}.png`);
        const existingClient = await client.getDocument(clientId);
        let logo = existingClient?.logo;

        if (!logo?.asset?._ref) {
            const uploadedAsset = await client.assets.upload("image", fs.createReadStream(imagePath), {
                filename: `client-asset-${assetNumber}.png`,
            });
            logo = {
                _type: "image",
                asset: { _type: "reference", _ref: uploadedAsset._id },
            };
        }

        await client.createOrReplace({
            _id: clientId,
            _type: "client",
            name: { ar: `عميل ${index + 1}`, en: `Client ${index + 1}` },
            logo,
            categories: [
                {
                    _type: "reference",
                    _ref: categoryIds.get(category.slug),
                    _key: category.slug,
                },
            ],
            country: "EG",
        });

        console.log(`Imported ${clientId}`);
    }

    console.log(`Imported ${assetNumbers.length} clients and ${categories.length} categories.`);
}

importClients().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
