import { useState } from "react";
import { DialogFrame } from "./dialog-frame";
import {
  MAX_BACKUP_BYTES,
  parseBackup,
  STORAGE,
  allowStorageAfterRestore,
  type Family,
} from "../lib/learning";

export function BackupRestore({
  family,
  update,
}: {
  family: Family;
  update: (fn: (v: Family) => Family) => void;
}) {
  const [pending, setPending] = useState<Family | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function choose(file?: File) {
    setError("");
    setMessage("");
    setPending(null);
    if (!file) return;
    setBusy(true);
    try {
      if (file.size > MAX_BACKUP_BYTES)
        throw new Error("Backup is too large. The limit is 5 MB. No data has been changed.");
      setPending(parseBackup(await file.text()));
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not read this backup. No data has been changed.",
      );
    } finally {
      setBusy(false);
    }
  }
  function restore() {
    if (!pending) return;
    const restored = {
      ...pending,
      schemaVersion: 2,
      pin: family.pin,
      profiles: pending.profiles.map((p) => ({
        ...p,
        ...(p.aiAllowed === undefined ? {} : { aiAllowed: false }),
        ...(p.researchAllowed === undefined ? {} : { researchAllowed: false }),
      })),
    };
    try {
      // Commit first; a full browser must not replace the in-memory family and claim success.
      localStorage.setItem(STORAGE, JSON.stringify(restored));
      allowStorageAfterRestore();
      update(() => restored);
      setPending(null);
      setMessage(
        "Backup restored in this browser. Your current parent PIN was kept. Online AI consent is off for all restored learners.",
      );
    } catch {
      setPending(null);
      setError(
        "This browser could not save the backup. Your current family has not been replaced. Export it and free browser storage before trying again.",
      );
    }
  }
  return (
    <div className="backup-restore">
      <label>
        Restore private backup
        <input
          aria-label="Restore private backup"
          type="file"
          accept=".json,application/json"
          disabled={busy}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            void choose(file);
          }}
        />
      </label>
      <p className="small">
        JSON only, up to 5 MB. Files stay in this browser. Export your current family first: restore
        replaces profiles, progress, journals, projects and creations, not your current PIN. Backups
        include private journal entries. Research access and AI permissions are reset off.
      </p>
      {busy && <output>Checking backup…</output>}
      {message && <output className="feedback good">{message}</output>}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {pending && (
        <DialogFrame label="restore-title" onClose={() => setPending(null)}>
          <h2 id="restore-title">Replace this browser’s family?</h2>
          <p>The backup has been validated. This cannot be undone without another backup.</p>
          <p>
            <strong>Current:</strong> {family.profiles.length} learners, {family.records.length}{" "}
            attempts, {family.drafts.length} saved creations, {family.unfinished?.length ?? 0}{" "}
            unfinished drafts, {family.savedArt?.length ?? 0} saved pictures,{" "}
            {family.workspaces?.length ?? 0} journal, project, essay and investigation entries.
          </p>
          <p>
            <strong>Backup:</strong> {pending.profiles.length} learners, {pending.records.length}{" "}
            attempts, {pending.drafts.length} saved creations, {pending.unfinished?.length ?? 0}{" "}
            unfinished drafts, {pending.savedArt?.length ?? 0} saved pictures,{" "}
            {pending.workspaces?.length ?? 0} journal, project, essay and investigation entries.
          </p>
          <p>Your current parent PIN stays unchanged. The backup’s PIN will not be used.</p>
          <p>
            Online AI consent is reset to off for every restored learner. Re-enable it deliberately
            in the Parent Area if wanted. Unfinished art canvases are not included in family
            backups.
          </p>
          <div className="controls">
            <button className="secondary" onClick={() => setPending(null)}>
              Cancel restore
            </button>
            <button className="primary" onClick={restore}>
              Replace family with backup
            </button>
          </div>
        </DialogFrame>
      )}
    </div>
  );
}
