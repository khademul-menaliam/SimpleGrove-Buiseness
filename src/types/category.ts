export type CategoryStatus = "active" | "upcoming" | "inactive";

export interface SubCategory {
  id: string;
  slug: string;
  name: string;
  description?: string;
  itemCount?: number;
  status?: CategoryStatus;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description?: string;
  imageUrl: string;
  icon?: string;
  itemCount: number;
  featured?: boolean;
  showInFooter?: boolean;
  status: CategoryStatus;
  subcategories: SubCategory[];
}

