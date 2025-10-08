import React, { FC } from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { useViewModal } from './shoppingCart.useViewModal';
import { styles } from './styles';

const ShoppingCartScreen: FC = () => {
  const { handleChargeTap, paymentState } = useViewModal();

  return (
    <View style={styles.container}>
      <View>
        <TouchableOpacity
          style={styles.tapToPayButton}
          onPress={handleChargeTap}
        >
          <Text style={styles.buttonText}>Tap To Pay</Text>
        </TouchableOpacity>
        <Text>Payment Status:{paymentState.message}</Text>
      </View>
    </View>
  );
};

export default ShoppingCartScreen;
