import { getToken, saveToken } from './auth';
import { API_URL } from './config';

let counter = Date.now();
const genId = () => ++counter;

// ============ ЗАПРОСЫ К СЕРВЕРУ ============
async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Нет связи с сервером');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Ошибка сервера');
  return data;
}
// ============ ПРОВЕРКА EMAIL ============

const ALLOWED_DOMAINS = [
  'yandex.ru', 'ya.ru', 'mail.ru', 'inbox.ru', 'list.ru',
  'bk.ru', 'internet.ru', 'rambler.ru', 'ro.ru',
  'gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com',
  'live.com', 'icloud.com', 'me.com', 'yahoo.com',
  'proton.me', 'protonmail.com',
];

function isValidFormat(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

export function validateEmail(email) {
  if (!email) return { ok: false, reason: 'Введите email' };

  const trimmed = email.trim().toLowerCase();

  if (!isValidFormat(trimmed)) {
    return { ok: false, reason: 'Неверный формат email' };
  }

  const domain = trimmed.split('@')[1];

  if (domain.endsWith('.edu') || domain.endsWith('.edu.ru')) {
    return { ok: true, email: trimmed };
  }

  if (!ALLOWED_DOMAINS.includes(domain)) {
    return {
      ok: false,
      reason: 'Используйте Gmail, Яндекс, Mail.ru или учебную почту',
    };
  }

  return { ok: true, email: trimmed };
}
// ============ РЕГИСТРАЦИЯ ============
export async function register(data) {
  const check = validateEmail(data.email);
  if (!check.ok) throw new Error(check.reason);

  const result = await request('/auth/register', {
    method: 'POST',
    body: {
      name: data.name,
      email: check.email,
      password: data.password,
      role: data.role,
      college_name: data.college_name || null,
      position: data.position || null,
    },
  });
  await saveToken(result.token);
  return result;
}

// ============ ВХОД ============
export async function login(data) {
  const result = await request('/auth/login', {
    method: 'POST',
    body: { email: data.email, password: data.password },
  });
  await saveToken(result.token);
  return result;
}

// ============ ВОССТАНОВЛЕНИЕ ПАРОЛЯ ============
export async function forgotPassword(email) {
  return request('/auth/forgot', {
    method: 'POST',
    body: { email: email.trim().toLowerCase() },
  });
}

export async function resetPassword(email, code, newPassword) {
  return request('/auth/reset', {
    method: 'POST',
    body: { email: email.trim().toLowerCase(), code, newPassword },
  });
}

// ============ АДМИНКА ============
export async function fetchAdminOverview() {
  return request('/admin/overview', { auth: true });
}

export async function deleteUserAdmin(id) {
  return request(`/admin/users/${id}`, { method: 'DELETE', auth: true });
}

// ============ УВЕДОМЛЕНИЯ ============
export async function fetchNotifications() {
  return request('/notifications', { auth: true });
}

export async function markNotificationsRead() {
  return request('/notifications/read-all', { method: 'POST', auth: true });
}

// ============ ПРОФИЛЬ ============
export function avatarUri(user) {
  return user && user.avatar_url ? `${API_URL}${user.avatar_url}` : null;
}

export async function updateProfile(name, collegeName) {
  const body = { name };
  if (typeof collegeName === 'string') body.college_name = collegeName;
  const { user } = await request('/auth/me', { method: 'PATCH', auth: true, body });
  return user;
}

export async function uploadAvatar(base64) {
  const { user } = await request('/auth/avatar', { method: 'POST', auth: true, body: { image: base64 } });
  return user;
}

export async function removeAvatar() {
  const { user } = await request('/auth/avatar', { method: 'DELETE', auth: true });
  return user;
}

// ============ ВАКАНСИИ ============
export async function fetchVacancies() {
  return request('/vacancies');
}

export async function deleteVacancy(id) {
  return request(`/vacancies/${id}`, { method: 'DELETE', auth: true });
}

export async function createVacancy(data) {
  return request('/vacancies', {
    method: 'POST',
    auth: true,
    body: {
      title: data.title,
      company: data.company,
      salary: data.salary || '',
      city: data.city || '',
      description: data.description || '',
      specialty: data.specialty || null,
    },
  });
}

// Демо-вакансий больше нет, функция оставлена, чтобы не сломать админ-экран
export async function deleteDemoVacancies() {
  return { deleted: 0 };
}

// ============ ОТКЛИКИ ============
export async function respondToVacancy(vacancyId) {
  return request('/responses', {
    method: 'POST',
    auth: true,
    body: { vacancy_id: vacancyId },
  });
}

export async function fetchMyResponses() {
  return request('/responses/me', { auth: true });
}

// Для заказчика: отклики на его вакансии
export async function fetchIncomingResponses() {
  return request('/responses/incoming', { auth: true });
}

export async function setResponseStatus(id, status) {
  return request(`/responses/${id}/status`, {
    method: 'PATCH',
    auth: true,
    body: { status },
  });
}

// ============ ИНФОРМАЦИЯ О ПОЛЬЗОВАТЕЛЕ ============
export async function fetchMe() {
  const { user } = await request('/auth/me', { auth: true });

  let responses = [];
  if (user.role === 'student') {
    responses = await request('/responses/me', { auth: true }).catch(() => []);
  }

  return {
    user,
    stats: {},
    totalResponses: responses.length,
    responses,
  };
}

// ============ КОЛЛЕДЖ ============
export async function fetchCollegeOverview() {
  return request('/college/students', { auth: true });
}

// ============ СПЕЦИАЛЬНОСТИ ============

export const SPECIALTIES = [
  { key: 'all', label: 'Все', full: 'Все' },
  { key: 'it', label: 'IT', full: 'Программирование' },
  { key: 'web', label: 'WEB', full: 'Веб-разработка' },
  { key: '3d', label: '3D', full: '3D-моделирование' },
  { key: 'design', label: 'Дизайн', full: 'Дизайн' },
  { key: 'art', label: 'Худ', full: 'Иллюстрация' },
  { key: 'sys', label: 'SYS', full: 'Сис-администрирование' },
  { key: 'video', label: 'VIDEO', full: 'Видеомонтаж' },
  { key: 'text', label: 'TEXT', full: 'Копирайтинг' },
  { key: 'html', label: 'HTML-CSS', full: 'Вёрстка' },
];

export const POPULAR_QUERIES = [
  'Сайт для кафе',
  'Логотип',
  'Мобильное приложение',
  'Вёрстка лендинга',
  'Дизайн соцсетей',
  'Бот для Telegram',
  'Настройка сервера',
  'Монтаж видео',
];

// ============ ИСТОРИЯ ПОИСКА ============

const SEARCH_HISTORY_KEY = '@studyjob_search_history';

export async function saveSearchQuery(query) {
  if (!query || query.trim().length < 2) return;
  const trimmed = query.trim();

  const history = await getSearchHistory();
  const filtered = history.filter(q => q !== trimmed);
  const updated = [trimmed, ...filtered].slice(0, 10);

  const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated));
}

export async function getSearchHistory() {
  const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  const raw = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function clearSearchHistory() {
  const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  await AsyncStorage.removeItem(SEARCH_HISTORY_KEY);
}

// ============ ФИЛЬТР ВАКАНСИЙ ============

export function filterVacancies(vacancies, { query, specialty }) {
  return vacancies.filter(v => {
    // Фильтр по специальности
    if (specialty && specialty !== 'all') {
      if (v.specialty !== specialty) return false;
    }

    // Фильтр по тексту
    if (query && query.trim()) {
      const q = query.toLowerCase().trim();
      const match =
        v.title?.toLowerCase().includes(q) ||
        v.company?.toLowerCase().includes(q) ||
        v.city?.toLowerCase().includes(q) ||
        v.description?.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });
}