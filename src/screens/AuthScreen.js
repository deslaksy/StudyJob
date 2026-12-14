import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text, TextInput, TouchableOpacity,
  View,
} from 'react-native';
import { forgotPassword, login, register, resetPassword, validateEmail } from '../api';
import { fonts } from '../theme';

const ROLES = [
  { key: 'student', label: 'Студент' },
  { key: 'customer', label: 'Заказчик' },
  { key: 'college', label: 'Колледж' },
];

export default function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'student',
    college_name: '', position: '',
    code: '', newPassword: '',
  });
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const emailIsInvalid =
    mode === 'register' && form.email && !validateEmail(form.email).ok;

  const submitRecovery = async () => {
    setLoading(true);
    try {
      if (mode === 'forgot') {
        const check = validateEmail(form.email);
        if (!check.ok) { setError(check.reason); return; }
        await forgotPassword(form.email);
        setMode('reset');
        setInfo('Если такая почта зарегистрирована, мы отправили на неё код. Он действует 10 минут.');
      } else {
        if (form.code.trim().length !== 6) { setError('Введите 6-значный код из письма'); return; }
        if (form.newPassword.length < 6) { setError('Пароль: минимум 6 символов'); return; }
        await resetPassword(form.email, form.code.trim(), form.newPassword);
        setForm({ ...form, password: '', code: '', newPassword: '' });
        setMode('login');
        setInfo('Пароль изменён. Войдите с новым паролем.');
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const goTo = (next) => {
    setMode(next);
    setError('');
    setInfo('');
  };

  const submit = async () => {
    setError('');
    if (mode === 'forgot' || mode === 'reset') {
      setInfo('');
      await submitRecovery();
      return;
    }
    if (mode === 'register') {
      const check = validateEmail(form.email);
      if (!check.ok) {
        setError(check.reason);
        return;
      }
    }
    setLoading(true);
    try {
      const result = mode === 'login'
        ? await login({ email: form.email, password: form.password })
        : await register({ ...form, email: form.email.trim().toLowerCase() });
      onAuth(result.user, result.token);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.title, { fontFamily: fonts.bold }]}>
        {mode === 'login' ? 'Вход' : mode === 'register' ? 'Регистрация' : 'Восстановление пароля'}
      </Text>

      {mode === 'register' && (
        <TextInput
          style={[styles.input, { fontFamily: fonts.regular }]}
          placeholder="Имя"
          placeholderTextColor="#5A7A5A"
          value={form.name}
          onChangeText={t => setForm({ ...form, name: t })}
        />
      )}

      <TextInput
        style={[
          styles.input,
          { fontFamily: fonts.regular },
          emailIsInvalid && styles.inputError,
        ]}
        placeholder="Email"
        placeholderTextColor="#5A7A5A"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        value={form.email}
        onChangeText={t => setForm({ ...form, email: t })}
      />

      {emailIsInvalid && (
        <Text style={[styles.hint, { fontFamily: fonts.regular }]}>
          {validateEmail(form.email).reason}
        </Text>
      )}

      {(mode === 'login' || mode === 'register') && (
        <TextInput
          style={[styles.input, { fontFamily: fonts.regular }]}
          placeholder="Пароль"
          placeholderTextColor="#5A7A5A"
          secureTextEntry
          value={form.password}
          onChangeText={t => setForm({ ...form, password: t })}
        />
      )}

      {mode === 'reset' && (
        <>
          <TextInput
            style={[styles.input, { fontFamily: fonts.regular }]}
            placeholder="Код из письма (6 цифр)"
            placeholderTextColor="#5A7A5A"
            keyboardType="number-pad"
            maxLength={6}
            value={form.code}
            onChangeText={t => setForm({ ...form, code: t.replace(/\D/g, '') })}
          />
          <TextInput
            style={[styles.input, { fontFamily: fonts.regular }]}
            placeholder="Новый пароль (минимум 6 символов)"
            placeholderTextColor="#5A7A5A"
            secureTextEntry
            value={form.newPassword}
            onChangeText={t => setForm({ ...form, newPassword: t })}
          />
        </>
      )}

      {mode === 'register' && (
        <>
          <View style={styles.roles}>
            {ROLES.map(r => (
              <TouchableOpacity
                key={r.key}
                style={[
                  styles.roleBtn,
                  form.role === r.key && styles.roleBtnActive,
                ]}
                onPress={() => setForm({ ...form, role: r.key })}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.roleText,
                    { fontFamily: fonts.semiBold },
                    form.role === r.key && styles.roleTextActive,
                  ]}
                >
                  {r.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {form.role === 'student' && (
            <TextInput
              style={[styles.input, { fontFamily: fonts.regular }]}
              placeholder="Ваш колледж (если есть)"
              placeholderTextColor="#5A7A5A"
              value={form.college_name}
              onChangeText={t => setForm({ ...form, college_name: t })}
            />
          )}

          {form.role === 'college' && (
            <TextInput
              style={[styles.input, { fontFamily: fonts.regular }]}
              placeholder="Аббревиатура колледжа (например, РКСИ)"
              placeholderTextColor="#5A7A5A"
              value={form.college_name}
              onChangeText={t => setForm({ ...form, college_name: t })}
            />
          )}

          {form.role === 'college' && (
            <TextInput
              style={[styles.input, { fontFamily: fonts.regular }]}
              placeholder="Должность (методист, завуч...)"
              placeholderTextColor="#5A7A5A"
              value={form.position}
              onChangeText={t => setForm({ ...form, position: t })}
            />
          )}
        </>
      )}

      {info ? (
        <Text style={[styles.info, { fontFamily: fonts.regular }]}>{info}</Text>
      ) : null}

      {error ? (
        <Text style={[styles.error, { fontFamily: fonts.regular }]}>
          {error}
        </Text>
      ) : null}

      <TouchableOpacity onPress={submit} disabled={loading} activeOpacity={0.85}>
        <View style={styles.button}>
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={[styles.buttonText, { fontFamily: fonts.semiBold }]}>
              {mode === 'login' ? 'Войти'
                : mode === 'register' ? 'Создать аккаунт'
                : mode === 'forgot' ? 'Отправить код' : 'Сменить пароль'}
            </Text>
          )}
        </View>
      </TouchableOpacity>

      {mode === 'login' && (
        <TouchableOpacity onPress={() => goTo('forgot')}>
          <Text style={[styles.switch, { fontFamily: fonts.regular }]}>Забыли пароль?</Text>
        </TouchableOpacity>
      )}

      {mode === 'reset' && (
        <TouchableOpacity onPress={() => goTo('forgot')}>
          <Text style={[styles.switch, { fontFamily: fonts.regular }]}>Отправить код ещё раз</Text>
        </TouchableOpacity>
      )}

      {(mode === 'forgot' || mode === 'reset') ? (
        <TouchableOpacity onPress={() => goTo('login')}>
          <Text style={[styles.switch, { fontFamily: fonts.regular }]}>Вернуться ко входу</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={() => goTo(mode === 'login' ? 'register' : 'login')}>
          <Text style={[styles.switch, { fontFamily: fonts.regular }]}>
            {mode === 'login'
              ? 'Нет аккаунта? Зарегистрироваться'
              : 'Уже есть аккаунт? Войти'}
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 80,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 32,
    color: '#102D24',
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    fontSize: 16,
    color: '#102D24',
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  inputError: {
    borderColor: '#C0392B',
    backgroundColor: '#FEF2F2',
  },
  hint: {
    color: '#C0392B',
    fontSize: 12,
    marginTop: -8,
    marginBottom: 10,
    marginLeft: 4,
  },
  roles: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  roleBtnActive: {
    backgroundColor: '#10824A',
    borderColor: '#10824A',
  },
  roleText: {
    color: '#102D24',
    fontSize: 13,
  },
  roleTextActive: {
    color: '#FFFFFF',
  },
  button: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    backgroundColor: '#10824A',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  switch: {
    color: '#10824A',
    textAlign: 'center',
    marginTop: 16,
    fontSize: 14,
  },
  info: {
    color: '#10824A',
    marginBottom: 8,
    textAlign: 'center',
    fontSize: 14,
  },
  error: {
    color: '#C0392B',
    marginBottom: 8,
    textAlign: 'center',
    fontSize: 14,
  },
});