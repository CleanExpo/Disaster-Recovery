// Stand-in mailbox for the journey tests (UNI-4216): keeps each email the app sends, so a test can prove what a customer
// would receive. Nothing leaves this machine.
//   POST /emails              what the app calls in place of the email provider
//   GET  /__mail?to=<address> the emails sent to one address
import http from 'node:http';

const mail = [];
http
  .createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const send = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    if (url.pathname === '/__health') return send(200, { ok: true });
    if (url.pathname === '/__mail') {
      return send(
        200,
        mail.filter((m) => m.to.includes(url.searchParams.get('to'))),
      );
    }
    if (url.pathname !== '/emails' || req.method !== 'POST')
      return send(404, { message: 'not found' });
    let raw = '';
    for await (const chunk of req) raw += chunk;
    const email = JSON.parse(raw);
    mail.push({ to: [email.to].flat(), subject: email.subject, html: email.html });
    return send(200, { id: `mail-${mail.length}` });
  })
  .listen(Number(process.env.JOURNEYS_MAILBOX_PORT), '127.0.0.1');
