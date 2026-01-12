// components/form/FormField.tsx
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Input } from "./Input";

type FormFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  type?: string;
  helperText?: string;
};

export function FormField<T extends FieldValues>({
  control,
  name,
  label,
  type = "text",
  helperText,
}: FormFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          {...field}
          id={name}
          type={type}
          label={label}
          error={fieldState.error?.message}
          helperText={helperText}
        />
      )}
    />
  );
}
