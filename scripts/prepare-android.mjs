// Run after expo prebuild on Windows. Changes only the generated app module.
import { readFileSync, writeFileSync } from 'node:fs';
const path = 'android/app/build.gradle';
let build = readFileSync(path, 'utf8');
if (!build.includes('signingConfig signingConfigs.debug')) throw Error('Expected local Expo debug signing');
const { expo } = JSON.parse(readFileSync('app.json', 'utf8'));
if (!build.includes("applicationId '" + expo.android.package + "'")) throw Error('Unexpected application ID');
build = build
  .replace(/versionCode \d+/, 'versionCode ' + expo.android.versionCode)
  .replace(/versionName "[^"]+"/, 'versionName "' + expo.version + '"');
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
}
if (build !== readFileSync(path, 'utf8')) writeFileSync(path, build);

// An isolated, offline QA candidate exercises the release runtime without opening the owner's data.
if(!build.includes('paskulitanQA')){
 build=build.replace('defaultConfig {',`defaultConfig {
        if (project.hasProperty("paskulitanQA")) applicationIdSuffix ".qa"`)
 writeFileSync(path,build)
}
const dir='android/app/src/main/java/com/paskulitan/app/';
const app=dir+'MainApplication.kt';
const kotlin=readFileSync(app,'utf8');
if(!kotlin.includes('add(DisplayPackage())')){
 if(!kotlin.includes('PackageList(this).packages.apply {'))throw Error('Unexpected package registration');
 writeFileSync(app,kotlin.replace('PackageList(this).packages.apply {','PackageList(this).packages.apply {\n          add(DisplayPackage())'))
}
writeFileSync(dir+'Display.kt',readFileSync('native/Display.kt'));
