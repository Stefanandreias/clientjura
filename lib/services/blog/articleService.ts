// lib/services/blog/articleService.ts
import { Article } from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;
const API_SECRET = process.env.ARTICLE_API_SECRET_KEY;

export const articleService = {
  
  /**
   * PĂSTRAT PENTRU COMPATIBILITATE (Homepage vechi)
   */
  async getLatestArticles(): Promise<Article[]> {
    try {
      const res = await fetch(`${API_BASE}/api/blog/articles/`, {
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': API_SECRET || '', 
        },
        next: { revalidate: 900, tags: ['home-articles'] },
      });

      if (!res.ok) return [];
      const data = await res.json();
      const articles = data.results || (Array.isArray(data) ? data : []);
      return articles.slice(0, 6);
    } catch (error) {
      console.error("Error fetching latest articles:", error);
      return [];
    }
  },

  /**
   * Funcția NOUĂ pentru Featured Articles.
   * Cache activat: 10 minute (600 secunde).
   */
  async getFeaturedArticles(): Promise<Article[]> {
    try {
      // Păstrăm parametrul în URL, deoarece acum Backend-ul îl folosește
      const res = await fetch(`${API_BASE}/api/blog/articles/?is_featured=true`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': API_SECRET || '', 
        },
        next: { 
          revalidate: 600, // Cache 10 minute
          tags: ['featured-articles'] 
        },
      });

      if (!res.ok) {
        console.error(`API Error: ${res.status} ${res.statusText}`);
        return [];
      }
      
      const data = await res.json();
      
      // EXTRAGEM DATELE DIRECT
      // Nu mai facem .filter() aici. Backend-ul ne-a trimis deja doar ce trebuie.
      const articles = data.results || (Array.isArray(data) ? data : []);
      
      return articles;

    } catch (error) {
      console.error("Error fetching featured articles:", error);
      return [];
    }
  }
};