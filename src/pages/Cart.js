import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI, BASE_URL } from '../services/api';
import { toast } from 'react-toastify';
import { FiMinus, FiPlus, FiTrash2, FiShoppingBag } from 'react-icons/fi';
import '../styles/main.css';

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, getTotalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [notes, setNotes] = useState('');
const handleCheckout = async () => {
  if (!deliveryAddress) {
    toast.error('Masukkan alamat pengiriman');
    return;
  }

  try {
    const orderData = {
      items: cartItems.map(item => ({
        food_id: item.id,
        quantity: item.quantity
      })),
      delivery_address: deliveryAddress,
      notes
    };

    const response = await orderAPI.create(orderData);

    const orderId = response.data?.data?.id;

    localStorage.setItem('currentOrderId', orderId);

    navigate('/payment', {
      state: {
        total: getTotalPrice() + 10000
      }
    });
  } catch (error) {
    toast.error('Gagal membuat pesanan');
  }
};

  if (cartItems.length === 0) {
    return (
      <div className="empty-cart">
        <FiShoppingBag className="empty-icon" />
        <h2>Keranjang Anda Kosong</h2>
        <p>Tambahkan makanan !</p>
        <button className="btn-primary" onClick={() => navigate('/')}>
          Lihat Menu
        </button>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <h1>Keranjang Anda</h1>

        <div className="cart-content">
          <div className="cart-items">
            {cartItems.map(item => (
              <div key={item.id} className="cart-item">
                <div className="item-image">
                  {item.image ? (
                    <img src={`${BASE_URL}/uploads/${item.image}`} alt={item.name} />
                  ) : (
                    <div className="no-image"></div>
                  )}
                </div>

                <div className="item-details">
                  <h3>{item.name}</h3>
                  <p className="item-price">Rp {item.price.toLocaleString('id-ID')}</p>
                </div>

                <div className="item-quantity">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="qty-btn">
                    <FiMinus />
                  </button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="qty-btn">
                    <FiPlus />
                  </button>
                </div>

                <div className="item-subtotal">
                  <p>Rp {(item.price * item.quantity).toLocaleString('id-ID')}</p>
                </div>

                <button onClick={() => removeFromCart(item.id)} className="remove-btn">
                  <FiTrash2 />
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>
            
            <div className="summary-row">
              <span>Subtotal</span>
              <span>Rp {getTotalPrice().toLocaleString('id-ID')}</span>
            </div>
            
            <div className="summary-row">
              <span>Delivery Fee</span>
              <span>Rp 10.000</span>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-row total">
              <span>Total</span>
              <span>Rp {(getTotalPrice() + 10000).toLocaleString('id-ID')}</span>
            </div>
            {!showCheckout ? (
               <button
                className="checkout-btn"
                 onClick={handleCheckout}
                    >
                 Proses ke Checkout
                </button>
            ) : (
              <div className="checkout-form">
                <div className="form-group">
                  <label>Alamat Pengiriman *</label>
                  <textarea
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Enter your delivery address"
                    rows="3"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Catatan (Optional)</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add any special instructions"
                    rows="2"
                  />
                </div>

                <button className="checkout-btn" onClick={handleCheckout} disabled={loading}>
                  {loading ? 'Processing...' : 'Place Order'}
                </button>

                <button className="cancel-btn" onClick={() => setShowCheckout(false)}>
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;