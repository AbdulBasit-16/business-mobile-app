import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Card, Avatar } from 'react-native-paper';
import { signOut } from 'firebase/auth';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

export default function DashboardScreen({ navigation }) {
    const [totalValue, setTotalValue] = useState(0);
    const [netProfit, setNetProfit] = useState(0);
    const userId = auth.currentUser?.uid;

    useEffect(() => {
        if (!userId) return;

        // Listen to Investments
        const unsubInvestments = onSnapshot(collection(db, 'users', userId, 'investments'), (snap) => {
            const total = snap.docs.reduce((sum, doc) => sum + (doc.data().amount || 0), 0);
            setTotalValue(prev => total); // We'll combine this with profit for total equity if needed
        });

        // Listen to Transactions
        const unsubTransactions = onSnapshot(collection(db, 'users', userId, 'transactions'), (snap) => {
            let revenue = 0;
            let expense = 0;
            snap.docs.forEach(doc => {
                const data = doc.data();
                if (data.type === 'revenue') revenue += data.amount;
                else expense += data.amount;
            });
            setNetProfit(revenue - expense);
        });

        return () => {
            unsubInvestments();
            unsubTransactions();
        };
    }, [userId]);

    const handleLogout = () => {
        signOut(auth);
    };

    const businessValue = totalValue + netProfit;

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <View>
                    <Text variant="headlineSmall" style={{ color: 'white', fontWeight: 'bold' }}>Command Center</Text>
                    <Text variant="bodySmall" style={{ color: '#94a3b8' }}>Overview</Text>
                </View>
                <Avatar.Text size={40} label="ME" style={{ backgroundColor: '#3b82f6' }} />
            </View>

            <View style={styles.grid}>
                <Card style={[styles.card, { borderLeftColor: '#3b82f6', borderLeftWidth: 4 }]}>
                    <Card.Content>
                        <Text variant="labelMedium" style={{ color: '#94a3b8' }}>Total Asset Value</Text>
                        <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: 'white' }}>
                            ${businessValue.toLocaleString()}
                        </Text>
                    </Card.Content>
                </Card>

                <Card style={[styles.card, { borderLeftColor: '#10b981', borderLeftWidth: 4 }]}>
                    <Card.Content>
                        <Text variant="labelMedium" style={{ color: '#94a3b8' }}>Net Profit</Text>
                        <Text variant="headlineMedium" style={{
                            fontWeight: 'bold',
                            color: netProfit >= 0 ? '#10b981' : '#ef4444'
                        }}>
                            {netProfit >= 0 ? '+' : ''}${Math.abs(netProfit).toLocaleString()}
                        </Text>
                    </Card.Content>
                </Card>
            </View>

            <Text variant="titleMedium" style={{ color: 'white', marginTop: 24, marginBottom: 8 }}>Quick Actions</Text>

            <Button
                mode="outlined"
                onPress={() => navigation.navigate('Investment')}
                style={styles.actionButton}
                textColor="white"
                icon="chart-line"
            >
                Manage Investments
            </Button>

            <Button
                mode="outlined"
                onPress={() => navigation.navigate('Finance')}
                style={styles.actionButton}
                textColor="white"
                icon="cash"
            >
                Track Revenue & Expenses
            </Button>

            <Button
                mode="contained"
                onPress={handleLogout}
                style={{ marginTop: 40, backgroundColor: '#ef4444' }}
            >
                Sign Out
            </Button>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    content: {
        padding: 20,
        paddingTop: 60,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 32,
    },
    grid: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 24,
    },
    card: {
        flex: 1,
        backgroundColor: '#1e293b',
    },
    actionButton: {
        marginBottom: 12,
        borderColor: '#334155',
    }
});
