
import React from 'react';
import { AEOScore } from '../types';

interface ScoreDisplayProps {
  score: AEOScore;
  onRefine?: () => void;
  isRefining?: boolean;
}

const ScoreDisplay: React.FC<ScoreDisplayProps> = ({ score, onRefine, isRefining }) => {
  const getScoreColor = (val: number) => {
    if (val >= 90) return 'text-emerald-500';
    if (val >= 75) return 'text-blue-500';
    if (val >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const CircleProgress = ({ value, label }: { value: number, label: string }) => (
    <div className="flex flex-col items-center">
      <div className="relative w-20 h-20 flex items-center justify-center group">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="40"
            cy="40"
            r="34"
            stroke="currentColor"
            strokeWidth="5"
            fill="transparent"
            className="text-gray-100"
          />
          <circle
            cx="40"
            cy="40"
            r="34"
            stroke="currentColor"
            strokeWidth="5"
            fill="transparent"
            strokeDasharray={2 * Math.PI * 34}
            strokeDashoffset={2 * Math.PI * 34 * (1 - value / 100)}
            strokeLinecap="round"
            className={`${getScoreColor(value)} transition-all duration-1000 ease-out`}
          />
        </svg>
        <span className={`absolute text-xl font-black ${getScoreColor(value)} tracking-tighter`}>{value}</span>
      </div>
      <span className="mt-2 text-[11px] font-bold text-gray-500 tracking-tight">{label}</span>
    </div>
  );

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 overflow-hidden relative">
      <div className="flex items-center justify-between mb-8">
        <h3 className="font-black text-xl text-gray-900 tracking-tight">AEO 분석 리포트</h3>
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
          <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Analysis Verified</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-10">
        <CircleProgress value={score.seo} label="SEO 최적화" />
        <CircleProgress value={score.aeo} label="AI 노출 지수" />
        <CircleProgress value={score.reliability} label="전문성 점수" />
      </div>

      <div className="bg-gray-50/80 rounded-2xl p-6 border border-gray-100/50 relative">
        <div className="absolute -top-3 left-6 bg-white px-3 py-1 rounded-full border border-gray-100 shadow-sm">
          <p className="text-[11px] font-black text-gray-800 flex items-center space-x-1">
            <span>💡</span>
            <span>전문가의 분석 의견</span>
          </p>
        </div>
        <p className="text-sm text-gray-600 leading-relaxed font-medium mt-2">{score.feedback}</p>
      </div>

      {onRefine && (
        <div className="mt-8">
          <button
            onClick={onRefine}
            disabled={isRefining}
            className={`w-full group relative overflow-hidden py-4 rounded-2xl font-black text-sm transition-all shadow-lg active:scale-[0.98] flex items-center justify-center space-x-3 ${
              isRefining 
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
              : 'bg-uplus-blue hover:bg-blue-700 text-white shadow-uplus-blue/20'
            }`}
          >
            {isRefining ? (
              <>
                <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-500 rounded-full animate-spin"></div>
                <span>AEO 최적화 리라이팅 중...</span>
              </>
            ) : (
              <>
                <span className="text-lg group-hover:rotate-12 transition-transform">✨</span>
                <span>AEO 최적화 리라이팅 시작</span>
              </>
            )}
            <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
          </button>
          <p className="text-[10px] text-gray-400 text-center mt-3 font-medium">
            AI 엔진 피드백을 반영하여 점수를 극대화합니다.
          </p>
        </div>
      )}
    </div>
  );
};

export default ScoreDisplay;
