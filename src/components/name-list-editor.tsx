import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { MAX_NAME_LENGTH, normalizeName } from '@/games/raffle/logic';
import { useI18n } from '@/settings/settings-context';
import { palette, space } from '@/theme';
import { Button } from './button';
import { Dialog } from './dialog';
import { IconButton } from './icon-button';
import { TextField } from './text-field';
import { Txt } from './txt';

/** Add field that accepts one name or a pasted list. Keeps the keyboard open between entries. */
export function NameAdder({
  label,
  placeholder,
  onAdd,
}: {
  label: string;
  placeholder: string;
  onAdd(input: string): Promise<void> | void;
}) {
  const { d } = useI18n();
  const [text, setText] = useState('');
  const ref = useRef<TextInputInstance>(null);

  const submit = async () => {
    if (!text.trim()) return;
    const value = text;
    setText('');
    await onAdd(value);
    ref.current?.focus();
  };

  return (
    <TextField
      ref={ref}
      label={label}
      multiline
      style={{ maxHeight: 126 }}
      placeholder={placeholder}
      value={text}
      onChangeText={setText}
      onSubmitEditing={submit}
      submitBehavior="newline"
      returnKeyType="default"
      autoCapitalize="words"
      autoCorrect={false}
      trailing={
        <View style={styles.addButton}>
          <Button label={d.common.add} icon="plus" onPress={submit} disabled={!text.trim()} />
        </View>
      }
    />
  );
}

interface NameRowProps {
  index: number;
  name: string;
  editLabel: string;
  removeLabel: string;
  onEdit(): void;
  onRemove(): void;
  trailingNote?: string;
}

export function NameRow({ index, name, editLabel, removeLabel, onEdit, onRemove, trailingNote }: NameRowProps) {
  return (
    <View style={styles.row}>
      <Txt variant="caption" tone="muted" style={styles.index}>
        {index}
      </Txt>
      <View style={styles.nameWrap}>
        <Txt variant="body" bold numberOfLines={2}>
          {name}
        </Txt>
        {trailingNote ? (
          <Txt variant="caption" tone="accent" bold>
            {trailingNote}
          </Txt>
        ) : null}
      </View>
      <IconButton icon="pencil-outline" accessibilityLabel={editLabel} onPress={onEdit} color={palette.capizMuted} />
      <IconButton icon="close" accessibilityLabel={removeLabel} onPress={onRemove} color={palette.capizMuted} />
    </View>
  );
}

/** Rename dialog shared by raffle entrants and party guests. */
export function RenameDialog({
  initial,
  title,
  onCancel,
  onSave,
}: {
  initial: string | null;
  title: string;
  onCancel(): void;
  onSave(name: string): Promise<string | null>;
}) {
  const { d, f } = useI18n();
  const [value, setValue] = useState(initial ?? '');
  const [error, setError] = useState<string | null>(null);
  const [lastInitial, setLastInitial] = useState(initial);
  if (initial !== lastInitial) {
    setLastInitial(initial);
    setValue(initial ?? '');
    setError(null);
  }

  const save = async () => {
    const name = normalizeName(value);
    if (!name) return;
    const problem = await onSave(name);
    setError(problem);
  };

  return (
    <Dialog
      visible={initial !== null}
      title={title}
      onClose={onCancel}
      actions={
        <>
          <Button label={d.common.cancel} variant="ghost" onPress={onCancel} />
          <Button label={d.common.save} onPress={save} disabled={!normalizeName(value)} />
        </>
      }
    >
      <TextField
        label={title}
        value={value}
        onChangeText={(v) => {
          setValue(v);
          setError(v.length > MAX_NAME_LENGTH ? f(d.common.nameTooLong, { max: MAX_NAME_LENGTH }) : null);
        }}
        onSubmitEditing={save}
        autoFocus
        autoCapitalize="words"
        maxLength={MAX_NAME_LENGTH + 10}
        error={error}
      />
    </Dialog>
  );
}

const styles = StyleSheet.create({
  addButton: { justifyContent: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    gap: space.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.hairline,
  },
  index: { width: 28, textAlign: 'right', fontVariant: ['tabular-nums'] },
  nameWrap: { flex: 1, paddingVertical: space.xs },
});
