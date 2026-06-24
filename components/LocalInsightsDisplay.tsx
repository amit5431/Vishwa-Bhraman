import React from 'react';
import { LocalInsights, LocalInsightDetail } from '../types';
import { LightBulbIcon } from './icons/LightBulbIcon';
import { ShoppingBagIcon } from './icons/ShoppingBagIcon';
import { StarIcon } from './icons/StarIcon';
import { RestaurantIcon } from './icons/RestaurantIcon';
import { CalendarDaysIcon } from './icons/CalendarDaysIcon';
import { PaintBrushIcon } from './icons/PaintBrushIcon';
import { MapPinIcon } from './icons/MapPinIcon';

interface InsightCardProps {
  icon: React.ReactNode;
  category: string;
  data: LocalInsightDetail;
}

const InsightCard: React.FC<InsightCardProps> = ({ icon, category, data }) => (
  <div className="bg-white p-4 rounded-lg shadow-sm transition-transform hover:scale-105 duration-200">
    <div className="flex items-center mb-2">
      <div className="flex-shrink-0 h-8 w-8 flex items-center justify-center">{icon}</div>
      <p className="ml-2 font-semibold text-gray-500 text-sm uppercase tracking-wider">{category}</p>
    </div>
    <p className="font-bold text-gray-800">{data.title}</p>
    <p className="text-gray-600 text-sm mt-1">{data.description}</p>
  </div>
);

export const LocalInsightsDisplay: React.FC<{ insights: LocalInsights }> = ({ insights }) => {
  const insightCategories = [
    { category: "Must Visit", data: insights.mustVisitPlace, icon: <StarIcon className="h-6 w-6 text-yellow-500" /> },
    { category: "Local Highlight", data: insights.localHighlight, icon: <MapPinIcon className="h-6 w-6 text-red-500" /> },
    { category: "Must Try Food", data: insights.mustTryFood, icon: <RestaurantIcon className="h-6 w-6 text-green-500" /> },
    { category: "Unique Food", data: insights.uniqueFood, icon: <RestaurantIcon className="h-6 w-6 text-emerald-500" /> },
    { category: "ODOP", data: insights.oneDistrictOneProduct, icon: <ShoppingBagIcon className="h-6 w-6 text-blue-500" /> },
    { category: "Art & Crafts", data: insights.artAndCrafts, icon: <PaintBrushIcon className="h-6 w-6 text-purple-500" /> },
    { category: "Culture", data: insights.cultureAndTraditions, icon: <LightBulbIcon className="h-6 w-6 text-indigo-500" /> },
    { category: "Events & Festivals", data: insights.localEventsFestivals, icon: <CalendarDaysIcon className="h-6 w-6 text-pink-500" /> },
  ];

  return (
    <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
      <div className="flex items-center mb-4">
        <LightBulbIcon className="h-6 w-6 text-blue-600 mr-3" />
        <h3 className="text-xl font-bold text-blue-800">Local Insights</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {insightCategories.map(({ category, data, icon }) => (
          data && data.title && data.description ? (
            <InsightCard key={category} category={category} data={data} icon={icon} />
          ) : null
        ))}
      </div>
    </div>
  );
};