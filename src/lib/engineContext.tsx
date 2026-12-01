import React, { createContext, useContext, useState } from 'react';
import { buildSampleSeed, ChatTurn, CritiqueSnapshot } from './dialectics';

interface EngineSessionContextValue {
  turns: ChatTurn[];
  setTurns: React.Dispatch<React.SetStateAction<ChatTurn[]>>;
  snapshot: CritiqueSnapshot;
  setSnapshot: React.Dispatch<React.SetStateAction<CritiqueSnapshot>>;
}

const seed = buildSampleSeed();

const EngineSessionContext = createContext<EngineSessionContextValue>({
  turns: seed.turns,
  setTurns: () => {},
  snapshot: seed.snapshot,
  setSnapshot: () => {},
});

export const EngineSessionProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [turns, setTurns] = useState<ChatTurn[]>(seed.turns);
  const [snapshot, setSnapshot] = useState<CritiqueSnapshot>(seed.snapshot);

  return (
    <EngineSessionContext.Provider value={{ turns, setTurns, snapshot, setSnapshot }}>
      {children}
    </EngineSessionContext.Provider>
  );
};

export function useEngineSession() {
  return useContext(EngineSessionContext);
}
