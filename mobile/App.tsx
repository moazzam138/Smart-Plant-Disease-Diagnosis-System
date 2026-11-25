import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { CropProvider } from "./src/context/CropContext";
import RootNavigator from "./src/navigation/RootNavigator";

export default function App() {
  return (
    <SafeAreaProvider>
      <CropProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </CropProvider>
    </SafeAreaProvider>
  );
}
