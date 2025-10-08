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
                    onPress={() => {
                        handleChargeTap();
                    }}
                >
                    <Text>Tap To Pay</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default ShoppingCartScreen;