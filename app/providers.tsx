"use client";

import { AptosWalletAdapterProvider } from "@aptos-labs/wallet-adapter-react";
import { Network } from "@aptos-labs/ts-sdk";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AptosWalletAdapterProvider
      autoConnect={false}
      dappConfig={{ network: Network.MAINNET }}
      disableTelemetry
      onError={(error) => console.error("Aptos wallet error", error)}
    >
      {children}
    </AptosWalletAdapterProvider>
  );
}
