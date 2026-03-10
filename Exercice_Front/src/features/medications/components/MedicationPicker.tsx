import { AsyncOptionPicker } from "../../../components/ui/AsyncOptionPicker";
import type { SearchOption } from "../../../shared/types/search-option";
import { searchMedicationsAsOptions } from "../application/medications-service";

interface MedicationPickerProps {
  value: SearchOption | null;
  onChange: (value: SearchOption | null) => void;
  error?: string;
}

export function MedicationPicker({ value, onChange, error }: MedicationPickerProps) {
  return (
    <AsyncOptionPicker
      queryKeyPrefix="medication-search"
      label="Medication"
      placeholder="Search by code or label"
      helperText="Search issues two backend requests: code and label, then merges results."
      value={value}
      onChange={onChange}
      loadOptions={searchMedicationsAsOptions}
      error={error}
    />
  );
}
