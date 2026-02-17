import { AppHeader } from '@/components/AppHeader';
import { getDataPlansByNetwork } from '@/constants/dataPlans';
import { theme } from '@/constants/theme';
import { vtuApi } from '@/lib/api';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Toast from 'react-native-toast-message';

type Section = 'menu' | 'airtime' | 'data' | 'electricity' | 'cable' | 'exam' | 'bulk-sms';

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'airtime', label: 'Airtime' },
  { id: 'data', label: 'Data' },
  { id: 'electricity', label: 'Electricity' },
  { id: 'cable', label: 'Cable TV' },
  { id: 'exam', label: 'Exam pins' },
  { id: 'bulk-sms', label: 'Bulk SMS' },
];

export default function SellScreen() {
  const params = useLocalSearchParams<{ section?: string }>();
  const [section, setSection] = useState<Section>(() => {
    const s = params.section as Section | undefined;
    return s && SECTIONS.some((x) => x.id === s) ? s : 'menu';
  });
  const [loading, setLoading] = useState(false);

  // Airtime
  const [airtimeNetwork, setAirtimeNetwork] = useState('MTN');
  const [airtimeAmount, setAirtimeAmount] = useState('');
  const [airtimePhone, setAirtimePhone] = useState('');

  // Data
  const [dataNetwork, setDataNetwork] = useState('MTN');
  const [dataPhone, setDataPhone] = useState('');
  const [dataPlanId, setDataPlanId] = useState('');
  const [dataPlanName, setDataPlanName] = useState('');
  const [dataAmount, setDataAmount] = useState('');

  // Electricity
  const [elecDisco, setElecDisco] = useState('EKEDC');
  const [elecMeter, setElecMeter] = useState('');
  const [elecMeterType, setElecMeterType] = useState('prepaid');
  const [elecAmount, setElecAmount] = useState('');

  // Cable
  const [cableProvider, setCableProvider] = useState('DSTV');
  const [cableSmartcard, setCableSmartcard] = useState('');
  const [cablePackageId, setCablePackageId] = useState('');
  const [cablePlanName, setCablePlanName] = useState('');
  const [cableAmount, setCableAmount] = useState('');

  // Bulk SMS
  const [smsSender, setSmsSender] = useState('');
  const [smsMessage, setSmsMessage] = useState('');
  const [smsRecipients, setSmsRecipients] = useState('');

  // Exam pins
  const [examType, setExamType] = useState<'waec' | 'neco'>('waec');
  const [examQuantity, setExamQuantity] = useState('1');
  const [examAmount, setExamAmount] = useState('');

  const router = useRouter();

  React.useEffect(() => {
    const s = params.section as Section | undefined;
    if (s && SECTIONS.some((x) => x.id === s)) setSection(s);
  }, [params.section]);

  const submitAirtime = async () => {
    const amount = Number(airtimeAmount);
    if (!amount || amount < 50 || !airtimePhone.trim()) {
      Toast.show({ type: 'error', text1: 'Enter valid amount and phone' });
      return;
    }
    setLoading(true);
    try {
      const { data } = await vtuApi.airtime({
        network: airtimeNetwork,
        amount,
        phone: airtimePhone.trim(),
      });
      const ref = (data as { reference?: string })?.reference ?? (data as { data?: { reference?: string } })?.data?.reference ?? '';
      const amt = (data as { amount?: number })?.amount ?? (data as { data?: { amount?: number } })?.data?.amount ?? amount;
      Toast.show({ type: 'success', text1: 'Airtime sent!' });
      router.push({
        pathname: '/receipt',
        params: { ref, amount: String(amt), type: 'Airtime', status: 'success', date: new Date().toISOString(), number: airtimePhone, network: airtimeNetwork },
      });
      setSection('menu');
      setAirtimeAmount('');
      setAirtimePhone('');
    } catch (e: unknown) {
      const msg = e && typeof e === 'object' && 'response' in e ? (e as { response?: { data?: { message?: string } } }).response?.data?.message : 'Failed';
      Toast.show({ type: 'error', text1: msg || 'Airtime purchase failed' });
    } finally {
      setLoading(false);
    }
  };

  const submitData = async () => {
    if (!dataPhone.trim()) {
      Toast.show({ type: 'error', text1: 'Enter phone number' });
      return;
    }
    if (!dataPlanId.trim() || !dataAmount.trim()) {
      Toast.show({ type: 'error', text1: 'Select a data plan' });
      return;
    }
    const amount = Number(dataAmount.replace(/,/g, ''));
    if (!amount || amount < 1) {
      Toast.show({ type: 'error', text1: 'Select a valid plan' });
      return;
    }
    setLoading(true);
    try {
      await vtuApi.data({
        network: dataNetwork,
        phone: dataPhone.trim(),
        planId: dataPlanId.trim() || undefined,
        planName: dataPlanName.trim() || undefined,
        amount,
      });
      Toast.show({ type: 'success', text1: 'Data sent!' });
      router.push({
        pathname: '/receipt',
        params: { ref: `data_${Date.now()}`, amount: String(amount), type: 'Data', status: 'success', date: new Date().toISOString(), number: dataPhone, network: dataNetwork },
      });
      setSection('menu');
      setDataPhone('');
      setDataPlanId('');
      setDataPlanName('');
      setDataAmount('');
    } catch (e: unknown) {
      const msg = e && typeof e === 'object' && 'response' in e ? (e as { response?: { data?: { message?: string } } }).response?.data?.message : 'Failed';
      Toast.show({ type: 'error', text1: msg || 'Data purchase failed' });
    } finally {
      setLoading(false);
    }
  };

  const submitElectricity = async () => {
    const amount = Number(elecAmount);
    if (!elecMeter.trim() || !amount || amount < 100) {
      Toast.show({ type: 'error', text1: 'Enter meter number and amount' });
      return;
    }
    setLoading(true);
    try {
      await vtuApi.electricity({
        disco: elecDisco,
        meterNumber: elecMeter.trim(),
        meterType: elecMeterType,
        amount,
      });
      Toast.show({ type: 'success', text1: 'Electricity purchase successful!' });
      router.push({
        pathname: '/receipt',
        params: { ref: `elec_${Date.now()}`, amount: String(amount), type: 'Electricity', status: 'success', date: new Date().toISOString() },
      });
      setSection('menu');
      setElecMeter('');
      setElecAmount('');
    } catch (e: unknown) {
      const msg = e && typeof e === 'object' && 'response' in e ? (e as { response?: { data?: { message?: string } } }).response?.data?.message : 'Failed';
      Toast.show({ type: 'error', text1: msg || 'Electricity purchase failed' });
    } finally {
      setLoading(false);
    }
  };

  const submitCable = async () => {
    if (!cableSmartcard.trim()) {
      Toast.show({ type: 'error', text1: 'Enter smartcard/decoder number' });
      return;
    }
    const amount = Number(cableAmount.replace(/,/g, ''));
    if (!amount || amount < 1) {
      Toast.show({ type: 'error', text1: 'Enter a valid amount' });
      return;
    }
    setLoading(true);
    try {
      await vtuApi.cable({
        provider: cableProvider,
        smartcard: cableSmartcard.trim(),
        packageId: cablePackageId.trim() || undefined,
        planName: cablePlanName.trim() || undefined,
        amount,
      });
      Toast.show({ type: 'success', text1: 'Cable subscription successful!' });
      router.push({
        pathname: '/receipt',
        params: { ref: `cable_${Date.now()}`, amount: String(amount), type: 'Cable', status: 'success', date: new Date().toISOString() },
      });
      setSection('menu');
      setCableSmartcard('');
      setCablePackageId('');
      setCablePlanName('');
      setCableAmount('');
    } catch (e: unknown) {
      const msg = e && typeof e === 'object' && 'response' in e ? (e as { response?: { data?: { message?: string } } }).response?.data?.message : 'Failed';
      Toast.show({ type: 'error', text1: msg || 'Cable purchase failed' });
    } finally {
      setLoading(false);
    }
  };

  const submitExam = async () => {
    const quantity = Math.max(1, parseInt(examQuantity, 10) || 1);
    const amount = Number(examAmount.replace(/,/g, ''));
    if (!amount || amount < 100) {
      Toast.show({ type: 'error', text1: 'Enter a valid amount (e.g. 3400 for WAEC)' });
      return;
    }
    setLoading(true);
    try {
      const { data } = await vtuApi.exam({
        examType,
        quantity,
        amount,
      });
      const ref = (data as { reference?: string })?.reference ?? (data as { data?: { reference?: string } })?.data?.reference ?? `exam_${Date.now()}`;
      const amt = (data as { amount?: number })?.amount ?? (data as { data?: { amount?: number } })?.data?.amount ?? amount;
      Toast.show({ type: 'success', text1: 'Exam pin(s) purchased!' });
      router.push({
        pathname: '/receipt',
        params: { ref, amount: String(amt), type: 'Exam pin', status: 'success', date: new Date().toISOString() },
      });
      setSection('menu');
      setExamQuantity('1');
      setExamAmount('');
    } catch (e: unknown) {
      const msg = e && typeof e === 'object' && 'response' in e ? (e as { response?: { data?: { message?: string } } }).response?.data?.message : 'Failed';
      Toast.show({ type: 'error', text1: msg || 'Exam pin purchase failed' });
    } finally {
      setLoading(false);
    }
  };

  const submitBulkSms = async () => {
    const recipients = smsRecipients.split(/[\n,]/).map((r) => r.trim()).filter(Boolean);
    if (!smsMessage.trim() || recipients.length === 0) {
      Toast.show({ type: 'error', text1: 'Enter message and recipients' });
      return;
    }
    setLoading(true);
    try {
      await vtuApi.bulkSms({
        sender: smsSender.trim() || 'TopupBase',
        message: smsMessage.trim(),
        recipients,
      });
      Toast.show({ type: 'success', text1: 'SMS sent!' });
      router.push({
        pathname: '/receipt',
        params: { ref: `sms_${Date.now()}`, amount: '0', type: 'Bulk SMS', status: 'success', date: new Date().toISOString() },
      });
      setSection('menu');
      setSmsMessage('');
      setSmsRecipients('');
    } catch (e: unknown) {
      const msg = e && typeof e === 'object' && 'response' in e ? (e as { response?: { data?: { message?: string } } }).response?.data?.message : 'Failed';
      Toast.show({ type: 'error', text1: msg || 'Bulk SMS failed' });
    } finally {
      setLoading(false);
    }
  };

  if (section === 'menu') {
    return (
      <View style={styles.container}>
        <AppHeader title="Sell" subtitle="Quick sell interface" />
        <ScrollView style={styles.scroll} contentContainerStyle={styles.menuContent}>
          {SECTIONS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.menuCard}
              onPress={() => setSection(item.id)}
            >
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  }

  const renderForm = () => {
    if (section === 'airtime') {
      return (
        <>
          <Text style={styles.label}>Network</Text>
          <View style={styles.row}>
            {['MTN', 'Airtel', 'Glo', '9mobile'].map((n) => (
              <TouchableOpacity
                key={n}
                style={[styles.chip, airtimeNetwork === n && styles.chipActive]}
                onPress={() => setAirtimeNetwork(n)}
              >
                <Text style={[styles.chipText, airtimeNetwork === n && styles.chipTextActive]}>{n}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.label}>Phone number</Text>
          <TextInput
            style={styles.input}
            placeholder="08012345678"
            placeholderTextColor={theme.colors.textSecondary}
            value={airtimePhone}
            onChangeText={setAirtimePhone}
            keyboardType="phone-pad"
          />
          <Text style={styles.label}>Amount (₦)</Text>
          <TextInput
            style={styles.input}
            placeholder="100"
            placeholderTextColor={theme.colors.textSecondary}
            value={airtimeAmount}
            onChangeText={setAirtimeAmount}
            keyboardType="number-pad"
          />
          <TouchableOpacity style={styles.btn} onPress={submitAirtime} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Buy Airtime</Text>}
          </TouchableOpacity>
        </>
      );
    }
    if (section === 'data') {
      const dataPlansForNetwork = getDataPlansByNetwork(dataNetwork);
      const selectedPlan = dataPlanId ? dataPlansForNetwork.find((p) => String(p.id) === dataPlanId.trim()) : null;
      return (
        <>
          <Text style={styles.label}>Network</Text>
          <View style={styles.row}>
            {['MTN', 'Airtel', 'Glo', '9mobile'].map((n) => (
              <TouchableOpacity
                key={n}
                style={[styles.chip, dataNetwork === n && styles.chipActive]}
                onPress={() => {
                  setDataNetwork(n);
                  setDataPlanId('');
                  setDataPlanName('');
                  setDataAmount('');
                }}
              >
                <Text style={[styles.chipText, dataNetwork === n && styles.chipTextActive]}>{n}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.label}>Phone number</Text>
          <TextInput
            style={styles.input}
            placeholder="08012345678"
            placeholderTextColor={theme.colors.textSecondary}
            value={dataPhone}
            onChangeText={setDataPhone}
            keyboardType="phone-pad"
          />
          <Text style={styles.label}>Select plan</Text>
          {dataPlansForNetwork.map((item) => {
            const isSelected = selectedPlan?.id === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.planRow, isSelected && styles.planRowSelected]}
                onPress={() => {
                  setDataPlanId(String(item.id));
                  setDataPlanName(`${item.size} ${item.validity}`);
                  setDataAmount(String(item.amount));
                }}
                activeOpacity={0.7}
              >
                <View style={styles.planLeft}>
                  <Text style={styles.planTitle}>{item.type} — {item.size}</Text>
                  <Text style={styles.planValidity}>{item.validity}</Text>
                </View>
                <Text style={styles.planAmount}>₦{item.amount.toLocaleString()}</Text>
              </TouchableOpacity>
            );
          })}
          {selectedPlan && (
            <Text style={styles.planSelectedLabel}>
              Selected: {selectedPlan.size} — ₦{selectedPlan.amount.toLocaleString()}
            </Text>
          )}
          <TouchableOpacity style={styles.btn} onPress={submitData} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Buy Data</Text>}
          </TouchableOpacity>
        </>
      );
    }
    if (section === 'electricity') {
      return (
        <>
          <Text style={styles.label}>Disco</Text>
          <View style={styles.row}>
            {['EKEDC', 'IKEDC', 'KAEDC', 'KEDCO', 'PHED', 'IBEDC', 'EEDC', 'AEDC', 'JED', 'EKEDP'].slice(0, 4).map((d) => (
              <TouchableOpacity key={d} style={[styles.chip, elecDisco === d && styles.chipActive]} onPress={() => setElecDisco(d)}>
                <Text style={[styles.chipText, elecDisco === d && styles.chipTextActive]}>{d}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.label}>Meter number</Text>
          <TextInput
            style={styles.input}
            placeholder="Meter number"
            placeholderTextColor={theme.colors.textSecondary}
            value={elecMeter}
            onChangeText={setElecMeter}
            keyboardType="number-pad"
          />
          <Text style={styles.label}>Meter type</Text>
          <View style={styles.row}>
            {['prepaid', 'postpaid'].map((t) => (
              <TouchableOpacity key={t} style={[styles.chip, elecMeterType === t && styles.chipActive]} onPress={() => setElecMeterType(t)}>
                <Text style={[styles.chipText, elecMeterType === t && styles.chipTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.label}>Amount (₦)</Text>
          <TextInput
            style={styles.input}
            placeholder="1000"
            placeholderTextColor={theme.colors.textSecondary}
            value={elecAmount}
            onChangeText={setElecAmount}
            keyboardType="number-pad"
          />
          <TouchableOpacity style={styles.btn} onPress={submitElectricity} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Buy Electricity</Text>}
          </TouchableOpacity>
        </>
      );
    }
    if (section === 'cable') {
      return (
        <>
          <Text style={styles.label}>Provider</Text>
          <View style={styles.row}>
            {['DSTV', 'GOTV', 'Startimes'].map((p) => (
              <TouchableOpacity key={p} style={[styles.chip, cableProvider === p && styles.chipActive]} onPress={() => setCableProvider(p)}>
                <Text style={[styles.chipText, cableProvider === p && styles.chipTextActive]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.label}>Decoder / Smartcard number</Text>
          <TextInput
            style={styles.input}
            placeholder="1234567890"
            placeholderTextColor={theme.colors.textSecondary}
            value={cableSmartcard}
            onChangeText={setCableSmartcard}
            keyboardType="number-pad"
          />
          <Text style={styles.label}>Plan ID</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 1"
            placeholderTextColor={theme.colors.textSecondary}
            value={cablePackageId}
            onChangeText={setCablePackageId}
            keyboardType="number-pad"
          />
          <Text style={styles.label}>Plan name (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. DStv Padi"
            placeholderTextColor={theme.colors.textSecondary}
            value={cablePlanName}
            onChangeText={setCablePlanName}
          />
          <Text style={styles.label}>Amount (₦)</Text>
          <TextInput
            style={styles.input}
            placeholder="4400"
            placeholderTextColor={theme.colors.textSecondary}
            value={cableAmount}
            onChangeText={setCableAmount}
            keyboardType="number-pad"
          />
          <TouchableOpacity style={styles.btn} onPress={submitCable} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Subscribe</Text>}
          </TouchableOpacity>
        </>
      );
    }
    if (section === 'exam') {
      return (
        <>
          <Text style={styles.label}>Exam type</Text>
          <View style={styles.row}>
            {(['waec', 'neco'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.chip, examType === t && styles.chipActive]}
                onPress={() => setExamType(t)}
              >
                <Text style={[styles.chipText, examType === t && styles.chipTextActive]}>{t.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.label}>Quantity</Text>
          <TextInput
            style={styles.input}
            placeholder="1"
            placeholderTextColor={theme.colors.textSecondary}
            value={examQuantity}
            onChangeText={(t) => setExamQuantity(t.replace(/[^0-9]/g, ''))}
            keyboardType="number-pad"
          />
          <Text style={styles.label}>Amount (₦)</Text>
          <TextInput
            style={styles.input}
            placeholder={examType === 'waec' ? '3400' : 'Amount'}
            placeholderTextColor={theme.colors.textSecondary}
            value={examAmount}
            onChangeText={(t) => setExamAmount(t.replace(/[^0-9]/g, ''))}
            keyboardType="number-pad"
          />
          <TouchableOpacity style={styles.btn} onPress={submitExam} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Buy exam pin(s)</Text>}
          </TouchableOpacity>
        </>
      );
    }
    if (section === 'bulk-sms') {
      return (
        <>
          <Text style={styles.label}>Sender name (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="TopupBase"
            placeholderTextColor={theme.colors.textSecondary}
            value={smsSender}
            onChangeText={setSmsSender}
          />
          <Text style={styles.label}>Message</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Your message"
            placeholderTextColor={theme.colors.textSecondary}
            value={smsMessage}
            onChangeText={setSmsMessage}
            multiline
          />
          <Text style={styles.label}>Recipients (one per line or comma-separated)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="08012345678"
            placeholderTextColor={theme.colors.textSecondary}
            value={smsRecipients}
            onChangeText={setSmsRecipients}
            multiline
          />
          <TouchableOpacity style={styles.btn} onPress={submitBulkSms} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Send SMS</Text>}
          </TouchableOpacity>
        </>
      );
    }
    return null;
  };

  const sectionLabel = SECTIONS.find((s) => s.id === section)?.label ?? 'Sell';
  return (
    <View style={styles.container}>
      <AppHeader title={sectionLabel} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.formContent}>
        <Pressable onPress={() => setSection('menu')}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>
        {renderForm()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scroll: { flex: 1 },
  title: { fontFamily: theme.typography.fontFamilyBold, fontSize: 24, color: theme.colors.text },
  subtitle: { fontFamily: theme.typography.fontFamily, fontSize: 14, color: theme.colors.textSecondary, marginTop: 4 },
  menuContent: { padding: theme.spacing.lg, paddingBottom: theme.spacing.xl },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.sm,
  },
  menuLabel: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 16, color: theme.colors.text },
  menuArrow: { fontFamily: theme.typography.fontFamily, fontSize: 18, color: theme.colors.textSecondary },
  formContent: { padding: theme.spacing.lg, paddingTop: theme.spacing.md, paddingBottom: theme.spacing.xl },
  back: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 16, color: theme.colors.primary, marginBottom: theme.spacing.md },
  label: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 14, color: theme.colors.text, marginTop: 12, marginBottom: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: theme.radius.sm, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border },
  chipActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  chipText: { fontFamily: theme.typography.fontFamily, fontSize: 14, color: theme.colors.text },
  chipTextActive: { color: '#fff' },
  input: {
    fontFamily: theme.typography.fontFamily,
    fontSize: 16,
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 12,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  btn: { backgroundColor: theme.colors.primary, borderRadius: theme.radius.md, paddingVertical: theme.spacing.md, alignItems: 'center', marginTop: theme.spacing.lg },
  btnText: { fontFamily: theme.typography.fontFamilyBold, fontSize: 16, color: '#fff' },
  placeholder: { marginTop: theme.spacing.lg },
  placeholderText: { fontFamily: theme.typography.fontFamily, fontSize: 14, color: theme.colors.textSecondary },
  planRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  planRowSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: `${theme.colors.primary}12`,
  },
  planLeft: { flex: 1, minWidth: 0 },
  planTitle: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 14, color: theme.colors.text },
  planValidity: { fontFamily: theme.typography.fontFamily, fontSize: 12, color: theme.colors.textSecondary, marginTop: 2 },
  planAmount: { fontFamily: theme.typography.fontFamilyBold, fontSize: 14, color: theme.colors.primary, marginLeft: theme.spacing.sm },
  planSelectedLabel: { fontFamily: theme.typography.fontFamilySemiBold, fontSize: 13, color: theme.colors.primary, marginTop: theme.spacing.sm, marginBottom: theme.spacing.xs },
});
