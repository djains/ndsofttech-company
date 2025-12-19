module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    'react-native-reanimated/plugin',
    // In development: Keep ALL console logs (log, error, warn, info, debug)
    // In production: Only keep error and warn
  ],
  env: {
    production: {
      plugins: [
        // In production builds, remove console.log but keep error and warn
        ['transform-remove-console', { exclude: ['error', 'warn', 'info'] }],
      ],
    },
    development: {
      // In development, keep everything - no console removal
      plugins: [],
    },
  },
};
