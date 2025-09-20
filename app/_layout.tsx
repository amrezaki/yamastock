// app/_layout.tsx or your main navigator file
import { createDrawerNavigator, DrawerContentComponentProps } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import CustomDrawerContent from '../components/CustomDrawerContent';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import AdminScreen from './AdminScreen';
import Cart from './Cart';
import ChangePasswordScreen from './ChangePasswordScreen';
import CheckoutForm from './CheckoutForm';
import HelpCenterScreen from './HelpCenterScreen';
import HomeScreen from './HomeScreen';
import LoginScreen from './LoginScreen';
import OrderConfirmation from './OrderConfirmation';
import OrdersScreen from './OrdersScreen';
import ProductDetail from './product/[id]';
import RegisterScreen from './RegisterScreen';
import SettingsScreen from './SettingsScreen';
import StockManagement from './StockManagement';
import StockReport from './StockReport';

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function SettingsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SettingsMain" component={SettingsScreen} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <Stack.Screen name="Admin" component={AdminScreen} />
      <Stack.Screen name="HelpCenter" component={HelpCenterScreen} />
    </Stack.Navigator>
  );
}

function MainApp() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null; // Ou un écran de chargement
  }

  if (!isAuthenticated) {
    return <AuthStack />;
  }

  return (
    <Drawer.Navigator
      drawerContent={(props: DrawerContentComponentProps) => <CustomDrawerContent {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Drawer.Screen name="Home" component={HomeScreen} />
      <Drawer.Screen name="Orders" component={OrdersScreen} />
      <Drawer.Screen name="StockManagement" component={StockManagement} />
      <Drawer.Screen name="StockReport" component={StockReport} />
      <Drawer.Screen name="Settings" component={SettingsStack} />
      <Drawer.Screen name="Cart" component={Cart} />
      <Drawer.Screen name="OrderConfirmation" component={OrderConfirmation} />
      <Drawer.Screen name="CheckoutForm" component={CheckoutForm} />
      <Drawer.Screen name="product/[id]" component={ProductDetail} />
    </Drawer.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <AuthProvider>
      <CartProvider>
        <MainApp />
      </CartProvider>
    </AuthProvider>
  );
}