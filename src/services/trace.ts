import {NativeModules} from 'react-native';
// Timing only. Never log prompts, names, network credentials or music paths.
export function trace(...args:(string|number)[]){NativeModules.PaskulitanDisplay?.trace(args.join(' '))}
