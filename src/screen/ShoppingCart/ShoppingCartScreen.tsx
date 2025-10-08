import React, { FC } from 'react';
import {
    TouchableOpacity,
    View,
    Text
} from 'react-native';
import { useViewModal } from './shoppingCart.useViewModal';
import { styles } from './styles';
const ShoppingCartScreen: FC = () => {
    const { handleChargeTap } =
        useViewModal();

    return (
        <View style={styles.container}>
            <View style={styles.chargeButton}>
                <TouchableOpacity
                    style={styles.tapToPayButton}
                    onPress={handleChargeTap}
                >
                    <Text style={styles.buttonText}>Tap To Pay</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default ShoppingCartScreen;