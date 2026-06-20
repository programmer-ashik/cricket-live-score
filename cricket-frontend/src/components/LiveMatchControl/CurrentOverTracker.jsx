import React from 'react';
import { motion } from 'framer-motion';

export const CurrentOverTracker = ({ recentBalls }) => {
  const getBallStyle = (ball) => {
    if (ball === '4') return 'bg-emerald-600 text-white';
    if (ball === '6') return 'bg-amber-500 text-black';
    if (ball === 'W') return 'bg-red-600 text-white';
    if (ball === 'WD' || ball === 'NB') return 'bg-yellow-600 text-black';
    return 'bg-sport-card text-slate-300';
  };
  
  return (
    <div className="glass-card p-4">
      <h3 className="text-sm font-semibold text-slate-400 mb-3">CURRENT OVER</h3>
      <div className="flex gap-2 flex-wrap">
        {