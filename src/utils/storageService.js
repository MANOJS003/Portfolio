/**
 * Cloudinary upload service — free 25 GB, no billing needed.
 *
 * Setup (one time):
 *  1. Sign up free at https://cloudinary.com
 *  2. Dashboard → Settings → Upload → "Add upload preset"
 *     - Signing mode: Unsigned
 *     - Folder: portfolio  (optional)
 *  3. Copy your Cloud Name, Upload Preset, API Key and API Secret below.
 */

const CLOUD_NAME    = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME    || '';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET  || '';
const API_KEY       = import.meta.env.VITE_CLOUDINARY_API_KEY        || '';
const API_SECRET    = import.meta.env.VITE_CLOUDINARY_API_SECRET     || '';

/**
 * Upload a File to Cloudinary.
 * @param {File} file
 * @param {string} folder  e.g. "portfolio/projects"
 * @param {(pct: number) => void} [onProgress]
 * @returns {Promise<string>} secure URL of the uploaded file
 */
export const uploadFile = (file, folder = 'portfolio', onProgress) => {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    return Promise.reject(
      new Error(
        'Cloudinary is not configured.\n' +
        'Add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET to your .env file.\n' +
        'See src/utils/storageService.js for setup instructions.'
      )
    );
  }

  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file',           file);
    formData.append('upload_preset',  UPLOAD_PRESET);
    formData.append('folder',         folder);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`);

    if (onProgress) {
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
      });
    }

    xhr.onload = () => {
      if (xhr.status === 200) {
        const res = JSON.parse(xhr.responseText);
        resolve(res.secure_url);
      } else {
        reject(new Error(`Upload failed (${xhr.status}): ${xhr.responseText}`));
      }
    };
    xhr.onerror = () => reject(new Error('Upload network error'));
    xhr.send(formData);
  });
};

/**
 * Build a consistent folder path for each section.
 */
export const buildStoragePath = (section, _fileName) => `portfolio/${section}`;

/**
 * Returns true if the URL belongs to this Cloudinary account.
 */
export const isCloudinaryUrl = (url) =>
  typeof url === 'string' &&
  url.includes('res.cloudinary.com') &&
  CLOUD_NAME &&
  url.includes(CLOUD_NAME);

/**
 * Extract the Cloudinary public_id from a secure URL.
 * e.g. https://res.cloudinary.com/demo/image/upload/v123/portfolio/projects/abc.jpg
 *   → "portfolio/projects/abc"
 */
const extractPublicId = (url) => {
  try {
    const parts = url.split('/upload/');
    if (parts.length < 2) return null;
    // Strip version segment (v1234567890/)
    const withoutVersion = parts[1].replace(/^v\d+\//, '');
    // Strip file extension
    return withoutVersion.replace(/\.[^/.]+$/, '');
  } catch {
    return null;
  }
};

/**
 * Sign a string with SHA-1 using the Web Crypto API.
 */
const sha1 = async (message) => {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-1', msgBuffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

/**
 * Delete a Cloudinary asset by its secure URL.
 * Silently skips if the URL is not a Cloudinary URL or credentials are missing.
 */
export const deleteFileByUrl = async (url) => {
  if (!isCloudinaryUrl(url)) return; // local path or external URL — skip
  if (!API_KEY || !API_SECRET) {
    console.warn('Cloudinary API key/secret not configured — skipping delete.');
    return;
  }

  const publicId = extractPublicId(url);
  if (!publicId) return;

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signatureStr = `public_id=${publicId}&timestamp=${timestamp}${API_SECRET}`;
  const signature = await sha1(signatureStr);

  const formData = new FormData();
  formData.append('public_id', publicId);
  formData.append('api_key',   API_KEY);
  formData.append('timestamp', timestamp);
  formData.append('signature', signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/destroy`,
    { method: 'POST', body: formData }
  );
  const data = await res.json();
  if (data.result !== 'ok' && data.result !== 'not found') {
    console.warn('Cloudinary delete result:', data);
  }
};


