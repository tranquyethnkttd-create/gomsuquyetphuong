const supabase = require('./_supabase');

function toFrontendOrder(row) {
  return {
    id: row.id,
    userId: row.user_id,
    customerName: row.customer_name,
    phone: row.phone,
    address: row.address,
    items: row.items,
    totalAmount: Number(row.total_amount),
    status: row.status,
    createdAt: row.created_at_text || row.created_at,
  };
}

module.exports = async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) return res.status(500).json({ error: error.message });
      return res.status(200).json(data.map(toFrontendOrder));
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const { data, error } = await supabase
        .from('orders')
        .insert([{
          id: body.id || `DH-${Date.now()}`,
          user_id: body.userId || 'guest',
          customer_name: body.customerName,
          phone: body.phone,
          address: body.address,
          items: body.items || [],
          total_amount: body.totalAmount || 0,
          status: body.status || 'Chờ xác nhận',
          created_at_text: body.createdAt || new Date().toLocaleString('vi-VN'),
        }])
        .select()
        .single();

      if (error) return res.status(500).json({ error: error.message });
      return res.status(201).json(toFrontendOrder(data));
    }

    if (req.method === 'PATCH') {
      const id = req.query.id;
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!id) return res.status(400).json({ error: 'Thiếu id đơn hàng' });
      if (!body?.status) return res.status(400).json({ error: 'Thiếu trạng thái đơn hàng' });

      const { data, error } = await supabase
        .from('orders')
        .update({ status: body.status })
        .eq('id', id)
        .select()
        .single();

      if (error) return res.status(500).json({ error: error.message });
      return res.status(200).json(toFrontendOrder(data));
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};