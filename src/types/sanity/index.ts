export type SanitySlug = {
  current?: string;
};

export type SanityImageAsset = {
  _id?: string;
  url?: string;
  metadata?: {
    lqip?: string;
    dimensions?: {
      width?: number;
      height?: number;
      aspectRatio?: number;
    };
  };
};

export type SanityImage = {
  asset?: SanityImageAsset;
  alt?: string;
  caption?: string;
};

export type SanityCategory = {
  _id?: string;
  title?: string;
  slug?: SanitySlug;
};

export type SanityClient = {
  _id?: string;
  name?: string;
  website?: string;
  logo?: SanityImage | string;
  categories?: SanityCategory[];
};

export type SanityProject = {
  _id?: string;
  title?: string;
  slug?: SanitySlug | string;
  excerpt?: string;
  description?: string;
  category?: SanityCategory | string;
  client?: string;
  year?: string | number;
  duration?: string;
  technologies?: string[];
  liveUrl?: string;
  caseStudy?: {
    challenge?: string;
    solution?: string;
    results?: string[];
  };
  featured?: boolean;
  publishedAt?: string;
  mainImage?: SanityImage;
  gallery?: SanityImage[];
};

export type SanityPost = {
  _id?: string;
  title?: string;
  slug?: SanitySlug | string;
  excerpt?: string;
  body?: unknown[];
  mainImage?: SanityImage;
  author?: {
    name?: string;
    bio?: string;
    image?: string;
  };
  categories?: SanityCategory[];
  publishedAt?: string;
  readingTime?: number;
};
