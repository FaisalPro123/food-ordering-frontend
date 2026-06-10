import React, { useState, useEffect } from 'react';
import { orderAPI } from '../services/api';
import { toast } from 'react-toastify';
import { BASE_URL } from '../services/api';
import { FiPackage, FiMapPin, FiClock, FiFileText, FiImage } from 'react-icons/fi';
import '../styles/main.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await orderAPI.getAll();
      setOrders(response.data.data);
    } catch {
      toast.error('Gagal memuat riwayat pesanan');
    } finally {
      setLoading(false);
    }
  };

  const confirmOrderReceived = async (id) => {
  try {
    await orderAPI.updateStatus(id, 'completed');

    toast.success('Pesanan berhasil dikonfirmasi');

    fetchOrders();
  } catch (error) {
    toast.error('Gagal mengkonfirmasi pesanan');
  }
};

  // Export struk sebagai gambar PNG menggunakan Canvas API
  const handleExportImage = (order) => {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const width = 580;
      const lineH = 32;
      const itemsH = (order.items?.length || 0) * lineH;
      const height = 380 + itemsH + (order.notes ? 60 : 0);

      canvas.width = width;
      canvas.height = height;

      // Background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, width - 8, height - 8);

      // Header strip
      ctx.fillStyle = '#667EEA';
      ctx.fillRect(0, 0, width, 70);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 22px Arial';
      ctx.fillText(' SantapKu - Struk Pemesanan', 30, 42);

      // Info pesanan
      let y = 100;
      ctx.fillStyle = '#374151';
      ctx.font = 'bold 13px Arial';
      ctx.fillText('No. Pesanan :', 30, y);
      ctx.font = '13px Arial';
      ctx.fillText(order.order_number, 170, y);

      y += 24;
      ctx.font = 'bold 13px Arial';
      ctx.fillText('Tanggal     :', 30, y);
      ctx.font = '13px Arial';
      ctx.fillText(new Date(order.created_at).toLocaleString('id-ID'), 170, y);

      y += 24;
      ctx.font = 'bold 13px Arial';
      ctx.fillText('Status      :', 30, y);
      ctx.font = 'bold 13px Arial';
    const statusColors = {
     waiting_payment_confirmation: '#f59e0b',
     processing: '#2563eb',
     waiting_confirmation: '#8b5cf6',
     completed: '#16a34a',
     cancelled: '#dc2626'
    };
      ctx.fillStyle = statusColors[order.status] || '#374151';
      ctx.fillText(order.status.toUpperCase(), 170, y);
      ctx.fillStyle = '#374151';

      y += 24;
      ctx.font = 'bold 13px Arial';
      ctx.fillText('Alamat      :', 30, y);
      ctx.font = '13px Arial';
      const addr = order.delivery_address || '';
      ctx.fillText(addr.length > 55 ? addr.substring(0, 55) + '...' : addr, 170, y);

      // Divider
      y += 20;
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(width - 30, y); ctx.stroke();

      // Table header
      y += 22;
      ctx.fillStyle = '#6B7280';
      ctx.font = 'bold 12px Arial';
      ctx.fillText('MENU', 30, y);
      ctx.fillText('QTY', 330, y);
      ctx.fillText('HARGA', 390, y);
      ctx.fillText('SUBTOTAL', 490, y);

      y += 6;
      ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(width - 30, y); ctx.stroke();

      // Items
      ctx.fillStyle = '#374151';
      ctx.font = '13px Arial';
      (order.items || []).forEach(item => {
        y += lineH;
        const name = (item.food_name || 'Menu').substring(0, 28);
        ctx.fillText(name, 30, y);
        ctx.fillText(item.quantity, 340, y);
        ctx.fillText(`Rp ${Number(item.price).toLocaleString('id-ID')}`, 380, y);
        ctx.fillText(`Rp ${Number(item.subtotal).toLocaleString('id-ID')}`, 480, y);
      });

      // Total area
      y += 16;
      ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(width - 30, y); ctx.stroke();

      y += 24;
      ctx.font = '13px Arial';
      ctx.fillStyle = '#6B7280';
      ctx.fillText('Subtotal makanan', 310, y);
      ctx.fillStyle = '#374151';
      ctx.fillText(`Rp ${Number(order.total_amount).toLocaleString('id-ID')}`, 470, y);

      y += 24;
      ctx.fillStyle = '#6B7280';
      ctx.fillText('Biaya pengiriman', 310, y);
      ctx.fillStyle = '#374151';
      ctx.fillText('Rp 10.000', 490, y);

      y += 10;
      ctx.beginPath(); ctx.moveTo(300, y); ctx.lineTo(width - 30, y); ctx.stroke();

      y += 26;
      ctx.fillStyle = '#667EEA';
      ctx.font = 'bold 15px Arial';
      ctx.fillText('TOTAL BAYAR', 300, y);
      ctx.fillText(`Rp ${(Number(order.total_amount) + 10000).toLocaleString('id-ID')}`, 440, y);

      // Notes
      if (order.notes) {
        y += 30;
        ctx.fillStyle = '#6B7280';
        ctx.font = 'italic 12px Arial';
        ctx.fillText(`Catatan: ${order.notes}`, 30, y);
      }

      // Footer
      y += 30;
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '11px Arial';
      ctx.fillText('Terima kasih telah memesan di SantapKu! ', 30, y);

      // Download
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = `struk_${order.order_number}.png`;
      link.click();
      toast.success('Struk berhasil disimpan sebagai gambar!');
    } catch (err) {
      console.error(err);
      toast.error('Gagal menyimpan struk');
    }
  };

  const getStatusClass = (status) => {
    const map = { completed: 'status-completed', processing: 'status-processing', cancelled: 'status-cancelled' };
    return map[status] || 'status-pending';
  };

  const getStatusText = (status) => {
  const map = {
    completed: '✅ Selesai',
    processing: '🚚 Sedang Diantar',
    waiting_confirmation: '📦 Menunggu Konfirmasi Pelanggan',
    cancelled: '❌ Dibatalkan'
  };

  return map[status] || '⏳ Menunggu';
};

  if (loading) return <div className="loading">Memuat riwayat pesanan...</div>;

  return (
    <div className="orders-page">
      <div className="orders-container">
        <div className="orders-page-header">
          <h1><FiPackage /> Riwayat Pesanan</h1>
          <p>Pantau dan kelola seluruh pesanan kuliner Anda</p>
        </div>

        {orders.length === 0 ? (
          <div className="empty-orders">
            <div className="empty-icon-wrapper">📦</div>
            <h2>Belum ada pesanan</h2>
            <p>Anda belum pernah melakukan pemesanan. Yuk cari makanan lezat!</p>
            <a href="/" className="btn-browse">Lihat Menu</a>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <div key={order.id} className="order-card">

                {/* Header */}
                <div className="order-card-header">
                  <div className="order-meta">
                    <span className="order-no">#{order.order_number}</span>
                    <span className="order-date">
                      <FiClock size={13} />
                      {new Date(order.created_at).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <span className={`order-status-badge ${getStatusClass(order.status)}`}>
                    {getStatusText(order.status)}
                  </span>
                </div>

                {/* Items */}
                <div className="order-card-body">
                  <div className="order-items-section">
                    <h4>Menu Dipesan</h4>
                    <div className="order-items-table">
                      {order.items?.map((item, idx) => (
                        <div key={idx} className="order-item-entry">
                          <div className="oi-image">
                            {item.food_image
                              ? <img src={`${BASE_URL}/uploads/${item.food_image}`} alt={item.food_name} />
                              : <span>🍽️</span>
                            }
                          </div>
                          <div className="oi-name">{item.food_name}</div>
                          <div className="oi-qty">x{item.quantity}</div>
                          <div className="oi-price">Rp {Number(item.subtotal).toLocaleString('id-ID')}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="order-delivery-section">
                    <div className="delivery-row">
                      <FiMapPin className="delivery-icon" />
                      <div>
                        <strong>Alamat Pengiriman</strong>
                        <p>{order.delivery_address}</p>
                      </div>
                    </div>
                    {order.notes && (
                      <div className="delivery-row">
                        <FiFileText className="delivery-icon" />
                        <div>
                          <strong>Catatan</strong>
                          <p className="notes-text">"{order.notes}"</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="order-card-footer">
                  <div className="order-total">
                    <span>Total Pembayaran (+ ongkir)</span>
                    <strong>Rp {(Number(order.total_amount) + 10000).toLocaleString('id-ID')}</strong>
                  </div>
                  <div className="order-footer-actions">
                    <button
                      className="btn-action-sm"
                      onClick={() => handleExportImage(order)}
                      title="Simpan struk sebagai gambar PNG"
                    >
                      <FiImage /> Simpan Struk
                      
                    </button>
                    {order.status === 'waiting_confirmation' && (
                    <button
                   className="btn-action-sm"
                    onClick={() => confirmOrderReceived(order.id)}
                    
                    >
                 Pesanan Sudah Sampai
                 </button>
                 
            )}

                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
