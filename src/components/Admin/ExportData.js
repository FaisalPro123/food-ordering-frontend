import React, { useState } from 'react';
import { exportAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { FiDownload } from 'react-icons/fi';
import './AdminComponents.css';

const ExportData = () => {
  const [downloading, setDownloading] = useState(null);

  const handleExport = async (url, filename, id) => {
    setDownloading(id);
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) {
        throw new Error('Export gagal');
      }

      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(objectUrl);
      document.body.removeChild(a);
      toast.success(`${filename} berhasil diunduh!`);
    } catch (err) {
      toast.error('Gagal mengunduh file. Pastikan ada data terlebih dahulu.');
    } finally {
      setDownloading(null);
    }
  };

  const exportOptions = [
    {
      id: 'orders-excel',
      title: 'Pesanan ke Excel',
      description: 'Export semua data pesanan ke format .xlsx — bisa dibuka di Microsoft Excel atau Google Sheets',
      icon: '📊',
      color: 'from-green-400 to-emerald-600',
      gradient: 'linear-gradient(135deg, #11998e, #38ef7d)',
      url: exportAPI.ordersExcel(),
      filename: `orders_${new Date().toISOString().split('T')[0]}.xlsx`
    },
    {
      id: 'orders-pdf',
      title: 'Pesanan ke PDF',
      description: 'Export laporan pesanan ke format PDF — cocok untuk dicetak dan dibagikan',
      icon: '📄',
      gradient: 'linear-gradient(135deg, #f093fb, #f5576c)',
      url: exportAPI.ordersPDF(),
      filename: `orders_${new Date().toISOString().split('T')[0]}.pdf`
    },
    {
      id: 'foods-excel',
      title: 'Menu ke Excel',
      description: 'Export semua data menu makanan ke format .xlsx lengkap dengan kategori dan harga',
      icon: '🍕',
      gradient: 'linear-gradient(135deg, #4facfe, #00f2fe)',
      url: exportAPI.foodsExcel(),
      filename: `foods_${new Date().toISOString().split('T')[0]}.xlsx`
    }
  ];

  return (
    <div className="admin-section">
      <div className="section-header">
        <div>
          <h2>Export Data</h2>
          <p className="section-subtitle">Unduh data dalam format Excel atau PDF</p>
        </div>
      </div>

      <div className="export-grid">
        {exportOptions.map(opt => (
          <div key={opt.id} className="export-card" style={{ background: opt.gradient }}>
            <div className="export-icon">{opt.icon}</div>
            <h3>{opt.title}</h3>
            <p>{opt.description}</p>
            <button
              className="btn-download"
              onClick={() => handleExport(opt.url, opt.filename, opt.id)}
              disabled={downloading === opt.id}
            >
              {downloading === opt.id ? (
                <>⏳ Mengunduh...</>
              ) : (
                <><FiDownload /> Download</>
              )}
            </button>
          </div>
        ))}
      </div>

      <div className="export-info-box">
        <h4>ℹ️ Informasi Export</h4>
        <ul>
          <li>File Excel (.xlsx) dapat dibuka dengan Microsoft Excel, Google Sheets, atau LibreOffice Calc</li>
          <li>File PDF cocok untuk laporan cetak dan berbagi via email</li>
          <li>Data yang diekspor adalah data terbaru dari database</li>
          <li>File akan otomatis terunduh ke folder Downloads browser Anda</li>
          <li>Pastikan ada data tersimpan sebelum mengunduh</li>
        </ul>
      </div>
    </div>
  );
};

export default ExportData;
