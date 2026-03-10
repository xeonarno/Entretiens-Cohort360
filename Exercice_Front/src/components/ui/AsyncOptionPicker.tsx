import { useDeferredValue, useEffect, useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import type { SearchOption } from "../../shared/types/search-option";

interface AsyncOptionPickerProps {
  queryKeyPrefix: string;
  label: string;
  placeholder: string;
  helperText?: string;
  value: SearchOption | null;
  onChange: (value: SearchOption | null) => void;
  loadOptions: (term: string) => Promise<SearchOption[]>;
  error?: string;
}

export function AsyncOptionPicker({
  queryKeyPrefix,
  label,
  placeholder,
  helperText,
  value,
  onChange,
  loadOptions,
  error,
}: AsyncOptionPickerProps) {
  const inputId = useId();
  const [inputValue, setInputValue] = useState(value?.label ?? "");
  const [open, setOpen] = useState(false);
  const deferredSearch = useDeferredValue(inputValue.trim());

  useEffect(() => {
    setInputValue(value?.label ?? "");
  }, [value]);

  const optionsQuery = useQuery({
    queryKey: [queryKeyPrefix, deferredSearch],
    queryFn: () => loadOptions(deferredSearch),
    enabled: open && deferredSearch.length >= 2,
  });

  const options = optionsQuery.data ?? [];

  return (
    <div className="field">
      <label className="field__label" htmlFor={inputId}>
        {label}
      </label>
      <div className="picker">
        <div className={`picker__input-shell${error ? " picker__input-shell--error" : ""}`}>
          <input
            id={inputId}
            className="picker__input"
            value={inputValue}
            placeholder={placeholder}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              const nextValue = event.target.value;
              setInputValue(nextValue);
              setOpen(true);
              if (value && nextValue !== value.label) {
                onChange(null);
              }
            }}
            onBlur={() => {
              window.setTimeout(() => setOpen(false), 120);
            }}
          />
          {value || inputValue ? (
            <button
              type="button"
              className="picker__clear"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                setInputValue("");
                onChange(null);
                setOpen(false);
              }}
              aria-label={`Clear ${label}`}
            >
              x
            </button>
          ) : null}
        </div>

        {open ? (
          <div className="picker__panel">
            {deferredSearch.length < 2 ? (
              <p className="picker__hint">Type at least 2 characters to search.</p>
            ) : optionsQuery.isLoading ? (
              <p className="picker__hint">Searching...</p>
            ) : optionsQuery.isError ? (
              <p className="picker__hint picker__hint--error">Search failed. Try again.</p>
            ) : options.length === 0 ? (
              <p className="picker__hint">No result for this search.</p>
            ) : (
              <ul className="picker__list">
                {options.map((option) => (
                  <li key={option.id}>
                    <button
                      type="button"
                      className="picker__option"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        onChange(option);
                        setInputValue(option.label);
                        setOpen(false);
                      }}
                    >
                      <span>{option.label}</span>
                      {option.description ? <small>{option.description}</small> : null}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>
      {error ? (
        <p className="field__error">{error}</p>
      ) : helperText ? (
        <p className="field__hint">{helperText}</p>
      ) : null}
    </div>
  );
}
