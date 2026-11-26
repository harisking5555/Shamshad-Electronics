import React, { useState } from 'react';
import { X, ArrowRight, CheckCircle2 } from 'lucide-react';
import { CategoryId } from '../types/store';

export type GuideType = 'ac' | 'fridge' | 'washer' | 'tv';

interface BuyingGuideModalProps {
  guideType: GuideType | null;
  onClose: () => void;
  onShopCategory: (categoryId: CategoryId) => void;
}

export const BuyingGuideModal: React.FC<BuyingGuideModalProps> = ({
  guideType,
  onClose,
  onShopCategory,
}) => {
  const [roomSqFt, setRoomSqFt] = useState(160);
  const [sunExposed, setSunExposed] = useState(false);
  const [familyMembers, setFamilyMembers] = useState(5);
  const [washerStyle, setWasherStyle] = useState<'front' | 'top'>('front');
  const [viewingFeet, setViewingFeet] = useState(9);

  if (!guideType) return null;

  const getACRecommendation = () => {
    const effectiveSqFt = sunExposed ? roomSqFt * 1.2 : roomSqFt;
    if (effectiveSqFt <= 130) return { size: '1.0 Ton DC Inverter', note: 'Ideal for compact bedrooms and study rooms up to 130 sq ft.' };
    if (effectiveSqFt <= 210) return { size: '1.5 Ton T3 DC Inverter', note: 'Best all-rounder for master bedrooms and medium lounges in peak summer.' };
    return { size: '2.0 Ton T3 Inverter', note: 'Recommended for spacious drawing rooms, halls, or sun-exposed top floors.' };
  };

  const getFridgeRecommendation = () => {
    if (familyMembers <= 3) return { size: '12 – 14 Cu. Ft. Inverter', note: 'Compact footprint with low wattage for couples or small families.' };
    if (familyMembers <= 6) return { size: '15 – 18 Cu. Ft. Double Door', note: 'Balanced freezer and fresh-zone storage for everyday family cooking.' };
    return { size: '20+ Cu. Ft. Side-by-Side', note: 'Maximum multi-zone capacity for large households and bulk storage.' };
  };

  const getTVRecommendation = () => {
    if (viewingFeet <= 6) return { size: '43" 4K Smart LED TV', note: 'Sharp pixel density for bedrooms and compact TV lounges.' };
    if (viewingFeet <= 10) return { size: '55" 4K QLED Google TV', note: 'Cinema immersion at standard Pakistani living room seating distances.' };
    return { size: '65" 4K QLED Pro TV', note: 'Large-format theater clarity for spacious lounges and halls.' };
  };

  const titles: Record<GuideType, string> = {
    ac: 'AC Tonnage Size Finder',
    fridge: 'Refrigerator Family Capacity Guide',
    washer: 'Front-Load vs Top-Load Washer Selector',
    tv: 'TV Screen Size by Viewing Distance',
  };

  const targetCategory: Record<GuideType, CategoryId> = {
    ac: 'air-conditioners',
    fridge: 'refrigerators',
    washer: 'washing-machines',
    tv: 'led-tvs',
  };

  const acRec = getACRecommendation();
  const fridgeRec = getFridgeRecommendation();
  const tvRec = getTVRecommendation();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={titles[guideType]}>
      <div className="fixed inset-0 bg-[#092E54]/55 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative z-10 w-full max-w-lg bg-white rounded-xl border border-[#E2E7EF] shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E7EF] flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-[#18212F]">{titles[guideType]}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="p-2 text-[#4B5563] hover:bg-[#F6F8FB] rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {guideType === 'ac' && (
            <>
              <div>
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span>Room Floor Area</span>
                  <span className="font-bold text-[#0E4478] tabular-nums">{roomSqFt} sq. ft.</span>
                </div>
                <input
                  type="range"
                  min={80}
                  max={360}
                  step={10}
                  value={roomSqFt}
                  onChange={(e) => setRoomSqFt(Number(e.target.value))}
                  className="w-full accent-[#0E4478]"
                />
              </div>
              <label className="flex items-center gap-3 text-sm text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sunExposed}
                  onChange={(e) => setSunExposed(e.target.checked)}
                  className="w-4 h-4 accent-[#0E4478]"
                />
                <span>Top floor or direct afternoon sunlight exposure</span>
              </label>
              <div className="p-4 rounded-lg bg-[#F6F8FB] border border-[#E2E7EF]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0F7A48] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Recommended Capacity
                </p>
                <p className="font-display font-bold text-xl text-[#0E4478] mt-1">{acRec.size}</p>
                <p className="text-xs text-[#4B5563] mt-1">{acRec.note}</p>
              </div>
            </>
          )}

          {guideType === 'fridge' && (
            <>
              <div>
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span>Household Members</span>
                  <span className="font-bold text-[#0E4478] tabular-nums">{familyMembers} People</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={10}
                  step={1}
                  value={familyMembers}
                  onChange={(e) => setFamilyMembers(Number(e.target.value))}
                  className="w-full accent-[#0E4478]"
                />
              </div>
              <div className="p-4 rounded-lg bg-[#F6F8FB] border border-[#E2E7EF]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0F7A48] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Recommended Capacity
                </p>
                <p className="font-display font-bold text-xl text-[#0E4478] mt-1">{fridgeRec.size}</p>
                <p className="text-xs text-[#4B5563] mt-1">{fridgeRec.note}</p>
              </div>
            </>
          )}

          {guideType === 'washer' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setWasherStyle('front')}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    washerStyle === 'front'
                      ? 'border-[#0E4478] bg-[#EEF3F8]'
                      : 'border-[#E2E7EF] bg-white hover:bg-[#F6F8FB]'
                  }`}
                >
                  <p className="font-semibold text-sm text-[#18212F]">Front-Load Inverter</p>
                  <p className="text-xs text-[#4B5563] mt-0.5">Heated steam + max water saving</p>
                </button>
                <button
                  type="button"
                  onClick={() => setWasherStyle('top')}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    washerStyle === 'top'
                      ? 'border-[#0E4478] bg-[#EEF3F8]'
                      : 'border-[#E2E7EF] bg-white hover:bg-[#F6F8FB]'
                  }`}
                >
                  <p className="font-semibold text-sm text-[#18212F]">Top-Load Automatic</p>
                  <p className="text-xs text-[#4B5563] mt-0.5">Zero-pressure tank compatible</p>
                </button>
              </div>
              <div className="p-4 rounded-lg bg-[#F6F8FB] border border-[#E2E7EF]">
                <p className="font-display font-bold text-base text-[#0E4478]">
                  {washerStyle === 'front'
                    ? 'Haier 9Kg Direct Motion Front-Load'
                    : 'Dawlance DWT-260 10Kg Top-Load'}
                </p>
                <p className="text-xs text-[#4B5563] mt-1">
                  {washerStyle === 'front'
                    ? 'Uses up to 45% less water and includes built-in heater for tough stain and hygiene cycles.'
                    : 'Operates reliably even on low rooftop tank water pressure and lets you add clothes mid-cycle.'}
                </p>
              </div>
            </>
          )}

          {guideType === 'tv' && (
            <>
              <div>
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span>Sofa-to-Wall Viewing Distance</span>
                  <span className="font-bold text-[#0E4478] tabular-nums">{viewingFeet} Feet</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={15}
                  step={1}
                  value={viewingFeet}
                  onChange={(e) => setViewingFeet(Number(e.target.value))}
                  className="w-full accent-[#0E4478]"
                />
              </div>
              <div className="p-4 rounded-lg bg-[#F6F8FB] border border-[#E2E7EF]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0F7A48] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Recommended Screen Size
                </p>
                <p className="font-display font-bold text-xl text-[#0E4478] mt-1">{tvRec.size}</p>
                <p className="text-xs text-[#4B5563] mt-1">{tvRec.note}</p>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => {
              const cat = targetCategory[guideType];
              onClose();
              onShopCategory(cat);
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors"
          >
            <span>View Matching Models</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
