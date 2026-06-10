import React, { useState, useEffect, useRef } from 'react';
import { categoryAPI, foodAPI, orderAPI, exportAPI, BASE_URL } from '../services/api';
import { toast } from 'react-toastify';
import { 
  FiEdit2, FiTrash2, FiActivity, FiDownload, 
  FiLayers, FiCoffee, FiShoppingBag, FiRefreshCw 
} from 'react-icons/fi';
import '../styles/main.css';

const Admin = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [categories, setCategories] = useState([]);
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '', icon: '🍔' });
  const [editingCategory, setEditingCategory] = useState(null);
  
  const [foodForm, setFoodForm] = useState({ 
    category_id: '', name: '', description: '', price: '', is_available: true 
  });
  const [foodImage, setFoodImage] = useState(null);
  const [editingFood, setEditingFood] = useState(null);
  
  const fileInputRef = useRef();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [catRes, foodRes, orderRes] = await Promise.all([
        categoryAPI.getAll(),
        foodAPI.getAll(),
        orderAPI.getAll()
      ]);
      setCategories(catRes.data.data);
      setFoods(foodRes.data.data);
      setOrders(orderRes.data.data);
    } catch (error) {
      toast.error('Gagal mengambil data dari server');
    } finally {
      setLoading(false);
    }
  };


  const handleExport = async (type) => {
    try {
      let response;
      let filename = '';
      
      toast.info('Menyiapkan file laporan...');
      
      if (type === 'orders_excel') {
        response = await exportAPI.ordersExcel();
        filename = `Laporan_Pesanan_${Date.now()}.xlsx`;
      } else if (type === 'orders_pdf') {
        response = await exportAPI.ordersPDF();
        filename = `Laporan_Pesanan_${Date.now()}.pdf`;
      } else if (type === 'foods_excel') {
        response = await exportAPI.foodsExcel();
        filename = `Daftar_Menu_${Date.now()}.xlsx`;
      }
      
      const blob = new Blob([response.data], { 
        type: type.includes('excel') 
          ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
          : 'application/pdf' 
      });
      
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      window.URL.revokeObjectURL(link.href);
      toast.success('Laporan berhasil diunduh!');
    } catch (error) {
      console.error(error);
      toast.error('Gagal mengekspor laporan');
    }
  };

  //kategori crud nya
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await categoryAPI.update(editingCategory.id, categoryForm);
        toast.success('Kategori berhasil diperbarui!');
      } else {
        await categoryAPI.create(categoryForm);
        toast.success('Kategori baru ditambahkan!');
      }
      setCategoryForm({ name: '', description: '', icon: '🍔' });
      setEditingCategory(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal menyimpan kategori');
    }
  };

  const handleEditCategory = (cat) => {
    setEditingCategory(cat);
    setCategoryForm({
      name: cat.name,
      description: cat.description || '',
      icon: cat.icon || '🍔'
    });
  };

  const handleDeleteCategory = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus kategori ini?')) {
      try {
        await categoryAPI.delete(id);
        toast.success('Kategori terhapus!');
        fetchData();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Gagal menghapus kategori');
      }
    }
  };


  const handleFoodSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('category_id', foodForm.category_id);
      formData.append('name', foodForm.name);
      formData.append('description', foodForm.description);
      formData.append('price', foodForm.price);
      formData.append('is_available', foodForm.is_available);
      if (foodImage) {
        formData.append('image', foodImage);
      }

      if (editingFood) {
        await foodAPI.update(editingFood.id, formData);
        toast.success('Menu makanan berhasil diperbarui!');
      } else {
        await foodAPI.create(formData);
        toast.success('Menu makanan baru ditambahkan!');
      }

      setFoodForm({ category_id: '', name: '', description: '', price: '', is_available: true });
      setFoodImage(null);
      setEditingFood(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal menyimpan makanan');
    }
  };

  const handleEditFood = (food) => {
    setEditingFood(food);
    setFoodForm({
      category_id: food.category_id,
      name: food.name,
      description: food.description || '',
      price: food.price,
      is_available: food.is_available ? true : false
    });
  };

  const handleDeleteFood = async (id) => {
    if (window.confirm('Hapus menu makanan ini?')) {
      try {
        await foodAPI.delete(id);
        toast.success('Menu makanan terhapus!');
        fetchData();
      } catch (error) {
        toast.error('Gagal menghapus menu makanan');
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await orderAPI.updateStatus(orderId, newStatus);
      toast.success(`Status pesanan diperbarui menjadi ${newStatus}`);
      fetchData();
    } catch (error) {
      toast.error('Gagal memperbarui status pesanan');
    }
  };

  
  const totalRevenue = orders
    .filter(o => o.status === 'completed')
    .reduce((sum, o) => sum + parseFloat(o.total_amount), 0);

  if (loading) {
    return <div className="loading">Mengunduh data dashboard admin...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-container">
        
        {/* Sidebar Nav */}
        <div className="admin-sidebar">
          <div className="sidebar-header">
            <h3> SantapKu Admin</h3>
            <p>Sistem Pengendalian Menu & Pesanan</p>
          </div>
          
          <div className="sidebar-menu">
            <button 
              className={`menu-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <FiActivity /> Dashboard & Laporan
            </button>
            <button 
              className={`menu-item ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <FiShoppingBag /> Pesanan Masuk ({orders.filter(o => o.status === 'pending' || o.status === 'processing').length})
            </button>
            <button 
              className={`menu-item ${activeTab === 'foods' ? 'active' : ''}`}
              onClick={() => setActiveTab('foods')}
            >
              <FiCoffee /> Kelola Menu Makanan
            </button>
            <button 
              className={`menu-item ${activeTab === 'categories' ? 'active' : ''}`}
              onClick={() => setActiveTab('categories')}
            >
              <FiLayers /> Kelola Kategori Master
            </button>
          </div>
          
          <button className="sidebar-refresh-btn" onClick={fetchData}>
            <FiRefreshCw /> Refresh Data
          </button>
        </div>

        {/* Content Section */}
        <div className="admin-content-area">
          
          {/* DASHBOARD & REPORTS */}
          {activeTab === 'dashboard' && (
            <div className="tab-pane">
              <h2>Dashboard Ringkasan</h2>
              <p className="tab-desc">Pantau kinerja penjualan dan unduh laporan komprehensif</p>
              
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon revenue"><FiActivity /></div>
                  <div className="stat-info">
                    <span>Total Pendapatan</span>
                    <h3>Rp {totalRevenue.toLocaleString('id-ID')}</h3>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon orders"><FiShoppingBag /></div>
                  <div className="stat-info">
                    <span>Total Transaksi</span>
                    <h3>{orders.length} Pesanan</h3>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon foods"><FiCoffee /></div>
                  <div className="stat-info">
                    <span>Menu Makanan</span>
                    <h3>{foods.length} Item</h3>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon categories"><FiLayers /></div>
                  <div className="stat-info">
                    <span>Kategori Menu</span>
                    <h3>{categories.length} Kategori</h3>
                  </div>
                </div>
              </div>

              <div className="admin-section export-reports-section">
                <h3>Ekspor Laporan Laba & Data Master</h3>
                <p>Ekspor langsung data transaksi dan logistik untuk pelaporan ke format spreadsheet Excel (.xlsx) atau Dokumen PDF.</p>
                
                <div className="export-actions-grid">
                  <div className="export-card">
                    <h4>Rekapitulasi Semua Pesanan (Excel)</h4>
                    <p>Unduh spreadsheet komprehensif berisi semua data pesanan, detail pemesan, total nominal, dan status.</p>
                    <button className="btn btn-primary" onClick={() => handleExport('orders_excel')}>
                      <FiDownload /> Unduh Excel (.xlsx)
                    </button>
                  </div>
                  <div className="export-card">
                    <h4>Rekapitulasi Semua Pesanan (PDF)</h4>
                    <p>Unduh dokumen cetak PDF berisi ringkasan list 50 transaksi terbaru beserta rincian pengiriman pelanggan.</p>
                    <button className="btn btn-primary" onClick={() => handleExport('orders_pdf')}>
                      <FiDownload /> Unduh PDF (.pdf)
                    </button>
                  </div>
                  <div className="export-card">
                    <h4>Daftar Menu & Stok Makanan (Excel)</h4>
                    <p>Unduh rekap data seluruh makanan yang tersedia, kategori relasi, harga produk, dan ketersediaan menu.</p>
                    <button className="btn btn-primary" onClick={() => handleExport('foods_excel')}>
                      <FiDownload /> Unduh Excel (.xlsx)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ORDERS MANAGEMENT */}
          {activeTab === 'orders' && (
            <div className="tab-pane">
              <h2>Manajemen Pesanan</h2>
              <p className="tab-desc">Verifikasi pesanan masuk dan perbarui status operasional dapur pengantaran</p>

              {orders.length === 0 ? (
                <div className="empty-state">Belum ada data pesanan transaksi dari pelanggan</div>
              ) : (
                <div className="admin-orders-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>No. Order</th>
                        <th>Pelanggan</th>
                        <th>Detail Menu</th>
                        <th>Total Pembayaran</th>
                        <th>Status</th>
                        <th>Aksi Perubahan Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(order => (
                        <tr key={order.id}>
                          <td className="bold text-primary">#{order.order_number}</td>
                          <td>
                            <strong>{order.customer_name}</strong>
                            <div className="small-text">{order.customer_phone}</div>
                            <div className="small-text">{order.delivery_address}</div>
                          </td>
                          <td>
                            <div className="table-order-items">
                              {order.items && order.items.map((item, idx) => (
                                <div key={idx} className="small-text">
                                   {item.quantity}x {item.food_name} (Rp {item.price.toLocaleString('id-ID')})
                                </div>
                              ))}
                              {order.notes && <div className="order-notes-tag">Catatan: "{order.notes}"</div>}
                            </div>
                          </td>
                          <td className="bold">Rp {(parseFloat(order.total_amount) + 10000).toLocaleString('id-ID')}</td>
                         <td>
                          <span className={`status-text ${order.status}`}>
                       {order.status === 'waiting_payment_confirmation'
                        ? '💰 Menunggu Konfirmasi Pembayaran'
                        : order.status === 'processing'
                        ? '🍳 Pesanan Sedang Disiapkan'
                        : order.status === 'waiting_confirmation'
                        ? '🚚 Pesanan Sedang Diantar'
                        : order.status === 'completed'
                        ? '✅ Selesai'
                        : order.status === 'cancelled'
                         ? '❌ Dibatalkan'
                         : '⏳ Menunggu'}
                        </span>
                          </td>
                          <td>
  <div className="order-status-buttons">

    {order.status === 'waiting_payment_confirmation' && (
      <>
        <button
          className="btn-action accept"
          onClick={() =>
            handleUpdateOrderStatus(
              order.id,
              'processing'
            )
          }
        >
          Konfirmasi Pembayaran
        </button>

        <button
          className="btn-action reject"
          onClick={() =>
            handleUpdateOrderStatus(
              order.id,
              'cancelled'
            )
          }
        >
          Tolak Pembayaran
        </button>
      </>
    )}

    {order.status === 'processing' && (
      <button
        className="btn-action complete"
        onClick={() =>
          handleUpdateOrderStatus(
            order.id,
            'waiting_confirmation'
          )
        }
      >
        Sudah Diantar
      </button>
    )}

    {(order.status === 'completed' ||
      order.status === 'cancelled') && (
      <span className="small-text text-muted">
        Selesai diarsipkan
      </span>
    )}

  </div>
</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* FOOD CRUD (relasi  dan FILE UPLOAD) */}
          {activeTab === 'foods' && (
            <div className="tab-pane">
              <h2>Kelola Menu Makanan</h2>
              <p className="tab-desc">Tambahkan menu kuliner lezat beserta harga dan berkas gambar hidangan</p>

              <div className="crud-split-layout">
                {/* Form Add/Edit */}
                <div className="crud-form-card">
                  <h3>{editingFood ? '📝 Edit Menu Makanan' : ' Tambah Menu Makanan Baru'}</h3>
                  <form onSubmit={handleFoodSubmit} className="admin-form">
                    
                    <div className="form-group">
                      <label>Kategori Menu *</label>
                      <select 
                        value={foodForm.category_id}
                        onChange={(e) => setFoodForm({ ...foodForm, category_id: e.target.value })}
                        required
                      >
                        <option value="">-- Pilih Kategori --</option>
                        {categories.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Nama Makanan *</label>
                      <input 
                        type="text" 
                        placeholder="Nama masakan/minuman"
                        value={foodForm.name}
                        onChange={(e) => setFoodForm({ ...foodForm, name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Harga (Rp) *</label>
                      <input 
                        type="number" 
                        placeholder="Contoh: 25000"
                        value={foodForm.price}
                        onChange={(e) => setFoodForm({ ...foodForm, price: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Deskripsi Masakan</label>
                      <textarea 
                        placeholder="Detail isian makanan, porsi, rasa pedas, dll"
                        value={foodForm.description}
                        onChange={(e) => setFoodForm({ ...foodForm, description: e.target.value })}
                        rows="3"
                      />
                    </div>

                    <div className="form-group">
                      <label>Gambar Makanan {!editingFood && '*'}</label>
                      <input 
                        type="file" 
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={(e) => setFoodImage(e.target.files[0])}
                        required={!editingFood}
                      />
                      <small className="help-text">Format: JPG, PNG, WebP. Maksimal: 5MB.</small>
                    </div>

                    <div className="form-group-checkbox">
                      <input 
                        type="checkbox" 
                        id="is_available"
                        checked={foodForm.is_available}
                        onChange={(e) => setFoodForm({ ...foodForm, is_available: e.target.checked })}
                      />
                      <label htmlFor="is_available">Tersedia untuk dipesan pelanggan</label>
                    </div>

                    <div className="form-button-group">
                      <button type="submit" className="btn btn-primary">Simpan</button>
                      {editingFood && (
                        <button 
                          type="button" 
                          className="btn btn-secondary"
                          onClick={() => {
                            setEditingFood(null);
                            setFoodForm({ category_id: '', name: '', description: '', price: '', is_available: true });
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                        >
                          Batal
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                {/* Items List */}
                <div className="crud-list-table">
                  <h3>Menu Kuliner Aktif</h3>
                  {foods.length === 0 ? (
                    <div className="empty-state">Belum ada menu makanan terdaftar</div>
                  ) : (
                    <div className="table-responsive">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Gambar</th>
                            <th>Nama Menu</th>
                            <th>Kategori</th>
                            <th>Harga</th>
                            <th>Status</th>
                            <th>Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {foods.map(food => (
                            <tr key={food.id}>
                              <td>
                                {food.image ? (
                                  <img 
                                    className="table-thumbnail" 
                                    src={`${BASE_URL}/uploads/${food.image}`} 
                                    alt={food.name} 
                                  />
                                ) : (
                                  <span className="table-thumbnail-placeholder">🍽️</span>
                                )}
                              </td>
                              <td>
                                <strong className="text-dark">{food.name}</strong>
                                <div className="small-text text-muted truncate">{food.description}</div>
                              </td>
                              <td>
                                <span className="cat-pill">
                                  {food.category_icon} {food.category_name}
                                </span>
                              </td>
                              <td className="bold">Rp {parseInt(food.price).toLocaleString('id-ID')}</td>
                              <td>
                                <span className={`status-dot ${food.is_available ? 'available' : 'unavailable'}`}>
                                  {food.is_available ? 'Tersedia' : 'Habis'}
                                </span>
                              </td>
                              <td>
                                <div className="actions-buttons-cell">
                                  <button 
                                    className="btn-icon-only edit" 
                                    onClick={() => handleEditFood(food)}
                                    title="Edit Makanan"
                                  >
                                    <FiEdit2 />
                                  </button>
                                  <button 
                                    className="btn-icon-only delete" 
                                    onClick={() => handleDeleteFood(food.id)}
                                    title="Hapus Makanan"
                                  >
                                    <FiTrash2 />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/*  CATEGORY CRUD (MASTER WITHOUT RELATION) */}
          {activeTab === 'categories' && (
            <div className="tab-pane">
              <h2>Kelola Kategori Master</h2>
              <p className="tab-desc">Tambahkan atau ubah kategori menu makanan utama (tanpa relasi eksternal)</p>

              <div className="crud-split-layout">
                {/* Form Add/Edit */}
                <div className="crud-form-card">
                  <h3>{editingCategory ? '📝 Edit Kategori' : 'Tambah Kategori Baru'}</h3>
                  <form onSubmit={handleCategorySubmit} className="admin-form">
                    
                    <div className="form-group">
                      <label>Simbol Emoji Icon *</label>
                      <select 
                        value={categoryForm.icon}
                        onChange={(e) => setCategoryForm({ ...categoryForm, icon: e.target.value })}
                        required
                      >
                        <option value="🍔">🍔 Makanan Berat</option>
                        <option value="🍜">🍜 Mie / Kuah</option>
                        <option value="🥤">🥤 Minuman</option>
                        <option value="🍰">🍰 Dessert</option>
                        <option value="🍪">🍪 Snack / Camilan</option>
                        <option value="🍢">🍢 Bakaran / Sate</option>
                        <option value="🍕">🍕 Pizza / Western</option>
                        <option value="🌶️">🌶️ Pedas / Sambal</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Nama Kategori *</label>
                      <input 
                        type="text" 
                        placeholder="Contoh: Aneka Jus"
                        value={categoryForm.name}
                        onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Deskripsi Kategori</label>
                      <textarea 
                        placeholder="Penjelasan singkat kategori..."
                        value={categoryForm.description}
                        onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                        rows="3"
                      />
                    </div>

                    <div className="form-button-group">
                      <button type="submit" className="btn btn-primary">Simpan</button>
                      {editingCategory && (
                        <button 
                          type="button" 
                          className="btn btn-secondary"
                          onClick={() => {
                            setEditingCategory(null);
                            setCategoryForm({ name: '', description: '', icon: '🍔' });
                          }}
                        >
                          Batal
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                {/* Items List */}
                <div className="crud-list-table">
                  <h3>Kategori Tersedia</h3>
                  {categories.length === 0 ? (
                    <div className="empty-state">Belum ada kategori terdaftar</div>
                  ) : (
                    <div className="table-responsive">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Icon</th>
                            <th>Kategori</th>
                            <th>Deskripsi</th>
                            <th>Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {categories.map(cat => (
                            <tr key={cat.id}>
                              <td className="large-emoji">{cat.icon}</td>
                              <td><strong className="text-dark">{cat.name}</strong></td>
                              <td className="text-muted small-text">{cat.description || '-'}</td>
                              <td>
                                <div className="actions-buttons-cell">
                                  <button 
                                    className="btn-icon-only edit" 
                                    onClick={() => handleEditCategory(cat)}
                                    title="Edit Kategori"
                                  >
                                    <FiEdit2 />
                                  </button>
                                  <button 
                                    className="btn-icon-only delete" 
                                    onClick={() => handleDeleteCategory(cat.id)}
                                    title="Hapus Kategori"
                                  >
                                    <FiTrash2 />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Admin;
