const { neon } = require('@neondatabase/serverless');

const defaults = [
  { platform_name: 'وزارة الموارد البشرية', login_url: 'https://es.hrsd.gov.sa/SecureSSL/Login.aspx', username: '1031378746', password: '', sort_order: 1 },
  { platform_name: 'هيئة الزكاة والضريبة والجمارك', login_url: 'https://login.zatca.gov.sa/irj/portal?ume.logon.locale=ar&login=angular', username: '3151827397', password: '', sort_order: 2 },
  { platform_name: 'المركز السعودي للتنافسية والأعمال', login_url: 'https://www.saudibusiness.gov.sa/Identity/Account/Login', username: '1031378746', password: '', sort_order: 3 },
  { platform_name: 'وزارة البلديات والإسكان', login_url: 'https://ssoapp.balady.gov.sa/Account/Login', username: '1031378746', password: '', sort_order: 4 },
  { platform_name: 'قوى', login_url: 'https://sso.qiwa.sa/sign-in', username: '1031378746', password: '', sort_order: 5 },
  { platform_name: 'مدد', login_url: 'https://mudad.com.sa/login', username: '1031378746', password: '', sort_order: 6 },
  { platform_name: 'بوابة أعمالي – غرفة الرياض', login_url: 'https://mybusiness.chamber.sa/Login.aspx', username: '1031378746', password: '', sort_order: 7 },
  { platform_name: 'مقيم', login_url: 'https://muqeem.sa/#/login', username: 'EIADS', password: '', sort_order: 8 },
  { platform_name: 'التأمينات الاجتماعية', login_url: 'https://www.gosi.gov.sa/ar/TaminatyBusinessLogin', username: '1031378746', password: '', sort_order: 9 },
  { platform_name: 'العنوان الوطني', login_url: 'https://beta.address.gov.sa/', username: 'EIADS', password: '', sort_order: 10 }
];

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0, private');
  res.setHeader('Vary', 'x-admin-token');
  const token = req.headers['x-admin-token'];
  if (!process.env.ADMIN_TOKEN || token !== process.env.ADMIN_TOKEN) {
    return res.status(401).json({ error: 'رمز الإدارة غير صحيح' });
  }
  try {
    const sql = neon(process.env.DATABASE_URL);
    if (req.method === 'GET') {
      const rows = await sql`SELECT payload, updated_at FROM public.company_platforms_workspace WHERE workspace_key = 'salman-7055638097' LIMIT 1`;
      return res.status(200).json({ platforms: rows[0]?.payload ?? defaults, updatedAt: rows[0]?.updated_at ?? null });
    }
    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || !Array.isArray(body.platforms) || body.platforms.length > 100) {
        return res.status(400).json({ error: 'بيانات المنصات غير صحيحة' });
      }
      const clean = body.platforms.map((p, i) => ({
        platform_name: String(p.platform_name || '').trim().slice(0, 160),
        login_url: String(p.login_url || '').trim().slice(0, 2000),
        username: String(p.username || '').trim().slice(0, 300),
        password: String(p.password || '').slice(0, 2000),
        sort_order: i + 1
      }));
      if (clean.some(p => !p.platform_name || !/^https:\/\//i.test(p.login_url))) {
        return res.status(400).json({ error: 'كل منصة تحتاج اسمًا ورابط HTTPS صحيحًا' });
      }
      await sql`INSERT INTO public.company_platforms_workspace (workspace_key, payload, updated_at)
        VALUES ('salman-7055638097', ${JSON.stringify(clean)}::jsonb, now())
        ON CONFLICT (workspace_key) DO UPDATE
        SET payload = EXCLUDED.payload, updated_at = now()`;
      return res.status(200).json({ ok: true, updatedAt: new Date().toISOString() });
    }
    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('platforms workspace failed', error);
    return res.status(500).json({ error: 'تعذر تنفيذ العملية السحابية' });
  }
};
