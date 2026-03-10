import { useId } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";

import { Drawer } from "../../../components/ui/Drawer";
import type { CreatePrescriptionPayload, Prescription, PrescriptionStatus } from "../../../lib/api/types";
import { applyApiErrorsToForm } from "../../../lib/utils/forms";
import type { SearchOption } from "../../../shared/types/search-option";
import { MedicationPicker } from "../../medications/components/MedicationPicker";
import { PatientPicker } from "../../patients/components/PatientPicker";
import { createPrescription } from "../application/prescriptions-service";
import { prescriptionStatusOptions } from "../domain/prescription-presenters";

interface PrescriptionFormValues {
  patient: SearchOption | null;
  medication: SearchOption | null;
  start_date: string;
  end_date: string;
  status: PrescriptionStatus;
  comment: string;
}

interface PrescriptionCreateDrawerProps {
  open: boolean;
  onClose: () => void;
}

const defaultValues: PrescriptionFormValues = {
  patient: null,
  medication: null,
  start_date: "",
  end_date: "",
  status: "valide",
  comment: "",
};

export function PrescriptionCreateDrawer({
  open,
  onClose,
}: PrescriptionCreateDrawerProps) {
  const startDateInputId = useId();
  const endDateInputId = useId();
  const statusInputId = useId();
  const commentInputId = useId();
  const queryClient = useQueryClient();
  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PrescriptionFormValues>({
    defaultValues,
  });

  const mutation = useMutation<Prescription, unknown, CreatePrescriptionPayload>({
    mutationFn: (payload) => createPrescription(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["prescriptions"] });
      reset(defaultValues);
      onClose();
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    mutation.reset();

    try {
      await mutation.mutateAsync({
        patient_id: values.patient!.id,
        medication_id: values.medication!.id,
        start_date: values.start_date,
        end_date: values.end_date,
        status: values.status,
        comment: values.comment,
      });
    } catch (error) {
      const mapped = applyApiErrorsToForm(error, setError, {
        patient_id: "patient",
        medication_id: "medication",
        start_date: "start_date",
        end_date: "end_date",
        status: "status",
        comment: "comment",
      });

      if (!mapped) {
        setError("root", {
          type: "server",
          message: "The prescription could not be created. Check the backend connection.",
        });
      }
    }
  });

  return (
    <Drawer
      open={open}
      onClose={() => {
        mutation.reset();
        reset(defaultValues);
        onClose();
      }}
      title="Create prescription"
      subtitle="Only backend-supported fields are exposed."
      footer={
        <>
          <button type="button" className="button button--ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="prescription-form"
            className="button button--primary"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? "Saving..." : "Create prescription"}
          </button>
        </>
      }
    >
      <form id="prescription-form" className="form-grid" onSubmit={onSubmit}>
        <Controller
          control={control}
          name="patient"
          rules={{ required: "patient is required" }}
          render={({ field }) => (
            <PatientPicker
              value={field.value}
              onChange={field.onChange}
              error={errors.patient?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="medication"
          rules={{ required: "medication is required" }}
          render={({ field }) => (
            <MedicationPicker
              value={field.value}
              onChange={field.onChange}
              error={errors.medication?.message}
            />
          )}
        />

        <div className="field">
          <label className="field__label" htmlFor={startDateInputId}>
            Start date
          </label>
          <input
            id={startDateInputId}
            className="text-input"
            type="date"
            {...register("start_date", { required: "start_date is required" })}
          />
          {errors.start_date ? (
            <p className="field__error">{errors.start_date.message}</p>
          ) : null}
        </div>

        <div className="field">
          <label className="field__label" htmlFor={endDateInputId}>
            End date
          </label>
          <input
            id={endDateInputId}
            className="text-input"
            type="date"
            {...register("end_date", { required: "end_date is required" })}
          />
          {errors.end_date ? <p className="field__error">{errors.end_date.message}</p> : null}
        </div>

        <div className="field">
          <label className="field__label" htmlFor={statusInputId}>
            Status
          </label>
          <select
            id={statusInputId}
            className="text-input"
            {...register("status", { required: "status is required" })}
          >
            {prescriptionStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.status ? <p className="field__error">{errors.status.message}</p> : null}
        </div>

        <div className="field field--full">
          <label className="field__label" htmlFor={commentInputId}>
            Comment
          </label>
          <textarea id={commentInputId} className="text-area" rows={4} {...register("comment")} />
          <p className="field__hint">Optional free text stored as-is by the backend.</p>
        </div>

        {errors.root ? (
          <p className="field__error field__error--block">{errors.root.message}</p>
        ) : null}
      </form>
    </Drawer>
  );
}
