'use client';

import React from 'react';
import { useGame } from '../../../store/useGame3';
import type { EventChoice } from '../../../lib/events';

// 效果顯示組件
const EffectDisplay = ({ choice }: { choice: EventChoice }) => {
  // 屬性效果
  const statEffects = choice.effects.map(effect => {
    const sign = effect.change > 0 ? '+' : '';
    const color = effect.change > 0 ? 'text-green-600' : 'text-red-600';
    return (
      <span key={effect.stat} className={color}>
        {effect.stat} {sign}{effect.change}
      </span>
    );
  });

  // 關係效果
  const relationEffects = choice.relationshipEffects?.map(effect => {
    const sign = effect.change > 0 ? '+' : '';
    const color = effect.change > 0 ? 'text-green-600' : 'text-red-600';
    return (
      <span key={effect.targetName} className={color}>
        與{effect.targetName}的關係 {sign}{effect.change}
      </span>
    );
  });

  // 狀態效果
  const statusEffects = choice.statusEffects?.map(effect => (
    <div key={effect.id} className="text-purple-600">
      獲得狀態：{effect.name}（持續 {effect.duration} 週）
    </div>
  ));

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap gap-2">
        {statEffects}
      </div>
      {relationEffects && relationEffects.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {relationEffects}
        </div>
      )}
      {statusEffects && statusEffects.length > 0 && (
        <div>{statusEffects}</div>
      )}
    </div>
  );
};

// 選項條件組件
const ChoiceConditions = ({ choice }: { choice: EventChoice }) => {
  if (!choice.conditions) return null;

  return (
    <div className="text-sm text-gray-500 mt-2">
      需求條件：
      <ul className="list-disc list-inside">
        {choice.conditions.stats && Object.entries(choice.conditions.stats).map(([stat, value]) => (
          <li key={stat}>
            {stat} 至少 {value}
          </li>
        ))}
        {choice.conditions.relationships?.map((rel, index) => (
          <li key={index}>
            與{rel.name}的關係 {rel.minFriendship ? `至少 ${rel.minFriendship}` : ''} 
            {rel.maxFriendship ? `最多 ${rel.maxFriendship}` : ''}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default function Card() {
  const {
    currentEvent,
    stats,
    relationships,
    handleEventChoice
  } = useGame();

  if (!currentEvent) return null;

  // 檢查選項是否可用
  const isChoiceAvailable = (choice: EventChoice) => {
    if (!choice.conditions) return true;

    // 檢查屬性條件
    if (choice.conditions.stats) {
      for (const [stat, value] of Object.entries(choice.conditions.stats)) {
        if (stats[stat] < value) return false;
      }
    }

    // 檢查關係條件
    if (choice.conditions.relationships) {
      for (const req of choice.conditions.relationships) {
        const relation = relationships.find(r => r.name === req.name);
        if (!relation) return false;
        if (req.minFriendship && relation.friendship < req.minFriendship) return false;
        if (req.maxFriendship && relation.friendship > req.maxFriendship) return false;
      }
    }

    return true;
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold mb-2">{currentEvent.title}</h3>
      <p className="mb-6 text-gray-600">{currentEvent.description}</p>
      <div className="space-y-4">
        {currentEvent.choices.map((choice, index) => {
          const available = isChoiceAvailable(choice);
          return (
            <button
              key={index}
              onClick={() => available && handleEventChoice(index)}
              className={`w-full p-4 border rounded-lg text-left transition-colors ${
                available 
                  ? 'hover:bg-blue-50 cursor-pointer'
                  : 'opacity-50 cursor-not-allowed bg-gray-50'
              }`}
              disabled={!available}
            >
              <div className="font-medium mb-2">{choice.text}</div>
              <EffectDisplay choice={choice} />
              <ChoiceConditions choice={choice} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
