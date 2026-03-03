import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import Cookies from 'universal-cookie';

// Import locales (sorted alphabetically)
import ae from '../../../public/locales/ae.json';
import da from '../../../public/locales/da.json';
import de from '../../../public/locales/de.json';
import el from '../../../public/locales/el.json';
import en from '../../../public/locales/en.json';
import es from '../../../public/locales/es.json';
import fr from '../../../public/locales/fr.json';
import hu from '../../../public/locales/hu.json';
import id from '../../../public/locales/id.json';
import it from '../../../public/locales/it.json';
import ja from '../../../public/locales/ja.json';
import pl from '../../../public/locales/pl.json';
import pt from '../../../public/locales/pt.json';
import ru from '../../../public/locales/ru.json';
import sv from '../../../public/locales/sv.json';
import tr from '../../../public/locales/tr.json';
import zh from '../../../public/locales/zh.json';

// Helper function to get the current language from cookies or fallback to English
const getLang = (): string => {
  if (typeof window !== 'undefined') {
    const cookies = new Cookies();
    return cookies.get('i18nextLng') || 'id';
  }
  return 'id';
};

// Initialize i18n with the resources and configuration
i18n
  .use(initReactI18next) // Passes i18n instance to react-i18next
  .init({
    resources: {
      en: { translation: en },
      id: { translation: id },
      ae: { translation: ae },
      da: { translation: da },
      de: { translation: de },
      el: { translation: el },
      es: { translation: es },
      fr: { translation: fr },
      hu: { translation: hu },
      it: { translation: it },
      ja: { translation: ja },
      pl: { translation: pl },
      pt: { translation: pt },
      ru: { translation: ru },
      sv: { translation: sv },
      tr: { translation: tr },
      zh: { translation: zh },
    },
    lng: getLang(), // Detects and sets the current language
    fallbackLng: 'id', // Fallback language in case the detected language is not available
    debug: true, // Enable debug mode to see translation logs
    interpolation: {
      escapeValue: false, // React already escapes values, so disable this
    },
  });

// Helper functions to interact with i18n instance
export const getTranslation = () => {
  // Helper function to get the translated text for a key with optional parameters
  const t = (key: string, params?: Record<string, string | number>): string => {
    return i18n.t(key, params);
  };

  // Helper function to initialize locale (if necessary)
  const initLocale = (themeLocale: string) => {
    const currentLang = getLang();
    i18n.changeLanguage(currentLang || themeLocale);
  };

  return { t, i18n, initLocale };
};

// Note: For components that need to react to language changes, use useTranslation() from 'react-i18next' instead
// Example: const { t } = useTranslation();
