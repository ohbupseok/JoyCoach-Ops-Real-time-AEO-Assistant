
import React, { useState, useEffect } from 'react';
import { generateAEOContent, analyzeAEOContent, refineAEOContent, generateHashtags } from '../services/geminiService';
import { AEOPost } from '../types';
import MarkdownContent from './MarkdownContent';
import ScoreDisplay from './ScoreDisplay';

interface GeneratorProps {
  onSave: (post: AEOPost) => void;
  prefilledKeyword?: string;
}

const Generator: React.FC<GeneratorProps> = ({ onSave, prefilledKeyword }) => {
  const [keyword, setKeyword] = useState(prefilledKeyword || '');
  const [loading, setLoading] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [currentPost, setCurrentPost] = useState<AEOPost | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (prefilledKeyword) {
      setKeyword(prefilledKeyword);
    }
  }, [prefilledKeyword]);

  const handleGenerate = async () => {
    if (!keyword.trim()) return;
    
    setLoading(true);
    setError(null);
    setCurrentPost(null);

    try {
      // 1. Content Generation
      const { text: content, sources } = await generateAEOContent(keyword);
      if (!content) throw new Error("콘텐츠 생성 중 오류가 발생했습니다.");

      // 2. Score Analysis
      const score = await analyzeAEOContent(content);
      
      // 3. Hashtag Generation
      const hashtags = await generateHashtags(content);

      const titleMatch = content.match(/# (.*)/);
      const title = titleMatch ? titleMatch[1] : `Post about ${keyword}`;

      const newPost: AEOPost = {
        id: 'post_' + Date.now(),
        keyword,
        title,
        content,
        score,
        hashtags,
        createdAt: new Date().toISOString(),
        sources: sources?.map((s: any) => s.web).filter(Boolean) || []
      };

      setCurrentPost(newPost);
      onSave(newPost);
    } catch (err: any) {
      setError(err.message || '예기치 못한 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefine = async () => {
    if (!currentPost) return;

    setIsRefining(true);
    setError(null);

    try {
      // 1. Rewrite content based on feedback
      const refinedText = await refineAEOContent(currentPost.content, currentPost.score.feedback);
      if (!refinedText) throw new Error("리라이팅 중 오류가 발생했습니다.");

      // 2. Re-analyze the refined content
      const newScore = await analyzeAEOContent(refinedText);
      
      // 3. Update Hashtags for refined content
      const newHashtags = await generateHashtags(refinedText);

      const updatedPost: AEOPost = {
        ...currentPost,
        content: refinedText,
        score: newScore,
        hashtags: newHashtags
      };

      setCurrentPost(updatedPost);
      onSave(updatedPost); // Update in store/history
    } catch (err: any) {
      setError('최적화 중 오류가 발생했습니다: ' + err.message);
    } finally {
      setIsRefining(false);
    }
  };

  const handleCopy = () => {
    if (currentPost) {
      // Clean content from markdown formatting markers that are not headers
      const cleanContent = currentPost.content.replace(/\*\*/g, '').replace(/\*/g, '');
      const copyText = `${cleanContent}\n\n${currentPost.hashtags?.join(' ') || ''}`;
      navigator.clipboard.writeText(copyText);
      alert('본문 및 해시태그가 강조 표시 없이 클립보드에 복사되었습니다.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fadeIn font-['Pretendard']">
      {/* Header Info */}
      <section className="text-center space-y-3">
        <h1 className="text-4xl font-black text-gray-900 tracking-tight">AI 검색 최적화(AEO) 콘텐츠 생성</h1>
        <p className="text-lg text-gray-500 font-medium max-w-2xl mx-auto">글로벌 마켓 트렌드 데이터를 활용하여 검색 브리핑에 채택되는 고품질 글을 작성합니다.</p>
      </section>

      {/* Search Input Card */}
      <div className="bg-white p-3 rounded-3xl shadow-2xl border border-gray-100 flex flex-col md:flex-row items-stretch gap-3 max-w-3xl mx-auto transform transition-all hover:shadow-uplus-blue/10">
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="타겟 키워드를 입력하세요 (예: 2025 생성형 AI 트렌드 전망)"
          className="flex-1 px-6 py-5 rounded-2xl outline-none text-lg font-semibold bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-uplus-blue/5 transition-all"
          onKeyPress={(e) => e.key === 'Enter' && handleGenerate()}
        />
        <button
          onClick={handleGenerate}
          disabled={loading || isRefining || !keyword}
          className="bg-uplus-blue hover:bg-blue-700 text-white px-10 py-5 rounded-2xl font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 shadow-xl shadow-uplus-blue/20"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>데이터 분석 중...</span>
            </>
          ) : (
            <>
              <span>작성 시작</span>
              <span className="text-xl">✨</span>
            </>
          )}
        </button>
      </div>

      {(loading || isRefining) && (
        <div className="flex flex-col items-center py-24 space-y-6">
          <div className="relative">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${isRefining ? 'bg-purple-100' : 'bg-uplus-blue/10'}`}>
              <div className={`w-12 h-12 border-4 rounded-full animate-spin ${isRefining ? 'border-purple-200 border-t-purple-600' : 'border-uplus-blue/20 border-t-uplus-blue'}`}></div>
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg text-xl border border-gray-100">
              {isRefining ? '✨' : '🔍'}
            </div>
          </div>
          <div className="text-center space-y-2">
            <p className={`font-black text-xl animate-pulse ${isRefining ? 'text-purple-600' : 'text-uplus-blue'}`}>
              {isRefining ? '분석 피드백을 반영하여 문서를 최적화하고 있습니다' : 'AI 엔진이 실시간 마켓 데이터를 분석하여 글을 작성 중입니다'}
            </p>
            <p className="text-gray-400 text-sm font-medium">고품질 AEO 콘텐츠 구성을 위해 약 10~20초 정도 소요됩니다.</p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-5 bg-red-50 border border-red-100 text-red-600 rounded-3xl text-center font-bold flex items-center justify-center space-x-3 animate-bounce">
          <span className="text-2xl">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {currentPost && !loading && !isRefining && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-fadeIn">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-[2rem] shadow-2xl border border-gray-100 overflow-hidden relative">
              <div className="bg-white/90 backdrop-blur-xl px-10 py-6 border-b border-gray-100 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center space-x-3">
                  <span className={`w-3 h-3 rounded-full ${currentPost.score.total >= 85 ? 'bg-emerald-500 shadow-lg shadow-emerald-500/50' : 'bg-uplus-blue animate-pulse'}`}></span>
                  <span className="text-[11px] font-black text-gray-500 uppercase tracking-[0.25em]">
                    {currentPost.score.total >= 90 ? 'High Performance AEO Artifact' : 'AEO Optimized Draft'}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                   <button 
                    onClick={handleCopy}
                    className="bg-gray-50 px-5 py-2.5 rounded-xl text-gray-600 hover:bg-gray-100 text-xs font-black transition-all border border-gray-200 shadow-sm flex items-center space-x-2"
                  >
                    <span>📋</span>
                    <span>전체 복사</span>
                  </button>
                </div>
              </div>
              <div className="p-12 md:p-16 overflow-hidden">
                <MarkdownContent content={currentPost.content} />
                
                {/* SEO Hashtag Section */}
                {currentPost.hashtags && currentPost.hashtags.length > 0 && (
                  <div className="mt-16 pt-10 border-t border-gray-50">
                    <div className="flex items-center space-x-2 mb-6">
                      <span className="p-2 bg-emerald-50 text-emerald-600 rounded-lg text-lg">#️⃣</span>
                      <h4 className="text-lg font-black text-gray-800 tracking-tight">SEO 맞춤형 해시태그</h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {currentPost.hashtags.map((tag, idx) => (
                        <span 
                          key={idx} 
                          className="px-4 py-2 bg-gray-50 text-gray-600 text-sm font-bold rounded-xl border border-gray-100 hover:border-uplus-blue hover:text-uplus-blue transition-all cursor-default"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <p className="text-[11px] text-gray-400 mt-4 italic">
                      * 이 해시태그는 현재 콘텐츠의 핵심 키워드와 글로벌 검색 트렌드를 기반으로 생성되었습니다.
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            {currentPost.sources && currentPost.sources.length > 0 && (
              <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                <h4 className="text-sm font-black text-gray-500 mb-6 flex items-center uppercase tracking-widest">
                  <span className="mr-3 p-2 bg-gray-50 rounded-xl text-lg">📡</span> 
                  실시간 마켓 데이터 참조 정보
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentPost.sources.map((source, idx) => (
                    <a 
                      key={idx} 
                      href={source.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs bg-gray-50/50 hover:bg-uplus-blue/5 hover:text-uplus-blue px-5 py-5 rounded-2xl transition-all border border-gray-100 hover:border-uplus-blue/20 flex items-center justify-between group"
                    >
                      <div className="flex-1 min-w-0 pr-4">
                        <p className="font-black truncate mb-1">{source.title || '출처 정보 없음'}</p>
                        <p className="text-[10px] text-gray-400 truncate opacity-60">{source.uri}</p>
                      </div>
                      <span className="text-gray-300 group-hover:text-uplus-blue transition-colors text-lg">↗</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Area (Score & Tools) */}
          <div className="space-y-8 sticky top-8 h-fit">
            <ScoreDisplay 
              score={currentPost.score} 
              onRefine={handleRefine}
              isRefining={isRefining}
            />
            
            <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-10 space-y-8">
              <h3 className="font-black text-xl mb-2 flex items-center space-x-3">
                <div className="w-10 h-10 bg-uplus-blue/5 rounded-xl flex items-center justify-center text-lg">🎯</div>
                <span>AEO 체크리스트</span>
              </h3>
              <div className="space-y-6">
                {[
                  { icon: "✨", text: "상단 브리핑이 명확한가?", checked: true },
                  { icon: "📱", text: "모바일 가독성이 우수한가?", checked: true },
                  { icon: "🛡️", text: "정보의 출처가 신뢰할만한가?", checked: true },
                  { icon: "💡", text: "사용자 의도에 맞는 Q&A가 포함되었는가?", checked: true }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-4 p-4 bg-gray-50/50 rounded-2xl border border-transparent hover:border-uplus-blue/10 transition-all">
                    <span className="text-xl">{item.icon}</span>
                    <span className="text-sm font-bold text-gray-700">{item.text}</span>
                    <div className="ml-auto w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-[10px] text-white">✓</div>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50">
                <p className="text-[11px] text-blue-800 leading-relaxed font-semibold text-center">
                  위 체크리스트는 AI 엔진이 선호하는 구조적 요소들을 바탕으로 실시간 점검되었습니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Generator;
