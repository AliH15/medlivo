import { useState, type ChangeEvent } from 'react';
import { Loader2, Trash2, Upload } from 'lucide-react';
import { DoctorAvatar } from './DoctorAvatar';
import { supabase } from '../lib/supabase';

interface AvatarSettingsFieldProps {
  userId?: string;
  displayName: string;
  value: string;
  onChange: (nextUrl: string) => void;
}

export function AvatarSettingsField({
  userId,
  displayName,
  value,
  onChange,
}: AvatarSettingsFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError('');

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setUploadError('Image must be smaller than 2 MB.');
      return;
    }

    if (!userId) {
      setUploadError('You must be signed in to upload a photo.');
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const filePath = `${userId}/avatar-${Date.now()}.${ext}`;

      const { error } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (error) {
        setUploadError(
          'Storage upload unavailable — you can paste an image URL below instead.'
        );
        return;
      }

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      if (data?.publicUrl) {
        onChange(data.publicUrl);
      }
    } catch {
      setUploadError('Unable to upload photo. You can paste an image URL below.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-700 dark:bg-navy-900/60">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <DoctorAvatar
          name={displayName || 'User'}
          imageUrl={value || null}
          className="h-20 w-20 rounded-2xl"
        />

        <div className="flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <label className="btn-secondary cursor-pointer px-3.5 py-2 text-xs">
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  Upload Photo
                </>
              )}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileSelect}
                disabled={uploading}
                className="hidden"
              />
            </label>

            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>

          <div>
            <input
              type="url"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Or paste image URL (https://...)"
              aria-label="Profile photo URL"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          {uploadError && (
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
              {uploadError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
