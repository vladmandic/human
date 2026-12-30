/**
 * Polyfill for Node.js versions where `util.isNullOrUndefined` has been removed (Node 26+).
 * tfjs-node 4.22 still references it internally, which otherwise causes
 * `TypeError: (0, util_1.isNullOrUndefined) is not a function` on first tensor cast.
 * Loaded via `--require` in package.json scripts; forked child processes inherit execArgv.
 */
const nodeUtil = require('util'); // eslint-disable-line node/no-deprecated-api

if (nodeUtil.isNullOrUndefined === undefined) nodeUtil.isNullOrUndefined = (value) => value === null || value === undefined; // eslint-disable-line node/no-deprecated-api
