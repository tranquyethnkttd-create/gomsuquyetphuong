const supabase = require('./_supabase');

function toFrontendProduct(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    subCategory: row.sub_category,
    price: Number(row.price),
    originalPrice: row.original_price ? Number(row.original_price) : undefined,
    image: row.image,
    images: row.images,
    description: row.description,
    meaning: row.meaning,
    height: row.height,
    material: row.material,
    color: row.color,
    status: row.status,
    featured: row.featured,
    inStock: row.in_stock,
    details: row.details,
    itemsIncluded: row.items_included,
  };
}

module.exports = async function handler(req, res) {
  try {
    // GET: Lấy toàn bộ sản phẩm
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) return res.status(500).json({ error: error.message });
      return res.status(200).json(data.map(toFrontendProduct));
    }

    // POST: Thêm sản phẩm mới
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const { data, error } = await supabase
        .from('products')
        .insert([{
          id: body.id || `SP-${Date.now()}`,
          name: body.name,
          category: body.category,
          sub_category: body.subCategory || null,
          price: body.price,
          original_price: body.originalPrice || null,
          image: body.image || null,
          images: body.images || null,
          description: body.description || null,
          meaning: body.meaning || null,
          height: body.height || null,
          material: body.material || null,
          color: body.color || null,
          status: body.status || 'Còn hàng',
          featured: Boolean(body.featured),
          in_stock: body.inStock !== false,
          details: body.details || null,
          items_included: body.itemsIncluded || null,
        }])
        .select()
        .single();

      if (error) return res.status(500).json({ error: error.message });
      return res.status(201).json(toFrontendProduct(data));
    }

    // PUT: Sửa sản phẩm
    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body.id) return res.status(400).json({ error: 'Thiếu id sản phẩm' });

      const { data, error } = await supabase
        .from('products')
        .update({
          name: body.name,
          category: body.category,
          sub_category: body.subCategory || null,
          price: body.price,
          original_price: body.originalPrice || null,
          image: body.image || null,
          description: body.description || null,
          status: body.status || 'Còn hàng',
          featured: Boolean(body.featured),
          in_stock: body.inStock !== false,
        })
        .eq('id', body.id)
        .select()
        .single();

      if (error) return res.status(500).json({ error: error.message });
      return res.status(200).json(toFrontendProduct(data));
    }

    // DELETE: Xóa sản phẩm (/api/products?id=DT001)
    if (req.method === 'DELETE') {
      const id = req.query.id;
      if (!id) return res.status(400).json({ error: 'Thiếu id sản phẩm' });

      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) return res.status(500).json({ error: error.message });
      return res.status(200).json({ deleted: true, id });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};