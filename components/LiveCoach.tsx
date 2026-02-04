
import React, { useState, useRef, useEffect } from 'react';
import { connectLiveCoach } from '../services/geminiService';

const LiveCoach: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);

  // Guidelines Manual Implementation: Encode
  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  // Guidelines Manual Implementation: Decode
  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  // Guidelines Manual Implementation: Decode Audio Data
  const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const createBlob = (data: Float32Array) => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  const startSession = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      
      const sessionPromise = connectLiveCoach({
        onopen: () => {
          setIsActive(true);
          const source = inputCtx.createMediaStreamSource(stream);
          const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
          scriptProcessor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const pcmBlob = createBlob(inputData);
            sessionPromise.then((session) => {
              session.sendRealtimeInput({ media: pcmBlob });
            });
          };
          source.connect(scriptProcessor);
          scriptProcessor.connect(inputCtx.destination);
        },
        onmessage: async (message: any) => {
          const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
          if (audioData && audioContextRef.current) {
            setIsSpeaking(true);
            const ctx = audioContextRef.current;
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
            
            const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            source.connect(ctx.destination);
            source.addEventListener('ended', () => {
              sourcesRef.current.delete(source);
              if (sourcesRef.current.size === 0) setIsSpeaking(false);
            });
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += buffer.duration;
            sourcesRef.current.add(source);
          }

          if (message.serverContent?.interrupted) {
            sourcesRef.current.forEach(s => {
              try { s.stop(); } catch(e) {}
            });
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
            setIsSpeaking(false);
          }
        },
        onerror: (e: any) => {
          console.error('Live Session Error:', e);
          setIsActive(false);
        },
        onclose: () => {
          setIsActive(false);
          setIsSpeaking(false);
        },
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error('Failed to start Live Coach:', err);
      alert('마이크 권한이 필요하거나 오디오 장치에 문제가 있습니다.');
    }
  };

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    setIsActive(false);
    setIsSpeaking(false);
    sourcesRef.current.forEach(s => { try { s.stop(); } catch(e) {} });
    sourcesRef.current.clear();
  };

  useEffect(() => {
    return () => {
      stopSession();
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto flex flex-col items-center justify-center space-y-12 py-10 animate-fadeIn">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight font-['Pretendard']">JoyCoach 실시간 코칭</h2>
        <p className="text-lg text-gray-500">LG U+ 마케팅 코치 JoyCoach가 실시간 음성으로 당신의 콘텐츠 전략을 돕습니다.</p>
      </div>

      <div className="relative flex items-center justify-center">
        {/* Animated Background Orbs */}
        <div className={`absolute w-72 h-72 bg-uplus-blue/10 rounded-full blur-3xl transition-transform duration-700 ${isActive ? 'scale-150 opacity-100' : 'scale-0 opacity-0'}`}></div>
        <div className={`absolute w-48 h-48 bg-purple-500/10 rounded-full blur-2xl transition-transform duration-1000 delay-100 ${isSpeaking ? 'scale-150 animate-pulse' : 'scale-0'}`}></div>
        
        {/* Central Orb Container */}
        <div className={`relative w-56 h-56 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl ${
          isActive 
            ? isSpeaking 
              ? 'bg-uplus-blue scale-105 shadow-uplus-blue/40 ring-4 ring-white/30' 
              : 'bg-uplus-blue/90 shadow-uplus-blue/20 ring-4 ring-uplus-blue/10'
            : 'bg-gray-200 shadow-inner'
        }`}>
          {isActive ? (
            <div className="flex items-end space-x-1.5 h-12">
              {[1, 2, 3, 4, 5, 6, 7].map(i => (
                <div 
                  key={i} 
                  className={`w-2 bg-white rounded-full transition-all duration-300 ${
                    isSpeaking ? 'animate-pulse' : 'h-3 opacity-60'
                  }`}
                  style={{ 
                    height: isSpeaking ? `${Math.random() * 40 + 20}px` : '12px',
                    transitionDelay: `${i * 0.05}s`
                  }}
                ></div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <span className="text-5xl mb-2">🎙️</span>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">OFFLINE</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col items-center space-y-6">
        <button
          onClick={isActive ? stopSession : startSession}
          className={`px-12 py-6 rounded-2xl font-bold text-xl transition-all flex items-center space-x-4 shadow-xl active:scale-95 ${
            isActive 
              ? 'bg-red-500 hover:bg-red-600 text-white hover:shadow-red-500/30' 
              : 'bg-uplus-blue hover:bg-blue-700 text-white hover:shadow-uplus-blue/30'
          }`}
        >
          <span className="flex items-center space-x-2">
            {isActive ? (
              <>
                <div className="w-2.5 h-2.5 bg-white rounded-full animate-ping"></div>
                <span>세션 종료하기</span>
              </>
            ) : (
              <>
                <span className="text-2xl">✨</span>
                <span>코칭 대화 시작</span>
              </>
            )}
          </span>
        </button>
        
        <div className="h-6">
          <p className={`text-sm font-medium transition-all duration-300 ${isActive ? 'text-gray-600' : 'text-gray-400 italic'}`}>
            {isActive 
              ? isSpeaking ? "JoyCoach가 답변을 전해드리고 있습니다..." : "말씀해주세요, 듣고 있습니다."
              : "버튼을 눌러 음성 세션을 시작하세요."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-6">
        {[
          { icon: "💡", title: "질문 팁", desc: "아이폰16 신규 컬러 마케팅 문구 5개 추천해줘" },
          { icon: "📈", title: "전략 코칭", desc: "30대 직장인 타겟으로 데이터 무제한 요금제 장점 정리해줘" },
          { icon: "🎯", title: "AEO 최적화", desc: "검색 브리핑에 채택되기 위한 핵심 키워드 3개 뽑아줘" }
        ].map((item, idx) => (
          <div key={idx} className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm hover:border-uplus-blue/30 transition-colors group">
            <div className="text-3xl mb-3 group-hover:scale-110 transition-transform inline-block">{item.icon}</div>
            <p className="text-sm font-bold text-gray-800 mb-2">{item.title}</p>
            <p className="text-xs text-gray-500 leading-relaxed italic">"{item.desc}"</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LiveCoach;
