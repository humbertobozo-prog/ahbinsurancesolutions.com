import type { Request, Response } from 'express';

const ALLOWED_ORIGINS = new Set([
  'https://www.ahbinsurancesolutions.com',
  'https://ahbinsurancesolutions.com',
]);

export default function handler(req: Request, res: Response) {
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
  if (ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const cleanStr = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

  const name = cleanStr(body.name, 120);
  const phone = cleanStr(body.phone, 30);
  const email = cleanStr(body.email, 160).toLowerCase();
  const zipCode = cleanStr(body.zipCode, 5);
  const county = cleanStr(body.county, 60);
  const birthYear = cleanStr(body.birthYear, 4);
  const product = cleanStr(body.product || body.topic, 60);
  const consultationMode = cleanStr(body.consultationMode, 40);
  const leadId = cleanStr(body.leadId, 128);

  if (name.length < 2 || phone.replace(/\D/g, '').length < 7) {
    return res.status(400).json({ error: 'Valid name and phone number are required fields' });
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email address format' });
  }

  console.log(
    `[Vercel Serverless] Lead submission received: ${leadId || 'pending'} | County: ${county || 'N/A'} | ZIP: ${zipCode || 'N/A'} | Birth Year: ${birthYear || 'N/A'} | Product: ${product || 'N/A'} | Mode: ${consultationMode || 'N/A'}`
  );

  return res.status(200).json({
    success: true,
    leadId: leadId || undefined,
    county: county || undefined,
    product: product || undefined,
    consultationMode: consultationMode || undefined,
    message: 'Lead intake validated successfully.',
    timestamp: new Date().toISOString(),
  });
}
