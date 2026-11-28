import React from "react";

interface ProductJsonLdProps {
  name: string;
  description: string;
  images: string[];
  price: number;
  slug: string;
  brand?: string | null;
  category: string;
  sku: string;
  isAvailable: boolean;
}

export function ProductJsonLd({
  name,
  description,
  images,
  price,
  slug,
  brand,
  category,
  sku,
  isAvailable,
}: ProductJsonLdProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    image: images.length > 0 ? images : ["/placeholder-clothing.png"],
    sku,
    category,
    brand: {
      "@type": "Brand",
      name: brand || "Preloved Curated",
    },
    itemCondition: "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      url: `https://precheck.id/katalog/${slug}`,
      priceCurrency: "IDR",
      price: price,
      availability: isAvailable
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "PreCheck Consignment",
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
