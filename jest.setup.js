/* global jest */
jest.mock('expo-screen-capture',()=>({usePreventScreenCapture:jest.fn()}))
jest.mock('expo-keep-awake',()=>({useKeepAwake:jest.fn()}))
jest.mock('expo-speech',()=>({stop:async()=>{},getAvailableVoicesAsync:async()=>[],speak:jest.fn()}))
// Native-module stand-ins for UI tests. Logic and persistence tests do not depend on these.

// expo-sqlite → a real in-memory SQLite (Node's built-in engine), so screens run real migrations and SQL.
jest.mock('expo-sqlite', () => {
  const React = require('react');
  const { createTestDatabase } = require('./src/db/testing/node-sqlite');
  const Ctx = React.createContext(null);
  function SQLiteProvider({ children, onInit }) {
    const [db, setDb] = React.useState(null);
    React.useEffect(() => {
      const instance = createTestDatabase();
      Promise.resolve(onInit ? onInit(instance) : undefined).then(() => setDb(instance));
    }, [onInit]);
    return db ? React.createElement(Ctx.Provider, { value: db }, children) : null;
  }
  return { SQLiteProvider, useSQLiteContext: () => React.useContext(Ctx) };
});

jest.mock('expo-audio', () => ({
  createAudioPlayer: jest.fn(() => ({
    seekTo: jest.fn(() => Promise.resolve()),
    addListener: jest.fn(()=>({remove:jest.fn()})),
    play: jest.fn(),
    pause: jest.fn(),
    remove: jest.fn(),
  })),
  setAudioModeAsync: jest.fn(() => Promise.resolve()),
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning' },
}));

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(() => Promise.resolve()),
  hideAsync: jest.fn(() => Promise.resolve()),
  setOptions: jest.fn(),
}));

jest.mock('@expo-google-fonts/lilita-one', () => ({ LilitaOne_400Regular: 1, useFonts: () => [true, null] }));

// Reanimated 4.7's stock mock initializes the native module and throws under Jest, so package.json maps
// `react-native-reanimated/mock` (also used by expo-router's testing library) to src/testing/reanimated-mock.js.
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

jest.mock('expo-document-picker',()=>({getDocumentAsync:jest.fn()}));
jest.mock('expo-file-system/legacy',()=>({documentDirectory:'file:///docs/',cacheDirectory:'file:///cache/',getInfoAsync:jest.fn(async()=>({exists:false})),makeDirectoryAsync:jest.fn(),copyAsync:jest.fn(),deleteAsync:jest.fn(async()=>{}),readDirectoryAsync:jest.fn()}));
