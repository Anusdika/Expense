import React from 'react';
import { Alert, ActivityIndicator, View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useExpenses } from '@/hooks/useExpenses';
import { StatusSummary } from '@/components/StatusSummary';
import { ExpenseCard } from '@/components/ExpenseCard';
import { LogOut } from 'lucide-react-native';
import { deleteAuthItemAsync } from '@/utils/authStorage';

export default function DashboardScreen() {
  const { expenses, getStatusTotals, isLoading, error, refreshExpenses } = useExpenses();
  const totals = getStatusTotals();

  const handleLogout = async () => {
    try {
      await deleteAuthItemAsync('expense_auth');
      router.replace('/login');
    } catch {
      Alert.alert('Unable to log out', 'Please try again.');
    }
  };
  
  const recentExpenses = [...expenses]
    .sort((a, b) => new Date(b.dateSubmitted).getTime() - new Date(a.dateSubmitted).getTime())
    .slice(0, 5);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.header}>Expense Dashboard</Text>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() => void handleLogout()}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
        >
          <LogOut size={18} color="#0078d4" />
          <Text style={styles.logoutText}>Sign out</Text>
        </TouchableOpacity>
      </View>
      
      <StatusSummary totals={totals} expenses={expenses} />
      
      <Text style={styles.sectionTitle}>Recent Expenses</Text>
      
      <FlatList
        data={recentExpenses}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ExpenseCard 
            expense={item}
            onPress={() => router.push(`/expenses/details?id=${item.id}`)}
          />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            {isLoading ? (
              <ActivityIndicator color="#0078d4" />
            ) : error ? (
              <>
                <Text style={styles.emptyText}>{error}</Text>
                <TouchableOpacity style={styles.addButton} onPress={() => void refreshExpenses()}>
                  <Text style={styles.addButtonText}>Try again</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.emptyText}>No expenses yet</Text>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => router.push('/add-expense')}
                >
                  <Text style={styles.addButtonText}>Create first expense</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        }
      />
      
      <TouchableOpacity 
        style={styles.viewAllButton}
        onPress={() => router.push('/expenses')}
      >
        <Text style={styles.viewAllText}>View All Expenses</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 50,
    marginBottom: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  logoutText: {
    marginLeft: 6,
    color: '#0078d4',
    fontSize: 13,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 12,
    color: '#333',
  },
  listContent: {
    paddingBottom: 16,
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: '#0078d4',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  viewAllButton: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  viewAllText: {
    color: '#0078d4',
    fontWeight: 'bold',
    fontSize: 16,
  },
});