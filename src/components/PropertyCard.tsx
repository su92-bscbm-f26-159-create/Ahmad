import { ArrowUpRight, Bookmark } from 'lucide-react';
import { formatArea, formatCurrency } from '../lib/data';
import type { PropertyRecord } from '../types';
import { SafeImage } from './SafeImage';

interface PropertyCardProps {
  property: PropertyRecord;
  isSaved?: boolean;
  onSelect: (property: PropertyRecord) => void;
  onToggleSave?: (property: PropertyRecord) => void;
  variant?: 'default' | 'featured';
}

export function PropertyCard({
  property,
  isSaved = false,
  onSelect,
  onToggleSave,
  variant = 'default',
}: PropertyCardProps) {
  return (
    <article
      className={`group flex flex-col bg-transparent ${
        variant === 'featured' ? 'md:col-span-2' : ''
      }`}
    >
      <div
        onClick={() => onSelect(property)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(property);
          }
        }}
        className={`relative overflow-hidden bg-[#EAEAE4] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8C7355] ${
          variant === 'featured' ? 'aspect-[16/10]' : 'aspect-[4/3]'
        }`}
      >
        <SafeImage
          src={property.imageUrl}
          alt={property.title}
          fallbackTitle={property.title}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111315]/35 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />

        {onToggleSave && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(property);
            }}
            aria-label={isSaved ? `Remove ${property.title} from shortlist` : `Save ${property.title} to shortlist`}
            className={`absolute top-4 right-4 w-10 h-10 flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#111315] text-[#F8F8F6]'
                : 'bg-[#F8F8F6]/85 text-[#111315] hover:bg-[#111315] hover:text-[#F8F8F6]'
            }`}
          >
            <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} strokeWidth={1.6} />
          </button>
        )}
      </div>

      <div className="pt-5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-4 text-[12px] text-[#5A5E63] tracking-[0.02em]">
          <span className="truncate">
            {property.location}
            <span className="mx-2 text-[#C8C8C2]" aria-hidden="true">·</span>
            {property.collection}
          </span>
          {property.status === 'sold' && (
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8C7355] shrink-0">
              Sold
            </span>
          )}
        </div>

        <button
          onClick={() => onSelect(property)}
          className="mt-2 flex items-start justify-between gap-3 text-left cursor-pointer group/title"
        >
          <h3 className="font-serif text-[26px] leading-[1.15] text-[#111315] group-hover/title:text-[#8C7355] transition-colors">
            {property.title}
          </h3>
          <ArrowUpRight
            className="w-4 h-4 mt-2 text-[#5A5E63] group-hover/title:text-[#8C7355] group-hover/title:translate-x-0.5 group-hover/title:-translate-y-0.5 transition-transform shrink-0"
            strokeWidth={1.5}
          />
        </button>

        <div className="mt-3 pt-3 border-t border-[#E4E4E0] flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <span className="font-mono text-sm font-medium text-[#111315] tabular-nums">
            {formatCurrency(property.price, property.currency)}
          </span>
          <span className="text-xs text-[#5A5E63] tabular-nums">
            {property.bedrooms} Bed
            <span className="mx-1.5 text-[#C8C8C2]" aria-hidden="true">·</span>
            {property.bathrooms} Bath
            <span className="mx-1.5 text-[#C8C8C2]" aria-hidden="true">·</span>
            {formatArea(property.areaSqFt)}
          </span>
        </div>
      </div>
    </article>
  );
}
