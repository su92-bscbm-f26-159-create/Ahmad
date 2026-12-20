import { useMemo } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { toUsdEquivalent } from '../lib/data';
import {
  COLLECTIONS,
  PROPERTY_TYPES,
  type CollectionName,
  type PropertyFilterState,
  type PropertyRecord,
  type PropertyType,
} from '../types';
import { PropertyCard } from './PropertyCard';

interface ResidencesPageProps {
  properties: PropertyRecord[];
  usingPreviewData: boolean;
  isLoading: boolean;
  savedIds: Set<string>;
  filters: PropertyFilterState;
  onChangeFilters: (next: PropertyFilterState) => void;
  onSelectProperty: (property: PropertyRecord) => void;
  onToggleSave: (property: PropertyRecord) => void;
}

export function ResidencesPage({
  properties,
  usingPreviewData,
  isLoading,
  savedIds,
  filters,
  onChangeFilters,
  onSelectProperty,
  onToggleSave,
}: ResidencesPageProps) {
  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    const list = properties.filter((p) => {
      if (filters.collection !== 'All' && p.collection !== filters.collection) return false;
      if (filters.propertyType !== 'All' && p.propertyType !== filters.propertyType) return false;
      if (filters.minBeds > 0 && p.bedrooms < filters.minBeds) return false;
      if (filters.maxPrice !== null && toUsdEquivalent(p.price, p.currency) > filters.maxPrice) {
        return false;
      }
      if (query) {
        const hay = `${p.title} ${p.location} ${p.city} ${p.country} ${p.collection} ${p.propertyType} ${p.architect ?? ''}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (filters.sortBy === 'price-desc') {
        return toUsdEquivalent(b.price, b.currency) - toUsdEquivalent(a.price, a.currency);
      }
      if (filters.sortBy === 'price-asc') {
        return toUsdEquivalent(a.price, a.currency) - toUsdEquivalent(b.price, b.currency);
      }
      if (filters.sortBy === 'area-desc') {
        return b.areaSqFt - a.areaSqFt;
      }
      return Number(b.featured) - Number(a.featured);
    });
  }, [properties, filters]);

  const hasActiveFilters =
    filters.search !== '' ||
    filters.collection !== 'All' ||
    filters.propertyType !== 'All' ||
    filters.minBeds > 0 ||
    filters.maxPrice !== null;

  const resetFilters = () =>
    onChangeFilters({
      search: '',
      collection: 'All',
      propertyType: 'All',
      minBeds: 0,
      maxPrice: null,
      sortBy: 'featured',
    });

  return (
    <div className="min-h-screen bg-[#F8F8F6] pt-28 md:pt-36 pb-24">
      <div className="max-w-[1320px] mx-auto px-6 md:px-10">
        {/* Header */}
        <div className="pb-10 border-b border-[#E4E4E0] flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8C7355]">
              Global Portfolio
              {usingPreviewData && (
                <span className="ml-2 text-[#5A5E63] normal-case tracking-normal">
                  · Portfolio Preview
                </span>
              )}
            </p>
            <h1 className="font-serif text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.08] text-[#111315] mt-2">
              Available Residences
            </h1>
          </div>
          <p className="text-sm text-[#5A5E63] tabular-nums">
            Showing <span className="text-[#111315] font-medium">{filtered.length}</span> of{' '}
            {properties.length} properties
          </p>
        </div>

        {/* Filter Controls */}
        <div className="py-8 border-b border-[#E4E4E0] space-y-6">
          {/* Collection Underline Tabs */}
          <div className="flex items-center gap-6 overflow-x-auto pb-1">
            {(['All', ...COLLECTIONS] as (CollectionName | 'All')[]).map((col) => {
              const active = filters.collection === col;
              return (
                <button
                  key={col}
                  onClick={() => onChangeFilters({ ...filters, collection: col })}
                  className={`relative pb-2 text-xs font-medium tracking-[0.06em] uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active ? 'text-[#111315]' : 'text-[#5A5E63] hover:text-[#111315]'
                  }`}
                >
                  {col}
                  {active && <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#8C7355]" />}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 relative">
              <Search className="w-4 h-4 text-[#5A5E63] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
                placeholder="Search location, city, architect..."
                className="w-full h-11 pl-10 pr-4 bg-white border border-[#E4E4E0] text-sm text-[#111315] placeholder:text-[#5A5E63]/70 focus:outline-none focus:border-[#111315] transition-colors"
              />
            </div>

            <div className="lg:col-span-2">
              <select
                value={filters.propertyType}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    propertyType: e.target.value as PropertyType | 'All',
                  })
                }
                aria-label="Property type"
                className="w-full h-11 px-3.5 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315] cursor-pointer"
              >
                <option value="All">All Types</option>
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={filters.minBeds}
                onChange={(e) =>
                  onChangeFilters({ ...filters, minBeds: Number(e.target.value) })
                }
                aria-label="Minimum bedrooms"
                className="w-full h-11 px-3.5 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315] cursor-pointer"
              >
                <option value={0}>Any Bedrooms</option>
                <option value={3}>3+ Bedrooms</option>
                <option value={4}>4+ Bedrooms</option>
                <option value={5}>5+ Bedrooms</option>
                <option value={6}>6+ Bedrooms</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={filters.maxPrice ?? ''}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    maxPrice: e.target.value ? Number(e.target.value) : null,
                  })
                }
                aria-label="Maximum price"
                className="w-full h-11 px-3.5 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315] cursor-pointer"
              >
                <option value="">Any Price (USD)</option>
                <option value={12000000}>Up to $12M</option>
                <option value={16000000}>Up to $16M</option>
                <option value={20000000}>Up to $20M</option>
                <option value={30000000}>Up to $30M</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    sortBy: e.target.value as PropertyFilterState['sortBy'],
                  })
                }
                aria-label="Sort residences"
                className="w-full h-11 px-3.5 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315] cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="area-desc">Largest Interior</option>
              </select>
            </div>
          </div>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C7355] hover:text-[#111315] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset all filters
            </button>
          )}
        </div>

        {/* Grid / Loading / Empty */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14 mt-12">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[4/3] bg-[#EAEAE4]" />
                <div className="h-3 w-36 bg-[#EAEAE4] mt-5" />
                <div className="h-7 w-56 bg-[#EAEAE4] mt-2.5" />
                <div className="h-4 w-full bg-[#EAEAE4] mt-4" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-24 text-center max-w-md mx-auto">
            <h2 className="font-serif text-3xl text-[#111315]">No matching residences</h2>
            <p className="text-sm text-[#5A5E63] leading-relaxed mt-3">
              Adjust your search location, collection, or price threshold to explore the rest of the
              portfolio.
            </p>
            <button
              onClick={resetFilters}
              className="mt-7 px-6 py-3 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#26292E] transition-colors cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14 mt-12">
            {filtered.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isSaved={savedIds.has(property.id)}
                onSelect={onSelectProperty}
                onToggleSave={onToggleSave}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
