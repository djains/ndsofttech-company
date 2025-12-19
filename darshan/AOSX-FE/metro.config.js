const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

const config = {
    transformer: {
        getTransformOptions: async () => ({
            transform: {
                experimentalImportSupport: false,
                inlineRequires: true, // Enable inline requires for better performance
            },
        }),
        minifierConfig: {
            keep_classnames: true,
            keep_fnames: true,
            mangle: {
                keep_classnames: true,
                keep_fnames: true,
            },
        },
    },
    resolver: {
        // Optimize asset resolution
        assetExts: [...defaultConfig.resolver.assetExts, 'lottie'],
    },
};

module.exports = mergeConfig(defaultConfig, config);
