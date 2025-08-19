import React, { useState } from 'react';
import { Plus, ArrowRight, Check, Trash2, BarChart3, Users, Clock, CheckCircle, Download, Upload, AlertCircle } from 'lucide-react';
import { QueueManager } from '../utils/queueManager';
import { Queue, QueueStatus } from '../types/queue';
import { validateLicensePlate, formatLicensePlate } from '../utils/validation';

interface AdminPanelProps {
  queueManager: QueueManager;
  onUpdate: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ queueManager, onUpdate }) => {
  const [licensePlate, setLicensePlate] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  const queues = queueManager.getAllQueues();
  const stats = queueManager.getStatistics();

  const handleAddQueue = () => {
    setError('');
    setSuccess('');

    if (!licensePlate.trim()) {
      setError('Nomor polisi tidak boleh kosong');
      return;
    }

    const formatted = formatLicensePlate(licensePlate);
    if (!validateLicensePlate(formatted)) {
      setError('Format nomor polisi tidak valid. Contoh: B 1234 ABC');
      return;
    }

    // Check if license plate already exists
    const existing = queues.find(q => q.licensePlate === formatted);
    if (existing) {
      setError('Nomor polisi sudah terdaftar dalam antrian');
      return;
    }

    queueManager.addQueue(formatted);
    setLicensePlate('');
    setSuccess('Antrian berhasil ditambahkan!');
    onUpdate();

    // Clear success message after 3 seconds
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleMoveQueue = (queueId: string, direction: 'next' | 'prev') => {
    queueManager.moveQueue(queueId, direction);
    onUpdate();
  };

  const handleCompleteQueue = (queueId: string) => {
    queueManager.completeQueue(queueId);
    onUpdate();
  };

  const handleDownloadData = () => {
    try {
      const csvContent = queueManager.exportToCSV();
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      
      if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `antrian-bengkel-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        setSuccess('Data berhasil didownload!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      setError('Gagal mendownload data');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleUploadData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('File harus berformat CSV');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setIsImporting(true);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const csvContent = e.target?.result as string;
        const result = queueManager.importFromCSV(csvContent);
        
        if (result.success) {
          setSuccess(result.message);
          onUpdate();
        } else {
          setError(result.message);
        }
        
        setTimeout(() => {
          setSuccess('');
          setError('');
        }, 5000);
      } catch (error) {
        setError('Gagal membaca file CSV');
        setTimeout(() => setError(''), 3000);
      } finally {
        setIsImporting(false);
        // Reset file input
        event.target.value = '';
      }
    };
    
    reader.onerror = () => {
      setError('Gagal membaca file');
      setIsImporting(false);
      setTimeout(() => setError(''), 3000);
    };
    
    reader.readAsText(file);
  };

  const getStageDisplayName = (status: QueueStatus): string => {
    const names = {
      receiving: 'Penerimaan',
      diagnosis: 'Pemeriksaan',
      work: 'Pengerjaan',
      finishing: 'Penyelesaian'
    };
    return names[status];
  };

  const getStageColor = (status: QueueStatus): string => {
    const colors = {
      receiving: 'bg-blue-100 text-blue-800',
      diagnosis: 'bg-yellow-100 text-yellow-800',
      work: 'bg-orange-100 text-orange-800',
      finishing: 'bg-green-100 text-green-800'
    };
    return colors[status];
  };

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Antrian</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <Users className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Sedang Diproses</p>
              <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
            </div>
            <Clock className="h-8 w-8 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Selesai Hari Ini</p>
              <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Rata-rata Waktu</p>
              <p className="text-2xl font-bold text-gray-900">{stats.averageTime}</p>
            </div>
            <BarChart3 className="h-8 w-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Add New Queue */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <Plus size={20} />
            Tambah Antrian Baru
          </h2>
          
          <div className="flex gap-2">
            <button
              onClick={handleDownloadData}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
              title="Download data antrian sebagai CSV"
            >
              <Download size={16} />
              Download CSV
            </button>
            
            <label className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors cursor-pointer">
              <Upload size={16} />
              {isImporting ? 'Importing...' : 'Upload CSV'}
              <input
                type="file"
                accept=".csv"
                onChange={handleUploadData}
                className="hidden"
                disabled={isImporting}
              />
            </label>
          </div>
        </div>
        
        <div className="flex gap-4">
          <div className="flex-1">
            <input
              type="text"
              value={licensePlate}
              onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
              placeholder="Contoh: B 1234 ABC"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              onKeyPress={(e) => e.key === 'Enter' && handleAddQueue()}
            />
            <p className="text-sm text-gray-500 mt-1">
              Format: [Kode Wilayah] [Nomor] [Kode Akhir]
            </p>
          </div>
          <button
            onClick={handleAddQueue}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <Plus size={18} />
            Tambah
          </button>
        </div>

        {error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
            <AlertCircle size={16} className="text-red-600 mt-0.5 flex-shrink-0" />
            <p className="text-red-600 text-sm whitespace-pre-line">{error}</p>
          </div>
        )}

        {success && (
          <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
            <CheckCircle size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
            <p className="text-green-600 text-sm whitespace-pre-line">{success}</p>
          </div>
        )}
      </div>

      {/* Queue Management */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <BarChart3 size={20} />
          Kelola Antrian
        </h2>

        {queues.length === 0 ? (
          <div className="text-center py-12">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Tidak ada antrian</h3>
            <p className="mt-1 text-sm text-gray-500">Mulai dengan menambahkan antrian baru atau upload data CSV.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {queues.map((queue) => (
              <div
                key={queue.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-sm transition-shadow"
              >
                <div className="flex items-center gap-4">
                  <div className="text-lg font-bold text-gray-900">#{queue.queueNumber}</div>
                  <div>
                    <p className="font-semibold text-gray-800">{queue.licensePlate}</p>
                    <p className="text-sm text-gray-500">
                      Masuk: {new Date(queue.createdAt).toLocaleString('id-ID')}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStageColor(queue.status)}`}>
                    {getStageDisplayName(queue.status)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {queue.status !== 'receiving' && (
                    <button
                      onClick={() => handleMoveQueue(queue.id, 'prev')}
                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Kembali ke tahap sebelumnya"
                    >
                      <ArrowRight size={16} className="rotate-180" />
                    </button>
                  )}

                  {queue.status !== 'finishing' ? (
                    <button
                      onClick={() => handleMoveQueue(queue.id, 'next')}
                      className="p-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                      title="Pindah ke tahap selanjutnya"
                    >
                      <ArrowRight size={16} />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleCompleteQueue(queue.id)}
                      className="p-2 text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
                      title="Selesaikan antrian"
                    >
                      <Check size={16} />
                    </button>
                  )}

                  <button
                    onClick={() => {
                      if (confirm('Apakah Anda yakin ingin menghapus antrian ini?')) {
                        queueManager.removeQueue(queue.id);
                        onUpdate();
                      }
                    }}
                    className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Hapus antrian"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Real-time Status Indicator */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          <span>Sinkronisasi real-time aktif - Perubahan akan langsung terlihat di semua perangkat</span>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;