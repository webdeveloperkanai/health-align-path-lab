/**
 * Browser client for the central Health Align API (/api/v1). The same file is used by the website and
 * the doctor, laboratory and pharmacy panels; keep the copies identical. Sign-in is an HttpOnly cookie, so no token or key
 * is ever visible to page scripts.
 */
export interface ApiResult<T = any> { err: boolean; status: number; msg?: string; data: T | null; id?: number; count?: number; [k: string]: any }

const APP = process.env.NEXT_PUBLIC_HA_APP || 'website';

export async function haApi<T = any>(path: string, body: object = {}, keepalive = false): Promise<ApiResult<T>> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 30_000);
  try {
    const res = await fetch(`/api/v1/${path}`, {
      method: 'POST', credentials: 'same-origin', signal: ctl.signal, keepalive,
      headers: { 'Content-Type': 'application/json', 'X-HA-App': APP }, body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => null);
    if (!json) return { err: true, status: res.status, msg: 'The server is not reachable. Please try again.', data: null };
    if (json.status === 401 && path !== 'auth/password' && typeof window !== 'undefined') window.dispatchEvent(new Event('ha:signed-out'));
    return json;
  } catch (e) {
    return { err: true, status: 503, msg: (e as Error).name === 'AbortError' ? 'The request took too long.' : 'No connection. Please check your internet.', data: null };
  } finally { clearTimeout(timer); }
}

export type Module = 'patient' | 'doctor' | 'lab' | 'pharmacy';
export const sendOtp = (phone: string, module: Module) => haApi('auth/otp/send', { phone, module });
/** data.token = signed in; data.signup_token = the phone is verified but has no account yet. */
export const verifyOtp = (phone: string, module: Module, otp: string, name?: string) => haApi('auth/otp/verify', { phone, module, otp, name });
export const registerAccount = (signup_token: string, details: object) => haApi('auth/register', { signup_token, ...details });
export const signOut = () => haApi('auth/logout');

/** Phone photos are often larger than the server takes. Text stays readable at 2200 pixels. */
async function smaller(file: Blob): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.size < 2 * 1024 * 1024) return file;
  try {
    const img = await createImageBitmap(file), scale = Math.min(1, 2200 / Math.max(img.width, img.height)), canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const pen = canvas.getContext('2d')!;
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(img, 0, 0, canvas.width, canvas.height);
    return (await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.88))) ?? file;
  } catch { return file; }
}

/** Uploads a photo (JPG, PNG or WEBP, up to 5 MB) and returns its address. */
export async function uploadFile(original: Blob): Promise<string> {
  const file = await smaller(original);
  if (file.size > 5 * 1024 * 1024) throw new Error('The file is larger than 5 MB.');
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error('The file could not be read.'));
    r.readAsDataURL(file);
  });
  const res = await haApi('upload', { file: dataUrl.slice(dataUrl.indexOf(',') + 1) });
  if (res.err) throw new Error(res.msg || 'Upload failed.');
  return res.url;
}

async function withUploads(data: Record<string, any>): Promise<Record<string, any>> {
  const one = (v: any) => (typeof Blob !== 'undefined' && v instanceof Blob ? uploadFile(v) : v);
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(data)) if (v !== undefined) out[k] = Array.isArray(v) ? await Promise.all(v.map(one)) : await one(v);
  return out;
}

export const dataApi = {
  read: <T = any>(table: string, where: string | number = '') => haApi<T[]>('data', { action: 'read', table, where }),
  create: async <T = any>(table: string, data: Record<string, any>) => haApi<T>('data', { action: 'create', table, data: await withUploads(data) }),
  update: async <T = any>(table: string, where: string | number, data: Record<string, any>) => haApi<T>('data', { action: 'update', table, where, data: await withUploads(data) }),
  remove: (table: string, where: string | number) => haApi('data', { action: 'delete', table, where }),
};
