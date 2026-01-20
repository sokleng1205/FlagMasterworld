
import React, { useState, useMemo, useEffect } from 'react';
import { COUNTRIES, REGIONS, REGION_MAPPING } from '../constants';
import { Country } from '../types';
import FlagCard from './FlagCard';
import { getCountryFunFact, getDeepLearningDetails } from '../services/geminiService';

const LearningHub: React.FC = () => {
  const [search, setSearch] = useState('');
  const [activeRegion, setActiveRegion] = useState('ទាំងអស់');
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [funFact, setFunFact] = useState<string>('');
  const [deepDive, setDeepDive] = useState<{ history: string, meaning: string } | null>(null);
  const [isLoadingFact, setIsLoadingFact] = useState(false);
  const [isFullScreenFlag, setIsFullScreenFlag] = useState(false);

  const filteredCountries = useMemo(() => {
    return COUNTRIES.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                           c.capital.toLowerCase().includes(search.toLowerCase());
      const mappedRegion = REGION_MAPPING[c.region] || c.region;
      const matchesRegion = activeRegion === 'ទាំងអស់' || mappedRegion === activeRegion;
      return matchesSearch && matchesRegion;
    });
  }, [search, activeRegion]);

  useEffect(() => {
    if (selectedCountry) {
      setIsLoadingFact(true);
      setFunFact('');
      setDeepDive(null);
      
      const fetchFact = async () => {
        const fact = await getCountryFunFact(selectedCountry.name);
        setFunFact(fact);
        const details = await getDeepLearningDetails(selectedCountry.name);
        setDeepDive(details);
        setIsLoadingFact(false);
      };
      
      fetchFact();
    }
  }, [selectedCountry]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 font-khmer">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-1">មជ្ឈមណ្ឌលសិក្សា</h2>
        <p className="text-sm text-gray-500">ស្វែងយល់ និងស្ទាត់ជំនាញភូមិសាស្ត្រពិភពលោក។</p>
      </div>

      <div className="sticky top-4 z-10 space-y-4 mb-8 bg-white/80 backdrop-blur-md p-2 rounded-2xl border border-gray-100 shadow-sm">
        <div className="relative">
          <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
          <input
            type="text"
            placeholder="ស្វែងរកប្រទេស ឬទីក្រុងហ្លួង..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-gray-50 border-none rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm font-medium"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {REGIONS.map(region => (
            <button
              key={region}
              onClick={() => setActiveRegion(region)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                activeRegion === region 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
                : 'bg-white text-gray-500 border border-gray-100 hover:border-gray-200'
              }`}
            >
              {region}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {filteredCountries.map(country => (
          <FlagCard 
            key={country.code} 
            country={country} 
            onClick={setSelectedCountry} 
          />
        ))}
        {filteredCountries.length === 0 && (
          <div className="col-span-full py-20 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-map-marker-alt text-gray-300 text-2xl"></i>
            </div>
            <p className="text-gray-400 font-medium">រកមិនឃើញប្រទេសដែលត្រូវនឹងការស្វែងរករបស់អ្នកទេ។</p>
          </div>
        )}
      </div>

      {selectedCountry && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm transition-all animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-t-[2.5rem] sm:rounded-[2.5rem] p-6 max-h-[90vh] overflow-y-auto shadow-2xl animate-in slide-in-from-bottom duration-500">
            <div className="flex justify-center mb-6">
              <div className="w-12 h-1.5 bg-gray-200 rounded-full sm:hidden"></div>
            </div>

            <div className="flex items-start justify-between mb-6">
              <div>
                <span className="inline-block px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-wider rounded-full mb-2">
                  {REGION_MAPPING[selectedCountry.region] || selectedCountry.region}
                </span>
                <h3 className="text-3xl font-extrabold text-gray-900 leading-tight">
                  {selectedCountry.name} {selectedCountry.emoji}
                </h3>
              </div>
              <button 
                onClick={() => setSelectedCountry(null)}
                className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div 
              className="relative w-full aspect-[3/2] rounded-3xl overflow-hidden mb-8 shadow-inner bg-gray-100 group cursor-zoom-in"
              onClick={() => setIsFullScreenFlag(true)}
            >
              <img 
                src={`https://flagcdn.com/w640/${selectedCountry.code}.png`} 
                alt={`Flag of ${selectedCountry.name}`}
                className="w-full h-full object-cover transition-transform group-hover:scale-105"
              />
              <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur px-3 py-1 rounded-lg text-[10px] font-bold text-gray-700 shadow-sm border border-white/50">
                ចុចដើម្បីពង្រីក
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">ទីក្រុងហ្លួង</p>
                <p className="text-lg font-bold text-gray-800">{selectedCountry.capital}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">រូបិយប័ណ្ណ</p>
                <p className="text-lg font-bold text-gray-800">{selectedCountry.currency}</p>
              </div>
            </div>

            <div className="space-y-6">
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <i className="fas fa-sparkles text-amber-500"></i>
                  <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider">ព័ត៌មានរហ័ស</h4>
                </div>
                <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-4 italic text-gray-700">
                  {isLoadingFact ? (
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                    </div>
                  ) : (
                    <p className="text-lg font-medium">"{funFact}"</p>
                  )}
                </div>
              </section>

              {deepDive && (
                <>
                  <section>
                    <div className="flex items-center gap-2 mb-2">
                      <i className="fas fa-history text-blue-500 text-sm"></i>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">ប្រវត្តិសង្ខេប</h4>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{deepDive.history}</p>
                  </section>
                  <section>
                    <div className="flex items-center gap-2 mb-2">
                      <i className="fas fa-flag text-red-500 text-sm"></i>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">អត្ថន័យទង់ជាតិ</h4>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{deepDive.meaning}</p>
                  </section>
                </>
              )}
            </div>
            
            <div className="mt-10 pb-4">
              <button 
                onClick={() => setSelectedCountry(null)}
                className="w-full bg-gray-900 text-white font-bold py-4 rounded-2xl shadow-xl shadow-gray-200 active:scale-95 transition-all"
              >
                យល់ព្រម
              </button>
            </div>
          </div>
        </div>
      )}

      {isFullScreenFlag && selectedCountry && (
        <div 
          className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-4 animate-in fade-in zoom-in duration-300"
          onClick={() => setIsFullScreenFlag(false)}
        >
          <button className="absolute top-8 right-8 text-white text-2xl">
            <i className="fas fa-times"></i>
          </button>
          <div className="w-full max-w-5xl h-auto flex flex-col items-center">
            <img 
              src={`https://flagcdn.com/w2560/${selectedCountry.code}.png`} 
              alt={`Large Flag of ${selectedCountry.name}`}
              className="w-full max-h-[80vh] object-contain shadow-2xl"
            />
            <h3 className="mt-8 text-white text-3xl font-black uppercase tracking-widest">{selectedCountry.name}</h3>
          </div>
        </div>
      )}
    </div>
  );
};

export default LearningHub;
