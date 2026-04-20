// lib/services/blog/types.ts

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featured_image: string;
  author_name: string;
  author_avatar: string | null;
  category_name: string;
  vendor_type_name: string; 
  reading_time: number;
  created_at: string;
  // Câmpurile noi adăugate pentru a rezolva eroarea
  is_featured: boolean; 
  is_hero: boolean;     
}