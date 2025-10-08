import React, { FC } from 'react';
import {
    View,
    Text,
} from 'react-native';
import { styles } from './styles';

const PaymentCompletedScreen: FC = () => {

    return (
        <View style={styles.container}>
            <Text style={styles.titleText}>Payment Completed</Text>
            <Text style={styles.subtitleText}>Thank you for your purchase!</Text>
        </View>
    );
};

export default PaymentCompletedScreen;