import React, { useState } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';

function AuthModal({ show, onHide, onLoginSuccess }) {
    const [isRegister, setIsRegister] = useState(false); // Switch giữa Login & Register
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [error, setError] = useState('');

    // Lấy danh sách users đã đăng ký từ localStorage
    const getUsersFromStorage = () => {
        try {
            const users = localStorage.getItem('registeredUsers');
            return users ? JSON.parse(users) : [];
        } catch (e) {
            return [];
        }
    };

    // Hàm kiểm tra định dạng email bằng Regex
    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const trimmedUser = username.trim();
        const trimmedPass = password.trim();

        if (!trimmedUser || !trimmedPass) {
            setError('Vui lòng điền đầy đủ thông tin!');
            return;
        }

        if (isRegister) {
            const currentUsers = getUsersFromStorage();
            // --- LOGIC ĐĂNG KÝ ---

            // 🎯 Check định dạng Email
            if (!validateEmail(trimmedUser)) {
                setError('⚠️ Email không đúng định dạng! Vui lòng nhập dạng email (Ví dụ: abc@gmail.com)');
                return;
            }

            const existingUser = currentUsers.find(
                (u) => u.username.toLowerCase() === trimmedUser.toLowerCase()
            );

            if (existingUser || trimmedUser.toLowerCase() === 'admin') {
                setError('Tài khoản/Email này đã tồn tại, vui lòng chọn email khác!');
                return;
            }

            // Tạo user mới
            const newUser = {
                username: trimmedUser,
                password: trimmedPass,
                fullName: fullName.trim() || trimmedUser,
                role: 'user'
            };

            // Lưu danh sách mới vào localStorage
            const updatedUsers = [...currentUsers, newUser];
            localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));

            alert('🎉 Đăng ký tài khoản thành công! Hãy đăng nhập lại.');
            setIsRegister(false); // Chuyển sang form đăng nhập
            setPassword('');
        } else {
            try {
                const res = await fetch('/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: trimmedUser, password: trimmedPass })
                });
                const data = await res.json();

                if (!res.ok) {
                    throw new Error(data.error || 'Tài khoản hoặc mật khẩu không chính xác!');
                }
                if (!data.user) {
                    throw new Error('Dữ liệu đăng nhập không hợp lệ');
                }

                onLoginSuccess({
                    ...data.user,
                    fullName: data.user.fullName || data.user.username
                });
                onHide();
            } catch (err) {
                setError(err.message || 'Không thể đăng nhập. Vui lòng thử lại.');
            }
        }
    };

    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton className="bg-danger text-white">
                <Modal.Title>{isRegister ? 'Đăng Ký Tài Khoản' : 'Đăng Nhập'}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {error && <Alert variant="danger">{error}</Alert>}

                <Form onSubmit={handleSubmit}>
                    {isRegister && (
                        <Form.Group className="mb-3">
                            <Form.Label>Họ và tên</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Nhập họ và tên"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                            />
                        </Form.Group>
                    )}

                    <Form.Group className="mb-3">
                        <Form.Label>{isRegister ? 'Email' : 'Tên đăng nhập / Email'}</Form.Label>
                        <Form.Control
                            type={isRegister ? "email" : "text"}
                            placeholder={isRegister ? "nhapemail@gmail.com" : "Nhập tên đăng nhập hoặc Email"}
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Mật khẩu</Form.Label>
                        <Form.Control
                            type="password"
                            placeholder="Nhập mật khẩu"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </Form.Group>

                    <Button variant="danger" type="submit" className="w-100 fw-bold">
                        {isRegister ? 'Tạo Tài Khoản' : 'Đăng Nhập'}
                    </Button>
                </Form>

                <div className="text-center mt-3">
                    <small>
                        {isRegister ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}{' '}
                        <span
                            className="text-danger fw-bold cursor-pointer"
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                                setIsRegister(!isRegister);
                                setError('');
                            }}
                        >
                            {isRegister ? 'Đăng nhập ngay' : 'Đăng ký mới'}
                        </span>
                    </small>
                </div>
            </Modal.Body>
        </Modal>
    );
}

export default AuthModal;