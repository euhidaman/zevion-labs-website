import type { Metadata } from "next";

export const siteConfig = {
  name: "Zevion Labs",
  description:
    "Bridging the gap between GenAI and the edge: tiny generative AI and world models that run on your own hardware, with no cloud in the loop.",
  url: "https://zevionlabs.com",
  ogImage: "https://res.cloudinary.com/dieth2xb3/image/upload/v1755799085/ssimage_bxr8i6.png",
  logo: "/zevion-logo.png",
  keywords: [
    "Embedded AI",
    "Edge Intelligence",
    "Device-Native AI",
    "AI Infrastructure",
    "Offline AI",
    "Privacy-First AI",
    "Robotics AI",
    "Industrial IoT AI",
  ],
  authors: [
    {
      name: "Euhid Aman",
      url: "https://zevionlabs.com",
    },
  ],
  creator: "Zevion Labs",
  publisher: "Zevion Labs",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large" as const,
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://zevionlabs.com",
    siteName: "Zevion Labs",
    title: "Zevion Labs - Embedded Intelligence Infrastructure",
    description:
      "Bridging the gap between GenAI and the edge: tiny generative AI and world models that run on your own hardware, with no cloud in the loop.",
    images: [
      {
        url: "https://res.cloudinary.com/dieth2xb3/image/upload/v1755799085/ssimage_bxr8i6.png",
        width: 1200,
        height: 630,
        alt: "Zevion Labs - Embedded Intelligence Infrastructure",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Zevion Labs - Embedded Intelligence Infrastructure",
    description:
      "Bridging the gap between GenAI and the edge: tiny generative AI and world models that run on your own hardware, with no cloud in the loop.",
    images: ["https://res.cloudinary.com/dieth2xb3/image/upload/v1755799085/ssimage_bxr8i6.png"],
    creator: "@zevionlabs",
  },
  verification: {
    google: "your-google-verification-code",
  },
  alternates: {
    canonical: "https://zevionlabs.com",
  },
  category: "technology",
};

export const pageMetadata = {
  home: {
    title: "Zevion Labs - Making GenAI a native capability of hardware",
    description:
      "Bridging the gap between GenAI and the edge: tiny generative AI and world models that run on your own hardware, with no cloud in the loop.",
    keywords: siteConfig.keywords,
    openGraph: {
      title: "Zevion Labs - Making GenAI a native capability of hardware",
      description:
        "Bridging the gap between GenAI and the edge: tiny generative AI and world models that run on your own hardware, with no cloud in the loop.",
      url: "https://zevionlabs.com",
      type: "website",
    },
    twitter: {
      title: "Zevion Labs - Making GenAI a native capability of hardware",
      description:
        "Bridging the gap between GenAI and the edge: tiny generative AI and world models that run on your own hardware, with no cloud in the loop.",
    },
    alternates: { canonical: "https://zevionlabs.com" },
  },
  emberos: {
    title: "Ember OS - Zevion Labs",
    description:
      "AI that lives on your computer. Ember OS runs our own models on your device for Windows, macOS and Linux: fast, private, completely local, one-time price.",
    keywords: siteConfig.keywords,
    openGraph: {
      title: "Ember OS - Zevion Labs",
      description:
        "AI that lives on your computer. Ember OS runs our own models on your device for Windows, macOS and Linux: fast, private, completely local, one-time price.",
      url: "https://zevionlabs.com/ember-os",
      type: "website",
    },
    twitter: {
      title: "Ember OS - Zevion Labs",
      description:
        "AI that lives on your computer. Ember OS runs our own models on your device for Windows, macOS and Linux: fast, private, completely local, one-time price.",
    },
    alternates: { canonical: "https://zevionlabs.com/ember-os" },
  },
  platform: {
    title: "Platform - Zevion Labs",
    description:
      "Upload your data, pick your hardware and click build: get a custom model that runs on your device.",
    keywords: siteConfig.keywords,
    openGraph: {
      title: "Platform - Zevion Labs",
      description:
        "Upload your data, pick your hardware and click build: get a custom model that runs on your device.",
      url: "https://zevionlabs.com/platform",
      type: "website",
    },
    twitter: {
      title: "Platform - Zevion Labs",
      description:
        "Upload your data, pick your hardware and click build: get a custom model that runs on your device.",
    },
    alternates: { canonical: "https://zevionlabs.com/platform" },
  },
  blog: {
    title: "AI Insights & Research - Zevion Labs Blog",
    description:
      "Stay updated with the latest trends, research, and insights in embedded intelligence, edge AI, and emerging technologies.",
    keywords: [
      "AI blog",
      "embedded intelligence insights",
      "edge AI research",
      "AI trends",
      "technology insights",
      "AI articles",
      "ML engineering",
    ],
    openGraph: {
      title: "AI Insights & Research - Zevion Labs Blog",
      description:
        "Stay updated with the latest trends, research, and insights in embedded intelligence, edge AI, and emerging technologies.",
      url: "https://zevionlabs.com/blog",
      type: "website",
    },
    twitter: {
      title: "AI Insights & Research - Zevion Labs Blog",
      description:
        "Stay updated with the latest trends, research, and insights in embedded intelligence, edge AI, and emerging technologies.",
    },
    alternates: {
      canonical: "https://zevionlabs.com/blog",
    },
  },
};

export function generatePageMetadata(
  page: keyof typeof pageMetadata,
  customMetadata?: Partial<Metadata>
): Metadata {
  const baseMetadata = pageMetadata[page];

  return {
    title: baseMetadata.title,
    description: baseMetadata.description,
    keywords: baseMetadata.keywords,
    openGraph: {
      ...siteConfig.openGraph,
      ...baseMetadata.openGraph,
    },
    twitter: {
      ...siteConfig.twitter,
      ...baseMetadata.twitter,
    },
    alternates: baseMetadata.alternates,
    robots: siteConfig.robots,
    verification: siteConfig.verification,
    ...customMetadata,
  };
}

export function generateBlogPostMetadata(
  title: string,
  description: string,
  publishedTime: string,
  slug: string,
  image?: string
): Metadata {
  const blogUrl = `https://zevionlabs.com/blog/${slug}`;
  const ogImage = image || siteConfig.ogImage;

  return {
    title: `${title} - Zevion Labs Blog`,
    description,
    keywords: [
      ...siteConfig.keywords,
      "AI blog post",
      "artificial intelligence article",
      "machine learning insights",
    ],
    openGraph: {
      ...siteConfig.openGraph,
      title: `${title} - Zevion Labs Blog`,
      description,
      url: blogUrl,
      type: "article",
      publishedTime,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      ...siteConfig.twitter,
      title: `${title} - Zevion Labs Blog`,
      description,
      images: [ogImage],
    },
    alternates: {
      canonical: blogUrl,
    },
    robots: siteConfig.robots,
  };
}

export function generateBlogPostStructuredData(
  title: string,
  description: string,
  publishedTime: string,
  slug: string,
  author?: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    datePublished: publishedTime,
    dateModified: publishedTime,
    description,
    url: `https://zevionlabs.com/blog/${slug}`,
    author: {
      "@type": "Person",
      name: author || "Zevion Labs Team",
    },
    publisher: {
      "@type": "Organization",
      name: "Zevion Labs",
      logo: {
        "@type": "ImageObject",
        url: siteConfig.logo,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://zevionlabs.com/blog/${slug}`,
    },
  };
}

export const defaultMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: siteConfig.authors,
  creator: siteConfig.creator,
  publisher: siteConfig.publisher,
  robots: siteConfig.robots,
  openGraph: siteConfig.openGraph,
  twitter: siteConfig.twitter,
  verification: siteConfig.verification,
  alternates: siteConfig.alternates,
  category: siteConfig.category,
};
