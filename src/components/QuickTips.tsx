import React from 'react';
import { Lightbulb, Info, Sprout, Droplets, ShieldCheck, Sun } from 'lucide-react';
import { motion } from 'motion/react';

const tips = [
  {
    icon: <Sprout className="text-emerald-500" size={20} />,
    title: "Soil Health",
    text: "Rotate your crops every season to prevent soil depletion and break pest cycles."
  },
  {
    icon: <Droplets className="text-blue-500" size={20} />,
    title: "Watering Wisdom",
    text: "Water your plants early in the morning or late in the evening to reduce evaporation."
  },
  {
    icon: <ShieldCheck className="text-amber-500" size={20} />,
    title: "Natural Defense",
    text: "Neem oil is a great organic way to control many common garden pests."
  },
  {
    icon: <Sun className="text-orange-500" size={20} />,
    title: "Sunlight Needs",
    text: "Most vegetable crops need at least 6-8 hours of direct sunlight daily."
  },
  {
    icon: <Info className="text-indigo-500" size={20} />,
    title: "Organic Fertilizer",
    text: "Compost provides a slow-release source of nutrients and improves soil structure."
  }
];

export const QuickTips: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-earth-900">
        <Lightbulb className="text-earth-600" size={24} />
        <h3 className="text-xl font-bold font-serif uppercase tracking-tight">Quick Farming Tips</h3>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        {tips.map((tip, index) => (
          <motion.div 
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="card-organic p-4 flex gap-4 items-start hover:border-earth-300 transition-colors"
          >
            <div className="bg-earth-50 p-2 rounded-xl shrink-0">
              {tip.icon}
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-earth-900 text-sm">{tip.title}</h4>
              <p className="text-xs text-earth-500 leading-relaxed">{tip.text}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="rounded-[32px] shadow-sm p-6 bg-earth-900 text-white border-none relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-earth-400">Did you know?</p>
          <p className="text-sm italic font-serif leading-relaxed">
            "Healthy soil contains billions of organisms in just one teaspoon, including bacteria, fungi, and earthworms."
          </p>
        </div>
        <div className="absolute -right-4 -bottom-4 opacity-10 rotate-12">
          <Sprout size={100} />
        </div>
      </div>
    </div>
  );
};
