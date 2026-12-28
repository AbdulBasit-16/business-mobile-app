import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Text, Button, TextInput, Card, SegmentedButtons, FAB, Modal, Portal } from 'react-native-paper';
import { collection, addDoc, onSnapshot, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { db, auth } from '../config/firebase';

export default function FinanceScreen() {
    const [transactions, setTransactions] = useState([]);
    const [visible, setVisible] = useState(false);
    const [type, setType] = useState('revenue');
    const [desc, setDesc] = useState('');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);

    const userId = auth.currentUser?.uid;

    useEffect(() => {
        if (!userId) return;

        const q = query(
            collection(db, 'users', userId, 'transactions'),
            orderBy('createdAt', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const list = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setTransactions(list);
        });

        return unsubscribe;
    }, [userId]);

    const handleAdd = async () => {
        if (!desc || !amount) return;
        setLoading(true);
        try {
            await addDoc(collection(db, 'users', userId, 'transactions'), {
                type,
                description: desc,
                amount: parseFloat(amount),
                createdAt: new Date().toISOString(),
            });
            setDesc('');
            setAmount('');
            setVisible(false);
        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    const totalRevenue = transactions.filter(t => t.type === 'revenue').reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const netProfit = totalRevenue - totalExpense;

    return (
        <View style={styles.container}>
            {/* Overview */}
            <View style={styles.header}>
                <View style={styles.statBox}>
                    <Text variant="labelMedium" style={{ color: '#94a3b8' }}>Net Profit</Text>
                    <Text variant="headlineMedium" style={{
                        fontWeight: 'bold',
                        color: netProfit >= 0 ? '#10b981' : '#ef4444'
                    }}>
                        {netProfit >= 0 ? '+' : ''}${Math.abs(netProfit).toLocaleString()}
                    </Text>
                </View>
                <View style={styles.statBox}>
                    <Text variant="labelMedium" style={{ color: '#94a3b8' }}>Margin</Text>
                    <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: 'white' }}>
                        {totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : '0'}%
                    </Text>
                </View>
            </View>

            {/* List */}
            <FlatList
                data={transactions}
                keyExtractor={item => item.id}
                contentContainerStyle={{ paddingBottom: 80 }}
                renderItem={({ item }) => (
                    <Card style={styles.card}>
                        <Card.Title
                            title={item.description}
                            titleStyle={{ color: 'white', fontWeight: 'bold' }}
                            subtitle={new Date(item.createdAt).toLocaleDateString()}
                            subtitleStyle={{ color: '#64748b' }}
                            right={(props) => (
                                <Text {...props} variant="titleMedium" style={{
                                    color: item.type === 'revenue' ? '#10b981' : '#ef4444',
                                    marginRight: 16,
                                    fontWeight: 'bold'
                                }}>
                                    {item.type === 'revenue' ? '+' : '-'}${item.amount.toLocaleString()}
                                </Text>
                            )}
                        />
                    </Card>
                )}
            />

            {/* Add Modal */}
            <Portal>
                <Modal visible={visible} onDismiss={() => setVisible(false)} contentContainerStyle={styles.modal}>
                    <Text variant="headlineSmall" style={{ marginBottom: 16, color: 'white' }}>Add Transaction</Text>

                    <SegmentedButtons
                        value={type}
                        onValueChange={setType}
                        buttons={[
                            { value: 'revenue', label: 'Income', checkedColor: '#10b981' },
                            { value: 'expense', label: 'Expense', checkedColor: '#ef4444' },
                        ]}
                        style={{ marginBottom: 16 }}
                    />

                    <TextInput
                        label="Description"
                        value={desc}
                        onChangeText={setDesc}
                        style={styles.input}
                    />
                    <TextInput
                        label="Amount ($)"
                        value={amount}
                        onChangeText={setAmount}
                        keyboardType="numeric"
                        style={styles.input}
                    />
                    <Button mode="contained" onPress={handleAdd} loading={loading} style={{ marginTop: 8 }}>
                        Save Record
                    </Button>
                </Modal>
            </Portal>

            <FAB
                icon="plus"
                style={styles.fab}
                onPress={() => setVisible(true)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
        padding: 16,
    },
    header: {
        flexDirection: 'row',
        marginBottom: 24,
        gap: 12,
    },
    statBox: {
        flex: 1,
        backgroundColor: '#1e293b',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    card: {
        marginBottom: 12,
        backgroundColor: '#1e293b',
    },
    fab: {
        position: 'absolute',
        margin: 16,
        right: 0,
        bottom: 0,
        backgroundColor: '#3b82f6',
    },
    modal: {
        backgroundColor: '#1e293b',
        padding: 20,
        margin: 20,
        borderRadius: 8,
    },
    input: {
        marginBottom: 12,
        backgroundColor: '#0f172a',
    }
});
