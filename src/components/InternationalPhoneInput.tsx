import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react';
import type { CountryCode } from 'libphonenumber-js';
import flags from 'react-phone-number-input/flags';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import {
  POPULAR_COUNTRIES,
  REMAINING_COUNTRIES,
  computePhoneFields,
  filterCountries,
  getCountryByIso2,
  type CountryMetadata,
} from '../utils/phone';

export interface InternationalPhoneChangePayload {
  countryName: string;
  countryIso2: CountryCode;
  countryCallingCode: string;
  nationalPhoneNumber: string;
  phoneE164: string;
}

interface InternationalPhoneInputProps {
  id: string;
  countryIso2: CountryCode;
  nationalPhoneNumber: string;
  invalid?: boolean;
  describedBy?: string;
  onChange: (payload: InternationalPhoneChangePayload) => void;
}

function CountryFlag({ iso2, title }: { iso2: CountryCode; title: string }) {
  const FlagComponent = flags[iso2];
  if (!FlagComponent) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-[15px] w-[22px] shrink-0 items-center justify-center rounded-[3px] bg-[#29292d] text-[0.6rem] font-bold text-[#d4d4dc]"
      >
        {iso2}
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="inline-flex h-[15px] w-[22px] shrink-0 overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgba(255,255,255,0.1)] [&>svg]:h-full [&>svg]:w-full [&>svg]:object-cover"
    >
      <FlagComponent title={title} />
    </span>
  );
}

