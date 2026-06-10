import React, { useState, useEffect } from 'react';
import { categoryAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import './AdminComponents.css';

const ManageCategories = () => {
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', icon: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await categoryAPI.getAll();
      setCategories(res.data.data);
    } catch {
      toast.error('Gagal memuat kategori');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await categoryAPI.update(editingId, formData);
        toast.success('Kategori berhasil diupdate');
      } else {
        await categoryAPI.create(formData);
        toast.success('Kategori berhasil dibuat');
      }
      resetForm();
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operasi gagal');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat.id);
    setFormData({ name: cat.name, description: cat.description || '', icon: cat.icon || '' });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus kategori ini?')) return;
    try {
      await categoryAPI.delete(id);
      toast.success('Kategori berhasil dihapus');
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus');
    }
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', icon: '' });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) return <div className="section-loading">Memuat data...</div>;

  return (
    <div className="admin-section">
      <div className="section-header">
        <div>
          <h2>Kelola Kategori</h2>
          <p className="section-subtitle">CRUD master tanpa relasi</p>
        </div>
        <button className="btn-add" onClick={() => { resetForm(); setShowForm(true); }}>
          <FiPlus /> Tambah Kategori
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <div className="form-card-header">
            <h3>{editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}</h3>
            <button className="btn-close" onClick={resetForm}><FiX /></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Nama Kategori <span className="required">*</span></label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Makanan Utama"
                  required
                />
              </div>
              <div className="form-group">
                <label>Ikon (Emoji)</label>
                <input
                  type="text"
                  value={formData.icon}
                  onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  placeholder="🍔"
                  maxLength="4"
                />
              </div>
            </div>
            <div className="form-group">
              <label>Deskripsi</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Deskripsi singkat kategori..."
                rows="3"
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-submit" disabled={submitting}>
                {submitting ? 'Menyimpan...' : (editingId ? 'Update' : 'Simpan')}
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
              <th>ID</th>
              <th>Ikon</th>
              <th>Nama</th>
              <th>Deskripsi</th>
              <th>Dibuat</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-row">Belum ada kategori</td>
              </tr>
            ) : (
              categories.map(cat => (
                <tr key={cat.id}>
                  <td className="td-id">#{cat.id}</td>
                  <td className="td-icon">{cat.icon || '—'}</td>
                  <td className="td-name"><strong>{cat.name}</strong></td>
                  <td className="td-desc">{cat.description || '—'}</td>
                  <td>{new Date(cat.created_at).toLocaleDateString('id-ID')}</td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-edit" onClick={() => handleEdit(cat)} title="Edit">
                        <FiEdit2 />
                      </button>
                      <button className="btn-delete" onClick={() => handleDelete(cat.id)} title="Hapus">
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

export default ManageCategories;
