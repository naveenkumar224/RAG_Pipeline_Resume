import React from 'react';

export default function RankBadge({ rank }: { rank: number }) {
  const isTop = rank <= 3;
  const classes = `inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold ${isTop ? 'bg-gradient-to-r from-primary to-accent text-white' : 'bg-gray-700 text-white/90'}`;
  return <span className={classes}>#{rank}</span>;
}
