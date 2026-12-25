import './App.css';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import Layout from './layout/mainlayout';
import AntdThemeProvider from './components/ui/AntdThemeProvider';

function App() {
  return (
    <AuthProvider>
      <AntdThemeProvider>
        <MotionConfig reducedMotion="user">
          <Layout />
        </MotionConfig>
      </AntdThemeProvider>
    </AuthProvider>
  );
}

export default App;
