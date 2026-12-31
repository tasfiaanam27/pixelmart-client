import HomepageContent from "@/components/homepage/HomepageContent";
import type { HomepageData } from "@/types/homepage";

// Allow this homepage to wait for its dynamic API data.
export const instant = false;

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function getHomepageData(): Promise<HomepageData> {
  const emptyData: HomepageData = {
    featuredProducts: [],
    trendingProducts: [],
    featuredCreators: [],
    customerReviews: [],
  };

  try {
    const response = await fetch(`${API_URL}/api/home`, {
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("Homepage API returned:", response.status);
      return emptyData;
    }

    const result = await response.json();

    if (!result.success || !result.data) {
      console.error("Invalid homepage API response:", result);
      return emptyData;
    }

    return result.data as HomepageData;
  } catch (error) {
    console.error("Failed to fetch homepage data:", error);
    return emptyData;
  }
}

export default async function Home() {
  const data = await getHomepageData();

  return <HomepageContent data={data} />;
}
