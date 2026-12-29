export const metadata = {
    title: "ROI Calculator | Real Cost of Manual Work",
    description: "Calculate exactly how much money you can save by automating your manual tasks. Find the hidden drain on your business resources.",
    alternates: {
        canonical: 'https://whoisalfaz.me/labs/roi/',
    },
    openGraph: {
        title: "ROI Calculator | Real Cost of Manual Work",
        description: "Calculate exactly how much money you can save by automating your manual tasks. Find the hidden drain on your business resources.",
        url: 'https://whoisalfaz.me/labs/roi/',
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
        images: ['/featured-image.png'],
        title: "ROI Calculator | Real Cost of Manual Work",
        description: "Calculate exactly how much money you can save by automating your manual tasks. Find the hidden drain on your business resources.",
    }
};

export default function ROILayout({ children }) {
    return <>{children}</>;
}
