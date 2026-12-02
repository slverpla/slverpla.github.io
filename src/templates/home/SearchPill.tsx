import classNames from 'classnames';
import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

import type { Language } from '@/utils/translations';

import { CloseIcon, FilterIcon, LocationIcon, SearchIcon } from './AppIcons';
import type { DealFilter } from './homeTypes';
import { homeText } from './homeTypes';

interface SearchPillProps {
  language: Language;
  query: string;
  onQueryChange: (value: string) => void;
  onSubmit: () => void;
  deal: DealFilter;
  onDealChange: (deal: DealFilter) => void;
  locationLabel: string;
  onLocation: () => void;
  /** Set when a location is chosen; clears it back to everywhere. */
  onClearLocation?: () => void;
}

/** `full`: label and value, as on wide screens. `compact`: an icon (plus the value from sm), for narrow screens. */
type Segment = 'full' | 'compact';

const DEALS: DealFilter[] = ['any', 'buy', 'trade'];

const compactButton = (active: boolean) =>
  classNames(
    'flex h-10 min-w-0 items-center gap-1.5 rounded-full px-2.5 text-sm hover:bg-app-light',
    active ? 'text-main-500' : 'text-app-dark',
  );

const WhereSegment = ({
  style,
  label,
  value,
  clearLabel,
  onLocation,
  onClearLocation,
}: {
  style: Segment;
  label: string;
  value: string;
  clearLabel: string;
  onLocation: () => void;
  onClearLocation?: () => void;
}) => {
  if (style === 'compact') {
    const active = Boolean(onClearLocation);
    return (
      <button
        type="button"
        onClick={onClearLocation ?? onLocation}
        aria-label={active ? `${value}. ${clearLabel}` : `${label}: ${value}`}
        className={compactButton(active)}
      >
        <LocationIcon className="size-5 shrink-0" />
        <span className="hidden max-w-28 truncate sm:inline">{value}</span>
        {active && <CloseIcon className="size-3.5 shrink-0" />}
      </button>
    );
  }

  return (
    <div className="relative flex min-w-0 flex-1 items-center rounded-full hover:bg-app-light">
      <button
        type="button"
        onClick={onLocation}
        className="flex min-w-0 flex-1 flex-col items-start rounded-full py-2.5 pl-6 pr-2 text-left"
      >
        <span className="text-xs font-semibold text-app-dark">{label}</span>
        <span className="w-full truncate text-sm text-app-grey">{value}</span>
      </button>
      {onClearLocation && (
        <button
          type="button"
          onClick={onClearLocation}
          aria-label={clearLabel}
          className="mr-3 rounded-full p-1 text-app-grey hover:bg-black/10 hover:text-app-dark"
        >
          <CloseIcon className="size-4" />
        </button>
      )}
    </div>
  );
};

