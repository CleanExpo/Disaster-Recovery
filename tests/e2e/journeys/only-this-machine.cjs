// Loaded before the server under test (UNI-4216). The server may talk to this machine only: every email goes to the
// stand-in mailbox and any other outside connection is refused, whatever library opens it.
const net = require('node:net');

const LOCAL = new Set(['127.0.0.1', '::1', 'localhost']);
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const first = Array.isArray(args[0]) ? args[0][0] : args[0];
  const options =
    typeof first === 'object' && first !== null ? first : { port: first, host: args[1] };
  const host = typeof options.host === 'string' ? options.host : 'localhost';
  if (!options.path && !LOCAL.has(host)) {
    throw new Error(`Journey tests do not reach outside this machine (${host})`);
  }
  return connect.apply(this, args);
};

const realFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
  if (url.hostname !== 'api.resend.com') return realFetch(input, init);
  return realFetch(`${process.env.JOURNEYS_MAILBOX}${url.pathname}`, init);
};
