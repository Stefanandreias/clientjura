// lib/services/lawyers/category-icons.ts
/**
 * Helper pentru a vedea ID-urile categoriilor și a face mapping-ul
 * Rulează acest script pentru a vedea ce ID-uri ai în DB
 */

import { getPublicTaxonomyRSC } from "./taxonomy.ssr";

/**
 * Script pentru debugging - rulează în terminal:
 * npx tsx lib/services/lawyers/category-icons.ts
 */
export async function printCategoryIds() {
  const taxonomy = await getPublicTaxonomyRSC();
  const top9 = taxonomy.categories.slice(0, 9);

  console.log("\n📋 Primele 9 categorii pentru Home page:\n");
  
  top9.forEach((cat, index) => {
    console.log(`${index + 1}. ${cat.title}`);
    console.log(`   ID: ${cat.id}`);
    console.log(`   Slug: ${cat.slug}`);
    console.log(`   → URL: /rechtsanwaelte?category=${cat.slug}\n`);
  });

  console.log("📝 Copy-paste acest template în CategoryList.tsx:\n");
  console.log("const CATEGORY_ICONS: CategoryIconMap = {");
  top9.forEach((cat) => {
    console.log(`  "${cat.id}": <${cat.title.replace(/\s+/g, "")}Icon />, // ${cat.title}`);
  });
  console.log("};\n");
}

// Uncomment pentru a rula:
// printCategoryIds().catch(console.error);
