// components/home/BlogSection.tsx
import Image from 'next/image';
import { Badge } from "@/components/ui/badge";
import { articleService } from "@/lib/services/blog/articleService";
// 1. IMPORTĂM INTERFAȚA PENTRU A REZOLVA EROAREA TYPESCRIPT
import { Article } from "@/lib/services/blog/types"; 

const BlogSection = async () => {
  // 2. APELĂM FUNCȚIA PENTRU ARTICOLE FEATURED (CEA FĂRĂ CACHE)
  const articles = await articleService.getFeaturedArticles();
  
  const BLOG_URL = "https://news.juravia.at";

  const vendorUrlMap: Record<string, string> = {
    'Lawyer': 'anwaelte',
    'Notary': 'notari',
    'Accountant': 'contabili',
    'Translator': 'traducatori'
  };

  const ImagePlaceholder = () => (
    <div className="absolute inset-0 bg-slate-100 flex items-center justify-center">
      <svg className="w-10 h-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    </div>
  );

  // Verificare de siguranță
  if (!articles || articles.length === 0) return null;

  return (
    <section className="py-8 bg-white">
      <div className="max-w-350 mx-auto px-4">
        
        {/* Header - Doar Titlul */}
        <div className="mb-4">
          <h2 className="text-xl md:text-xl font-bold text-slate-900 tracking-tight">
            Die neuesten Tipps
          </h2>
        </div>

        {/* Grid Articole */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-10">
          {/* 3. ADĂUGĂM TIPUL EXPLICIT (article: Article) */}
          {articles.map((article: Article) => {
            const vendorSlug = vendorUrlMap[article.vendor_type_name] || 'articole';
            const fullArticleUrl = `${BLOG_URL}/${vendorSlug}/${article.slug}`;
            
            return (
              <article key={article.id} className="group">
                <a 
                  href={fullArticleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block space-y-3"
                >
                  {/* CONTAINER IMAGINE STABIL */}
                  <div 
                    className="relative w-full overflow-hidden rounded-xl bg-gray-100 border border-slate-100"
                    style={{ aspectRatio: '4 / 3' }}
                  >
                    {article.featured_image ? (
                      <Image 
                        src={article.featured_image} 
                        alt={article.title} 
                        fill
                        sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 16vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        decoding="async"
                      />
                    ) : (
                      <ImagePlaceholder />
                    )}
                    
                    <div className="absolute top-3 left-3 z-10">
                      <Badge className="bg-white/95 text-slate-900 border-none shadow-sm px-3 py-1 text-[10px] font-bold rounded-full backdrop-blur-sm">
                        {article.category_name}
                      </Badge>
                    </div>
                  </div>

                  {/* INFO + TITLU */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      {/* Avatar */}
                      <div className="relative w-5 h-5 overflow-hidden rounded-full shrink-0 border border-slate-200 bg-slate-100">
                        {article.author_avatar ? (
                            <Image 
                              src={article.author_avatar} 
                              alt={article.author_name} 
                              fill
                              sizes="20px"
                              className="object-cover"
                            />
                        ) : (
                          <div className="flex w-full h-full items-center justify-center text-[8px] font-bold text-slate-400">PRO</div>
                        )}
                      </div>
                      
                      {/* Nume si Data */}
                      <div className="flex items-center gap-1 text-[11px] text-slate-700 min-w-0">
                        <span className="font-semibold truncate">{article.author_name}</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-400 shrink-0 capitalize">
                          {new Date(article.created_at).toLocaleDateString('de-AT', {
                            day: 'numeric',
                            month: 'short'
                          })}
                        </span>
                      </div>
                    </div>

                    {/* TITLU MODIFICAT */}
                    <h3 className="text-slate-900 font-medium text-sm leading-snug group-hover:underline line-clamp-2">
                      {article.title}
                    </h3>
                  </div>
                </a>
              </article>
            );
          })}
        </div>

        {/* Link Vezi Toate - Jos Stânga */}
        <div className="mt-4 flex justify-start">
          <a 
            href={BLOG_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-all flex items-center gap-1"
          >
            Alle Artikel ansehen
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>
        </div>

      </div>
    </section>
  );
};

export default BlogSection;
