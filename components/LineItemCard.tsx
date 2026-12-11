import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineItem } from '@/types';
import { formatCurrency } from '@/utils/formatters';

interface LineItemCardProps {
  lineItem: LineItem;
  onEdit?: (lineItem: LineItem) => void;
}

export function LineItemCard({ lineItem, onEdit }: LineItemCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.id}>{lineItem.id}</Text>
        <View style={styles.headerRight}>
          <Text style={styles.date}>{lineItem.date}</Text>
          {onEdit && (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={`Edit line item ${lineItem.id}`}
              onPress={() => onEdit(lineItem)}
              style={styles.editButton}
            >
              <Ionicons name="pencil" size={16} color="#0078d4" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {lineItem.imageUri && (
        <Image source={{ uri: lineItem.imageUri }} style={styles.image} resizeMode="cover" />
      )}
      
      <View style={styles.content}>
        <Text style={styles.description}>{lineItem.description}</Text>
        <Text style={styles.category}>{lineItem.category}</Text>
      </View>
      
      <View style={styles.footer}>
        <Text style={styles.cost}>{formatCurrency(lineItem.cost)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f9f9f9',
  },
  id: {
    fontSize: 12,
    color: '#666',
  },
  date: {
    fontSize: 12,
    color: '#666',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editButton: {
    marginLeft: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eef6fc',
  },
  image: {
    width: '100%',
    height: 180,
  },
  content: {
    padding: 12,
  },
  description: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  category: {
    fontSize: 14,
    color: '#666',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    padding: 12,
    alignItems: 'flex-end',
  },
  cost: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0078d4',
  },
});