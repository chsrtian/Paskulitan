import { StyleSheet, View } from 'react-native';

import { Parol } from '@/illustrations/parol';
import { space } from '@/theme';
import { Txt } from './txt';

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.root}>
      <Parol size={72} dim />
      <Txt variant="label" display center>
        {title}
      </Txt>
      <Txt variant="body" tone="muted" center>
        {body}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: space.xs, paddingVertical: space.xl, paddingHorizontal: space.lg },
});
