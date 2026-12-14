export type ExploreTab = 'schemes' | 'rules';

export const EXPLORE_TAB_EVENT = 'yojana-setu:explore-tab';
export const SHOW_SAVED_SCHEMES_EVENT = 'yojana-setu:show-saved-schemes';

export function requestExploreTab(tab: ExploreTab): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<ExploreTab>(EXPLORE_TAB_EVENT, { detail: tab }));
}

export function requestSavedSchemes(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(SHOW_SAVED_SCHEMES_EVENT));
}
