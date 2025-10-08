import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 32,
    },
    titleText: {
        textAlign: "center",
        paddingVertical: 20,
        fontSize: 24,
        fontWeight: "bold",
        color: "green",
    },
    subtitleText: {
        textAlign: "center",
        marginBottom: 20,
        lineHeight: 20,
        fontSize: 16,
        color: "#555",
    }
});