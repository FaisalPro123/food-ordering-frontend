import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import {
  FiUser,
  FiMail,
  FiLock,
  FiPhone,
  FiMapPin
} from 'react-icons/fi';

import '../styles/main.css';

const Auth = ({ type }) => {
  const isLogin = type === 'login';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: ''
  });

  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      if (isLogin) {
        await login(
          formData.email,
          formData.password
        );

        toast.success('Login berhasil!');
        navigate('/');
      } else {
        await register(formData);

        toast.success('Registrasi berhasil!');
        navigate('/login');
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        (isLogin
          ? 'Login gagal'
          : 'Registrasi gagal')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">

          <div className="auth-header">
            <h1>
              {isLogin
                ? ' Welcome Back!'
                : ' Join SantapKu'}
            </h1>

            <p>
              {isLogin
                ? 'Login untuk memesan makanan'
                : 'Buat akun untuk mulai memesan'}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="auth-form"
          >

            {!isLogin && (
              <div className="form-group">
                <label>Nama Lengkap</label>

                <div className="input-with-icon">
                  <FiUser className="input-icon" />

                  <input
                    type="text"
                    name="name"
                    placeholder="Masukkan nama"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label>Email</label>

              <div className="input-with-icon">
                <FiMail className="input-icon" />

                <input
                  type="email"
                  name="email"
                  placeholder="Masukkan email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>

              <div className="input-with-icon">
                <FiLock className="input-icon" />

                <input
                  type="password"
                  name="password"
                  placeholder="Masukkan password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength="6"
                />
              </div>
            </div>

            {!isLogin && (
              <>
                <div className="form-group">
                  <label>No HP</label>

                  <div className="input-with-icon">
                    <FiPhone className="input-icon" />

                    <input
                      type="text"
                      name="phone"
                      placeholder="Masukkan nomor HP"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Alamat</label>

                  <div className="input-with-icon">
                    <FiMapPin className="input-icon" />

                    <textarea
                      name="address"
                      rows="3"
                      placeholder="Masukkan alamat"
                      value={formData.address}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              className="auth-btn"
              disabled={loading}
            >
              {loading
                ? (
                  isLogin
                    ? 'Loading...'
                    : 'Registering...'
                )
                : (
                  isLogin
                    ? 'Login'
                    : 'Register'
                )}
            </button>

          </form>

          <div className="auth-footer">
            {isLogin ? (
              <p>
                Belum punya akun?
                <Link to="/register">
                  {' '}Daftar disini
                </Link>
              </p>
            ) : (
              <p>
                Sudah punya akun?
                <Link to="/login">
                  {' '}Login disini
                </Link>
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Auth;