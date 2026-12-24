type JsonLdObject = Record<string, unknown>;

export function organizationSchema(siteUrl: string): JsonLdObject {
  const organizationId = `${siteUrl.replace(/\/+$/, "")}/#organization`;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId,
    name: "Career Colors",
    url: siteUrl,
  };
}

export function websiteSchema(siteUrl: string): JsonLdObject {
  const organizationId = `${siteUrl.replace(/\/+$/, "")}/#organization`;
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl.replace(/\/+$/, "")}/#website`,
    name: "Career Colors",
    url: siteUrl,
    publisher: {
      "@id": organizationId,
    },
  };
}

export function personSchema(jobTitle: string): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Aastha Rajpal",
    jobTitle,
  };
}

export function serviceSchema(
  name: string,
  description: string,
  siteUrl: string
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    provider: {
      "@type": "Organization",
      name: "Career Colors",
      url: siteUrl,
    },
  };
}

export function breadcrumbSchema(
  items: Array<{ name: string; url: string }>
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
