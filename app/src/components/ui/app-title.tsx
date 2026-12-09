import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { PopInText } from '@/components/ui/pop-in-text';
import { APP_NAME } from '@/config/app';
import { colors } from '@/theme';

/** The outline's thickness at the title's size (56): thick, but the letters still read as letters */
const OUTLINE = 4;
const FONT = 56;
/** One row's height: tight, so that scaled down to the corner two rows match the small title's 22 px rows */
export const TITLE_LINE = 54;
/** The space between the two words while they are in one row */
const WORD_GAP = 14;

const [FIRST, SECOND] = APP_NAME.split(' ');

function Word({ text, firstIndex = 0 }: { text: string; firstIndex?: number }) {
  return <PopInText text={text} firstIndex={firstIndex} size="big" bold color={colors.primary} letterStyle={styles.letter} outline={OUTLINE} />;
}

/**
 * The app name as a green wordmark with a thick white outline round every letter, popping in letter by letter.
 * In one row («Grow Here»). With `progress` (0 → 1) the second word moves from the right of the first to under it,
 * so the name turns into two rows (the home page's title while it slides up next to the logo).
 */
export function AppTitle({ progress }: { progress?: SharedValue<number> }) {
  const [firstWidth, setFirstWidth] = useState(0);

  const secondStyle = useAnimatedStyle(() => {
    const p = progress ? progress.get() : 0;
    return { transform: [{ translateX: (firstWidth + WORD_GAP) * (1 - p) }, { translateY: TITLE_LINE * p }] };
  });

  // The one row sets the size; when animated it is invisible and the words drawn over it do the moving
  const row = (
    <View style={[styles.row, progress && styles.hidden]}>
      <Word text={FIRST} />
      <Word text={SECOND} firstIndex={FIRST.length} />
    </View>
  );
  if (!progress) return row;

  return (
    <View>
      {row}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <View style={styles.firstWord} onLayout={(event) => setFirstWidth(event.nativeEvent.layout.width)}>
          <Word text={FIRST} />
        </View>
        <Animated.View style={[styles.secondWord, secondStyle]}>
          <Word text={SECOND} firstIndex={FIRST.length} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  letter: {
    fontSize: FONT,
    lineHeight: TITLE_LINE,
  },
  row: {
    flexDirection: 'row',
    gap: WORD_GAP,
  },
  hidden: {
    opacity: 0,
  },
  firstWord: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  secondWord: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
