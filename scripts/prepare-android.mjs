// Run after expo prebuild on Windows. Changes only the generated app module.
import { readFileSync, writeFileSync } from 'node:fs';
const path = 'android/app/build.gradle';
let build = readFileSync(path, 'utf8');
if (!build.includes('signingConfig signingConfigs.debug')) throw Error('Expected local Expo debug signing');
if (!build.includes('windows-build.cmake')) {
  if (!build.includes('defaultConfig {') || !build.includes('// extraPackagerArgs = []'))
    throw Error('Unexpected prebuild layout');
  build = build
    .replace(
      'defaultConfig {',
      `defaultConfig {
        externalNativeBuild {
            cmake {
                arguments "-DCMAKE_PROJECT_INCLUDE=" + rootProject.file("../scripts/windows-build.cmake").absolutePath.replace("\\\\", "/")
            }
        }`,
    )
    .replace('// extraPackagerArgs = []', 'extraPackagerArgs = ["--max-workers", "1"]');
  writeFileSync(path, build);
}
