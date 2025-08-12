---
description: Repository Information Overview
alwaysApply: true
---

# LabVision Information

## Summary
LabVision is a mobile application designed for medical lab report analysis, allowing users to upload photos of their medical reports, extract data using OCR, analyze health metrics against normal ranges, and receive personalized health interpretations. The app features a freemium model with basic features free and premium features requiring payment. Built with React Native, Expo, and TypeScript, it provides a comprehensive health management solution.

## Structure
- **assets/**: Contains application assets including fonts, images, and icons
- **src/**: Main source code directory containing all application logic
  - **components/**: Reusable UI components (Button, Input, Card, StatusBadge, ReportCard, ValueCard, EmptyState)
  - **screens/**: Application screens organized in tab and auth groups
    - **(auth)**: Authentication screens (Login, Register)
    - **(tabs)**: Main app screens (Home, Upload, Advice, Profile)
    - **report/[id]**: Report detail screen with analysis results
  - **navigation/**: Navigation configuration (AppNavigator)
  - **services/**: API services (api, deepseek, openai) for OCR and AI analysis
  - **hooks/**: Custom React hooks for state management (useAuthStore, useReportStore, useLanguageStore, useHealthStore)
  - **utils/**: Utility functions and helpers (labRanges, theme, translate)
  - **types/**: TypeScript type definitions for auth, reports, and health data
  - **config/**: Configuration files including API keys
- **venv/**: Python virtual environment for potential backend services

## Language & Runtime
**Language**: TypeScript, JavaScript (React Native)
**Version**: TypeScript ~5.8.3, React 19.0.0, React Native 0.79.5
**Build System**: Expo (^53.0.20)
**Package Manager**: npm

## Dependencies
**Main Dependencies**:
- React Navigation (bottom-tabs, native-stack) for app navigation
- Expo and related packages (expo-image-picker, expo-image) for media handling
- Axios for API requests
- React Native UI components (gesture-handler, reanimated, vector-icons)
- AsyncStorage for local data persistence
- AI integration with OpenAI and DeepSeek APIs

**Development Dependencies**:
- ESLint and related plugins
- Prettier for code formatting
- TypeScript type definitions
- Expo Notifications for push notifications

## Features
**Core Functionality**:
- User authentication (email/password)
- Medical report image upload and OCR processing
- Automatic analysis of lab values against reference ranges
- Personalized health interpretations and advice
- Multi-language support (English, French, Arabic, German, Italian)
- Health tracking integration with device health apps
- Freemium model with usage limits for free users

**User Interface**:
- Modern, clean design with medical-focused color scheme
- Tab-based navigation with Home, Upload, Advice, and Profile sections
- Responsive layouts for various device sizes
- Dark/light theme support

## Build & Installation
```bash
# Install dependencies
npm install

# Start the development server
npm start

# Run on specific platforms
npm run android
npm run ios
npm run web
```

## Testing
**Framework**: Jest
**Configuration**: Jest is configured in package.json with react-native preset
**Transform**: Uses babel-jest for transforming JavaScript/TypeScript files

## Python Environment
**Version**: Python 3.13.5
**Virtual Environment**: Located in /venv directory
**Packages**: Includes numpy, PyQt5 (based on available executables)