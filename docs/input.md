# Input & Textarea

Field teks dasar: `Input`, `Label`, `Textarea`, plus input khusus `PasswordInput`, `CurrencyInput`, dan `InputOTP`.

## Import

```tsx
import {
  CurrencyInput,
  Input,
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  Label,
  PasswordInput,
  Textarea,
} from "@ubud-ui/react-ui-kit";
```

## Input, Label & Textarea

Selalu pasangkan `Label` dengan `htmlFor` + `id`:

```tsx
<div className="flex flex-col gap-2">
  <Label htmlFor="name">Nama Lengkap</Label>
  <Input id="name" placeholder="Masukkan nama" value={name} onChange={(e) => setName(e.target.value)} />
</div>

<Textarea placeholder="Tulis deskripsi..." rows={4} />

// Disabled berlaku untuk semuanya
<Input placeholder="Tidak bisa diisi" disabled />
```

## PasswordInput

Input password dengan tombol toggle show/hide bawaan (icon mata di sisi kanan):

```tsx
<div className="flex flex-col gap-2">
  <Label htmlFor="password">Password</Label>
  <PasswordInput id="password" placeholder="Masukkan password" value={password} onChange={(e) => setPassword(e.target.value)} />
</div>
```

- `forwardRef` ke `<input>` — langsung kompatibel dengan react-hook-form (`{...field}` di dalam `FormControl`, lihat [Form Standar](./form.md)).
- Menerima semua props `<input>` kecuali `type` (dikelola internal: `password` ⟷ `text`).
- `containerClassName` untuk styling wrapper luar; `className` tetap diteruskan ke input-nya.
- `disabled` ikut menonaktifkan tombol toggle.

## CurrencyInput

Format otomatis pemisah ribuan (locale Indonesia). `value` tetap string mentah (mis. `"1000000,25"`), `scale` = jumlah digit desimal (dipisah koma):

```tsx
const [amount, setAmount] = useState("1000000,25");

<CurrencyInput value={amount} scale={2} onChange={(e) => setAmount(e.target.value)} />;
```

> Simpan `value` sebagai **string** — konversi ke number hanya saat submit ke server.

## InputOTP

```tsx
<InputOTP maxLength={6} value={otp} onChange={setOtp}>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOTP>
```

Jumlah `InputOTPSlot` (dan `index`-nya) harus konsisten dengan `maxLength`.
