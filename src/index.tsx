import { definePlugin } from '@decky/api';
import { Field, PanelSection, PanelSectionRow, ToggleField } from '@decky/ui';
import { useEffect, useState } from 'react';
import { FaUserSlash } from 'react-icons/fa';
import { createRecentsPatch, type RecentsPatch } from './recentsPatch';
import type { Settings } from './settings';

const RefreshIntervalMs = 500;

const Content = ({ patch }: { patch: RecentsPatch }) => {
  const [settings, setSettings] = useState(patch.getSettings());
  const [state, setState] = useState(patch.getState());

  useEffect(() => {
    const timer = setInterval(() => setState(patch.getState()), RefreshIntervalMs);
    return () => clearInterval(timer);
  }, [patch]);

  const update = (changes: Partial<Settings>) => {
    patch.updateSettings(changes);
    setSettings(patch.getSettings());
  };

  return (
    <>
      <PanelSection>
        <PanelSectionRow>
          <ToggleField
            label="Hide family games"
            checked={settings.isEnabled}
            onChange={(isEnabled) => update({ isEnabled })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ToggleField
            label="Include ones I've played"
            checked={settings.isHidingPlayed}
            disabled={!settings.isEnabled}
            onChange={(isHidingPlayed) => update({ isHidingPlayed })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <Field label="Status" description={state.status} />
        </PanelSectionRow>
      </PanelSection>
      <PanelSection title={`Hidden (${state.hiddenNames.length})`}>
        {state.hiddenNames.map((name) => (
          <PanelSectionRow key={name}>
            <Field label={name} />
          </PanelSectionRow>
        ))}
      </PanelSection>
    </>
  );
};

export default definePlugin(() => {
  const patch = createRecentsPatch();
  return {
    name: 'hide family recent games',
    titleView: <div>hide family recent games</div>,
    content: <Content patch={patch} />,
    icon: <FaUserSlash />,
    onDismount: patch.remove,
  };
});
