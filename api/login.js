const supabase = require('./_supabase');
const { verifyPassword } = require('./_password');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const username = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password.trim() : '';

    if (!username || !password) {
      return res.status(400).json({ error: 'Vui lòng nhập tài khoản và mật khẩu' });
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, password_hash, role')
      .eq('username', username)
      .single();

    if (error || !user || !(await verifyPassword(password, user.password_hash))) {
      return res.status(401).json({ error: 'Sai tài khoản hoặc mật khẩu' });
    }

    return res.status(200).json({
      user: { id: user.id, username: user.username, role: user.role },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};