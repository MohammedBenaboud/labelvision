export const formatDate = (date: Date): string => {
    return date.toLocaleDateString();
};

export const formatNumber = (num: number): string => {
    return new Intl.NumberFormat().format(num);
};

export const translate = (key: string, lang: string): string => {
    const translations: Record<string, Record<string, string>> = {
        en: {
            welcome: "Welcome",
            analysis: "Analysis",
            settings: "Settings",
        },
        es: {
            welcome: "Bienvenido",
            analysis: "Análisis",
            settings: "Configuraciones",
        },
    };
    return translations[lang][key] || key;
};

export const toggleTheme = (currentTheme: string): string => {
    return currentTheme === 'light' ? 'dark' : 'light';
};