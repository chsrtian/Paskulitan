// Minimal Jest stand-in for the Reanimated and worklets APIs this app uses.
// The stock `react-native-reanimated/mock` initializes the native module in Reanimated 4.7 and throws under Jest.
// Animations complete instantly: withTiming returns its target and calls its completion callback.
const React = require('react');
const { View, Text, Image, ScrollView } = require('react-native');

function makeSharedValue(initial) {
  let value = initial;
  return {
    get: () => value,
    set: (next) => { value = typeof next === 'function' ? next(value) : next; },
    get value() { return value; },
    set value(v) { value = v; },
  };
}

function useSharedValue(initial) {
  const [shared] = React.useState(() => makeSharedValue(initial));
  return shared;
}

function withTiming(toValue, _config, callback) {
  if (callback) setTimeout(() => callback(true), 0);
  return toValue;
}

// Layout animation builders: every chained call returns the same builder.
function builder() {
  const b = {};
  for (const m of ['duration', 'delay', 'easing', 'springify', 'dampingRatio', 'damping', 'stiffness', 'withCallback']) b[m] = () => b;
  return b;
}

const ease = (fn) => fn ?? ((t) => t);
const Easing = {
  linear: (t) => t,
  cubic: (t) => t * t * t,
  bezier: () => (t) => t,
  out: ease,
  in: ease,
  inOut: ease,
};

// Animated components drop the layout-animation props and render the plain component.
function createAnimatedComponent(Component) {
  function AnimatedMock({ entering: _e, exiting: _x, layout: _l, ...rest }) {
    return React.createElement(Component, rest);
  }
  return AnimatedMock;
}

const Animated = {
  View: createAnimatedComponent(View),
  Text: createAnimatedComponent(Text),
  Image: createAnimatedComponent(Image),
  ScrollView: createAnimatedComponent(ScrollView),
  createAnimatedComponent,
};

module.exports = {
  __esModule: true,
  default: Animated,
  ...Animated,
  Easing,
  useSharedValue,
  useAnimatedStyle: (fn) => fn(),
  useAnimatedProps: (fn) => fn(),
  useAnimatedReaction: () => {},
  useReducedMotion: () => false,
  useDerivedValue: (fn) => ({ get: fn, value: fn() }),
  withTiming,
  withSpring: withTiming,
  withDelay: (_ms, anim) => anim,
  withSequence: (...anims) => anims[anims.length - 1],
  withRepeat: (anim) => anim,
  cancelAnimation: () => {},
  FadeIn: builder(),
  FadeOut: builder(),
  ZoomIn: builder(),
  ZoomOut: builder(),
  // react-native-worklets
  scheduleOnRN: (fn, ...args) => fn(...args),
  runOnJS: (fn) => fn,
};
