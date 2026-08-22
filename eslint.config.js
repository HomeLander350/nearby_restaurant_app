const js = require('@eslint/js');
const expoConfig = require('eslint-config-expo/flat');

module.exports = [js.configs.recommended, ...expoConfig];
