const ForkTsCheckerWebpackPlugin = require('fork-ts-checker-webpack-plugin');

module.exports = {
  webpack: {
    plugins: {
      remove: ['ForkTsCheckerWebpackPlugin'],
      add: [
        new ForkTsCheckerWebpackPlugin({
          async: false,
          typescript: {
            memoryLimit: 8192,
            configFile: 'tsconfig.json',
            mode: 'write-references',
            diagnosticOptions: {
              semantic: true,
              syntactic: true,
            },
          },
          formatter: 'basic',
          logger: {
            infrastructure: 'console',
            issues: 'console',
            devServer: false,
          },
          devServer: false,
        }),
      ],
    },
  },
  devServer: {
    // Disable overlay for TypeScript errors to prevent blocking
    client: {
      overlay: {
        errors: false,
        warnings: false,
      },
    },
  },
};
