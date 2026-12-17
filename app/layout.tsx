import "./globals.css";
import Script from 'next/script';
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export const metadata = {
  metadataBase: new URL('https://whoisalfaz.me'),
  title: "Alfaz Mahmud Rizve | GTM & RevOps Architect",
  description: "I engineer autonomous revenue engines — bridging SEO, high-speed Next.js web applications, and self-healing n8n RevOps pipelines for scaling brands.",
  authors: [{ name: 'Alfaz Mahmud Rizve', url: 'https://whoisalfaz.me' }],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "Alfaz Mahmud Rizve | GTM & RevOps Architect",
    description: "I engineer autonomous revenue engines — bridging SEO, high-speed Next.js web applications, and self-healing n8n RevOps pipelines for scaling brands.",
    url: 'https://whoisalfaz.me',
    siteName: 'Alfaz Mahmud Rizve',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/featured-image.png',
        width: 1200,
        height: 630,
        alt: 'Alfaz Mahmud Rizve - GTM & RevOps Architect',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Alfaz Mahmud Rizve | GTM & RevOps Architect',
    description: "I engineer autonomous revenue engines — bridging SEO, high-speed Next.js web applications, and self-healing n8n RevOps pipelines for scaling brands.",
    creator: '@whois_alfaz',
    images: ['/featured-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/logo.png',
  },
  verification: {
    other: {
      'p:domain_verify': 'fca78f63eb16c8d35cf41984af9e1441',
      'msvalidate.01': '2257E8B198B7E17F540B2AAE8678E3F1',
    },
  },
};


import LazyChatWidget from "@/components/LazyChatWidget";
import HideInAuditEmbed from "@/components/HideInAuditEmbed";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AnimationProvider } from "@/components/AnimationProvider";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "name": "Alfaz Mahmud Rizve",
      "url": "https://whoisalfaz.me",
      "image": "https://whoisalfaz.me/profile.jpg",
      "jobTitle": "GTM & RevOps Architect",
      "description": "I engineer autonomous revenue engines — bridging SEO & Organic Growth, high-speed Next.js web applications, and self-healing n8n RevOps pipelines for scaling brands and agencies.",
      "knowsAbout": [
        "SEO & Organic Growth",
        "Programmatic SEO",
        "Topical Authority Architecture",
        "Technical SEO",
        "n8n Workflow Automation",
        "Next.js Web Applications",
        "Revenue Operations (RevOps)",
        "Supabase",
        "Lead Enrichment Automation"
      ],
      "sameAs": [
        "https://www.linkedin.com/in/alfaz-mahmud-rizve/",
        "https://github.com/AlfazMahmudRizve",
        "https://x.com/whois_alfaz",
        "https://facebook.com/alfazmahmudrizve",
        "https://www.instagram.com/whois.alfaz/",
        "https://www.youtube.com/@whoisalfazz",
        "https://www.youtube.com/@alfazreviews",
        "https://www.tiktok.com/@alfaz.tech.product"
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "Alfaz Mahmud Rizve - GTM & RevOps Architect",
      "url": "https://whoisalfaz.me",
      "logo": "https://whoisalfaz.me/logo.png",
      "founder": {
        "@type": "Person",
        "name": "Alfaz Mahmud Rizve"
      },
      "contactPoint": {
        "@type": "ContactPoint",
        "email": "contact@whoisalfaz.me",
        "contactType": "customer service"
      },
      "sameAs": [
        "https://www.linkedin.com/in/alfaz-mahmud-rizve/",
        "https://github.com/AlfazMahmudRizve",
        "https://x.com/whois_alfaz",
        "https://facebook.com/alfazmahmudrizve",
        "https://www.instagram.com/whois.alfaz/",
        "https://www.youtube.com/@whoisalfazz",
        "https://www.youtube.com/@alfazreviews",
        "https://www.tiktok.com/@alfaz.tech.product"
      ]
    }
  ];

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,100..900&family=JetBrains+Mono:wght@100..800&family=Urbanist:wght@500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body
        className="bg-[var(--background)] text-[var(--foreground)] min-h-screen flex flex-col transition-colors duration-300"
        suppressHydrationWarning
      >
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <AnimationProvider>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            {/* The Navbar sits above everything. Chrome is gated off the
                bare /audit/embed/ route (fasttools.me iframe). */}
            <HideInAuditEmbed>
              <Navbar />
            </HideInAuditEmbed>

            {/* Page Content */}
            <main className="flex-grow pt-20">
              {children}
            </main>

            <HideInAuditEmbed>
              <Footer />
              {/* data-particle-hide: chat stays off the black
                  particle-morph opening screen (homepage only) */}
              <div data-particle-hide>
                <LazyChatWidget />
              </div>
            </HideInAuditEmbed>
          </AnimationProvider>
        </ThemeProvider>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-B07D59MGJ8"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-B07D59MGJ8');
          `}
        </Script>
        <Script src="https://analytics.ahrefs.com/analytics.js" data-key="9T4Utwf0yVuXOiaqomR7Bg" strategy="lazyOnload" />
      </body>
    </html>
  );
}