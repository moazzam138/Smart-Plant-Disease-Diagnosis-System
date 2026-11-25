import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import BottomTabNavigator from "./BottomTabNavigator";

import PreviewScreen from "../screens/PreviewScreen";
import AnalysisScreen from "../screens/AnalysisScreen";
import ResultScreen from "../screens/ResultScreen";
import TreatmentScreen from "../screens/TreatmentScreen";

// Cucumber screens from cucumber-frontend
import {
  CucumberPreviewScreen,
  CucumberAnalysisScreen,
  CucumberResultScreen,
  CucumberTreatmentScreen,
} from "../cucumber";

import type { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Main application tabs */}
      <Stack.Screen name="MainTabs" component={BottomTabNavigator} />

      {/* Shared / Tomato Scan Flow */}
      <Stack.Screen name="Preview" component={PreviewScreen} />
      <Stack.Screen name="Analysis" component={AnalysisScreen} />
      <Stack.Screen name="Result" component={ResultScreen} />
      <Stack.Screen name="Treatment" component={TreatmentScreen} />

      {/* Dedicated Cucumber Scan Flow */}
      <Stack.Screen name="CucumberPreview" component={CucumberPreviewScreen} />
      <Stack.Screen name="CucumberAnalysis" component={CucumberAnalysisScreen} />
      <Stack.Screen name="CucumberResult" component={CucumberResultScreen} />
      <Stack.Screen name="CucumberTreatment" component={CucumberTreatmentScreen} />
    </Stack.Navigator>
  );
}
