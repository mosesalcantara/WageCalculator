const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');
const fs = require('fs');

// --- THE ZERO-DEPENDENCY LIFETIME AUTOMATION PATCHER ---
function runProjectPatches() {
    // 1. Fix NativeWind hot-reload crash layout
    const nativewindFile = path.join(__dirname, 'node_modules/react-native-css-interop/dist/metro/index.js');
    if (fs.existsSync(nativewindFile)) {
        let content = fs.readFileSync(nativewindFile, 'utf8');
        if (content.includes('eventsQueue')) {
            const regexPattern = /haste\.emit\(\s*"change"\s*,\s*\{\s*eventsQueue:\s*\[[\s\S]*?\}\s*\]\s*\}\s*\);/;
            const modernCode = `haste.emit("change", {
        changes: {
            addedFiles: new Map(),
            modifiedFiles: new Map([[
                require('path').relative(haste.getProjectRoot(), filePath),
                { modifiedTime: Date.now(), size: 1, type: "virtual" }
            ]]),
            removedFiles: new Map()
        },
        rootDir: haste.getProjectRoot()
    });`;
            fs.writeFileSync(nativewindFile, content.replace(regexPattern, modernCode), 'utf8');
        }
    }

    // 2. Fix react-native-blob-util Gradle 9+ Proguard incompatibility
    const blobUtilGradleFile = path.join(__dirname, 'node_modules/react-native-blob-util/android/build.gradle');
    if (fs.existsSync(blobUtilGradleFile)) {
        let content = fs.readFileSync(blobUtilGradleFile, 'utf8');
        if (content.includes("proguard-android.txt")) {
            content = content.replace("proguard-android.txt", "proguard-android-optimize.txt");
            fs.writeFileSync(blobUtilGradleFile, content, 'utf8');
        }
    }

    // 3. Fix Groovy DSL deprecated assignment syntax properties on generated folders
    const gradleFilesToPatch = [
        path.join(__dirname, 'android/build.gradle'),
        path.join(__dirname, 'android/app/build.gradle')
    ];

    gradleFilesToPatch.forEach(filePath => {
        if (fs.existsSync(filePath)) {
            let content = fs.readFileSync(filePath, 'utf8');
            const lines = content.split(/\r?\n/);
            
            const updatedLines = lines.map(line => {
                const trimmed = line.trim();
                if (trimmed.startsWith('url ') && !trimmed.includes('=')) {
                    return line.replace(/(\s*)url\s+(.*)/, '$1url = $2');
                }
                const targetKeys = ['ndkVersion', 'compileSdkVersion', 'targetSdkVersion', 'minSdkVersion', 'buildToolsVersion', 'kotlinVersion', 'namespace'];
                for (const key of targetKeys) {
                    if (trimmed.startsWith(key + ' ') && !trimmed.includes('=')) {
                        const regex = new RegExp(`(\\s*)${key}\\s+(.*)`);
                        return line.replace(regex, `$1${key} = $2`);
                    }
                }
                return line;
            });
            
            const updatedContent = updatedLines.join('\n');
            if (content !== updatedContent) {
                fs.writeFileSync(filePath, updatedContent, 'utf8');
            }
        }
    });
}

// Run patch instantly when Metro config handles evaluate
runProjectPatches();
// ------------------------------------------------------

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// config.resolver.resolveRequest = (context, moduleName, platform) => {
//     runProjectPatches();
//     return undefined;
// };

config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  buffer: path.resolve(__dirname, 'node_modules/buffer'),
};

config.watcher = {
  ...config.watcher,
  watchman: false,
  ignoredPaths: [
    path.resolve(__dirname, 'node_modules'),
    path.resolve(__dirname, '.git'),
    path.resolve(__dirname, '.expo'),
  ],
};

config.resolver.sourceExts.push('sql');

module.exports = withNativeWind(config, { input: './globals.css' });
