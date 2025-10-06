# 🎨 Canvas Editor

A powerful, web-based canvas editor built with React and Fabric.js. Create, edit, and collaborate on 2D designs with real-time saving powered by Firebase Firestore.

[![Live Demo](https://img.shields.io/badge/🚀-Live_Demo-4CAF50?style=for-the-badge)](https://canvas-edit-beta.vercel.app/)

## ✨ Features

- **Shape Tools**: Add and customize shapes (rectangles, circles, triangles)
- **Text Editing**: Add and format text with various styles
- **Freehand Drawing**: Draw naturally with the pen tool
- **Object Manipulation**: Move, resize, and rotate objects with ease
- **Real-time Saving**: Auto-save functionality with Firebase Firestore
- **Shareable Links**: Unique URLs for each canvas
- **Responsive Design**: Works on desktop and tablet devices

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or later)
- npm (v6 or later) or Yarn
- Firebase account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Scoder6/canvas_eDIT.git
   cd canvas_eDIT
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up Firebase**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project
   - Enable Firestore Database
   - Create a new web app and get your Firebase configuration
   - Copy `.env.example` to `.env` and update with your Firebase config:
     ```env
     REACT_APP_FIREBASE_API_KEY=your-api-key
     REACT_APP_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
     REACT_APP_FIREBASE_PROJECT_ID=your-project-id
     REACT_APP_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
     REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
     REACT_APP_FIREBASE_APP_ID=your-app-id
     ```

4. **Start the development server**
   ```bash
   npm start
   # or
   yarn start
   ```
   The application will be available at `http://localhost:3000`

## 🔒 Firebase Configuration

### Firestore Security Rules

Set up these security rules in your Firestore database:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /canvases/{canvasId} {
      allow read, write: if true;
    }
    match /_test_connection/{document} {
      allow read, write: if true;
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## 🛠 Available Scripts

- `npm start` - Start the development server
- `npm test` - Run tests
- `npm run build` - Create a production build
- `npm run eject` - Eject from create-react-app (use with caution)

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [React](https://reactjs.org/) and [Fabric.js](http://fabricjs.com/)
- Powered by [Firebase](https://firebase.google.com/)
- Icons from [Material Icons](https://material.io/resources/icons/)
