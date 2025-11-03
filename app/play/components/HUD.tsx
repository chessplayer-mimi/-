'use client';

import React from 'react';
import { useGame } from '../../../store/useGame3';
import type { Relationship, StatusEffect } from '../../../lib/events';

// 進度條組件
const ProgressBar = ({ value, max, color }: { value: number; max: number; color: string }) => (
  <div className="w-full h-2 bg-gray-200 rounded">
    <div 
      className={`h-full rounded ${color}`}
      style={{ width: `${(value / max) * 100}%` }}
    />
  </div>
);

// 狀態效果卡片
const StatusEffectCard = ({ effect }: { effect: StatusEffect }) => (
  <div className="p-2 bg-gray-100 rounded">
    <div className="font-medium">{effect.name}</div>
    <div className="text-sm text-gray-600">{effect.description}</div>
    <div className="text-sm text-gray-500">剩餘 {effect.duration} 週</div>
  </div>
);

// 關係卡片
const RelationshipCard = ({ relation }: { relation: Relationship }) => {
  const friendshipColor = 
    relation.type === 'friend' ? 'text-green-600' :
    relation.type === 'enemy' ? 'text-red-600' :
    'text-gray-600';

  return (
    <div className="p-2 bg-gray-100 rounded">
      <div className="font-medium">{relation.name}</div>
      <div className={`text-sm ${friendshipColor}`}>
        好感度: {relation.friendship}
      </div>
    </div>
  );
};

export default function HUD() {
  const {
    stats,
    age,
    week,
    statusEffects,
    relationships
  } = useGame();

  const statBars = [
    { name: '智力', value: stats.intelligence, color: 'bg-blue-500' },
    { name: '社交', value: stats.social, color: 'bg-green-500' },
    { name: '健康', value: stats.health, color: 'bg-red-500' },
    { name: '財富', value: stats.wealth, color: 'bg-yellow-500' },
    { name: '幸福', value: stats.happiness, color: 'bg-purple-500' },
    { name: '心理', value: stats.mentalHealth, color: 'bg-pink-500' }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
      {/* 基本資訊 */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="mb-4">
          <h2 className="text-2xl font-bold mb-2">個人資訊</h2>
          <div className="text-gray-600">
            年齡: {age} 歲 ({week}/52 週)
          </div>
        </div>

        {/* 屬性列表 */}
        <div className="space-y-4">
          {statBars.map(stat => (
            <div key={stat.name}>
              <div className="flex justify-between mb-1">
                <span>{stat.name}</span>
                <span>{stat.value}</span>
              </div>
              <ProgressBar value={stat.value} max={100} color={stat.color} />
            </div>
          ))}
        </div>
      </div>

      {/* 狀態效果和關係 */}
      <div className="bg-white rounded-lg shadow p-6">
        {/* 狀態效果 */}
        {statusEffects.length > 0 && (
          <div className="mb-6">
            <h3 className="text-xl font-bold mb-3">當前狀態</h3>
            <div className="space-y-2">
              {statusEffects.map(effect => (
                <StatusEffectCard key={effect.id} effect={effect} />
              ))}
            </div>
          </div>
        )}

        {/* 人際關係 */}
        {relationships.length > 0 && (
          <div>
            <h3 className="text-xl font-bold mb-3">人際關係</h3>
            <div className="space-y-2">
              {relationships.map(relation => (
                <RelationshipCard key={relation.name} relation={relation} />
              ))}
            </div>
          </div>
        )}

        {/* 如果都沒有則顯示提示 */}
        {statusEffects.length === 0 && relationships.length === 0 && (
          <div className="text-gray-500 text-center">
            目前沒有特殊狀態或人際關係
          </div>
        )}
      </div>
    </div>
  );
}
