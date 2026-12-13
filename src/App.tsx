import { startAtTop } from '@/lib/motion';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import type { GuideExample } from '@/rules';
import type { SettingsStorage } from '@/lib/deviceSettings';
import { AppHeader, type Tab } from '@/components/layout/AppHeader';
import { TablePill } from '@/components/layout/TablePill';
import { CalculatorPage } from '@/features/calculator/CalculatorPage';
import { useCalculator } from '@/features/calculator/useCalculator';
import { GuidePage } from '@/features/guide/GuidePage';
import { TableSettingsPage } from '@/features/table-settings/TableSettingsPage';
import { cn } from '@/lib/utils';
import { stakesLabel } from '@/lib/money';
import { useDeviceSettings } from '@/hooks/useDeviceSettings';
import { useFirstLoad } from '@/hooks/useFirstLoad';
import { useOffscreen } from '@/hooks/useOffscreen';
import { useTilt } from '@/hooks/useTilt';
import { useScrolled } from '@/hooks/useScrolled';

interface AppProps {
  /** Where Table Stakes, House Rules and Round Wind are remembered (localStorage in the app, in-memory in tests) */
  storage: SettingsStorage;
}

export function App({ storage }: AppProps) {
  const [tab, setTab] = useState<Tab>('calculate');
  // The calculator is built from the saved settings, and is told when they change: it is reached through these
  // functions, which only run later, once `calc` exists
  const { deviceSettings, updateTableSettings, updateRoundWind } = useDeviceSettings(storage, {
    onApply: (settings) => calc.applySettings(settings),
    onNewGame: () => calc.clearHand(),
  });
  const calc = useCalculator(deviceSettings);
  const scrolled = useScrolled();
  const firstLoad = useFirstLoad();
  useTilt();
  // The payout card's element, which the pill watches to know when to show the amount itself
  const [payoutCard, setPayoutCard] = useState<HTMLElement | null>(null);
  const payoutOffscreen = useOffscreen(payoutCard);
  // The rule a Why? or See rule link asked for, so the Guide opens on it; a visit from the nav asks for none
  const [guideRule, setGuideRule] = useState<string>();
  // How many links have been tapped: a second tap on the card that is already marked still takes you to it
  const [guideTaps, setGuideTaps] = useState(0);
  const [settingsFocus, setSettingsFocus] = useState<{ id: string; taps: number }>();
  // A page fades in when you change to it. Not the first one, which has its own entrance: adding the fade once
  // that finished played it then, and the page blinked
  const [changedTab, setChangedTab] = useState(false);
  const goTo = (next: Tab) => {
    if (next !== tab) {
      setChangedTab(true);
      startAtTop();
    }
    setTab(next);
  };
  const show = (next: Tab) => {
    setGuideRule(undefined);
    // Only a button in the Guide asks Table settings to glide to one setting; a visit from the nav starts at the top
    setSettingsFocus(undefined);
    goTo(next);
  };
  /** Table settings, from a button in the Guide: at the top, or glided to the one setting the button is about */
  const openSettings = (setting?: string) => {
    show('settings');
    if (setting) setSettingsFocus({ id: setting, taps: (settingsFocus?.taps ?? 0) + 1 });
  };
  const openRule = (ruleId: string) => {
    setGuideRule(ruleId);
    setGuideTaps((taps) => taps + 1);
    goTo('guide');
  };

  /** A Guide example, filled into Build hand and scored as the Guide says, with its own seat and round. The table's saved round is left alone. */
  const loadExample = (example: GuideExample) => {
    calc.loadExample(example);
    show('calculate');
  };

  return (
    <div className="page" data-first-load={firstLoad || undefined}>
      <AppHeader
        tab={tab}
        stakes={stakesLabel(deviceSettings)}
        scrolled={scrolled}
        onShow={show}
        pill={
          <TablePill
            // The pill jumps to the Compass, so it has to be out
            onShowCompass={() => flushSync(() => calc.setCompassFolded(false))}
            showWinds={calc.mode === 'buildHand'}
            seatWind={calc.seatWind}
            roundWind={calc.roundWind}
            winMethod={calc.winMethodAsked ? calc.winMethod : undefined}
            payout={calc.pillPayout}
            payoutOffscreen={payoutOffscreen}
          />
        }
      />

      {/* On the Guide, no scroll anchoring: a card that opens above the reader must not nudge the page, or the glide to the card takes it for a hand on the scroll and stops */}
      <main className={cn('app-container', tab === 'calculate' && 'extra-bottom-space', tab === 'guide' && '[overflow-anchor:none]')}>
        {/* The key replays the page's rise on each change of tab */}
        <div className={changedTab ? 'tab-rise' : undefined} key={tab}>
          {tab === 'settings' ? (
            <TableSettingsPage settings={deviceSettings} onChange={updateTableSettings} onOpenRule={openRule} focus={settingsFocus} />
          ) : tab === 'guide' ? (
            <GuidePage
              focusRuleId={guideRule}
              focusTaps={guideTaps}
              onOpenRule={openRule}
              onLoad={loadExample}
              onOpenSettings={openSettings}
              houseRules={deviceSettings.houseRules}
              onOpenQuickTai={() => {
                calc.setMode('quickTai');
                show('calculate');
              }}
            />
          ) : (
            <CalculatorPage
              calc={calc}
              settings={deviceSettings}
              onRoundWindChange={updateRoundWind}
              onOpenRule={openRule}
              payoutRef={setPayoutCard}
            />
          )}
        </div>
      </main>
    </div>
  );
}
