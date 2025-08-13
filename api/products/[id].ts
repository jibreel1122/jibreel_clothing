import { VercelRequest, VercelResponse } from '@vercel/node';
import { db } from '../../server/db';
import { products } from '../../shared/schema';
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
      const [product] = await db.select().from(products).where(eq(products.id, id as string));
      
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      return res.status(200).json(product);
    }

    if (req.method === 'PUT') {
      const { name, description, price, category, images, sizes, colors, stock, isActive } = req.body;
      
      const updatedProduct = await db.update(products)
        .set({
          name,
          description,
          price,
          category,
          images: typeof images === 'string' ? images.split(',').map((img: string) => img.trim()) : images,
          sizes: typeof sizes === 'string' ? sizes.split(',').map((size: string) => size.trim()) : sizes,
          colors: typeof colors === 'string' ? colors.split(',').map((color: string) => color.trim()) : colors,
          stock: parseInt(stock) || 0,
          isActive,
          updatedAt: new Date(),
        })
        .where(eq(products.id, id as string))
        .returning();

      if (!updatedProduct.length) {
        return res.status(404).json({ error: 'Product not found' });
      }

      return res.status(200).json(updatedProduct[0]);
    }

    if (req.method === 'DELETE') {
      const deletedProduct = await db.delete(products)
        .where(eq(products.id, id as string))
        .returning();

      if (!deletedProduct.length) {
        return res.status(404).json({ error: 'Product not found' });
      }

      return res.status(200).json({ message: 'Product deleted successfully' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Product API error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}