import * as React from 'react';
import { motion } from 'motion/react';
import { Mail, User, Lock, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { authService } from '../services/authService';

interface RegisterProps {
  onRegister?: (data: { email: string; username: string; password: string }) => void;
  onSwitchToLogin?: () => void;
}

export const Register: React.FC<RegisterProps> = ({ onRegister, onSwitchToLogin }) => {
  const [email, setEmail] = React.useState('');
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');

  const [errors, setErrors] = React.useState<{
    email?: string;
    username?: string;
    password?: string;
    confirmPassword?: string;
    global?: string;
  }>({});

  const [touched, setTouched] = React.useState<{
    email?: boolean;
    username?: boolean;
    password?: boolean;
    confirmPassword?: boolean;
  }>({});

  const [loading, setLoading] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [success, setSuccess] = React.useState(false);

  const emailRegex = /^\S+@\S+\.\S+$/;

  const validateEmail = (value: string) => {
    if (!value) return 'Email is required';
    if (!emailRegex.test(value)) return 'Enter a valid email address';
    return undefined;
  };

  const validateUsername = (value: string) => {
    if (!value) return 'Username is required';
    if (value.length < 3) return 'Username must be at least 3 characters';
    if (value.length > 50) return 'Username must be 50 characters or less';
    return undefined;
  };

  const validatePassword = (value: string) => {
    if (!value) return 'Password is required';
    if (value.length < 8) return 'Password must be at least 8 characters';
    return undefined;
  };

  const validateConfirmPassword = (value: string, pwd: string) => {
    if (!value) return 'Please confirm your password';
    if (value !== pwd) return 'Passwords do not match';
    return undefined;
  };

  const validateField = (name: string) => {
    let err: string | undefined;
    switch (name) {
      case 'email':
        err = validateEmail(email);
        break;
      case 'username':
        err = validateUsername(username);
        break;
      case 'password':
        err = validatePassword(password);
        break;
      case 'confirmPassword':
        err = validateConfirmPassword(confirmPassword, password);
        break;
      default:
        err = undefined;
    }

    setErrors((prev) => ({ ...prev, [name]: err }));
    return err;
  };

  const validateAll = () => {
    const e1 = validateEmail(email);
    const e2 = validateUsername(username);
    const e3 = validatePassword(password);
    const e4 = validateConfirmPassword(confirmPassword, password);

    const next = {
      email: e1,
      username: e2,
      password: e3,
      confirmPassword: e4,
    };

    setErrors(next);

    return !e1 && !e2 && !e3 && !e4;
  };

  const handleBlur = (field: string) => {
    setTouched((t) => ({ ...t, [field]: true }));
    validateField(field);
  };

  const handleChange = (field: string, value: string) => {
    switch (field) {
      case 'email':
        setEmail(value);
        if (errors.email) setErrors((p) => ({ ...p, email: validateEmail(value) }));
        break;
      case 'username':
        setUsername(value);
        if (errors.username) setErrors((p) => ({ ...p, username: validateUsername(value) }));
        break;
      case 'password':
        setPassword(value);
        if (errors.password) setErrors((p) => ({ ...p, password: validatePassword(value) }));
        // when password changes, revalidate confirm password as well
        if (touched.confirmPassword || errors.confirmPassword)
          setErrors((p) => ({ ...p, confirmPassword: validateConfirmPassword(confirmPassword, value) }));
        break;
      case 'confirmPassword':
        setConfirmPassword(value);
        if (errors.confirmPassword) setErrors((p) => ({ ...p, confirmPassword: validateConfirmPassword(value, password) }));
        break;
    }
  };

  const isFormValid = () => {
    // form valid if all validators pass
    return (
      !validateEmail(email) &&
      !validateUsername(username) &&
      !validatePassword(password) &&
      !validateConfirmPassword(confirmPassword, password)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    const ok = validateAll();
    if (!ok) return;

    setLoading(true);
    setErrors((p) => ({ ...p, global: undefined }));

    // Register user via authService
    setTimeout(() => {
      const result = authService.register(email, username, password);
      setLoading(false);

      if (result.success) {
        setSuccess(true);
        if (onRegister) {
          onRegister({ email, username, password });
        }
      } else {
        setErrors((p) => ({ ...p, global: result.message }));
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-800 p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-700"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-red-500 rounded-full mx-auto flex items-center justify-center mb-4 shadow-lg ring-4 ring-slate-700">
            <div className="w-12 h-12 bg-white rounded-full border-4 border-slate-800 relative">
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-slate-800 rounded-full"></div>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Create an account</h1>
          <p className="text-slate-400">Register to access the Pokedex</p>
        </div>

        {success ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Registration Successful!</h2>
            <p className="text-slate-400 mb-6">You can now log in with your credentials.</p>
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-8 rounded-lg transition-all"
            >
              Go to Login
            </button>
          </motion.div>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {errors.global && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg flex items-center text-sm">
              <AlertCircle className="w-4 h-4 mr-2" />
              {errors.global}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500 w-5 h-5" />
              <input
                type="email"
                value={email}
                onChange={(e) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
                className={`w-full bg-slate-900 border rounded-lg py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none transition-all ${errors.email && (touched.email || submitted) ? 'border-red-500 ring-2 ring-red-500/30' : 'border-slate-700 focus:ring-2 focus:ring-red-500'}`}
                placeholder="you@pokemon.com"
              />
            </div>
            {errors.email && (touched.email || submitted) && (
              <p className="text-red-400 text-sm mt-2">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Username</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500 w-5 h-5" />
              <input
                type="text"
                value={username}
                onChange={(e) => handleChange('username', e.target.value)}
                onBlur={() => handleBlur('username')}
                className={`w-full bg-slate-900 border rounded-lg py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none transition-all ${errors.username && (touched.username || submitted) ? 'border-red-500 ring-2 ring-red-500/30' : 'border-slate-700 focus:ring-2 focus:ring-red-500'}`}
                placeholder="AshKetchum"
              />
            </div>
            {errors.username && (touched.username || submitted) && (
              <p className="text-red-400 text-sm mt-2">{errors.username}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500 w-5 h-5" />
              <input
                type="password"
                value={password}
                onChange={(e) => handleChange('password', e.target.value)}
                onBlur={() => handleBlur('password')}
                className={`w-full bg-slate-900 border rounded-lg py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none transition-all ${errors.password && (touched.password || submitted) ? 'border-red-500 ring-2 ring-red-500/30' : 'border-slate-700 focus:ring-2 focus:ring-red-500'}`}
                placeholder="Minimum 8 characters"
              />
            </div>
            {errors.password && (touched.password || submitted) && (
              <p className="text-red-400 text-sm mt-2">{errors.password}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500 w-5 h-5" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => handleChange('confirmPassword', e.target.value)}
                onBlur={() => handleBlur('confirmPassword')}
                className={`w-full bg-slate-900 border rounded-lg py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none transition-all ${errors.confirmPassword && (touched.confirmPassword || submitted) ? 'border-red-500 ring-2 ring-red-500/30' : 'border-slate-700 focus:ring-2 focus:ring-red-500'}`}
                placeholder="Repeat your password"
              />
            </div>
            {errors.confirmPassword && (touched.confirmPassword || submitted) && (
              <p className="text-red-400 text-sm mt-2">{errors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={!isFormValid() || loading}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-lg shadow-lg hover:shadow-red-500/20 transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Account'}
          </button>
        </form>
        )}

        {!success && (
          <div className="mt-6 text-center">
            <p className="text-slate-400">
              Already have an account?{' '}
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="text-red-400 hover:text-red-300 hover:underline transition-colors"
              >
                Sign in
              </button>
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Register;
