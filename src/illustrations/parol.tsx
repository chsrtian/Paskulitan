import { memo } from 'react';
import Svg, { Polygon } from 'react-native-svg';
import panes from '../../assets/images/mark.json';

export const Parol = memo(function Parol({ size, dim }: { size: number; dim?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" opacity={dim ? 0.55 : 1} accessible={false}>
      {panes.map((pane, i) => <Polygon key={i} {...pane} />)}
    </Svg>
  );
});
