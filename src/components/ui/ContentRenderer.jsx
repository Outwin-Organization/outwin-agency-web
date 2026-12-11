import React from 'react';
import { PortableText } from '@portabletext/react';
import { urlFor } from '@/lib/sanity';

function ImageRenderer({ value }) {
  if (!value?.asset) return null;
  const src = urlFor(value).width(1200).auto('format').url();
  const alt = value.alt || '';
  return (
    <img src={src} alt={alt} className="w-full h-auto rounded-md" />
  );
}

const components = {
  types: {
    image: ImageRenderer,
  },
  marks: {
    link: ({ children, value }) => {
      const href = value?.href || '#';
      const blank = value?.blank || false;
      return (
        <a href={href} target={blank ? '_blank' : undefined} rel={blank ? 'noreferrer noopener' : undefined} className="text-primary underline">
          {children}
        </a>
      );
    },
  },
};

export default function ContentRenderer({ value }) {
  if (!value) return null;
  return (
    <PortableText value={value} components={components} />
  );
}
