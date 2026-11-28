module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0, private');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const token = req.headers['x-admin-token'];
  if (!process.env.ADMIN_TOKEN || token !== process.env.ADMIN_TOKEN) {
    return res.status(401).json({ error: 'غير مصرح' });
  }
  const shareToken = process.env.PLATFORM_SHARE_TOKEN;
  if (!shareToken || shareToken.length < 40) {
    return res.status(503).json({ error: 'رابط المشاركة غير مهيأ' });
  }
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  const proto = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
  return res.status(200).json({ url: proto + '://' + host + '/platform-users.html?key=' + encodeURIComponent(shareToken) });
};