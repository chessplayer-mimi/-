"use client";

import React from 'react';
import { useGameStore } from '../../../store/useGame2';
import { BULLYING_ARC_CONFIG } from '../../../lib/arcs';
import type { ArcEvent } from '../../../lib/arcEvents';

interface ArcEventCardProps {
  event: ArcEvent;
}

export default function ArcEventCard({ event }: ArcEventCardProps) {
  const activeArcs = useGameStore(s => s.activeArcs);
  const handleChoice = useGameStore(s => s.applyCheckResult);

  const relatedArc = activeArcs.find(a => a.type === event.arcType);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      {/* Arc 資訊條 */}
      {relatedArc && (
        <div className="mb-4 p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
              📋 長期事件 - {relatedArc.weeksLeft} 週剩餘
            </span>
            <span className="text-xs font-medium text-gray-500 bg-white px-2 py-1 rounded">
              階段 {relatedArc.stage}/4
            </span>
          </div>

          {/* 強度條 */}
          <div className="mb-3">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-600 font-medium">強度</span>
              <span className="text-gray-700 font-semibold">{relatedArc.intensity}/5</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  relatedArc.intensity >= 4 ? 'bg-red-500' :
                  relatedArc.intensity >= 3 ? 'bg-orange-500' :
                  relatedArc.intensity >= 2 ? 'bg-yellow-500' :
                  'bg-blue-400'
                }`}
                style={{ width: `${(relatedArc.intensity / 5) * 100}%` }}
              />
            </div>
          </div>

          {/* 階段描述 */}
          {relatedArc.type === 'bullying' && (
            <p className="text-xs text-gray-600 mt-2 italic">
              {BULLYING_ARC_CONFIG.stageDescriptions[relatedArc.stage]}
            </p>
          )}

          {/* 證據與目擊 */}
          <div className="flex gap-4 mt-3 text-xs">
            {relatedArc.evidence !== undefined && (
              <div className="flex items-center gap-1">
                <span className="text-gray-500">📄 證據:</span>
                <span className="font-semibold text-gray-700">{relatedArc.evidence}/10</span>
                <div className="w-20 bg-gray-200 rounded-full h-1.5 ml-1">
                  <div
                    className="bg-blue-500 h-1.5 rounded-full"
                    style={{ width: `${(relatedArc.evidence / 10) * 100}%` }}
                  />
                </div>
              </div>
            )}
            {relatedArc.visibility !== undefined && (
              <div className="flex items-center gap-1">
                <span className="text-gray-500">👁️ 目擊:</span>
                <span className="font-semibold text-gray-700">{relatedArc.visibility}/10</span>
                <div className="w-20 bg-gray-200 rounded-full h-1.5 ml-1">
                  <div
                    className="bg-purple-500 h-1.5 rounded-full"
                    style={{ width: `${(relatedArc.visibility / 10) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 事件卡片 */}
      <h3 className="text-xl font-bold mb-2 text-gray-800">{event.title}</h3>
      <p className="mb-6 text-gray-600 leading-relaxed">{event.description}</p>

      {/* 特殊事件警告 */}
      {event.isSpecial && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            ⚠️ 這是一個關鍵選擇，可能會產生長遠影響
          </p>
        </div>
      )}

      <div className="space-y-3">
        {event.choices.map((choice, index) => {
          const isDangerous = event.isSpecial && (
            choice.text.includes('禍引東水') ||
            choice.text.includes('轉移') ||
            choice.effects.arcChanges?.flags?.becameAggressor
          );

          return (
            <button
              key={index}
              onClick={() => handleChoice({ index, success: true })}
              className={`w-full p-4 border-2 rounded-lg text-left transition-all hover:shadow-lg transform hover:-translate-y-0.5 ${
                isDangerous
                  ? 'border-red-300 hover:bg-red-50 bg-red-25 hover:border-red-400'
                  : 'border-gray-200 hover:bg-blue-50 hover:border-blue-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className={`font-semibold mb-1 ${isDangerous ? 'text-red-700' : 'text-gray-800'}`}>
                    {isDangerous && '⚠️ '}{choice.text}
                  </div>
                  {choice.description && (
                    <div className="text-sm text-gray-600 mb-2 leading-relaxed">
                      {choice.description}
                    </div>
                  )}
                </div>
              </div>

              {/* 顯示效果預覽 */}
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="flex flex-wrap gap-2 text-xs">
                  {/* 數值變化 */}
                  {choice.effects.stats && Object.entries(choice.effects.stats).map(([stat, value]) => (
                    <span
                      key={stat}
                      className={`px-2 py-1 rounded ${
                        value > 0
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {stat} {value > 0 ? '+' : ''}{value}
                    </span>
                  ))}

                  {/* Arc 變化 */}
                  {choice.effects.arcChanges && (
                    <>
                      {choice.effects.arcChanges.intensity !== undefined && (
                        <span className={`px-2 py-1 rounded ${
                          choice.effects.arcChanges.intensity > 0
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-green-100 text-green-700'
                        }`}>
                          強度 {choice.effects.arcChanges.intensity > 0 ? '+' : ''}{choice.effects.arcChanges.intensity}
                        </span>
                      )}
                      {choice.effects.arcChanges.evidence !== undefined && (
                        <span className="px-2 py-1 rounded bg-blue-100 text-blue-700">
                          證據 +{choice.effects.arcChanges.evidence}
                        </span>
                      )}
                      {choice.effects.arcChanges.visibility !== undefined && (
                        <span className="px-2 py-1 rounded bg-purple-100 text-purple-700">
                          目擊 +{choice.effects.arcChanges.visibility}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
