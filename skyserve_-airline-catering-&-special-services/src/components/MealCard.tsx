import React, { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { Meal } from '../types';
import { Info, Flame, Leaf, CheckCircle2, Plus } from 'lucide-react';

interface MealCardProps {
  meal: Meal;
  isSelected: boolean;
  onSelect: (id: number) => void;
}

export default function MealCard({ meal, isSelected, onSelect }: MealCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  
  // 3D Tilt Effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
    setIsHovered(false);
  };

  const ingredients = JSON.parse(meal.ingredients || "[]");

  return (
    <motion.div
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={() => setIsHovered(true)}
      onClick={() => onSelect(meal.id)}
      className={`relative h-[400px] w-full perspective-1000 cursor-pointer group`}
    >
      <div 
        className={`absolute inset-0 glass-card p-4 flex flex-col transition-all duration-500 ${
          isSelected ? 'border-primary ring-4 ring-primary/20' : ''
        }`}
        style={{ transform: "translateZ(50px)" }}
      >
        {/* Image Section */}
        <div className="relative h-48 w-full rounded-2xl overflow-hidden mb-4">
          <img 
            src={meal.image_url} 
            alt={meal.name} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute top-3 left-3 flex gap-2">
            {meal.category === 'vegan' && (
              <div className="p-1.5 bg-green-500/80 backdrop-blur-md text-white rounded-lg">
                <Leaf className="w-3.5 h-3.5" />
              </div>
            )}
            <div className="px-2 py-1 bg-white/80 backdrop-blur-md text-slate-900 rounded-lg text-[10px] font-bold uppercase tracking-wider">
              {meal.cuisine}
            </div>
          </div>
          <div className="absolute bottom-3 right-3 px-2 py-1 bg-primary/80 backdrop-blur-md text-white rounded-lg text-xs font-bold">
            ${meal.price}
          </div>
        </div>

        {/* Content Section */}
        <div className="flex-1 flex flex-col">
          <h3 className="text-xl font-black tracking-tight mb-1 group-hover:text-primary transition-colors">
            {meal.name}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">
            {meal.description}
          </p>

          <div className="mt-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 text-xs font-bold text-accent">
                <Flame className="w-3.5 h-3.5" />
                {meal.calories} kcal
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-primary">
                <Info className="w-3.5 h-3.5" />
                Details
              </div>
            </div>
            <div className={`p-2 rounded-xl transition-all ${isSelected ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
              {isSelected ? <CheckCircle2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            </div>
          </div>
        </div>

        {/* Hover Overlay (Ingredients/Nutrition) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          className="absolute inset-0 bg-primary/95 backdrop-blur-xl rounded-[2rem] p-6 flex flex-col text-white z-20 pointer-events-none"
        >
          <h4 className="font-black text-lg mb-4 flex items-center gap-2">
            <Utensils className="w-5 h-5" />
            Ingredients
          </h4>
          <div className="flex flex-wrap gap-2 mb-6">
            {ingredients.map((ing: string, i: number) => (
              <span key={i} className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-bold">
                {ing}
              </span>
            ))}
          </div>
          
          <h4 className="font-black text-lg mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Nutrition
          </h4>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-[10px] opacity-60 uppercase font-bold">Protein</p>
              <p className="text-lg font-black">{meal.protein}g</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] opacity-60 uppercase font-bold">Carbs</p>
              <p className="text-lg font-black">{meal.carbs}g</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] opacity-60 uppercase font-bold">Fat</p>
              <p className="text-lg font-black">{meal.fat}g</p>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

import { Utensils, TrendingUp, Clock, Plane, ShieldCheck } from 'lucide-react';
