import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import CarScreen from "./SmartFleetManager/components/CarScreen";
import MapScreen from "./SmartFleetManager/components/MapScreen";
import DashboardScreen from "./SmartFleetManager/components/DashboardScreen";
import CameraScreen from "./SmartFleetManager/components/CameraScreen";
import ProfileScreen from "./SmartFleetManager/components/ProfileScreen";

const Tab = createBottomTabNavigator();

export const MainContainer = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator initialRouteName="Car">
        <Tab.Screen name="Car" component={CarScreen} />
        <Tab.Screen name="Map" component={MapScreen} />
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Camera" component={CameraScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
};