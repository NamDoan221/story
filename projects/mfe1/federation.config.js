const { withNativeFederation, shareAll } = require('@angular-architects/native-federation/config');

module.exports = withNativeFederation({

  name: 'mfe1',

  exposes: {
    './Component': './projects/mfe1/src/app/app.component.ts',
    './MicroFlightsBadge': './projects/mfe1/src/app/micro-widgets/micro-flights-badge.component.ts',
  },

  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },

  skip: [
    'rxjs/ajax',
    'rxjs/fetch',
    'rxjs/testing',
    'rxjs/webSocket',
    // Skip ng-zorro root bundle and graph module (requires d3 packages not installed)
    'ng-zorro-antd',
    'ng-zorro-antd/graph',
  ]
  
});
