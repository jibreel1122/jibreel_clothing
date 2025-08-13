import { VercelRequest, VercelResponse } from '@vercel/node';
import { db } from '../server/db';
import { discounts } from '../shared/schema';
import { eq } from 'drizzle-orm';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    if (req.method === 'GET') {
      const allDiscounts = await db.select().from(discounts).where(eq(discounts.isActive, true));
      return res.status(200).json(allDiscounts);
    }

    if (req.method === 'POST') {
      const { code, percentage, validUntil } = req.body;
      
      const newDiscount = await db.insert(discounts).values({
        code,
        percentage,
        validUntil: new Date(validUntil),
        isActive: true,
      }).returning();

      return res.status(201).json(newDiscount[0]);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Discounts API error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}