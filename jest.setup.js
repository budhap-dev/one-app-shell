require('react-native-gesture-handler/jestSetup');
jest.mock('react-native-worklets', () => require('react-native-worklets/lib/module/mock'));
require('react-native-reanimated').setUpTests();

// Mock services answer straight away, so no test really waits.
jest.mock('./src/services/wait', () => ({ wait: () => Promise.resolve() }));

// A stand-in web view. Tests drive it through its props.
jest.mock('react-native-webview', () => {
  const React = require('react');
  const { View } = require('react-native');
  class WebView extends React.Component {
    reload() {}
    goBack() {}
    injectJavaScript() {}
    render() {
      return React.createElement(View, this.props);
    }
  }
  return { WebView };
});

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
