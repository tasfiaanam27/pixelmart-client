export interface HomepageSeller {
  id: string;
  name: string;
  image: string;
}

export interface HomepageProduct {
  _id: string;
  name: string;
  description: string;
  category: string;
  assetType: string;
  thumbnail: string;
  price: number;
  discountPrice?: number;
  averageRating: number;
  reviewCount: number;
  totalSales: number;
  seller: HomepageSeller;
}

export interface HomepageCreator {
  id: string;
  name: string;
  image: string;
  publishedProductCount: number;
}

export interface HomepageReview {
  id: string;
  reviewer: {
    id: string;
    name: string;
    image: string;
  };
  rating: number;
  comment: string;
  product: {
    id: string;
    name: string;
    thumbnail: string;
  };
  createdAt: string;
}

export interface HomepageData {
  featuredProducts: HomepageProduct[];
  trendingProducts: HomepageProduct[];
  featuredCreators: HomepageCreator[];
  customerReviews: HomepageReview[];
}