
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Generator from './components/Generator';
import LiveCoach from './components/LiveCoach';
import { useMockStore } from './store/mockStore';
import { AppRoute } from './types';

const App: React.FC = () => {
  const { 
    posts, 
    user, 
    savePost, 
    login, 
    logout, 
    deletePost,
    trends,
    isTrendsLoading,
    triggerTrendFetch
  } = useMockStore();
  
  const [activeRoute, setActiveRoute] = useState<AppRoute>(AppRoute.DASHBOARD);
  const [email, setEmail] = useState('');
  const [prefilledKeyword, setPrefilledKeyword] = useState<string | undefined>(undefined);

  const handleNavigate = (route: AppRoute, keyword?: string) => {
    setPrefilledKeyword(keyword);
    setActiveRoute(route);
  };

  // Simple Auth View
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6 font-['Pretendard']">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-gray-100 p-10 transform transition-all hover:scale-[1.01]">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-uplus-blue rounded-2xl flex items-center justify-center text-white text-4xl font-black mx-auto mb-6 shadow-lg shadow-uplus-blue/20">J</div>
            <h1 className="text-3xl font-black text-uplus-blue mb-2 tracking-tight">JoyCoach Ops</h1>
            <p className="text-gray-500 font-medium">콘텐츠 마케팅 AEO 자동화 시스템</p>
          </div>
          
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">이메일 계정</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-5 py-4 rounded-xl border border-gray-200 outline-none focus:border-uplus-blue focus:ring-4 focus:ring-uplus-blue/5 transition-all text-lg"
                placeholder="marketing@example.com"
                onKeyPress={(e) => e.key === 'Enter' && login(email || 'demo@example.com')}
              />
            </div>
            <button 
              onClick={() => login(email || 'demo@example.com')}
              className="w-full bg-uplus-blue hover:bg-blue-700 text-white font-bold py-5 rounded-xl transition-all shadow-xl shadow-uplus-blue/20 active:scale-[0.98]"
            >
              로그인하기
            </button>
          </div>
          
          <div className="mt-10 pt-8 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400 font-medium">
              AEO 최적화 전문가 전용 서비스입니다.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeRoute) {
      case AppRoute.DASHBOARD:
        return (
          <Dashboard 
            posts={posts} 
            trends={trends}
            isTrendsLoading={isTrendsLoading}
            triggerTrendFetch={triggerTrendFetch}
            onNavigate={handleNavigate} 
          />
        );
      case AppRoute.GENERATOR:
        return <Generator onSave={savePost} prefilledKeyword={prefilledKeyword} />;
      case AppRoute.LIVE_COACH:
        return <LiveCoach />;
      case AppRoute.HISTORY:
        return (
          <div className="max-w-5xl mx-auto animate-fadeIn">
            <h2 className="text-3xl font-bold mb-8 font-['Pretendard']">생성 이력 관리</h2>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-gray-50/80 backdrop-blur-sm sticky top-0 border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">키워드</th>
                      <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">AEO 점수</th>
                      <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">작성일</th>
                      <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">액션</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {posts.map(post => (
                      <tr key={post.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-5">
                          <p className="font-bold text-gray-800 mb-1 group-hover:text-uplus-blue cursor-pointer" onClick={() => handleNavigate(AppRoute.GENERATOR, post.keyword)}>{post.keyword}</p>
                          <p className="text-xs text-gray-400 truncate max-w-xs">{post.title}</p>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center space-x-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-uplus-blue"></div>
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                              post.score.total >= 80 ? 'bg-green-100 text-green-700' : 
                              post.score.total >= 60 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {post.score.total}점
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-sm text-gray-500 font-medium">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-5">
                          <button 
                            onClick={() => deletePost(post.id)}
                            className="text-gray-300 hover:text-red-500 transition-colors"
                            title="삭제"
                          >
                            <span className="text-xl">🗑️</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                    {posts.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-24 text-center text-gray-400 bg-gray-50/30">
                          <div className="flex flex-col items-center">
                            <span className="text-4xl mb-4">📭</span>
                            <p className="font-medium">데이터가 없습니다.</p>
                            <button 
                              onClick={() => setActiveRoute(AppRoute.GENERATOR)}
                              className="mt-4 text-uplus-blue font-bold text-sm hover:underline"
                            >
                              첫 콘텐츠 생성하기
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      case AppRoute.SETTINGS:
        return (
          <div className="max-w-2xl mx-auto bg-white rounded-3xl p-10 shadow-sm border border-gray-100 animate-fadeIn">
            <h2 className="text-2xl font-bold mb-8">서비스 설정</h2>
            <div className="space-y-8">
              <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-bold text-uplus-blue">AEO 로직 최신 버전</p>
                  <span className="bg-uplus-blue text-white text-[10px] px-2 py-0.5 rounded-full">ACTIVE</span>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">v3.6.0 (글로벌 마켓 트렌드 영속 분석 파이프라인 최적화 포함)</p>
              </div>
              
              <div className="space-y-2">
                {[
                  { label: "실시간 검색 엔진 연동 (Google Search)", enabled: true },
                  { label: "음성 인식(STT) 가속화 모드", enabled: true },
                  { label: "자동 데이터 백업", enabled: true },
                  { label: "실시간 콘텐츠 점수 분석기", enabled: true }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between py-4 border-b border-gray-50 last:border-0">
                    <span className="font-semibold text-gray-700">{item.label}</span>
                    <div className={`w-12 h-6 rounded-full relative transition-colors ${item.enabled ? 'bg-uplus-blue' : 'bg-gray-200'}`}>
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${item.enabled ? 'right-1' : 'left-1'}`}></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-6">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-500">API 연결 상태</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs font-bold text-green-600">안정적 (Stable)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Layout 
      activeRoute={activeRoute} 
      onNavigate={handleNavigate} 
      userEmail={user.email}
      onLogout={logout}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
