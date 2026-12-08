import { createContext, useContext, useEffect, useState } from "react";
import { toErrorMessage } from "../../../shared/utils/errors";
import * as StudyDb from "./studyRepository";
import { StudySession } from "./types";

export type NewSession = Omit<StudySession, "id">;

type StudyStore = {
  sessions: StudySession[];
  error: string | null;
  clearError: () => void;
  addSession: (data: NewSession) => Promise<boolean>;
  updateSession: (id: string, data: NewSession) => Promise<boolean>;
  deleteSession: (id: string) => Promise<boolean>;
};

const StudyContext = createContext<StudyStore | null>(null);

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    StudyDb.getSessions()
      .then(setSessions)
      .catch((err) => setError(`Could not load your study sessions. ${toErrorMessage(err)}`));
  }, []);

  async function attempt(action: () => Promise<void>, whatFailed: string): Promise<boolean> {
    try {
      await action();
      setError(null);
      return true;
    } catch (err) {
      setError(`${whatFailed} ${toErrorMessage(err)}`);
      return false;
    }
  }

  async function addSession(data: NewSession): Promise<boolean> {
    const session: StudySession = { ...data, id: Date.now().toString() };
    const saved = await attempt(() => StudyDb.addSession(session), "Could not save the session.");
    if (saved) setSessions((current) => [...current, session]);
    return saved;
  }

  async function updateSession(id: string, data: NewSession): Promise<boolean> {
    const session: StudySession = { ...data, id };
    const saved = await attempt(() => StudyDb.updateSession(session), "Could not update the session.");
    if (saved) setSessions((current) => current.map((s) => (s.id === id ? session : s)));
    return saved;
  }

  async function deleteSession(id: string): Promise<boolean> {
    const saved = await attempt(() => StudyDb.deleteSession(id), "Could not delete the session.");
    if (saved) setSessions((current) => current.filter((s) => s.id !== id));
    return saved;
  }

  return (
    <StudyContext.Provider
      value={{
        sessions,
        error,
        clearError: () => setError(null),
        addSession,
        updateSession,
        deleteSession,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudyStore() {
  const store = useContext(StudyContext);
  if (!store) {
    throw new Error("useStudyStore must be used inside <StudyProvider>");
  }
  return store;
}
