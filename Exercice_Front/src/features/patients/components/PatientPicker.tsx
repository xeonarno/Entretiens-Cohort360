import { AsyncOptionPicker } from "../../../components/ui/AsyncOptionPicker";
import type { SearchOption } from "../../../shared/types/search-option";
import { searchPatientsAsOptions } from "../application/patients-service";

interface PatientPickerProps {
  value: SearchOption | null;
  onChange: (value: SearchOption | null) => void;
  error?: string;
}

export function PatientPicker({ value, onChange, error }: PatientPickerProps) {
  return (
    <AsyncOptionPicker
      queryKeyPrefix="patient-search"
      label="Patient"
      placeholder="Search by last name or first name"
      helperText="Search issues two backend requests: last_name and first_name, then merges results."
      value={value}
      onChange={onChange}
      loadOptions={searchPatientsAsOptions}
      error={error}
    />
  );
}
