import { useEffect, useState, useCallback } from 'react';
import { Alert, Platform } from 'react-native';
import { posTransaction } from '../../services/purchaseService';
import { useStripeTerminal } from '@stripe/stripe-terminal-react-native';
import { useDispatch, useSelector } from 'react-redux';
import { check, PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import { STACK_NAVIGATOR } from '../../constants/route';
import { setStripeToken } from '../../redux/stripeSlice';
import { RootState } from '../../redux/store';
import navigationRef from '../../hooks/navigationRef';
import { setStripeConnectionToken } from '../../../App';

type PaymentStatus = 'processing' | 'succeeded' | 'failed' | 'canceled' | null;

type PaymentState = {
    status: PaymentStatus;
    message: string;
};

type Reader = {
    deviceType?: string;
    label?: string;
    locationId?: string;
    location?: { id?: string };
};

export const useViewModal = () => {
    const [paymentLoading, setPaymentLoading] = useState(false);
    const fetchTokenProvider = useSelector(
        (state: RootState) => state?.stripeInfo?.connectionToken,
    );
    const [paymentState, setPaymentState] = useState<PaymentState>({
        status: null,
        message: '',
    });
    const [pendingClientSecret, setPendingClientSecret] = useState<string | null>(
        null,
    );
    const [pendingTransactionData, setPendingTransactionData] = useState<{
        id: string;
        total_amount: string;
    } | null>(null);

    const terminal = useStripeTerminal();
    const dispatch = useDispatch();
    const {
        initialize,
        discoverReaders,
        connectReader,
        disconnectReader,
        connectedReader,
        discoveredReaders,
        retrievePaymentIntent,
        confirmPaymentIntent,
    } = terminal;

    console.log('discoveredReaders', discoveredReaders);

    const requestLocationPermission = async (): Promise<boolean> => {
        try {
            const permission =
                Platform.OS === 'ios'
                    ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
                    : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

            let result = await check(permission);

            if (result === RESULTS.DENIED || result === RESULTS.LIMITED) {
                result = await request(permission);
            }

            return result === RESULTS.GRANTED;
        } catch (err) {
            console.warn('Location permission error:', err);
            return false;
        }
    };

    // Methods with looser types from SDK across versions
    const collectPaymentMethod = (terminal as any).collectPaymentMethod as (
        params: any,
    ) => Promise<{ paymentIntent?: any; error?: { message: string } }>;

    // Handle payment flow - memoized to use latest discoveredReaders
    const handlePayment = useCallback(
        async (
            clientSecret: string,
            id: string,
            total_amount: string,
        ): Promise<void> => {
            console.log('handle paymenttttt');
            try {
                setPaymentLoading(true);
                setPaymentState({
                    status: 'processing',
                    message: 'Connecting to payment terminal...',
                });

                // Use the latest discoveredReaders from state
                if (
                    !Array.isArray(discoveredReaders) ||
                    discoveredReaders.length === 0
                ) {
                    throw new Error('No readers available. Please try again.');
                }

                const preferredReader =
                    (discoveredReaders as Reader[]).find(
                        r => r.deviceType === 'wisePosE',
                    ) || (discoveredReaders as Reader[])[0];

                const { error: connErr } = await connectReader(
                    {
                        reader: preferredReader as any,
                        locationId:
                            preferredReader?.locationId || preferredReader?.location?.id,
                    },
                    'internet',
                );
                if (connErr)
                    throw new Error(`Reader connection failed: ${connErr.message}`);
                console.log(
                    'SUCCESS: Connected to reader:',
                    preferredReader?.label || preferredReader?.deviceType,
                );

                setPaymentState({
                    status: 'processing',
                    message: 'Retrieving payment information...',
                });

                console.log(
                    'SUCCESS: Starting payment. Retrieving payment intent with clientSecret.',
                );

                const { paymentIntent, error: getErr } = await retrievePaymentIntent(
                    clientSecret,
                );
                if (getErr || !paymentIntent) {
                    console.error('ERROR: Retrieve payment intent failed:', getErr);
                    throw new Error(
                        getErr?.message || 'Failed to retrieve payment intent',
                    );
                }

                console.log(
                    'SUCCESS: Payment Intent retrieved with status:',
                    (paymentIntent as any).status,
                );

                if ((paymentIntent as any).status === 'canceled') {
                    throw new Error('Payment intent was canceled');
                }

                setPaymentState({
                    status: 'processing',
                    message: 'Please present card to the terminal...',
                });
                const { paymentIntent: collectedPI, error: collectErr } =
                    await collectPaymentMethod({ paymentIntent });
                if (collectErr) {
                    console.error('ERROR: Collect payment method failed:', collectErr);
                    throw new Error(`Card collection failed: ${collectErr.message}`);
                }
                console.log('SUCCESS: Card presented and payment method collected.');

                setPaymentState({
                    status: 'processing',
                    message: 'Processing payment...',
                });
                const { paymentIntent: processed, error: confirmErr } =
                    await confirmPaymentIntent({
                        paymentIntent: collectedPI || paymentIntent,
                    } as any);
                if (confirmErr) {
                    console.error('ERROR: Confirm payment intent failed:', confirmErr);
                    throw new Error(`Payment processing failed: ${confirmErr.message}`);
                }

                console.log(
                    'SUCCESS: Payment processed with status:',
                    (processed as any)?.status,
                );

                const status = (processed as any)?.status as string | undefined;
                if (status === 'succeeded') {
                    setPaymentLoading(false);
                    setPaymentState({
                        status: 'succeeded',
                        message: 'Payment successful! You can now send a receipt below.',
                    });
                    console.log('SUCCESS: Payment completed successfully.');
                    navigationRef.navigate(STACK_NAVIGATOR.PAYMENT_COMPLETED_SCREEN);
                } else if (status === 'requires_confirmation') {
                    throw new Error('Payment requires additional confirmation');
                } else {
                    throw new Error(`Payment failed with status: ${status || 'unknown'}`);
                }
            } catch (error: unknown) {
                const message =
                    error instanceof Error ? error.message : 'Payment failed';
                setPaymentState({ status: 'failed', message });
                console.error('ERROR: Payment flow failed:', error);
                setPendingClientSecret(null);
                setPaymentLoading(false);
            }
        },
        [
            discoveredReaders,
            connectReader,
            retrievePaymentIntent,
            collectPaymentMethod,
            confirmPaymentIntent,
        ],
    );

    // Listen for reader discovery updates and trigger payment when readers are found
    useEffect(() => {
        if (
            pendingClientSecret &&
            pendingTransactionData &&
            discoveredReaders.length > 0
        ) {
            console.log(
                `Readers discovered (${discoveredReaders.length}), proceeding with payment...`,
            );
            handlePayment(
                pendingClientSecret,
                pendingTransactionData.id,
                pendingTransactionData.total_amount,
            );
            // Clear pending data after triggering
            setPendingClientSecret(null);
            setPendingTransactionData(null);
        }
    }, [
        discoveredReaders,
        pendingClientSecret,
        pendingTransactionData,
        handlePayment,
    ]);

    // Start charge flow
    const handleChargeTap = async (): Promise<void> => {
        try {
            setPaymentLoading(true);
            const granted = await requestLocationPermission();
            if (!granted) {
                Alert.alert(
                    'Permission Required',
                    'Location permission is needed to connect with the payment terminal.',
                );
                setPaymentLoading(false);
                return;
            }

            const items = [{ "price": 1000, "productId": "1ee734d9-8f1a-11f0-87f6-c4caa7e79222", "quantity": 2 }]

            const total = 2000;

            console.log('**********', items, total);

            const res = await posTransaction(items, total);
            console.log('res', res);
            const {
                stripe_connection_token,
                stripe_client_secret,
                id,
                total_amount,
            } = res;

            console.log('Response of Post transaction', res);
            console.log('client secccccret', stripe_client_secret);

            // Provide token to app-level provider via Redux
            dispatch(setStripeToken(stripe_connection_token));
            setStripeConnectionToken(stripe_connection_token);

            const { error: initErr } = await initialize();
            if (initErr)
                throw new Error(`Terminal initialization failed: ${initErr.message}`);

            await new Promise<void>(resolve => {
                setTimeout(() => resolve(), 1000);
            });
            console.log('connectedReader=============>', connectedReader);

            if (connectedReader) {
                await disconnectReader();
                await new Promise<void>(resolve => setTimeout(resolve, 200));
            }

            // Discover readers
            const { error: discErr } = await discoverReaders({
                discoveryMethod: 'tapToPay',
                simulated: true,
            });

            if (discErr) {
                console.log('ERROR: Discover readers failed:', discErr?.message);
                setPaymentLoading(false);
                throw new Error(`Reader discovery failed: ${discErr.message}`);
            }

            console.log(
                'SUCCESS: Discover readers initiated. Readers (may populate shortly):',
                discoveredReaders.length,
            );

            // Store the transaction data and client secret
            // The useEffect will trigger handlePayment when readers are discovered
            setPendingClientSecret(stripe_client_secret);
            setPendingTransactionData({ id, total_amount });
            setPaymentLoading(false);
        } catch (e: unknown) {
            const message =
                e instanceof Error ? e.message : 'Failed to start transaction';
            setPaymentState({ status: 'failed', message });
            Alert.alert('Payment error', message);
            console.error('Start charge error:', e);
            setPaymentLoading(false);
        }
    };

    return {
        handleChargeTap,
        fetchTokenProvider,
        paymentLoading,
    };
};