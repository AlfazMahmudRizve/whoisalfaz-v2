import React from 'react';
import { getRecentSanityPosts, getSanityCategories } from '@/lib/sanity.client';
import AwwwardsHomepage from './AwwwardsHomepage';

export const revalidate = false;

export const metadata = {
  title: 'Alfaz Mahmud Rizve — GTM & RevOps Architect (Awwwards Prototype)',
  description: 'A high-velocity RevOps runtime portfolio: an autonomous technical pipeline where every project is an active node on a live telemetry grid.',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function DemoPage() {
  const [posts, categories] = await Promise.all([
    getRecentSanityPosts(3).catch((err) => {
      console.error('Failed to fetch Sanity posts for /demo:', err);
      return [];
    }),
    getSanityCategories().catch((err) => {
      console.error('Failed to fetch Sanity categories for /demo:', err);
      return [];
    }),
  ]);

  return <AwwwardsHomepage posts={posts || []} categories={categories || []} />;
}