const DealSegment = ({
  style,
  language,
  deal,
  onDealChange,
}: {
  style: Segment;
  language: Language;
  deal: DealFilter;
  onDealChange: (deal: DealFilter) => void;
}) => {
  const t = homeText(language);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const optionLabel = (option: DealFilter) =>
    option === 'any' ? t.search.dealPlaceholder : t.flow.deal[option];

  useEffect(() => {
    if (!open) return undefined;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (
        e instanceof KeyboardEvent
          ? e.key === 'Escape'
          : !ref.current?.contains(e.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const trigger =
    style === 'compact' ? (
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.search.deal}: ${optionLabel(deal)}`}
        onClick={() => setOpen((was) => !was)}
        className={compactButton(deal !== 'any')}
      >
        <FilterIcon className="size-5 shrink-0" />
        <span className="hidden max-w-28 truncate sm:inline">
          {optionLabel(deal)}
        </span>
      </button>
    ) : (
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((was) => !was)}
        className="flex w-full min-w-0 flex-col items-start rounded-full py-2.5 pl-6 pr-2 text-left"
      >
        <span className="text-xs font-semibold text-app-dark">
          {t.search.deal}
        </span>
        <span className="w-full truncate text-sm text-app-grey">
          {optionLabel(deal)}
        </span>
      </button>
    );

  return (
    <div
      ref={ref}
      className={classNames(
        'relative min-w-0',
        style === 'full'
          ? 'flex-1 rounded-full hover:bg-app-light'
          : 'shrink-0',
      )}
    >
      {trigger}
      {open && (
        <ul
          role="listbox"
          aria-label={t.search.deal}
          className={classNames(
            'absolute top-full z-50 mt-3 w-56 overflow-hidden rounded-2xl border border-app-border bg-white py-2 shadow-[0_6px_24px_rgba(0,0,0,0.12)]',
            style === 'full' ? 'left-0' : '-right-12',
          )}
        >
          {DEALS.map((option) => (
            <li key={option}>
              <button
                type="button"
                role="option"
                aria-selected={deal === option}
                onClick={() => {
                  onDealChange(option);
                  setOpen(false);
                }}
                className={classNames(
                  'flex w-full items-center px-4 py-2.5 text-left text-sm hover:bg-app-light',
                  deal === option
                    ? 'font-semibold text-main-500'
                    : 'text-app-dark',
                )}
              >
                {optionLabel(option)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/** One search bar on one line at every size; on narrow screens Where and Buy or trade shrink to icons. */
export const SearchPill = ({
  language,
  query,
  onQueryChange,
  onSubmit,
  deal,
  onDealChange,
  locationLabel,
  onLocation,
  onClearLocation,
}: SearchPillProps) => {
  const t = homeText(language);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const where = (style: Segment) => (
    <WhereSegment
      style={style}
      label={t.search.where}
      value={locationLabel}
      clearLabel={t.flow.clearLocation}
      onLocation={onLocation}
      onClearLocation={onClearLocation}
    />
  );
  const dealSegment = (style: Segment) => (
    <DealSegment
      style={style}
      language={language}
      deal={deal}
      onDealChange={onDealChange}
    />
  );

  return (
    <form
      role="search"
      onSubmit={submit}
      className="flex w-full max-w-[850px] items-center rounded-full border border-app-border bg-white py-1.5 pr-1.5 font-app shadow-[0_3px_12px_rgba(0,0,0,0.08)] md:py-0 md:pr-2"
    >
      <label className="flex min-w-0 flex-[1.4] cursor-text flex-col rounded-full py-1 pl-5 pr-2 md:px-7 md:py-2.5 md:focus-within:shadow-[0_3px_12px_rgba(0,0,0,0.15)] md:hover:bg-app-light">
        <span className="text-xs font-semibold text-app-dark">
          {t.search.what}
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={t.search.whatPlaceholder}
          enterKeyHint="search"
          className="w-full bg-transparent text-base text-app-dark placeholder:text-app-grey focus:outline-none md:text-sm"
        />
      </label>

      <div className="hidden min-w-0 flex-[2] items-center md:flex">
        <span className="h-8 w-px shrink-0 bg-app-border" />
        {where('full')}
        <span className="h-8 w-px shrink-0 bg-app-border" />
        {dealSegment('full')}
      </div>

      <div className="flex shrink-0 items-center md:hidden">
        <span className="mr-1 h-7 w-px bg-app-border" />
        {where('compact')}
        {dealSegment('compact')}
      </div>

      <button
        type="submit"
        aria-label={t.search.button}
        className="ml-1 flex size-11 shrink-0 items-center justify-center gap-2 rounded-full bg-main-500 text-white transition hover:bg-main-600 md:ml-2 md:size-auto md:h-12 md:px-4 lg:px-5"
      >
        <SearchIcon className="size-[18px]" strokeWidth={2} />
        <span className="hidden text-sm font-semibold xl:inline">
          {t.search.button}
        </span>
      </button>
    </form>
  );
};
