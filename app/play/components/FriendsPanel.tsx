"use client";

import React from 'react';
import { useGameStore } from '../../../store/useGame2';
import type { Friend, FriendState } from '../../../lib/friends';

// 狀態對應的顏色和圖標
const STATE_CONFIG: Record<FriendState, { color: string; bg: string; icon: string }> = {
  '陌生': { color: 'text-gray-600', bg: 'bg-gray-100', icon: '👤' },
  '裂痕': { color: 'text-red-600', bg: 'bg-red-100', icon: '💔' },
  '修復中': { color: 'text-yellow-600', bg: 'bg-yellow-100', icon: '🔧' },
  '盟友': { color: 'text-blue-600', bg: 'bg-blue-100', icon: '🤝' },
  '摯友': { color: 'text-purple-600', bg: 'bg-purple-100', icon: '💙' },
  '最好的朋友': { color: 'text-pink-600', bg: 'bg-pink-100', icon: '⭐' }
};

interface FriendCardProps {
  friend: Friend;
  onClick: () => void;
}

function FriendCard({ friend, onClick }: FriendCardProps) {
  const stateConfig = STATE_CONFIG[friend.state];

  return (
    <button
      onClick={onClick}
      className="w-full p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all text-left"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{stateConfig.icon}</span>
          <div>
            <h4 className="font-semibold text-gray-800">{friend.name}</h4>
            <span className={`text-xs px-2 py-0.5 rounded ${stateConfig.bg} ${stateConfig.color}`}>
              {friend.state}
            </span>
          </div>
        </div>
        {friend.isFormerVictim && (
          <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded">
            修復線
          </span>
        )}
      </div>

      {/* 信任與親密度條 */}
      <div className="space-y-2 mt-3">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-600">信任</span>
            <span className="text-gray-700 font-medium">{friend.trust}/100</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${friend.trust}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-600">親密度</span>
            <span className="text-gray-700 font-medium">{friend.closeness}/100</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-purple-500 h-2 rounded-full transition-all"
              style={{ width: `${friend.closeness}%` }}
            />
          </div>
        </div>
      </div>

      {/* 修復進度 */}
      {friend.isFormerVictim && friend.restorativeSteps && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-gray-600 mb-2">修復進度：</p>
          <div className="flex gap-2 text-xs">
            <span className={friend.restorativeSteps.acknowledged ? 'text-green-600' : 'text-gray-400'}>
              {friend.restorativeSteps.acknowledged ? '✓' : '○'} 道歉
            </span>
            <span className={friend.restorativeSteps.compensated ? 'text-green-600' : 'text-gray-400'}>
              {friend.restorativeSteps.compensated ? '✓' : '○'} 補償
            </span>
            <span className={friend.restorativeSteps.sharedTask ? 'text-green-600' : 'text-gray-400'}>
              {friend.restorativeSteps.sharedTask ? '✓' : '○'} 共同任務
            </span>
          </div>
        </div>
      )}

      {/* 盟友加成 */}
      {friend.allyBonus && friend.allyBonus.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-gray-600 mb-1">加成效果：</p>
          <div className="flex flex-wrap gap-1">
            {friend.allyBonus.map((bonus, idx) => (
              <span key={idx} className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                {bonus.type === 'once_fail_immune' ? '免死金牌' :
                 bonus.type === 'social' ? `社交 +${bonus.value}` :
                 bonus.type === 'interview' ? `面試 +${bonus.value}` :
                 bonus.type === 'teacher' ? `師長溝通 +${bonus.value}` :
                 `${bonus.type} +${bonus.value}`}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 共同經歷 */}
      {friend.sharedEvents.length > 0 && (
        <div className="mt-2 text-xs text-gray-500">
          共同經歷: {friend.sharedEvents.length} 件
        </div>
      )}
    </button>
  );
}

interface FriendDetailModalProps {
  friend: Friend;
  onClose: () => void;
}

function FriendDetailModal({ friend, onClose }: FriendDetailModalProps) {
  const stateConfig = STATE_CONFIG[friend.state];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto">
        <div className="p-6">
          {/* 頭部 */}
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{stateConfig.icon}</span>
              <div>
                <h3 className="text-2xl font-bold text-gray-800">{friend.name}</h3>
                <span className={`text-sm px-3 py-1 rounded ${stateConfig.bg} ${stateConfig.color}`}>
                  {friend.state}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          {/* 認識地點 */}
          {friend.metAt && (
            <div className="mb-4 p-3 bg-gray-50 rounded">
              <p className="text-sm text-gray-600">
                📍 認識於：<span className="font-medium text-gray-800">{friend.metAt}</span>
              </p>
            </div>
          )}

          {/* 數值詳情 */}
          <div className="space-y-3 mb-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">信任度</span>
                <span className="text-gray-800 font-semibold">{friend.trust}/100</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-blue-500 h-3 rounded-full transition-all"
                  style={{ width: `${friend.trust}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">親密度</span>
                <span className="text-gray-800 font-semibold">{friend.closeness}/100</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-purple-500 h-3 rounded-full transition-all"
                  style={{ width: `${friend.closeness}%` }}
                />
              </div>
            </div>
          </div>

          {/* 修復線詳情 */}
          {friend.isFormerVictim && (
            <div className="mb-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <h4 className="font-semibold text-orange-800 mb-2">修復式正義進度</h4>
              <p className="text-sm text-orange-700 mb-3">
                這是你曾經傷害過的人。完成修復三步驟，可將其轉化為「最好的朋友」。
              </p>

              {friend.restorativeSteps && (
                <div className="space-y-2">
                  <div className={`flex items-center gap-2 ${friend.restorativeSteps.acknowledged ? 'text-green-700' : 'text-gray-500'}`}>
                    <span className="text-xl">{friend.restorativeSteps.acknowledged ? '✓' : '○'}</span>
                    <span className="text-sm">承認錯誤並道歉</span>
                  </div>
                  <div className={`flex items-center gap-2 ${friend.restorativeSteps.compensated ? 'text-green-700' : 'text-gray-500'}`}>
                    <span className="text-xl">{friend.restorativeSteps.compensated ? '✓' : '○'}</span>
                    <span className="text-sm">提供補償</span>
                  </div>
                  <div className={`flex items-center gap-2 ${friend.restorativeSteps.sharedTask ? 'text-green-700' : 'text-gray-500'}`}>
                    <span className="text-xl">{friend.restorativeSteps.sharedTask ? '✓' : '○'}</span>
                    <span className="text-sm">完成共同任務</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 盟友效果 */}
          {friend.allyBonus && friend.allyBonus.length > 0 && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">盟友加成</h4>
              <div className="space-y-1">
                {friend.allyBonus.map((bonus, idx) => (
                  <div key={idx} className="text-sm text-green-700">
                    • {bonus.type === 'once_fail_immune' ? '一次性免疫重大失敗' :
                       bonus.type === 'social' ? `社交事件 +${bonus.value}` :
                       bonus.type === 'interview' ? `面試團體事件 +${bonus.value}` :
                       bonus.type === 'teacher' ? `師長溝通 +${bonus.value}` :
                       `${bonus.type} +${bonus.value}`}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 共同經歷 */}
          {friend.sharedEvents.length > 0 && (
            <div className="mb-4">
              <h4 className="font-semibold text-gray-800 mb-2">共同經歷</h4>
              <div className="space-y-1">
                {friend.sharedEvents.map((eventId, idx) => (
                  <div key={idx} className="text-sm text-gray-600">
                    • 事件 {eventId}
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  );
}

export default function FriendsPanel() {
  const friends = useGameStore(s => s.friends);
  const [selectedFriend, setSelectedFriend] = React.useState<Friend | null>(null);

  const friendList = Object.values(friends);

  if (friendList.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-xl font-bold mb-4 text-gray-800">人際關係</h3>
        <p className="text-gray-500 text-center py-8">
          還沒有建立任何關係
        </p>
      </div>
    );
  }

  // 按狀態分組
  const groupedFriends = friendList.reduce((acc, friend) => {
    if (!acc[friend.state]) acc[friend.state] = [];
    acc[friend.state].push(friend);
    return acc;
  }, {} as Record<FriendState, Friend[]>);

  return (
    <>
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-xl font-bold mb-4 text-gray-800">
          人際關係 ({friendList.length})
        </h3>

        <div className="space-y-4">
          {Object.entries(groupedFriends).map(([state, friends]) => (
            <div key={state}>
              <h4 className="text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                {state} ({friends.length})
              </h4>
              <div className="space-y-2">
                {friends.map(friend => (
                  <FriendCard
                    key={friend.id}
                    friend={friend}
                    onClick={() => setSelectedFriend(friend)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedFriend && (
        <FriendDetailModal
          friend={selectedFriend}
          onClose={() => setSelectedFriend(null)}
        />
      )}
    </>
  );
}
