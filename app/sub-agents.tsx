import { Card } from '@/components/ui/Card';
import { theme } from '@/constants/theme';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Toast from 'react-native-toast-message';

interface SubAgent {
  id: string;
  name: string;
  phone: string;
  commissionPercent: number;
}

export default function SubAgentsScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [commission, setCommission] = useState('');
  const [list, setList] = useState<SubAgent[]>([]);
  const [loading, setLoading] = useState(false);

  const handleAdd = () => {
    const comm = Number(commission);
    if (!name.trim() || !phone.trim()) {
      Toast.show({ type: 'error', text1: 'Enter name and phone' });
      return;
    }
    if (isNaN(comm) || comm < 0 || comm > 100) {
      Toast.show({ type: 'error', text1: 'Commission must be 0–100%' });
      return;
    }
    setLoading(true);
    // Frontend-only for now — backend can be connected later
    const newAgent: SubAgent = {
      id: `sub_${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      commissionPercent: comm,
    };
    setList((prev) => [...prev, newAgent]);
    setName('');
    setPhone('');
    setCommission('');
    setLoading(false);
    Toast.show({ type: 'success', text1: 'Sub-agent added (demo)' });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.back} onPress={() => router.back()}>← Back</Text>
        <Text style={styles.title}>Sub-agents</Text>
        <Text style={styles.subtitle}>Create and manage sub-agents</Text>
      </View>

      <Card style={styles.formCard}>
        <Text style={styles.formTitle}>Add sub-agent</Text>
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Sub-agent name"
          placeholderTextColor={theme.colors.textSecondary}
          value={name}
          onChangeText={setName}
        />
        <Text style={styles.label}>Phone</Text>
        <TextInput
          style={styles.input}
          placeholder="08012345678"
          placeholderTextColor={theme.colors.textSecondary}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        <Text style={styles.label}>Commission %</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 10"
          placeholderTextColor={theme.colors.textSecondary}
          value={commission}
          onChangeText={setCommission}
          keyboardType="number-pad"
        />
        <TouchableOpacity style={styles.addBtn} onPress={handleAdd} disabled={loading}>
          <Text style={styles.addBtnText}>Add sub-agent</Text>
        </TouchableOpacity>
      </Card>

      <Text style={styles.sectionTitle}>Sub-agent list</Text>
      {list.length === 0 ? (
        <Card>
          <Text style={styles.empty}>No sub-agents yet. Add one above.</Text>
        </Card>
      ) : (
        list.map((agent) => (
          <Card key={agent.id} style={styles.agentCard}>
            <View style={styles.agentRow}>
              <Text style={styles.agentName}>{agent.name}</Text>
              <Text style={styles.agentCommission}>{agent.commissionPercent}%</Text>
            </View>
            <Text style={styles.agentPhone}>{agent.phone}</Text>
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { paddingBottom: theme.spacing.xl },
  header: { padding: theme.spacing.md, paddingTop: 56 },
  back: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 16, color: theme.colors.primary, marginBottom: 4 },
  title: { fontFamily: theme.typography.fontFamilyBold, fontSize: 24, color: theme.colors.text },
  subtitle: { fontFamily: theme.typography.fontFamily, fontSize: 14, color: theme.colors.textSecondary, marginTop: 4 },
  formCard: { marginHorizontal: theme.spacing.md, marginTop: theme.spacing.md },
  formTitle: { fontFamily: theme.typography.fontFamilyBold, fontSize: 18, color: theme.colors.text, marginBottom: theme.spacing.sm },
  label: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 14, color: theme.colors.text, marginTop: 8, marginBottom: 4 },
  input: {
    fontFamily: theme.typography.fontFamily,
    fontSize: 16,
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 12,
  },
  addBtn: { backgroundColor: theme.colors.primary, borderRadius: theme.radius.md, paddingVertical: theme.spacing.md, alignItems: 'center', marginTop: theme.spacing.md },
  addBtnText: { fontFamily: theme.typography.fontFamilyBold, fontSize: 16, color: '#fff' },
  sectionTitle: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 18, color: theme.colors.text, marginHorizontal: theme.spacing.md, marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm },
  agentCard: { marginHorizontal: theme.spacing.md, marginBottom: theme.spacing.sm },
  agentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  agentName: { fontFamily: theme.typography.fontFamilyBold, fontSize: 16, color: theme.colors.text },
  agentCommission: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 14, color: theme.colors.primary },
  agentPhone: { fontFamily: theme.typography.fontFamily, fontSize: 14, color: theme.colors.textSecondary, marginTop: 4 },
  empty: { fontFamily: theme.typography.fontFamily, fontSize: 14, color: theme.colors.textSecondary, textAlign: 'center' },
});
