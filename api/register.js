const supabase = require('./_supabase');
const { hashPassword } = require('./_password');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const username = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password.trim() : '';

    if (!username || !password) {
      return res.status(400).json({ error: 'Vui lòng điền đầy đủ thông tin' });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username)) {
      return res.status(400).json({ error: 'Email không đúng định dạng' });
    }

    if (username === 'admin') {
      return res.status(400).json({ error: 'Email này không thể sử dụng' });
    }

    const { data: existingUser, error: lookupError } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .maybeSingle();

    if (lookupError) {
      return res.status(500).json({ error: lookupError.message });
    }
    if (existingUser) {
      return res.status(409).json({ error: 'Tài khoản/Email này đã tồn tại, vui lòng chọn email khác!' });
    }

    const { data: user, error } = await supabase
      .from('users')
      .insert([{ username, password_hash: await hashPassword(password), role: 'user' }])
      .select('id, username, role')
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({ error: 'Tài khoản/Email này đã tồn tại, vui lòng chọn email khác!' });
      }
      return res.status(500).json({ error: error.message });
    }

    return res.status(201).json({ user });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
