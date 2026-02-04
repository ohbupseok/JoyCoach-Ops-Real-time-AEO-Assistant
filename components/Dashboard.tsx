
import React, { useState, useEffect } from 'react';
import { AEOPost, AppRoute } from '../types';

interface TrendingItem {
  keyword: string;
  reason: string;
  sourceTitle?: string;
}

interface DashboardProps {
  posts: AEOPost[];
  trends: TrendingItem[];
  isTrendsLoading: boolean;
  triggerTrendFetch: () => Promise<void>;
  onNavigate: (route: AppRoute, keyword?: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  posts, 
  trends, 
  isTrendsLoading, 
  triggerTrendFetch, 
  onNavigate 
}) => {
  const [showTrendsView, setShowTrendsView] = useState(trends.length > 0 || isTrendsLoading);
  
  const avgScore = posts.length > 0 
    ? Math.round(posts.reduce((acc, p) => acc + p.score.total, 0) / posts.length) 
    : 0;

  const handleStartAnalysis = () => {
    setShowTrendsView(true);
    triggerTrendFetch();
  };

  const StatCard = ({ title, value, unit, icon, color }: { title: string, value: string | number, unit?: string, icon: string, color: string }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 transition-transform hover:scale-[1.02]">
      <div className="flex justify-between items-start mb-4">
        <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center text-2xl`}>{icon}</div>
      </div>
      <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
      <div className="flex items-baseline space-x-1">
        <h4 className="text-3xl font-bold text-gray-900">{value}</h4>
        {unit && <span className="text-gray-400 font-medium">{unit}</span>}
      </div>
    </div>
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto animate-fadeIn font-['Pretendard']">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">콘텐츠 대시보드</h2>
          <p className="text-gray-500 mt-1">JoyCoach가 실시간으로 분석한 글로벌 디지털 마켓 트렌드</p>
        </div>
        <div className="hidden md:block">
          <span className="text-xs text-gray-400 bg-white px-4 py-2 rounded-full border border-gray-100 flex items-center space-x-2">
            <span className={`w-1.5 h-1.5 rounded-full ${isTrendsLoading ? 'bg-blue-500 animate-pulse' : 'bg-green-500'}`}></span>
            <span>{isTrendsLoading ? 'AI Analysis in Progress...' : 'AI Market Engine Active'}</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="누적 생성 콘텐츠" value={posts.length} unit="건" icon="📝" color="bg-blue-50" />
        <StatCard title="평균 AEO 점수" value={avgScore} unit="점" icon="🚀" color="bg-green-50" />
        <StatCard title="AI 채택 예상 지수" value="Top 5%" icon="🏆" color="bg-purple-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm overflow-hidden flex flex-col">
          <h3 className="text-lg font-bold mb-6 flex items-center space-x-2">
            <span className="p-1.5 bg-gray-50 rounded-lg">🔥</span>
            <span>최근 생성 키워드 이력</span>
          </h3>
          <div className="space-y-4 flex-1 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
            {posts.slice(0, 10).map(post => (
              <div 
                key={post.id} 
                className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl hover:bg-uplus-blue/5 transition-all cursor-pointer group border border-transparent hover:border-uplus-blue/10"
                onClick={() => onNavigate(AppRoute.GENERATOR, post.keyword)}
              >
                <div className="flex-1 min-w-0 pr-4">
                  <p className="font-bold text-gray-800 group-hover:text-uplus-blue truncate">{post.keyword}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{new Date(post.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center space-x-4 shrink-0">
                  <div className="text-right">
                    <p className="text-sm font-black text-uplus-blue">{post.score.total}점</p>
                  </div>
                  <span className="text-gray-300 group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            ))}
            {posts.length === 0 && (
              <div className="text-center py-24 text-gray-400 bg-gray-50/30 rounded-xl border border-dashed border-gray-200">
                <span className="text-4xl block mb-2">📥</span>
                <p className="text-sm">아직 생성된 콘텐츠가 없습니다.</p>
                <button 
                  onClick={() => onNavigate(AppRoute.GENERATOR)}
                  className="mt-4 text-sm text-uplus-blue font-bold hover:underline"
                >
                  첫 콘텐츠 생성하기
                </button>
              </div>
            )}
          </div>
        </div>

        <div className={`transition-all duration-700 rounded-3xl p-8 text-white flex flex-col shadow-2xl relative overflow-hidden min-h-[450px] ${showTrendsView ? 'bg-white text-gray-900 border border-gray-100' : 'bg-gradient-to-br from-uplus-blue via-blue-700 to-blue-900'}`}>
          {!showTrendsView ? (
            <div className="flex-1 flex flex-col justify-between">
              <div>
                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-3xl mb-6 backdrop-blur-sm border border-white/10">🌍</div>
                <h3 className="text-2xl font-black mb-4 tracking-tight leading-tight">글로벌 디지털 트렌드<br/>실시간 분석 리포트</h3>
                <p className="opacity-70 text-sm leading-relaxed mb-8">
                  JoyCoach가 전 세계 뉴스, 테크 블로그, 소셜 데이터를 교차 분석하여 지금 이 순간 가장 뜨거운 'AEO 마케팅 키워드'를 제안합니다. 시장 전체의 흐름을 읽고 콘텐츠를 선점하세요.
                </p>
              </div>
              <button 
                onClick={handleStartAnalysis}
                className="group bg-white text-uplus-blue font-black px-8 py-4 rounded-2xl w-full hover:bg-gray-50 transition-all shadow-xl shadow-blue-900/40 active:scale-[0.98] flex items-center justify-center space-x-2"
              >
                <span>전체 시장 트렌드 분석 시작</span>
                <span className="group-hover:translate-x-1 transition-transform">✨</span>
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col animate-fadeIn">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-3">
                  <span className="relative flex h-3 w-3">
                    <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${isTrendsLoading ? 'animate-ping bg-blue-500' : 'bg-green-500'}`}></span>
                    <span className={`relative inline-flex rounded-full h-3 w-3 ${isTrendsLoading ? 'bg-blue-500' : 'bg-green-500'}`}></span>
                  </span>
                  <h3 className="text-xl font-black text-uplus-blue">실시간 글로벌 분석</h3>
                </div>
                {!isTrendsLoading && (
                  <button 
                    onClick={() => setShowTrendsView(false)} 
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-200 transition-colors"
                  >✕</button>
                )}
              </div>

              {isTrendsLoading ? (
                <div className="flex-1 flex flex-col items-center justify-center space-y-4 py-10">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-uplus-blue/10 border-t-uplus-blue rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center text-xl">🚀</div>
                  </div>
                  <div className="text-center">
                    <p className="text-uplus-blue font-bold animate-pulse">글로벌 테크 데이터를 수집하고 있습니다...</p>
                    <p className="text-xs text-gray-400 mt-1">Google Search를 통한 전체 시장 트렌드 크롤링 중</p>
                    <p className="text-[10px] text-gray-300 mt-4 italic">다른 메뉴로 이동해도 분석은 멈추지 않습니다.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                  {trends.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => onNavigate(AppRoute.GENERATOR, item.keyword)}
                      className="w-full text-left p-5 bg-blue-50/50 hover:bg-uplus-blue/5 rounded-2xl transition-all border border-blue-100/50 hover:border-uplus-blue/20 group animate-slideUp"
                      style={{ animationDelay: `${idx * 0.1}s` }}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-uplus-blue font-black text-base group-hover:underline">#{item.keyword}</span>
                        <span className="text-[10px] bg-uplus-blue text-white px-2 py-0.5 rounded-full font-bold tracking-tighter">GLOBAL HOT</span>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed mb-2 font-medium">{item.reason}</p>
                      {item.sourceTitle && (
                        <div className="flex items-center text-[10px] text-gray-400 bg-white/80 p-1.5 rounded-lg border border-gray-100">
                          <span className="mr-1">📡</span>
                          <span className="truncate italic">소스: {item.sourceTitle}</span>
                        </div>
                      )}
                    </button>
                  ))}
                  <button 
                    onClick={triggerTrendFetch}
                    className="w-full py-3 text-xs text-gray-400 font-bold hover:text-uplus-blue transition-colors border-t border-gray-100 mt-2"
                  >
                    🔄 시장 트렌드 다시 분석하기
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