export function InternationalPhoneInput({
  id,
  countryIso2,
  nationalPhoneNumber,
  invalid = false,
  describedBy,
  onChange,
}: InternationalPhoneInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const listboxId = useId();
  const searchInputId = useId();

  const selectedCountry = useMemo(() => getCountryByIso2(countryIso2), [countryIso2]);
  const isSearching = searchQuery.trim().length > 0;

  const filteredCountries = useMemo(
    () => filterCountries(searchQuery),
    [searchQuery],
  );

  // Flat navigable list matching the exact rendered row order
  const navigableCountries = useMemo(
    () => (isSearching ? filteredCountries : [...POPULAR_COUNTRIES, ...REMAINING_COUNTRIES]),
    [isSearching, filteredCountries],
  );

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [isOpen]);

  // Focus search input and highlight current country whenever dropdown opens
  useEffect(() => {
    if (!isOpen) return;

    const currentIdx = navigableCountries.findIndex(
      (item) => item.iso2 === selectedCountry.iso2,
    );
    setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0);

    const frame = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reset highlight when search query changes
  useEffect(() => {
    if (!isOpen) return;
    setHighlightedIndex(0);
  }, [searchQuery, isOpen]);

  // Keep active row scrolled into view during keyboard navigation
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeOption = listRef.current.querySelector<HTMLButtonElement>(
      `[data-option-index="${highlightedIndex}"]`,
    );
    activeOption?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex, isOpen]);

  const emitChange = (country: CountryMetadata, rawPhone: string) => {
    const { nationalPhoneNumber: normalizedNational, phoneE164 } = computePhoneFields(
      rawPhone,
      country,
    );
    onChange({
      countryName: country.name,
      countryIso2: country.iso2,
      countryCallingCode: country.callingCode,
      nationalPhoneNumber: normalizedNational,
      phoneE164,
    });
  };

  const handleCountrySelect = (country: CountryMetadata) => {
    emitChange(country, nationalPhoneNumber);
    setIsOpen(false);
    setSearchQuery('');
    window.requestAnimationFrame(() => {
      phoneInputRef.current?.focus();
    });
  };

  const handlePhoneChange = (event: ChangeEvent<HTMLInputElement>) => {
    emitChange(selectedCountry, event.target.value);
  };

  const handleDropdownKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!isOpen) return;

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        setIsOpen(false);
        setSearchQuery('');
        triggerRef.current?.focus();
        break;
      case 'ArrowDown':
        event.preventDefault();
        if (navigableCountries.length > 0) {
          setHighlightedIndex((prev) => (prev + 1) % navigableCountries.length);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (navigableCountries.length > 0) {
          setHighlightedIndex(
            (prev) =>
              (prev - 1 + navigableCountries.length) % navigableCountries.length,
          );
        }
        break;
      case 'Home':
        if (navigableCountries.length > 0) {
          event.preventDefault();
          setHighlightedIndex(0);
        }
        break;
      case 'End':
        if (navigableCountries.length > 0) {
          event.preventDefault();
          setHighlightedIndex(navigableCountries.length - 1);
        }
        break;
      case 'Enter':
        event.preventDefault();
        if (navigableCountries[highlightedIndex]) {
          handleCountrySelect(navigableCountries[highlightedIndex]);
        }
        break;
      default:
        break;
    }
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setIsOpen(true);
    }
  };

  const activeOption = navigableCountries[highlightedIndex];

  const renderRow = (country: CountryMetadata, navIndex: number) => {
    const isSelected = country.iso2 === selectedCountry.iso2;
    const isHighlighted = navIndex === highlightedIndex;

    return (
      <button
        key={`${isSearching ? 's' : navIndex < POPULAR_COUNTRIES.length ? 'p' : 'a'}-${country.iso2}`}
        id={`${listboxId}-${country.iso2}`}
        type="button"
        data-option-index={navIndex}
        role="option"
        aria-selected={isSelected}
        onMouseEnter={() => setHighlightedIndex(navIndex)}
        onClick={() => handleCountrySelect(country)}
        className={`flex w-full cursor-pointer items-center justify-between gap-3 border-b border-[#1a1a1f] px-4 py-3 text-left transition-colors last:border-b-0 ${
          isSelected
            ? 'bg-[#f7b00d]/[0.14] text-white'
            : isHighlighted
              ? 'bg-[#18181d] text-white'
              : 'text-[#e4e4e9] hover:bg-[#18181d] hover:text-white'
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <CountryFlag iso2={country.iso2} title={country.name} />
          <span className="truncate text-[0.9rem] font-semibold">{country.name}</span>
          <span className="hidden shrink-0 rounded bg-[#1d1d23] px-1.5 py-0.5 text-[0.65rem] font-semibold tracking-wider text-[#8c8c96] min-[375px]:inline-block">
            {country.iso2}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 tabular-nums">
          <span className="text-[0.88rem] font-semibold text-[#f7b00d]">
            {country.callingCode}
          </span>
          {isSelected && (
            <Check
              className="h-4 w-4 shrink-0 text-[#f7b00d]"
              strokeWidth={2.5}
              aria-hidden="true"
            />
          )}
        </div>
      </button>
    );
  };

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Unified Dark Rounded Input Group with #f7b00d Focus Ring */}
      <div
        className={`flex h-[50px] w-full items-stretch overflow-hidden rounded-[12px] border bg-[#09090b] transition-all duration-180 ${
          invalid
            ? 'border-red-500 shadow-[0_0_0_2px_rgba(239,68,68,0.14)]'
            : isOpen
              ? 'border-[#f7b00d] bg-[#0c0c0f] shadow-[0_0_0_3px_rgba(247,176,13,0.18)]'
              : 'border-[#29292d] hover:border-[#3d3d44] focus-within:border-[#f7b00d] focus-within:bg-[#0c0c0f] focus-within:shadow-[0_0_0_3px_rgba(247,176,13,0.18)]'
        }`}
      >
        {/* Left Country Selector Trigger */}
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listboxId : undefined}
          aria-label={`Select country code. Current: ${selectedCountry.name} (${selectedCountry.iso2}) ${selectedCountry.callingCode}`}
          onClick={() => {
            setIsOpen((prev) => {
              if (prev) setSearchQuery('');
              return !prev;
            });
          }}
          onKeyDown={handleTriggerKeyDown}
          className="flex shrink-0 cursor-pointer items-center gap-2 border-r border-[#29292d] px-3 text-[0.9rem] font-semibold tabular-nums text-white transition-colors hover:bg-[#141418] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#f7b00d] min-[375px]:px-3.5"
        >
          <CountryFlag iso2={selectedCountry.iso2} title={selectedCountry.name} />
          <span className="whitespace-nowrap">{selectedCountry.callingCode}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
              isOpen ? 'rotate-180 text-[#f7b00d]' : 'text-[#a7a7ae]'
            }`}
            aria-hidden="true"
          />
        </button>

        {/* Right Borderless Phone Number Input */}
        <input
          ref={phoneInputRef}
          id={id}
          name="phoneNumber"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="Enter phone number"
          value={nationalPhoneNumber}
          onChange={handlePhoneChange}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className="min-w-0 flex-1 bg-transparent px-3.5 text-base font-medium tabular-nums text-white placeholder-[#6b6b74] focus:outline-none sm:text-[0.95rem]"
        />
      </div>

      {/* Searchable Sectioned Dark Dropdown Panel */}
      {isOpen && (
        <div
          onKeyDown={handleDropdownKeyDown}
          className="animate-fade-in absolute left-0 right-0 top-[calc(100%+10px)] z-50 overflow-hidden rounded-[14px] border border-[#29292d] bg-[#0c0c0f] shadow-[0_24px_60px_-10px_rgba(0,0,0,0.94)] sm:left-auto sm:right-0 sm:w-[360px]"
        >
          {/* Top Search Bar */}
          <div className="border-b border-[#202026] p-3">
            <label htmlFor={searchInputId} className="sr-only">
              Search country by name, ISO code, or calling code
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-[#8c8c96]"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id={searchInputId}
                type="text"
                autoComplete="off"
                spellCheck={false}
                placeholder="Search country or code (+91, UK...)"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-controls={listboxId}
                aria-activedescendant={
                  activeOption ? `${listboxId}-${activeOption.iso2}` : undefined
                }
                className="w-full rounded-[10px] border border-[#29292d] bg-[#070709] py-2.5 pl-9 pr-8 text-base text-white placeholder-[#7d7d87] transition-colors focus:border-[#f7b00d] focus:outline-none sm:text-[0.88rem]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[#8c8c96] transition-colors hover:bg-[#1f1f24] hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#f7b00d]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Listbox with Popular Destinations + All Countries */}
          <div
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-label="Countries and calling codes"
            className="country-dropdown-scroll max-h-[300px] overflow-y-auto overscroll-contain"
          >
            {isSearching ? (
              filteredCountries.length === 0 ? (
                <div className="px-4 py-8 text-center text-[0.86rem] text-[#8c8c96]">
                  No countries found
                </div>
              ) : (
                filteredCountries.map((country, idx) => renderRow(country, idx))
              )
            ) : (
              <>
                <div
                  role="presentation"
                  className="border-b border-[#1a1a1f] px-4 py-2 text-[0.66rem] font-extrabold uppercase tracking-[0.14em] text-[#f7b00d]"
                >
                  Popular Destinations
                </div>
                {POPULAR_COUNTRIES.map((country, idx) => renderRow(country, idx))}

                <div
                  role="presentation"
                  className="border-y border-[#1a1a1f] bg-[#0a0a0d] px-4 py-2 text-[0.66rem] font-extrabold uppercase tracking-[0.14em] text-[#8c8c96]"
                >
                  All Countries
                </div>
                {REMAINING_COUNTRIES.map((country, idx) =>
                  renderRow(country, POPULAR_COUNTRIES.length + idx),
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
