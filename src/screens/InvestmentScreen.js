import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, FlatList } from 'react-native';
import { Text, Button, TextInput, Card, IconButton, FAB, Modal, Portal } from 'react-native-paper';
import { collection, addDoc, onSnapshot, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { db, auth } from '../config/firebase';

export default function InvestmentScreen() {
    const [investments, setInvestments] = useState([]);
    const [visible, setVisible] = useState(false); // Modal visibility
    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);

    const userId = auth.currentUser?.uid;

    useEffect(() => {
        if (!userId) return;

        const q = query(
            collection(db, 'users', userId, 'investments'),
            orderBy('createdAt', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const list = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setInvestments(list);
        });

        return unsubscribe;
    }, [userId]);

    const handleAdd = async () => {
        if (!name || !amount) return;
        setLoading(true);
        try {
            await addDoc(collection(db, 'users', userId, 'investments'), {
                name,
                amount: parseFloat(amount),
                createdAt: new Date().toISOString(),
            });
            setName('');
            setAmount('');
            setVisible(false);
        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteDoc(doc(db, 'users', userId, 'investments', id));
        } catch (error) {
            Alert.alert('Error', 'Could not delete investment');
        }
    };

    const totalValue = investments.reduce((sum, item) => sum + (item.amount || 0), 0);

    return (
        <View style={styles.container}>
            {/* Header Summary */}
            <View style={styles.header}>
                <Text variant="titleMedium" style={{ color: '#94a3b8' }}>Total Portfolio</Text>
                <Text variant="displaySmall" style={{ fontWeight: 'bold', color: 'white' }}>
                    ${totalValue.toLocaleString()}
                </Text>
                <Text variant="labelMedium" style={{ color: '#3b82f6' }}>{investments.length} Active Positions</Text>
            </View>

            {/* List */}
            <FlatList
                data={investments}
                keyExtractor={item => item.id}
                contentContainerStyle={{ paddingBottom: 80 }}
                renderItem={({ item }) => (
                    <Card style={styles.card}>
                        <Card.Title
                            title={item.name}
                            titleStyle={{ color: 'white', fontWeight: 'bold' }}
                            subtitle={new Date(item.createdAt).toLocaleDateString()}
                            subtitleStyle={{ color: '#64748b' }}
                            right={(props) => (
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Text variant="titleMedium" style={{ color: 'white', marginRight: 8, fontWeight: 'bold' }}>
                                        ${item.amount.toLocaleString()}
                                    </Text>
                                    <IconButton {...props} icon="delete" iconColor="#ef4444" onPress={() => handleDelete(item.id)} />
                                </View>
                            )}
                        />
                    </Card>
                )}
            />

            {/* Add Modal */}
            <Portal>
                <Modal visible={visible} onDismiss={() => setVisible(false)} contentContainerStyle={styles.modal}>
                    <Text variant="headlineSmall" style={{ marginBottom: 16, color: 'white' }}>New Investment</Text>
                    <TextInput
                        label="Name"
                        value={name}
                        onChangeText={setName}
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
                        Save Investment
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
        marginBottom: 24,
        marginTop: 8,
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
