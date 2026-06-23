// components/global/SearchHome.server.tsx
import { getPublicTaxonomyRSC } from "@/lib/services/lawyers";
import { getLocationSearchOptionsRSC } from "@/lib/services/locations/locations.ssr";
import SearchHomeClient, {
  type CityOption,
  type RegionOption,
  type CategoryOption,
} from "./SearchHome.client";

export default async function SearchHomeServer() {
  // Location suggestions come from the Location Registry discovery endpoint
  // (only cities/regions that have active public lawyers), NOT from
  // filter_stats.cities. Categories still come from taxonomy.
  const [taxonomy, searchOptions] = await Promise.all([
    getPublicTaxonomyRSC({ revalidate: 3600 }),
    getLocationSearchOptionsRSC(),
  ]);

  const categoryOptions: CategoryOption[] = taxonomy.categories.map((cat) => ({
    value: cat.slug || cat.id,
    label: cat.title,
  }));

  const cityOptions: CityOption[] = searchOptions.cities.map((c) => ({
    kind: "city",
    slug: c.slug,
    name: c.name,
    regionName: c.region_name,
  }));

  const regionOptions: RegionOption[] = searchOptions.regions.map((r) => ({
    kind: "region",
    slug: r.slug,
    name: r.name,
  }));

  return (
    <SearchHomeClient
      cityOptions={cityOptions}
      regionOptions={regionOptions}
      categories={categoryOptions}
    />
  );
}
