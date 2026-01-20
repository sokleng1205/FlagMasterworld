
import React from 'react';
import { Country } from '../types';
import { sounds } from '../services/soundService';

interface FlagCardProps {
  country: Country;
  onClick: (country: Country) => void;
}

const FlagCard: React.FC<FlagCardProps> = ({ country, onClick }) => {
  const handleClick = () => {
    sounds.playClick();
    onClick(country);
  };

  return (
    <button
      onClick={handleClick}
      className="group relative flex flex-col items-center p-4 bg-white rounded-2xl shadow-sm border border-gray-100 transition-all hover:shadow-md hover:-translate-y-1 text-left w-full overflow-hidden"
    >
      <div className="w-full aspect-[3/2] rounded-lg overflow-hidden mb-4 bg-gray-50 border border-gray-100">
        <img
          src={`https://flagcdn.com/w320/${country.code}.png`}
          alt={`Flag of ${country.name}`}
          className="w-full h-full object-cover transition-transform group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="w-full">
        <h3 className="text-sm font-bold text-gray-900 truncate">{country.name}</h3>
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{country.capital}</p>
      </div>
      <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-gray-100/80 backdrop-blur rounded text-[10px] font-black text-gray-500 uppercase tracking-wider">
        {country.code}
      </div>
    </button>
  );
};

export default FlagCard;
