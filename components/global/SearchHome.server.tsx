// components/search/SearchHome.server.tsx
import { getHomeSearchDataRSC } from "@/lib/services/lawyers";
import SearchHomeClient from "./SearchHome.client";

export default async function SearchHomeServer() {
  const { cities, categories } = await getHomeSearchDataRSC();

  // Parent categories only — clean slugs for URL
  const categoryOptions = categories.map((cat) => ({
    value: cat.slug || cat.id,
    label: cat.title,
  }));

  // City options
  const cityOptions = cities.map((c) => ({ value: c, label: c }));

  return (
    <SearchHomeClient
      cities={cityOptions}
      categories={categoryOptions}
    />
  );
}