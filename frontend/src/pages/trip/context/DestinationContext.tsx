
import { createContext, useContext } from "react";
import type { Destination } from "../components/TripInformationForm";

interface DestinationContextType {
  destinations: Destination[];
  loadingDestinations: boolean;
  destinationError: string | null;
}

export const DestinationContext =
  createContext<DestinationContextType | null>(null);

export function useDestinations() {
  const context = useContext(DestinationContext);

  if (!context) {
    throw new Error(
      "useDestinations must be used inside DestinationContext.Provider"
    );
  }

  return context;
}
