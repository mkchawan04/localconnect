import React, { useState } from 'react';
import { Upload, Image as ImageIcon, Loader2, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc } from 'firebase/firestore';
import { storage, db, auth } from '../../lib/firebase';

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
  placeholder?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  folder = 'uploads',
  label = 'Product Image',
  placeholder = 'https://images.unsplash.com/...'
}) => {
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, WebP, etc.)');
      return;
    }

    // Limit size to 10MB
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File size must be less than 10MB');
      return;
    }

    setUploadError('');
    setIsUploading(true);
    setUploadSuccess(false);

    try {
      const fileExt = file.name.split('.').pop() || 'jpg';
      const cleanFileName = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
      const storageRef = ref(storage, `${folder}/${cleanFileName}`);

      await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(storageRef);

      try {
        await addDoc(collection(db, 'files'), {
          userId: auth.currentUser?.uid || 'anonymous',
          userEmail: auth.currentUser?.email || 'anonymous',
          url: downloadUrl,
          name: file.name,
          size: file.size,
          type: file.type,
          folder,
          createdAt: new Date().toISOString()
        });
      } catch (fErr) {
        console.warn('File document logging error:', fErr);
      }

      onChange(downloadUrl);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (err: any) {
      console.error('Error uploading file to Firebase Storage:', err);
      setUploadError(err.message || 'Failed to upload image to Firebase Storage.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-slate-700">{label}</label>
        <div className="flex gap-2 text-[10px] font-semibold">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2 py-0.5 rounded transition ${
              mode === 'upload' ? 'bg-emerald-100 text-emerald-800 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Upload File
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`px-2 py-0.5 rounded transition ${
              mode === 'url' ? 'bg-emerald-100 text-emerald-800 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Image URL
          </button>
        </div>
      </div>

      {mode === 'upload' ? (
        <div className="space-y-2">
          <div className="relative border-2 border-dashed border-slate-200 hover:border-emerald-400 bg-slate-50/50 rounded-xl p-3 text-center transition group cursor-pointer">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={isUploading}
              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
            />
            <div className="flex flex-col items-center gap-1.5">
              {isUploading ? (
                <Loader2 className="w-6 h-6 text-emerald-600 animate-spin" />
              ) : uploadSuccess ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              ) : (
                <Upload className="w-6 h-6 text-slate-400 group-hover:text-emerald-600 transition" />
              )}

              <div className="text-xs">
                {isUploading ? (
                  <span className="font-bold text-emerald-700">Uploading to Firebase Storage...</span>
                ) : uploadSuccess ? (
                  <span className="font-bold text-emerald-700">Uploaded successfully!</span>
                ) : (
                  <>
                    <span className="font-bold text-slate-700 group-hover:text-emerald-700 transition">
                      Click or drag image file here
                    </span>
                    <span className="block text-[10px] text-slate-400">PNG, JPG, WEBP up to 10MB</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800 focus:outline-hidden focus:border-emerald-500"
          />
        </div>
      )}

      {uploadError && (
        <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5" /> {uploadError}
        </p>
      )}

      {/* Image Preview */}
      {value && (
        <div className="flex items-center gap-3 pt-1 p-2 bg-slate-50 rounded-xl border border-slate-200">
          <img
            src={value}
            alt="Preview"
            className="w-12 h-12 object-cover rounded-lg border border-slate-200 shrink-0"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <div className="min-w-0 flex-1 text-xs">
            <p className="font-bold text-slate-800 truncate">Image Attached</p>
            <p className="text-[10px] text-slate-400 truncate">{value}</p>
          </div>
          <button
            type="button"
            onClick={() => onChange('')}
            className="p-1 text-slate-400 hover:text-rose-600 rounded-lg"
            title="Remove Image"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
