import { VercelRequest, VercelResponse } from '@vercel/node';
import { db } from '../../server/db';
import { orders } from '../../shared/schema';
import { eq } from 'drizzle-orm';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { id } = req.query;

  try {
    if (req.method === 'GET') {
      const [order] = await db.select().from(orders).where(eq(orders.id, id as string));
      
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      return res.status(200).json(order);
    }

    if (req.method === 'PUT') {
      const { status } = req.body;
      
      const updatedOrder = await db.update(orders)
        .set({
          status,
          updatedAt: new Date(),
        })
        .where(eq(orders.id, id as string))
        .returning();

      if (!updatedOrder.length) {
        return res.status(404).json({ error: 'Order not found' });
      }

      return res.status(200).json(updatedOrder[0]);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Order API error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}