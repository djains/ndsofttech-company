module.exports = {
    project: {
        ios: {},
        android: {},
    },
    assets: ['./src/assets/fonts/'],
    dependencies: {
        // Optimize dependencies
        'react-native-vector-icons': {
            platforms: {
                ios: null,
                android: null,
            },
        },
    },
};
