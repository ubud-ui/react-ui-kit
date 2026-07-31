# Select & Kontrol Pilihan

Kontrol form pilihan: `Select`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`, `Toggle`, `ToggleGroup`.

## Import

```tsx
import {
  Checkbox,
  Label,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
} from "@ubud-ui/react-ui-kit";
```

## Select

```tsx
<Select value={status} onValueChange={setStatus}>
  <SelectTrigger>
    <SelectValue placeholder="Pilih status" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="active">Aktif</SelectItem>
    <SelectItem value="inactive">Nonaktif</SelectItem>
  </SelectContent>
</Select>
```

> Select cocok untuk daftar opsi pendek & statis. Untuk opsi banyak / pencarian server-side, gunakan [Combobox](./combobox.md).

## Checkbox, RadioGroup & Switch

Selalu pasangkan dengan `Label` + `htmlFor` agar area klik lebih luas:

```tsx
<div className="flex items-center gap-2">
  <Checkbox id="agree" checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} />
  <Label htmlFor="agree">Setuju syarat & ketentuan</Label>
</div>

<RadioGroup value={option} onValueChange={setOption}>
  <div className="flex items-center gap-2">
    <RadioGroupItem value="a" id="opt-a" />
    <Label htmlFor="opt-a">Opsi A</Label>
  </div>
</RadioGroup>

<Switch id="notif" checked={enabled} onCheckedChange={setEnabled} />
```

Catatan: `onCheckedChange` Checkbox menerima `boolean | "indeterminate"` — bandingkan dengan `=== true` bila state kamu boolean murni.

## Slider, Toggle & ToggleGroup

`Slider` selalu memakai **array** — isi 2 angka untuk mode range:

```tsx
<Slider value={[value]} min={0} max={100} onValueChange={([v]) => setValue(v)} />
<Slider value={[min, max]} min={0} max={100} onValueChange={([lo, hi]) => setRange(lo, hi)} />

<Toggle pressed={bold} onPressedChange={setBold} aria-label="Bold">B</Toggle>

<ToggleGroup type="single" value={align} onValueChange={setAlign}>
  <ToggleGroupItem value="left">Kiri</ToggleGroupItem>
  <ToggleGroupItem value="center">Tengah</ToggleGroupItem>
</ToggleGroup>
```

`ToggleGroup type="multiple"` mengizinkan beberapa item aktif sekaligus (value berupa `string[]`).
