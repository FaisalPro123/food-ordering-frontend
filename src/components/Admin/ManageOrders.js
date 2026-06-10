import React, { useState, useEffect } from 'react';
import { orderAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { FiEye, FiTrash2, FiX } from 'react-icons/fi';
import './AdminComponents.css';

const STATUS_OPTIONS = ['pending', 'processing', 'completed', 'cancelled'];

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await orderAPI.getAll();
      setOrders(res.data.data);
    } catch {
      toast.error('Gagal memuat pesanan');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await orderAPI.updateStatus(orderId, newStatus);
      toast.success('Status berhasil diupdate');
      fetchOrders();
    } catch {
      toast.error('Gagal mengupdate status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus pesanan ini?')) return;
    try {
      await orderAPI.delete(id);
      toast.success('Pesanan dihapus');
      fetchOrders();
    } catch {
      toast.error('Gagal menghapus');
    }
  };

  const handleViewDetail = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const getStatusClass = (status) => {
    const map = {
      pending: 'status-pending',
      processing: 'status-processing',
      completed: 'status-completed',
      cancelled: 'status-cancelled'
    };
    return map[status] || '';
  };

  if (loading) return <div className="section-loading">Memuat data...</div>;

  return (
    <div className="admin-section">
      <div className="section-header">
        <div>
          <h2>Kelola Pesanan</h2>
          <p className="section-subtitle">
            Total: <strong>{orders.length}</strong> pesanan
          </p>
        </div>
        <div className="stats-row">
          {STATUS_OPTIONS.map(s => (
            <div key={s} className={`stat-chip ${getStatusClass(s)}`}>
              {orders.filter(o => o.status === s).length} {s}
            </div>
          ))}
        </div>
      </div>

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>No. Pesanan</th>
              <th>Pelanggan</th>
              <th>Total</th>
              <th>Status</th>
              <th>Tanggal</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-row">Belum ada pesanan</td>
              </tr>
            ) : (
              orders.map(order => (
                <tr key={order.id}>
                  <td>
                    <span className="order-number">{order.order_number}</span>
                  </td>
                  <td>
                    <div>
                      <strong>{order.customer_name}</strong>
                      <p className="table-sub">{order.customer_email}</p>
                      {order.customer_phone && (
                        <p className="table-sub">{order.customer_phone}</p>
                      )}
                    </div>
                  </td>
                  <td className="td-price">
                    <strong>Rp {order.total_amount.toLocaleString('id-ID')}</strong>
                  </td>
                  <td>
                    <select
                      className={`status-select ${getStatusClass(order.status)}`}
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map(s => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <div>
                      {new Date(order.created_at).toLocaleDateString('id-ID')}
                      <p className="table-sub">
                        {new Date(order.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-view" onClick={() => handleViewDetail(order)} title="Detail">
                        <FiEye />
                      </button>
                      <button className="btn-delete" onClick={() => handleDelete(order.id)} title="Hapus">
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Detail Order */}
      {showModal && selectedOrder && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Detail Pesanan</h3>
              <button className="btn-close" onClick={() => setShowModal(false)}><FiX /></button>
            </div>
            <div className="modal-body">
              <div className="detail-row">
                <span className="detail-label">No. Pesanan</span>
                <span className="detail-value order-number">{selectedOrder.order_number}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Pelanggan</span>
                <span className="detail-value">{selectedOrder.customer_name}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Email</span>
                <span className="detail-value">{selectedOrder.customer_email}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Telepon</span>
                <span className="detail-value">{selectedOrder.customer_phone || '—'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Alamat</span>
                <span className="detail-value">{selectedOrder.delivery_address}</span>
              </div>
              {selectedOrder.notes && (
                <div className="detail-row">
                  <span className="detail-label">Catatan</span>
                  <span className="detail-value">{selectedOrder.notes}</span>
                </div>
              )}
              <div className="detail-row">
                <span className="detail-label">Status</span>
                <span className={`status-pill ${getStatusClass(selectedOrder.status)}`}>
                  {selectedOrder.status}
                </span>
              </div>
              <hr className="modal-divider" />
              <h4>Item Pesanan</h4>
              <div className="order-items-list">
                {selectedOrder.items?.map((item, i) => (
                  <div key={i} className="order-item-row">
                    <span className="item-food-name">{item.food_name}</span>
                    <span className="item-qty">x{item.quantity}</span>
                    <span className="item-subtotal">Rp {item.subtotal.toLocaleString('id-ID')}</span>
                  </div>
                ))}
              </div>
              <div className="order-total-row">
                <span>Total Pembayaran</span>
                <span className="total-amount">Rp {selectedOrder.total_amount.toLocaleString('id-ID')}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageOrders;
