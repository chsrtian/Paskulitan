import { useLocalSearchParams } from 'expo-router';

import { GameDetail } from '@/screens/game-detail';

export default function GameDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <GameDetail id={id} />;
}
