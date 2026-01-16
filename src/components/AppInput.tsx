import {
  Control,
  Controller,
  FieldValues,
  Path,
} from "react-hook-form";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";

type RHFProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
} & Omit<TextInputProps, "value" | "onChangeText">;

type PlainProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
} & TextInputProps;

export default function AppInput<T extends FieldValues>(props: RHFProps<T> | PlainProps) {
  if ("control" in props && "name" in props) {
    const { control, name, label, ...rest } = props;
    return (
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <View style={styles.wrap}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
              value={(field.value ?? "") as string}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              style={styles.input}
              {...rest}
            />
          </View>
        )}
      />
    );
  }

  const { label, value, onChangeText, ...rest } = props;
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        style={styles.input}
        {...rest}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6, marginBottom: 10 },
  label: { fontSize: 14, opacity: 0.7 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
});
