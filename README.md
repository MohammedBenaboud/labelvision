# LabVision

LabVision is a mobile application designed for medical analysis, providing users with tools to upload medical reports, view health metrics, and receive personalized health interpretations. This application is built using React Native, Expo, and TypeScript.

## Features

- **Home Screen**: A dashboard displaying health metrics, daily goals, and personalized advice based on user data.
- **Analysis Screen**: Allows users to upload medical reports, view OCR results, and receive health interpretations.
- **Settings Screen**: Users can adjust font size, toggle themes, and access contact and privacy information.
- **Navigation**: Smooth navigation between different screens and functionalities.
- **API Integration**: Interacts with external APIs for OCR extraction, health interpretation, and user authentication.

## Getting Started

To get started with the LabVision project, follow these steps:

1. **Clone the repository**:
   ```
   git clone <repository-url>
   cd LabVision
   ```

2. **Install dependencies**:
   ```
   npm install
   ```

3. **Run the application**:
   ```
   npm start
   ```

4. **Open the app**:
   Use the Expo Go app on your mobile device or an emulator to scan the QR code displayed in the terminal.

## Project Structure

```
LabVision
├── assets
│   ├── fonts
│   └── images
├── src
│   ├── components
│   ├── screens
│   ├── navigation
│   ├── services
│   ├── utils
│   ├── types
│   └── App.tsx
├── .eslintrc.js
├── .prettierrc
├── app.json
├── babel.config.js
├── package.json
└── tsconfig.json
```

## Contributing

Contributions are welcome! Please feel free to submit a pull request or open an issue for any enhancements or bug fixes.

## License

This project is licensed under the MIT License. See the LICENSE file for details.