// App.js
import React from "react";
import { PaperProvider } from "react-native-paper";
import { CarProvider } from "./CarContext";
import { MainContainer } from "./MainContainer"; // ← Changé ici !

export default function App() {
  return (
    <PaperProvider>
      <CarProvider>
        <MainContainer />
      </CarProvider>
    </PaperProvider>
  );
}