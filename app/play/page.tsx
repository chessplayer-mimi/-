'use client';

import React from 'react';
import HUD from './components/HUD';
import Card from './components/Card';
import { useGame } from '../../store/useGame3';

export default function PlayPage() {
  const { isGameStarted, initGame } = useGame();

  React.useEffect(() => {
    if (!isGameStarted) {
      initGame();
    }
  }, [isGameStarted, initGame]);

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <HUD />
        <Card />
      </div>
    </div>
  );
}
