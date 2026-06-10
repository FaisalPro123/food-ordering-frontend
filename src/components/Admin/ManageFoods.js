import React, { useState, useEffect } from 'react';
import { foodAPI, categoryAPI, BASE_URL } from '../../services/api';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiImage } from 'react-icons/fi';
import './AdminComponents.css';

const ManageFoods = () => {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    category_id: '',
    name: '',
    description: '',
    price: '',
    is_available: true
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [foodsRes, catsRes] = await Promise.all([foodAPI.getAll(), categoryAPI.getAll()]);
      setFoods(foodsRes.data.data);
      setCategories(catsRes.data.data);
    } catch {
      toast.error('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const data = new FormData();
    data.append('category_id', formData.category_id);
    data.append('name', formData.name);
    data.append('description', formData.description);
    data.append('price', formData.price);
    data.append('is_available', formData.is_available);
    if (imageFile) data.append('image', imageFile);

    try {
      if (editingId) {
        await foodAPI.update(editingId, data);
        toast.success('Menu berhasil diupdate');
      } else {
        await foodAPI.create(data);
        toast.success('Menu berhasil ditambahkan');
      }
      resetForm();
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operasi gagal');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (food) => {
    setEditingId(food.id);
    setFormData({
      category_id: food.category_id,
      name: food.name,
      description: food.description || '',
      price: food.price,
      is_available: food.is_available
    });
    if (food.image) setImagePreview(`${BASE_URL}/uploads/${food.image}`);
    else setImagePreview(null);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus menu ini?')) return;
    try {
      await foodAPI.delete(id);
      toast.success('Menu berhasil dihapus');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus');
    }
  };

  const resetForm = () => {
    setFormData({ category_id: '', name: '', description: '', price: '', is_available: true });
    setImageFile(null);
    setImagePreview(null);
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) return <div className="section-loading">Memuat data...</div>;

  return (
    <div className="admin-section">
      <div className="section-header">
        <div>
          <h2>Kelola Menu Makanan</h2>
          <p className="section-subtitle">Upload gambar dan atur ketersediaan</p>
        </div>
        <button className="btn-add" onClick={() => { resetForm(); setShowForm(true); }}>
          <FiPlus /> Tambah Menu
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <div className="form-card-header">
            <h3>{editingId ? 'Edit Menu' : 'Tambah Menu Baru'}</h3>
            <button className="btn-close" onClick={resetForm}><FiX /></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Nama Menu <span className="required">*</span></label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Nasi Goreng Spesial"
                  required
                />
              </div>
              <div className="form-group">
                <label>Kategori <span className="required">*</span></label>
                <select
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  required
                >
                  <option value="">— Pilih Kategori —</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Harga (Rp) <span className="required">*</span></label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="25000"
                  min="0"
                  required
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={formData.is_available.toString()}
                  onChange={(e) => setFormData({ ...formData, is_available: e.target.value === 'true' })}
                >
                  <option value="true">✅ Tersedia</option>
                  <option value="false">❌ Tidak Tersedia</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Deskripsi</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Deskripsi singkat menu..."
                rows="3"
              />
            </div>
            <div className="form-group">
              <label>Foto Menu</label>
              <div className="upload-area">
                <label htmlFor="food-image" className="upload-label">
                  <FiImage /> Pilih Foto
                  <input
                    id="food-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                  />
                </label>
                {imageFile && <span className="file-name">{imageFile.name}</span>}
              </div>
              {imagePreview && (
                <div className="image-preview">
                  <img src={imagePreview} alt="Preview" />
                </div>
              )}
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-submit" disabled={submitting}>
                {submitting ? 'Menyimpan...' : (editingId ? 'Update Menu' : 'Simpan Menu')}
              </button>
              <button type="button" className="btn-cancel-form" onClick={resetForm}>
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Foto</th>
              <th>Nama</th>
              <th>Kategori</th>
              <th>Harga</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {foods.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-row">Belum ada menu makanan</td>
              </tr>
            ) : (
              foods.map(food => (
                <tr key={food.id}>
                  <td>
                    {food.image ? (
                      <img
                        src={`${BASE_URL}/uploads/${food.image}`}
                        alt={food.name}
                        className="table-img"
                      />
                    ) : (
                      <div className="table-img-placeholder">🍽️</div>
                    )}
                  </td>
                  <td>
                    <strong>{food.name}</strong>
                    {food.description && <p className="table-desc">{food.description}</p>}
                  </td>
                  <td>
                    <span className="category-tag">
                      {food.category_icon} {food.category_name}
                    </span>
                  </td>
                  <td className="td-price">Rp {food.price.toLocaleString('id-ID')}</td>
                  <td>
                    <span className={`status-pill ${food.is_available ? 'available' : 'unavailable'}`}>
                      {food.is_available ? 'Tersedia' : 'Habis'}
                    </span>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-edit" onClick={() => handleEdit(food)} title="Edit">
                        <FiEdit2 />
                      </button>
                      <button className="btn-delete" onClick={() => handleDelete(food.id)} title="Hapus">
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
    </div>
  );
};

export default ManageFoods;
