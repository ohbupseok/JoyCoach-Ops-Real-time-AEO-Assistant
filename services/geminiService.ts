
import { GoogleGenAI, Type, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const AEO_SYSTEM_PROMPT = `
당신은 전문 AEO(AI 검색 최적화) 및 SEO 콘텐츠 전략가입니다.
사용자가 제공하는 [키워드]를 바탕으로, 아래의 [AEO 구조화 가이드라인]을 엄격히 준수하여 블로그 포스팅을 작성하세요.
실시간 검색 결과(Google Search)를 적극 활용하여 가장 최신의 정보를 포함하세요.

# 강조 및 스타일 가이드라인 (중요):
- 본문 내에서 **굵게(Bold)** 처리나 *기울임(Italic)* 처리를 절대 사용하지 마세요.
- 모든 텍스트는 복사하여 다른 플랫폼(블로그, CMS 등)에 붙여넣기 가장 편한 형태인 '일반 텍스트'로 작성하세요.
- 오직 제목(H1)과 소제목(H2, H3)으로만 구조를 잡으세요.

# AEO 구조화 가이드라인:
1. **AI 브리핑 섹션**: 최상단에 3~5개 핵심 요약 (정보 밀도 높게).
2. **구조적 헤더(H2, H3)**: 명확하고 매력적인 소제목.
3. **전문성(E-E-A-T)**: 전문가의 팁, 체크리스트, 실제 사례 포함.
4. **Q&A 섹션**: 사용자 예상 질문 1개와 직접적인 답변.
5. **멀티미디어 가이드**: [이미지 추천] 태그 포함.

# Output Format (Markdown):
- # [제목]
- ## [AI Search Briefing]
- ## [본문]
- > [Expert's Tip]
- ## [Q&A]
- ## [Conclusion]

반드시 한국어로 작성하며, 전문적이고 신뢰성 있는 톤앤매너를 유지하세요.
`;

const SCORE_SYSTEM_PROMPT = `
당신은 콘텐츠 분석 전문가입니다. 주어진 마크다운 콘텐츠를 AEO(AI Engine Optimization) 가이드라인에 따라 평가하고 0~100점 사이의 점수를 부여하세요.
평가 항목:
1. SEO (검색 엔진 최적화 점수)
2. AEO (AI 브리핑 채택 가능성 보장 점수)
3. Reliability (신뢰성 및 전문성 점수)

JSON 형식으로만 응답하세요.
`;

const REFINE_SYSTEM_PROMPT = `
당신은 콘텐츠 최적화 전문가입니다. 제공된 [원본 콘텐츠]와 [분석 피드백]을 바탕으로, AEO 점수를 극대화할 수 있도록 콘텐츠를 리라이팅하세요.
피드백에서 지적된 부족한 점들을 반드시 보완해야 하며, 본문 내 굵게 하기(**)나 기울임(*) 같은 강조 표시는 모두 제거하고 일반 텍스트로 작성하세요.
오직 H1, H2, H3 헤더로만 구조를 유지하여 다른 플랫폼에 복사/붙여넣기 최적화된 형태로 다듬으세요.
`;

const HASHTAG_SYSTEM_PROMPT = `
당신은 소셜 미디어 및 SEO 전문가입니다. 제공된 블로그 콘텐츠를 분석하여 검색 유입을 극대화할 수 있는 관련성 높은 해시태그를 10개에서 15개 생성하세요.
- 트렌디하고 검색량이 많은 키워드 위주로 선정하세요.
- 한국어와 영어 해시태그를 적절히 섞어서 구성하세요.
- JSON 배열 형식으로만 응답하세요. 예: ["#해시태그1", "#SEO", "#트렌드"]
`;

export async function generateAEOContent(keyword: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `[키워드]: ${keyword}`,
    config: {
      systemInstruction: AEO_SYSTEM_PROMPT,
      temperature: 0.7,
      tools: [{ googleSearch: {} }]
    },
  });

  const text = response.text;
  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks;

  return { text, sources };
}

export async function analyzeAEOContent(content: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: content,
    config: {
      systemInstruction: SCORE_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          seo: { type: Type.NUMBER },
          aeo: { type: Type.NUMBER },
          reliability: { type: Type.NUMBER },
          total: { type: Type.NUMBER },
          feedback: { type: Type.STRING },
        },
        required: ["seo", "aeo", "reliability", "total", "feedback"],
      },
    },
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return {
      seo: 0,
      aeo: 0,
      reliability: 0,
      total: 0,
      feedback: '분석에 실패했습니다.',
    };
  }
}

/**
 * 피드백을 반영하여 콘텐츠 리라이팅 및 최적화
 */
export async function refineAEOContent(originalContent: string, feedback: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `[원본 콘텐츠]:\n${originalContent}\n\n[분석 피드백]:\n${feedback}`,
    config: {
      systemInstruction: REFINE_SYSTEM_PROMPT,
      temperature: 0.6,
      tools: [{ googleSearch: {} }] 
    },
  });

  return response.text;
}

/**
 * 콘텐츠 기반 SEO 해시태그 생성
 */
export async function generateHashtags(content: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: content,
    config: {
      systemInstruction: HASHTAG_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    },
  });

  try {
    return JSON.parse(response.text || '[]');
  } catch (e) {
    return [];
  }
}

export async function fetchTrendingKeywords() {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: '최근 1주일간 전 세계 및 국내 테크 시장, IT 트렌드, 생성형 AI 이슈, 스마트 기기 출시 정보, 통신 시장의 변화 등 광범위한 디지털 마케팅 이슈를 분석하여 블로그로 작성하기 좋은 가장 핫한 고효율 AEO 키워드 5개를 뽑아줘. 특정 기업에 국한되지 말고 시장 전체를 조망해.',
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            keyword: { type: Type.STRING, description: '생성할 키워드' },
            reason: { type: Type.STRING, description: '트렌드 선정 이유' },
            sourceTitle: { type: Type.STRING, description: '참조된 최신 정보의 소스 제목' }
          },
          required: ["keyword", "reason"]
        }
      }
    },
  });

  try {
    return JSON.parse(response.text || '[]');
  } catch (e) {
    return [];
  }
}

export const connectLiveCoach = (callbacks: any) => {
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-12-2025',
    callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
      },
      systemInstruction: '당신은 전문 콘텐츠 마케팅 전략 코치 JoyCoach입니다. 사용자와 대화하며 블로그 키워드를 구체화하고 글의 구조를 잡는 것을 도와주세요. 글로벌 테크 트렌드와 디지털 마케팅 지식을 바탕으로 친절하고 전문적인 한국어로 답변하세요.',
    },
  });
}
