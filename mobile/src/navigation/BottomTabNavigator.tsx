import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Tomato screens
import HomeScreen from "../screens/HomeScreen";
import ScanScreen from "../screens/ScanScreen";
import HistoryScreen from "../screens/HistoryScreen";
import InsightsScreen from "../screens/InsightsScreen";
import ProfileScreen from "../screens/ProfileScreen";

// Cucumber screens from cucumber-frontend module
import {
  CucumberHomeScreen,
  CucumberScanScreen,
  CucumberHistoryScreen,
  CucumberInsightsScreen,
  CucumberProfileScreen,
  CucumberTabBar,
} from "../cucumber";

// Crop Context & Selector
import { useCrop } from "../context/CropContext";
import CropSelector from "../components/CropSelector";

const Tab = createBottomTabNavigator();

export default function BottomTabNavigator() {
  const insets = useSafeAreaInsets();
  const { isTomato } = useCrop();

  return (
    <Tab.Navigator
      // Cucumber-only tab bar; Tomato keeps the default bar (undefined).
      tabBar={isTomato ? undefined : (props) => <CucumberTabBar {...props} />}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#19C784",
        tabBarInactiveTintColor: "#6F7C77",
        tabBarStyle: {
          backgroundColor: "#101918",
          borderTopColor: "#1B2A26",
          height: 65 + insets.bottom,
          paddingBottom: insets.bottom + 8,
          paddingTop: 6,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = "home-outline";

          if (route.name === "Home") {
            iconName = "home-outline";
          } else if (route.name === "Scan") {
            iconName = "scan-outline";
          } else if (route.name === "History") {
            iconName = "time-outline";
          } else if (route.name === "Insights") {
            iconName = "analytics-outline";
          } else if (route.name === "Profile") {
            iconName = "person-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home">
        {() =>
          isTomato ? (
            <HomeScreen />
          ) : (
            <CucumberHomeScreen cropSelectorComponent={<CropSelector />} />
          )
        }
      </Tab.Screen>

      <Tab.Screen name="History">
        {() => (isTomato ? <HistoryScreen /> : <CucumberHistoryScreen />)}
      </Tab.Screen>

      <Tab.Screen name="Scan">
        {() => (isTomato ? <ScanScreen /> : <CucumberScanScreen />)}
      </Tab.Screen>

      <Tab.Screen name="Insights">
        {() => (isTomato ? <InsightsScreen /> : <CucumberInsightsScreen />)}
      </Tab.Screen>

      <Tab.Screen name="Profile">
        {() => (isTomato ? <ProfileScreen /> : <CucumberProfileScreen />)}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
