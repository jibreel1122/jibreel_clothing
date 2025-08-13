import { VercelRequest, VercelResponse } from '@vercel/node';
import { db } from '../server/db';
import { products } from '../shared/schema';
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
      const allProducts = await db.select().from(products).where(eq(products.isActive, true));
      return res.status(200).json(allProducts);
    }

    if (req.method === 'POST') {
      const { name, description, price, category, images, sizes, colors, stock } = req.body;
      
      const newProduct = await db.insert(products).values({
        name,
        description,
        price,
        category,
        images: images.split(',').map((img: string) => img.trim()),
        sizes: sizes.split(',').map((size: string) => size.trim()),
        colors: colors.split(',').map((color: string) => color.trim()),
        stock: parseInt(stock) || 0,
        isActive: true,
      }).returning();

      return res.status(201).json(newProduct[0]);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Products API error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}