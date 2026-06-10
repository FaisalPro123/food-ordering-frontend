import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { orderAPI } from '../services/api';

const Payment = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { clearCart } = useCart();
  

  const total = state?.total || 0;
const handlePayment = async () => {
  try {
    const orderId = localStorage.getItem('currentOrderId');

    console.log('Order ID:', orderId);

    if (!orderId) {
      alert('Order ID tidak ditemukan');
      return;
    }

    await orderAPI.updateStatus(
      orderId,
      'waiting_payment_confirmation'
    );

    clearCart();

    localStorage.removeItem('currentOrderId');

    alert('Pembayaran Berhasil');

    navigate('/orders');
  } catch (error) {
    console.error(error);
    alert('Gagal memperbarui status pesanan');
  }
};

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px'
      }}
    >
      <h1>Pembayaran</h1>

      <h3>Total Pembayaran</h3>

      <h2>Rp {total.toLocaleString('id-ID')}</h2>

      <div
        style={{
          textAlign: 'center',
          marginTop: '20px'
        }}
      >
        <h3>Scan QRIS</h3>

        <img
          src="/qris.png"
          alt="QRIS"
          style={{
            width: '300px',
            height: '300px',
            objectFit: 'contain',
            display: 'block',
            margin: '20px auto'
          }}
        />

        <p>Silakan scan QRIS untuk melakukan pembayaran.</p>
      </div>

      <button
        className="checkout-btn"
        onClick={handlePayment}
        style={{
          width: '400px',
          marginTop: '20px'
        }}
      >
        Saya Sudah Bayar
      </button>
    </div>
  );
};

export default Payment;