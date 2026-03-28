import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, CheckCircle2 } from 'lucide-react';

interface SeatMapProps {
  onSelect: (seat: string) => void;
  selectedSeat: string | null;
}

export default function SeatMap({ onSelect, selectedSeat }: SeatMapProps) {
  const rows = 10;
  const cols = ['A', 'B', 'C', 'D', 'E', 'F'];

  return (
    <div className="glass-card p-8 overflow-x-auto">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-xl font-black tracking-tight">Select Your Seat</h3>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-primary/20 border border-primary/30" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-primary shadow-lg shadow-primary/30" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Selected</span>
          </div>
        </div>
      </div>

      <div className="min-w-[400px] flex flex-col items-center gap-4">
        {/* Cockpit Area */}
        <div className="w-32 h-16 bg-slate-100 dark:bg-slate-800 rounded-t-full border-x border-t border-slate-200 dark:border-slate-700 flex items-center justify-center mb-8">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Cockpit</span>
        </div>

        {/* Seats Grid */}
        <div className="grid gap-6">
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <div key={rowIndex} className="flex items-center gap-4">
              <span className="w-4 text-[10px] font-black text-slate-400">{rowIndex + 1}</span>
              <div className="flex gap-2">
                {cols.map((col, colIndex) => {
                  const seatId = `${rowIndex + 1}${col}`;
                  const isSelected = selectedSeat === seatId;
                  
                  return (
                    <React.Fragment key={col}>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onSelect(seatId)}
                        className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                          isSelected 
                            ? 'bg-primary text-white shadow-lg shadow-primary/30' 
                            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:border-primary/50'
                        }`}
                      >
                        {isSelected ? <CheckCircle2 className="w-5 h-5" /> : <User className="w-4 h-4 opacity-20" />}
                      </motion.button>
                      {colIndex === 2 && <div className="w-8" />} {/* Aisle */}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Tail Area */}
        <div className="w-48 h-12 bg-slate-100 dark:bg-slate-800 rounded-b-3xl border-x border-b border-slate-200 dark:border-slate-700 mt-8" />
      </div>
    </div>
  );
}
