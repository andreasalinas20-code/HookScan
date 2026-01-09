
import React from 'react';

interface ScoreCardProps {
  label: string;
  score: number;
  maxScore?: number;
  colorClass: string;
}

const ScoreCard: React.FC<ScoreCardProps> = ({ label, score, maxScore = 10, colorClass }) => {
  const percentage = (score / maxScore) * 100;
  
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center space-y-3">
      <span className="text-slate-500 font-medium text-sm uppercase tracking-wider">{label}</span>
      <div className="relative h-24 w-24 flex items-center justify-center">
        <svg className="h-full w-full transform -rotate-90">
          <circle
            cx="48"
            cy="48"
            r="40"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-slate-100"
          />
          <circle
            cx="48"
            cy="48"
            r="40"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={2 * Math.PI * 40}
            strokeDashoffset={2 * Math.PI * 40 * (1 - score / maxScore)}
            className={`${colorClass} transition-all duration-1000 ease-out`}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute text-2xl font-bold">{score}/{maxScore}</span>
      </div>
    </div>
  );
};

export default ScoreCard;
