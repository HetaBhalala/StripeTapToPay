import {
    createNavigationContainerRef,
} from "@react-navigation/native";

const navigationRef = createNavigationContainerRef<Record<string, any>>();

export function navigate(name: string, params?: Record<string, any>) {
    if (navigationRef.isReady()) {
        navigationRef.navigate(name, params);
    }
}

export default navigationRef;