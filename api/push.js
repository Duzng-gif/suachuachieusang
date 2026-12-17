const crypto = require('crypto');
const webpush = require('web-push');

function timingSafeEqualStr(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

module.exports = async function handler(req, res) {
  const publicKey = (process.env.VAPID_PUBLIC_KEY || '').trim();
  const privateKey = (process.env.VAPID_PRIVATE_KEY || '').trim();
  const subject = (process.env.VAPID_SUBJECT || 'mailto:admin@suachuachieusang.vercel.app').trim();
  const pushSecret = (process.env.PUSH_API_SECRET || '').trim();

  // 1. GET /api/push — Trả về VAPID public key (an toàn công khai) cho trình duyệt đăng ký Push
  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.status(200).json({
      configured: Boolean(publicKey && privateKey && pushSecret),
      publicKey: publicKey
    });
  }

  // 2. POST /api/push — Chỉ Google Apps Script (có PUSH_API_SECRET) được phép gửi thông báo
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }

  if (!publicKey || !privateKey || !pushSecret) {
    return res.status(503).json({ success: false, message: 'Push service chưa được cấu hình VAPID/Secret.' });
  }

  const providedSecret = req.headers['x-push-secret'];
  if (!timingSafeEqualStr(providedSecret, pushSecret)) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (e) {
      return res.status(400).json({ success: false, message: 'Invalid JSON body' });
    }
  }
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ success: false, message: 'Missing request body' });
  }

  const rawSubs = Array.isArray(body.subscriptions) ? body.subscriptions.slice(0, 100) : [];
  const notif = body.notification && typeof body.notification === 'object' ? body.notification : {};
  const title = String(notif.title || '⚡ Cảnh báo sự cố chiếu sáng').slice(0, 140);
  const msgBody = String(notif.body || '').slice(0, 300);
  const url = (typeof notif.url === 'string' && notif.url.startsWith('/')) ? notif.url : '/';
  const tag = String(notif.tag || 'sccc-alert').slice(0, 60);
  const urgent = Boolean(notif.urgent);

  const validSubs = rawSubs.filter(function (s) {
    return s &&
      typeof s.endpoint === 'string' &&
      s.endpoint.startsWith('https://') &&
      s.keys &&
      typeof s.keys.p256dh === 'string' && s.keys.p256dh.length > 10 &&
      typeof s.keys.auth === 'string' && s.keys.auth.length > 5;
  });

  if (!validSubs.length) {
    return res.status(200).json({ success: true, sent: 0, failed: 0, expiredEndpoints: [] });
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);

  const payloadStr = JSON.stringify({
    title: title,
    body: msgBody,
    url: url,
    tag: tag,
    urgent: urgent
  });

  const sendOptions = {
    TTL: 86400,
    urgency: urgent ? 'high' : 'normal'
  };

  let sent = 0;
  let failed = 0;
  const expiredEndpoints = [];

  await Promise.allSettled(
    validSubs.map(async function (sub) {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } },
          payloadStr,
          sendOptions
        );
        sent++;
      } catch (err) {
        failed++;
        if (err && (err.statusCode === 404 || err.statusCode === 410)) {
          expiredEndpoints.push(sub.endpoint);
        }
      }
    })
  );

  return res.status(200).json({
    success: true,
    sent: sent,
    failed: failed,
    expiredEndpoints: expiredEndpoints
  });
};
