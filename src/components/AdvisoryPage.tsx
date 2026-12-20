import { ArrowRight } from 'lucide-react';
import { ESTORA_IMAGES } from '../lib/data';
import type { AppView } from '../types';
import { SafeImage } from './SafeImage';

interface AdvisoryPageProps {
  onNavigate: (view: AppView) => void;
}

export function AdvisoryPage({ onNavigate }: AdvisoryPageProps) {
  return (
    <div className="min-h-screen bg-[#F8F8F6] pt-28 md:pt-36 pb-24">
      <div className="max-w-[1320px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8C7355]">
                Private Advisory
              </p>
              <h1 className="font-serif text-[clamp(2.4rem,4.4vw,3.8rem)] leading-[1.06] text-[#111315] mt-3">
                Stewardship for rare architectural property.
              </h1>
              <p className="text-[15px] text-[#5A5E63] leading-[1.8] mt-6 max-w-lg">
                ESTORA operates as a discreet digital brokerage linking private principals,
                architectural estates, and family offices. Rather than volume listings, we focus on
                residences of lasting material and geographic merit.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <button
                onClick={() => onNavigate('residences')}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#26292E] transition-colors cursor-pointer"
              >
                Explore Portfolio
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onNavigate('submit')}
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#111315] text-[#111315] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#111315] hover:text-[#F8F8F6] transition-colors cursor-pointer"
              >
                Submit a Mandate
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto min-h-[380px] overflow-hidden bg-[#EAEAE4]">
            <SafeImage
              src={ESTORA_IMAGES.interiorKitchen}
              alt="ESTORA architectural interior"
              fallbackTitle="ESTORA Advisory"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="mt-24 pt-12 border-t border-[#E4E4E0] grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <p className="font-mono text-xs text-[#8C7355]">01.</p>
            <h2 className="font-serif text-2xl text-[#111315] mt-3">Acquisition Advisory</h2>
            <p className="text-sm text-[#5A5E63] leading-relaxed mt-3">
              Curated shortlists, multi-currency valuation comparisons, and direct viewing
              scheduling without public broker friction.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-[#8C7355]">02.</p>
            <h2 className="font-serif text-2xl text-[#111315] mt-3">Seller Representation</h2>
            <p className="text-sm text-[#5A5E63] leading-relaxed mt-3">
              Controlled editorial presentation for owners and developers seeking qualified,
              verified international inquiries.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-[#8C7355]">03.</p>
            <h2 className="font-serif text-2xl text-[#111315] mt-3">Compliance & Review</h2>
            <p className="text-sm text-[#5A5E63] leading-relaxed mt-3">
              Every listing submission is verified by brokerage administrators before appearing in
              the public portfolio.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
