import { Stack } from 'expo-router';

export default function ExpensesLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen 
        name="index" 
        options={{ title: 'My Expenses' }}
      />
      <Stack.Screen 
        name="details" 
        options={{
          title: 'Expense Details',
          presentation: 'card',
        }}
      />
      <Stack.Screen 
        name="add-line-item" 
        options={{
          title: 'Add Line Item',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="manage-categories"
        options={{
          title: 'Manage Categories',
          presentation: 'card',
        }}
      />
    </Stack>
  );
}