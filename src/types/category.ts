export interface SubCategory {
  id: string;
  slug: string;
  name: string;
  nameBn?: string;
  description?: string;
  descriptionBn?: string;
  itemCount?: number;
  status?: "active" | "upcoming";
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  nameBn?: string;
  description?: string;
  descriptionBn?: string;
  imageUrl: string;
  icon?: string;
  itemCount: number;
  featured?: boolean;
  showInFooter?: boolean;
  status: "active" | "upcoming";
  subcategories: SubCategory[];
}

