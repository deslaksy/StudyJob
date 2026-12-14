import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USERS: '@studyjob_users',
  VACANCIES: '@studyjob_vacancies',
  RESPONSES: '@studyjob_responses',
};


export async function getUsers() {
  const raw = await AsyncStorage.getItem(KEYS.USERS);
  return raw ? JSON.parse(raw) : [];
}

export async function setUsers(users) {
  await AsyncStorage.setItem(KEYS.USERS, JSON.stringify(users));
}


export async function getVacancies() {
  const raw = await AsyncStorage.getItem(KEYS.VACANCIES);
  return raw ? JSON.parse(raw) : [];
}

export async function setVacancies(vacancies) {
  await AsyncStorage.setItem(KEYS.VACANCIES, JSON.stringify(vacancies));
}


export async function getResponses() {
  const raw = await AsyncStorage.getItem(KEYS.RESPONSES);
  return raw ? JSON.parse(raw) : [];
}

export async function setResponses(responses) {
  await AsyncStorage.setItem(KEYS.RESPONSES, JSON.stringify(responses));
}


export async function deleteUser(userId) {
  const users = await getUsers();
  await setUsers(users.filter(u => u.id !== userId));
}

export async function deleteVacancy(vacancyId) {
  const vacancies = await getVacancies();
  await setVacancies(vacancies.filter(v => v.id !== vacancyId));
}

export async function updateUser(userId, patch) {
  const users = await getUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return;
  users[idx] = { ...users[idx], ...patch };
  await setUsers(users);
}

export async function updateVacancy(vacancyId, patch) {
  const vacancies = await getVacancies();
  const idx = vacancies.findIndex(v => v.id === vacancyId);
  if (idx === -1) return;
  vacancies[idx] = { ...vacancies[idx], ...patch };
  await setVacancies(vacancies);
}

export async function clearAllData() {
  await AsyncStorage.multiRemove([
    KEYS.USERS,
    KEYS.VACANCIES,
    KEYS.RESPONSES,
    '@studyjob_user',
  ]);
}

export async function seedDemoData() {
  const vacancies = await getVacancies();
  if (vacancies.length > 0) return;

  const now = new Date().toISOString();

  const demo = [
    {
      id: 1, title: 'Бариста', company: 'Coffee Point',
      salary: '350 ₽/час', city: 'Ростов-на-Дону',
      description: 'Смена 4–6 часов, гибкий график, рядом с метро.',
      is_demo: true, customer_id: null, created_at: now,
    },
    {
      id: 2, title: 'Курьер на велосипеде', company: 'DeliveryX',
      salary: '400 ₽/час', city: 'Ростов-на-Дону',
      description: 'Доставка еды по центру. Свой велосипед приветствуется.',
      is_demo: true, customer_id: null, created_at: now,
    },
    {
      id: 3, title: 'Промоутер', company: 'BrandUp',
      salary: '300 ₽/час', city: 'Ростов-на-Дону',
      description: 'Раздача листовок на мероприятиях. Оплата в день.',
      is_demo: true, customer_id: null, created_at: now,
    },
    {
      id: 4, title: 'Официант', company: 'Кафе «Утро»',
      salary: '320 ₽/час + чай', city: 'Ростов-на-Дону',
      description: 'Работа по выходным, обучение на месте.',
      is_demo: true, customer_id: null, created_at: now,
    },
    {
      id: 5, title: 'Помощник в библиотеке', company: 'ДГПБ',
      salary: '250 ₽/час', city: 'Ростов-на-Дону',
      description: 'Расстановка книг, помощь читателям.',
      is_demo: true, customer_id: null, created_at: now,
    },
  ];

  await setVacancies(demo);
}