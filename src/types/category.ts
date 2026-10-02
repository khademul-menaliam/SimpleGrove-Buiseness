export interface Category {
  id: string;
  slug: string;
  name: string;
  nameBn: string;
  descriptionBn: string;
  imageUrl: string;
  itemCount: number;
  featured?: boolean;
}
