import React, { useState } from 'react';
import { COMMIT_MILESTONES, MONTHLY_COMMITS } from '@/data/historicalArchive';
import { RichText } from './RichText';
import styles from './CommitTimelineExplorer.module.css';

export function CommitTimelineExplorer() {
  const [activeSha, setActiveSha] = useState<string>(COMMIT_MILESTONES[0].sha);
  const [branchFilter, setBranchFilter] = useState<'all' | 'master' | 'rpi'>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('2018-05');

  const filteredMilestones =
    branchFilter === 'all'
      ? COMMIT_MILESTONES
      : COMMIT_MILESTONES.filter((m) => m.branch === branchFilter);

  const active =
    filteredMilestones.find((m) => m.sha === activeSha) ?? filteredMilestones[0];

  const maxMonthly = Math.max(...MONTHLY_COMMITS.map((m) => m.count));
  const activeMonthObj =
    MONTHLY_COMMITS.find((m) => m.month === selectedMonth) ?? MONTHLY_COMMITS[1];

  const handleSelectMonth = (monthKey: string) => {
    setSelectedMonth(monthKey);
    const matchingCommit = COMMIT_MILESTONES.find((c) => c.date.startsWith(monthKey));
    if (matchingCommit) {
      setBranchFilter('all');
      setActiveSha(matchingCommit.sha);
    }
  };

  return (
    <div className={styles.wrapper}>
      {/* Monthly Commit Velocity Histogram (425 Commits Verified) */}
      <div className={`instrument-frame ${styles.histogramCard}`}>
        <div className={styles.histoHeader}>
          <div>
            <strong className={styles.histoTitle}>
              Verified Commit Cadence — 425 Commits Across 3 Branches
            </strong>
            <p className={styles.histoSub}>
              Grouped by Git <code className="mono">CommitterDate</code> (April 16, 2018 – January
              12, 2019). Click any month bar below to inspect that phase, or filter commits by
              branch.
            </p>
          </div>

          <div className="segmented-control" role="group" aria-label="Filter milestones by branch">
            <button
              type="button"
              id="hist-branch-all"
              className="segmented-btn"
              aria-pressed={branchFilter === 'all'}
              onClick={() => setBranchFilter('all')}
            >
              All Branches
            </button>
            <button
              type="button"
              id="hist-branch-master"
              className="segmented-btn"
              aria-pressed={branchFilter === 'master'}
              onClick={() => setBranchFilter('master')}
            >
              master
            </button>
            <button
              type="button"
              id="hist-branch-rpi"
              className="segmented-btn"
              aria-pressed={branchFilter === 'rpi'}
              onClick={() => setBranchFilter('rpi')}
            >
              rpi (Linux Pi)
            </button>
          </div>
        </div>

        <div className={styles.barsGrid} role="group" aria-label="Monthly commit counts">
          {MONTHLY_COMMITS.map((m) => {
            const pct = Math.max(10, Math.round((m.count / maxMonthly) * 100));
            const isSelected = m.month === activeMonthObj.month;
            return (
              <button
                key={m.month}
                type="button"
                id={`hist-month-btn-${m.month}`}
                className={`${styles.barCol} ${isSelected ? styles.barColSelected : ''}`}
                aria-pressed={isSelected}
                onClick={() => handleSelectMonth(m.month)}
              >
                <span className={`mono ${styles.barCount}`}>{m.count}</span>
                <div className={styles.barTrack}>
                  <div
                    className={styles.barFill}
                    style={{
                      height: `${pct}%`,
                      backgroundColor: isSelected
                        ? 'var(--signal-daisy)'
                        : m.count > 60
                        ? 'var(--signal-vermilion)'
                        : 'var(--signal-pelagic)',
                    }}
                  />
                </div>
                <span className={`mono ${styles.barMonth}`}>{m.label}</span>
                <span className={styles.barPhase}>{m.phase}</span>
              </button>
            );
          })}
        </div>

        <div className={`mono ${styles.monthStatus}`}>
          SELECTED WINDOW: <strong>{activeMonthObj.label}</strong> · {activeMonthObj.count} commits ·
          Focus: {activeMonthObj.phase}
        </div>
      </div>

      {/* Interactive Milestone Selector + Forensic Commit Card */}
      <div className={styles.milestoneSplit}>
        <div className={styles.railList} role="tablist" aria-label="Key repository commits">
          {filteredMilestones.map((m) => {
            const selected = m.sha === active.sha;
            return (
              <button
                key={m.sha}
                type="button"
                role="tab"
                id={`commit-tab-${m.sha}`}
                aria-selected={selected}
                className={`${styles.commitBtn} ${selected ? styles.commitBtnActive : ''}`}
                onClick={() => setActiveSha(m.sha)}
              >
                <div className={styles.commitMeta}>
                  <span className="mono" style={{ color: 'var(--signal-vermilion)' }}>
                    {m.sha}
                  </span>
                  <span className="mono">{m.date}</span>
                  <span className={`mono ${styles.branchTag}`}>{m.branch}</span>
                </div>
                <div className={styles.commitTitle}>{m.title}</div>
              </button>
            );
          })}
        </div>

        <div className={`instrument-frame ${styles.commitInspector}`} role="tabpanel">
          <div className={styles.inspectorTop}>
            <span className="mono" style={{ color: 'var(--signal-daisy)' }}>
              COMMIT {active.sha} · {active.date}
            </span>
            <span className="mono">BRANCH: {active.branch}</span>
          </div>

          <h3 className={styles.inspectorHeading}>{active.title}</h3>
          <p className={styles.inspectorBody}>
            <RichText text={active.summary} />
          </p>

          <div className={styles.filesBlock}>
            <span className={`mono ${styles.filesLabel}`}>ARTIFACTS TOUCHED:</span>
            <div className={styles.fileChips}>
              {active.filesTouched.map((f) => (
                <code key={f} className={`mono ${styles.fileChip}`}>
                  {f}
                </code>
              ))}
            </div>
          </div>

          <div className={styles.lessonBox}>
            <strong>Engineering Takeaway</strong>
            <p>
              <RichText text={active.engineeringLesson} />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
