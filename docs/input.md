# Input & Textarea

Basic text fields: `Input`, `Label`, `Textarea`, plus the specialized `PasswordInput`, `CurrencyInput`, and `InputOTP`.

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
  GeotaggingInput,
} from "@ubud-ui/react-ui-kit";
```

## Input, Label & Textarea

Always pair `Label` with `htmlFor` + `id`:

```tsx
<div className="flex flex-col gap-2">
  <Label htmlFor="name">Full Name</Label>
  <Input id="name" placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} />
</div>

<Textarea placeholder="Write a description..." rows={4} />

// Disabled works for all of them
<Input placeholder="Cannot be filled" disabled />
```

## PasswordInput

A password input with a built-in show/hide toggle (eye icon on the right):

```tsx
<div className="flex flex-col gap-2">
  <Label htmlFor="password">Password</Label>
  <PasswordInput id="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
</div>
```

- `forwardRef` to `<input>` — directly compatible with react-hook-form (`{...field}` inside `FormControl`, see [Form Standard](./form.md)).
- Accepts every `<input>` prop except `type` (managed internally: `password` ⟷ `text`).
- `containerClassName` styles the outer wrapper; `className` is still forwarded to the input itself.
- `disabled` also disables the toggle button.

## CurrencyInput

Automatic thousands-separator formatting (Indonesian locale). `value` stays a raw string (e.g. `"1000000,25"`), `scale` = number of decimal digits (separated by a comma):

```tsx
const [amount, setAmount] = useState("1000000,25");

<CurrencyInput value={amount} scale={2} onChange={(e) => setAmount(e.target.value)} />;
```

> Keep `value` as a **string** — convert it to a number only when submitting to the server.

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

The number of `InputOTPSlot`s (and their `index`) must match `maxLength`.

## GeotaggingInput

```tsx
<div className="flex flex-col gap-2">
  <Label>Map Input</Label>
  <GeotaggingInput
    apiKey="*****"
    value={geoValue}
    onChange={(val) => {
      console.log(val, "onchange");
    }}
    onAddressChange={(val) => {
      console.log(val, "onAddressChange");
    }}
  />
</div>
```
