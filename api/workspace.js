const { neon } = require('@neondatabase/serverless');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Vary', 'Authorization');
  if (req.method === 'GET') {
    const suppliedToken = req.headers['x-admin-token'];
    if (suppliedToken && (!process.env.ADMIN_TOKEN || suppliedToken !== process.env.ADMIN_TOKEN)) {
      return res.status(401).json({ error: 'رمز الإدارة غير صحيح' });
    }
    try {
      const sql = neon(process.env.DATABASE_URL);
      const rows = await sql`SELECT payload, updated_at FROM public.company_workspace_data WHERE workspace_key = 'salman-7055638097' LIMIT 1`;
      let payload = rows[0]?.payload ?? null;
      // One-time migration: replace only the exact old placeholder activity list.
      const oldActivities = ['خدمات إدارة المشاريع','مقدم خدمات شركات','دراسات واستشارات إدارية','استشارات تطوير المشاريع','الاستشارات والدراسات والبحوث البيئية'];
      const approvedActivities = [
        'إعادة تأهيل وهيكلة العمليات الإدارية والمالية والتشغيلية للمنشآت (702014)',
        'أنشطة الخدمات الإدارية المتكاملة للمكاتب (8211)',
        'الأنشطة المعمارية الهندسية والخدمات الاستشارية الفنية المتصلة بها (7110)',
        'تقديم خدمات الاستشارات الإدارية العليا (702017)',
        'أنشطة الإستشارات البيئية (749033)',
        'التحقق من صحة الوثائق والمستندات والبيانات (702012)',
        'أنشطة الخدمات الإدارية المتكاملة للمكاتب (821100)',
        'تقديم خدمات الاستشارات في مجال السلامة والصحة المهنية (702032)'
      ];
      if (payload?.company?.activities?.length === oldActivities.length &&
          oldActivities.every((activity, index) => payload.company.activities[index] === activity)) {
        payload = { ...payload, company: { ...payload.company, activities: approvedActivities } };
        await sql`UPDATE public.company_workspace_data
          SET payload = ${JSON.stringify(payload)}::jsonb, updated_at = now()
          WHERE workspace_key = 'salman-7055638097'`;
      }
      return res.status(200).json({ data: payload, updatedAt: rows[0]?.updated_at ?? null });
    } catch (error) {
      console.error('workspace read failed', error);
      return res.status(503).json({ error: 'تعذر الاتصال بقاعدة البيانات السحابية' });
    }
  }
  if (req.method === 'PUT') {
    const token = req.headers['x-admin-token'];
    if (!process.env.ADMIN_TOKEN || token !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({ error: 'غير مصرح بالتعديل' });
    }
    try {
      const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!payload || !payload.company || !Array.isArray(payload.tasks)) {
        return res.status(400).json({ error: 'صيغة البيانات غير صحيحة' });
      }
      if (JSON.stringify(payload).length > 900000) {
        return res.status(413).json({ error: 'حجم البيانات أكبر من المسموح' });
      }
      const sql = neon(process.env.DATABASE_URL);
      await sql`INSERT INTO public.company_workspace_data (workspace_key, payload, updated_at)
        VALUES ('salman-7055638097', ${JSON.stringify(payload)}::jsonb, now())
        ON CONFLICT (workspace_key) DO UPDATE
        SET payload = EXCLUDED.payload, updated_at = now()`;
      return res.status(200).json({ ok: true, updatedAt: new Date().toISOString() });
    } catch (error) {
      console.error('workspace write failed', error);
      return res.status(500).json({ error: 'تعذر حفظ البيانات السحابية' });
    }
  }
  res.setHeader('Allow', 'GET, PUT');
  return res.status(405).json({ error: 'Method not allowed' });
};