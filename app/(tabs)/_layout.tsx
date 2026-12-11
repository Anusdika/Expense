import { Tabs } from 'expo-router';
import { List, Plus, Chrome as Home } from 'lucide-react-native';
import { ExpenseProvider } from '@/hooks/useExpenses';

export default function TabLayout() {
  return (
    <ExpenseProvider>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: '#0078d4',
          tabBarInactiveTintColor: '#666',
          tabBarStyle: {
            elevation: 0,
            shadowOpacity: 0,
            borderTopWidth: 1,
            borderTopColor: '#eee',
          },
          headerShown: false,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Dashboard',
            tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="expenses"
          options={{
            title: 'Expenses',
            tabBarIcon: ({ color, size }) => <List size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="add-expense"
          options={{
            title: 'New',
            tabBarIcon: ({ color, size }) => <Plus size={size} color={color} />,
          }}
        />
      </Tabs>
    </ExpenseProvider>
  );
}