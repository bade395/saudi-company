const { neon } = require('@neondatabase/serverless');

const defaults = [
  { platform_name: 'وزارة الموارد البشرية', login_url: 'https://es.hrsd.gov.sa/SecureSSL/Login.aspx', username: '1031378746', password: '', sort_order: 1 },
  { platform_name: 'هيئة الزكاة والضريبة والجمارك', login_url: 'https://login.zatca.gov.sa/irj/portal?ume.logon.locale=ar&login=angular', username: '3151827397', password: '', sort_order: 2 },
  { platform_name: 'المركز السعودي للتنافسية والأعمال', login_url: 'https://www.saudibusiness.gov.sa/Identity/Account/Login?returnUrl=%2Fconnect%2Fauthorize%2Fcallback%3Fclient_id%3DInvestorPortal%26redirect_uri%3Dhttps%253A%252F%252Fe2.business.sa%252Fauth%252Fcallback%26response_type%3Dcode%26scope%3DBlackListApi%2520SchoolLicenseAPI%2520RatingApi%2520userprofileapis%2520ReserveTradeNameAPI%2520QRApis%2520InvestorPortalApi%2520proxyapi%2520openid%2520profile%2520roles%2520offline_access%2520servicecatalogapis%2520delegationapi%2520requestapi%2520lookupapis%2520api%2520EAuthenticateAPI%2520AttachmentAPI%2520RecipientsCrNotificationsApi%2520notificationapi%26state%3D6fabd84d5fc84c6c8d01a98327574d29%26code_challenge%3DNmZ4rVsLc0CWlLdqxy4nFDw9h3wIh6C7Im2KnnHl8N8%26code_challenge_method%3DS256%26response_mode%3Dquery', username: '1031378746', password: '', sort_order: 3 },
  { platform_name: 'وزارة البلديات والإسكان', login_url: 'https://ssoapp.balady.gov.sa/Account/Login?ReturnUrl=%2Fconnect%2Fauthorize%2Fcallback%3Fclient_id%3DBalady.Inbox.MyRequests%26redirect_uri%3Dhttps%253A%252F%252Fapps.balady.gov.sa%252FEservices%252FInquiries%252Fsignin-oidc%26response_type%3Dcode%2520id_token%26scope%3Dopenid%2520profile%2520%26state%3DOpenIdConnect.AuthenticationProperties%253Duipw2LFkzzN7EktzC84sJ-jc6JWP_50QhBp9oA841RVvqnMfTW5QhZ4jqYkbV73ya99wGP59MevgDFWdwAByab-SDcfxPwTBTPpRZc8JldmqV0Nqk4CRObgubiOxC9AixKrDJesDlQgiYpfb4LjFgRltJ7gkFe-1RbSZ_PhqIogOQr76QYoISFGUnDcKI56jBoNzDe0cSdCCjqLIEjn3kMY_F3ZSHxlbnRkxLfs4gGZshknBz6DZM5KUxFwlTmjieSpvnG1wWNueAI_DFI0bWa_IsB4%26response_mode%3Dform_post%26nonce%3D639314460073352593.NDZmNDdhMDAtMzUwZC00MjM4LTliODAtNjU4YWY2Nzk3OGNkYTY3NGNiZTgtMDNlYS00YmUxLWE5YzAtZDQ0YTE0Nzg3MTcw%26x-client-SKU%3DID_NET472%26x-client-ver%3D8.9.0.0', username: '1031378746', password: '', sort_order: 4 },
  { platform_name: 'قوى', login_url: 'https://sso.qiwa.sa/sign-in?client_id=qiwa&redirect_uri=https%3A%2F%2Fauth.qiwa.sa%2Foauth%2Fcallback&response_type=code&scope=openid+email+phone+profile&state=lLI9XVHbzVBAy5LErOtwPUMjtqfQr39S1t7Thj-vdmQ&code_challenge=Ch4x_9Nqu3UbXQWBAUPnlOe9Kkrs9y9ImQoLPfj6ApA&code_challenge_method=S256', username: '1031378746', password: '', sort_order: 5 },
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
      if (clean.some(p => !p.platform_name || (p.login_url && !/^https:\/\//i.test(p.login_url)))) {
        return res.status(400).json({ error: 'اسم المنصة مطلوب، والرابط إن وُجد يجب أن يكون HTTPS صحيحًا' });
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
