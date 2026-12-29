'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?\d{10,15}$/;

const inputBase =
  'h-12 w-full rounded-xl border bg-white px-4 text-[15px] outline-none transition placeholder:text-slate-400 focus:ring-4';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('user');

  const [subject, setSubject] = useState('');
  const [experience, setExperience] = useState('');
  const [bio, setBio] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState('');

  const [teacherImageUrl, setTeacherImageUrl] = useState('');
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!localStorage.getItem('deviceId')) {
      localStorage.setItem('deviceId', crypto.randomUUID());
    }
  }, []);

  const uploadImage = async () => {
    const file = imageInputRef.current?.files?.[0];
    if (!file) return null;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'unsigned_dashboard');
    formData.append('folder', 'teacher_images');

    const res = await fetch('https://api.cloudinary.com/v1_1/dfbadbos5/image/upload', {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    if (res.ok && data.secure_url) {
      setTeacherImageUrl(data.secure_url);
      return data.secure_url as string;
    }
    throw new Error('فشل رفع الصورة، جرّب صورة تانية');
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 3) next.name = 'اكتب اسمك الكامل (3 حروف على الأقل)';
    if (!email.trim()) next.email = 'اكتب البريد الإلكتروني';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'صيغة البريد الإلكتروني غير صحيحة';
    if (!phone.trim()) next.phone = 'اكتب رقم الموبايل';
    else if (!PHONE_RE.test(phone.trim().replace(/\s/g, ''))) next.phone = 'رقم الموبايل غير صحيح';
    if (!password) next.password = 'اكتب كلمة المرور';
    else if (password.length < 6) next.password = 'كلمة المرور لازم 6 حروف على الأقل';
    if (!role) next.role = 'اختار نوع الحساب';
    if (role === 'teacher' && !subject.trim()) next.subject = 'اكتب المادة اللي بتدرّسها';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDone('');
    if (!validate()) return;

    setLoading(true);
    try {
      let imageUrl = '';
      if (role === 'teacher') {
        imageUrl = (await uploadImage()) || '';
        if (!imageUrl) {
          setErrors({ image: 'ارفع صورة شخصية للمدرس' });
          setLoading(false);
          return;
        }
      }

      const deviceId = localStorage.getItem('deviceId');
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
          role,
          subject,
          experience,
          bio,
          image: imageUrl,
        }),
      });

      const data = await res.json();

      if (res.ok && data.user) {
        localStorage.setItem(
          'user',
          JSON.stringify({
            _id: data.user._id,
            name: data.user.name,
            email: data.user.email,
            phone: data.user.phone,
            role: data.user.role,
            deviceId,
          })
        );
        setDone('تم إنشاء الحساب بنجاح، جاري التحويل...');
        setTimeout(() => {
          window.location.href = localStorage.getItem('redirect') || '/';
        }, 400);
      } else {
        const msg: string = data.message || 'فشل إنشاء الحساب';
        if (/موجود|مسجل|already/i.test(msg)) setErrors({ email: 'البريد الإلكتروني مستخدم بالفعل' });
        else if (/موبايل|هاتف|phone/i.test(msg)) setErrors({ phone: msg });
        else setErrors({ form: msg });
      }
    } catch (err: any) {
      setErrors({ form: err?.message || 'حصل خطأ، جرّب تاني' });
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = (key: string) =>
    `${inputBase} ${
      errors[key]
        ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
        : 'border-slate-300 focus:border-[var(--brand-500)] focus:ring-[var(--brand-100)]'
    }`;

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-10 sm:py-16" dir="rtl">
      <div className="mx-auto w-full max-w-lg">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-extrabold text-[var(--ink)]">إنشاء حساب جديد</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">دقيقة واحدة وتقدر تبدأ أول كورس</p>
          </div>

          <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            <Link
              href="/Login"
              className="rounded-lg px-3 py-2 text-center text-sm font-semibold text-slate-600 transition hover:text-[var(--brand-700)]"
            >
              دخول
            </Link>
            <span className="rounded-lg bg-white px-3 py-2 text-center text-sm font-bold text-[var(--brand-700)] shadow-sm">
              حساب جديد
            </span>
          </div>

          {errors.form && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errors.form}
            </div>
          )}
          {done && (
            <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {done}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
                الاسم الكامل
              </label>
              <input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: محمود عبد الرحيم"
                autoComplete="name"
                className={fieldClass('name')}
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
                البريد الإلكتروني
              </label>
              <input
                id="email"
                type="email"
                inputMode="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className={`${fieldClass('email')} text-right`}
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
                رقم الموبايل
              </label>
              <input
                id="phone"
                type="tel"
                inputMode="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01xxxxxxxxx"
                autoComplete="tel"
                className={`${fieldClass('phone')} text-right`}
              />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="6 حروف على الأقل"
                  autoComplete="new-password"
                  className={`${fieldClass('password')} pl-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className="absolute left-2 top-2 grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">نوع الحساب</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'user', label: 'طالب' },
                  { value: 'teacher', label: 'مدرس' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRole(opt.value)}
                    className={`h-11 rounded-xl border text-sm font-bold transition ${
                      role === opt.value
                        ? 'border-[var(--brand-500)] bg-[var(--brand-50)] text-[var(--brand-700)]'
                        : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {errors.role && <p className="mt-1 text-xs text-red-600">{errors.role}</p>}
            </div>

            {role === 'teacher' && (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                <p className="text-sm font-bold text-[var(--ink)]">بيانات المدرس</p>

                <div>
                  <label htmlFor="subject" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
                    المادة
                  </label>
                  <input
                    id="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="مثال: تطوير الويب"
                    className={fieldClass('subject')}
                  />
                  {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject}</p>}
                </div>

                <div>
                  <label htmlFor="experience" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
                    سنوات الخبرة
                  </label>
                  <input
                    id="experience"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="مثال: 5"
                    className={fieldClass('experience')}
                  />
                </div>

                <div>
                  <label htmlFor="bio" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
                    نبذة قصيرة
                  </label>
                  <textarea
                    id="bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                    placeholder="اكتب نبذة قصيرة عنك"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-[15px] outline-none transition placeholder:text-slate-400 focus:border-[var(--brand-500)] focus:ring-4 focus:ring-[var(--brand-100)]"
                  />
                </div>

                <div>
                  <label htmlFor="image" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
                    صورة شخصية
                  </label>
                  <input
                    id="image"
                    type="file"
                    accept="image/*"
                    ref={imageInputRef}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--brand-100)] file:px-3 file:py-1.5 file:text-[var(--brand-800)]"
                  />
                  {errors.image && <p className="mt-1 text-xs text-red-600">{errors.image}</p>}
                  {teacherImageUrl && <p className="mt-1 text-xs text-green-700">تم رفع الصورة</p>}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-600)] text-base font-bold text-white transition hover:bg-[var(--brand-700)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  جاري إنشاء الحساب...
                </>
              ) : (
                'إنشاء الحساب'
              )}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-semibold text-slate-400">أو</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <a
            href="/api/auth/google"
            className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[var(--ink)] transition hover:bg-slate-50"
          >
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
            إنشاء حساب بجوجل
          </a>

          <p className="mt-6 text-center text-sm text-[var(--muted)]">
            عندك حساب بالفعل؟{' '}
            <Link href="/Login" className="font-bold text-[var(--brand-700)] hover:underline">
              سجّل دخول
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
