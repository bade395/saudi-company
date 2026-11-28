const { neon } = require('@neondatabase/serverless');
const crypto = require('crypto');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0, private');
  res.setHeader('Vary', 'Accept-Encoding');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const supplied = String(req.query?.key || '');
  const expected = String(process.env.PLATFORM_SHARE_TOKEN || '');
  const valid = supplied.length === expected.length && expected.length >= 40 &&
    crypto.timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
  if (!valid) return res.status(403).json({ error: 'رابط المشاركة غير صالح' });
  try {
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`SELECT payload, updated_at
      FROM public.company_platforms_workspace
      WHERE workspace_key = 'salman-7055638097' LIMIT 1`;
    const platforms = Array.isArray(rows[0]?.payload) ? rows[0].payload : [];
    return res.status(200).json({ platforms, updatedAt: rows[0]?.updated_at ?? null });
  } catch (error) {
    console.error('shared platform users read failed', error);
    return res.status(503).json({ error: 'تعذر الاتصال بقاعدة البيانات السحابية' });
  }
};